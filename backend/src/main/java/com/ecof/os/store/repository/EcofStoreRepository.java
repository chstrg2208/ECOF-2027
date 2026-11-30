package com.ecof.os.store.repository;

import com.ecof.os.store.entity.EcofStoreEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface EcofStoreRepository extends JpaRepository<EcofStoreEntity, UUID> {
    Optional<EcofStoreEntity> findByCodeIgnoreCase(String code);
}
