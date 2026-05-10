-- =============================================================================
-- BissauCursos - Database Initialization Script
-- =============================================================================

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- Create custom types
CREATE TYPE lesson_type AS ENUM ('video', 'article', 'quiz', 'exercise', 'downloadable');
CREATE TYPE course_level AS ENUM ('beginner', 'intermediate', 'advanced', 'all');
CREATE TYPE course_language AS ENUM ('pt', 'en', 'pov');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded', 'chargeback');
CREATE TYPE payment_method AS ENUM ('stripe', 'paypal', 'mercadopago');
CREATE TYPE subscription_status AS ENUM ('active', 'paused', 'cancelled', 'expired', 'trialing');
CREATE TYPE discount_type AS ENUM ('percentage', 'fixed');
CREATE TYPE transaction_type AS ENUM ('payment', 'refund', 'commission', 'withdrawal', 'adjustment');
CREATE TYPE notification_type AS ENUM ('system', 'course', 'payment', 'certificate', 'achievement', 'community', 'promotional', 'reminder');
CREATE TYPE ticket_status AS ENUM ('open', 'pending', 'answered', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE leaderboard_period AS ENUM ('weekly', 'monthly', 'all_time');
CREATE TYPE goal_type AS ENUM ('lessons', 'minutes', 'xp');
CREATE TYPE commission_status AS ENUM ('pending', 'approved', 'paid', 'cancelled');

-- Create indexes for full-text search
CREATE INDEX IF NOT EXISTS idx_courses_search 
ON courses_course 
USING gin(to_tsvector('portuguese', title || ' ' || COALESCE(short_description, '')));

CREATE INDEX IF NOT EXISTS idx_courses_title_trgm 
ON courses_course 
USING gin(title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_lessons_search 
ON courses_lesson 
USING gin(to_tsvector('portuguese', title || ' ' || COALESCE(description, '')));

-- Create partial indexes for performance
CREATE INDEX IF NOT EXISTS idx_courses_published 
ON courses_course (created_at DESC) 
WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_courses_featured 
ON courses_course (total_enrollments DESC) 
WHERE is_published = true AND is_featured = true;

CREATE INDEX IF NOT EXISTS idx_enrollments_active 
ON courses_enrollment (student_id, course_id) 
WHERE is_completed = false;

CREATE INDEX IF NOT EXISTS idx_payments_completed 
ON payments_payment (paid_at DESC) 
WHERE status = 'completed';

CREATE INDEX IF NOT EXISTS idx_notifications_unread 
ON notifications_notification (user_id, is_read, created_at DESC) 
WHERE is_read = false;

CREATE INDEX IF NOT EXISTS idx_leaderboard_score 
ON gamification_leaderboardentry (leaderboard_type, score DESC);

-- Create materialized view for course analytics
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_course_analytics AS
SELECT 
    c.id AS course_id,
    c.title,
    COUNT(DISTINCT e.student_id) AS total_enrollments,
    COUNT(DISTINCT CASE WHEN e.is_completed THEN e.student_id END) AS total_completions,
    COALESCE(AVG(r.rating), 0) AS avg_rating,
    COUNT(DISTINCT r.id) AS total_reviews,
    COUNT(DISTINCT lp.id) AS total_lesson_progress,
    SUM(lp.time_watched) AS total_watch_time
FROM courses_course c
LEFT JOIN courses_enrollment e ON c.id = e.course_id
LEFT JOIN courses_review r ON c.id = r.course_id AND r.is_approved = true
LEFT JOIN courses_lessonprogress lp ON e.id = lp.enrollment_id
GROUP BY c.id, c.title;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_course_analytics 
ON mv_course_analytics (course_id);

-- Function to refresh materialized view
CREATE OR REPLACE FUNCTION refresh_course_analytics()
RETURNS TRIGGER AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY mv_course_analytics;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create function for leaderboard calculation
CREATE OR REPLACE FUNCTION calculate_leaderboard(
    p_period leaderboard_period,
    p_course_id INTEGER DEFAULT NULL
)
RETURNS TABLE(
    user_id INTEGER,
    full_name VARCHAR,
    avatar VARCHAR,
    total_xp BIGINT,
    rank BIGINT
) AS $$
BEGIN
    RETURN QUERY
    WITH xp_data AS (
        SELECT 
            u.id AS user_id,
            u.full_name,
            u.avatar,
            SUM(x.amount) AS total_xp
        FROM accounts_user u
        JOIN gamification_xptransaction x ON u.id = x.user_id
        WHERE 
            (p_course_id IS NULL OR x.reference_id = p_course_id::TEXT)
            AND (
                (p_period = 'weekly' AND x.created_at >= date_trunc('week', NOW())) OR
                (p_period = 'monthly' AND x.created_at >= date_trunc('month', NOW())) OR
                (p_period = 'all_time' OR TRUE)
            )
        GROUP BY u.id, u.full_name, u.avatar
    )
    SELECT 
        xp.user_id,
        xp.full_name,
        xp.avatar,
        xp.total_xp,
        ROW_NUMBER() OVER (ORDER BY xp.total_xp DESC) AS rank
    FROM xp_data xp
    ORDER BY xp.total_xp DESC;
END;
$$ LANGUAGE plpgsql;

-- Create function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.referral_code IS NULL THEN
        NEW.referral_code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create function to update course stats
CREATE OR REPLACE FUNCTION update_course_stats(p_course_id INTEGER)
RETURNS VOID AS $$
BEGIN
    UPDATE courses_course
    SET 
        total_enrollments = (SELECT COUNT(*) FROM courses_enrollment WHERE course_id = p_course_id),
        total_reviews = (SELECT COUNT(*) FROM courses_review WHERE course_id = p_course_id AND is_approved = true),
        average_rating = COALESCE((SELECT AVG(rating)::DECIMAL(3,2) FROM courses_review WHERE course_id = p_course_id AND is_approved = true), 0)
    WHERE id = p_course_id;
END;
$$ LANGUAGE plpgsql;

-- Triggers
DROP TRIGGER IF EXISTS trg_generate_referral_code ON accounts_user;
CREATE TRIGGER trg_generate_referral_code
    BEFORE INSERT ON accounts_user
    FOR EACH ROW
    EXECUTE FUNCTION generate_referral_code();

-- Enable row-level security (for multi-tenant isolation if needed)
-- ALTER TABLE courses_course ENABLE ROW LEVEL SECURITY;

-- Database optimization settings
ALTER SYSTEM SET work_mem = '64MB';
ALTER SYSTEM SET maintenance_work_mem = '128MB';
ALTER SYSTEM SET effective_cache_size = '2GB';
ALTER SYSTEM SET random_page_cost = 1.1;
ALTER SYSTEM SET effective_io_concurrency = 200;

-- Comments
COMMENT ON DATABASE bissaucursos IS 'BissauCursos - Plataforma de Ensino da Língua Guineense';
COMMENT ON TABLE accounts_user IS 'Usuários da plataforma (alunos, professores, afiliados, admins)';
COMMENT ON TABLE courses_course IS 'Cursos disponíveis na plataforma';
COMMENT ON TABLE courses_enrollment IS 'Matrículas dos alunos nos cursos';
COMMENT ON TABLE payments_payment IS 'Registro de todos os pagamentos';
COMMENT ON TABLE certificates_certificate IS 'Certificados emitidos para alunos';
