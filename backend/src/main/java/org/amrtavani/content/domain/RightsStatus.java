package org.amrtavani.content.domain;

public enum RightsStatus {
    PUBLIC_DOMAIN,
    INSTITUTIONAL_PERMISSION_GRANTED,
    FAIR_USE_EXCERPT,
    PENDING_CLEARANCE,
    RESTRICTED_DO_NOT_PUBLISH;

    public boolean isPublishable() {
        return this == PUBLIC_DOMAIN
            || this == INSTITUTIONAL_PERMISSION_GRANTED
            || this == FAIR_USE_EXCERPT;
    }
}