package org.amrtavani.content.repository;

import org.amrtavani.content.domain.Quotation;
import org.amrtavani.content.domain.WorkflowStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.UUID;

public interface QuotationRepository extends JpaRepository<Quotation, UUID> {
    @Query("""
        SELECT q FROM Quotation q
        JOIN FETCH q.source s
        LEFT JOIN FETCH q.lecture l
        LEFT JOIN FETCH q.category c
        WHERE q.status = 'PUBLISHED'
          AND s.rightsStatus IN ('PUBLIC_DOMAIN', 'INSTITUTIONAL_PERMISSION_GRANTED', 'FAIR_USE_EXCERPT')
          AND (:categorySlug IS NULL OR c.slug = :categorySlug)
          AND (:lang IS NULL OR q.originalLanguage = :lang)
          AND (:keyword IS NULL OR LOWER(q.exactQuote) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(COALESCE(q.englishTranslation, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(s.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
        ORDER BY q.publishedAt DESC
        """)
    Page<Quotation> searchPublished(@Param("keyword") String keyword, @Param("categorySlug") String categorySlug, @Param("lang") String lang, Pageable pageable);

    Page<Quotation> findByStatusOrderByCreatedAtDesc(WorkflowStatus status, Pageable pageable);
}