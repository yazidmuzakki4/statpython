'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, Save, Search, Send } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';

export default function TeacherRecapPage() {
  const {
    state,
    setActiveTeacherClassId,
    updateStudentFeedback,
    publishAllEvaluations,
    exportAnonymousResearchCsv,
  } = useStatPython();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'graded' | 'pending'>('all');
  const [statusMsg, setStatusMsg] = useState('Semua perubahan tersinkron');
  const [showModal, setShowModal] = useState(false);

  const activeClass =
    state.classes.find((c) => c.id === state.activeTeacherClassId) ?? state.classes[0];
  const activeTheme = state.themes.find((t) => t.classId === activeClass?.id);
  const classGroups = state.groups.filter((g) => g.classId === activeClass?.id);

  const visibleGroups = classGroups.filter((g) => {
    const ev = state.evaluations.find((e) => e.groupId === g.id);
    const graded = Boolean(ev);
    if (filter === 'graded' && !graded) return false;
    if (filter === 'pending' && graded) return false;
    if (!search.trim()) return true;
    const memberNames = g.members
      .map((m) => state.profiles.find((p) => p.id === m.studentId)?.fullName ?? '')
      .join(' ');
    return `${g.groupName} ${memberNames}`.toLowerCase().includes(search.toLowerCase());
  });

  const gradedCount = classGroups.filter((g) =>
    state.evaluations.some((e) => e.groupId === g.id)
  ).length;

  const classAvg = (() => {
    const list = state.evaluations.filter((e) =>
      classGroups.some((g) => g.id === e.groupId)
    );
    if (list.length === 0) return '-';
    const total = list.reduce(
      (acc, e) => acc + e.scores.reduce((a, b) => a + b, 0) / e.scores.length,
      0
    );
    return Math.round(total / list.length);
  })();

  const totalMembers = classGroups.reduce((acc, g) => acc + g.members.length, 0);
  const filledFeedbackCount = state.studentFeedbacks.filter(
    (f) => classGroups.some((g) => g.id === f.groupId) && f.feedbackText.trim()
  ).length;

  const handleDownloadCsv = () => {
    const csv = exportAnonymousResearchCsv(activeClass?.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap_nilai_anonim_${activeClass?.classCode ?? 'PR70'}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell mode="teacher">
      <header className="h-16 bg-white/90 border-b border-lime-kemakom/25 px-6 flex items-center justify-between flex-shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-lg font-bold text-forest-deep">Rekap Nilai</h1>
            <select
              value={activeClass?.id ?? ''}
              onChange={(e) => setActiveTeacherClassId(e.target.value)}
              className="px-2.5 py-0.5 bg-sage text-forest-heading text-[11px] font-bold rounded-full border border-lime-kemakom/40"
            >
              {state.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.classCode})
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] text-ink-muted">
            {activeTheme?.title ?? activeClass?.subject} • Tenggat: {activeTheme?.dueDate ?? '–'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari murid atau kelompok..."
              className="bg-cream border border-lime-kemakom/40 rounded-xl pl-8 pr-3 py-1.5 text-xs w-56"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'all' | 'graded' | 'pending')}
            className="bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-1.5 text-xs font-semibold"
          >
            <option value="all">Semua status</option>
            <option value="graded">Sudah dinilai</option>
            <option value="pending">Belum dinilai</option>
          </select>
          <button
            onClick={handleDownloadCsv}
            className="px-3 py-1.5 rounded-xl bg-sage text-forest-heading text-xs font-bold inline-flex items-center gap-1.5 hover:bg-lime-kemakom/30"
          >
            <Download className="w-3.5 h-3.5" /> CSV Anonim
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col overflow-hidden p-6 gap-4">
        {/* 3 Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-shrink-0">
          <div className="kemakom-card rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-ink-muted font-bold">
              Sudah Dinilai
            </p>
            <p className="font-display text-2xl font-bold text-forest-deep mt-1">
              {gradedCount} / {classGroups.length}
            </p>
          </div>
          <div className="kemakom-card rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-ink-muted font-bold">
              Rata-rata Kelas
            </p>
            <p className="font-display text-2xl font-bold text-teal-dark mt-1">{classAvg}</p>
          </div>
          <div className="kemakom-card rounded-2xl p-4">
            <p className="text-[10px] uppercase tracking-widest text-ink-muted font-bold">
              Umpan Balik Individu
            </p>
            <p className="font-display text-2xl font-bold text-forest-deep mt-1">
              {filledFeedbackCount} / {totalMembers}
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="kemakom-card rounded-2xl flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-xs text-left">
            <thead className="bg-forest text-white sticky top-0 z-10">
              <tr className="text-[10px] uppercase tracking-wider">
                <th className="px-3 py-3">Kelompok</th>
                <th className="px-3 py-3">Murid &amp; Peran</th>
                <th className="px-3 py-3 text-center">Interpretasi</th>
                <th className="px-3 py-3 text-center">Analisis</th>
                <th className="px-3 py-3 text-center">Evaluasi</th>
                <th className="px-3 py-3 text-center">Inferensi</th>
                <th className="px-3 py-3 text-center">Penjelasan &amp; Refleksi</th>
                <th className="px-3 py-3 text-center">Rata-rata</th>
                <th className="px-3 py-3">Umpan Balik Individu</th>
              </tr>
            </thead>
            <tbody>
              {visibleGroups.map((g) => {
                const ev = state.evaluations.find((e) => e.groupId === g.id);
                const avg = ev
                  ? Math.round(ev.scores.reduce((a, b) => a + b, 0) / ev.scores.length)
                  : null;
                return (
                  <React.Fragment key={g.id}>
                    {g.members.map((m, idx) => {
                      const prof = state.profiles.find((p) => p.id === m.studentId);
                      const fb =
                        state.studentFeedbacks.find(
                          (f) => f.groupId === g.id && f.studentId === m.studentId
                        )?.feedbackText ?? '';
                      const isLast = idx === g.members.length - 1;
                      return (
                        <tr
                          key={m.studentId}
                          className={`hover:bg-cream-soft ${
                            isLast ? 'border-b-2 border-lime-kemakom/40' : 'border-b border-sage/60'
                          }`}
                        >
                          {idx === 0 && (
                            <td rowSpan={g.members.length} className="px-3 py-3 align-top whitespace-nowrap">
                              <Link
                                href="/guru/penilaian"
                                className="font-bold text-forest-deep hover:text-teal-dark"
                              >
                                {g.groupName}
                              </Link>
                              <div className="mt-1">
                                <span
                                  className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                                    ev
                                      ? 'bg-sage-mint text-teal-dark'
                                      : 'bg-ambercta/15 text-ambercta'
                                  }`}
                                >
                                  {ev ? 'Dinilai' : 'Belum dinilai'}
                                </span>
                              </div>
                            </td>
                          )}
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <span className="font-semibold text-forest-deep">{prof?.fullName}</span>{' '}
                            <span className="text-[10px] font-mono text-olive">({m.currentRole})</span>
                          </td>
                          {idx === 0 && (
                            <>
                              {[0, 1, 2, 3, 4].map((k) => (
                                <td
                                  key={k}
                                  rowSpan={g.members.length}
                                  className="px-3 py-2.5 text-center align-middle font-semibold text-forest-deep"
                                >
                                  {ev ? ev.scores[k] : '–'}
                                </td>
                              ))}
                              <td
                                rowSpan={g.members.length}
                                className={`px-3 py-2.5 text-center align-middle font-bold text-base ${
                                  avg !== null && avg >= 85
                                    ? 'text-teal-dark'
                                    : avg !== null
                                    ? 'text-olive'
                                    : 'text-ink-muted'
                                }`}
                              >
                                {avg !== null ? avg : '–'}
                              </td>
                            </>
                          )}
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={fb}
                              onChange={(e) => {
                                updateStudentFeedback(g.id, m.studentId, e.target.value);
                                setStatusMsg('Ada perubahan tersimpan otomatis');
                              }}
                              placeholder={`Tulis umpan balik untuk ${prof?.fullName.split(' ')[0]}...`}
                              className="w-full min-w-[210px] bg-cream border border-lime-kemakom/40 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-forest"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Action Bar */}
        <div className="flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-teal-dark font-medium inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {statusMsg}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setStatusMsg('Semua perubahan rekap & umpan balik tersimpan.')}
              className="px-4 py-2.5 rounded-xl border border-olive/40 bg-white text-forest-heading text-xs font-bold hover:bg-sage inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Simpan
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-2.5 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Kirim Semua Nilai &amp; Umpan Balik
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-forest-deep/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-forest-deep">Kirim ke murid?</h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              Nilai {gradedCount} kelompok dan {filledFeedbackCount} umpan balik individu akan diterbitkan ke halaman Skor &amp; Laporan siswa.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl border border-sage text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  publishAllEvaluations();
                  setShowModal(false);
                  setStatusMsg('Seluruh nilai & umpan balik berhasil diterbitkan ke siswa.');
                }}
                className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs"
              >
                Kirim Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
