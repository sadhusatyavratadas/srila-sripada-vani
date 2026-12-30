package org.amrtavani.panchang.repository;

import org.amrtavani.panchang.domain.VaishnavaEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface VaishnavaEventRepository extends JpaRepository<VaishnavaEvent, UUID> {
    List<VaishnavaEvent> findByEventDateBetweenOrderByEventDateAsc(LocalDate start, LocalDate end);
}