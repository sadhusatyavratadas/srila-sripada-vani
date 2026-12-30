package org.amrtavani.admin.repository;

import org.amrtavani.admin.domain.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface AdminUserRepository extends JpaRepository<AdminUser, UUID> {
    Optional<AdminUser> findByEmailAndActiveTrue(String email);
}