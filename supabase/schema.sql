-- ============================================================================
-- StatPython: Virtual Lab Group Investigation (Informatika Fase E)
-- Skema Database PostgreSQL / Supabase
-- Mematuhi PR UPI No. 70/2026 (Pelindungan Data Pribadi & Log Proses)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (Menyimpan role dan anonymous_code untuk ekspor riset PR 70/2026)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
    anonymous_code TEXT UNIQUE NOT NULL,
    avatar_initials TEXT NOT NULL DEFAULT 'SP',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CLASSES
CREATE TABLE IF NOT EXISTS classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT 'Informatika: Bab 10',
    class_code TEXT UNIQUE NOT NULL,
    academic_year TEXT NOT NULL DEFAULT '2026/2027',
    progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. CLASS ENROLLMENTS (Setiap murid hanya dapat bergabung ke 1 kelas)
CREATE TABLE IF NOT EXISTS class_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (class_id, student_id),
    UNIQUE (student_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_class_enrollments_single_student ON class_enrollments (student_id);

-- 4. THEMES (Tema Investigasi & Klaim Pemantik Kontradiksi)
CREATE TABLE IF NOT EXISTS themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    starter_claim TEXT NOT NULL,
    primary_resources JSONB NOT NULL DEFAULT '[]'::jsonb,
    active_phase INT NOT NULL DEFAULT 1 CHECK (active_phase BETWEEN 1 AND 6),
    phase_locked BOOLEAN NOT NULL DEFAULT FALSE,
    due_date TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TOPIC PROPOSALS (Usulan Topik Siswa & Kurasi Guru)
CREATE TABLE IF NOT EXISTS topic_proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme_id UUID NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
    proposed_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    proposed_title TEXT NOT NULL,
    initial_question TEXT NOT NULL,
    interest_reason TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'merged', 'rejected')),
    teacher_note TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. GROUPS (Kapasitas keras maksimal 4 murid sesuai Gillies, 2023)
CREATE TABLE IF NOT EXISTS groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme_id UUID NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
    approved_proposal_id UUID REFERENCES topic_proposals(id) ON DELETE SET NULL,
    created_by_student_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    group_name TEXT NOT NULL,
    final_topic_title TEXT NOT NULL,
    max_members INT NOT NULL DEFAULT 4 CHECK (max_members >= 1 AND max_members <= 4),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'locked', 'completed')),
    submitted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE groups ADD COLUMN IF NOT EXISTS created_by_student_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

-- 6b. GROUP JOIN REQUESTS (Fase 2: Permintaan bergabung & ACC guru per antrean waktu)
CREATE TABLE IF NOT EXISTS group_join_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme_id UUID NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    teacher_note TEXT NOT NULL DEFAULT '',
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. GROUP MEMBERS
CREATE TABLE IF NOT EXISTS group_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    member_role TEXT NOT NULL DEFAULT 'note_taker'
        CHECK (member_role IN ('leader', 'note_taker', 'summarizer', 'speaker')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (group_id, student_id)
);

-- 8. ROLE ROTATIONS (Riwayat rotasi peran berkala antar sesi)
CREATE TABLE IF NOT EXISTS role_rotations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role_name TEXT NOT NULL CHECK (role_name IN ('leader', 'note_taker', 'summarizer', 'speaker')),
    session_number INT NOT NULL DEFAULT 1,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. INVESTIGATION PLANS (Fase 3: Perencanaan & Review Roles Guru)
CREATE TABLE IF NOT EXISTS investigation_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID UNIQUE NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    research_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
    initial_hypothesis TEXT NOT NULL DEFAULT '',
    data_method TEXT NOT NULL DEFAULT '',
    extra_sources JSONB NOT NULL DEFAULT '[]'::jsonb,
    approval_status TEXT NOT NULL DEFAULT 'draft'
        CHECK (approval_status IN ('draft', 'submitted', 'approved', 'revision')),
    teacher_feedback TEXT NOT NULL DEFAULT '',
    plan_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
    roles_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE investigation_plans ADD COLUMN IF NOT EXISTS plan_reviewed BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE investigation_plans ADD COLUMN IF NOT EXISTS roles_reviewed BOOLEAN NOT NULL DEFAULT FALSE;

