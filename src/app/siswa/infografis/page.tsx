'use client';

import { useState } from 'react';
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BarChart2,
  CheckCircle2,
  GripVertical,
  Heading,
  Lock,
  Maximize2,
  Minimize2,
  Save,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Type,
} from 'lucide-react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';
import { InfographicCell, InfographicCellType, VisibilityLevel } from '@/types/statpython';

export default function InfographicBuilderPage() {
  const { state, saveInfographicCells, publishInfographic } = useStatPython();
  const group = state.groups.find((g) =>
    g.members.some((m) => m.studentId === state.activeStudentId)
  );
  const groupId = group?.id ?? '';
  const report = state.infographics.find((r) => r.groupId === groupId);
  const groupCharts = state.generatedCharts.filter((c) => c.groupId === groupId);

  const [cells, setCells] = useState<InfographicCell[]>(
    report?.cells ?? [
      {
        id: 'c-init-1',
        type: 'heading',
        content: 'Analisis Penurunan Luas Hutan Indonesia',
        authorId: state.activeStudentId,
      },
    ]
  );
  const [visibility, setVisibility] = useState<VisibilityLevel>(report?.visibility ?? 'class_only');
  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);

  const addTextCell = (type: InfographicCellType, defaultText: string) => {
    const next: InfographicCell[] = [
      ...cells,
      {
        id: `cell-${Date.now()}`,
        type,
        content: defaultText,
        authorId: state.activeStudentId,
      },
    ];
    setCells(next);
    saveInfographicCells(groupId, next, visibility);
  };

  const addChartCell = (chartId: string, chartTitle: string) => {
    const next: InfographicCell[] = [
      ...cells,
      {
        id: `cell-${Date.now()}`,
        type: 'chart',
        content: chartTitle,
        chartId,
        authorId: state.activeStudentId,
      },
    ];
    setCells(next);
    saveInfographicCells(groupId, next, visibility);
  };

  const updateCellContent = (id: string, content: string) => {
    const next = cells.map((c) => (c.id === id ? { ...c, content } : c));
    setCells(next);
  };

  const moveCell = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= cells.length) return;
    const next = [...cells];
    const [removed] = next.splice(idx, 1);
    next.splice(targetIdx, 0, removed);
    setCells(next);
    saveInfographicCells(groupId, next, visibility);
  };

  const removeCell = (id: string) => {
    const next = cells.filter((c) => c.id !== id);
    setCells(next);
    saveInfographicCells(groupId, next, visibility);
  };

  const handleSave = () => {
    saveInfographicCells(groupId, cells, visibility);
    setStatusMessage({ ok: true, text: 'Draf infografis berhasil disimpan.' });
  };

  const handlePublish = () => {
    saveInfographicCells(groupId, cells, visibility);
    const res = publishInfographic(groupId, visibility);
    setStatusMessage({ ok: res.ok, text: res.message });
  };

  if (!group) {
    return (
      <AppShell mode="student" collapsed>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="kemakom-card rounded-3xl p-8 max-w-md text-center space-y-4">
            <Lock className="w-10 h-10 text-ambercta mx-auto" />
            <h2 className="font-display text-lg font-bold text-forest-deep">
              Halaman Presentasi Belum Tersedia
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Kamu belum resmi masuk ke kelompok. Selesaikan dulu Langkah 2 (Pilih Kelompok) dan tunggu persetujuan guru.
            </p>
            <Link
              href="/siswa/tugas?tab=fase2"
              className="inline-block px-5 py-2.5 rounded-xl kemakom-cta-btn text-xs"
            >
              Ke Langkah 2: Pilih Kelompok
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell mode="student" collapsed>
      {/* Top Toolbar */}
      <header className="h-16 bg-white/90 border-b border-lime-kemakom/30 px-6 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-3 py-1 bg-sage text-forest-heading text-[10px] font-bold rounded-full uppercase">
            Presentasi
          </span>
          <h1 className="font-display text-base lg:text-lg font-bold text-forest-deep truncate">
            {group?.finalTopicTitle ?? 'Pembuat Infografis Kelompok'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setPresentationMode((v) => !v)}
            className="px-3.5 py-2 rounded-xl border border-olive/40 bg-sage-mint text-forest-heading text-xs font-bold inline-flex items-center gap-1.5"
          >
            {presentationMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {presentationMode ? 'Tutup Presentasi' : 'Mode Presentasi'}
          </button>
          <button
            onClick={handleSave}
            className="px-3.5 py-2 rounded-xl border border-lime-kemakom/40 bg-white text-ink text-xs font-semibold hover:bg-cream inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-olive" /> Simpan
          </button>
          <button
            onClick={handlePublish}
            className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Kirim &amp; Publikasikan
          </button>
        </div>
      </header>

      {statusMessage && (
        <div
          className={`px-6 py-2.5 text-xs font-bold flex items-center justify-between border-b ${
            statusMessage.ok
              ? 'bg-sage-mint border-teal-kemakom/30 text-teal-dark'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {statusMessage.ok ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            {statusMessage.text}
          </span>
          <button onClick={() => setStatusMessage(null)}>✕</button>
        </div>
      )}

      {/* Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Asset & Privacy Panel */}
        {!presentationMode && (
          <aside className="w-[270px] bg-white border-r border-lime-kemakom/25 flex flex-col overflow-y-auto custom-scrollbar flex-shrink-0">
            {/* Grafik Saya */}
            <div className="p-4 border-b border-sage space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-bold text-olive uppercase tracking-widest">
                  Grafik dari Ruang Kode
                </h3>
                <span className="text-[11px] font-bold text-teal-dark">{groupCharts.length}</span>
              </div>

              {groupCharts.length === 0 ? (
                <p className="text-[11px] text-ink-muted bg-cream p-2.5 rounded-xl">
                  Ekspor grafik dari <strong>Ruang Kerja Kode</strong> untuk menyematkan gambar asli ke notebook ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {groupCharts.map((ch) => (
                    <button
                      key={ch.id}
                      onClick={() => addChartCell(ch.id, ch.title)}
                      className="w-full text-left p-2 rounded-xl bg-cream-soft border border-sage hover:border-lime-kemakom transition-all flex items-center gap-2.5"
                    >
                      <img
                        src={ch.imageBase64}
                        alt={ch.title}
                        className="w-12 h-9 object-cover rounded border border-sage bg-white flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-forest-deep truncate">{ch.title}</p>
                        <p className="text-[9px] text-olive uppercase">+ Tambah ({ch.chartType})</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Blok Teks */}
            <div className="p-4 border-b border-sage space-y-2">
              <h3 className="text-[10px] font-bold text-olive uppercase tracking-widest mb-2">
                Blok Teks &amp; Narasi
              </h3>
              {[
                { type: 'heading' as const, label: 'Blok Judul', icon: Heading, def: 'Judul Bagian Baru' },
                { type: 'text' as const, label: 'Teks Biasa', icon: Type, def: 'Subjudul atau keterangan singkat' },
                { type: 'paragraph' as const, label: 'Paragraf Analisis', icon: AlignLeft, def: 'Tuliskan analisis data berdasarkan tabel dan grafik...' },
                { type: 'conclusion' as const, label: 'Blok Kesimpulan', icon: CheckCircle2, def: 'Kesimpulan Kelompok: ...' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <button
                    key={b.type}
                    onClick={() => addTextCell(b.type, b.def)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-cream-soft border border-sage hover:border-forest text-xs font-medium text-forest-deep transition-all"
                  >
                    <Icon className="w-4 h-4 text-olive" />
                    <span>+ {b.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Kontrol Privasi Publikasi */}
            <div className="p-4 space-y-2.5">
              <h3 className="text-[10px] font-bold text-olive uppercase tracking-widest flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-teal-dark" /> Siapa yang Boleh Melihat Laporan Ini?
              </h3>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as VisibilityLevel)}
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs font-semibold text-forest-deep"
              >
                <option value="private_group">Hanya Kelompok Kami</option>
                <option value="class_only">Teman Sekelas &amp; Guru</option>
                <option value="anonymized_public">Umum (Data Pribadi Disembunyikan)</option>
              </select>
              <p className="text-[10px] text-ink-muted leading-relaxed">
                <strong>Pemeriksaan Privasi:</strong> Jika masih ada kolom data pribadi (seperti nama atau nomor HP) yang tampil penuh, sistem akan memintamu menyamarkannya dulu di Tabel Data sebelum dibagikan ke kelas.
              </p>
            </div>
          </aside>
        )}

        {/* Notebook Canvas (Krem-Sage KEMAKOM) */}
        <div className="flex-1 overflow-auto bg-sage/55 p-6 lg:p-8 flex justify-center custom-scrollbar">
          <div className="w-full max-w-3xl space-y-3">
            {cells.map((cell, idx) => {
              const author = state.profiles.find((p) => p.id === cell.authorId);
              const linkedChart = cell.chartId
                ? state.generatedCharts.find((c) => c.id === cell.chartId)
                : undefined;

              return (
                <div
                  key={cell.id}
                  className="bg-white border border-lime-kemakom/35 rounded-2xl shadow-kemakom overflow-hidden flex items-stretch"
                >
                  {!presentationMode && (
                    <div className="w-9 bg-cream-soft border-r border-sage flex flex-col items-center justify-center gap-1 py-2 flex-shrink-0">
                      <button
                        onClick={() => moveCell(idx, -1)}
                        disabled={idx === 0}
                        title="Naikkan blok"
                        className="p-0.5 text-ink-muted hover:text-forest-deep disabled:opacity-25"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <GripVertical className="w-3.5 h-3.5 text-olive/50" />
                      <button
                        onClick={() => moveCell(idx, 1)}
                        disabled={idx === cells.length - 1}
                        title="Turunkan blok"
                        className="p-0.5 text-ink-muted hover:text-forest-deep disabled:opacity-25"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex-1 p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-sage text-forest-heading text-[9px] font-bold uppercase">
                        {cell.type} • {author?.fullName ?? 'Anggota'}
                      </span>
                      {!presentationMode && (
                        <button
                          onClick={() => removeCell(cell.id)}
                          title="Hapus blok"
                          className="text-ink-muted/50 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {cell.type === 'chart' && linkedChart ? (
                      <div className="space-y-2">
                        <p className="font-display font-bold text-sm text-forest-deep">
                          {linkedChart.title}
                        </p>
                        <img
                          src={linkedChart.imageBase64}
                          alt={linkedChart.title}
                          className="w-full rounded-xl border border-sage"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] bg-cream p-3 rounded-xl">
                          <div>
                            <strong className="text-teal-dark">Kelebihan:</strong> {linkedChart.prosJustification}
                          </div>
                          <div>
                            <strong className="text-ambercta">Kekurangan:</strong> {linkedChart.consJustification}
                          </div>
                        </div>
                      </div>
                    ) : cell.type === 'chart' ? (
                      <div className="p-4 rounded-xl bg-cream border border-sage flex items-center gap-3 text-xs text-ink-muted">
                        <BarChart2 className="w-5 h-5 text-olive" />
                        <span>{cell.content}</span>
                      </div>
                    ) : presentationMode ? (
                      <div
                        className={
                          cell.type === 'heading'
                            ? 'font-display text-2xl font-bold text-forest-deep'
                            : cell.type === 'conclusion'
                            ? 'p-4 rounded-xl bg-sage-mint text-forest-deep text-sm font-medium leading-relaxed'
                            : 'text-sm text-ink leading-relaxed'
                        }
                      >
                        {cell.content}
                      </div>
                    ) : (
                      <textarea
                        rows={cell.type === 'heading' ? 1 : 3}
                        value={cell.content}
                        onChange={(e) => updateCellContent(cell.id, e.target.value)}
                        className={`w-full bg-transparent outline-none resize-none ${
                          cell.type === 'heading'
                            ? 'font-display text-2xl font-bold text-forest-deep'
                            : cell.type === 'conclusion'
                            ? 'text-sm font-medium text-forest-heading bg-sage-mint/40 p-3 rounded-xl'
                            : 'text-sm text-ink leading-relaxed'
                        }`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
