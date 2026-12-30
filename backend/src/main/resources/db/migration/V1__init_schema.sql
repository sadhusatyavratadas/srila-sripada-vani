CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'RESEARCHER'
        CHECK (role IN ('RESEARCHER', 'REVIEWER', 'PUBLISHER', 'SUPER_ADMIN')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    admin_id UUID REFERENCES admin_users(id),
    entity_type VARCHAR(60) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(60) NOT NULL,
    previous_state TEXT,
    new_state TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id);

CREATE TABLE archival_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    source_type VARCHAR(50) NOT NULL
        CHECK (source_type IN ('LECTURE_AUDIO', 'BOOK', 'ARTICLE', 'INTERVIEW', 'PHOTO_ARCHIVE', 'VIDEO')),
    institution VARCHAR(200) NOT NULL,
    archive_reference VARCHAR(255),
    original_url TEXT,
    recorded_or_published_date DATE,
    location_recorded VARCHAR(200),
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    rights_status VARCHAR(45) NOT NULL DEFAULT 'PENDING_CLEARANCE'
        CHECK (rights_status IN (
            'PUBLIC_DOMAIN',
            'INSTITUTIONAL_PERMISSION_GRANTED',
            'FAIR_USE_EXCERPT',
            'PENDING_CLEARANCE',
            'RESTRICTED_DO_NOT_PUBLISH'
        )),
    permission_document_ref TEXT,
    attribution_text TEXT NOT NULL,
    verified_by UUID REFERENCES admin_users(id),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE photographs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID NOT NULL REFERENCES archival_sources(id),
    title VARCHAR(200) NOT NULL,
    caption TEXT,
    year_taken INT,
    place_taken VARCHAR(150),
    storage_key VARCHAR(500) NOT NULL,
    public_url TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'RESEARCH', 'SOURCE_VERIFICATION', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED')),
    created_by UUID REFERENCES admin_users(id),
    approved_by UUID REFERENCES admin_users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lectures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID NOT NULL REFERENCES archival_sources(id),
    title VARCHAR(300) NOT NULL,
    description TEXT,
    category_slug VARCHAR(80),
    lecture_date DATE,
    location VARCHAR(200),
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    duration_seconds INT NOT NULL,
    audio_storage_key VARCHAR(500) NOT NULL,
    audio_stream_url TEXT NOT NULL,
    allow_offline_download BOOLEAN NOT NULL DEFAULT FALSE,
    transcript_text TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'RESEARCH', 'SOURCE_VERIFICATION', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED')),
    created_by UUID REFERENCES admin_users(id),
    approved_by UUID REFERENCES admin_users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    sanskrit_term VARCHAR(120),
    description TEXT
);

CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID NOT NULL REFERENCES archival_sources(id),
    lecture_id UUID REFERENCES lectures(id),
    exact_quote TEXT NOT NULL,
    original_language VARCHAR(10) NOT NULL DEFAULT 'en',
    english_translation TEXT,
    contextual_note TEXT,
    lecture_timestamp_start_sec INT,
    lecture_timestamp_end_sec INT,
    page_reference VARCHAR(60),
    category_id INT REFERENCES categories(id),
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'RESEARCH', 'SOURCE_VERIFICATION', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED')),
    verification_notes TEXT,
    created_by UUID REFERENCES admin_users(id),
    verified_by UUID REFERENCES admin_users(id),
    approved_by UUID REFERENCES admin_users(id),
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quotations_status ON quotations (status);
CREATE INDEX idx_quotations_category ON quotations (category_id);

CREATE TABLE daily_schedules (
    publish_date DATE PRIMARY KEY,
    quotation_id UUID NOT NULL REFERENCES quotations(id),
    photograph_id UUID NOT NULL REFERENCES photographs(id),
    wallpaper_light_url TEXT,
    wallpaper_dark_url TEXT,
    theme_accent_hex VARCHAR(7) DEFAULT '#1B4332',
    scheduled_by UUID REFERENCES admin_users(id),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    city_name VARCHAR(150) NOT NULL,
    state_or_region VARCHAR(150),
    country VARCHAR(100) NOT NULL,
    latitude DECIMAL(9, 6) NOT NULL,
    longitude DECIMAL(9, 6) NOT NULL,
    timezone_id VARCHAR(80) NOT NULL,
    UNIQUE (city_name, state_or_region, country)
);

CREATE TABLE vaishnava_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_date DATE NOT NULL,
    event_title VARCHAR(250) NOT NULL,
    event_type VARCHAR(50) NOT NULL
        CHECK (event_type IN ('EKADASI', 'DVADASI', 'PURNIMA', 'AMAVASYA', 'APPEARANCE', 'DISAPPEARANCE', 'FESTIVAL')),
    tithi_name VARCHAR(60) NOT NULL,
    paksa VARCHAR(20) NOT NULL,
    vaishnava_masa VARCHAR(40) NOT NULL,
    gaurabda_year INT NOT NULL,
    fasting_rule TEXT,
    calendar_convention VARCHAR(80) NOT NULL DEFAULT 'GAUDIYA_VAISHNAVA_STANDARD',
    related_lecture_id UUID REFERENCES lectures(id),
    notes TEXT
);

CREATE INDEX idx_vaishnava_events_date ON vaishnava_events (event_date);