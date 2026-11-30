package com.ecof.os.ownership.repository;

import com.ecof.os.ownership.entity.OwnershipAccountEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OwnershipAccountRepository extends JpaRepository<OwnershipAccountEntity, UUID> {
    List<OwnershipAccountEntity> findByStoreIdOrderByVestedPercentageDesc(UUID storeId);
}
