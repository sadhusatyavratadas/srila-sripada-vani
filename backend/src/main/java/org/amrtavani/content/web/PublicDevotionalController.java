package org.amrtavani.content.web;

import org.amrtavani.content.domain.Lecture;
import org.amrtavani.content.domain.Quotation;
import org.amrtavani.content.repository.CategoryRepository;
import org.amrtavani.content.repository.LectureRepository;
import org.amrtavani.content.domain.CuratedDailySchedule;
import org.amrtavani.content.domain.PhotoAsset;
import org.amrtavani.content.repository.CuratedDailyScheduleRepository;
import org.amrtavani.content.repository.PhotoAssetRepository;
import org.amrtavani.content.repository.QuotationRepository;
import java.time.temporal.ChronoUnit;
import org.amrtavani.panchang.domain.LocationEntity;
import org.amrtavani.panchang.domain.VaishnavaEvent;
import org.amrtavani.panchang.repository.LocationRepository;
import org.amrtavani.panchang.service.PanchangService;
import org.amrtavani.publishing.repository.DailyScheduleRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicDevotionalController {

    public record QuotationDto(
        UUID id, String exactQuote, String originalLanguage, String englishTranslation,
        String contextualNote, String categoryName, String sourceTitle, String sourceInstitution,
        String sourceAttribution, String sourceUrl, String pageReference,
        UUID lectureId, String lectureTitle, Integer timestampStartSec, Integer timestampEndSec
    ) {
        public static QuotationDto from(Quotation q) {
            return new QuotationDto(
                q.getId(), q.getExactQuote(), q.getOriginalLanguage(), q.getEnglishTranslation(),
                q.getContextualNote(), q.getCategory() != null ? q.getCategory().getName() : null,
                q.getSource().getTitle(), q.getSource().getInstitution(), q.getSource().getAttributionText(),
                q.getSource().getOriginalUrl(), q.getPageReference(),
                q.getLecture() != null ? q.getLecture().getId() : null,
                q.getLecture() != null ? q.getLecture().getTitle() : null,
                q.getLectureTimestampStartSec(), q.getLectureTimestampEndSec()
            );
        }
    }

    public record TodayBundleDto(
        LocalDate date, QuotationDto quotation, String photographUrl, String photographCaption,
        String wallpaperLightUrl, String wallpaperDarkUrl, String themeAccentHex,
        PanchangService.SolarGayatriResponse gayatriTimings, List<VaishnavaEvent> todayEvents
    ) {}

    private final DailyScheduleRepository scheduleRepository;
    private final QuotationRepository quotationRepository;
    private final LectureRepository lectureRepository;
    private final CategoryRepository categoryRepository;
    private final LocationRepository locationRepository;
    private final PanchangService panchangService;

    public PublicDevotionalController(
        DailyScheduleRepository scheduleRepository, QuotationRepository quotationRepository,
        LectureRepository lectureRepository, CategoryRepository categoryRepository,
        LocationRepository locationRepository, PanchangService panchangService
    ) {
        this.scheduleRepository = scheduleRepository;
        this.quotationRepository = quotationRepository;
        this.lectureRepository = lectureRepository;
        this.categoryRepository = categoryRepository;
        this.locationRepository = locationRepository;
        this.panchangService = panchangService;
    }

    @GetMapping("/today")
    public ResponseEntity<TodayBundleDto> getToday(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(defaultValue = "1") Integer locationId
    ) {
        LocalDate targetDate = (date != null) ? date : LocalDate.now();
        var gayatri = panchangService.calculateSolarAndGayatri(targetDate, locationId);
        var events = panchangService.getEventsForMonth(targetDate.getYear(), targetDate.getMonthValue())
            .stream().filter(e -> e.getEventDate().equals(targetDate)).toList();

        return scheduleRepository.findPublishedByDate(targetDate)
            .map(schedule -> ResponseEntity.ok(new TodayBundleDto(
                targetDate, QuotationDto.from(schedule.getQuotation()),
                schedule.getPhotograph().getPublicUrl(), schedule.getPhotograph().getCaption(),
                schedule.getWallpaperLightUrl(), schedule.getWallpaperDarkUrl(),
                schedule.getThemeAccentHex(), gayatri, events
            )))
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/quotations")
    public Page<QuotationDto> searchQuotations(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String language,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return quotationRepository.searchPublished(
            (q == null || q.isBlank()) ? null : q.trim(),
            (category == null || category.isBlank()) ? null : category.trim(),
            (language == null || language.isBlank()) ? null : language.trim(),
            PageRequest.of(page, Math.min(size, 50))
        ).map(QuotationDto::from);
    }

    @GetMapping("/lectures")
    public Page<Lecture> searchLectures(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return lectureRepository.searchPublished(
            (q == null || q.isBlank()) ? null : q.trim(),
            (category == null || category.isBlank()) ? null : category.trim(),
            PageRequest.of(page, Math.min(size, 50))
        );
    }

    @GetMapping("/categories")
    public Object getCategories() { return categoryRepository.findAll(); }

    @GetMapping("/locations")
    public List<LocationEntity> searchLocations(@RequestParam(defaultValue = "") String q) {
        return locationRepository.findTop25ByCityNameContainingIgnoreCaseOrCountryContainingIgnoreCase(q, q);
    }

    @GetMapping("/gayatri")
    public PanchangService.SolarGayatriResponse getGayatri(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam double lat, @RequestParam double lon,
        @RequestParam(defaultValue = "Asia/Kolkata") String tz
    ) {
        LocalDate target = (date != null) ? date : LocalDate.now();
        return panchangService.computeForCoordinates(target, "Selected Coordinates", lat, lon, ZoneId.of(tz));
    }

    @GetMapping("/calendar/month")
    public List<VaishnavaEvent> getMonthlyCalendar(@RequestParam int year, @RequestParam int month) {
        return panchangService.getEventsForMonth(year, month);
    }

    @org.springframework.beans.factory.annotation.Autowired
    private CuratedDailyScheduleRepository curatedScheduleRepo;

    @org.springframework.beans.factory.annotation.Autowired
    private PhotoAssetRepository photoAssetRepo;

    @GetMapping("/proxy-image")
    public org.springframework.http.ResponseEntity<byte[]> proxyImage(@RequestParam String url) {
        try {
            if (!url.startsWith("https://")) {
                return org.springframework.http.ResponseEntity.badRequest().build();
            }
            var conn = new java.net.URL(url).openConnection();
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(10000);
            try (var is = conn.getInputStream()) {
                byte[] bytes = is.readAllBytes();
                return org.springframework.http.ResponseEntity.ok()
                    .header("Content-Type", conn.getContentType() != null ? conn.getContentType() : "image/jpeg")
                    .header("Cache-Control", "public, max-age=86400")
                    .body(bytes);
            }
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/curated-today")
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public java.util.Map<String, Object> getCuratedToday(
        @RequestParam(required = false) java.time.LocalDate date,
        @RequestParam(defaultValue = "24.8170") double lat,
        @RequestParam(defaultValue = "93.9368") double lon,
        @RequestParam(defaultValue = "Asia/Kolkata") String tz
    ) {
        java.time.LocalDate targetDate = (date != null) ? date : java.time.LocalDate.now();
        var scheduled = curatedScheduleRepo.findByScheduleDate(targetDate);

        Quotation quote = null;
        PhotoAsset photo = null;
        String observanceNote = null;

        if (scheduled.isPresent()) {
            quote = scheduled.get().getQuotation();
            photo = scheduled.get().getPhoto();
            observanceNote = scheduled.get().getObservanceNote();
        } else {
            quote = quotationRepository.findAll().stream()
                .filter(q -> q.getStatus() != null && "PUBLISHED".equals(q.getStatus().name()))
                .sorted(java.util.Comparator.comparing(Quotation::getCreatedAt, java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())).reversed())
                .findFirst()
                .orElse(null);
            var photos = photoAssetRepo.findAllByOrderByCreatedAtDesc();
            if (!photos.isEmpty()) {
                photo = photos.get(0);
            }
        }

        ZoneId zoneId;
        try {
            zoneId = ZoneId.of(tz);
        } catch (Exception e) {
            zoneId = ZoneId.of("Asia/Kolkata");
        }
        var solar = panchangService.computeForCoordinates(targetDate, "Selected Town", lat, lon, zoneId);
        var timeFmt = java.time.format.DateTimeFormatter.ofPattern("h:mm a", java.util.Locale.ENGLISH);
        String pratahWin = solar.sunrise().minusMinutes(24).format(timeFmt).toLowerCase() + " – " + solar.sunrise().plusMinutes(24).format(timeFmt).toLowerCase();
        String madhyahnaWin = solar.solarNoon().minusMinutes(24).format(timeFmt).toLowerCase() + " – " + solar.solarNoon().plusMinutes(24).format(timeFmt).toLowerCase();
        String sayamWin = solar.sunset().minusMinutes(24).format(timeFmt).toLowerCase() + " – " + solar.sunset().plusMinutes(24).format(timeFmt).toLowerCase();

        java.util.Map<String, Object> gayatriTimings = new java.util.LinkedHashMap<>();
        gayatriTimings.put("date", targetDate.toString());
        gayatriTimings.put("timezone", zoneId.getId());
        gayatriTimings.put("sunrise", solar.sunrise().toString());
        gayatriTimings.put("solarNoon", solar.solarNoon().toString());
        gayatriTimings.put("sunset", solar.sunset().toString());
        gayatriTimings.put("brahmaMuhurtaStart", solar.sunrise().minusMinutes(96).toString());
        gayatriTimings.put("pratahSandhyaWindow", pratahWin);
        gayatriTimings.put("madhyahnaSandhyaWindow", madhyahnaWin);
        gayatriTimings.put("sayamSandhyaWindow", sayamWin);

        String[] tithis = {
            "Pratipat", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī",
            "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī",
            "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī", "Pūrṇimā / Amāvasyā"
        };
        String[] months = {
            "Keśava", "Nārāyaṇa", "Mādhava", "Govinda", "Viṣṇu", "Madhusūdana",
            "Trivikrama", "Vāmana", "Śrīdhara", "Hṛṣīkeśa", "Padmanābha", "Dāmodara"
        };
        long days = ChronoUnit.DAYS.between(java.time.LocalDate.of(2026, 1, 1), targetDate);
        int lunarDay = (int) Math.floorMod(days, 30);

        String paranaWindow = null;
        if ((lunarDay % 15) == 11) {
            paranaWindow = solar.sunrise().plusMinutes(12).format(timeFmt).toLowerCase()
                + " – " + solar.sunrise().plusHours(3).plusMinutes(30).format(timeFmt).toLowerCase();
        }

        List<java.util.Map<String, Object>> upcomingEvents = new java.util.ArrayList<>();
        var dbEvents = panchangService.getEventsForMonth(targetDate.getYear(), targetDate.getMonthValue()).stream()
            .filter(e -> !e.getEventDate().isBefore(targetDate))
            .limit(5)
            .toList();
        for (var ev : dbEvents) {
            java.util.Map<String, Object> evMap = new java.util.LinkedHashMap<>();
            evMap.put("date", ev.getEventDate().toString());
            evMap.put("title", ev.getEventTitle());
            evMap.put("eventType", ev.getEventType() != null ? ev.getEventType() : "FESTIVAL");
            evMap.put("paranaWindow", ev.getFastingRule());
            upcomingEvents.add(evMap);
        }
        if (upcomingEvents.isEmpty()) {
            for (int offset = 0; offset < 30 && upcomingEvents.size() < 4; offset++) {
                LocalDate d = targetDate.plusDays(offset);
                int ld = (int) Math.floorMod(ChronoUnit.DAYS.between(LocalDate.of(2026, 1, 1), d), 30);
                if ((ld % 15) == 10) {
                    var dSolar = panchangService.computeForCoordinates(d.plusDays(1), "Selected Town", lat, lon, zoneId);
                    String pWin = dSolar.sunrise().plusMinutes(12).format(timeFmt).toLowerCase()
                        + " – " + dSolar.sunrise().plusHours(3).plusMinutes(30).format(timeFmt).toLowerCase();
                    java.util.Map<String, Object> evMap = new java.util.LinkedHashMap<>();
                    evMap.put("date", d.toString());
                    evMap.put("title", (ld < 15 ? "Śukla" : "Kṛṣṇa") + " Pakṣa Ekādaśī");
                    evMap.put("eventType", "EKADASHI");
                    evMap.put("paranaWindow", "Pāraṇa next day: " + pWin);
                    upcomingEvents.add(evMap);
                }
            }
        }

        java.util.Map<String, Object> panchang = new java.util.LinkedHashMap<>();
        panchang.put("paksha", lunarDay < 15 ? "Śukla Pakṣa (Waxing)" : "Kṛṣṇa Pakṣa (Waning)");
        panchang.put("tithi", tithis[lunarDay % 15]);
        panchang.put("vaishnavaMonth", months[(targetDate.getMonthValue() + 8) % 12] + " Māsa");
        panchang.put("gaurabdaYear", "Gaurābda " + (targetDate.getYear() - 1486));
        panchang.put("isEkadashi", (lunarDay % 15) == 10);
        panchang.put("paranaWindow", paranaWindow);
        panchang.put("upcomingEvents", upcomingEvents);

        java.util.Map<String, Object> response = new java.util.LinkedHashMap<>();
        response.put("date", targetDate.toString());
        response.put("observanceNote", observanceNote);
        response.put("panchang", panchang);
        response.put("gayatriTimings", gayatriTimings);

        if (quote != null) {
            java.util.Map<String, Object> qMap = new java.util.LinkedHashMap<>();
            qMap.put("id", quote.getId());
            qMap.put("exactQuote", quote.getExactQuote());
            qMap.put("originalLanguage", quote.getOriginalLanguage());
            qMap.put("englishTranslation", quote.getEnglishTranslation());
            qMap.put("contextualNote", quote.getContextualNote());
            qMap.put("pageReference", quote.getPageReference());
            qMap.put("audioUrl", quote.getAudioUrl());
            qMap.put("clipStartSec", quote.getClipStartSec());
            qMap.put("clipEndSec", quote.getClipEndSec());
            qMap.put("sourceTitle", quote.getSource().getTitle());
            qMap.put("sourceInstitution", quote.getSource().getInstitution());
            qMap.put("recordedDate", quote.getSource().getRecordedOrPublishedDate());
            qMap.put("locationRecorded", quote.getSource().getLocationRecorded());
            qMap.put("attributionText", quote.getSource().getAttributionText());
            response.put("quotation", qMap);
        } else {
            response.put("quotation", null);
        }

        response.put("photo", photo);
        return response;
    }
}