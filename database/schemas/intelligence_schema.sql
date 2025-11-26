-- ============================================
-- GENERATIVE HUMAN INTELLIGENCE DATABASE SCHEMA
-- ============================================
-- Optimized for tracking user experience data through reflective learning journeys
-- Supports behavioral pattern analysis and debrief generation

-- ============================================
-- CORE TABLES
-- ============================================

-- Users table
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_active_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB -- flexible field for additional user properties
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Sessions table - each time a user goes through the experience
CREATE TABLE sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP WITH TIME ZONE,
    completed BOOLEAN DEFAULT FALSE,
    archetype VARCHAR(50), -- The Defended, The Ready, The Analyst, etc.
    total_duration_seconds INTEGER,
    metadata JSONB -- store additional session-level data
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_start_time ON sessions(start_time);
CREATE INDEX idx_sessions_archetype ON sessions(archetype);
CREATE INDEX idx_sessions_completed ON sessions(completed);

-- Slides/Content table - defines the structure of the experience
CREATE TABLE slides (
    slide_id VARCHAR(100) PRIMARY KEY,
    slide_order INTEGER NOT NULL,
    title VARCHAR(500),
    slide_type VARCHAR(50), -- welcome, chapter, checkpoint, call, resistance, etc.
    chapter_number INTEGER,
    has_reflection BOOLEAN DEFAULT FALSE,
    has_neurofeedback BOOLEAN DEFAULT FALSE,
    show_for_signal VARCHAR(100), -- conditional display based on previous response
    content TEXT,
    metadata JSONB -- store slide properties like voice, subtitle, etc.
);

CREATE INDEX idx_slides_order ON slides(slide_order);
CREATE INDEX idx_slides_type ON slides(slide_type);
CREATE INDEX idx_slides_chapter ON slides(chapter_number);

-- ============================================
-- INTERACTION TABLES
-- ============================================

-- Slide views - tracks when user views each slide
CREATE TABLE slide_views (
    view_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id) ON DELETE CASCADE,
    slide_id VARCHAR(100) REFERENCES slides(slide_id),
    view_sequence INTEGER, -- order within this session
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    was_backtrack BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_slide_views_session ON slide_views(session_id);
CREATE INDEX idx_slide_views_slide ON slide_views(slide_id);
CREATE INDEX idx_slide_views_duration ON slide_views(duration_seconds);
CREATE INDEX idx_slide_views_backtrack ON slide_views(was_backtrack);

-- Responses - user answers to reflection prompts
CREATE TABLE responses (
    response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id) ON DELETE CASCADE,
    slide_id VARCHAR(100) REFERENCES slides(slide_id),
    view_id UUID REFERENCES slide_views(view_id) ON DELETE CASCADE,
    answered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    response_text TEXT,
    selected_option TEXT,
    signal_type VARCHAR(100), -- resistance, openness, analytical, uncertainty, etc.
    time_to_respond_seconds INTEGER,
    is_resistance BOOLEAN DEFAULT FALSE,
    metadata JSONB
);

CREATE INDEX idx_responses_session ON responses(session_id);
CREATE INDEX idx_responses_slide ON responses(slide_id);
CREATE INDEX idx_responses_signal ON responses(signal_type);
CREATE INDEX idx_responses_resistance ON responses(is_resistance);

