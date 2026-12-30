package org.amrtavani.content.repository;

import org.amrtavani.content.domain.Photograph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PhotographRepository extends JpaRepository<Photograph, UUID> {}