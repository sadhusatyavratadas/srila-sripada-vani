package org.amrtavani.content.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "photographs")
public class Photograph {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "source_id", nullable = false)
    private ArchivalSource source;
    @Column(nullable = false, length = 200) private String title;
    private String caption;
    @Column(name = "year_taken") private Integer yearTaken;
    @Column(name = "place_taken", length = 150) private String placeTaken;
    @Column(name = "storage_key", nullable = false, length = 500) private String storageKey;
    @Column(name = "public_url", nullable = false) private String publicUrl;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    private WorkflowStatus status = WorkflowStatus.DRAFT;
    @Column(name = "created_by") private UUID createdBy;
    @Column(name = "approved_by") private UUID approvedBy;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public ArchivalSource getSource() { return source; }
    public void setSource(ArchivalSource source) { this.source = source; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public Integer getYearTaken() { return yearTaken; }
    public void setYearTaken(Integer yearTaken) { this.yearTaken = yearTaken; }
    public String getPlaceTaken() { return placeTaken; }
    public void setPlaceTaken(String placeTaken) { this.placeTaken = placeTaken; }
    public String getStorageKey() { return storageKey; }
    public void setStorageKey(String storageKey) { this.storageKey = storageKey; }
    public String getPublicUrl() { return publicUrl; }
    public void setPublicUrl(String publicUrl) { this.publicUrl = publicUrl; }
    public WorkflowStatus getStatus() { return status; }
    public void setStatus(WorkflowStatus status) { this.status = status; }
    public UUID getCreatedBy() { return createdBy; }
    public void setCreatedBy(UUID createdBy) { this.createdBy = createdBy; }
    public UUID getApprovedBy() { return approvedBy; }
    public void setApprovedBy(UUID approvedBy) { this.approvedBy = approvedBy; }
}