-- Reflection options - the choices presented to users
CREATE TABLE reflection_options (
    option_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slide_id VARCHAR(100) REFERENCES slides(slide_id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    signal_type VARCHAR(100),
    is_branching BOOLEAN DEFAULT FALSE,
    is_resistance BOOLEAN DEFAULT FALSE,
    display_order INTEGER
);

CREATE INDEX idx_reflection_options_slide ON reflection_options(slide_id);
CREATE INDEX idx_reflection_options_signal ON reflection_options(signal_type);

-- ============================================
-- BEHAVIORAL PATTERN TABLES
-- ============================================

-- Session patterns - aggregated behavioral metrics per session
CREATE TABLE session_patterns (
    pattern_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id) ON DELETE CASCADE UNIQUE,
    rush_count INTEGER DEFAULT 0,
    linger_count INTEGER DEFAULT 0,
    backtrack_count INTEGER DEFAULT 0,
    skip_reflection_count INTEGER DEFAULT 0,
    resistance_engaged_count INTEGER DEFAULT 0,
    avg_seconds_per_slide DECIMAL(10,2),
    total_reflections INTEGER DEFAULT 0,
    openness_signals_count INTEGER DEFAULT 0,
    resistance_signals_count INTEGER DEFAULT 0,
    analytical_signals_count INTEGER DEFAULT 0,
    uncertainty_signals_count INTEGER DEFAULT 0,
    call_yes_count INTEGER DEFAULT 0,
    call_hesitation_count INTEGER DEFAULT 0,
    phone_choice VARCHAR(50), -- thinking_brain or quiet_voice
    computed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_session_patterns_session ON session_patterns(session_id);
CREATE INDEX idx_session_patterns_archetype_derived ON session_patterns(resistance_signals_count, openness_signals_count);

-- Neurofeedback shown - tracks which insights were presented
CREATE TABLE neurofeedback_events (
    event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id) ON DELETE CASCADE,
    slide_id VARCHAR(100) REFERENCES slides(slide_id),
    response_id UUID REFERENCES responses(response_id) ON DELETE CASCADE,
    feedback_type VARCHAR(100), -- rushed, lingered, backtracked, etc.
    shown_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_continued_at TIMESTAMP WITH TIME ZONE,
    time_viewing_seconds INTEGER
);

CREATE INDEX idx_neurofeedback_session ON neurofeedback_events(session_id);
CREATE INDEX idx_neurofeedback_type ON neurofeedback_events(feedback_type);

-- Tensions detected - contradictions between stated and revealed behavior
CREATE TABLE detected_tensions (
    tension_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id) ON DELETE CASCADE,
    declared_behavior TEXT,
    revealed_behavior TEXT,
    insight TEXT,
    tension_type VARCHAR(100),
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tensions_session ON detected_tensions(session_id);
CREATE INDEX idx_tensions_type ON detected_tensions(tension_type);

-- ============================================
-- DEBRIEF & ANALYTICS TABLES
-- ============================================

-- Debrief reports - final analysis generated for user
CREATE TABLE debrief_reports (
    debrief_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES sessions(session_id) ON DELETE CASCADE UNIQUE,
    archetype VARCHAR(50),
    description TEXT,
    recommendation TEXT,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    total_time_minutes DECIMAL(10,2),
    avg_time_per_slide_seconds DECIMAL(10,2),
    responses_given INTEGER,
    metrics JSONB
);

CREATE INDEX idx_debrief_session ON debrief_reports(session_id);
CREATE INDEX idx_debrief_archetype ON debrief_reports(archetype);

-- ============================================
-- REFERENCE/LOOKUP TABLES
-- ============================================

-- Signal types reference
CREATE TABLE signal_types (
    signal_type VARCHAR(100) PRIMARY KEY,
    category VARCHAR(50), -- resistance, openness, analytical, uncertainty
    description TEXT,
    weight INTEGER DEFAULT 1 -- for scoring/analysis
);

-- Neurofeedback templates
CREATE TABLE neurofeedback_templates (
    template_id VARCHAR(100) PRIMARY KEY,
    title TEXT,
    brain_explanation TEXT,
    mechanism_explanation TEXT,
    reflection_question TEXT,
    icon VARCHAR(10)
);

-- ============================================
-- USEFUL VIEWS
-- ============================================

-- View: Session summary with patterns
CREATE VIEW v_session_summary AS
SELECT
    s.session_id,
    s.user_id,
    s.start_time,
    s.end_time,
    s.completed,
    s.archetype,
    s.total_duration_seconds,
    sp.rush_count,
    sp.linger_count,
    sp.backtrack_count,
    sp.resistance_engaged_count,
    sp.openness_signals_count,
    sp.resistance_signals_count,
    sp.phone_choice,
    COUNT(DISTINCT sv.slide_id) as slides_viewed,
    COUNT(DISTINCT r.response_id) as responses_given
FROM sessions s
LEFT JOIN session_patterns sp ON s.session_id = sp.session_id
LEFT JOIN slide_views sv ON s.session_id = sv.session_id
LEFT JOIN responses r ON s.session_id = r.session_id
GROUP BY s.session_id, sp.pattern_id;

