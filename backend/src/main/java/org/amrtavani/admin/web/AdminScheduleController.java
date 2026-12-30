package org.amrtavani.admin.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.amrtavani.content.domain.CuratedDailySchedule;
import org.amrtavani.content.domain.PhotoAsset;
import org.amrtavani.content.domain.Quotation;
import org.amrtavani.content.repository.CuratedDailyScheduleRepository;
import org.amrtavani.content.repository.PhotoAssetRepository;
import org.amrtavani.content.repository.QuotationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminScheduleController {

    public record CreatePhotoRequest(
        @NotBlank String imageUrl,
        @NotBlank String caption,
        String locationTaken,
        LocalDate dateTaken,
        @NotBlank String rightsStatus,
        @NotBlank String attributionText
    ) {}

    public record ScheduleTodayRequest(
        @NotNull LocalDate scheduleDate,
        @NotNull UUID quotationId,
        UUID photoId,
        String observanceNote
    ) {}

    private final PhotoAssetRepository photoRepo;
    private final QuotationRepository quotationRepo;
    private final CuratedDailyScheduleRepository scheduleRepo;

    public AdminScheduleController(
        PhotoAssetRepository photoRepo,
        QuotationRepository quotationRepo,
        CuratedDailyScheduleRepository scheduleRepo
    ) {
        this.photoRepo = photoRepo;
        this.quotationRepo = quotationRepo;
        this.scheduleRepo = scheduleRepo;
    }

    @GetMapping("/photos")
    public List<PhotoAsset> listPhotos() {
        return photoRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/photos")
    public PhotoAsset createPhoto(@Valid @RequestBody CreatePhotoRequest req) {
        PhotoAsset p = new PhotoAsset();
        p.setImageUrl(req.imageUrl().trim());
        p.setCaption(req.caption().trim());
        p.setLocationTaken(req.locationTaken());
        p.setDateTaken(req.dateTaken());
        p.setRightsStatus(req.rightsStatus());
        p.setAttributionText(req.attributionText().trim());
        return photoRepo.save(p);
    }

    @PostMapping("/schedule")
    @Transactional
    public ResponseEntity<?> scheduleDaily(@Valid @RequestBody ScheduleTodayRequest req) {
        Quotation quotation = quotationRepo.findById(req.quotationId())
            .orElseThrow(() -> new IllegalArgumentException("Quotation not found"));

        if (!"PUBLISHED".equals(quotation.getStatus().name())) {
            return ResponseEntity.badRequest().body("Only PUBLISHED quotations can be scheduled for daily release.");
        }

        PhotoAsset photo = null;
        if (req.photoId() != null) {
            photo = photoRepo.findById(req.photoId())
                .orElseThrow(() -> new IllegalArgumentException("Photo asset not found"));
            if ("RESTRICTED_DO_NOT_PUBLISH".equals(photo.getRightsStatus()) || "PENDING_CLEARANCE".equals(photo.getRightsStatus())) {
                return ResponseEntity.badRequest().body("Selected photo does not have publication rights clearance.");
            }
        }

        CuratedDailySchedule schedule = scheduleRepo.findByScheduleDate(req.scheduleDate())
            .orElseGet(CuratedDailySchedule::new);
        schedule.setScheduleDate(req.scheduleDate());
        schedule.setQuotation(quotation);
        schedule.setPhoto(photo);
        schedule.setObservanceNote(req.observanceNote());
        schedule.setUpdatedAt(Instant.now());

        CuratedDailySchedule saved = scheduleRepo.save(schedule);
        return ResponseEntity.ok(Map.of(
            "id", saved.getId(),
            "scheduleDate", saved.getScheduleDate(),
            "quotationId", quotation.getId(),
            "photoId", photo != null ? photo.getId() : "",
            "observanceNote", saved.getObservanceNote() != null ? saved.getObservanceNote() : ""
        ));
    }
}