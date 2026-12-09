import { StatPythonState } from '@/types/statpython';
import { buildDefaultColumnConfigs, parseCsvContent } from '@/lib/csvEngine';

export const FOREST_AREA_CSV = `Tahun,Pulau,Provinsi,Luas_Jt_Ha,Deforestasi_Ribu_Ha,Status_Verifikasi,Nama_Pelapor,No_HP_Pelapor
2015,Kalimantan,Kalimantan Tengah,98.9,340.0,Terverifikasi,Bambang Suryono,08123456001
2016,Sumatera,Riau,98.1,310.5,Terverifikasi,Rina Oktaviani,08123456002
2017,Kalimantan,Kalimantan Timur,97.4,285.4,Terverifikasi,Dedi Kurniawan,08123456003
2018,Papua,Papua Barat,96.8,242.0,Terverifikasi,Yohanes Wenda,08123456004
2019,Sumatera,Jambi,95.9,230.1,Terverifikasi,Siti Aminah,08123456005
2020,Kalimantan,Kalimantan Barat,95.2,268.0,Terverifikasi,Agus Pratama,08123456006
2021,Sulawesi,Sulawesi Tengah,94.6,198.5,Terverifikasi,Nurhayati,08123456007
2022,Kalimantan,Kalimantan Utara,93.9,225.4,Terverifikasi,Hendra Wijaya,08123456008
2023,Sumatera,Sumatera Selatan,93.4,175.2,Terverifikasi,Dewi Sartika,08123456009
2024,Papua,Papua Tengah,92.8,145.2,Terverifikasi,Lukas Tabuni,08123456010
2024,Kalimantan,Kalimantan Tengah,92.1,-45.5,Belum Diverifikasi,Ahmad Fauzi,08123456011
2024,Sumatera,Riau,91.8,seratus,Belum Diverifikasi,Putri Lestari,08123456012
2099,Sulawesi,Sulawesi Tenggara,91.5,NULL,Belum Diverifikasi,Rudi Hartono,08123456013`;

export const INITIAL_ANALISIS_PY = `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Membaca dataset CSV aktif di Virtual Lab
df_raw = pd.read_csv('forest_area.csv')

print("=== AUDIT AWAL DATASET HUTAN INDONESIA ===")
print("Total baris mentah:", len(df_raw))
print("Status verifikasi:")
print(df_raw['Status_Verifikasi'].value_counts())

# Pembersihan data: ubah ke angka & buang nilai negatif atau tahun yang keliru
df = df_raw.copy()
df['Deforestasi_Ribu_Ha'] = pd.to_numeric(df['Deforestasi_Ribu_Ha'], errors='coerce')
df_clean = df[(df['Tahun'] <= 2024) & (df['Deforestasi_Ribu_Ha'] >= 0)].dropna(subset=['Deforestasi_Ribu_Ha'])

print("\\nTotal baris valid setelah dibersihkan:", len(df_clean))
print("\\nStatistik Deskriptif:")
print(df_clean[['Luas_Jt_Ha', 'Deforestasi_Ribu_Ha']].describe().round(2))

# Grafik 1: Tren Luas Hutan 2015-2024
plt.figure(figsize=(8, 4.5))
tren = df_clean.groupby('Tahun', as_index=False)['Luas_Jt_Ha'].mean()
plt.plot(tren['Tahun'], tren['Luas_Jt_Ha'], marker='o', color='#0D4035', linewidth=2.5)
plt.title('Tren Penurunan Luas Hutan Indonesia (2015-2024)')
plt.xlabel('Tahun')
plt.ylabel('Luas Hutan (Juta Ha)')
plt.grid(True, alpha=0.25)
plt.show()

# Grafik 2: Rata-rata Deforestasi per Pulau
plt.figure(figsize=(8, 4.5))
sns.barplot(x='Pulau', y='Deforestasi_Ribu_Ha', data=df_clean)
plt.title('Penyusutan Hutan Berdasarkan Pulau Utama')
plt.ylabel('Penyusutan (Ribu Ha)')
plt.show()
`;

export const INITIAL_VISUALISASI_PY = `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv('forest_area.csv')
df['Deforestasi_Ribu_Ha'] = pd.to_numeric(df['Deforestasi_Ribu_Ha'], errors='coerce')
df = df[(df['Tahun'] <= 2024) & (df['Deforestasi_Ribu_Ha'] >= 0)].dropna()

plt.figure(figsize=(7, 4.5))
per_pulau = df.groupby('Pulau')['Deforestasi_Ribu_Ha'].sum()
colors = ['#0D4035', '#667F3B', '#9DB238', '#1DB9A1']
plt.pie(per_pulau.values, labels=per_pulau.index, autopct='%1.1f%%', colors=colors, startangle=90)
plt.title('Proporsi Total Deforestasi per Pulau (Data Terverifikasi)')
plt.show()
`;

