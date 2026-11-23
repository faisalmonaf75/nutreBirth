package com.nutreBirth.service.controller;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nutreBirth.service.Entity.BiometricTelemetryEntity;
import com.nutreBirth.service.Entity.WearableDeviceEntity;
import com.nutreBirth.service.repo.BiometricTelemetryRepository;
import com.nutreBirth.service.repo.WearableDeviceRepository;

@RestController
@RequestMapping("/api/wearables")
public class WearableController {

    private static final Logger log = LoggerFactory.getLogger(WearableController.class);

    private final WearableDeviceRepository deviceRepository;
    private final BiometricTelemetryRepository telemetryRepository;

    public WearableController(WearableDeviceRepository deviceRepository,
                              BiometricTelemetryRepository telemetryRepository) {
        this.deviceRepository = deviceRepository;
        this.telemetryRepository = telemetryRepository;
    }

    @GetMapping("/devices")
    public ResponseEntity<List<WearableDeviceEntity>> getDevices() {
        return ResponseEntity.ok(deviceRepository.findAll());
    }

    @PostMapping("/connect")
    public ResponseEntity<WearableDeviceEntity> connectDevice(@RequestBody Map<String, Object> body) {
        String deviceId = (String) body.getOrDefault("id", "dev_" + System.currentTimeMillis());
        String name = (String) body.getOrDefault("name", "Fitness Wearable");
        String type = (String) body.getOrDefault("type", "apple_watch");
        String syncProtocol = (String) body.getOrDefault("syncProtocol", "simulated");
        Integer battery = body.get("batteryLevel") != null ? ((Number) body.get("batteryLevel")).intValue() : 88;

        WearableDeviceEntity entity = deviceRepository.findByDeviceId(deviceId)
                .orElse(new WearableDeviceEntity());

        entity.setDeviceId(deviceId);
        entity.setName(name);
        entity.setDeviceType(type);
        entity.setStatus("streaming");
        entity.setBatteryLevel(battery);
        entity.setSyncProtocol(syncProtocol);
        entity.setLastSyncTimestamp(Instant.now());

        WearableDeviceEntity saved = deviceRepository.save(entity);
        log.info("Wearable connected successfully: {} ({})", name, type);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/disconnect/{id}")
    public ResponseEntity<?> disconnectDevice(@PathVariable("id") String deviceId) {
        deviceRepository.findByDeviceId(deviceId).ifPresent(deviceRepository::delete);
        log.info("Wearable disconnected: {}", deviceId);
        return ResponseEntity.ok(Map.of("success", true, "deviceId", deviceId));
    }

    @PostMapping("/telemetry")
    public ResponseEntity<?> receiveTelemetry(@RequestBody Map<String, Object> body) {
        BiometricTelemetryEntity entity = new BiometricTelemetryEntity();
        entity.setDeviceType((String) body.getOrDefault("deviceType", "apple_watch"));

        if (body.get("heartRate") != null) {
            entity.setHeartRate(((Number) body.get("heartRate")).intValue());
        }
        if (body.get("restingHeartRate") != null) {
            entity.setRestingHeartRate(((Number) body.get("restingHeartRate")).intValue());
        }
        if (body.get("hrvMs") != null) {
            entity.setHrvMs(((Number) body.get("hrvMs")).intValue());
        }
        if (body.get("steps") != null) {
            entity.setSteps(((Number) body.get("steps")).intValue());
        }
        if (body.get("activeCalories") != null) {
            entity.setActiveCalories(((Number) body.get("activeCalories")).intValue());
        }
        if (body.get("spo2") != null) {
            entity.setSpo2(((Number) body.get("spo2")).doubleValue());
        }
        if (body.get("respiratoryRate") != null) {
            entity.setRespiratoryRate(((Number) body.get("respiratoryRate")).intValue());
        }
        if (body.get("stressScore") != null) {
            entity.setStressScore(((Number) body.get("stressScore")).intValue());
        }
        if (body.get("recoveryScore") != null) {
            entity.setRecoveryScore(((Number) body.get("recoveryScore")).intValue());
        }

        entity.setTimestamp(Instant.now());
        BiometricTelemetryEntity saved = telemetryRepository.save(entity);
        return ResponseEntity.ok(Map.of("success", true, "id", saved.getId()));
    }

    @GetMapping("/telemetry/live")
    public ResponseEntity<?> getLiveTelemetry() {
        return telemetryRepository.findFirstByOrderByTimestampDesc()
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.ok(Map.of(
                        "heartRate", 72,
                        "restingHeartRate", 62,
                        "hrvMs", 68,
                        "steps", 8432,
                        "activeCalories", 480,
                        "spo2", 99,
                        "recoveryScore", 88
                )));
    }

    @GetMapping("/telemetry/history")
    public ResponseEntity<List<BiometricTelemetryEntity>> getTelemetryHistory() {
        return ResponseEntity.ok(telemetryRepository.findTop50ByOrderByTimestampDesc());
    }

    @PostMapping("/apple-health/sync")
    public ResponseEntity<?> syncAppleHealth(@RequestBody Map<String, Object> payload) {
        log.info("Received Apple HealthKit sync payload: {}", payload);
        return receiveTelemetry(payload);
    }

    @PostMapping("/fitbit/sync")
    public ResponseEntity<?> syncFitbit(@RequestBody Map<String, Object> payload) {
        log.info("Received Fitbit sync payload: {}", payload);
        return receiveTelemetry(payload);
    }
}
