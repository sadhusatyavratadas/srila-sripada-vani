package org.amrtavani.panchang.service;

import org.amrtavani.panchang.domain.LocationEntity;
import org.amrtavani.panchang.domain.VaishnavaEvent;
import org.amrtavani.panchang.repository.LocationRepository;
import org.amrtavani.panchang.repository.VaishnavaEventRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

@Service
public class PanchangService {

    public record SolarGayatriResponse(
        LocalDate date,
        String locationName,
        String timezoneId,
        LocalTime sunrise,
        LocalTime solarNoon,
        LocalTime sunset,
        LocalTime pratahGayatriStart,
        LocalTime madhyahnaGayatri,
        LocalTime sayamGayatri,
        String methodologyNote
    ) {}

    private final LocationRepository locationRepository;
    private final VaishnavaEventRepository eventRepository;

    public PanchangService(LocationRepository locationRepository, VaishnavaEventRepository eventRepository) {
        this.locationRepository = locationRepository;
        this.eventRepository = eventRepository;
    }

    public SolarGayatriResponse calculateSolarAndGayatri(LocalDate date, Integer locationId) {
        LocationEntity loc = locationRepository.findById(locationId)
            .orElseGet(() -> locationRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("No reference locations seeded")));

        return computeForCoordinates(
            date,
            loc.getCityName() + ", " + loc.getCountry(),
            loc.getLatitude().doubleValue(),
            loc.getLongitude().doubleValue(),
            ZoneId.of(loc.getTimezoneId())
        );
    }

    public SolarGayatriResponse computeForCoordinates(
        LocalDate date, String label, double latitude, double longitude, ZoneId zoneId
    ) {
        int dayOfYear = date.getDayOfYear();
        double tzOffsetHours = zoneId.getRules().getOffset(date.atStartOfDay(zoneId).toInstant()).getTotalSeconds() / 3600.0;

        double gamma = (2.0 * Math.PI / 365.0) * (dayOfYear - 1);
        double eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
            - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));

        double decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
            - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
            - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);

        double latRad = Math.toRadians(latitude);
        double zenithRad = Math.toRadians(90.833);
        double cosHourAngle = (Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)))
            - Math.tan(latRad) * Math.tan(decl);
        double hourAngleDeg = Math.toDegrees(Math.acos(Math.max(-1.0, Math.min(1.0, cosHourAngle))));

        double solarNoonMin = 720.0 - (4.0 * longitude) - eqTime + (tzOffsetHours * 60.0);
        double sunriseMin = solarNoonMin - (4.0 * hourAngleDeg);
        double sunsetMin = solarNoonMin + (4.0 * hourAngleDeg);

        LocalTime sunrise = toLocalTime(sunriseMin);
        LocalTime noon = toLocalTime(solarNoonMin);
        LocalTime sunset = toLocalTime(sunsetMin);

        return new SolarGayatriResponse(
            date, label, zoneId.getId(), sunrise, noon, sunset, sunrise, noon, sunset,
            "Calculated from local astronomical sunrise, solar noon (madhyāhna), and sunset per Gauḍīya Vaiṣṇava sandhyā convention."
        );
    }

    public List<VaishnavaEvent> getEventsForMonth(int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return eventRepository.findByEventDateBetweenOrderByEventDateAsc(start, end);
    }

    private LocalTime toLocalTime(double totalMinutes) {
        double clamped = ((totalMinutes % 1440.0) + 1440.0) % 1440.0;
        return LocalTime.of((int) (clamped / 60), (int) (clamped % 60));
    }
}