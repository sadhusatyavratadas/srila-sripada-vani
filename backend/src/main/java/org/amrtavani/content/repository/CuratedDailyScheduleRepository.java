package org.amrtavani.content.repository;

import org.amrtavani.content.domain.CuratedDailySchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

public interface CuratedDailyScheduleRepository extends JpaRepository<CuratedDailySchedule, UUID> {
    Optional<CuratedDailySchedule> findByScheduleDate(LocalDate scheduleDate);
}