-- View: Signal distribution by session
CREATE VIEW v_signal_distribution AS
SELECT
    s.session_id,
    st.category,
    COUNT(r.response_id) as signal_count,
    AVG(r.time_to_respond_seconds) as avg_response_time
FROM sessions s
JOIN responses r ON s.session_id = r.session_id
JOIN signal_types st ON r.signal_type = st.signal_type
GROUP BY s.session_id, st.category;

-- View: Slide effectiveness metrics
CREATE VIEW v_slide_metrics AS
SELECT
    sl.slide_id,
    sl.title,
    sl.slide_type,
    COUNT(DISTINCT sv.session_id) as times_viewed,
    AVG(sv.duration_seconds) as avg_viewing_time,
    COUNT(DISTINCT CASE WHEN sv.was_backtrack THEN sv.session_id END) as backtrack_count,
    COUNT(DISTINCT r.response_id) as response_count,
    COUNT(DISTINCT CASE WHEN r.is_resistance THEN r.response_id END) as resistance_response_count
FROM slides sl
LEFT JOIN slide_views sv ON sl.slide_id = sv.slide_id
LEFT JOIN responses r ON sl.slide_id = r.slide_id
GROUP BY sl.slide_id, sl.title, sl.slide_type;

-- ============================================
-- SAMPLE QUERIES FOR COMMON OPERATIONS
-- ============================================

/*
-- Insert a new session
INSERT INTO sessions (user_id) VALUES ('user-uuid-here')
RETURNING session_id;

-- Record a slide view
INSERT INTO slide_views (session_id, slide_id, view_sequence, duration_seconds)
VALUES ('session-uuid', 'welcome', 1, 45);

-- Record a response with signal
INSERT INTO responses (session_id, slide_id, view_id, response_text, signal_type, time_to_respond_seconds)
VALUES ('session-uuid', 'checkpoint-1', 'view-uuid', 'Yes', 'openness', 12);

-- Update session patterns (would typically be done via trigger or application logic)
INSERT INTO session_patterns (session_id, rush_count, linger_count)
VALUES ('session-uuid', 3, 2)
ON CONFLICT (session_id)
DO UPDATE SET
    rush_count = EXCLUDED.rush_count,
    linger_count = EXCLUDED.linger_count;

-- Get all sessions for a user with their archetypes
SELECT s.session_id, s.start_time, s.archetype, s.completed
FROM sessions s
WHERE s.user_id = 'user-uuid'
ORDER BY s.start_time DESC;

-- Analyze signal patterns across all users
SELECT
    st.category,
    COUNT(*) as total_signals,
    AVG(r.time_to_respond_seconds) as avg_response_time
FROM responses r
JOIN signal_types st ON r.signal_type = st.signal_type
GROUP BY st.category
ORDER BY total_signals DESC;

-- Find users with specific behavioral patterns
SELECT u.user_id, u.email, sp.resistance_signals_count, sp.openness_signals_count
FROM users u
JOIN sessions s ON u.user_id = s.user_id
JOIN session_patterns sp ON s.session_id = sp.session_id
WHERE sp.resistance_signals_count > 5 AND s.completed = TRUE;
*/

-- ============================================
-- FUNCTIONS & TRIGGERS (Optional Enhancement)
-- ============================================

-- Function to update session patterns automatically
CREATE OR REPLACE FUNCTION update_session_patterns()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO session_patterns (session_id)
    VALUES (NEW.session_id)
    ON CONFLICT (session_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to initialize session patterns
CREATE TRIGGER trg_init_session_patterns
AFTER INSERT ON sessions
FOR EACH ROW
EXECUTE FUNCTION update_session_patterns();

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Composite indexes for common query patterns
CREATE INDEX idx_responses_session_signal ON responses(session_id, signal_type);
CREATE INDEX idx_slide_views_session_sequence ON slide_views(session_id, view_sequence);
CREATE INDEX idx_sessions_user_completed ON sessions(user_id, completed);

-- JSONB indexes for metadata queries
CREATE INDEX idx_users_metadata_gin ON users USING GIN (metadata);
CREATE INDEX idx_sessions_metadata_gin ON sessions USING GIN (metadata);
CREATE INDEX idx_responses_metadata_gin ON responses USING GIN (metadata);
