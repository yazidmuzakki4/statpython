'use client';

import { useState } from 'react';
import { CheckSquare, MessageSquare, User, UserCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';

const CRIT_LABELS: [string, string][] = [
  ['Interpretasi', 'Kesesuaian topik & pemahaman makna data'],
  ['Analisis', 'Kematangan perencanaan & deteksi anomali'],
  ['Evaluasi', 'Pelaksanaan validasi & kelayakan diagram'],
  ['Inferensi', 'Penarikan simpulan berbasis bukti Python'],
  ['Penjelasan & Refleksi', 'Infografis, presentasi, & refleksi belajar'],
];

export default function StudentScoresPage() {
  const { state } = useStatPython();
  const studentId = state.activeStudentId;
  const myClass = state.classes.find((c) => c.enrolledStudentIds.includes(studentId));

  const liveGroup = state.groups.find((g) => g.members.some((m) => m.studentId === studentId));
  const liveEval = liveGroup
    ? state.evaluations.find((e) => e.groupId === liveGroup.id && e.published)
    : undefined;
  const liveFb = liveGroup
    ? state.studentFeedbacks.find((f) => f.groupId === liveGroup.id && f.studentId === studentId)
    : undefined;

  const tasks = [
    {
      id: 1,
      title: 'Pembersihan Dataset CSV & Anomali',
      kelas: myClass?.name ?? 'Belum Ada Kelas',
      group: liveGroup
        ? `${liveGroup.groupName} • ${liveGroup.members
            .map((m) => state.profiles.find((p) => p.id === m.studentId)?.fullName)
            .join(', ')}`
        : 'Kelompok 3',
      date: '25 Okt 2026',
      scores: liveEval?.scores ?? [80, 90, 90, 75, 85],
      note:
        liveEval?.groupNote ??
        'Kerja kelompok yang sangat baik! Pembagian peran sudah merata.',
      tip:
        liveEval?.improvementTip ??
        'Tambahkan interpretasi statistik yang lebih detail pada kesimpulan infografis.',
      personal: liveFb?.feedbackText ?? 'Kode pembersihan data rapi dan terdokumentasi.',
    },
    {
      id: 2,
      title: 'Statistik Deskriptif Dasar',
      kelas: myClass?.name ?? 'Kelas 10A',
      group: 'Kelompok 3 • Aisyah Putri & Budi Santoso',
      date: '12 Okt 2026',
      scores: [88, 86, 90, 84, 87],
      note: 'Perhitungan mean, median, dan modus sudah tepat. Penyajian hasilnya mudah dipahami.',
      tip: 'Bandingkan hasil antar kelompok data agar kesimpulan lebih kuat.',
      personal: '',
    },
    {
      id: 3,
      title: 'Visualisasi Data dengan Matplotlib',
      kelas: myClass?.name ?? 'Kelas 10A',
      group: 'Kelompok 5 • Aisyah Putri & Citra Lestari',
      date: '28 Sep 2026',
      scores: [78, 80, 82, 76, 85],
      note: 'Grafik sudah informatif, namun beberapa label sumbu belum lengkap.',
      tip: 'Selalu cantumkan satuan dan judul pada setiap grafik.',
      personal: 'Pemilihan warna grafikmu sudah konsisten dan enak dilihat.',
    },
  ];

  const [activeId, setActiveId] = useState(tasks[0].id);
  const current = tasks.find((t) => t.id === activeId) ?? tasks[0];
  const avg = Math.round(current.scores.reduce((a, b) => a + b, 0) / current.scores.length);

  const badgeStyle = (v: number) =>
    v >= 85
      ? { label: 'Sangat Baik', text: 'text-teal-dark', bar: 'bg-teal-kemakom' }
      : { label: 'Baik', text: 'text-olive', bar: 'bg-lime-kemakom' };

  return (
    <AppShell mode="student">
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-lime-kemakom/25 px-8 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-deep">Skor &amp; Laporan</h1>
          <p className="text-xs sm:text-sm text-ink-muted">
            Rincian nilai berpikir kritis dan umpan balik dari Pak Aris Wibowo
          </p>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Daftar Tugas */}
        <section className="w-80 bg-white/60 border-r border-lime-kemakom/25 flex flex-col flex-shrink-0">
          <div className="px-5 py-4 flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-widest font-bold text-olive">Tugas Dinilai</p>
            <span className="text-[10px] font-bold text-teal-dark">{tasks.length} tugas</span>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4 space-y-2.5">
            {tasks.map((t) => {
              const a = Math.round(t.scores.reduce((x, y) => x + y, 0) / t.scores.length);
              const isAct = t.id === activeId;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveId(t.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isAct
                      ? 'bg-white border-forest shadow-kemakom'
                      : 'bg-cream-soft border-sage hover:border-lime-kemakom'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-forest-deep leading-snug">{t.title}</p>
                      <p className="text-[11px] text-ink-muted mt-1">
                        {t.kelas} • Dinilai {t.date}
                      </p>
                    </div>
                    <span className={`font-display text-xl font-bold ${badgeStyle(a).text}`}>{a}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Detail */}
        <section className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="kemakom-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="font-display text-xl font-bold text-forest-deep">{current.title}</h2>
                  <span className="px-2.5 py-0.5 bg-sage text-forest-heading text-[10px] font-bold rounded-full">
                    {current.kelas}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">{current.group}</p>
                <p className="text-xs text-olive mt-1 inline-flex items-center gap-1.5 font-medium">
                  <UserCheck className="w-3.5 h-3.5" /> Dinilai oleh Pak Aris Wibowo • {current.date}
                </p>
              </div>

              <div className="text-center px-6 py-4 rounded-2xl bg-sage-mint border border-teal-kemakom/35">
                <p className="text-[10px] uppercase tracking-widest text-teal-dark font-bold mb-1">
                  Rata-rata Nilai
                </p>
                <p className={`font-display text-5xl font-bold leading-none ${badgeStyle(avg).text}`}>
                  {avg}
                </p>
                <p className="text-xs text-ink-muted mt-1">/ 100</p>
              </div>
            </div>

            {/* Rincian 5 Indikator */}
            <div className="kemakom-card rounded-3xl p-6 space-y-5">
              <h3 className="font-display text-sm font-bold text-forest-deep flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-olive" /> Rincian Nilai Berpikir Kritis
              </h3>
              {CRIT_LABELS.map(([title, sub], i) => {
                const v = current.scores[i];
                const st = badgeStyle(v);
                return (
                  <div key={title}>
                    <div className="flex items-end justify-between mb-1.5">
                      <div>
                        <p className="text-sm font-bold text-forest-deep">{title}</p>
                        <p className="text-[11px] text-ink-muted">{sub}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-bold text-forest-deep">{v}</span>
                        <span className="text-xs text-ink-muted"> / 100</span>
                        <p className={`text-[10px] font-bold uppercase ${st.text}`}>{st.label}</p>
                      </div>
                    </div>
                    <div className="h-2.5 rounded-full bg-cream overflow-hidden">
                      <div className={`h-full rounded-full ${st.bar}`} style={{ width: `${v}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Catatan Kelompok */}
            <div className="kemakom-card rounded-3xl p-6 space-y-3">
              <h3 className="font-display text-sm font-bold text-forest-deep flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-olive" /> Catatan Guru
              </h3>
              <p className="text-sm text-ink leading-relaxed">{current.note}</p>
              {current.tip && (
                <div className="p-3.5 rounded-xl bg-sage-lime/70 border border-lime-kemakom/40 text-xs text-forest-deep">
                  <strong>Saran:</strong> {current.tip}
                </div>
              )}
            </div>

            {/* Umpan Balik Individu */}
            <div className="kemakom-card rounded-3xl p-6 border-l-4 border-l-forest">
              <h3 className="font-display text-sm font-bold text-forest-deep flex items-center gap-2 mb-3">
                <User className="w-4 h-4 text-teal-dark" /> Umpan Balik untuk Kamu
              </h3>
              {current.personal ? (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    AW
                  </div>
                  <div>
                    <p className="text-xs font-bold text-forest-deep">Pak Aris Wibowo</p>
                    <p className="text-sm text-ink leading-relaxed mt-0.5">{current.personal}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-ink-muted">Belum ada umpan balik individu untuk tugas ini.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
