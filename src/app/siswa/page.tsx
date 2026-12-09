'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart2,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  KeyRound,
  Megaphone,
  Play,
  Plus,
  Search,
  Star,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PhaseStepper } from '@/components/PhaseStepper';
import { useStatPython } from '@/lib/store';

export default function StudentDashboardPage() {
  const { state, joinClassByCode, markNotificationsRead } = useStatPython();
  const [searchQuery, setSearchQuery] = useState('');
  const [classCodeInput, setClassCodeInput] = useState('');
  const [joinFeedback, setJoinFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const student = state.profiles.find((p) => p.id === state.activeStudentId);
  const myClass = state.classes.find((c) => c.enrolledStudentIds.includes(state.activeStudentId));
  const activeTheme = myClass ? state.themes.find((t) => t.classId === myClass.id) : undefined;
  const myGroup = activeTheme
    ? state.groups.find(
        (g) => g.themeId === activeTheme.id && g.members.some((m) => m.studentId === state.activeStudentId)
      )
    : undefined;
  const myPendingReq = activeTheme
    ? state.joinRequests.find(
        (r) => r.themeId === activeTheme.id && r.studentId === state.activeStudentId && r.status === 'pending'
      )
    : undefined;
  const myPendingGroup = myPendingReq
    ? state.groups.find((g) => g.id === myPendingReq.groupId)
    : undefined;

  const myEval = myGroup ? state.evaluations.find((e) => e.groupId === myGroup.id && e.published) : undefined;
  const avgScore = myEval
    ? (myEval.scores.reduce((a, b) => a + b, 0) / myEval.scores.length).toFixed(1)
    : '94.2';

  const myNotifications = state.notifications.filter((n) => n.targetRole === 'student');
  const unreadCount = myNotifications.filter((n) => n.unread).length;

  const filteredAssignments = state.assignments.filter(
    (a) =>
      (!myClass || a.classId === myClass.id) &&
      (a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleJoinClass = (e: React.FormEvent) => {
    e.preventDefault();
    const res = joinClassByCode(classCodeInput);
    setJoinFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setClassCodeInput('');
  };

  return (
    <AppShell mode="student">
      {/* Top Header */}
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-lime-kemakom/25 px-6 lg:px-8 flex items-center justify-between flex-shrink-0 z-10">
        <div>
          <h1 className="font-display text-xl lg:text-2xl font-bold text-forest-deep">
            Selamat datang kembali, {student?.fullName.split(' ')[0] ?? 'Aisyah'}!
          </h1>
          <p className="text-xs lg:text-sm text-ink-muted">
            Lanjutkan tugas kelompokmu sesuai arahan guru hari ini.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 text-ink-muted/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pelajaran atau tugas..."
              className="bg-cream border border-lime-kemakom/30 rounded-full py-2 pl-10 pr-4 text-sm text-ink focus:outline-none focus:border-forest w-64"
            />
          </div>
          <button
            onClick={() => markNotificationsRead('student')}
            title="Tandai semua pemberitahuan terbaca"
            className="relative p-2.5 rounded-xl bg-cream hover:bg-sage text-forest-heading transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-ambercta rounded-full border-2 border-white" />
            )}
          </button>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar space-y-6">
        {/* Stepper 6 Langkah Pengerjaan Tugas */}
        {myClass && activeTheme && (
          <PhaseStepper
            currentPhase={activeTheme.activePhase}
            lockedPhaseLimit={activeTheme.activePhase}
            isLocked={activeTheme.phaseLocked}
          />
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="kemakom-card rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-sage-lime text-forest-heading flex items-center justify-center">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">
                  Nilai Rata-rata
                </p>
                <p className="font-display text-2xl font-bold text-forest-deep">{avgScore}%</p>
              </div>
            </div>
            <div className="text-xs text-teal-dark font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Teruskan kerja investigasimu
            </div>
          </div>

          <div className="kemakom-card rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-sage-mint text-teal-dark flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">
                  Tugas Selesai
                </p>
                <p className="font-display text-2xl font-bold text-forest-deep">18/24</p>
              </div>
            </div>
            <div className="text-xs text-ink-muted">6 tugas dalam progres</div>
          </div>

          <div className="kemakom-card rounded-2xl p-5 bg-gradient-to-br from-white to-sage/40">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-ambercta/15 text-ambercta flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">
                  Kelompok Aktif ({myGroup ? `${myGroup.members.length}/${myGroup.maxMembers}` : myPendingGroup ? 'Menunggu' : 'Belum Ada'})
                </p>
                <p className="font-display text-lg font-bold text-forest-deep truncate">
                  {myGroup
                    ? myGroup.groupName
                    : myPendingGroup
                    ? `Menunggu ACC • ${myPendingGroup.groupName}`
                    : 'Belum memilih kelompok'}
                </p>
              </div>
            </div>
            <Link
              href="/siswa/tugas"
              className="text-xs font-bold text-ambercta hover:text-ambercta-hover inline-flex items-center gap-1"
            >
              Lihat Arahan Tugas &amp; Kelompok <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* Left: Kelas Aktif & Tugas */}
          <div className="lg:col-span-2 space-y-7">
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-forest-heading">Kelas Aktif</h2>
                <Link href="/siswa/tugas" className="text-xs font-semibold text-teal-dark hover:underline">
                  Buka Tema Bab 10 →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {myClass ? (
                  <>
                    <Link
                      href="/siswa/tugas"
                      className="kemakom-card rounded-2xl p-5 group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="px-3 py-1 bg-sage text-forest-heading text-[10px] font-bold rounded-full uppercase">
                            {myClass.name}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-olive">
                            {myClass.classCode}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-forest-deep mb-1 group-hover:text-teal-dark transition-colors">
                          {myClass.subject}
                        </h3>
                        <p className="text-xs text-ink-muted mb-5">
                          Pak Aris Wibowo • {myClass.enrolledStudentIds.length} siswa
                        </p>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex -space-x-2">
                          {['AP', 'BS', 'RP'].map((init, i) => (
                            <div
                              key={init}
                              className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white"
                              style={{
                                backgroundColor: i === 0 ? '#2A4D2E' : i === 1 ? '#12806F' : '#667F3B',
                              }}
                            >
                              {init}
                            </div>
                          ))}
                          <div className="w-8 h-8 rounded-full border-2 border-white bg-sage text-forest-heading flex items-center justify-center text-[10px] font-bold">
                            +{Math.max(myClass.enrolledStudentIds.length - 3, 1)}
                          </div>
                        </div>
                        <span className="w-10 h-10 rounded-full kemakom-cta-btn flex items-center justify-center">
                          <Play className="w-4 h-4 fill-white" />
                        </span>
                      </div>
                    </Link>

                    <div className="kemakom-card rounded-2xl p-5 flex flex-col justify-between bg-cream-soft border border-lime-kemakom/40">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-lg bg-sage-mint text-teal-dark flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-teal-dark uppercase tracking-wider">
                            Terdaftar di 1 Kelas
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base text-forest-deep mb-1">
                          Fokus Belajar di {myClass.name}
                        </h3>
                        <p className="text-xs text-ink-muted leading-relaxed">
                          Setiap murid hanya tergabung dalam 1 kelas aktif ({myClass.classCode}) agar pembagian kelompok dan tugas dari guru tetap rapi.
                        </p>
                      </div>
                      <Link
                        href="/siswa/tugas"
                        className="mt-4 px-4 py-2 kemakom-forest-btn text-xs rounded-xl inline-flex items-center justify-center gap-1.5"
                      >
                        Buka Tugas {myClass.name} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </>
                ) : (
                  <form
                    onSubmit={handleJoinClass}
                    className="md:col-span-2 kemakom-card rounded-2xl p-6 flex flex-col justify-between border-dashed border-2 border-lime-kemakom/50 bg-cream-soft"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-sage text-forest-heading flex items-center justify-center">
                          <Plus className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-olive uppercase tracking-wider">
                          Gabung Kelas (Pilih 1 Kelas)
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-forest-deep mb-1">
                        Kamu belum masuk kelas mana pun
                      </h3>
                      <p className="text-xs text-ink-muted mb-4">
                        Masukkan kode kelas dari gurumu (contoh: <code className="font-mono font-bold">ST10A</code>,{' '}
                        <code className="font-mono font-bold">ST10B</code>, atau <code className="font-mono font-bold">PY10C</code>). Setiap murid hanya dapat bergabung ke 1 kelas.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <KeyRound className="w-3.5 h-3.5 text-ink-muted/50 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={classCodeInput}
                            onChange={(e) => setClassCodeInput(e.target.value)}
                            placeholder="Masukkan kode kelas..."
                            className="w-full bg-white border border-lime-kemakom/40 rounded-xl py-2 pl-8 pr-3 text-xs text-ink focus:outline-none focus:border-forest uppercase tracking-wider font-mono"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-2 kemakom-forest-btn text-xs rounded-xl inline-flex items-center gap-1 flex-shrink-0"
                        >
                          Gabung <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {joinFeedback && (
                        <p
                          className={`text-[11px] mt-2 font-medium ${
                            joinFeedback.ok ? 'text-teal-dark' : 'text-red-600'
                          }`}
                        >
                          {joinFeedback.text}
                        </p>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </section>

            {/* Tugas Mendatang */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-forest-heading">
                  Tugas Mendatang
                </h2>
                <Link href="/siswa/tugas" className="text-xs font-semibold text-teal-dark hover:underline">
                  Daftar Lengkap
                </Link>
              </div>
              <div className="space-y-3">
                {filteredAssignments.map((asg) => {
                  const targetHref =
                    asg.icon === 'infographic' ? '/siswa/infografis' : '/siswa/workspace';
                  return (
                    <Link
                      key={asg.id}
                      href={targetHref}
                      className="kemakom-card rounded-2xl p-4 flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-sage flex items-center justify-center text-forest-heading">
                          {asg.icon === 'csv' ? (
                            <FileSpreadsheet className="w-5 h-5" />
                          ) : (
                            <BarChart2 className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-forest-deep group-hover:text-teal-dark transition-colors">
                            {asg.title}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {asg.category} • {asg.dueLabel}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-ink-muted/40 group-hover:text-ambercta transition-colors" />
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right: Pemberitahuan */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-forest-heading">Pemberitahuan</h2>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 bg-ambercta/15 text-ambercta text-xs font-bold rounded-full">
                  {unreadCount} Baru
                </span>
              )}
            </div>

            <div className="space-y-3">
              {myNotifications.map((n) => (
                <div key={n.id} className="kemakom-card rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        n.kind === 'grade'
                          ? 'bg-sage-mint text-teal-dark'
                          : 'bg-sage-lime text-forest-heading'
                      }`}
                    >
                      {n.kind === 'grade' ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Megaphone className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-bold text-xs text-forest-deep">{n.title}</p>
                        {n.unread && <span className="w-2 h-2 rounded-full bg-ambercta flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed mb-1.5">
                        {n.description}
                      </p>
                      <span className="text-[10px] text-ink-muted/70">{n.timeAgo}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
