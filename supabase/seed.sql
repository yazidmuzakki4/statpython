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
('22222222-2222-2222-2222-222222222207', 'eka.n@sekolah.id', 'Eka Nurhaliza', 'student', 'STD-10B-001', 'EN'),
('22222222-2222-2222-2222-222222222208', 'fajar.r@sekolah.id', 'Fajar Ramadhan', 'student', 'STD-10B-002', 'FR'),
('22222222-2222-2222-2222-222222222209', 'gita.a@sekolah.id', 'Gita Anjani', 'student', 'STD-10B-003', 'GA'),
('22222222-2222-2222-2222-222222222210', 'hana.s@sekolah.id', 'Hana Safitri', 'student', 'STD-10B-004', 'HS'),
('22222222-2222-2222-2222-222222222211', 'nadia.k@sekolah.id', 'Nadia Kusuma', 'student', 'STD-10A-007', 'NK'),
('22222222-2222-2222-2222-222222222212', 'bagas.s@sekolah.id', 'Bagas Saputra', 'student', 'STD-10A-008', 'BS'),
('22222222-2222-2222-2222-222222222213', 'salsa.a@sekolah.id', 'Salsa Amelia', 'student', 'STD-10A-009', 'SA'),
('22222222-2222-2222-2222-222222222214', 'ilham.m@sekolah.id', 'Ilham Mahendra', 'student', 'STD-10C-001', 'IM'),
('22222222-2222-2222-2222-222222222215', 'keisha.p@sekolah.id', 'Keisha Putri', 'student', 'STD-10C-002', 'KP'),
('22222222-2222-2222-2222-222222222216', 'rafi.a@sekolah.id', 'Rafi Alamsyah', 'student', 'STD-NEW-001', 'RA')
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
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222206'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222211'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222212'),
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222213'),
('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222207'),
('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222208'),
('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222209'),
('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222210'),
('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222214'),
('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222215')
ON CONFLICT DO NOTHING;

