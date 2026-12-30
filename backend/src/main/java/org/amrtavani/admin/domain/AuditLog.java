package org.amrtavani.admin.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "audit_logs")
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "admin_id") private UUID adminId;
    @Column(name = "entity_type", nullable = false, length = 60) private String entityType;
    @Column(name = "entity_id", nullable = false) private UUID entityId;
    @Column(nullable = false, length = 60) private String action;
    @Column(name = "previous_state") private String previousState;
    @Column(name = "new_state") private String newState;
    private String notes;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt = Instant.now();

    public AuditLog() {}
    public AuditLog(UUID adminId, String entityType, UUID entityId, String action,
                    String previousState, String newState, String notes) {
        this.adminId = adminId;
        this.entityType = entityType;
        this.entityId = entityId;
        this.action = action;
        this.previousState = previousState;
        this.newState = newState;
        this.notes = notes;
    }

    public Long getId() { return id; }
    public UUID getAdminId() { return adminId; }
    public String getEntityType() { return entityType; }
    public UUID getEntityId() { return entityId; }
    public String getAction() { return action; }
    public String getPreviousState() { return previousState; }
    public String getNewState() { return newState; }
    public String getNotes() { return notes; }
    public Instant getCreatedAt() { return createdAt; }
}