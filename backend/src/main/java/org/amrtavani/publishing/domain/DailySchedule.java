package org.amrtavani.publishing.domain;

import jakarta.persistence.*;
import org.amrtavani.content.domain.Photograph;
import org.amrtavani.content.domain.Quotation;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "daily_schedules")
public class DailySchedule {
    @Id @Column(name = "publish_date") private LocalDate publishDate;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "quotation_id", nullable = false)
    private Quotation quotation;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "photograph_id", nullable = false)
    private Photograph photograph;
    @Column(name = "wallpaper_light_url") private String wallpaperLightUrl;
    @Column(name = "wallpaper_dark_url") private String wallpaperDarkUrl;
    @Column(name = "theme_accent_hex", length = 7) private String themeAccentHex = "#1B4332";
    @Column(name = "scheduled_by") private UUID scheduledBy;
    @Column(name = "is_published", nullable = false) private boolean isPublished = false;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt = Instant.now();

    public LocalDate getPublishDate() { return publishDate; }
    public void setPublishDate(LocalDate publishDate) { this.publishDate = publishDate; }
    public Quotation getQuotation() { return quotation; }
    public void setQuotation(Quotation quotation) { this.quotation = quotation; }
    public Photograph getPhotograph() { return photograph; }
    public void setPhotograph(Photograph photograph) { this.photograph = photograph; }
    public String getWallpaperLightUrl() { return wallpaperLightUrl; }
    public void setWallpaperLightUrl(String wallpaperLightUrl) { this.wallpaperLightUrl = wallpaperLightUrl; }
    public String getWallpaperDarkUrl() { return wallpaperDarkUrl; }
    public void setWallpaperDarkUrl(String wallpaperDarkUrl) { this.wallpaperDarkUrl = wallpaperDarkUrl; }
    public String getThemeAccentHex() { return themeAccentHex; }
    public void setThemeAccentHex(String themeAccentHex) { this.themeAccentHex = themeAccentHex; }
    public UUID getScheduledBy() { return scheduledBy; }
    public void setScheduledBy(UUID scheduledBy) { this.scheduledBy = scheduledBy; }
    public boolean isPublished() { return isPublished; }
    public void setPublished(boolean published) { isPublished = published; }
}