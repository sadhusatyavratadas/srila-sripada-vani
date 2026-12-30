package org.amrtavani.content.repository;

import org.amrtavani.content.domain.ArchivalSource;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface ArchivalSourceRepository extends JpaRepository<ArchivalSource, UUID> {}