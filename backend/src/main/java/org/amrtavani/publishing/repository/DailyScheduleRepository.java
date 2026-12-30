package org.amrtavani.publishing.repository;

import org.amrtavani.publishing.domain.DailySchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.Optional;

public interface DailyScheduleRepository extends JpaRepository<DailySchedule, LocalDate> {
    @Query("""
        SELECT ds FROM DailySchedule ds
        JOIN FETCH ds.quotation q
        JOIN FETCH q.source s
        LEFT JOIN FETCH q.lecture l
        JOIN FETCH ds.photograph p
        WHERE ds.publishDate = :date
          AND ds.isPublished = true
          AND q.status = 'PUBLISHED'
          AND p.status = 'PUBLISHED'
        """)
    Optional<DailySchedule> findPublishedByDate(@Param("date") LocalDate date);
}