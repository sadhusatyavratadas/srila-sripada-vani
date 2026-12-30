package org.amrtavani.content.repository;

import org.amrtavani.content.domain.Lecture;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.UUID;

public interface LectureRepository extends JpaRepository<Lecture, UUID> {
    @Query("""
        SELECT l FROM Lecture l
        JOIN FETCH l.source s
        WHERE l.status = 'PUBLISHED'
          AND s.rightsStatus IN ('PUBLIC_DOMAIN', 'INSTITUTIONAL_PERMISSION_GRANTED', 'FAIR_USE_EXCERPT')
          AND (:categorySlug IS NULL OR l.categorySlug = :categorySlug)
          AND (:keyword IS NULL OR LOWER(l.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(COALESCE(l.description, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
        ORDER BY l.lectureDate DESC NULLS LAST
        """)
    Page<Lecture> searchPublished(@Param("keyword") String keyword, @Param("categorySlug") String categorySlug, Pageable pageable);
}