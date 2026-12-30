package org.amrtavani.admin.web;

import org.amrtavani.content.domain.Quotation;
import org.amrtavani.content.repository.QuotationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/quotations")
public class AdminAudioClipController {

    public record AudioClipRequest(String audioUrl, Integer clipStartSec, Integer clipEndSec) {}

    private final QuotationRepository quotationRepo;

    public AdminAudioClipController(QuotationRepository quotationRepo) {
        this.quotationRepo = quotationRepo;
    }

    @PatchMapping("/{id}/audio-clip")
    public ResponseEntity<?> attachAudioClip(@PathVariable UUID id, @RequestBody AudioClipRequest req) {
        Quotation q = quotationRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Quotation not found"));
        q.setAudioUrl(req.audioUrl());
        q.setClipStartSec(req.clipStartSec());
        q.setClipEndSec(req.clipEndSec());
        quotationRepo.save(q);
        return ResponseEntity.ok(Map.of("id", q.getId(), "audioUrl", q.getAudioUrl() != null ? q.getAudioUrl() : ""));
    }
}