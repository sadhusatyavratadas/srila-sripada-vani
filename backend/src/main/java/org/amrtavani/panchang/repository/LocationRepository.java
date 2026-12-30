package org.amrtavani.panchang.repository;

import org.amrtavani.panchang.domain.LocationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LocationRepository extends JpaRepository<LocationEntity, Integer> {
    List<LocationEntity> findTop25ByCityNameContainingIgnoreCaseOrCountryContainingIgnoreCase(String city, String country);
}