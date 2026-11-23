package com.nutreBirth.service.repo;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nutreBirth.service.Entity.BiometricTelemetryEntity;

@Repository
public interface BiometricTelemetryRepository extends JpaRepository<BiometricTelemetryEntity, UUID> {
    Optional<BiometricTelemetryEntity> findFirstByOrderByTimestampDesc();
    List<BiometricTelemetryEntity> findTop50ByOrderByTimestampDesc();
    List<BiometricTelemetryEntity> findByTimestampBetweenOrderByTimestampAsc(Instant start, Instant end);
}
