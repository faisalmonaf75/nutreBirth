package com.nutreBirth.service.repo;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.nutreBirth.service.Entity.WearableDeviceEntity;

@Repository
public interface WearableDeviceRepository extends JpaRepository<WearableDeviceEntity, UUID> {
    Optional<WearableDeviceEntity> findByDeviceId(String deviceId);
    List<WearableDeviceEntity> findByOwnerEmail(String ownerEmail);
}
