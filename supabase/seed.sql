-- ============================================================================
-- StatPython: Data Awal Demo (Seed)
-- Jalankan setelah supabase/schema.sql di SQL Editor Supabase
-- ============================================================================

INSERT INTO profiles (id, email, full_name, role, anonymous_code, avatar_initials) VALUES
('11111111-1111-1111-1111-111111111101', 'aris.w@sekolah.id', 'Pak Aris Wibowo', 'teacher', 'TCH-001', 'AW'),
('22222222-2222-2222-2222-222222222201', 'aisyah.p@sekolah.id', 'Aisyah Putri', 'student', 'STD-10A-001', 'AP'),
('22222222-2222-2222-2222-222222222202', 'budi.s@sekolah.id', 'Budi Santoso', 'student', 'STD-10A-002', 'BS'),
('22222222-2222-2222-2222-222222222203', 'raka.p@sekolah.id', 'Raka Pratama', 'student', 'STD-10A-003', 'RP'),
('22222222-2222-2222-2222-222222222204', 'dina.m@sekolah.id', 'Dina Maharani', 'student', 'STD-10A-004', 'DM'),
('22222222-2222-2222-2222-222222222205', 'citra.l@sekolah.id', 'Citra Lestari', 'student', 'STD-10A-005', 'CL'),
('22222222-2222-2222-2222-222222222206', 'dimas.p@sekolah.id', 'Dimas Pratama', 'student', 'STD-10A-006', 'DP'),
('22222222-2222-2222-2222-222222222207', 'eka.n@sekolah.id', 'Eka Nurhaliza', 'student', 'STD-10A-007', 'EN'),
('22222222-2222-2222-2222-222222222208', 'fajar.r@sekolah.id', 'Fajar Ramadhan', 'student', 'STD-10A-008', 'FR'),
('22222222-2222-2222-2222-222222222209', 'gita.a@sekolah.id', 'Gita Anjani', 'student', 'STD-10A-009', 'GA'),
('22222222-2222-2222-2222-222222222210', 'hana.s@sekolah.id', 'Hana Safitri', 'student', 'STD-10A-010', 'HS')
ON CONFLICT (id) DO NOTHING;

INSERT INTO classes (id, teacher_id, name, subject, class_code, academic_year, progress_percent) VALUES
('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111101', 'Kelas 10A', 'Informatika: Bab 10', 'ST10A', '2026/2027', 54),
('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111101', 'Kelas 10B', 'Informatika: Bab 10', 'ST10B', '2026/2027', 67),
('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111101', 'Kelas 10C', 'Informatika: Bab 10', 'PY10C', '2026/2027', 80)
ON CONFLICT (id) DO NOTHING;

INSERT INTO class_enrollments (class_id, student_id) VALUES
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222202'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222203'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222204'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222205'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222206')
ON CONFLICT DO NOTHING;

