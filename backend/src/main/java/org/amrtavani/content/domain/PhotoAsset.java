package org.amrtavani.content.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "photo_assets")
public class PhotoAsset {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 1000)
    private String imageUrl;

    @Column(nullable = false, length = 500)
    private String caption;

    @Column(length = 255)
    private String locationTaken;

    private LocalDate dateTaken;

    @Column(nullable = false, length = 60)
    private String rightsStatus = "INSTITUTIONAL_PERMISSION_GRANTED";

    @Column(nullable = false, length = 500)
    private String attributionText;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getCaption() { return caption; }
    public void setCaption(String caption) { this.caption = caption; }
    public String getLocationTaken() { return locationTaken; }
    public void setLocationTaken(String locationTaken) { this.locationTaken = locationTaken; }
    public LocalDate getDateTaken() { return dateTaken; }
    public void setDateTaken(LocalDate dateTaken) { this.dateTaken = dateTaken; }
    public String getRightsStatus() { return rightsStatus; }
    public void setRightsStatus(String rightsStatus) { this.rightsStatus = rightsStatus; }
    public String getAttributionText() { return attributionText; }
    public void setAttributionText(String attributionText) { this.attributionText = attributionText; }
    public Instant getCreatedAt() { return createdAt; }
}