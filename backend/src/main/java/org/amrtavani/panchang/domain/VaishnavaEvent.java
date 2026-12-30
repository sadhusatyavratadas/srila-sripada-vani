package org.amrtavani.panchang.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "vaishnava_events")
public class VaishnavaEvent {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name = "event_date", nullable = false) private LocalDate eventDate;
    @Column(name = "event_title", nullable = false, length = 250) private String eventTitle;
    @Column(name = "event_type", nullable = false, length = 50) private String eventType;
    @Column(name = "tithi_name", nullable = false, length = 60) private String tithiName;
    @Column(nullable = false, length = 20) private String paksa;
    @Column(name = "vaishnava_masa", nullable = false, length = 40) private String vaishnavaMasa;
    @Column(name = "gaurabda_year", nullable = false) private Integer gaurabdaYear;
    @Column(name = "fasting_rule") private String fastingRule;
    @Column(name = "calendar_convention", nullable = false, length = 80) private String calendarConvention = "GAUDIYA_VAISHNAVA_STANDARD";
    @Column(name = "related_lecture_id") private UUID relatedLectureId;
    private String notes;

    public UUID getId() { return id; }
    public LocalDate getEventDate() { return eventDate; }
    public String getEventTitle() { return eventTitle; }
    public String getEventType() { return eventType; }
    public String getTithiName() { return tithiName; }
    public String getPaksa() { return paksa; }
    public String getVaishnavaMasa() { return vaishnavaMasa; }
    public Integer getGaurabdaYear() { return gaurabdaYear; }
    public String getFastingRule() { return fastingRule; }
    public String getCalendarConvention() { return calendarConvention; }
    public UUID getRelatedLectureId() { return relatedLectureId; }
    public String getNotes() { return notes; }
}