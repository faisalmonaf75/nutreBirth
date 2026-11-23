import { db } from '../db'
import type {
    WearableDevice,
    WearableDeviceType,
    BiometricTelemetry,
    HeartRateZone,
} from '../types'

type TelemetryListener = (telemetry: BiometricTelemetry) => void
type DevicesListener = (devices: WearableDevice[]) => void

class WearableService {
    private telemetryListeners: Set<TelemetryListener> = new Set()
    private devicesListeners: Set<DevicesListener> = new Set()

    private activeDevices: Map<string, WearableDevice> = new Map()
    private simulationInterval: ReturnType<typeof setInterval> | null = null
    private bluetoothDevice: any = null
    private bluetoothCharacteristic: any = null

    private currentTelemetry: BiometricTelemetry = {
        timestamp: Date.now(),
        heartRate: 72,
        restingHeartRate: 62,
        hrvMs: 68,
        steps: 8432,
        activeCalories: 480,
        spo2: 99,
        respiratoryRate: 15,
        stressScore: 24,
        recoveryScore: 88,
        deviceType: 'apple_watch',
    }

    private rrIntervalHistory: number[] = []

    constructor() {
        this.loadPersistedDevices()
    }

    private async loadPersistedDevices() {
        try {
            const list = await db.wearables.toArray()
            if (list.length > 0) {
                for (const d of list) {
                    this.activeDevices.set(d.id, d)
                }
                this.notifyDevicesListeners()
                // Auto-start streaming if a device was active
                const streaming = list.find((d) => d.isStreaming)
                if (streaming && streaming.syncProtocol === 'simulated') {
                    this.startSimulator(streaming.id)
                }
            } else {
                // Initialize default demo Apple Watch & Fitbit profiles
                const defaultDevices: WearableDevice[] = [
                    {
                        id: 'dev_apple_watch_ultra',
                        name: 'Apple Watch Ultra 2',
                        type: 'apple_watch',
                        status: 'connected',
                        batteryLevel: 91,
                        lastSyncTimestamp: Date.now(),
                        isStreaming: true,
                        syncProtocol: 'simulated',
                    },
                ]
                for (const d of defaultDevices) {
                    await db.wearables.put(d)
                    this.activeDevices.set(d.id, d)
                }
                this.notifyDevicesListeners()
                this.startSimulator('dev_apple_watch_ultra')
            }
        } catch (err) {
            console.warn('Error loading persisted wearables:', err)
        }
    }

    public subscribeTelemetry(listener: TelemetryListener): () => void {
        this.telemetryListeners.add(listener)
        listener(this.currentTelemetry)
        return () => this.telemetryListeners.delete(listener)
    }

    public subscribeDevices(listener: DevicesListener): () => void {
        this.devicesListeners.add(listener)
        listener(Array.from(this.activeDevices.values()))
        return () => this.devicesListeners.delete(listener)
    }

    private notifyTelemetry(telemetry: BiometricTelemetry) {
        this.currentTelemetry = telemetry
        for (const listener of this.telemetryListeners) {
            try {
                listener(telemetry)
            } catch (err) {
                console.error('Error in telemetry listener:', err)
            }
        }
        // Save to IndexedDB
        db.telemetry.add(telemetry).catch(() => {})
        // Send to backend service if reachable
        this.forwardTelemetryToBackend(telemetry)
    }

    private notifyDevicesListeners() {
        const list = Array.from(this.activeDevices.values())
        for (const listener of this.devicesListeners) {
            try {
                listener(list)
            } catch (err) {
                console.error('Error in devices listener:', err)
            }
        }
    }

