'use client';

import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  GraduationCap,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useStatPython } from '@/lib/store';

export default function PortalPage() {
  const router = useRouter();
  const { setActiveRole, supabaseLive } = useStatPython();

  const enterAs = (role: 'student' | 'teacher') => {
    setActiveRole(role);
    router.push(role === 'student' ? '/siswa' : '/guru');
  };

  const phases = [
    {
      num: '01',
      title: 'Identifikasi Topik & Grup (Maks. 4)',
      desc: 'Guru tentukan tema, siswa ajukan topik, guru kurasi & buat slot maks. 4 murid, siswa pilih topik.',
      icon: Users,
    },
    {
      num: '02',
      title: 'Perencanaan & Rotasi Roles',
      desc: 'Susun pertanyaan inti, hipotesis, dan rotasi peran Pemimpin, Pencatat, Peringkas, Pembicara.',
      icon: Layers,
    },
    {
      num: '03',
      title: 'Lab Data CSV & Python Nyata',
      desc: 'Audit tipe data (X.AD.1), validasi input (X.AD.5), Sort/Search, masking PII, & jalankan pandas di browser.',
      icon: Code2,
    },
    {
      num: '04',
      title: 'Analisis Deskriptif & Evaluasi Grafik',
      desc: 'Hitung mean/median/modus, buat grafik matplotlib/seaborn, isi evaluasi kelebihan & kekurangan diagram.',
      icon: BarChart3,
    },
    {
      num: '05',
      title: 'Infografis & Privacy Gate',
      desc: 'Rangkai notebook presentasi dari grafik asli dengan kontrol privasi publikasi (X.AD.11).',
      icon: ShieldCheck,
    },
    {
      num: '06',
      title: 'Intra-group Peer Review & Penilaian',
      desc: 'Penilaian sebaya antaranggota, refleksi diri, umpan balik guru 5 indikator berpikir kritis, & ekspor anonim.',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Top Navbar KEMAKOM */}
      <header className="kemakom-nav-gradient text-white shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ambercta to-ambercta-gold flex items-center justify-center shadow-cta">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight">StatPython</span>
              <span className="hidden sm:inline-block ml-3 text-xs px-2.5 py-0.5 rounded-full bg-white/15 text-sage-mint font-medium">
                Virtual Lab Informatika Fase E
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs bg-black/20 px-3 py-1.5 rounded-full text-sage-mint">
              <Database className="w-3.5 h-3.5 text-ambercta-yellow" />
              {supabaseLive ? 'Terhubung Supabase' : 'Mode Demo Lokal'}
            </span>
            <button
              onClick={() => enterAs('student')}
              className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
            >
              Portal Siswa
            </button>
            <button
              onClick={() => enterAs('teacher')}
              className="px-4 py-2 rounded-lg kemakom-cta-btn text-xs"
            >
              Portal Guru
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section bergaya KEMAKOM */}
      <section className="kemakom-hero text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-lime-bright/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-teal-kemakom/15 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-lime-gold/30 text-xs font-semibold text-ambercta-yellow tracking-wider uppercase">
              <BookOpen className="w-3.5 h-3.5" />
              Model Group Investigation • Kurikulum Literasi Digital
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight bg-gradient-to-r from-ambercta-yellow via-white to-sage-mint bg-clip-text text-transparent">
              Belajar Analisis Data &amp; Berpikir Kritis Secara Kolaboratif
            </h1>
            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              Virtual Lab berbasis web untuk siswa SMA Kelas X mempraktikkan pengumpulan, validasi,
              pembersihan data dengan Python nyata di browser (Pyodide), visualisasi grafik, hingga
              publikasi laporan sesuai privasi.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => enterAs('student')}
                className="px-6 py-3.5 rounded-xl kemakom-cta-btn text-sm inline-flex items-center gap-2.5"
              >
                <GraduationCap className="w-4 h-4" />
                Masuk sebagai Peserta Didik
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => enterAs('teacher')}
                className="px-6 py-3.5 rounded-xl bg-white text-forest-deep hover:bg-sage-mint font-bold text-sm inline-flex items-center gap-2.5 shadow-md transition-all"
              >
                <Users className="w-4 h-4 text-olive" />
                Masuk sebagai Pengajar / Guru
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-lime-gold/30 rounded-3xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-ambercta-yellow">
                  Pratinjau Tema Aktif (Bab 10)
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-kemakom/25 text-sage-mint text-[10px] font-bold">
                  11 ATP • X.AD.1–11
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                Hutanku Dulu, Kini, dan Nanti
              </h2>
              <p className="text-xs text-white/80 leading-relaxed">
                &ldquo;Unggahan viral mengklaim deforestasi 2024 turun nyaris 0%. Gunakan Lab CSV &amp;
                Python untuk menyelidiki apakah klaim itu benar atau menyembunyikan anomali!&rdquo;
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="bg-black/25 rounded-xl p-3">
                  <p className="text-lg font-bold text-ambercta-yellow">Pyodide</p>
                  <p className="text-[10px] text-white/70">pandas &amp; matplotlib</p>
                </div>
                <div className="bg-black/25 rounded-xl p-3">
                  <p className="text-lg font-bold text-lime-gold">Maks. 4</p>
                  <p className="text-[10px] text-white/70">Anggota/Kelompok</p>
                </div>
                <div className="bg-black/25 rounded-xl p-3">
                  <p className="text-lg font-bold text-teal-kemakom">6 Fase</p>
                  <p className="text-[10px] text-white/70">Group Investigation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Fase Group Investigation */}
      <section className="max-w-6xl mx-auto w-full px-6 py-12 flex-1">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-olive mb-1">
            Alur Pedagogis Terintegrasi
          </p>
          <h2 className="font-display text-3xl font-bold text-forest-heading">
            6 Tahapan Group Investigation di StatPython
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {phases.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.num} className="kemakom-card rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-sage flex items-center justify-center text-forest-heading">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-lime-kemakom/70">
                    {p.num}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-forest-deep">{p.title}</h3>
                <p className="text-xs text-ink-muted leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="bg-forest-deep text-white/70 py-5 px-6 text-center text-xs">
        StatPython • Rancang Bangun Virtual Lab Model Group Investigation • Pendidikan Ilmu Komputer FPMIPA UPI
      </footer>
    </div>
  );
}
