package org.amrtavani.content.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "lectures")
public class Lecture {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "source_id", nullable = false)
    private ArchivalSource source;
    @Column(nullable = false, length = 300) private String title;
    private String description;
    @Column(name = "category_slug", length = 80) private String categorySlug;
    @Column(name = "lecture_date") private LocalDate lectureDate;
    @Column(length = 200) private String location;
    @Column(name = "language_code", nullable = false, length = 10) private String languageCode = "en";
    @Column(name = "duration_seconds", nullable = false) private Integer durationSeconds;
    @Column(name = "audio_storage_key", nullable = false, length = 500) private String audioStorageKey;
    @Column(name = "audio_stream_url", nullable = false) private String audioStreamUrl;
    @Column(name = "allow_offline_download", nullable = false) private boolean allowOfflineDownload = false;
    @Column(name = "transcript_text") private String transcriptText;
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
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategorySlug() { return categorySlug; }
    public void setCategorySlug(String categorySlug) { this.categorySlug = categorySlug; }
    public LocalDate getLectureDate() { return lectureDate; }
    public void setLectureDate(LocalDate lectureDate) { this.lectureDate = lectureDate; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getLanguageCode() { return languageCode; }
    public void setLanguageCode(String languageCode) { this.languageCode = languageCode; }
    public Integer getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(Integer durationSeconds) { this.durationSeconds = durationSeconds; }
    public String getAudioStorageKey() { return audioStorageKey; }
    public void setAudioStorageKey(String audioStorageKey) { this.audioStorageKey = audioStorageKey; }
    public String getAudioStreamUrl() { return audioStreamUrl; }
    public void setAudioStreamUrl(String audioStreamUrl) { this.audioStreamUrl = audioStreamUrl; }
    public boolean isAllowOfflineDownload() { return allowOfflineDownload; }
    public void setAllowOfflineDownload(boolean allowOfflineDownload) { this.allowOfflineDownload = allowOfflineDownload; }
    public String getTranscriptText() { return transcriptText; }
    public void setTranscriptText(String transcriptText) { this.transcriptText = transcriptText; }
    public WorkflowStatus getStatus() { return status; }
    public void setStatus(WorkflowStatus status) { this.status = status; }
    public UUID getCreatedBy() { return createdBy; }
    public void setCreatedBy(UUID createdBy) { this.createdBy = createdBy; }
    public UUID getApprovedBy() { return approvedBy; }
    public void setApprovedBy(UUID approvedBy) { this.approvedBy = approvedBy; }
}