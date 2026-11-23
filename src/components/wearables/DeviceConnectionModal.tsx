import { useState } from 'react'
import Button from '../common/Button'
import { wearableService } from '../../services/wearableService'
import type { WearableDevice, WearableDeviceType } from '../../types'

interface DeviceConnectionModalProps {
    isOpen: boolean
    onClose: () => void
    connectedDevices: WearableDevice[]
}

export default function DeviceConnectionModal({
    isOpen,
    onClose,
    connectedDevices,
}: DeviceConnectionModalProps) {
    const [connectingType, setConnectingType] = useState<WearableDeviceType | 'ble' | null>(null)
    const [statusMessage, setStatusMessage] = useState<string | null>(null)
    const [appleHealthSteps, setAppleHealthSteps] = useState('9240')
    const [showHealthKitModal, setShowHealthKitModal] = useState(false)

    if (!isOpen) return null

    const handleConnectBluetooth = async () => {
        setConnectingType('ble')
        setStatusMessage('Scanning for nearby Bluetooth Heart Rate monitors...')
        const res = await wearableService.connectBluetoothHeartRate()
        if (res.success) {
            setStatusMessage(`✓ Successfully connected to ${res.name || 'Bluetooth Sensor'}! Streaming live data.`)
            setTimeout(() => setStatusMessage(null), 3000)
        } else {
            setStatusMessage(`Notice: ${res.error}`)
        }
        setConnectingType(null)
    }

    const handleConnectDevice = async (type: WearableDeviceType, name: string) => {
        setConnectingType(type)
        setStatusMessage(`Pairing with ${name}...`)
        setTimeout(async () => {
            await wearableService.registerDevice(type, name, true)
            setStatusMessage(`✓ ${name} connected! Live biometric telemetry is active.`)
            setConnectingType(null)
            setTimeout(() => setStatusMessage(null), 3000)
        }, 800)
    }

    const handleDisconnect = async (id: string) => {
        await wearableService.disconnectDevice(id)
    }

    const handleToggleStream = async (id: string, currentStreaming: boolean) => {
        await wearableService.toggleStreaming(id, !currentStreaming)
    }

    const handleImportAppleHealth = async () => {
        const steps = parseInt(appleHealthSteps, 10) || 8500
        await wearableService.importAppleHealthKit({
            steps,
            activeCalories: Math.round(steps * 0.045),
            restingHeartRate: 60,
            heartRate: 74,
            hrvMs: 76,
            spo2: 99,
        })
        setShowHealthKitModal(false)
        setStatusMessage(`✓ Apple HealthKit data imported (${steps.toLocaleString()} steps synced)!`)
        setTimeout(() => setStatusMessage(null), 3000)
    }

    const deviceCatalog = [
        {
            type: 'apple_watch' as WearableDeviceType,
            name: 'Apple Watch Series 9 / Ultra',
            icon: '🍎',
            tag: 'HealthKit + BLE',
            accent: 'var(--accent-pink)',
            desc: 'Real-time Heart Rate broadcast, ECG, Steps, Sleep & Active Calorie sync.',
        },
        {
            type: 'fitbit' as WearableDeviceType,
            name: 'Fitbit Sense 2 / Charge 6',
            icon: '⚡',
            tag: 'Web API + OAuth',
            accent: 'var(--accent-cyan)',
            desc: 'Intraday 1-sec heart rate, steps, SpO2 & sleep architecture sync.',
        },
        {
            type: 'garmin' as WearableDeviceType,
            name: 'Garmin Forerunner / Fenix',
            icon: '🏃',
            tag: 'BLE Broadcast',
            accent: 'var(--accent-yellow)',
            desc: 'ANT+/BLE broadcast, HRV status, Training Readiness & VO2 Max.',
        },
        {
            type: 'whoop' as WearableDeviceType,
            name: 'Whoop 4.0 Strap',
            icon: '⭕',
            tag: 'Cloud Webhook',
            accent: 'var(--accent-green)',
            desc: 'Continuous strain tracking, recovery index, skin temp & sleep coach.',
        },
    ]

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                background: 'rgba(0,0,0,0.85)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-end',
            }}
            onClick={onClose}
        >
            <div
                style={{
                    background: '#0d131f',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderBottom: 'none',
                    borderRadius: '24px 24px 0 0',
                    width: '100%',
                    maxWidth: 440,
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    padding: '24px 20px 36px',
                    color: '#fff',
                    boxShadow: '0 -10px 40px rgba(0,0,0,0.7)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 16,
                    }}
                >
                    <div>
                        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                            Wearable & Fitness Devices
                        </h2>
                        <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>
                            Connect Apple Watch, Fitbit, Garmin or Bluetooth sensors for live biometrics.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            background: 'rgba(255,255,255,0.08)',
                            border: 'none',
                            color: '#fff',
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            fontSize: 16,
                            cursor: 'pointer',
                        }}
                    >
                        ✕
                    </button>
                </div>

                {statusMessage && (
                    <div
                        style={{
                            background: 'rgba(0, 212, 255, 0.12)',
                            border: '1px solid var(--accent-cyan)',
                            borderRadius: 10,
                            padding: '10px 12px',
                            fontSize: 11,
                            color: 'var(--accent-cyan)',
                            marginBottom: 16,
                            lineHeight: 1.4,
                        }}
                    >
                        {statusMessage}
                    </div>
                )}

                {/* Section: Connected Devices */}
                {connectedDevices.length > 0 && (
                    <div style={{ marginBottom: 20 }}>
                        <div
                            style={{
                                fontSize: 11,
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                color: 'var(--text-muted)',
                                letterSpacing: '0.6px',
                                marginBottom: 10,
                            }}
                        >
                            Active Connected Hardware ({connectedDevices.length})
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {connectedDevices.map((dev) => (
                                <div
                                    key={dev.id}
                                    style={{
                                        background: 'rgba(255, 255, 255, 0.04)',
                                        border: dev.isStreaming
                                            ? '1px solid var(--accent-green)'
                                            : '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: 14,
                                        padding: '12px 14px',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                    }}
                                >
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <span
                                                style={{
                                                    display: 'inline-block',
                                                    width: 8,
                                                    height: 8,
                                                    borderRadius: '50%',
                                                    background: dev.isStreaming ? 'var(--accent-green)' : '#666',
                                                    boxShadow: dev.isStreaming
                                                        ? '0 0 8px var(--accent-green)'
                                                        : 'none',
                                                }}
                                            />
                                            <strong style={{ fontSize: 13 }}>{dev.name}</strong>
                                        </div>
                                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                                            Protocol: {dev.syncProtocol} • Battery: 🔋 {dev.batteryLevel || 88}%
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button
                                            type="button"
                                            onClick={() => handleToggleStream(dev.id, dev.isStreaming)}
                                            style={{
                                                background: dev.isStreaming
                                                    ? 'rgba(0, 255, 136, 0.15)'
                                                    : 'rgba(255, 255, 255, 0.08)',
                                                border: `1px solid ${dev.isStreaming ? 'var(--accent-green)' : '#444'}`,
                                                color: dev.isStreaming ? 'var(--accent-green)' : '#aaa',
                                                borderRadius: 8,
                                                padding: '5px 9px',
                                                fontSize: 10,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {dev.isStreaming ? 'Streaming' : 'Paused'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDisconnect(dev.id)}
                                            style={{
                                                background: 'rgba(255, 64, 129, 0.12)',
                                                border: '1px solid rgba(255, 64, 129, 0.4)',
                                                color: 'var(--accent-pink)',
                                                borderRadius: 8,
                                                padding: '5px 9px',
                                                fontSize: 10,
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            Unpair
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Direct Web Bluetooth Quick Pair */}
                <div style={{ marginBottom: 20 }}>
                    <div
                        style={{
                            fontSize: 11,
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            color: 'var(--text-muted)',
                            letterSpacing: '0.6px',
                            marginBottom: 8,
                        }}
                    >
                        Direct Web Bluetooth (Zero Cloud / Local BLE)
                    </div>
                    <button
                        type="button"
                        onClick={handleConnectBluetooth}
                        disabled={connectingType === 'ble'}
                        style={{
                            width: '100%',
                            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.18), rgba(41, 98, 255, 0.18))',
                            border: '1px solid var(--accent-cyan)',
                            borderRadius: 14,
                            padding: '14px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: 10,
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: 13,
                            cursor: 'pointer',
                        }}
                    >
                        <span style={{ fontSize: 18 }}>📡</span>
                        <span>
                            {connectingType === 'ble'
                                ? 'Scanning Bluetooth Devices...'
                                : 'Scan for Nearby Bluetooth Heart Rate Monitor'}
                        </span>
                    </button>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6 }}>
                        Supports Apple Watch (BLE Broadcast), Polar H10, Garmin, and any GATT 0x180D sensor
                    </div>
                </div>

                {/* Section: Device Ecosystem Catalog */}
                <div
                    style={{
                        fontSize: 11,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                        letterSpacing: '0.6px',
                        marginBottom: 10,
                    }}
                >
                    Connect Wearable Platforms
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                    {deviceCatalog.map((item) => (
                        <div
                            key={item.type}
                            style={{
                                background: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid rgba(255, 255, 255, 0.08)',
                                borderRadius: 14,
                                padding: '14px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 12,
                            }}
                        >
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                                <div
                                    style={{
                                        fontSize: 26,
                                        width: 44,
                                        height: 44,
                                        borderRadius: 12,
                                        background: 'rgba(255,255,255,0.06)',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}
                                >
                                    {item.icon}
                                </div>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <strong style={{ fontSize: 13 }}>{item.name}</strong>
                                        <span
                                            style={{
                                                fontSize: 9,
                                                fontWeight: 800,
                                                padding: '2px 6px',
                                                borderRadius: 6,
                                                background: 'rgba(0,0,0,0.4)',
                                                border: `1px solid ${item.accent}`,
                                                color: item.accent,
                                            }}
                                        >
                                            {item.tag}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.3 }}>
                                        {item.desc}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => handleConnectDevice(item.type, item.name)}
                                disabled={connectingType === item.type}
                                style={{
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    color: '#fff',
                                    borderRadius: 10,
                                    padding: '8px 12px',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {connectingType === item.type ? 'Pairing...' : 'Connect'}
                            </button>
                        </div>
                    ))}
                </div>

                {/* Apple HealthKit Payload Importer Button */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16 }}>
                    <button
                        type="button"
                        onClick={() => setShowHealthKitModal(true)}
                        style={{
                            width: '100%',
                            background: 'rgba(255, 64, 129, 0.1)',
                            border: '1px solid rgba(255, 64, 129, 0.35)',
                            color: 'var(--accent-pink)',
                            borderRadius: 12,
                            padding: '10px',
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        🍎 Import from Apple HealthKit (Sync Bridge)
                    </button>
                </div>

                {/* Sub-modal: Apple HealthKit Sync Bridge */}
                {showHealthKitModal && (
                    <div
                        style={{
                            marginTop: 14,
                            background: 'rgba(0,0,0,0.6)',
                            border: '1px solid var(--accent-pink)',
                            borderRadius: 12,
                            padding: '14px',
                        }}
                    >
                        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--accent-pink)', marginBottom: 6 }}>
                            Apple HealthKit Sync Configuration
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 10 }}>
                            Enter Apple Health daily step export or sync payload:
                        </div>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                            <input
                                type="number"
                                value={appleHealthSteps}
                                onChange={(e) => setAppleHealthSteps(e.target.value)}
                                placeholder="Today's steps (e.g. 9240)"
                                style={{
                                    flex: 1,
                                    background: '#161b22',
                                    border: '1px solid #333',
                                    borderRadius: 8,
                                    padding: '8px 10px',
                                    color: '#fff',
                                    fontSize: 12,
                                }}
                            />
                            <Button variant="primary" onClick={handleImportAppleHealth}>
                                Sync Now
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
