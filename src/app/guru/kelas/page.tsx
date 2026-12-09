'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  ShieldCheck,
  Unlock,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';

export default function TeacherClassManagementPage() {
  const {
    state,
    updateThemePhase,
    curateTopicProposal,
    assignStudentToGroupByTeacher,
    reviewInvestigationPlan,
    exportAnonymousResearchCsv,
  } = useStatPython();

  const theme = state.themes[0];
  const [selectedStudentMap, setSelectedStudentMap] = useState<Record<string, string>>({});
  const [assignNotice, setAssignNotice] = useState('');

  const allStudents = state.profiles.filter((p) => p.role === 'student');

  const handleDownloadAnonymousCsv = () => {
    const csv = exportAnonymousResearchCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statpython_log_anonim_PR70_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell mode="teacher">
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-lime-kemakom/25 px-6 lg:px-8 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="font-display text-xl lg:text-2xl font-bold text-forest-deep">
            Kelola Kelas, Kurasi Topik, &amp; Kontrol Fase GI
          </h1>
          <p className="text-xs text-ink-muted">
            Kurasi usulan topik siswa → buat slot kelompok maks. 4 murid → setujui rencana → ekspor log anonim.
          </p>
        </div>
        <button
          onClick={handleDownloadAnonymousCsv}
          className="px-4 py-2.5 rounded-xl kemakom-forest-btn text-xs inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Ekspor Log &amp; Data Anonim (PR 70/2026)
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar space-y-7">
        {/* Kontrol Fase GI */}
        {theme && (
          <section className="kemakom-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-deep">{theme.title}</h2>
                <p className="text-xs text-ink-muted">
                  Kontrol akses fase Group Investigation untuk peserta didik di kelas.
                </p>
              </div>
              <button
                onClick={() => updateThemePhase(theme.id, theme.activePhase, !theme.phaseLocked)}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 ${
                  theme.phaseLocked
                    ? 'bg-ambercta text-white'
                    : 'bg-sage-mint text-teal-dark border border-teal-kemakom/40'
                }`}
              >
                {theme.phaseLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                {theme.phaseLocked ? 'Fase Terkunci hingga Aktif' : 'Mode Fleksibel (Semua Terbuka)'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  onClick={() => updateThemePhase(theme.id, num)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    theme.activePhase === num
                      ? 'bg-forest text-ambercta-yellow border-forest shadow-sm'
                      : 'bg-cream-soft text-ink border-sage hover:border-lime-kemakom'
                  }`}
                >
                  Fase {num}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Kurasi Topik Fase 1 & Slot Kelompok */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Usulan Topik */}
          <section className="lg:col-span-5 kemakom-card rounded-3xl p-6 space-y-4">
            <h3 className="font-display text-base font-bold text-forest-deep">
              Kurasi Usulan Topik Siswa ({state.topicProposals.length})
            </h3>
            <div className="space-y-3">
              {state.topicProposals.map((p) => {
                const author = state.profiles.find((u) => u.id === p.proposedBy);
                return (
                  <div key={p.id} className="p-4 rounded-2xl bg-cream-soft border border-sage space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-forest-deep">{p.proposedTitle}</p>
                        <p className="text-[11px] text-ink-muted">Pengusul: {author?.fullName}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          p.status === 'approved'
                            ? 'bg-sage-mint text-teal-dark'
                            : p.status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-ambercta/15 text-ambercta'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className="text-xs text-ink italic">&ldquo;{p.initialQuestion}&rdquo;</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        onClick={() =>
                          curateTopicProposal(p.id, 'approved', 'Topik disetujui & dibuka slot kelompok maks. 4.')
                        }
                        className="px-3 py-1.5 rounded-lg bg-teal-kemakom text-white text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Setujui &amp; Buat Slot (Max 4)
                      </button>
                      <button
                        onClick={() =>
                          curateTopicProposal(p.id, 'rejected', 'Mohon perjelas fokus pertanyaan dengan data.')
                        }
                        className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Tolak
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Slot Kelompok & Review Rencana */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-forest-heading flex items-center gap-2">
                <Users className="w-5 h-5 text-olive" /> Slot Kelompok Terbentuk (Kapasitas Maks. 4)
              </h3>
            </div>

            {assignNotice && (
              <div className="p-3 rounded-xl bg-sage-mint border border-teal-kemakom/40 text-xs font-bold text-teal-dark">
                {assignNotice}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.groups.map((grp) => {
                const plan = state.plans.find((pl) => pl.groupId === grp.id);
                const selectedStd = selectedStudentMap[grp.id] ?? allStudents[0]?.id ?? '';
                return (
                  <div key={grp.id} className="kemakom-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-forest text-ambercta-yellow text-[10px] font-bold">
                        {grp.groupName}
                      </span>
                      <span className="text-xs font-bold text-teal-dark">
                        {grp.members.length}/{grp.maxMembers} siswa
                      </span>
                    </div>
                    <p className="font-display font-bold text-sm text-forest-deep">
                      {grp.finalTopicTitle}
                    </p>
                    <div className="space-y-1">
                      {grp.members.map((m) => {
                        const prof = state.profiles.find((u) => u.id === m.studentId);
                        return (
                          <div key={m.studentId} className="flex justify-between text-xs bg-cream px-2.5 py-1 rounded-lg">
                            <span>{prof?.fullName}</span>
                            <span className="font-mono text-[10px] text-olive uppercase">{m.currentRole}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Penyesuaian Opsional Komposisi */}
                    {grp.members.length < grp.maxMembers && (
                      <div className="flex gap-1.5 pt-1">
                        <select
                          value={selectedStd}
                          onChange={(e) =>
                            setSelectedStudentMap((m) => ({ ...m, [grp.id]: e.target.value }))
                          }
                          className="flex-1 bg-cream border border-lime-kemakom/40 rounded-lg px-2 py-1 text-[11px]"
                        >
                          {allStudents.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.fullName}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => {
                            const res = assignStudentToGroupByTeacher(grp.id, selectedStd);
                            setAssignNotice(res.message);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-olive text-white text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <UserPlus className="w-3 h-3" /> Tambah
                        </button>
                      </div>
                    )}

                    {/* Review Rencana Fase 2 */}
                    {plan && (
                      <div className="pt-2 border-t border-sage flex items-center justify-between text-[11px]">
                        <span className="text-ink-muted">
                          Rencana: <strong>{plan.approvalStatus}</strong>
                        </span>
                        <button
                          onClick={() =>
                            reviewInvestigationPlan(
                              grp.id,
                              'approved',
                              'Rencana disetujui oleh guru. Lanjutkan ke Fase 3!'
                            )
                          }
                          className="text-teal-dark font-bold hover:underline inline-flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Setujui Rencana
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