const parsedForest = parseCsvContent(FOREST_AREA_CSV);
const defaultForestCols = buildDefaultColumnConfigs(parsedForest.headers, parsedForest.rows);

export const INITIAL_STATPYTHON_STATE: StatPythonState = {
  activeRole: 'student',
  activeStudentId: '22222222-2222-2222-2222-222222222201',
  activeTeacherId: '11111111-1111-1111-1111-111111111101',
  activeTeacherClassId: '33333333-3333-3333-3333-333333333301',
  activeGroupId: '66666666-6666-6666-6666-666666666603',
  profiles: [
    {
      id: '11111111-1111-1111-1111-111111111101',
      email: 'aris.w@sekolah.id',
      fullName: 'Pak Aris Wibowo',
      role: 'teacher',
      anonymousCode: 'TCH-001',
      avatarInitials: 'AW',
      avatarColor: '#0D4035',
    },
    {
      id: '22222222-2222-2222-2222-222222222201',
      email: 'aisyah.p@sekolah.id',
      fullName: 'Aisyah Putri',
      role: 'student',
      anonymousCode: 'STD-10A-001',
      avatarInitials: 'AP',
      avatarColor: '#2A4D2E',
    },
    {
      id: '22222222-2222-2222-2222-222222222202',
      email: 'budi.s@sekolah.id',
      fullName: 'Budi Santoso',
      role: 'student',
      anonymousCode: 'STD-10A-002',
      avatarInitials: 'BS',
      avatarColor: '#12806F',
    },
    {
      id: '22222222-2222-2222-2222-222222222203',
      email: 'raka.p@sekolah.id',
      fullName: 'Raka Pratama',
      role: 'student',
      anonymousCode: 'STD-10A-003',
      avatarInitials: 'RP',
      avatarColor: '#667F3B',
    },
    {
      id: '22222222-2222-2222-2222-222222222204',
      email: 'dina.m@sekolah.id',
      fullName: 'Dina Maharani',
      role: 'student',
      anonymousCode: 'STD-10A-004',
      avatarInitials: 'DM',
      avatarColor: '#F57B10',
    },
    {
      id: '22222222-2222-2222-2222-222222222205',
      email: 'citra.l@sekolah.id',
      fullName: 'Citra Lestari',
      role: 'student',
      anonymousCode: 'STD-10A-005',
      avatarInitials: 'CL',
      avatarColor: '#0D4035',
    },
    {
      id: '22222222-2222-2222-2222-222222222206',
      email: 'dimas.p@sekolah.id',
      fullName: 'Dimas Pratama',
      role: 'student',
      anonymousCode: 'STD-10A-006',
      avatarInitials: 'DP',
      avatarColor: '#2A4D2E',
    },
    {
      id: '22222222-2222-2222-2222-222222222207',
      email: 'eka.n@sekolah.id',
      fullName: 'Eka Nurhaliza',
      role: 'student',
      anonymousCode: 'STD-10B-001',
      avatarInitials: 'EN',
      avatarColor: '#1DB9A1',
    },
    {
      id: '22222222-2222-2222-2222-222222222208',
      email: 'fajar.r@sekolah.id',
      fullName: 'Fajar Ramadhan',
      role: 'student',
      anonymousCode: 'STD-10B-002',
      avatarInitials: 'FR',
      avatarColor: '#9DB238',
    },
    {
      id: '22222222-2222-2222-2222-222222222209',
      email: 'gita.a@sekolah.id',
      fullName: 'Gita Anjani',
      role: 'student',
      anonymousCode: 'STD-10B-003',
      avatarInitials: 'GA',
      avatarColor: '#667F3B',
    },
    {
      id: '22222222-2222-2222-2222-222222222210',
      email: 'hana.s@sekolah.id',
      fullName: 'Hana Safitri',
      role: 'student',
      anonymousCode: 'STD-10B-004',
      avatarInitials: 'HS',
      avatarColor: '#F57B10',
    },
    {
      id: '22222222-2222-2222-2222-222222222211',
      email: 'nadia.k@sekolah.id',
      fullName: 'Nadia Kusuma',
      role: 'student',
      anonymousCode: 'STD-10A-007',
      avatarInitials: 'NK',
      avatarColor: '#12806F',
    },
    {
      id: '22222222-2222-2222-2222-222222222212',
      email: 'bagas.s@sekolah.id',
      fullName: 'Bagas Saputra',
      role: 'student',
      anonymousCode: 'STD-10A-008',
      avatarInitials: 'BS',
      avatarColor: '#0D4035',
    },
    {
      id: '22222222-2222-2222-2222-222222222213',
      email: 'salsa.a@sekolah.id',
      fullName: 'Salsa Amelia',
      role: 'student',
      anonymousCode: 'STD-10A-009',
      avatarInitials: 'SA',
      avatarColor: '#2A4D2E',
    },
    {
      id: '22222222-2222-2222-2222-222222222214',
      email: 'ilham.m@sekolah.id',
      fullName: 'Ilham Mahendra',
      role: 'student',
      anonymousCode: 'STD-10C-001',
      avatarInitials: 'IM',
      avatarColor: '#667F3B',
    },
    {
      id: '22222222-2222-2222-2222-222222222215',
      email: 'keisha.p@sekolah.id',
      fullName: 'Keisha Putri',
      role: 'student',
      anonymousCode: 'STD-10C-002',
      avatarInitials: 'KP',
      avatarColor: '#F57B10',
    },
    {
      id: '22222222-2222-2222-2222-222222222216',
      email: 'rafi.a@sekolah.id',
      fullName: 'Rafi Alamsyah',
      role: 'student',
      anonymousCode: 'STD-NEW-001',
      avatarInitials: 'RA',
      avatarColor: '#1DB9A1',
    },
  ],
  classes: [
    {
      id: '33333333-3333-3333-3333-333333333301',
      teacherId: '11111111-1111-1111-1111-111111111101',
      name: 'Kelas 10A',
      subject: 'Informatika: Bab 10 (Analisis Data)',
      classCode: 'ST10A',
      academicYear: '2026/2027',
      progressPercent: 54,
      studentCount: 9,
      enrolledStudentIds: [
        '22222222-2222-2222-2222-222222222201',
        '22222222-2222-2222-2222-222222222202',
        '22222222-2222-2222-2222-222222222203',
        '22222222-2222-2222-2222-222222222204',
        '22222222-2222-2222-2222-222222222205',
        '22222222-2222-2222-2222-222222222206',
        '22222222-2222-2222-2222-222222222211',
        '22222222-2222-2222-2222-222222222212',
        '22222222-2222-2222-2222-222222222213',
      ],
    },
    {
      id: '33333333-3333-3333-3333-333333333302',
      teacherId: '11111111-1111-1111-1111-111111111101',
      name: 'Kelas 10B',
      subject: 'Informatika: Bab 10 (Analisis Data)',
      classCode: 'ST10B',
      academicYear: '2026/2027',
      progressPercent: 32,
      studentCount: 4,
      enrolledStudentIds: [
        '22222222-2222-2222-2222-222222222207',
        '22222222-2222-2222-2222-222222222208',
        '22222222-2222-2222-2222-222222222209',
        '22222222-2222-2222-2222-222222222210',
      ],
    },
    {
      id: '33333333-3333-3333-3333-333333333303',
      teacherId: '11111111-1111-1111-1111-111111111101',
      name: 'Kelas 10C',
      subject: 'Informatika: Bab 10 (Analisis Data)',
      classCode: 'PY10C',
      academicYear: '2026/2027',
      progressPercent: 18,
      studentCount: 2,
      enrolledStudentIds: [
        '22222222-2222-2222-2222-222222222214',
        '22222222-2222-2222-2222-222222222215',
      ],
    },
  ],
  themes: [
    {
      id: '44444444-4444-4444-4444-444444444401',
      classId: '33333333-3333-3333-3333-333333333301',
      title: 'Hutanku Dulu, Kini, dan Nanti (Bab 10)',
      description:
        'Memanfaatkan perkakas digital untuk memeriksa kualitas data, menghitung ringkasan angka, membuat grafik, dan menyusun laporan presentasi.',
      starterClaim:
        'Sebuah unggahan viral mengklaim kerusakan hutan 2024 turun hingga nyaris 0% dibanding 2021. Cek tabel forest_area.csv untuk membuktikan apakah klaim itu benar atau ada data yang keliru!',
      primaryResources: [
        {
          title: 'Buku Paket Informatika Kelas X — Bab Analisis Data',
          type: 'Materi dari Guru',
          summary: 'Jenis data, aturan batasan input, urut & cari data, ringkasan angka, dan keamanan data pribadi.',
        },
        {
          title: 'Tabel Data Latihan: forest_area.csv (2015–2024)',
          type: 'Data Kelompok',
          summary: 'Berisi data luas hutan, penyusutan per pulau, status pengecekan, serta contoh data pribadi pelapor.',
        },
      ],
      activePhase: 2,
      phaseLocked: false,
      dueDate: '26 Okt 2026',
    },
    {
      id: '44444444-4444-4444-4444-444444444402',
      classId: '33333333-3333-3333-3333-333333333302',
      title: 'Hutanku Dulu, Kini, dan Nanti (Bab 10 — Kelas 10B)',
      description:
        'Memanfaatkan perkakas digital untuk memeriksa kualitas data, menghitung ringkasan angka, membuat grafik, dan menyusun laporan presentasi.',
      starterClaim:
        'Sebuah unggahan viral mengklaim kerusakan hutan 2024 turun hingga nyaris 0% dibanding 2021. Cek tabel forest_area.csv untuk membuktikan apakah klaim itu benar atau ada data yang keliru!',
      primaryResources: [
        {
          title: 'Buku Paket Informatika Kelas X — Bab Analisis Data',
          type: 'Materi dari Guru',
          summary: 'Jenis data, aturan batasan input, urut & cari data, ringkasan angka, dan keamanan data pribadi.',
        },
        {
          title: 'Tabel Data Latihan: forest_area.csv (2015–2024)',
          type: 'Data Kelompok',
          summary: 'Berisi data luas hutan, penyusutan per pulau, status pengecekan, serta contoh data pribadi pelapor.',
        },
      ],
      activePhase: 1,
      phaseLocked: false,
      dueDate: '28 Okt 2026',
    },
    {
      id: '44444444-4444-4444-4444-444444444403',
      classId: '33333333-3333-3333-3333-333333333303',
      title: 'Hutanku Dulu, Kini, dan Nanti (Bab 10 — Kelas 10C)',
      description:
        'Memanfaatkan perkakas digital untuk memeriksa kualitas data, menghitung ringkasan angka, membuat grafik, dan menyusun laporan presentasi.',
      starterClaim:
        'Sebuah unggahan viral mengklaim kerusakan hutan 2024 turun hingga nyaris 0% dibanding 2021. Cek tabel forest_area.csv untuk membuktikan apakah klaim itu benar atau ada data yang keliru!',
      primaryResources: [
        {
          title: 'Buku Paket Informatika Kelas X — Bab Analisis Data',
          type: 'Materi dari Guru',
          summary: 'Jenis data, aturan batasan input, urut & cari data, ringkasan angka, dan keamanan data pribadi.',
        },
      ],
      activePhase: 1,
      phaseLocked: false,
      dueDate: '30 Okt 2026',
    },
  ],
  topicProposals: [
    {
      id: '55555555-5555-5555-5555-555555555501',
      themeId: '44444444-4444-4444-4444-444444444401',
      proposedBy: '22222222-2222-2222-2222-222222222201',
      proposedTitle: 'Luas Wilayah Hutan & Anomali Deforestasi 2024',
      initialQuestion: 'Pulau mana yang mengalami penurunan luas hutan terburuk dan mengapa angka 2024 tampak turun?',
      interestReason: 'Ingin menguji kebenaran klaim viral menggunakan Python dan audit tabel CSV.',
      status: 'approved',
      teacherNote: 'Topik tajam dan memicu berpikir kritis. Kelompok 1 otomatis dibuat.',
      createdAt: '2026-10-18T08:15:00Z',
    },
    {
      id: '55555555-5555-5555-5555-555555555502',
      themeId: '44444444-4444-4444-4444-444444444401',
      proposedBy: '22222222-2222-2222-2222-222222222205',
      proposedTitle: 'Perbandingan Penyusutan Hutan Kalimantan vs Sumatera',
      initialQuestion: 'Bagaimana perbandingan rata-rata dan median penyusutan hutan antar pulau utama?',
      interestReason: 'Tertarik membandingkan ukuran pemusatan data ketika terdapat nilai ekstrem.',
      status: 'approved',
      teacherNote: 'Disetujui untuk Kelompok 2.',
      createdAt: '2026-10-18T08:30:00Z',
    },
    {
      id: '55555555-5555-5555-5555-555555555503',
      themeId: '44444444-4444-4444-4444-444444444401',
      proposedBy: '22222222-2222-2222-2222-222222222212',
      proposedTitle: 'Dampak Data Belum Terverifikasi & Privasi Pelapor',
      initialQuestion: 'Seberapa besar baris NULL memengaruhi rata-rata dan bagaimana menjaga privasi pelapor?',
      interestReason: 'Fokus mengecek kualitas data kosong dan menjaga kerahasiaan identitas pelapor.',
      status: 'pending',
      teacherNote: '',
      createdAt: '2026-10-18T09:05:00Z',
    },
    {
      id: '55555555-5555-5555-5555-555555555504',
      themeId: '44444444-4444-4444-4444-444444444402',
      proposedBy: '22222222-2222-2222-2222-222222222208',
      proposedTitle: 'Analisis Tren Luas Hutan Pulau Kalimantan',
      initialQuestion: 'Bagaimana tren perubahan luas hutan Kalimantan dari 2015 sampai 2024?',
      interestReason: 'Mengkaji wilayah Kalimantan.',
      status: 'approved',
      teacherNote: 'Disetujui untuk Kelompok 1 (Kelas 10B).',
      createdAt: '2026-10-19T07:50:00Z',
    },
    {
      id: '55555555-5555-5555-5555-555555555505',
      themeId: '44444444-4444-4444-4444-444444444402',
      proposedBy: '22222222-2222-2222-2222-222222222207',
      proposedTitle: 'Perbandingan Laju Deforestasi Sumatera vs Papua',
      initialQuestion: 'Apakah laju deforestasi Sumatera lebih fluktuatif daripada Papua?',
      interestReason: 'Ingin membandingkan dua pulau besar.',
      status: 'pending',
      teacherNote: '',
      createdAt: '2026-10-19T08:05:00Z',
    },
    {
      id: '55555555-5555-5555-5555-555555555506',
      themeId: '44444444-4444-4444-4444-444444444403',
      proposedBy: '22222222-2222-2222-2222-222222222215',
      proposedTitle: 'Validasi Data Tahun & Nilai Negatif pada Laporan Hutan',
      initialQuestion: 'Bagaimana dampak nilai negatif dan tahun 2099 jika tidak dibersihkan?',
      interestReason: 'Tertarik mengecek kesalahan input.',
      status: 'pending',
      teacherNote: '',
      createdAt: '2026-10-19T09:10:00Z',
    },
  ],
  groups: [
    {
      id: '66666666-6666-6666-6666-666666666603',
      themeId: '44444444-4444-4444-4444-444444444401',
      classId: '33333333-3333-3333-3333-333333333301',
      approvedProposalId: '55555555-5555-5555-5555-555555555501',
      createdByStudentId: '22222222-2222-2222-2222-222222222201',
      groupName: 'Kelompok 1',
      finalTopicTitle: 'Luas Wilayah Hutan & Anomali Deforestasi 2024',
      maxMembers: 4,
      status: 'open',
      members: [
        { studentId: '22222222-2222-2222-2222-222222222201', currentRole: 'leader', joinedAt: '2026-10-18T09:10:00Z' },
        { studentId: '22222222-2222-2222-2222-222222222202', currentRole: 'note_taker', joinedAt: '2026-10-18T09:12:00Z' },
        { studentId: '22222222-2222-2222-2222-222222222203', currentRole: 'summarizer', joinedAt: '2026-10-18T09:15:00Z' },
      ],
      submittedAt: '2 jam lalu',
    },
    {
      id: '66666666-6666-6666-6666-666666666601',
      themeId: '44444444-4444-4444-4444-444444444401',
      classId: '33333333-3333-3333-3333-333333333301',
      approvedProposalId: '55555555-5555-5555-5555-555555555502',
      createdByStudentId: '22222222-2222-2222-2222-222222222205',
      groupName: 'Kelompok 2',
      finalTopicTitle: 'Perbandingan Penyusutan Hutan Kalimantan vs Sumatera',
      maxMembers: 4,
      status: 'open',
      members: [
        { studentId: '22222222-2222-2222-2222-222222222205', currentRole: 'leader', joinedAt: '2026-10-18T09:20:00Z' },
        { studentId: '22222222-2222-2222-2222-222222222206', currentRole: 'note_taker', joinedAt: '2026-10-18T09:22:00Z' },
      ],
      submittedAt: '5 menit lalu',
    },
    {
      id: '66666666-6666-6666-6666-666666666604',
      themeId: '44444444-4444-4444-4444-444444444402',
      classId: '33333333-3333-3333-3333-333333333302',
      approvedProposalId: '55555555-5555-5555-5555-555555555504',
      createdByStudentId: '22222222-2222-2222-2222-222222222208',
      groupName: 'Kelompok 1',
      finalTopicTitle: 'Analisis Tren Luas Hutan Pulau Kalimantan',
      maxMembers: 4,
      status: 'open',
      members: [
        { studentId: '22222222-2222-2222-2222-222222222208', currentRole: 'leader', joinedAt: '2026-10-19T08:00:00Z' },
      ],
      submittedAt: 'Baru dibuat',
    },
  ],
  joinRequests: [
    {
      id: '77777777-7777-7777-7777-777777777701',
      themeId: '44444444-4444-4444-4444-444444444401',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222204',
      status: 'pending',
      requestedAt: '2026-10-18T09:40:00Z',
    },
    {
      id: '77777777-7777-7777-7777-777777777702',
      themeId: '44444444-4444-4444-4444-444444444401',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222211',
      status: 'pending',
      requestedAt: '2026-10-18T09:45:00Z',
    },
    {
      id: '77777777-7777-7777-7777-777777777703',
      themeId: '44444444-4444-4444-4444-444444444402',
      groupId: '66666666-6666-6666-6666-666666666604',
      studentId: '22222222-2222-2222-2222-222222222209',
      status: 'pending',
      requestedAt: '2026-10-19T08:15:00Z',
    },
  ],
  roleRotations: [
    {
      id: 'rr-1',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222201',
      roleName: 'leader',
      sessionNumber: 1,
      assignedAt: '2026-10-18T09:10:00Z',
    },
    {
      id: 'rr-2',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222202',
      roleName: 'note_taker',
      sessionNumber: 1,
      assignedAt: '2026-10-18T09:12:00Z',
    },
    {
      id: 'rr-3',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222203',
      roleName: 'summarizer',
      sessionNumber: 1,
      assignedAt: '2026-10-18T09:15:00Z',
    },
    {
      id: 'rr-4',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222201',
      roleName: 'note_taker',
      sessionNumber: 2,
      assignedAt: '2026-10-20T08:00:00Z',
    },
    {
      id: 'rr-5',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222202',
      roleName: 'summarizer',
      sessionNumber: 2,
      assignedAt: '2026-10-20T08:00:00Z',
    },
    {
      id: 'rr-6',
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222203',
      roleName: 'leader',
      sessionNumber: 2,
      assignedAt: '2026-10-20T08:00:00Z',
    },
    {
      id: 'rr-7',
      groupId: '66666666-6666-6666-6666-666666666601',
      studentId: '22222222-2222-2222-2222-222222222205',
      roleName: 'leader',
      sessionNumber: 1,
      assignedAt: '2026-10-18T09:20:00Z',
    },
    {
      id: 'rr-8',
      groupId: '66666666-6666-6666-6666-666666666601',
      studentId: '22222222-2222-2222-2222-222222222206',
      roleName: 'note_taker',
      sessionNumber: 1,
      assignedAt: '2026-10-18T09:22:00Z',
    },
  ],
  plans: [
    {
      groupId: '66666666-6666-6666-6666-666666666603',
      researchQuestions: [
        'Pulau mana yang mengalami penurunan luas wilayah hutan paling buruk?',
        'Mengapa total deforestasi tahun 2024 terlihat jauh lebih rendah pada ringkasan mentah?',
      ],
      initialHypothesis:
        'Kami menduga penurunan tajam pada tahun 2024 disebabkan beberapa baris masih berstatus Belum Diverifikasi, bernilai negatif (-45.5), atau teks ("seratus") sehingga gagal masuk perhitungan.',
      dataMethod:
        'Periksa jenis data tiap kolom, pasang aturan batas nilai positif, samarkan kolom Nama_Pelapor dan No_HP_Pelapor, lalu hitung ringkasan angka dan buat grafik dengan Python.',
      extraSources: [
        'Buku Paket Informatika Kelas X Bab 10',
        'Tabel Data forest_area.csv',
      ],
      approvalStatus: 'approved',
      teacherFeedback: 'Pertanyaan sudah tajam dan pembagian tugas kelompok jelas. Silakan lanjut olah data di Ruang Kerja!',
      planReviewed: true,
      rolesReviewed: true,
    },
    {
      groupId: '66666666-6666-6666-6666-666666666601',
      researchQuestions: [
        'Apakah rata-rata penyusutan hutan Kalimantan lebih tinggi daripada Sumatera pada 2015–2024?',
        'Bagaimana selisih mean dan median sebelum serta sesudah baris ekstrem dibersihkan?',
      ],
      initialHypothesis:
        'Kalimantan memiliki rata-rata penyusutan lebih besar, namun nilai negatif dan teks pada data mentah membuat perbandingan menjadi bias.',
      dataMethod:
        'Saring pulau Kalimantan dan Sumatera, ubah kolom ke tipe angka, buang nilai negatif, lalu bandingkan statistik mean dan median.',
      extraSources: ['Buku Paket Informatika Kelas X Bab 10', 'Tabel Data forest_area.csv'],
      approvalStatus: 'submitted',
      teacherFeedback: '',
      planReviewed: false,
      rolesReviewed: false,
    },
  ],
  workspaceFiles: [
    {
      id: 'wf-1',
      groupId: '66666666-6666-6666-6666-666666666603',
      fileName: 'forest_area.csv',
      fileType: 'csv',
      content: FOREST_AREA_CSV,
      columnConfigs: defaultForestCols,
      updatedBy: '22222222-2222-2222-2222-222222222202',
      updatedAt: '2026-10-24T10:00:00Z',
    },
    {
      id: 'wf-2',
      groupId: '66666666-6666-6666-6666-666666666603',
      fileName: 'analisis.py',
      fileType: 'python',
      content: INITIAL_ANALISIS_PY,
      authorBlocks: [
        { startLine: 1, endLine: 17, authorId: '22222222-2222-2222-2222-222222222201' },
        { startLine: 18, endLine: 34, authorId: '22222222-2222-2222-2222-222222222202' },
      ],
      updatedBy: '22222222-2222-2222-2222-222222222201',
      updatedAt: '2026-10-25T11:20:00Z',
    },
    {
      id: 'wf-3',
      groupId: '66666666-6666-6666-6666-666666666603',
      fileName: 'visualisasi.py',
      fileType: 'python',
      content: INITIAL_VISUALISASI_PY,
      authorBlocks: [
        { startLine: 1, endLine: 13, authorId: '22222222-2222-2222-2222-222222222202' },
      ],
      updatedBy: '22222222-2222-2222-2222-222222222202',
      updatedAt: '2026-10-25T11:30:00Z',
    },
  ],
  generatedCharts: [],
  infographics: [
    {
      groupId: '66666666-6666-6666-6666-666666666603',
      visibility: 'class_only',
      privacyGatePassed: true,
      status: 'published',
      publishedAt: '2026-10-25T14:00:00Z',
      cells: [
        {
          id: 'cell-1',
          type: 'heading',
          content: 'Analisis Penurunan Luas Hutan Indonesia (2015–2024)',
          authorId: '22222222-2222-2222-2222-222222222201',
        },
        {
          id: 'cell-2',
          type: 'text',
          content: 'Laporan Kelompok 1 • Informatika Kelas X • Data Sudah Diperiksa',
          authorId: '22222222-2222-2222-2222-222222222201',
        },
        {
          id: 'cell-3',
          type: 'summary',
          content: 'Rata-rata luas hutan menyusut dari 98.9 Jt Ha (2015) menjadi 92.8 Jt Ha (2024), dengan Kalimantan dan Sumatera sebagai wilayah deforestasi tertinggi.',
          authorId: '22222222-2222-2222-2222-222222222203',
        },
        {
          id: 'cell-4',
          type: 'conclusion',
          content: 'Kesimpulan: Klaim bahwa deforestasi 2024 nyaris nol terbukti keliru. Tiga baris laporan tahun 2024/2099 memuat data aneh (-45.5, teks "seratus", kosong) dan belum diverifikasi. Data pribadi pelapor sudah disamarkan sebelum dibagikan.',
          authorId: '22222222-2222-2222-2222-222222222202',
        },
      ],
    },
  ],
  discussions: [
    {
      id: 'disc-1',
      groupId: '66666666-6666-6666-6666-666666666603',
      authorId: '22222222-2222-2222-2222-222222222202',
      argumentTag: 'evidence',
      message: 'Di baris #11 dan #12 forest_area.csv, kolom Deforestasi_Ribu_Ha bernilai -45.5 dan teks "seratus", serta ada tahun 2099!',
      linkedRef: 'forest_area.csv #11-13',
      createdAt: '2026-10-24T10:12:00Z',
    },
    {
      id: 'disc-2',
      groupId: '66666666-6666-6666-6666-666666666603',
      authorId: '22222222-2222-2222-2222-222222222203',
      argumentTag: 'question',
      message: 'Berarti klaim berita yang menyebut deforestasi 2024 nyaris nol itu bias karena data mentah belum dibersihkan. Bagaimana kalau kita filter Status_Verifikasi = Terverifikasi dulu?',
      linkedRef: 'Starter Claim',
      createdAt: '2026-10-24T10:16:00Z',
    },
  ],
  peerReviews: [
    {
      id: 'pr-1',
      groupId: '66666666-6666-6666-6666-666666666603',
      reviewerId: '22222222-2222-2222-2222-222222222202',
      revieweeId: '22222222-2222-2222-2222-222222222201',
      scoreRole: 5,
      scoreCooperation: 5,
      scoreAnalysis: 5,
      scoreResponsibility: 5,
      strengthsNote: 'Aisyah memimpin alur diskusi dengan sangat terstruktur dan rapi dalam menulis kode pembersihan data.',
      improvementNote: 'Bisa beri kesempatan lebih awal saat merangkum kesimpulan di infografis.',
      createdAt: '2026-10-25T15:00:00Z',
    },
  ],
  reflections: [
    {
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222201',
      biasFound: 'Awalnya kami mengira angka 2024 benar-benar turun drastis sebelum mengecek baris yang bernilai negatif dan NULL.',
      nextImprovement: 'Selalu audit tipe data dan aturan validasi input sebelum menghitung rata-rata atau membuat grafik.',
      updatedAt: '2026-10-25T15:10:00Z',
    },
  ],
  evaluations: [
    {
      groupId: '66666666-6666-6666-6666-666666666603',
      scores: [80, 90, 90, 75, 85],
      groupNote:
        'Kerja kelompok yang sangat baik! Pembagian tugas antar peran sudah merata. Kode pembersihan data bersih dan terstruktur.',
      improvementTip:
        'Tambahkan interpretasi statistik perbandingan Mean dan Median pada kesimpulan infografis.',
      inlineComments: [
        {
          id: 'ic-1',
          fileName: 'analisis.py',
          lineNumber: 15,
          authorId: '11111111-1111-1111-1111-111111111101',
          comment: 'Bagus! Penggunaan errors="coerce" dan filter tahun <= 2024 sangat tepat untuk membersihkan anomali.',
          createdAt: '2026-10-25T16:00:00Z',
        },
      ],
      published: true,
      evaluatedAt: '2026-10-25T16:15:00Z',
    },
    {
      groupId: '66666666-6666-6666-6666-666666666601',
      scores: [88, 85, 90, 82, 86],
      groupNote: 'Analisis perbandingan dua pulau tajam dan grafik jelas.',
      improvementTip: 'Perjelas alasan pemilihan bar chart pada kartu evaluasi diagram.',
      inlineComments: [],
      published: true,
      evaluatedAt: '2026-10-25T16:30:00Z',
    },
  ],
  studentFeedbacks: [
    {
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222201',
      feedbackText: 'Kode pembersihan data rapi dan terdokumentasi.',
    },
    {
      groupId: '66666666-6666-6666-6666-666666666603',
      studentId: '22222222-2222-2222-2222-222222222202',
      feedbackText: 'Perlu menambah komentar penjelasan pada bagian visualisasi.',
    },
  ],
  activityLogs: [
    {
      id: 'log-1',
      userId: '22222222-2222-2222-2222-222222222201',
      groupId: '66666666-6666-6666-6666-666666666603',
      activeRole: 'leader',
      phase: 'phase_2',
      actionType: 'SUBMIT_PLAN',
      metadata: { status: 'approved' },
      createdAt: '2026-10-20T09:00:00Z',
    },
    {
      id: 'log-2',
      userId: '22222222-2222-2222-2222-222222222202',
      groupId: '66666666-6666-6666-6666-666666666603',
      activeRole: 'note_taker',
      phase: 'phase_3',
      actionType: 'APPLY_VALIDATION_RULES',
      metadata: { file: 'forest_area.csv', rule: 'Deforestasi >= 0 & Tahun <= 2024' },
      createdAt: '2026-10-24T10:15:00Z',
    },
  ],
  notifications: [
    {
      id: 'n-1',
      targetRole: 'student',
      title: 'Tugasmu sudah dinilai!',
      description: 'Nilai tugas Analisis Penurunan Luas Hutan Indonesia (Bab 10) telah diterbitkan oleh Pak Aris.',
      timeAgo: '10 menit yang lalu',
      kind: 'grade',
      unread: true,
    },
    {
      id: 'n-2',
      targetRole: 'student',
      title: 'Pak Aris Wibowo membuat pengumuman baru!',
      description: '"Periksa data yang keliru dan pastikan kolom data pribadi pelapor sudah disamarkan sebelum mengirim presentasi."',
      timeAgo: '1 jam yang lalu',
      kind: 'announcement',
      unread: true,
    },
    {
      id: 'n-3',
      targetRole: 'teacher',
      title: 'Usulan Topik Baru Menunggu Kurasi',
      description: 'Gita Anjani mengajukan topik "Dampak Data Belum Terverifikasi pada Laporan Publik".',
      timeAgo: '15 menit yang lalu',
      kind: 'gi',
      unread: true,
    },
  ],
  assignments: [
    {
      id: 'asg-1',
      classId: '33333333-3333-3333-3333-333333333301',
      title: 'Pembersihan Tabel CSV & Cek Data Keliru',
      category: 'Langkah 4 • Olah Data & Kode',
      dueLabel: 'Tenggat: 26 Okt 2026',
      submittedCount: 6,
      totalStudents: 9,
      icon: 'csv',
    },
    {
      id: 'asg-2',
      classId: '33333333-3333-3333-3333-333333333302',
      title: 'Pilih Kelompok & Susun Rencana Investigasi',
      category: 'Langkah 2 • Pilih Kelompok',
      dueLabel: 'Tenggat: 28 Okt 2026',
      submittedCount: 1,
      totalStudents: 4,
      icon: 'chart',
    },
    {
      id: 'asg-3',
      classId: '33333333-3333-3333-3333-333333333303',
      title: 'Ajukan Usulan Topik Penelitian Data',
      category: 'Langkah 1 • Ajukan Topik',
      dueLabel: 'Tenggat: 30 Okt 2026',
      submittedCount: 1,
      totalStudents: 2,
      icon: 'infographic',
    },
  ],
  lastConsoleOutput: {
    '66666666-6666-6666-6666-666666666603':
      '>>> Klik "Jalankan Kode" untuk menjalankan Python langsung di browser dan melihat hasil tabel serta grafiknya...',
  },
};
