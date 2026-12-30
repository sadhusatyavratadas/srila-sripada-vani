package org.amrtavani.content.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "quotations")
public class Quotation {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "source_id", nullable = false)
    private ArchivalSource source;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "lecture_id")
    private Lecture lecture;
    @Column(name = "exact_quote", nullable = false) private String exactQuote;
    @Column(name = "original_language", nullable = false, length = 10) private String originalLanguage = "en";
    @Column(name = "english_translation") private String englishTranslation;
    @Column(name = "contextual_note") private String contextualNote;
    @Column(name = "lecture_timestamp_start_sec") private Integer lectureTimestampStartSec;
    @Column(name = "lecture_timestamp_end_sec") private Integer lectureTimestampEndSec;
    @Column(name = "page_reference", length = 60) private String pageReference;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id")
    private Category category;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 30)
    private WorkflowStatus status = WorkflowStatus.DRAFT;
    @Column(name = "verification_notes") private String verificationNotes;
    @Column(name = "created_by") private UUID createdBy;
    @Column(name = "verified_by") private UUID verifiedBy;
    @Column(name = "approved_by") private UUID approvedBy;
    @Column(name = "published_at") private Instant publishedAt;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt = Instant.now();
    @Column(name = "updated_at", nullable = false) private Instant updatedAt = Instant.now();

    @PreUpdate public void onUpdate() { this.updatedAt = Instant.now(); }

    public UUID getId() { return id; }
    public ArchivalSource getSource() { return source; }
    public void setSource(ArchivalSource source) { this.source = source; }
    public Lecture getLecture() { return lecture; }
    public void setLecture(Lecture lecture) { this.lecture = lecture; }
    public String getExactQuote() { return exactQuote; }
    public void setExactQuote(String exactQuote) { this.exactQuote = exactQuote; }
    public String getOriginalLanguage() { return originalLanguage; }
    public void setOriginalLanguage(String originalLanguage) { this.originalLanguage = originalLanguage; }
    public String getEnglishTranslation() { return englishTranslation; }
    public void setEnglishTranslation(String englishTranslation) { this.englishTranslation = englishTranslation; }
    public String getContextualNote() { return contextualNote; }
    public void setContextualNote(String contextualNote) { this.contextualNote = contextualNote; }
    public Integer getLectureTimestampStartSec() { return lectureTimestampStartSec; }
    public void setLectureTimestampStartSec(Integer s) { this.lectureTimestampStartSec = s; }
    public Integer getLectureTimestampEndSec() { return lectureTimestampEndSec; }
    public void setLectureTimestampEndSec(Integer e) { this.lectureTimestampEndSec = e; }
    public String getPageReference() { return pageReference; }
    public void setPageReference(String pageReference) { this.pageReference = pageReference; }
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }
    public WorkflowStatus getStatus() { return status; }
    public void setStatus(WorkflowStatus status) { this.status = status; }
    public String getVerificationNotes() { return verificationNotes; }
    public void setVerificationNotes(String verificationNotes) { this.verificationNotes = verificationNotes; }
    public UUID getCreatedBy() { return createdBy; }
    public void setCreatedBy(UUID createdBy) { this.createdBy = createdBy; }
    public UUID getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(UUID verifiedBy) { this.verifiedBy = verifiedBy; }
    public UUID getApprovedBy() { return approvedBy; }
    public void setApprovedBy(UUID approvedBy) { this.approvedBy = approvedBy; }
    public Instant getPublishedAt() { return publishedAt; }
    public void setPublishedAt(Instant publishedAt) { this.publishedAt = publishedAt; }
    public Instant getCreatedAt() { return createdAt; }

    @Column(length = 1000)
    private String audioUrl;

    private Integer clipStartSec;

    private Integer clipEndSec;

    public String getAudioUrl() { return audioUrl; }
    public void setAudioUrl(String audioUrl) { this.audioUrl = audioUrl; }
    public Integer getClipStartSec() { return clipStartSec; }
    public void setClipStartSec(Integer clipStartSec) { this.clipStartSec = clipStartSec; }
    public Integer getClipEndSec() { return clipEndSec; }
    public void setClipEndSec(Integer clipEndSec) { this.clipEndSec = clipEndSec; }
}