INSERT INTO themes (id, class_id, title, description, starter_claim, active_phase, due_date) VALUES
(
    '44444444-4444-4444-4444-444444444401',
    '33333333-3333-3333-3333-333333333301',
    'Hutanku Dulu, Kini, dan Nanti (Bab 10)',
    'Analisis dan interpretasi data tutupan hutan serta deforestasi Indonesia (Elemen Literasi Digital - Keputusan BSKAP No. 32/2024).',
    'Unggahan media sosial mengklaim deforestasi 2024 turun drastis hingga nyaris nol persen. Selidiki apakah klaim itu akurat atau ada anomali data kosong & status verifikasi!',
    3,
    '26 Okt 2026'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO topic_proposals (id, theme_id, proposed_by, proposed_title, initial_question, interest_reason, status, teacher_note) VALUES
('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222201', 'Luas Wilayah Hutan & Anomali Deforestasi', 'Pulau mana yang mengalami penurunan luas wilayah hutan paling buruk dan mengapa angka 2024 tampak turun?', 'Ingin menguji klaim berita tentang deforestasi.', 'approved', 'Topik sangat relevan dan memicu berpikir kritis.'),
('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222205', 'Tren Kebakaran Hutan di Kalimantan & Sumatera', 'Bagaimana perbandingan tren deforestasi akibat kebakaran vs penebangan ilegal?', 'Fokus pada dua pulau terdampak terbesar.', 'approved', 'Disetujui untuk Kelompok 1.'),
('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222209', 'Dampak Data Belum Terverifikasi pada Laporan Publik', 'Seberapa besar missing value memengaruhi rata-rata deforestasi nasional?', 'Memeriksa kualitas dan privasi pelapor lapangan.', 'pending', '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO groups (id, theme_id, approved_proposal_id, group_name, final_topic_title, max_members, status) VALUES
('66666666-6666-6666-6666-666666666603', '44444444-4444-4444-4444-444444444401', '55555555-5555-5555-5555-555555555501', 'Kelompok 3', 'Luas Wilayah Hutan & Anomali Deforestasi', 4, 'open'),
('66666666-6666-6666-6666-666666666601', '44444444-4444-4444-4444-444444444401', '55555555-5555-5555-5555-555555555502', 'Kelompok 1', 'Tren Kebakaran Hutan di Kalimantan & Sumatera', 4, 'open')
ON CONFLICT (id) DO NOTHING;

INSERT INTO group_members (group_id, student_id, current_role) VALUES
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222201', 'leader'),
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222202', 'note_taker'),
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222203', 'summarizer'),
('66666666-6666-6666-6666-666666666601', '22222222-2222-2222-2222-222222222205', 'leader'),
('66666666-6666-6666-6666-666666666601', '22222222-2222-2222-2222-222222222206', 'note_taker')
ON CONFLICT DO NOTHING;

INSERT INTO investigation_plans (group_id, research_questions, initial_hypothesis, data_method, extra_sources, approval_status, teacher_feedback) VALUES
(
    '66666666-6666-6666-6666-666666666603',
    '["Pulau mana yang mengalami penurunan luas wilayah hutan paling buruk?", "Mengapa total deforestasi tahun 2024 terlihat jauh lebih rendah pada ringkasan mentah?"]'::jsonb,
    'Kami menduga penurunan pada tahun 2024 terjadi karena sebagian laporan masih belum diverifikasi atau terdapat anomali tipe data yang tidak terhitung.',
    'Mengaudit tipe data, menerapkan aturan pembatasan input positif, membersihkan data teks/kosong dengan Python (pandas), menyamarkan kolom PII pelapor, lalu menghitung statistik deskriptif dan memvisualisasikan tren.',
    '["Buku Paket Informatika Fase E Kemendikbudristek Bab 10", "Dataset forest_area.csv"]'::jsonb,
    'approved',
    'Rencana matang dan pertanyaan investigasi sangat tajam. Lanjutkan ke Lab Data!'
)
ON CONFLICT (group_id) DO NOTHING;

INSERT INTO teacher_evaluations (group_id, score_interpretation, score_analysis, score_evaluation, score_inference, score_explanation_reflection, group_note, improvement_tip, published) VALUES
(
    '66666666-6666-6666-6666-666666666603',
    80, 90, 90, 75, 85,
    'Kerja kelompok yang sangat baik! Pembagian peran sudah merata, pembersihan anomali CSV rapi, dan visualisasi menunjukkan pemahaman mendalam.',
    'Tambahkan penjelasan mengapa Mean berbeda dari Median saat data outlier belum dibersihkan.',
    TRUE
)
ON CONFLICT (group_id) DO NOTHING;

INSERT INTO student_feedbacks (group_id, student_id, feedback_text) VALUES
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222201', 'Kode pembersihan data rapi dan terdokumentasi dengan sangat baik.'),
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222202', 'Perlu menambah komentar penjelasan pada bagian pembuatan grafik batang.')
ON CONFLICT (group_id, student_id) DO NOTHING;