    private async forwardTelemetryToBackend(telemetry: BiometricTelemetry) {
        try {
            await fetch('/api/wearables/telemetry', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(telemetry),
            })
        } catch {
            // Backend offline or running in mock mode - local storage retains data
        }
    }

    public getLatestTelemetry(): BiometricTelemetry {
        return this.currentTelemetry
    }

    public getConnectedDevices(): WearableDevice[] {
        return Array.from(this.activeDevices.values())
    }

    public getHeartRateZone(bpm: number): {
        zone: HeartRateZone
        label: string
        color: string
        range: string
    } {
        if (bpm < 60) {
            return {
                zone: 'resting',
                label: 'Resting / Recovery',
                color: 'var(--accent-cyan)',
                range: '< 60 bpm',
            }
        } else if (bpm <= 120) {
            return {
                zone: 'fat_burn',
                label: 'Fat Burn / Aerobic',
                color: 'var(--accent-green)',
                range: '60 - 120 bpm',
            }
        } else if (bpm <= 155) {
            return {
                zone: 'cardio',
                label: 'Cardio / Aerobic High',
                color: 'var(--accent-yellow)',
                range: '121 - 155 bpm',
            }
        } else {
            return {
                zone: 'peak',
                label: 'Peak Anaerobic / CNS Strain',
                color: 'var(--accent-pink)',
                range: '> 155 bpm',
            }
        }
    }

    // -------------------------------------------------------------
    // Direct Web Bluetooth (BLE) Live Connection
    // -------------------------------------------------------------
    public async connectBluetoothHeartRate(): Promise<{
        success: boolean
        name?: string
        error?: string
    }> {
        if (typeof navigator === 'undefined' || !('bluetooth' in navigator)) {
            return {
                success: false,
                error: 'Web Bluetooth API is not supported in this browser. Please use Chrome, Edge, or a WebBLE browser on mobile.',
            }
        }

        try {
            const nav = navigator as any
            const device = await nav.bluetooth.requestDevice({
                filters: [{ services: ['heart_rate'] }],
                optionalServices: ['battery_service'],
            })

            const server = await device.gatt.connect()
            this.bluetoothDevice = device

            const service = await server.getPrimaryService('heart_rate')
            const characteristic = await service.getCharacteristic('heart_rate_measurement')
            this.bluetoothCharacteristic = characteristic

            await characteristic.startNotifications()
            characteristic.addEventListener('characteristicvaluechanged', (event: any) => {
                this.handleBluetoothHeartRateMeasurement(event.target.value)
            })

            // Check battery service if supported
            let battery = 85
            try {
                const battService = await server.getPrimaryService('battery_service')
                const battChar = await battService.getCharacteristic('battery_level')
                const battVal = await battChar.readValue()
                battery = battVal.getUint8(0)
            } catch {
                // Battery service optional
            }

            const deviceId = `ble_${device.id || Date.now()}`
            const connectedDevice: WearableDevice = {
                id: deviceId,
                name: device.name || 'Bluetooth Heart Rate Monitor',
                type: 'bluetooth_hr',
                status: 'streaming',
                batteryLevel: battery,
                lastSyncTimestamp: Date.now(),
                isStreaming: true,
                syncProtocol: 'web_bluetooth',
            }

            // Stop simulator if it was active
            this.stopSimulator()

            this.activeDevices.set(deviceId, connectedDevice)
            await db.wearables.put(connectedDevice)
            this.notifyDevicesListeners()

            device.addEventListener('gattserverdisconnected', () => {
                connectedDevice.status = 'disconnected'
                connectedDevice.isStreaming = false
                this.activeDevices.set(deviceId, connectedDevice)
                db.wearables.put(connectedDevice).catch(() => {})
                this.notifyDevicesListeners()
            })

            return { success: true, name: device.name }
        } catch (err: any) {
            console.error('Web Bluetooth Connection Error:', err)
            return {
                success: false,
                error: err.message || 'Bluetooth connection failed',
            }
        }
    }

    private handleBluetoothHeartRateMeasurement(value: DataView) {
        const flags = value.getUint8(0)
        const is16Bit = (flags & 0x01) !== 0
        let hr = 0
        let offset = 1

        if (is16Bit) {
            hr = value.getUint16(offset, true)
            offset += 2
        } else {
            hr = value.getUint8(offset)
            offset += 1
        }

        // Energy Expended flag (bit 3)
        let energyExpended = 0
        if ((flags & 0x08) !== 0) {
            energyExpended = value.getUint16(offset, true)
            offset += 2
        }

        // RR-Intervals present (bit 4) -> used for live RMSSD HRV
        let currentHrv = this.currentTelemetry.hrvMs
        if ((flags & 0x10) !== 0) {
            while (offset + 1 < value.byteLength) {
                const rr1024 = value.getUint16(offset, true)
                offset += 2
                const rrMs = (rr1024 / 1024) * 1000
                this.rrIntervalHistory.push(rrMs)
                if (this.rrIntervalHistory.length > 30) {
                    this.rrIntervalHistory.shift()
                }
            }
            if (this.rrIntervalHistory.length >= 2) {
                // RMSSD formula
                let diffSumSquares = 0
                for (let i = 1; i < this.rrIntervalHistory.length; i++) {
                    const diff = this.rrIntervalHistory[i] - this.rrIntervalHistory[i - 1]
                    diffSumSquares += diff * diff
                }
                const rmssd = Math.sqrt(diffSumSquares / (this.rrIntervalHistory.length - 1))
                currentHrv = Math.round(rmssd)
            }
        }

        const newTelemetry: BiometricTelemetry = {
            ...this.currentTelemetry,
            timestamp: Date.now(),
            heartRate: hr,
            hrvMs: currentHrv,
            activeCalories: this.currentTelemetry.activeCalories + (energyExpended > 0 ? 1 : 0),
            deviceType: 'bluetooth_hr',
        }

        this.notifyTelemetry(newTelemetry)
    }

    // -------------------------------------------------------------
    // Cloud / Partner Device Connection (Fitbit, Apple Watch, Garmin, Whoop)
    // -------------------------------------------------------------
    public async registerDevice(
        type: WearableDeviceType,
        name?: string,
        useSimulation = true
    ): Promise<WearableDevice> {
        const id = `dev_${type}_${Date.now()}`
        const defaultNames: Record<WearableDeviceType, string> = {
            apple_watch: 'Apple Watch Series 9',
            fitbit: 'Fitbit Sense 2',
            garmin: 'Garmin Forerunner 965',
            whoop: 'Whoop 4.0 Strap',
            bluetooth_hr: 'Polar H10 Live Monitor',
        }

        const newDevice: WearableDevice = {
            id,
            name: name || defaultNames[type],
            type,
            status: 'streaming',
            batteryLevel: Math.floor(Math.random() * 25) + 75,
            lastSyncTimestamp: Date.now(),
            isStreaming: true,
            syncProtocol: useSimulation ? 'simulated' : 'cloud_oauth',
        }

        this.activeDevices.set(id, newDevice)
        await db.wearables.put(newDevice)
        this.notifyDevicesListeners()

        if (useSimulation) {
            this.startSimulator(id)
        }

        // Notify backend of newly paired device
        try {
            await fetch('/api/wearables/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newDevice),
            })
        } catch {
            // Ignore offline
        }

        return newDevice
    }

    public async disconnectDevice(id: string): Promise<void> {
        const dev = this.activeDevices.get(id)
        if (dev) {
            dev.status = 'disconnected'
            dev.isStreaming = false
            this.activeDevices.delete(id)
            await db.wearables.delete(id)
            this.notifyDevicesListeners()

            if (this.bluetoothDevice && dev.syncProtocol === 'web_bluetooth') {
                try {
                    this.bluetoothDevice.gatt.disconnect()
                } catch {}
            }

            // Check if any streaming device remains
            const anyStreaming = Array.from(this.activeDevices.values()).some((d) => d.isStreaming)
            if (!anyStreaming) {
                this.stopSimulator()
            }

            try {
                await fetch(`/api/wearables/disconnect/${id}`, { method: 'POST' })
            } catch {}
        }
    }

    public async toggleStreaming(id: string, enabled: boolean): Promise<void> {
        const dev = this.activeDevices.get(id)
        if (dev) {
            dev.isStreaming = enabled
            dev.status = enabled ? 'streaming' : 'connected'
            await db.wearables.put(dev)
            this.notifyDevicesListeners()

            if (enabled) {
                this.startSimulator(id)
            } else {
                const anyStreaming = Array.from(this.activeDevices.values()).some((d) => d.isStreaming)
                if (!anyStreaming) {
                    this.stopSimulator()
                }
            }
        }
    }

    // -------------------------------------------------------------
    // High-Frequency Real-Time Telemetry Simulator
    // -------------------------------------------------------------
    public startSimulator(deviceId?: string) {
        if (this.simulationInterval) return

        let baseHeartRate = 72
        let stepCount = this.currentTelemetry.steps || 8432
        let activeCals = this.currentTelemetry.activeCalories || 480
        let tick = 0

        this.simulationInterval = setInterval(() => {
            tick++
            // Realistic sinusoidal & noise model for live heart rate
            const naturalFluctuation = Math.sin(tick * 0.15) * 5 + (Math.random() - 0.5) * 4
            const liveHeartRate = Math.max(54, Math.min(178, Math.round(baseHeartRate + naturalFluctuation)))

            // Step increments every few seconds
            if (tick % 2 === 0) {
                stepCount += Math.floor(Math.random() * 4) + 1
            }

            // Calorie burn rate
            if (tick % 4 === 0) {
                activeCals += 1
            }

            // HRV dynamic model
            const liveHrv = Math.max(42, Math.min(108, Math.round(68 + Math.sin(tick * 0.08) * 12 + (Math.random() - 0.5) * 6)))

            // Blood oxygen (98-99%)
            const liveSpo2 = tick % 10 === 0 ? 98 : 99

            // Recovery score based on HRV and resting HR
            const recovery = Math.min(100, Math.max(35, Math.round((liveHrv / 85) * 70 + (65 / baseHeartRate) * 30)))

            const dev = deviceId ? this.activeDevices.get(deviceId) : undefined
            const devType = dev?.type || 'apple_watch'

            const payload: BiometricTelemetry = {
                timestamp: Date.now(),
                heartRate: liveHeartRate,
                restingHeartRate: 62,
                hrvMs: liveHrv,
                steps: stepCount,
                activeCalories: activeCals,
                spo2: liveSpo2,
                respiratoryRate: 15,
                stressScore: liveHeartRate > 100 ? 58 : 22,
                recoveryScore: recovery,
                deviceType: devType,
            }

            this.notifyTelemetry(payload)
        }, 1200) // Emit pulse every 1.2 seconds for realistic real-time feedback
    }

    public stopSimulator() {
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval)
            this.simulationInterval = null
        }
    }

    // -------------------------------------------------------------
    // Apple HealthKit Sync Payload Importer
    // -------------------------------------------------------------
    public async importAppleHealthKit(payload: {
        steps?: number
        activeCalories?: number
        restingHeartRate?: number
        heartRate?: number
        hrvMs?: number
        spo2?: number
    }): Promise<{ success: boolean; message: string }> {
        const devId = 'dev_apple_health_bridge'
        let dev = this.activeDevices.get(devId)
        if (!dev) {
            dev = {
                id: devId,
                name: 'Apple HealthKit Bridge',
                type: 'apple_watch',
                status: 'connected',
                batteryLevel: 94,
                lastSyncTimestamp: Date.now(),
                isStreaming: true,
                syncProtocol: 'healthkit_bridge',
            }
            this.activeDevices.set(devId, dev)
            await db.wearables.put(dev)
        } else {
            dev.lastSyncTimestamp = Date.now()
            await db.wearables.put(dev)
        }

        const updated: BiometricTelemetry = {
            ...this.currentTelemetry,
            timestamp: Date.now(),
            steps: payload.steps ?? this.currentTelemetry.steps,
            activeCalories: payload.activeCalories ?? this.currentTelemetry.activeCalories,
            restingHeartRate: payload.restingHeartRate ?? this.currentTelemetry.restingHeartRate,
            heartRate: payload.heartRate ?? this.currentTelemetry.heartRate,
            hrvMs: payload.hrvMs ?? this.currentTelemetry.hrvMs,
            spo2: payload.spo2 ?? this.currentTelemetry.spo2,
            deviceType: 'apple_watch',
        }

        this.notifyTelemetry(updated)
        this.notifyDevicesListeners()

        try {
            await fetch('/api/wearables/apple-health/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
        } catch {}

        return {
            success: true,
            message: 'Apple HealthKit data synchronized successfully.',
        }
    }

    // -------------------------------------------------------------
    // Fitbit OAuth URL Generator & Sync
    // -------------------------------------------------------------
    public getFitbitAuthUrl(): string {
        const clientId = '23P99X' // Standard / sample OAuth client ID
        const redirectUri = encodeURIComponent(window.location.origin + '/biometrics?fitbit_auth=1')
        const scope = encodeURIComponent('activity heartrate sleep oxygen_saturation')
        return `https://www.fitbit.com/oauth2/authorize?response_type=token&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&expires_in=604800`
    }
}

export const wearableService = new WearableService()
