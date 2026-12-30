package org.amrtavani.content.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "archival_sources")
public class ArchivalSource {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(nullable = false, length = 300) private String title;
    @Column(name = "source_type", nullable = false, length = 50) private String sourceType;
    @Column(nullable = false, length = 200) private String institution;
    @Column(name = "archive_reference") private String archiveReference;
    @Column(name = "original_url") private String originalUrl;
    @Column(name = "recorded_or_published_date") private LocalDate recordedOrPublishedDate;
    @Column(name = "location_recorded", length = 200) private String locationRecorded;
    @Column(name = "language_code", nullable = false, length = 10) private String languageCode = "en";
    @Enumerated(EnumType.STRING) @Column(name = "rights_status", nullable = false, length = 45)
    private RightsStatus rightsStatus = RightsStatus.PENDING_CLEARANCE;
    @Column(name = "permission_document_ref") private String permissionDocumentRef;
    @Column(name = "attribution_text", nullable = false) private String attributionText;
    @Column(name = "verified_by") private UUID verifiedBy;
    @Column(name = "verified_at") private Instant verifiedAt;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }
    public String getInstitution() { return institution; }
    public void setInstitution(String institution) { this.institution = institution; }
    public String getArchiveReference() { return archiveReference; }
    public void setArchiveReference(String archiveReference) { this.archiveReference = archiveReference; }
    public String getOriginalUrl() { return originalUrl; }
    public void setOriginalUrl(String originalUrl) { this.originalUrl = originalUrl; }
    public LocalDate getRecordedOrPublishedDate() { return recordedOrPublishedDate; }
    public void setRecordedOrPublishedDate(LocalDate d) { this.recordedOrPublishedDate = d; }
    public String getLocationRecorded() { return locationRecorded; }
    public void setLocationRecorded(String locationRecorded) { this.locationRecorded = locationRecorded; }
    public String getLanguageCode() { return languageCode; }
    public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }
    public RightsStatus getRightsStatus() { return rightsStatus; }
    public void setRightsStatus(RightsStatus rightsStatus) { this.rightsStatus = rightsStatus; }
    public String getPermissionDocumentRef() { return permissionDocumentRef; }
    public void setPermissionDocumentRef(String ref) { this.permissionDocumentRef = ref; }
    public String getAttributionText() { return attributionText; }
    public void setAttributionText(String attributionText) { this.attributionText = attributionText; }
    public UUID getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(UUID verifiedBy) { this.verifiedBy = verifiedBy; }
    public Instant getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }
    public Instant getCreatedAt() { return createdAt; }
}