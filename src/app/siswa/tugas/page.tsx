'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Crown,
  Lock,
  MessageSquareHeart,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';
import { GroupRole } from '@/types/statpython';

const ROLE_LABELS: Record<GroupRole, { short: string; label: string; desc: string }> = {
  leader: {
    short: 'Ketua',
    label: 'Ketua Kelompok',
    desc: 'Mengatur jalannya diskusi, memastikan semua anggota kebagian tugas, dan memeriksa hasil akhir.',
  },
  note_taker: {
    short: 'Pencatat Data',
    label: 'Pencatat Data',
    desc: 'Mengecek tabel data, memperbaiki data yang keliru atau kosong, dan mencatat temuan penting.',
  },
  summarizer: {
    short: 'Peringkas',
    label: 'Peringkas',
    desc: 'Merangkum angka-angka penting dari data dan menyusun inti kesimpulan kelompok.',
  },
  speaker: {
    short: 'Pembicara',
    label: 'Pembicara',
    desc: 'Menyusun tampilan presentasi agar rapi, menjaga keamanan data pribadi, dan memaparkan hasil.',
  },
};

const PROPOSAL_STATUS_ID: Record<string, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  merged: 'Digabung',
  rejected: 'Perlu Revisi',
};

const PLAN_STATUS_ID: Record<string, string> = {
  draft: 'Draf',
  submitted: 'Menunggu Review Guru',
  approved: 'Disetujui Guru',
  revision: 'Perlu Diperbaiki',
};

function TugasGIContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'fase1' | 'fase2' | 'fase3' | 'fase6'>(
    initialTab === 'fase2' || initialTab === 'fase3' || initialTab === 'fase6' ? initialTab : 'fase1'
  );
  const [showGlossary, setShowGlossary] = useState(false);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'fase1' || t === 'fase2' || t === 'fase3' || t === 'fase6') {
      setActiveTab(t);
    }
  }, [searchParams]);

  const {
    state,
    submitTopicProposal,
    requestJoinGroup,
    cancelJoinRequest,
    saveInvestigationPlan,
    rotateGroupRoles,
    setMemberRole,
    submitPeerReview,
    saveSelfReflection,
  } = useStatPython();

  // Isolasi per kelas aktif murid
  const myClass = state.classes.find((c) => c.enrolledStudentIds.includes(state.activeStudentId));
  const theme = myClass ? state.themes.find((t) => t.classId === myClass.id) : undefined;
  const classProposals = theme ? state.topicProposals.filter((p) => p.themeId === theme.id) : [];
  const classGroups = theme ? state.groups.filter((g) => g.themeId === theme.id) : [];
  const myGroup = classGroups.find((g) => g.members.some((m) => m.studentId === state.activeStudentId));
  const myPlan = myGroup ? state.plans.find((p) => p.groupId === myGroup.id) : undefined;

  const myClassRequests = theme
    ? state.joinRequests.filter(
        (r) => r.themeId === theme.id && r.studentId === state.activeStudentId
      )
    : [];
  const myPendingReq = myClassRequests.find((r) => r.status === 'pending');

  // State Langkah 1: Ajukan Topik
  const [propTitle, setPropTitle] = useState('');
  const [propQuestion, setPropQuestion] = useState('');
  const [propReason, setPropReason] = useState('');
  const [propNotice, setPropNotice] = useState('');

  // State Langkah 2: Pilih Kelompok
  const [joinStatus, setJoinStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  // State Langkah 3: Rencana & Peran
  const [q1, setQ1] = useState(myPlan?.researchQuestions[0] ?? '');
  const [q2, setQ2] = useState(myPlan?.researchQuestions[1] ?? '');
  const [hypothesis, setHypothesis] = useState(myPlan?.initialHypothesis ?? '');
  const [method, setMethod] = useState(myPlan?.dataMethod ?? '');
  const [planNotice, setPlanNotice] = useState('');

  useEffect(() => {
    setJoinStatus(null);
    setPlanNotice('');
    setPropNotice('');
    setQ1(myPlan?.researchQuestions[0] ?? '');
    setQ2(myPlan?.researchQuestions[1] ?? '');
    setHypothesis(myPlan?.initialHypothesis ?? '');
    setMethod(myPlan?.dataMethod ?? '');
  }, [state.activeStudentId, myGroup?.id, myPlan]);

  // State Langkah 6: Penilaian Teman & Refleksi
  const teammates = myGroup?.members.filter((m) => m.studentId !== state.activeStudentId) ?? [];
  const [revieweeId, setRevieweeId] = useState(teammates[0]?.studentId ?? '');
  const [sRole, setSRole] = useState(5);
  const [sCoop, setSCoop] = useState(5);
  const [sAnal, setSAnal] = useState(4);
  const [sResp, setSResp] = useState(5);
  const [strengths, setStrengths] = useState('');
  const [improvement, setImprovement] = useState('');
  const [prNotice, setPrNotice] = useState('');

  useEffect(() => {
    setRevieweeId(teammates[0]?.studentId ?? '');
    setPrNotice('');
  }, [state.activeStudentId, myGroup?.id]);

  const myReflection = myGroup
    ? state.reflections.find((r) => r.groupId === myGroup.id && r.studentId === state.activeStudentId)
    : undefined;
  const [biasFound, setBiasFound] = useState(myReflection?.biasFound ?? '');
  const [nextImp, setNextImp] = useState(myReflection?.nextImprovement ?? '');
  const [reflNotice, setReflNotice] = useState('');

  useEffect(() => {
    setBiasFound(myReflection?.biasFound ?? '');
    setNextImp(myReflection?.nextImprovement ?? '');
    setReflNotice('');
  }, [myReflection, state.activeStudentId]);

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme || !propTitle.trim() || !propQuestion.trim()) return;
    submitTopicProposal(theme.id, propTitle.trim(), propQuestion.trim(), propReason.trim());
    setPropTitle('');
    setPropQuestion('');
    setPropReason('');
    setPropNotice(
      'Usulan topik berhasil dikirim ke guru! Jika disetujui, kelompok otomatis dibuat dan kamu menjadi anggota pertama.'
    );
  };

  const handleRequestJoin = (groupId: string) => {
    const res = requestJoinGroup(groupId);
    setJoinStatus({ ok: res.ok, msg: res.message });
  };

  const handleSavePlan = (submitForApproval: boolean) => {
    if (!myGroup) return;
    saveInvestigationPlan({
      groupId: myGroup.id,
      researchQuestions: [q1, q2].filter((x) => x.trim() !== ''),
      initialHypothesis: hypothesis,
      dataMethod: method,
      extraSources: myPlan?.extraSources ?? ['Buku Paket Informatika Kelas X Bab 10'],
      approvalStatus: submitForApproval ? 'submitted' : 'draft',
      teacherFeedback: myPlan?.teacherFeedback ?? '',
      planReviewed: false,
      rolesReviewed: false,
    });
    setPlanNotice(
      submitForApproval
        ? 'Rencana kerja dan pembagian peran sudah dikirim ke guru untuk diperiksa.'
        : 'Draf rencana berhasil disimpan.'
    );
  };

  const handlePeerReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myGroup || !revieweeId) return;
    const res = submitPeerReview({
      groupId: myGroup.id,
      reviewerId: state.activeStudentId,
      revieweeId,
      scoreRole: sRole,
      scoreCooperation: sCoop,
      scoreAnalysis: sAnal,
      scoreResponsibility: sResp,
      strengthsNote: strengths,
      improvementNote: improvement,
    });
    setPrNotice(res.message);
    if (res.ok) {
      setStrengths('');
      setImprovement('');
    }
  };

  const handleReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myGroup) return;
    saveSelfReflection(myGroup.id, biasFound, nextImp);
    setReflNotice('Catatan refleksi belajarmu berhasil disimpan.');
  };

  const myApprovedProposal = classProposals.find(
    (p) => p.proposedBy === state.activeStudentId && p.status === 'approved'
  );

  return (
    <AppShell mode="student">
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-lime-kemakom/25 px-6 lg:px-8 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="font-display text-xl lg:text-2xl font-bold text-forest-deep">
            Tugas Kelompok &amp; Panduan
          </h1>
          <p className="text-xs text-ink-muted">
            {myClass
              ? `${myClass.name} (${myClass.classCode}) • Ikuti langkah pengerjaan tugas dari guru secara berurutan.`
              : 'Gabung ke salah satu kelas terlebih dahulu untuk mulai mengerjakan tugas.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowGlossary(true)}
            className="px-4 py-2 rounded-xl border border-lime-kemakom/50 bg-sage-mint text-forest-heading text-xs font-bold inline-flex items-center gap-2 hover:bg-sage"
          >
            <BookOpen className="w-4 h-4" /> Panduan Istilah Data
          </button>
          <Link
            href="/siswa/workspace"
            className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-2"
          >
            Buka Ruang Kerja Kode <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar space-y-6">
        {!myClass || !theme ? (
          <div className="kemakom-card rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-display text-xl font-bold text-forest-deep">
              Kamu Belum Bergabung ke Kelas
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Setiap murid hanya dapat bergabung ke 1 kelas. Masukkan kode kelas dari gurumu di halaman Dasbor untuk melihat tugas, mengajukan topik, dan memilih kelompok.
            </p>
            <Link
              href="/siswa"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl kemakom-cta-btn text-xs"
            >
              Ke Dasbor untuk Gabung Kelas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Kartu Tema & Tantangan dari Guru */}
            <div className="kemakom-hero text-white rounded-3xl p-6 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="px-3 py-1 rounded-full bg-white/15 text-ambercta-yellow text-[10px] font-bold uppercase tracking-wider">
                  Arahan Tugas {myClass.name} • Tenggat {theme.dueDate}
                </span>
                <span className="text-xs text-sage-mint font-medium">
                  Kelompok Saya:{' '}
                  {myGroup
                    ? `${myGroup.groupName} (${myGroup.members.length}/4)`
                    : myPendingReq
                    ? 'Menunggu Persetujuan Guru'
                    : 'Belum memilih'}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold mb-2">{theme.title}</h2>
              <div className="bg-black/25 border border-ambercta/40 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-ambercta-yellow flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ambercta-yellow mb-1">
                    Tantangan dari Guru — Coba Buktikan!
                  </p>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                    {theme.starterClaim}
                  </p>
                </div>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="flex flex-wrap gap-2 border-b border-lime-kemakom/25 pb-3">
              {[
                { id: 'fase1', label: '1. Ajukan Topik', icon: Sparkles },
                { id: 'fase2', label: '2. Pilih Kelompok', icon: Users },
                { id: 'fase3', label: '3. Rencana & Peran', icon: ClipboardList },
                { id: 'fase6', label: '6. Penilaian Teman & Refleksi', icon: MessageSquareHeart },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all ${
                      active
                        ? 'bg-forest text-white shadow-sm'
                        : 'bg-white text-ink-muted border border-sage hover:border-lime-kemakom'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* LANGKAH 1: AJUKAN TOPIK */}
            {activeTab === 'fase1' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-4">
                  <form onSubmit={handleProposalSubmit} className="kemakom-card rounded-2xl p-5 space-y-4">
                    <h3 className="font-display font-bold text-base text-forest-deep flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-ambercta" /> Ajukan Usulan Topik Baru
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      Kalau topik usulanmu disetujui guru, kelompok langsung dibuat denganmu sebagai anggota pertamanya (maks. 4 orang per kelompok).
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-ink-muted mb-1">
                        Judul Topik
                      </label>
                      <input
                        type="text"
                        required
                        value={propTitle}
                        onChange={(e) => setPropTitle(e.target.value)}
                        placeholder="Contoh: Kualitas Data Kebakaran di Kalimantan"
                        className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink-muted mb-1">
                        Pertanyaan Utama yang Ingin Dijawab
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={propQuestion}
                        onChange={(e) => setPropQuestion(e.target.value)}
                        placeholder="Apa pertanyaan utama yang ingin kamu buktikan dari tabel data?"
                        className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-ink-muted mb-1">
                        Alasan Memilih Topik Ini
                      </label>
                      <input
                        type="text"
                        value={propReason}
                        onChange={(e) => setPropReason(e.target.value)}
                        placeholder="Opsional..."
                        className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                      />
                    </div>
                    {propNotice && (
                      <p className="text-xs font-semibold text-teal-dark bg-sage-mint p-2.5 rounded-xl">
                        {propNotice}
                      </p>
                    )}
                    <button type="submit" className="w-full py-2.5 rounded-xl kemakom-forest-btn text-xs">
                      Kirim Usulan Topik ke Guru
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  {myApprovedProposal && (
                    <div className="p-4 rounded-2xl bg-sage-mint border border-teal-kemakom/40 text-xs text-teal-dark flex items-center justify-between gap-3">
                      <span>
                        <strong>Topikmu disetujui guru!</strong> Kelompok sudah otomatis terbentuk dan kamu terdaftar sebagai anggota pertama. Lanjut ke Langkah 3 untuk mengisi rencana &amp; peran.
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('fase3')}
                        className="px-3 py-1.5 rounded-xl bg-teal-kemakom text-white font-bold flex-shrink-0"
                      >
                        Ke Rencana →
                      </button>
                    </div>
                  )}

                  <div className="kemakom-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display font-bold text-base text-forest-deep">
                        Daftar Usulan Topik di {myClass.name} ({classProposals.length})
                      </h4>
                      <button
                        type="button"
                        onClick={() => setActiveTab('fase2')}
                        className="text-xs font-bold text-ambercta hover:underline"
                      >
                        Pilih Kelompok yang Sudah Disetujui →
                      </button>
                    </div>

                    {classProposals.length === 0 ? (
                      <p className="text-xs text-ink-muted py-4 text-center">
                        Belum ada usulan topik di {myClass.name}. Jadilah yang pertama mengajukan!
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {classProposals.map((p) => {
                          const author = state.profiles.find((u) => u.id === p.proposedBy);
                          return (
                            <div
                              key={p.id}
                              className="p-3.5 rounded-xl bg-cream-soft border border-sage text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-forest-deep">{p.proposedTitle}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    p.status === 'approved'
                                      ? 'bg-sage-mint text-teal-dark'
                                      : p.status === 'rejected'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-ambercta/15 text-ambercta'
                                  }`}
                                >
                                  {PROPOSAL_STATUS_ID[p.status] ?? p.status}
                                </span>
                              </div>
                              <p className="text-ink italic">&ldquo;{p.initialQuestion}&rdquo;</p>
                              <p className="text-ink-muted">Pengusul: {author?.fullName ?? 'Teman Sekelas'}</p>
                              {p.teacherNote && (
                                <p className="text-[11px] text-olive italic">Catatan guru: {p.teacherNote}</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* LANGKAH 2: PILIH KELOMPOK & TUNGGU PERSETUJUAN GURU */}
            {activeTab === 'fase2' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-sage-mint/70 border border-teal-kemakom/30 text-xs text-forest-deep flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <strong>Cara Memilih Kelompok ({myClass.name}):</strong> Pilih salah satu topik kelompok yang sudah disetujui guru (maksimal 4 orang), lalu tekan <strong>Ajukan Bergabung</strong>. Guru akan menyetujui daftar anggota sebelum kelompok masuk ke tahap perencanaan.
                  </div>
                  {myGroup && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('fase3')}
                      className="px-3.5 py-2 rounded-xl kemakom-cta-btn text-xs flex-shrink-0"
                    >
                      Lanjut Isi Rencana &amp; Peran →
                    </button>
                  )}
                </div>

                {joinStatus && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold ${
                      joinStatus.ok
                        ? 'bg-sage-mint border-teal-kemakom/40 text-teal-dark'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {joinStatus.msg}
                  </div>
                )}

                {classGroups.length === 0 ? (
                  <div className="kemakom-card rounded-2xl p-8 text-center text-xs text-ink-muted">
                    Belum ada kelompok yang disetujui guru di {myClass.name}. Ajukan topik dulu di Langkah 1 atau tunggu guru menyetujui topik temanmu.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {classGroups.map((grp) => {
                      const isFull = grp.members.length >= grp.maxMembers;
                      const isMine = grp.members.some((m) => m.studentId === state.activeStudentId);
                      const grpPendingList = state.joinRequests
                        .filter((r) => r.groupId === grp.id && r.status === 'pending')
                        .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
                      const myReqHere = grpPendingList.findIndex(
                        (r) => r.studentId === state.activeStudentId
                      );
                      const myPendingHere = myReqHere >= 0 ? grpPendingList[myReqHere] : undefined;
                      const myRejectedHere = myClassRequests.find(
                        (r) => r.groupId === grp.id && r.status === 'rejected'
                      );

                      return (
                        <div
                          key={grp.id}
                          className={`kemakom-card rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
                            isMine
                              ? 'ring-2 ring-teal-kemakom'
                              : myPendingHere
                              ? 'ring-2 ring-ambercta/60'
                              : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-sage text-forest-heading text-[10px] font-bold uppercase">
                                {grp.groupName}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isFull ? 'bg-red-100 text-red-700' : 'bg-sage-mint text-teal-dark'
                                }`}
                              >
                                {grp.members.length}/{grp.maxMembers} {isFull ? '(PENUH)' : '(TERSEDIA)'}
                              </span>
                            </div>
                            <h4 className="font-display font-bold text-base text-forest-deep mb-3">
                              {grp.finalTopicTitle}
                            </h4>
                            <div className="space-y-1.5 mb-3">
                              {grp.members.map((m) => {
                                const prof = state.profiles.find((u) => u.id === m.studentId);
                                const isProposer = grp.createdByStudentId === m.studentId;
                                return (
                                  <div
                                    key={m.studentId}
                                    className="flex items-center justify-between text-xs bg-cream-soft px-2.5 py-1.5 rounded-lg"
                                  >
                                    <span className="font-medium text-ink truncate">
                                      {prof?.fullName}
                                      {isProposer ? ' • Pengaju Topik' : ''}
                                    </span>
                                    <span className="text-[10px] font-bold text-olive flex-shrink-0">
                                      {ROLE_LABELS[m.currentRole]?.short ?? m.currentRole}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            {grpPendingList.length > 0 && (
                              <p className="text-[11px] text-ambercta font-semibold flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> {grpPendingList.length} teman sedang menunggu persetujuan guru
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            {isMine ? (
                              <div className="py-2 rounded-xl bg-sage-mint text-teal-dark text-xs font-bold text-center flex items-center justify-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" /> Kelompok Kamu Saat Ini
                              </div>
                            ) : myGroup ? (
                              <div className="py-2 rounded-xl bg-cream text-ink-muted text-[11px] font-semibold text-center border border-sage">
                                Kamu sudah resmi di {myGroup.groupName}
                              </div>
                            ) : myPendingHere ? (
                              <div className="space-y-2">
                                <div className="p-2.5 rounded-xl bg-ambercta/15 text-ambercta text-xs font-bold text-center flex items-center justify-center gap-1.5">
                                  <Clock className="w-4 h-4" /> Menunggu Persetujuan Guru (Antrean #{myReqHere + 1})
                                </div>
                                <button
                                  type="button"
                                  onClick={() => cancelJoinRequest(myPendingHere.id)}
                                  className="w-full py-1.5 rounded-xl border border-sage text-[11px] font-bold text-ink-muted hover:bg-cream"
                                >
                                  Batalkan Permintaan
                                </button>
                              </div>
                            ) : myPendingReq ? (
                              <button
                                disabled
                                className="w-full py-2 rounded-xl bg-gray-100 text-gray-500 text-[11px] font-semibold cursor-not-allowed px-2"
                              >
                                Batalkan permintaan lain dulu untuk memilih ini
                              </button>
                            ) : isFull ? (
                              <button
                                disabled
                                className="w-full py-2 rounded-xl bg-gray-100 text-gray-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
                              >
                                <Lock className="w-3.5 h-3.5" /> Kuota Penuh (4/4)
                              </button>
                            ) : (
                              <>
                                {myRejectedHere && (
                                  <p className="text-[11px] text-red-600 flex items-start gap-1">
                                    <XCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                                    <span>
                                      Permintaan sebelumnya ditolak guru.{' '}
                                      {myRejectedHere.teacherNote ?? 'Silakan pilih kelompok lain.'}
                                    </span>
                                  </p>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRequestJoin(grp.id)}
                                  className="w-full py-2 rounded-xl kemakom-cta-btn text-xs"
                                >
                                  Ajukan Bergabung
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* LANGKAH 3: RENCANA KERJA & PEMBAGIAN PERAN */}
            {activeTab === 'fase3' && (
              <>
                {!myGroup ? (
                  <div className="kemakom-card rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-ambercta/15 text-ambercta flex items-center justify-center mx-auto">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-forest-deep">
                      Kamu Belum Resmi Masuk Kelompok
                    </h3>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {myPendingReq
                        ? 'Permintaan bergabungmu sedang menunggu persetujuan guru. Setelah guru menyetujui, halaman Rencana & Peran ini akan terbuka untuk kelompokmu.'
                        : 'Pilih kelompok topik terlebih dahulu di Langkah 2 dan tunggu persetujuan guru sebelum menyusun rencana dan membagi peran.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('fase2')}
                      className="px-5 py-2.5 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-2"
                    >
                      Ke Langkah 2: Pilih Kelompok <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 kemakom-card rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-display font-bold text-lg text-forest-deep">
                            Rencana Kerja {myGroup.groupName}
                          </h3>
                          <p className="text-[11px] text-ink-muted">{myGroup.finalTopicTitle}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                            myPlan?.approvalStatus === 'approved'
                              ? 'bg-sage-mint text-teal-dark'
                              : myPlan?.approvalStatus === 'revision'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-ambercta/15 text-ambercta'
                          }`}
                        >
                          Status: {PLAN_STATUS_ID[myPlan?.approvalStatus ?? 'draft'] ?? 'Draf'}
                        </span>
                      </div>

                      {myPlan?.teacherFeedback && (
                        <div className="p-3 rounded-xl bg-sage-lime/70 border border-lime-kemakom/40 text-xs text-forest-deep">
                          <strong>Catatan Guru:</strong> {myPlan.teacherFeedback}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-forest-heading mb-1">
                          Pertanyaan Utama 1
                        </label>
                        <input
                          type="text"
                          value={q1}
                          onChange={(e) => setQ1(e.target.value)}
                          placeholder="Tuliskan pertanyaan pertama yang ingin kelompokmu cari jawabannya..."
                          className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-forest-heading mb-1">
                          Pertanyaan Utama 2
                        </label>
                        <input
                          type="text"
                          value={q2}
                          onChange={(e) => setQ2(e.target.value)}
                          placeholder="Tuliskan pertanyaan pendukung berikutnya..."
                          className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-forest-heading mb-1">
                          Dugaan Awal Kelompok
                        </label>
                        <textarea
                          rows={3}
                          value={hypothesis}
                          onChange={(e) => setHypothesis(e.target.value)}
                          placeholder="Menurut kelompokmu, apa penyebab atau pola yang mungkin ditemukan di tabel data?"
                          className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-forest-heading mb-1">
                          Langkah Pengumpulan &amp; Pengolahan Data
                        </label>
                        <textarea
                          rows={3}
                          value={method}
                          onChange={(e) => setMethod(e.target.value)}
                          placeholder="Jelaskan bagaimana kelompokmu akan memeriksa data yang keliru, menjaga data pribadi, dan membuat grafik..."
                          className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                        />
                      </div>

                      {planNotice && <p className="text-xs font-semibold text-teal-dark">{planNotice}</p>}

                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => handleSavePlan(false)}
                          className="px-4 py-2 rounded-xl border border-olive text-forest-heading text-xs font-bold hover:bg-sage"
                        >
                          Simpan Draf
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSavePlan(true)}
                          className="px-5 py-2 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" /> Kirim Rencana &amp; Peran ke Guru
                        </button>
                      </div>
                    </div>

                    {/* Pembagian & Pergiliran Peran */}
                    <div className="lg:col-span-5 kemakom-card rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-lg text-forest-deep flex items-center gap-2">
                          <Crown className="w-4 h-4 text-ambercta" /> Pembagian Peran
                        </h3>
                        <button
                          type="button"
                          onClick={() => rotateGroupRoles(myGroup.id)}
                          disabled={myGroup.members.length < 2}
                          className="px-3 py-1.5 rounded-xl kemakom-forest-btn disabled:opacity-40 text-[11px] inline-flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3 h-3" /> Tukar Peran
                        </button>
                      </div>
                      <p className="text-xs text-ink-muted">
                        Atur peran tiap anggota kelompokmu dan gunakan tombol <strong>Tukar Peran</strong> saat berganti sesi agar guru melihat pembagian tugas kalian sudah adil dan bergilir.
                      </p>

                      <div className="space-y-2.5">
                        {myGroup.members.map((m) => {
                          const prof = state.profiles.find((u) => u.id === m.studentId);
                          const roleInfo = ROLE_LABELS[m.currentRole];
                          return (
                            <div
                              key={m.studentId}
                              className="p-3.5 rounded-xl bg-cream-soft border border-sage space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-xs text-forest-deep truncate">
                                  {prof?.fullName}
                                </span>
                                <select
                                  value={m.currentRole}
                                  onChange={(e) =>
                                    setMemberRole(myGroup.id, m.studentId, e.target.value as GroupRole)
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-forest text-ambercta-yellow text-[10px] font-bold"
                                >
                                  {Object.entries(ROLE_LABELS).map(([k, info]) => (
                                    <option key={k} value={k}>
                                      {info.short}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <p className="text-[11px] text-ink-muted leading-relaxed">{roleInfo.desc}</p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Riwayat Pergantian Peran */}
                      <div className="pt-2 border-t border-sage">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-olive mb-2">
                          Catatan Pergantian Peran
                        </p>
                        <div className="max-h-36 overflow-y-auto custom-scrollbar space-y-1 text-[11px]">
                          {state.roleRotations
                            .filter((r) => r.groupId === myGroup.id)
                            .map((r) => {
                              const prof = state.profiles.find((u) => u.id === r.studentId);
                              return (
                                <div key={r.id} className="flex justify-between text-ink-muted">
                                  <span>
                                    Pertemuan {r.sessionNumber}: <strong>{prof?.fullName}</strong>
                                  </span>
                                  <span className="font-semibold text-forest-heading">
                                    {ROLE_LABELS[r.roleName]?.short ?? r.roleName}
                                  </span>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* LANGKAH 6: PENILAIAN TEMAN & REFLEKSI */}
            {activeTab === 'fase6' && (
              <>
                {!myGroup ? (
                  <div className="kemakom-card rounded-3xl p-8 text-center max-w-xl mx-auto space-y-4">
                    <h3 className="font-display text-lg font-bold text-forest-deep">
                      Kamu Belum Masuk Kelompok
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Penilaian teman sekelompok hanya dapat diisi setelah kamu bergabung ke dalam kelompok di Langkah 2.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('fase2')}
                      className="px-5 py-2.5 rounded-xl kemakom-cta-btn text-xs"
                    >
                      Pilih Kelompok Sekarang
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Penilaian Teman Sekelompok */}
                    <form
                      onSubmit={handlePeerReviewSubmit}
                      className="lg:col-span-6 kemakom-card rounded-2xl p-6 space-y-4"
                    >
                      <div className="p-3 rounded-xl bg-sage-mint border border-teal-kemakom/30 text-xs text-teal-dark flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>
                          <strong>Tips Memberi Masukan:</strong> Berikan penilaian yang jujur, sopan, dan membantu teman sekelompokmu berkembang.
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-lg text-forest-deep">
                        Penilaian Teman Sekelompok
                      </h3>

                      {teammates.length === 0 ? (
                        <p className="text-xs text-ink-muted">
                          Belum ada anggota lain di kelompokmu untuk dinilai.
                        </p>
                      ) : (
                        <>
                          <div>
                            <label className="block text-xs font-bold text-forest-heading mb-1">
                              Pilih Teman yang Dinilai
                            </label>
                            <select
                              value={revieweeId}
                              onChange={(e) => setRevieweeId(e.target.value)}
                              className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs font-semibold"
                            >
                              {teammates.map((m) => {
                                const prof = state.profiles.find((u) => u.id === m.studentId);
                                return (
                                  <option key={m.studentId} value={m.studentId}>
                                    {prof?.fullName} ({ROLE_LABELS[m.currentRole]?.short ?? m.currentRole})
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            {[
                              { label: 'Tanggung Jawab Peran (1–5)', val: sRole, set: setSRole },
                              { label: 'Kerja Sama & Etika (1–5)', val: sCoop, set: setSCoop },
                              { label: 'Ketelitian Analisis (1–5)', val: sAnal, set: setSAnal },
                              { label: 'Kontribusi Tuntas (1–5)', val: sResp, set: setSResp },
                            ].map((item) => (
                              <div key={item.label} className="p-3 rounded-xl bg-cream-soft border border-sage">
                                <label className="block text-[11px] font-semibold text-ink-muted mb-1">
                                  {item.label}
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  value={item.val}
                                  onChange={(e) =>
                                    item.set(Math.min(5, Math.max(1, Number(e.target.value))))
                                  }
                                  className="w-full bg-white border border-lime-kemakom/40 rounded-lg px-2 py-1 text-sm font-bold text-forest-deep text-center"
                                />
                              </div>
                            ))}
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-forest-heading mb-1">
                              Kelebihan Kontribusi Rekan
                            </label>
                            <textarea
                              required
                              rows={2}
                              value={strengths}
                              onChange={(e) => setStrengths(e.target.value)}
                              placeholder="Contoh: Teliti saat mendeteksi baris kosong dan santun saat berdiskusi..."
                              className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-forest-heading mb-1">
                              Saran Perbaikan Konstruktif
                            </label>
                            <textarea
                              required
                              rows={2}
                              value={improvement}
                              onChange={(e) => setImprovement(e.target.value)}
                              placeholder="Contoh: Dapat memperjelas perbandingan grafik..."
                              className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
                            />
                          </div>

                          {prNotice && <p className="text-xs font-bold text-teal-dark">{prNotice}</p>}

                          <button type="submit" className="w-full py-2.5 rounded-xl kemakom-cta-btn text-xs">
                            Kirim Penilaian Teman
                          </button>
                        </>
                      )}
                    </form>

                    {/* Refleksi Diri & Masukan Teman */}
                    <div className="lg:col-span-6 space-y-5">
                      <form onSubmit={handleReflectionSubmit} className="kemakom-card rounded-2xl p-6 space-y-4">
                        <h3 className="font-display font-bold text-lg text-forest-deep flex items-center gap-2">
                          <UserCheck className="w-5 h-5 text-teal-dark" /> Refleksi Belajar Pribadi
                        </h3>
                        <div>
                          <label className="block text-xs font-bold text-forest-heading mb-1">
                            Hal mengejutkan atau kekeliruan awal apa yang kamu temukan saat mengecek data?
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={biasFound}
                            onChange={(e) => setBiasFound(e.target.value)}
                            className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-forest-heading mb-1">
                            Apa yang ingin kamu perbaiki pada tugas kelompok berikutnya?
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={nextImp}
                            onChange={(e) => setNextImp(e.target.value)}
                            className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
                          />
                        </div>
                        {reflNotice && <p className="text-xs font-bold text-teal-dark">{reflNotice}</p>}
                        <button type="submit" className="px-5 py-2.5 rounded-xl kemakom-forest-btn text-xs">
                          Simpan Refleksi
                        </button>
                      </form>

                      <div className="kemakom-card rounded-2xl p-5 space-y-3">
                        <h4 className="font-display font-bold text-sm text-forest-deep">
                          Masukan Antaranggota Kelompok (
                          {state.peerReviews.filter((r) => r.groupId === myGroup.id).length})
                        </h4>
                        {state.peerReviews
                          .filter((r) => r.groupId === myGroup.id)
                          .map((r) => {
                            const target = state.profiles.find((u) => u.id === r.revieweeId);
                            return (
                              <div
                                key={r.id}
                                className="p-3 rounded-xl bg-cream-soft border border-sage text-xs space-y-1"
                              >
                                <div className="flex justify-between font-bold text-forest-deep">
                                  <span>Untuk: {target?.fullName}</span>
                                  <span className="text-teal-dark">
                                    Rata-rata:{' '}
                                    {(
                                      (r.scoreRole + r.scoreCooperation + r.scoreAnalysis + r.scoreResponsibility) /
                                      4
                                    ).toFixed(1)}
                                    /5
                                  </span>
                                </div>
                                <p className="text-ink-muted">Kelebihan: {r.strengthsNote}</p>
                                <p className="text-olive">Saran: {r.improvementNote}</p>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Modal Panduan Istilah Data */}
      {showGlossary && (
        <div className="fixed inset-0 z-50 bg-forest-deep/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-lime-kemakom/40 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-forest-deep">
                Panduan Singkat Istilah Data
              </h3>
              <button
                onClick={() => setShowGlossary(false)}
                className="text-xs font-bold text-ink-muted hover:text-forest-deep"
              >
                Tutup ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-cream">
                <strong className="text-forest-deep">Angka Bulat &amp; Desimal</strong>
                <p className="text-ink-muted mt-1">
                  Angka bulat (misal Tahun) dan desimal (misal Luas Ha). Teks seperti &ldquo;seratus&rdquo; tidak bisa dihitung otomatis!
                </p>
              </div>
              <div className="p-3 rounded-xl bg-cream">
                <strong className="text-forest-deep">Data Pribadi / Rahasia</strong>
                <p className="text-ink-muted mt-1">
                  Identitas pribadi (Nama Pelapor, No. HP, Email) yang wajib disamarkan sebelum laporan dibagikan ke kelas.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-cream">
                <strong className="text-forest-deep">Aturan Batasan Data</strong>
                <p className="text-ink-muted mt-1">
                  Aturan untuk mencegah salah ketik, misalnya wajib diisi, tidak boleh negatif, atau batas rentang tahun.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-cream">
                <strong className="text-forest-deep">Rata-rata vs Nilai Tengah</strong>
                <p className="text-ink-muted mt-1">
                  Rata-rata (Mean) mudah bergeser jika ada angka aneh; Nilai Tengah (Median) lebih aman dipakai saat ada nilai ekstrem.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function TugasGIPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-ink-muted">Memuat halaman tugas...</div>}>
      <TugasGIContent />
    </Suspense>
  );
}