-- 10. WORKSPACE FILES (CSV & Script Python + Atribusi Penulis + Aturan X.AD.1/2/5)
CREATE TABLE IF NOT EXISTS workspace_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL CHECK (file_type IN ('csv', 'python')),
    content TEXT NOT NULL DEFAULT '',
    column_configs JSONB NOT NULL DEFAULT '[]'::jsonb,
    author_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (group_id, file_name)
);

-- 11. GENERATED CHARTS (Output Grafik Pyodide + Kartu Evaluasi X.AD.10)
CREATE TABLE IF NOT EXISTS generated_charts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    chart_type TEXT NOT NULL CHECK (chart_type IN ('bar', 'line', 'pie', 'scatter', 'hist', 'box')),
    image_base64 TEXT NOT NULL,
    source_script TEXT NOT NULL DEFAULT 'visualisasi.py',
    pros_justification TEXT NOT NULL DEFAULT '',
    cons_justification TEXT NOT NULL DEFAULT '',
    contradiction_response TEXT NOT NULL DEFAULT '',
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. INFOGRAPHICS (Notebook Presentasi + Kontrol Privasi X.AD.11)
CREATE TABLE IF NOT EXISTS infographics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID UNIQUE NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    cells JSONB NOT NULL DEFAULT '[]'::jsonb,
    visibility TEXT NOT NULL DEFAULT 'class_only'
        CHECK (visibility IN ('private_group', 'class_only', 'anonymized_public')),
    privacy_gate_passed BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    published_at TIMESTAMPTZ
);

-- 13. GROUP DISCUSSIONS (Interaksi Promotif & Etika Diskusi Gillies)
CREATE TABLE IF NOT EXISTS group_discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    argument_tag TEXT NOT NULL CHECK (argument_tag IN ('evidence', 'question', 'rebuttal', 'consensus')),
    message TEXT NOT NULL,
    linked_ref TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. PEER REVIEWS (Intra-group Peer Review, dilarang menilai diri sendiri)
CREATE TABLE IF NOT EXISTS peer_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    score_role INT NOT NULL CHECK (score_role BETWEEN 1 AND 5),
    score_cooperation INT NOT NULL CHECK (score_cooperation BETWEEN 1 AND 5),
    score_analysis INT NOT NULL CHECK (score_analysis BETWEEN 1 AND 5),
    score_responsibility INT NOT NULL CHECK (score_responsibility BETWEEN 1 AND 5),
    strengths_note TEXT NOT NULL DEFAULT '',
    improvement_note TEXT NOT NULL DEFAULT '',
    self_reflection TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (reviewer_id <> reviewee_id),
    UNIQUE (group_id, reviewer_id, reviewee_id)
);

-- 15. TEACHER EVALUATIONS (5 Indikator Berpikir Kritis + Komentar Inline Kode)
CREATE TABLE IF NOT EXISTS teacher_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID UNIQUE NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    score_interpretation INT NOT NULL DEFAULT 0 CHECK (score_interpretation BETWEEN 0 AND 100),
    score_analysis INT NOT NULL DEFAULT 0 CHECK (score_analysis BETWEEN 0 AND 100),
    score_evaluation INT NOT NULL DEFAULT 0 CHECK (score_evaluation BETWEEN 0 AND 100),
    score_inference INT NOT NULL DEFAULT 0 CHECK (score_inference BETWEEN 0 AND 100),
    score_explanation_reflection INT NOT NULL DEFAULT 0 CHECK (score_explanation_reflection BETWEEN 0 AND 100),
    group_note TEXT NOT NULL DEFAULT '',
    improvement_tip TEXT NOT NULL DEFAULT '',
    inline_comments JSONB NOT NULL DEFAULT '[]'::jsonb,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    evaluated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. STUDENT FEEDBACKS (Umpan Balik Individu per Murid di Rekap Nilai)
