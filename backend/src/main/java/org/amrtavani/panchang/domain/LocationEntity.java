package org.amrtavani.panchang.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "locations")
public class LocationEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Integer id;
    @Column(name = "city_name", nullable = false, length = 150) private String cityName;
    @Column(name = "state_or_region", length = 150) private String stateOrRegion;
    @Column(nullable = false, length = 100) private String country;
    @Column(nullable = false, precision = 9, scale = 6) private BigDecimal latitude;
    @Column(nullable = false, precision = 9, scale = 6) private BigDecimal longitude;
    @Column(name = "timezone_id", nullable = false, length = 80) private String timezoneId;

    public Integer getId() { return id; }
    public String getCityName() { return cityName; }
    public String getStateOrRegion() { return stateOrRegion; }
    public String getCountry() { return country; }
    public BigDecimal getLatitude() { return latitude; }
    public BigDecimal getLongitude() { return longitude; }
    public String getTimezoneId() { return timezoneId; }
}