INSERT INTO themes (id, class_id, title, description, starter_claim, active_phase, due_date) VALUES
(
    '44444444-4444-4444-4444-444444444401',
    '33333333-3333-3333-3333-333333333301',
    'Hutanku Dulu, Kini, dan Nanti (Bab 10)',
    'Analisis dan interpretasi data tutupan hutan serta deforestasi Indonesia (Elemen Literasi Digital - Keputusan BSKAP No. 32/2024).',
    'Unggahan media sosial mengklaim deforestasi 2024 turun drastis hingga nyaris nol persen. Selidiki apakah klaim itu akurat atau ada anomali data kosong & status verifikasi!',
    2,
    '26 Okt 2026'
),
(
    '44444444-4444-4444-4444-444444444402',
    '33333333-3333-3333-3333-333333333302',
    'Hutanku Dulu, Kini, dan Nanti (Bab 10 — Kelas 10B)',
    'Analisis dan interpretasi data tutupan hutan serta deforestasi Indonesia khusus Kelas 10B.',
    'Unggahan media sosial mengklaim deforestasi 2024 turun drastis hingga nyaris nol persen. Selidiki apakah klaim itu akurat atau ada anomali data kosong & status verifikasi!',
    1,
    '28 Okt 2026'
),
(
    '44444444-4444-4444-4444-444444444403',
    '33333333-3333-3333-3333-333333333303',
    'Hutanku Dulu, Kini, dan Nanti (Bab 10 — Kelas 10C)',
    'Analisis dan interpretasi data tutupan hutan serta deforestasi Indonesia khusus Kelas 10C.',
    'Unggahan media sosial mengklaim deforestasi 2024 turun drastis hingga nyaris nol persen. Selidiki apakah klaim itu akurat atau ada anomali data kosong & status verifikasi!',
    1,
    '30 Okt 2026'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO topic_proposals (id, theme_id, proposed_by, proposed_title, initial_question, interest_reason, status, teacher_note) VALUES
('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222201', 'Luas Wilayah Hutan & Anomali Deforestasi 2024', 'Pulau mana yang mengalami penurunan luas wilayah hutan paling buruk dan mengapa angka 2024 tampak turun?', 'Ingin menguji klaim berita tentang deforestasi.', 'approved', 'Topik sangat relevan. Kelompok 1 otomatis dibuat.'),
('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222205', 'Perbandingan Penyusutan Hutan Kalimantan vs Sumatera', 'Bagaimana perbandingan rata-rata dan median penyusutan hutan antar pulau utama?', 'Fokus pada dua pulau terdampak terbesar.', 'approved', 'Disetujui untuk Kelompok 2.'),
('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222212', 'Dampak Data Belum Terverifikasi & Privasi Pelapor', 'Seberapa besar baris NULL memengaruhi rata-rata dan bagaimana menjaga privasi pelapor?', 'Memeriksa kualitas dan privasi pelapor lapangan.', 'pending', ''),
('55555555-5555-5555-5555-555555555504', '44444444-4444-4444-4444-444444444402', '22222222-2222-2222-2222-222222222208', 'Analisis Tren Luas Hutan Pulau Kalimantan', 'Bagaimana tren perubahan luas hutan Kalimantan dari 2015 sampai 2024?', 'Mengkaji wilayah Kalimantan.', 'approved', 'Disetujui untuk Kelompok 1 (10B).'),
('55555555-5555-5555-5555-555555555505', '44444444-4444-4444-4444-444444444402', '22222222-2222-2222-2222-222222222207', 'Perbandingan Laju Deforestasi Sumatera vs Papua', 'Apakah laju deforestasi Sumatera lebih fluktuatif daripada Papua?', 'Ingin membandingkan dua pulau besar.', 'pending', ''),
('55555555-5555-5555-5555-555555555506', '44444444-4444-4444-4444-444444444403', '22222222-2222-2222-2222-222222222215', 'Validasi Data Tahun & Nilai Negatif pada Laporan Hutan', 'Bagaimana dampak nilai negatif dan tahun 2099 jika tidak dibersihkan?', 'Tertarik mengecek kesalahan input.', 'pending', '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO groups (id, theme_id, approved_proposal_id, created_by_student_id, group_name, final_topic_title, max_members, status) VALUES
('66666666-6666-6666-6666-666666666603', '44444444-4444-4444-4444-444444444401', '55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222201', 'Kelompok 1', 'Luas Wilayah Hutan & Anomali Deforestasi 2024', 4, 'open'),
('66666666-6666-6666-6666-666666666601', '44444444-4444-4444-4444-444444444401', '55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222205', 'Kelompok 2', 'Perbandingan Penyusutan Hutan Kalimantan vs Sumatera', 4, 'open'),
('66666666-6666-6666-6666-666666666604', '44444444-4444-4444-4444-444444444402', '55555555-5555-5555-5555-555555555504', '22222222-2222-2222-2222-222222222208', 'Kelompok 1', 'Analisis Tren Luas Hutan Pulau Kalimantan', 4, 'open')
ON CONFLICT (id) DO NOTHING;

INSERT INTO group_members (group_id, student_id, member_role) VALUES
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222201', 'leader'),
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222202', 'note_taker'),
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222203', 'summarizer'),
('66666666-6666-6666-6666-666666666601', '22222222-2222-2222-2222-222222222205', 'leader'),
('66666666-6666-6666-6666-666666666601', '22222222-2222-2222-2222-222222222206', 'note_taker'),
('66666666-6666-6666-6666-666666666604', '22222222-2222-2222-2222-222222222208', 'leader')
ON CONFLICT DO NOTHING;

INSERT INTO group_join_requests (id, theme_id, group_id, student_id, status, requested_at) VALUES
('77777777-7777-7777-7777-777777777701', '44444444-4444-4444-4444-444444444401', '66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222204', 'pending', '2026-10-18T09:40:00Z'),
('77777777-7777-7777-7777-777777777702', '44444444-4444-4444-4444-444444444401', '66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222211', 'pending', '2026-10-18T09:45:00Z'),
('77777777-7777-7777-7777-777777777703', '44444444-4444-4444-4444-444444444402', '66666666-6666-6666-6666-666666666604', '22222222-2222-2222-2222-222222222209', 'pending', '2026-10-19T08:15:00Z')
ON CONFLICT (id) DO NOTHING;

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
