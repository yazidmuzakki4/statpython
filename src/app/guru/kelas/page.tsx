'use client';

import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crown,
  Download,
  HelpCircle,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Unlock,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';
import { GroupRole } from '@/types/statpython';

const ROLE_LABELS_ID: Record<GroupRole, string> = {
  leader: 'Ketua',
  note_taker: 'Pencatat Data',
  summarizer: 'Peringkas',
  speaker: 'Pembicara',
};

const PHASE_LABELS: { num: number; short: string }[] = [
  { num: 1, short: 'Kurasi Topik' },
  { num: 2, short: 'Persetujuan Anggota' },
  { num: 3, short: 'Rencana & Roles' },
  { num: 4, short: 'Olah Data & Kode' },
  { num: 5, short: 'Presentasi' },
  { num: 6, short: 'Evaluasi' },
];

export default function TeacherClassManagementPage() {
  const {
    state,
    setActiveTeacherClassId,
    updateThemePhase,
    curateTopicProposal,
    decideJoinRequest,
    assignStudentToGroupByTeacher,
    removeMemberFromGroup,
    reviewInvestigationPlan,
    exportAnonymousResearchCsv,
  } = useStatPython();

  const selectedClass =
    state.classes.find((c) => c.id === state.activeTeacherClassId) ?? state.classes[0];
  const selectedTheme = state.themes.find((t) => t.classId === selectedClass?.id);

  const [activeTab, setActiveTab] = useState<'fase1' | 'fase2' | 'fase3'>(() => {
    const ph = selectedTheme?.activePhase ?? 1;
    if (ph === 2) return 'fase2';
    if (ph >= 3) return 'fase3';
    return 'fase1';
  });

  const [showExportInfo, setShowExportInfo] = useState(false);
  const [proposalNotes, setProposalNotes] = useState<Record<string, string>>({});
  const [selectedStudentMap, setSelectedStudentMap] = useState<Record<string, string>>({});
  const [assignNotice, setAssignNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [planChecks, setPlanChecks] = useState<
    Record<string, { planReviewed: boolean; rolesReviewed: boolean; feedback: string }>
  >({});

  // Data terisolasi khusus kelas terpilih
  const enrolledStudents = state.profiles.filter(
    (p) => p.role === 'student' && selectedClass?.enrolledStudentIds.includes(p.id)
  );
  const classProposals = selectedTheme
    ? state.topicProposals.filter((p) => p.themeId === selectedTheme.id)
    : [];
  const classGroups = selectedTheme
    ? state.groups.filter((g) => g.themeId === selectedTheme.id)
    : [];
  const classPendingRequests = selectedTheme
    ? state.joinRequests
        .filter((r) => r.themeId === selectedTheme.id && r.status === 'pending')
        .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt))
    : [];

  const assignedStudentIds = new Set(classGroups.flatMap((g) => g.members.map((m) => m.studentId)));
  const pendingStudentIds = new Set(classPendingRequests.map((r) => r.studentId));

  // Murid di kelas ini yang belum tergabung ke kelompok mana pun dan belum mengajukan permintaan
  const unassignedStudents = enrolledStudents.filter(
    (s) => !assignedStudentIds.has(s.id) && !pendingStudentIds.has(s.id)
  );
  // Murid di kelas ini yang sedang menunggu persetujuan bergabung
  const waitingStudents = enrolledStudents.filter(
    (s) => !assignedStudentIds.has(s.id) && pendingStudentIds.has(s.id)
  );

  const pendingProposalsCount = classProposals.filter((p) => p.status === 'pending').length;
  const pendingJoinReqsCount = classPendingRequests.length;
  const pendingPlansCount = classGroups.filter((g) => {
    const pl = state.plans.find((p) => p.groupId === g.id);
    return !pl || pl.approvalStatus !== 'approved';
  }).length;

  const handleSelectClass = (classId: string) => {
    setActiveTeacherClassId(classId);
    setAssignNotice(null);
    const clsTheme = state.themes.find((t) => t.classId === classId);
    const ph = clsTheme?.activePhase ?? 1;
    setActiveTab(ph === 2 ? 'fase2' : ph >= 3 ? 'fase3' : 'fase1');
  };

  const handleDownloadAnonymousCsv = () => {
    const csv = exportAnonymousResearchCsv(selectedClass?.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statpython_log_anonim_${selectedClass?.classCode ?? 'PR70'}_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <AppShell mode="teacher">
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-lime-kemakom/25 px-6 lg:px-8 flex items-center justify-between flex-shrink-0 gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-xl lg:text-2xl font-bold text-forest-deep truncate">
            Kelola Kelas &amp; Kontrol Fase 1–6
          </h1>
          <p className="text-xs text-ink-muted truncate">
            Fase 1–6 terpisah per kelas: Fase 1 (Kurasi Topik) → Fase 2 (ACC Anggota) → Fase 3 (Rencana &amp; Roles).
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => setShowExportInfo((v) => !v)}
            title="Penjelasan Ekspor Log & Data Anonim (PR 70/2026)"
            className="p-2.5 rounded-xl bg-cream hover:bg-sage text-forest-heading border border-lime-kemakom/40"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownloadAnonymousCsv}
            title="Mengunduh log aktivitas & nilai rubrik dalam CSV anonim (nama/email diganti kode anonim sesuai PR UPI No. 70/2026)"
            className="px-4 py-2.5 rounded-xl kemakom-forest-btn text-xs inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Ekspor Log &amp; Data Anonim (PR 70/2026)
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar space-y-6">
        {showExportInfo && (
          <div className="p-4 rounded-2xl bg-sage-mint border border-teal-kemakom/40 text-xs text-forest-deep flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="font-bold text-teal-dark">
                Apa itu Ekspor Log &amp; Data Anonim (PR 70/2026)?
              </p>
              <p className="leading-relaxed text-ink">
                Fitur ini mengunduh file CSV berisi jumlah log aktivitas, peran kelompok, skor berpikir kritis, dan rata-rata peer review untuk kebutuhan analisis Bab IV skripsi tanpa menampilkan nama asli atau email murid (diganti menjadi <code className="font-mono font-bold">anonymous_code</code> seperti <code className="font-mono">STD-10A-001</code>) sesuai pelindungan data pribadi &amp; rekam proses riset pada Peraturan Rektor UPI No. 70 Tahun 2026.
              </p>
            </div>
            <button
              onClick={() => setShowExportInfo(false)}
              className="text-ink-muted hover:text-forest-deep font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Pemilih Kelas (Multi-Class Isolation) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-olive">
              Pilih Kelas yang Dikontrol ({state.classes.length} Kelas Aktif)
            </p>
            <span className="text-[11px] text-ink-muted">
              Setiap kelas memiliki alur Fase 1–6 dan daftar kelompok tersendiri.
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {state.classes.map((cls) => {
              const clsTheme = state.themes.find((t) => t.classId === cls.id);
              const isSelected = cls.id === selectedClass?.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => handleSelectClass(cls.id)}
                  className={`text-left p-4 rounded-2xl border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-forest text-white border-forest shadow-md'
                      : 'bg-white text-forest-deep border-lime-kemakom/35 hover:border-forest'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-bold text-base">{cls.name}</span>
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isSelected
                            ? 'bg-white/15 text-ambercta-yellow'
                            : 'bg-sage text-forest-heading'
                        }`}
                      >
                        {cls.classCode}
                      </span>
                    </div>
                    <p className={`text-[11px] truncate ${isSelected ? 'text-white/75' : 'text-ink-muted'}`}>
                      {cls.enrolledStudentIds.length} murid terdaftar
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex-shrink-0 ${
                      isSelected
                        ? 'bg-ambercta text-white'
                        : 'bg-sage-mint text-teal-dark'
                    }`}
                  >
                    Fase {clsTheme?.activePhase ?? 1}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Kontrol Fase 1-6 Khusus Kelas Terpilih */}
        {selectedClass && selectedTheme && (
          <section className="kemakom-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-sage text-forest-heading text-[10px] font-bold uppercase">
                    {selectedClass.name} ({selectedClass.classCode})
                  </span>
                  <span className="text-[11px] text-ink-muted">Tenggat: {selectedTheme.dueDate}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-forest-deep">{selectedTheme.title}</h2>
              </div>
              <button
                onClick={() =>
                  updateThemePhase(selectedTheme.id, selectedTheme.activePhase, !selectedTheme.phaseLocked)
                }
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 ${
                  selectedTheme.phaseLocked
                    ? 'bg-ambercta text-white'
                    : 'bg-sage-mint text-teal-dark border border-teal-kemakom/40'
                }`}
              >
                {selectedTheme.phaseLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                {selectedTheme.phaseLocked
                  ? `Terkunci di Fase ${selectedTheme.activePhase}`
                  : 'Mode Fleksibel (Semua Terbuka)'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {PHASE_LABELS.map((ph) => (
                <button
                  key={ph.num}
                  onClick={() => {
                    updateThemePhase(selectedTheme.id, ph.num);
                    if (ph.num === 1) setActiveTab('fase1');
                    if (ph.num === 2) setActiveTab('fase2');
                    if (ph.num === 3) setActiveTab('fase3');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-left ${
                    selectedTheme.activePhase === ph.num
                      ? 'bg-forest text-ambercta-yellow border-forest shadow-sm'
                      : 'bg-cream-soft text-ink border-sage hover:border-lime-kemakom'
                  }`}
                >
                  <span className="block text-[10px] opacity-75">Fase {ph.num}</span>
                  <span className="block truncate">{ph.short}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Tab Manajemen Fase 1, Fase 2, dan Fase 3 */}
        <div className="flex flex-wrap gap-2 border-b border-lime-kemakom/25 pb-3">
          <button
            onClick={() => setActiveTab('fase1')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all ${
              activeTab === 'fase1'
                ? 'bg-forest text-white shadow-sm'
                : 'bg-white text-ink-muted border border-sage hover:border-lime-kemakom'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Fase 1: Kurasi Topik
            {pendingProposalsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-ambercta text-white text-[10px]">
                {pendingProposalsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('fase2')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all ${
              activeTab === 'fase2'
                ? 'bg-forest text-white shadow-sm'
                : 'bg-white text-ink-muted border border-sage hover:border-lime-kemakom'
            }`}
          >
            <Users className="w-4 h-4" />
            Fase 2: Persetujuan Anggota
            {(pendingJoinReqsCount > 0 || unassignedStudents.length > 0) && (
              <span className="px-2 py-0.5 rounded-full bg-ambercta text-white text-[10px]">
                {pendingJoinReqsCount > 0 ? `${pendingJoinReqsCount} antre` : `${unassignedStudents.length} belum`}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('fase3')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all ${
              activeTab === 'fase3'
                ? 'bg-forest text-white shadow-sm'
                : 'bg-white text-ink-muted border border-sage hover:border-lime-kemakom'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Fase 3: Rencana &amp; Roles Kelompok
            {pendingPlansCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-ambercta text-white text-[10px]">
                {pendingPlansCount}
              </span>
            )}
          </button>
        </div>

        {/* TAB FASE 1: KURASI TOPIK & OTOMATIS BUAT KELOMPOK DENGAN PENGAJU SEBAGAI ANGGOTA PERTAMA */}
        {activeTab === 'fase1' && (
          <section className="space-y-4">
            <div className="p-4 rounded-2xl bg-sage-mint/70 border border-teal-kemakom/30 text-xs text-forest-deep">
              <strong>Aturan Fase 1 ({selectedClass?.name}):</strong> Jika usulan topik murid disetujui (<span className="font-bold text-teal-dark">✓</span>), sebuah kelompok (maksimal 4 orang) <strong>otomatis dibuat</strong> dengan pengaju topik sebagai anggota pertama (<span className="font-bold">Ketua</span>). Selanjutnya murid lain memilih kelompok di Fase 2.
            </div>

            {classProposals.length === 0 ? (
              <div className="kemakom-card rounded-2xl p-8 text-center text-xs text-ink-muted">
                Belum ada usulan topik dari murid di {selectedClass?.name}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {classProposals.map((p) => {
                  const author = state.profiles.find((u) => u.id === p.proposedBy);
                  const createdGroup = classGroups.find((g) => g.approvedProposalId === p.id);
                  const noteDraft = proposalNotes[p.id] ?? p.teacherNote ?? '';

                  return (
                    <div key={p.id} className="kemakom-card rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display font-bold text-sm text-forest-deep">{p.proposedTitle}</p>
                            <p className="text-[11px] text-ink-muted">
                              Pengaju: <strong className="text-forest-heading">{author?.fullName}</strong>
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase flex-shrink-0 ${
                              p.status === 'approved'
                                ? 'bg-sage-mint text-teal-dark'
                                : p.status === 'rejected'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-ambercta/15 text-ambercta'
                            }`}
                          >
                            {p.status === 'approved'
                              ? 'Disetujui'
                              : p.status === 'rejected'
                              ? 'Ditolak'
                              : 'Menunggu'}
                          </span>
                        </div>

                        <p className="text-xs text-ink italic bg-cream-soft p-2.5 rounded-xl border border-sage">
                          &ldquo;{p.initialQuestion}&rdquo;
                        </p>
                        {p.interestReason && (
                          <p className="text-[11px] text-ink-muted">Alasan: {p.interestReason}</p>
                        )}
                      </div>

                      <div className="space-y-2.5 pt-2 border-t border-sage">
                        {createdGroup ? (
                          <div className="p-2.5 rounded-xl bg-sage-mint border border-teal-kemakom/30 text-[11px] font-semibold text-teal-dark flex items-center justify-between">
                            <span>
                              ✓ {createdGroup.groupName} otomatis terbentuk • {author?.fullName} (#1 Ketua)
                            </span>
                            <span>
                              {createdGroup.members.length}/{createdGroup.maxMembers}
                            </span>
                          </div>
                        ) : (
                          <>
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) =>
                                setProposalNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              placeholder="Catatan guru (opsional)..."
                              className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-forest"
                            />
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() =>
                                  curateTopicProposal(
                                    p.id,
                                    'approved',
                                    noteDraft.trim() ||
                                      'Topik disetujui! Kelompok otomatis dibuat dengan pengaju sebagai anggota pertama.'
                                  )
                                }
                                className="flex-1 py-2 px-3 rounded-xl bg-teal-kemakom hover:bg-teal-dark text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Setujui &amp; Buat Kelompok
                              </button>
                              <button
                                onClick={() =>
                                  curateTopicProposal(
                                    p.id,
                                    'rejected',
                                    noteDraft.trim() ||
                                      'Mohon perjelas fokus pertanyaan dengan data yang tersedia.'
                                  )
                                }
                                className="py-2 px-3 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold inline-flex items-center justify-center gap-1"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Tolak
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB FASE 2: ACC MURID BERGABUNG (✓ / ✕) & LIST MURID BELUM MEMILIH */}
        {activeTab === 'fase2' && (
          <section className="space-y-4">
            {assignNotice && (
              <div
                className={`p-3.5 rounded-2xl border text-xs font-bold ${
                  assignNotice.ok
                    ? 'bg-sage-mint border-teal-kemakom/40 text-teal-dark'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {assignNotice.text}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Daftar Kelompok & Antrean Murid yang Ingin Bergabung */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-forest-heading">
                    Kelompok &amp; Antrean Murid Ingin Bergabung ({selectedClass?.name})
                  </h3>
                  <span className="text-xs text-ink-muted">
                    Diurutkan dari murid yang memilih paling awal
                  </span>
                </div>

                {classGroups.length === 0 ? (
                  <div className="kemakom-card rounded-2xl p-8 text-center text-xs text-ink-muted">
                    Belum ada kelompok di {selectedClass?.name}. Setujui usulan topik di Fase 1 terlebih dahulu.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {classGroups.map((grp) => {
                      const isFull = grp.members.length >= grp.maxMembers;
                      const grpPendingReqs = classPendingRequests.filter(
                        (r) => r.groupId === grp.id
                      );

                      return (
                        <div key={grp.id} className="kemakom-card rounded-2xl p-5 space-y-3.5">
                          <div className="flex items-center justify-between">
                            <span className="px-2.5 py-0.5 rounded-full bg-forest text-ambercta-yellow text-[10px] font-bold">
                              {grp.groupName}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                isFull
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-sage-mint text-teal-dark'
                              }`}
                            >
                              {grp.members.length}/{grp.maxMembers} {isFull ? '(PENUH)' : 'murid'}
                            </span>
                          </div>

                          <p className="font-display font-bold text-sm text-forest-deep">
                            {grp.finalTopicTitle}
                          </p>

                          {/* Anggota Resmi */}
                          <div className="space-y-1.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-olive">
                              Anggota Resmi
                            </p>
                            {grp.members.map((m) => {
                              const prof = state.profiles.find((u) => u.id === m.studentId);
                              const isProposer = grp.createdByStudentId === m.studentId;
                              return (
                                <div
                                  key={m.studentId}
                                  className="flex items-center justify-between text-xs bg-cream px-2.5 py-1.5 rounded-xl"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="font-semibold text-forest-deep truncate">
                                      {prof?.fullName}
                                    </span>
                                    {isProposer && (
                                      <span className="px-1.5 py-0.5 rounded bg-sage-lime text-[9px] font-bold text-forest-heading flex-shrink-0">
                                        Pengaju Topik
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-shrink-0">
                                    <span className="text-[10px] font-bold text-olive">
                                      {ROLE_LABELS_ID[m.currentRole]}
                                    </span>
                                    {!isProposer && (
                                      <button
                                        onClick={() => removeMemberFromGroup(grp.id, m.studentId)}
                                        title="Keluarkan dari kelompok"
                                        className="text-ink-muted/60 hover:text-red-600 p-0.5"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Antrean Permintaan Bergabung */}
                          <div className="pt-2 border-t border-sage space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-ambercta">
                                Ingin Bergabung ({grpPendingReqs.length})
                              </p>
                              {isFull && grpPendingReqs.length > 0 && (
                                <span className="text-[10px] font-semibold text-red-600">
                                  Kuota penuh — tolak/arahkan ke kelompok lain
                                </span>
                              )}
                            </div>

                            {grpPendingReqs.length === 0 ? (
                              <p className="text-[11px] text-ink-muted italic">
                                Tidak ada antrean permintaan bergabung.
                              </p>
                            ) : (
                              <div className="space-y-1.5">
                                {grpPendingReqs.map((req, idx) => {
                                  const reqStudent = state.profiles.find((u) => u.id === req.studentId);
                                  return (
                                    <div
                                      key={req.id}
                                      className="flex items-center justify-between gap-2 p-2 rounded-xl bg-ambercta/10 border border-ambercta/30 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className="px-1.5 py-0.5 rounded bg-white text-ambercta text-[10px] font-bold">
                                            #{idx + 1}
                                          </span>
                                          <span className="font-bold text-forest-deep truncate">
                                            {reqStudent?.fullName}
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-ink-muted flex items-center gap-1 mt-0.5">
                                          <Clock className="w-3 h-3" /> Memilih pukul {formatTime(req.requestedAt)}
                                        </p>
                                      </div>

                                      <div className="flex items-center gap-1.5 flex-shrink-0">
                                        <button
                                          type="button"
                                          disabled={isFull}
                                          title={
                                            isFull
                                              ? 'Kelompok sudah penuh (4/4)'
                                              : `Terima ${reqStudent?.fullName} ke ${grp.groupName}`
                                          }
                                          aria-label={`Terima ${reqStudent?.fullName}`}
                                          onClick={() => {
                                            const res = decideJoinRequest(req.id, 'approved');
                                            setAssignNotice({ ok: res.ok, text: res.message });
                                          }}
                                          className="w-7 h-7 rounded-lg bg-teal-kemakom hover:bg-teal-dark disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-sm"
                                        >
                                          <Check className="w-4 h-4" />
                                        </button>
                                        <button
                                          type="button"
                                          title={`Tolak ${reqStudent?.fullName}`}
                                          aria-label={`Tolak ${reqStudent?.fullName}`}
                                          onClick={() => {
                                            const res = decideJoinRequest(req.id, 'rejected');
                                            setAssignNotice({ ok: res.ok, text: res.message });
                                          }}
                                          className="w-7 h-7 rounded-lg bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-sm"
                                        >
                                          <X className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sidebar Kanan: List Murid Belum Memilih Kelompok & Menunggu ACC */}
              <div className="lg:col-span-4 space-y-4">
                <div className="kemakom-card rounded-2xl p-5 space-y-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-sage-mint">
                      <p className="font-display text-lg font-bold text-teal-dark">
                        {assignedStudentIds.size}
                      </p>
                      <p className="text-[10px] font-semibold text-ink-muted">Masuk Grup</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-ambercta/15">
                      <p className="font-display text-lg font-bold text-ambercta">
                        {waitingStudents.length}
                      </p>
                      <p className="text-[10px] font-semibold text-ink-muted">Menunggu ACC</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-cream border border-sage">
                      <p className="font-display text-lg font-bold text-forest-deep">
                        {unassignedStudents.length}
                      </p>
                      <p className="text-[10px] font-semibold text-ink-muted">Belum Memilih</p>
                    </div>
                  </div>

                  {/* Murid Belum Memilih */}
                  <div className="space-y-2.5">
                    <h4 className="font-display font-bold text-sm text-forest-deep flex items-center gap-1.5">
                      <UserPlus className="w-4 h-4 text-olive" />
                      Belum Memilih Kelompok ({unassignedStudents.length})
                    </h4>
                    <p className="text-[11px] text-ink-muted">
                      Daftar murid di {selectedClass?.name} yang belum memilih kelompok mana pun. Guru dapat menempatkan langsung bila diperlukan.
                    </p>

                    {unassignedStudents.length === 0 ? (
                      <div className="p-3 rounded-xl bg-sage-mint text-teal-dark text-xs font-semibold flex items-center gap-2">
                        <UserCheck className="w-4 h-4" /> Semua murid sudah memilih atau masuk kelompok!
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {unassignedStudents.map((s) => {
                          const openGroups = classGroups.filter(
                            (g) => g.members.length < g.maxMembers
                          );
                          const targetGroupId =
                            selectedStudentMap[s.id] ?? openGroups[0]?.id ?? '';
                          return (
                            <div
                              key={s.id}
                              className="p-3 rounded-xl bg-cream-soft border border-sage space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-xs text-forest-deep">
                                  {s.fullName}
                                </span>
                                <span className="text-[10px] font-mono text-ink-muted">
                                  {s.anonymousCode}
                                </span>
                              </div>
                              {openGroups.length > 0 ? (
                                <div className="flex gap-1.5">
                                  <select
                                    value={targetGroupId}
                                    onChange={(e) =>
                                      setSelectedStudentMap((prev) => ({
                                        ...prev,
                                        [s.id]: e.target.value,
                                      }))
                                    }
                                    className="flex-1 bg-white border border-lime-kemakom/40 rounded-lg px-2 py-1 text-[11px]"
                                  >
                                    {openGroups.map((og) => (
                                      <option key={og.id} value={og.id}>
                                        {og.groupName} ({og.members.length}/4)
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = assignStudentToGroupByTeacher(targetGroupId, s.id);
                                      setAssignNotice({ ok: res.ok, text: res.message });
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-olive hover:bg-forest text-white text-[11px] font-bold"
                                  >
                                    Masukkan
                                  </button>
                                </div>
                              ) : (
                                <p className="text-[10px] text-ambercta font-semibold">
                                  Tidak ada slot kelompok terbuka di {selectedClass?.name}.
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Menunggu Persetujuan */}
                  {waitingStudents.length > 0 && (
                    <div className="pt-3 border-t border-sage space-y-2">
                      <h4 className="font-display font-bold text-xs text-ambercta uppercase tracking-wider">
                        Sedang Menunggu Persetujuan ({waitingStudents.length})
                      </h4>
                      {waitingStudents.map((s) => {
                        const req = classPendingRequests.find((r) => r.studentId === s.id);
                        const reqGrp = classGroups.find((g) => g.id === req?.groupId);
                        return (
                          <div
                            key={s.id}
                            className="flex items-center justify-between text-xs bg-ambercta/10 px-3 py-2 rounded-xl"
                          >
                            <span className="font-semibold text-forest-deep">{s.fullName}</span>
                            <span className="text-[10px] font-bold text-ambercta">
                              Ingin ke {reqGrp?.groupName ?? 'Kelompok'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB FASE 3: REVIEW RENCANA & ROTASI ROLES KELOMPOK */}
        {activeTab === 'fase3' && (
          <section className="space-y-4">
            <div className="p-4 rounded-2xl bg-sage-mint/70 border border-teal-kemakom/30 text-xs text-forest-deep">
              <strong>Validasi Fase 3 ({selectedClass?.name}):</strong> Setelah anggota kelompok dipastikan, guru memeriksa dua hal sebelum kelompok melanjutkan ke Fase 4: (1) kualitas <strong>Rencana Kerja &amp; Pertanyaan Utama</strong>, serta (2) pembagian dan <strong>Pergiliran Roles</strong> antaranggota.
            </div>

            {classGroups.length === 0 ? (
              <div className="kemakom-card rounded-2xl p-8 text-center text-xs text-ink-muted">
                Belum ada kelompok di {selectedClass?.name}.
              </div>
            ) : (
              <div className="space-y-5">
                {classGroups.map((grp) => {
                  const plan = state.plans.find((pl) => pl.groupId === grp.id);
                  const rotations = state.roleRotations.filter((r) => r.groupId === grp.id);
                  const maxSession = rotations.reduce(
                    (acc, r) => Math.max(acc, r.sessionNumber),
                    1
                  );
                  const hasRotated = maxSession >= 2;
                  const draftState = planChecks[grp.id] ?? {
                    planReviewed: plan?.planReviewed ?? plan?.approvalStatus === 'approved',
                    rolesReviewed: plan?.rolesReviewed ?? hasRotated,
                    feedback: plan?.teacherFeedback ?? '',
                  };

                  return (
                    <div key={grp.id} className="kemakom-card rounded-3xl p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sage">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded-full bg-forest text-ambercta-yellow text-[10px] font-bold">
                              {grp.groupName} ({grp.members.length}/4)
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                plan?.approvalStatus === 'approved'
                                  ? 'bg-sage-mint text-teal-dark'
                                  : plan?.approvalStatus === 'revision'
                                  ? 'bg-red-100 text-red-700'
                                  : plan?.approvalStatus === 'submitted'
                                  ? 'bg-ambercta/15 text-ambercta'
                                  : 'bg-cream text-ink-muted'
                              }`}
                            >
                              {plan?.approvalStatus === 'approved'
                                ? 'Disetujui Guru'
                                : plan?.approvalStatus === 'revision'
                                ? 'Perlu Revisi'
                                : plan?.approvalStatus === 'submitted'
                                ? 'Menunggu Review'
                                : 'Belum Dikirim'}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-base text-forest-deep">
                            {grp.finalTopicTitle}
                          </h3>
                        </div>

                        <div
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 ${
                            hasRotated
                              ? 'bg-sage-mint text-teal-dark border border-teal-kemakom/30'
                              : 'bg-ambercta/15 text-ambercta border border-ambercta/30'
                          }`}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {hasRotated
                            ? `Roles Sudah Bergilir (Sesi ${maxSession})`
                            : 'Baru Sesi 1 (Belum Ada Rotasi Roles)'}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        {/* Kolom Rencana Kelompok */}
                        <div className="lg:col-span-6 p-4 rounded-2xl bg-cream-soft border border-sage space-y-2.5 text-xs">
                          <h4 className="font-bold text-forest-heading uppercase tracking-wider text-[11px]">
                            1. Rencana Investigasi Kelompok
                          </h4>
                          {plan ? (
                            <>
                              <div>
                                <p className="font-semibold text-forest-deep mb-1">Pertanyaan Utama:</p>
                                <ul className="list-disc pl-4 space-y-1 text-ink">
                                  {plan.researchQuestions.map((q, i) => (
                                    <li key={i}>{q}</li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <p className="font-semibold text-forest-deep">Dugaan Awal:</p>
                                <p className="text-ink-muted">{plan.initialHypothesis || '–'}</p>
                              </div>
                              <div>
                                <p className="font-semibold text-forest-deep">Metode Pengolahan Data:</p>
                                <p className="text-ink-muted">{plan.dataMethod || '–'}</p>
                              </div>
                            </>
                          ) : (
                            <p className="text-ink-muted italic">
                              Kelompok ini belum mengisi atau mengirim rencana kerja.
                            </p>
                          )}
                        </div>

                        {/* Kolom Pembagian & Riwayat Roles */}
                        <div className="lg:col-span-6 p-4 rounded-2xl bg-cream-soft border border-sage space-y-2.5 text-xs">
                          <h4 className="font-bold text-forest-heading uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                            <Crown className="w-3.5 h-3.5 text-ambercta" /> 2. Pembagian &amp; Pergiliran Roles
                          </h4>
                          <div className="space-y-1.5">
                            {grp.members.map((m) => {
                              const prof = state.profiles.find((u) => u.id === m.studentId);
                              return (
                                <div
                                  key={m.studentId}
                                  className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-sage"
                                >
                                  <span className="font-semibold text-forest-deep">{prof?.fullName}</span>
                                  <span className="px-2 py-0.5 rounded-full bg-forest text-ambercta-yellow text-[10px] font-bold">
                                    {ROLE_LABELS_ID[m.currentRole]}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                          {rotations.length > 0 && (
                            <div className="pt-2 border-t border-sage max-h-24 overflow-y-auto custom-scrollbar space-y-1 text-[11px] text-ink-muted">
                              {rotations.map((r) => {
                                const prof = state.profiles.find((u) => u.id === r.studentId);
                                return (
                                  <div key={r.id} className="flex justify-between">
                                    <span>
                                      Sesi {r.sessionNumber}: <strong>{prof?.fullName}</strong>
                                    </span>
                                    <span className="font-semibold text-olive">
                                      {ROLE_LABELS_ID[r.roleName]}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Panel Persetujuan Guru Fase 3 */}
                      <div className="p-4 rounded-2xl bg-white border border-lime-kemakom/40 space-y-3">
                        <div className="flex flex-wrap gap-4 text-xs">
                          <label className="inline-flex items-center gap-2 font-semibold text-forest-deep cursor-pointer">
                            <input
                              type="checkbox"
                              checked={draftState.planReviewed}
                              onChange={(e) =>
                                setPlanChecks((prev) => ({
                                  ...prev,
                                  [grp.id]: { ...draftState, planReviewed: e.target.checked },
                                }))
                              }
                              className="rounded border-lime-kemakom text-teal-kemakom"
                            />
                            Rencana kelompok sudah bagus &amp; sesuai topik
                          </label>
                          <label className="inline-flex items-center gap-2 font-semibold text-forest-deep cursor-pointer">
                            <input
                              type="checkbox"
                              checked={draftState.rolesReviewed}
                              onChange={(e) =>
                                setPlanChecks((prev) => ({
                                  ...prev,
                                  [grp.id]: { ...draftState, rolesReviewed: e.target.checked },
                                }))
                              }
                              className="rounded border-lime-kemakom text-teal-kemakom"
                            />
                            Roles sudah terbagi adil &amp; bergilir
                          </label>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={draftState.feedback}
                            onChange={(e) =>
                              setPlanChecks((prev) => ({
                                ...prev,
                                [grp.id]: { ...draftState, feedback: e.target.value },
                              }))
                            }
                            placeholder="Tulis catatan guru terkait rencana atau pembagian roles..."
                            className="flex-1 bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              reviewInvestigationPlan(
                                grp.id,
                                'approved',
                                draftState.feedback.trim() ||
                                  'Rencana bagus dan pembagian roles sudah tepat. Silakan lanjut olah data di Fase 4!',
                                {
                                  planReviewed: draftState.planReviewed,
                                  rolesReviewed: draftState.rolesReviewed,
                                }
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-teal-kemakom hover:bg-teal-dark text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                          >
                            <ShieldCheck className="w-4 h-4" /> Setujui Fase 3
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              reviewInvestigationPlan(
                                grp.id,
                                'revision',
                                draftState.feedback.trim() ||
                                  'Mohon lengkapi pertanyaan utama dan pastikan roles sudah bergilir antaranggota.',
                                {
                                  planReviewed: draftState.planReviewed,
                                  rolesReviewed: draftState.rolesReviewed,
                                }
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-ambercta/15 hover:bg-ambercta/25 text-ambercta text-xs font-bold inline-flex items-center justify-center gap-1.5"
                          >
                            Minta Revisi
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>
    </AppShell>
  );
}