CREATE TABLE IF NOT EXISTS student_feedbacks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    feedback_text TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (group_id, student_id)
);

-- 17. ACTIVITY LOGS (Immutable Audit Trail Proses PR UPI 70/2026)
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    group_id UUID REFERENCES groups(id) ON DELETE SET NULL,
    active_role TEXT NOT NULL DEFAULT '',
    phase TEXT NOT NULL DEFAULT '',
    action_type TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- RPC ATOMIK: Pemilihan Kelompok Maksimal 4 Murid (Anti Race Condition)
-- ============================================================================
CREATE OR REPLACE FUNCTION join_group_atomic(
    p_group_id UUID,
    p_student_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_max_members INT;
    v_status TEXT;
    v_theme_id UUID;
    v_current_count INT;
    v_existing_group UUID;
    v_assigned_role TEXT;
    v_roles TEXT[] := ARRAY['leader', 'note_taker', 'summarizer', 'speaker'];
BEGIN
    SELECT max_members, status, theme_id
    INTO v_max_members, v_status, v_theme_id
    FROM groups
    WHERE id = p_group_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('ok', false, 'error', 'Kelompok tidak ditemukan.');
    END IF;

    IF v_status <> 'open' THEN
        RETURN jsonb_build_object('ok', false, 'error', 'Kelompok sudah dikunci oleh guru.');
    END IF;

    -- Pastikan siswa belum tergabung di kelompok lain dalam tema yang sama
    SELECT gm.group_id INTO v_existing_group
    FROM group_members gm
    JOIN groups g ON g.id = gm.group_id
    WHERE g.theme_id = v_theme_id AND gm.student_id = p_student_id
    LIMIT 1;

    IF v_existing_group IS NOT NULL THEN
        RETURN jsonb_build_object('ok', false, 'error', 'Kamu sudah tergabung dalam kelompok pada tema ini.');
    END IF;

    SELECT COUNT(*) INTO v_current_count
    FROM group_members
    WHERE group_id = p_group_id;

    IF v_current_count >= v_max_members THEN
        RETURN jsonb_build_object('ok', false, 'error', 'Kuota kelompok sudah penuh (4/4). Silakan pilih topik lain.');
    END IF;

    v_assigned_role := v_roles[LEAST(v_current_count + 1, 4)];

    INSERT INTO group_members (group_id, student_id, member_role)
    VALUES (p_group_id, p_student_id, v_assigned_role);

    INSERT INTO role_rotations (group_id, student_id, role_name, session_number)
    VALUES (p_group_id, p_student_id, v_assigned_role, 1);

    INSERT INTO activity_logs (user_id, group_id, active_role, phase, action_type, metadata)
    VALUES (p_student_id, p_group_id, v_assigned_role, 'phase_1', 'JOIN_GROUP_ATOMIC',
            jsonb_build_object('member_count', v_current_count + 1, 'max_members', v_max_members));

    RETURN jsonb_build_object(
        'ok', true,
        'group_id', p_group_id,
        'assigned_role', v_assigned_role,
        'member_count', v_current_count + 1
    );
END;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Catatan Prototipe: Untuk demo uji coba langsung tanpa auth email wajib,
-- kebijakan di bawah membuka akses baca/tulis melalui anon key.
-- Untuk implementasi sekolah produksi, perketat dengan auth.uid().
-- ============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE topic_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_rotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE investigation_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_charts ENABLE ROW LEVEL SECURITY;
ALTER TABLE infographics ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'profiles','classes','class_enrollments','themes','topic_proposals',
        'groups','group_join_requests','group_members','role_rotations','investigation_plans',
        'workspace_files','generated_charts','infographics','group_discussions',
        'peer_reviews','teacher_evaluations','student_feedbacks','activity_logs'
    ]
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "prototype_all_access" ON %I;', tbl);
        EXECUTE format('CREATE POLICY "prototype_all_access" ON %I FOR ALL USING (true) WITH CHECK (true);', tbl);
    END LOOP;
END $$;
