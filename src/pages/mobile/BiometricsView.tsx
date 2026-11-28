import React, { useState, useEffect } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import BrandLogo from '../../components/common/BrandLogo'
import LiveHeartRateMeter from '../../components/wearables/LiveHeartRateMeter'
import LiveMetricsGrid from '../../components/wearables/LiveMetricsGrid'
import DeviceConnectionModal from '../../components/wearables/DeviceConnectionModal'
import { wearableService } from '../../services/wearableService'
import type { BiometricTelemetry, WearableDevice } from '../../types'

export default function BiometricsView() {
    const [telemetry, setTelemetry] = useState<BiometricTelemetry>(wearableService.getLatestTelemetry())
    const [connectedDevices, setConnectedDevices] = useState<WearableDevice[]>(wearableService.getConnectedDevices())
    const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false)
    const [uploadedFile, setUploadedFile] = useState<string | null>(null)
    const [isParsing, setIsParsing] = useState(false)

    useEffect(() => {
        const unsubTelemetry = wearableService.subscribeTelemetry(setTelemetry)
        const unsubDevices = wearableService.subscribeDevices(setConnectedDevices)
        return () => {
            unsubTelemetry()
            unsubDevices()
        }
    }, [])

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setIsParsing(true)
            setTimeout(() => {
                setUploadedFile(file.name)
                setIsParsing(false)
            }, 1200)
        }
    }

    const activeDevice = connectedDevices.find((d) => d.isStreaming) || connectedDevices[0]

    return (
        <div className="view-container">
            <header className="header">
                <div className="header-left">
                    <BrandLogo size={36} />
                    <div>
                        <h1 style={{ fontSize: 20 }}>Biometrics &amp; Wearables</h1>
                        <span
                            style={{
                                fontSize: 10,
                                color: activeDevice ? 'var(--accent-green)' : 'var(--accent-cyan)',
                                textTransform: 'uppercase',
                                fontWeight: 800,
                                letterSpacing: '0.5px',
                            }}
                        >
                            {activeDevice ? `● ${activeDevice.name} Live Sync` : '○ No Hardware Connected'}
                        </span>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setIsDeviceModalOpen(true)}
                    style={{
                        background: 'rgba(0, 212, 255, 0.15)',
                        border: '1px solid var(--accent-cyan)',
                        color: 'var(--accent-cyan)',
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 11,
                        cursor: 'pointer',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                    }}
                >
                    <span>⚡ Devices</span>
                    {connectedDevices.length > 0 && (
                        <span
                            style={{
                                background: 'var(--accent-cyan)',
                                color: '#000',
                                borderRadius: '50%',
                                width: 16,
                                height: 16,
                                display: 'inline-flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: 9,
                                fontWeight: 900,
                            }}
                        >
                            {connectedDevices.length}
                        </span>
                    )}
                </button>
            </header>

            <div className="content">
                {/* 1. Hardware Status Banner */}
                <div
                    onClick={() => setIsDeviceModalOpen(true)}
                    style={{
                        background: activeDevice?.isStreaming
                            ? 'linear-gradient(135deg, rgba(0, 255, 136, 0.12), rgba(0, 212, 255, 0.08))'
                            : 'rgba(255, 255, 255, 0.04)',
                        border: activeDevice?.isStreaming
                            ? '1px solid rgba(0, 255, 136, 0.35)'
                            : '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 14,
                        padding: '12px 14px',
                        marginBottom: 16,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 10,
                                background: 'rgba(0, 212, 255, 0.15)',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: 18,
                            }}
                        >
                            {activeDevice?.type === 'apple_watch'
                                ? '🍎'
                                : activeDevice?.type === 'fitbit'
                                ? '⚡'
                                : activeDevice?.type === 'garmin'
                                ? '🏃'
                                : activeDevice?.type === 'whoop'
                                ? '⭕'
                                : '📡'}
                        </div>
                        <div>
                            <div style={{ fontSize: 12, fontWeight: 800 }}>
                                {activeDevice ? activeDevice.name : 'Connect Fitness Wearables'}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                                {activeDevice?.isStreaming
                                    ? `Live Real-Time Stream Active • 🔋 ${activeDevice.batteryLevel || 88}%`
                                    : 'Tap to pair Apple Watch, Fitbit, or Garmin over BLE/Cloud'}
                            </div>
                        </div>
                    </div>

                    <span
                        style={{
                            fontSize: 10,
                            color: activeDevice?.isStreaming ? 'var(--accent-green)' : 'var(--accent-cyan)',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                        }}
                    >
                        {activeDevice?.isStreaming ? 'STREAMING' : 'CONNECT →'}
                    </span>
                </div>

                {/* 2. Real-Time Heart Rate Monitor */}
                <div style={{ marginBottom: 15 }}>
                    <LiveHeartRateMeter telemetry={telemetry} />
                </div>

                {/* 3. Real-Time Biometric Metrics Grid */}
                <div style={{ marginBottom: 15 }}>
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
                        Live Telemetry
                    </div>
                    <LiveMetricsGrid telemetry={telemetry} />
                </div>

                {/* 4. Hydration & Resting Daily Targets */}
                <div className="grid-2" style={{ marginBottom: 15, gap: 10 }}>
                    <Card style={{ margin: 0, textAlign: 'center', padding: '14px 10px' }}>
                        <div style={{ fontSize: 22, marginBottom: 4 }}>💧</div>
                        <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--accent-cyan)' }}>
                            2.8L / 3.5L
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                            Daily Hydration
                        </div>
                    </Card>

                    <Card style={{ margin: 0, textAlign: 'center', padding: '14px 10px' }}>
                        <div style={{ fontSize: 22, marginBottom: 4 }}>🫀</div>
                        <div style={{ fontSize: 18, fontWeight: 900, color: 'var(--accent-pink)' }}>
                            {telemetry.restingHeartRate || 62} <span style={{ fontSize: 11 }}>bpm</span>
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                            Resting HR Baseline
                        </div>
                    </Card>
                </div>

                {/* 5. Body Composition */}
                <div className="section-title">Body Composition</div>
                <Card style={{ marginBottom: 15 }}>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 10,
                            fontSize: 13,
                            fontWeight: 600,
                        }}
                    >
                        <span>BMI</span>
                        <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>
                            22.4 (Normal)
                        </span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 10,
                            fontSize: 13,
                            fontWeight: 600,
                        }}
                    >
                        <span>Body Fat %</span>
                        <span style={{ color: 'var(--text-main)' }}>16.5%</span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginBottom: 10,
                            fontSize: 13,
                            fontWeight: 600,
                        }}
                    >
                        <span>Muscle Mass</span>
                        <span style={{ color: 'var(--accent-cyan)' }}>34.2 kg</span>
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 13,
                            fontWeight: 600,
                        }}
                    >
                        <span>Visceral Fat</span>
                        <span style={{ color: 'var(--accent-green)' }}>Level 4</span>
                    </div>
                </Card>

                {/* 6. Blood Reports PDF Parser */}
                <div className="section-title">Blood Reports (PDF Parser)</div>
                <Card
                    style={{
                        borderColor: 'var(--accent-yellow)',
                        background: 'rgba(255, 193, 7, 0.05)',
                        marginBottom: 15,
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 10,
                        }}
                    >
                        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--accent-yellow)' }}>
                            🔔 3-Month Alert
                        </span>
                        <span
                            style={{
                                fontSize: 10,
                                background: '#332200',
                                color: 'var(--accent-yellow)',
                                padding: '3px 8px',
                                borderRadius: 4,
                                fontWeight: 800,
                            }}
                        >
                            Due Now
                        </span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 15, lineHeight: 1.4 }}>
                        It has been 90 days since your last lipid/HbA1c panel. Please upload a new lab report to recalibrate your biomarker trends.
                    </p>

                    <label
                        style={{
                            border: '2px dashed #444',
                            borderRadius: 12,
                            padding: '18px 12px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            display: 'block',
                            transition: 'all 0.2s ease',
                            background: '#161b22',
                        }}
                    >
                        <input
                            type="file"
                            accept=".pdf,image/*"
                            style={{ display: 'none' }}
                            onChange={handleFileUpload}
                        />
                        <div style={{ fontSize: 24, marginBottom: 5 }}>📄</div>
                        <div style={{ fontSize: 12, fontWeight: 700 }}>
                            {isParsing
                                ? 'Parsing Blood Biomarkers (OCR)...'
                                : uploadedFile
                                ? `✓ Processed: ${uploadedFile}`
                                : 'Tap to Upload Lab PDF'}
                        </div>
                        {uploadedFile && (
                            <div style={{ fontSize: 10, color: 'var(--accent-green)', marginTop: 4 }}>
                                Extracted: HbA1c (5.3%), Triglycerides (98 mg/dL), Total Cholesterol (172 mg/dL)
                            </div>
                        )}
                    </label>
                </Card>

                <Button
                    variant="secondary"
                    onClick={() => alert('Phlebotomist scheduled! A certified lab partner will contact you for home collection.')}
                >
                    Book Blood Test (Phlebotomist)
                </Button>
            </div>

            {/* Device Connection Modal */}
            <DeviceConnectionModal
                isOpen={isDeviceModalOpen}
                onClose={() => setIsDeviceModalOpen(false)}
                connectedDevices={connectedDevices}
            />
        </div>
    )
}
