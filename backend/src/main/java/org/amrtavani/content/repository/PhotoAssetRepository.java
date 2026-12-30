package org.amrtavani.content.repository;

import org.amrtavani.content.domain.PhotoAsset;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface PhotoAssetRepository extends JpaRepository<PhotoAsset, UUID> {
    List<PhotoAsset> findAllByOrderByCreatedAtDesc();
}