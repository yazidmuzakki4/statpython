'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  Hourglass,
  LineChart,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';

export default function TeacherDashboardPage() {
  const { state, setActiveTeacherClassId, createClassRoom, createAssignment, markNotificationsRead } = useStatPython();
  const [searchQuery, setSearchQuery] = useState('');
  const [showClassModal, setShowClassModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const [newClassName, setNewClassName] = useState('');
  const [newClassSubject, setNewClassSubject] = useState('Informatika: Bab 10 (Literasi Digital)');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskClassId, setNewTaskClassId] = useState(state.classes[0]?.id ?? '');
  const [newTaskDue, setNewTaskDue] = useState('Tenggat: 05 Nov 2026');

  const teacher = state.profiles.find((p) => p.id === state.activeTeacherId);
  const totalStudents = state.classes.reduce((acc, c) => acc + c.studentCount, 0);
  const pendingEvals = state.groups.filter(
    (g) => !state.evaluations.some((e) => e.groupId === g.id && e.published)
  ).length;
  const teacherNotifs = state.notifications.filter((n) => n.targetRole === 'teacher');

  const avgClassScore = (() => {
    const published = state.evaluations.filter((e) => e.published);
    if (published.length === 0) return '79.5';
    const sum = published.reduce(
      (acc, e) => acc + e.scores.reduce((a, b) => a + b, 0) / e.scores.length,
      0
    );
    return (sum / published.length).toFixed(1);
  })();

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    createClassRoom(newClassName, newClassSubject);
    setNewClassName('');
    setShowClassModal(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    createAssignment(newTaskClassId, newTaskTitle, 'Lab Data & Group Investigation', newTaskDue);
    setNewTaskTitle('');
    setShowTaskModal(false);
  };

  const filteredClasses = state.classes.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.classCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell mode="teacher">
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-lime-kemakom/25 px-6 lg:px-8 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="font-display text-xl lg:text-2xl font-bold text-forest-deep">
            Selamat pagi, {teacher?.fullName ?? 'Pak Aris'}!
          </h1>
          <p className="text-xs lg:text-sm text-ink-muted">
            Ringkasan kelas, kurasi topik GI, dan penilaian berpikir kritis hari ini.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 text-ink-muted/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari siswa atau kelas..."
              className="bg-cream border border-lime-kemakom/30 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-forest w-64"
            />
          </div>
          <button
            onClick={() => markNotificationsRead('teacher')}
            className="relative p-2.5 rounded-xl bg-cream hover:bg-sage text-forest-heading"
          >
            <Bell className="w-5 h-5" />
            {teacherNotifs.some((n) => n.unread) && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-ambercta rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                {teacherNotifs.filter((n) => n.unread).length}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 lg:p-8 custom-scrollbar space-y-7">
        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div className="kemakom-card rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-sage text-forest-heading flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">Total Siswa</p>
                <p className="font-display text-2xl font-bold text-forest-deep">{totalStudents}</p>
              </div>
            </div>
            <p className="text-xs text-ink-muted">{state.classes.length} kelas aktif</p>
          </div>

          <div className="kemakom-card rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-sage-mint text-teal-dark flex items-center justify-center">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">Tugas Aktif</p>
                <p className="font-display text-2xl font-bold text-forest-deep">
                  {state.assignments.length}
                </p>
              </div>
            </div>
            <p className="text-xs text-ink-muted">2 tenggat minggu ini</p>
          </div>

          <div className="kemakom-card rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-ambercta/15 text-ambercta flex items-center justify-center">
                <Hourglass className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">
                  Belum Dinilai
                </p>
                <p className="font-display text-2xl font-bold text-forest-deep">{pendingEvals}</p>
              </div>
            </div>
            <p className="text-xs text-ambercta font-semibold">Kelompok menunggu review</p>
          </div>

          <div className="kemakom-card rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 rounded-xl bg-sage-lime text-forest-heading flex items-center justify-center">
                <LineChart className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase font-bold tracking-wider text-ink-muted">
                  Rata-rata Nilai
                </p>
                <p className="font-display text-2xl font-bold text-forest-deep">{avgClassScore}</p>
              </div>
            </div>
            <p className="text-xs text-teal-dark font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Capaian baik di atas KKM
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* Left 2 cols */}
          <div className="lg:col-span-2 space-y-7">
            {/* Kelas Saya */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-forest-heading">Kelas Saya</h2>
                <Link href="/guru/kelas" className="text-xs font-bold text-teal-dark hover:underline">
                  Kelola Kelas &amp; Kurasi Topik →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredClasses.map((cls) => {
                  const clsTheme = state.themes.find((t) => t.classId === cls.id);
                  return (
                    <Link
                      key={cls.id}
                      href="/guru/kelas"
                      onClick={() => setActiveTeacherClassId(cls.id)}
                      className="kemakom-card rounded-2xl p-5 group"
                    >
                      <div className="flex justify-between items-center mb-3">
                        <span className="px-3 py-1 bg-sage text-forest-heading text-[10px] font-bold rounded-full uppercase">
                          {cls.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-sage-mint text-teal-dark text-[10px] font-bold">
                            Fase {clsTheme?.activePhase ?? 1}
                          </span>
                          <span className="font-mono text-xs font-bold text-teal-dark">
                            {cls.classCode}
                          </span>
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-base text-forest-deep mb-1 group-hover:text-teal-dark transition-colors">
                        {cls.subject}
                      </h3>
                      <p className="text-xs text-ink-muted mb-4">{cls.enrolledStudentIds.length} siswa terdaftar</p>
                      <div className="flex items-center justify-between">
                        <div className="flex-1 mr-4">
                          <p className="text-[10px] text-ink-muted mb-1">Progres Materi</p>
                          <div className="w-full bg-cream h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-teal-kemakom h-full rounded-full"
                              style={{ width: `${cls.progressPercent}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-xs font-bold text-forest-deep">{cls.progressPercent}%</span>
                      </div>
                    </Link>
                  );
                })}

                <button
                  onClick={() => setShowClassModal(true)}
                  className="rounded-2xl p-5 border-2 border-dashed border-lime-kemakom/60 hover:border-forest bg-cream-soft hover:bg-sage/40 flex flex-col items-center justify-center gap-2 min-h-[155px] transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-sage text-forest-heading flex items-center justify-center">
                    <Plus className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-forest-heading">Buat Kelas Baru</p>
                </button>
              </div>
            </section>

            {/* Tugas Aktif */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-forest-heading">Tugas Aktif</h2>
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Buat Tugas
                </button>
              </div>
              <div className="space-y-3">
                {state.assignments.map((asg) => (
                  <Link
                    key={asg.id}
                    href="/guru/penilaian"
                    className="kemakom-card rounded-2xl p-4 flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-sage text-forest-heading flex items-center justify-center">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-forest-deep group-hover:text-teal-dark">
                          {asg.title}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {asg.category} • {asg.dueLabel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-forest-deep">
                          {asg.submittedCount}
                          <span className="text-ink-muted font-normal">/{asg.totalStudents}</span>
                        </p>
                        <p className="text-[10px] text-ink-muted">dikumpulkan</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-ink-muted/40 group-hover:text-ambercta" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="space-y-7">
            <section>
              <h2 className="font-display text-xl font-bold text-forest-heading mb-4">
                Pengumpulan Kelompok
              </h2>
              <div className="space-y-3">
                {state.groups.map((grp) => {
                  const evaluated = state.evaluations.some((e) => e.groupId === grp.id && e.published);
                  const firstMember = state.profiles.find((p) => p.id === grp.members[0]?.studentId);
                  const grpClass = state.classes.find((c) => c.id === grp.classId);
                  return (
                    <Link
                      key={grp.id}
                      href="/guru/penilaian"
                      onClick={() => grpClass && setActiveTeacherClassId(grpClass.id)}
                      className="kemakom-card rounded-2xl p-4 block"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ backgroundColor: firstMember?.avatarColor ?? '#2A4D2E' }}
                        >
                          {firstMember?.avatarInitials ?? 'KL'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <p className="text-sm font-bold text-forest-deep truncate">
                              {grp.groupName} ({grp.members.length}/4)
                            </p>
                            <span
                              className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                                evaluated
                                  ? 'bg-sage-mint text-teal-dark'
                                  : 'bg-ambercta/15 text-ambercta'
                              }`}
                            >
                              {evaluated ? 'Sudah Dinilai' : 'Perlu Nilai'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {grpClass && (
                              <span className="px-1.5 py-0.5 rounded bg-sage text-[9px] font-bold text-forest-heading flex-shrink-0">
                                {grpClass.name}
                              </span>
                            )}
                            <p className="text-xs text-ink-muted truncate">{grp.finalTopicTitle}</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
                <Link
                  href="/guru/penilaian"
                  className="block text-center text-xs font-bold text-teal-dark hover:underline py-1"
                >
                  Buka Panel Penilaian &amp; Review Kode →
                </Link>
              </div>
            </section>

            {/* Distribusi Nilai */}
            <section>
              <h2 className="font-display text-xl font-bold text-forest-heading mb-4">
                Distribusi Nilai
              </h2>
              <div className="kemakom-card rounded-3xl p-5 space-y-4">
                <div className="flex items-end justify-between h-32 gap-3 px-2">
                  {[
                    { g: 'A', h: '100%', col: 'bg-teal-kemakom', n: '28 siswa' },
                    { g: 'B', h: '80%', col: 'bg-forest', n: '45 siswa' },
                    { g: 'C', h: '55%', col: 'bg-lime-kemakom', n: '35 siswa' },
                    { g: 'D', h: '28%', col: 'bg-ambercta-mid', n: '14 siswa' },
                    { g: 'E', h: '14%', col: 'bg-red-500', n: '6 siswa' },
                  ].map((b) => (
                    <div key={b.g} className="flex-1 flex flex-col items-center h-full justify-end">
                      <div className={`w-full rounded-t-lg ${b.col}`} style={{ height: b.h }} />
                      <span className="text-[11px] font-bold text-ink-muted mt-1.5">{b.g}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-sage space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">A (90–100)</span>
                    <strong className="text-forest-deep">28 siswa</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">B (80–89)</span>
                    <strong className="text-forest-deep">45 siswa</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">C (70–79)</span>
                    <strong className="text-forest-deep">35 siswa</strong>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Modal Buat Kelas */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 bg-forest-deep/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateClass} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-forest-deep">Buat Kelas Baru</h3>
            <div>
              <label className="block text-xs font-bold mb-1">Nama Kelas</label>
              <input
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Contoh: Kelas 10D"
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Mata Pelajaran / Elemen</label>
              <input
                required
                value={newClassSubject}
                onChange={(e) => setNewClassSubject(e.target.value)}
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowClassModal(false)}
                className="px-4 py-2 rounded-xl border border-sage text-xs font-bold"
              >
                Batal
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs">
                Simpan Kelas
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Buat Tugas */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-forest-deep/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateTask} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-forest-deep">Buat Tugas Baru</h3>
            <div>
              <label className="block text-xs font-bold mb-1">Kelas</label>
              <select
                value={newTaskClassId}
                onChange={(e) => setNewTaskClassId(e.target.value)}
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              >
                {state.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.classCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Judul Tugas</label>
              <input
                required
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Contoh: Audit Validasi Data Konsumsi Digital"
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Tenggat</label>
              <input
                required
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 rounded-xl border border-sage text-xs font-bold"
              >
                Batal
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs">
                Publikasikan Tugas
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
