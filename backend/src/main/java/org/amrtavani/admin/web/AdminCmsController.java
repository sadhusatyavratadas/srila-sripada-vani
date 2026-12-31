package org.amrtavani.admin.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.amrtavani.admin.domain.AuditLog;
import org.amrtavani.admin.repository.AuditLogRepository;
import org.amrtavani.content.domain.*;
import org.amrtavani.content.repository.*;
import org.amrtavani.publishing.domain.DailySchedule;
import org.amrtavani.publishing.repository.DailyScheduleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminCmsController {

    public record CreateSourceRequest(
        @NotBlank String title, @NotBlank String sourceType, @NotBlank String institution,
        String archiveReference, String originalUrl, LocalDate recordedOrPublishedDate,
        String locationRecorded, String languageCode, @NotNull RightsStatus rightsStatus,
        String permissionDocumentRef, @NotBlank String attributionText
    ) {}

    public record CreateQuotationRequest(
        @NotNull UUID sourceId, UUID lectureId, @NotBlank String exactQuote,
        @NotBlank String originalLanguage, String englishTranslation, String contextualNote,
        Integer lectureTimestampStartSec, Integer lectureTimestampEndSec,
        String pageReference, Integer categoryId
    ) {}

    public record TransitionRequest(@NotNull WorkflowStatus targetStatus, String notes) {}

    public record ScheduleDailyRequest(
        @NotNull LocalDate publishDate, @NotNull UUID quotationId, @NotNull UUID photographId,
        String wallpaperLightUrl, String wallpaperDarkUrl, String themeAccentHex
    ) {}

    private final ArchivalSourceRepository sourceRepository;
    private final QuotationRepository quotationRepository;
    private final PhotographRepository photographRepository;
    private final PhotoAssetRepository photoAssetRepository;
    private final CategoryRepository categoryRepository;
    private final DailyScheduleRepository scheduleRepository;
    private final AuditLogRepository auditLogRepository;

    public AdminCmsController(
        ArchivalSourceRepository sourceRepository, QuotationRepository quotationRepository,
        PhotographRepository photographRepository, PhotoAssetRepository photoAssetRepository, CategoryRepository categoryRepository,
        DailyScheduleRepository scheduleRepository, AuditLogRepository auditLogRepository
    ) {
        this.sourceRepository = sourceRepository;
        this.quotationRepository = quotationRepository;
        this.photographRepository = photographRepository;
        this.photoAssetRepository = photoAssetRepository;
        this.categoryRepository = categoryRepository;
        this.scheduleRepository = scheduleRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @PostMapping("/sources")
    public ArchivalSource createSource(@Valid @RequestBody CreateSourceRequest req, Authentication auth) {
        ArchivalSource s = new ArchivalSource();
        s.setTitle(req.title());
        s.setSourceType(req.sourceType());
        s.setInstitution(req.institution());
        s.setArchiveReference(req.archiveReference());
        s.setOriginalUrl(req.originalUrl());
        s.setRecordedOrPublishedDate(req.recordedOrPublishedDate());
        s.setLocationRecorded(req.locationRecorded());
        if (req.languageCode() != null) s.setLanguageCode(req.languageCode());
        s.setRightsStatus(req.rightsStatus());
        s.setPermissionDocumentRef(req.permissionDocumentRef());
        s.setAttributionText(req.attributionText());
        ArchivalSource saved = sourceRepository.save(s);
        auditLogRepository.save(new AuditLog(parseAdminId(auth), "SOURCE", saved.getId(), "CREATED", null, saved.getTitle(), null));
        return saved;
    }

    @PostMapping("/quotations")
    public Quotation createQuotation(@Valid @RequestBody CreateQuotationRequest req, Authentication auth) {
        ArchivalSource source = sourceRepository.findById(req.sourceId())
            .orElseThrow(() -> new IllegalArgumentException("Archival source not found"));
        Quotation q = new Quotation();
        q.setSource(source);
        q.setExactQuote(req.exactQuote());
        q.setOriginalLanguage(req.originalLanguage());
        q.setEnglishTranslation(req.englishTranslation());
        q.setContextualNote(req.contextualNote());
        q.setLectureTimestampStartSec(req.lectureTimestampStartSec());
        q.setLectureTimestampEndSec(req.lectureTimestampEndSec());
        q.setPageReference(req.pageReference());
        if (req.categoryId() != null) categoryRepository.findById(req.categoryId()).ifPresent(q::setCategory);
        q.setCreatedBy(parseAdminId(auth));
        Quotation saved = quotationRepository.save(q);
        auditLogRepository.save(new AuditLog(parseAdminId(auth), "QUOTATION", saved.getId(), "CREATED", null, "DRAFT", null));
        return saved;
    }

    public record EmailIngestRequest(String exactQuote, String sourceTitle, String recordedDate, String photoUrl) {}

    @PostMapping("/quotations/ingest-email")
    public Quotation ingestEmailQuotation(@RequestBody EmailIngestRequest req, Authentication auth) {
        ArchivalSource source = sourceRepository.findAll().stream().findFirst().orElseGet(() -> {
            ArchivalSource s = new ArchivalSource();
            s.setTitle(req.sourceTitle() != null ? req.sourceTitle() : "Daily Email Quote");
            s.setSourceType("BOOK");
            s.setInstitution("T.D. Singh Foundation");
            s.setLanguageCode("en");
            s.setRightsStatus(RightsStatus.INSTITUTIONAL_PERMISSION_GRANTED);
            s.setAttributionText("His Divine Grace Bhaktisvarupa Damodara Swami (Dr. T. D. Singh)");
            return sourceRepository.save(s);
        });
        Quotation q = new Quotation();
        q.setSource(source);
        q.setExactQuote(req.exactQuote());
        q.setOriginalLanguage("en");
        q.setPageReference(req.recordedDate());
        q.setStatus(WorkflowStatus.PUBLISHED);
        q.setPublishedAt(java.time.Instant.now());
        q.setCreatedBy(parseAdminId(auth));
        Quotation savedQ = quotationRepository.save(q);
        if (req.photoUrl() != null && !req.photoUrl().isBlank()) {
            PhotoAsset pa = new PhotoAsset();
            pa.setImageUrl(req.photoUrl());
            pa.setCaption("Quote of the day — " + (req.recordedDate() != null ? req.recordedDate() : ""));
            pa.setRightsStatus("APPROVED");
            pa.setAttributionText("His Divine Grace Bhaktisvarupa Damodara Swami (Dr. T. D. Singh)");
            photoAssetRepository.save(pa);
        }
        return savedQ;
    }

    @PatchMapping("/quotations/{id}/transition")
    public ResponseEntity<Quotation> transitionQuotation(
        @PathVariable UUID id, @Valid @RequestBody TransitionRequest req, Authentication auth
    ) {
        Quotation q = quotationRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Quotation not found"));
        if ((req.targetStatus() == WorkflowStatus.APPROVED || req.targetStatus() == WorkflowStatus.PUBLISHED)
            && !q.getSource().getRightsStatus().isPublishable()) {
            throw new IllegalStateException("Archival source rights are not cleared for publication.");
        }
        WorkflowStatus previous = q.getStatus();
        q.setStatus(req.targetStatus());
        if (req.targetStatus() == WorkflowStatus.PUBLISHED) q.setPublishedAt(Instant.now());
        Quotation saved = quotationRepository.save(q);
        auditLogRepository.save(new AuditLog(
            parseAdminId(auth), "QUOTATION", saved.getId(), "STATUS_CHANGED",
            previous.name(), req.targetStatus().name(), req.notes()
        ));
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/schedules")
    @PreAuthorize("hasAnyRole('PUBLISHER', 'SUPER_ADMIN')")
    public DailySchedule scheduleDaily(@Valid @RequestBody ScheduleDailyRequest req, Authentication auth) {
        Quotation q = quotationRepository.findById(req.quotationId()).orElseThrow();
        Photograph p = photographRepository.findById(req.photographId()).orElseThrow();
        if (q.getStatus() != WorkflowStatus.PUBLISHED || p.getStatus() != WorkflowStatus.PUBLISHED) {
            throw new IllegalStateException("Both quotation and photograph must be PUBLISHED before scheduling.");
        }
        DailySchedule schedule = new DailySchedule();
        schedule.setPublishDate(req.publishDate());
        schedule.setQuotation(q);
        schedule.setPhotograph(p);
        schedule.setWallpaperLightUrl(req.wallpaperLightUrl());
        schedule.setWallpaperDarkUrl(req.wallpaperDarkUrl());
        if (req.themeAccentHex() != null) schedule.setThemeAccentHex(req.themeAccentHex());
        schedule.setScheduledBy(parseAdminId(auth));
        schedule.setPublished(true);
        DailySchedule saved = scheduleRepository.save(schedule);
        auditLogRepository.save(new AuditLog(parseAdminId(auth), "SCHEDULE", q.getId(), "SCHEDULED_FOR_" + req.publishDate(), null, "PUBLISHED", null));
        return saved;
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Page<AuditLog> getAuditLogs(@RequestParam(defaultValue = "0") int page) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, 50));
    }

    private UUID parseAdminId(Authentication auth) {
        if (auth == null || auth.getName() == null) return null;
        try { return UUID.fromString(auth.getName()); } catch (IllegalArgumentException ex) { return null; }
    }
}