'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  CheckCheck,
  ClipboardCheck,
  Code2,
  Database,
  Home,
  LayoutDashboard,
  Palette,
  PieChart,
  RefreshCw,
  Repeat,
  Users,
} from 'lucide-react';
import { useStatPython } from '@/lib/store';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface AppShellProps {
  mode: 'student' | 'teacher';
  collapsed?: boolean;
  children: React.ReactNode;
}

export function AppShell({ mode, collapsed = false, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, supabaseLive, setActiveRole, setActiveStudentId, resetDemoData } = useStatPython();

  const studentClass = state.classes.find((c) =>
    c.enrolledStudentIds.includes(state.activeStudentId)
  );
  const teacherClassGroupsCount = state.groups.filter(
    (g) => g.classId === state.activeTeacherClassId
  ).length;

  const studentNav: NavItem[] = [
    { href: '/siswa', label: 'Dasbor', icon: Home },
    { href: '/siswa/tugas', label: 'Tugas & Kelompok', icon: ClipboardCheck },
    { href: '/siswa/workspace', label: 'Ruang Kerja Kode', icon: Code2 },
    { href: '/siswa/infografis', label: 'Presentasi', icon: Palette },
    { href: '/siswa/nilai', label: 'Skor & Laporan', icon: PieChart },
  ];

  const teacherNav: NavItem[] = [
    { href: '/guru', label: 'Dasbor', icon: LayoutDashboard },
    { href: '/guru/kelas', label: 'Kelola Kelas & Kurasi', icon: Users },
    { href: '/guru/penilaian', label: 'Penilaian', icon: CheckCheck, badge: teacherClassGroupsCount },
    { href: '/guru/rekap', label: 'Rekap Nilai', icon: BarChart3 },
  ];

  const navItems: NavItem[] = mode === 'student' ? studentNav : teacherNav;
  const activeProfile =
    mode === 'student'
      ? state.profiles.find((p) => p.id === state.activeStudentId)
      : state.profiles.find((p) => p.id === state.activeTeacherId);

  const handleSwitchMode = () => {
    if (mode === 'student') {
      setActiveRole('teacher');
      router.push('/guru');
    } else {
      setActiveRole('student');
      router.push('/siswa');
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream">
      <aside
        className={`${
          collapsed ? 'w-20 items-center py-5' : 'w-64'
        } kemakom-sidebar text-white flex flex-col flex-shrink-0 z-20 relative border-r border-lime-kemakom/20`}
      >
        <div className="h-1.5 w-full kemakom-nav-gradient absolute top-0 left-0" />

        {/* Logo */}
        <div className={collapsed ? 'mb-6 mt-2 flex justify-center' : 'p-6 pb-4 mt-1'}>
          <Link
            href="/"
            title="StatPython Portal"
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ambercta to-ambercta-gold flex items-center justify-center shadow-cta group-hover:scale-105 transition-transform flex-shrink-0">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <span className="font-display text-xl font-bold tracking-tight text-white block leading-none">
                  StatPython
                </span>
                <span className="text-[10px] text-lime-gold/80 font-medium tracking-wider uppercase">
                  {mode === 'teacher' ? 'Portal Guru • GI' : 'Lab Data Kelas'}
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Badge Mode */}
        {!collapsed && (
          <div className="px-6 mb-4">
            <span
              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
                mode === 'teacher'
                  ? 'bg-ambercta/20 text-ambercta-yellow border border-ambercta/40'
                  : 'bg-teal-kemakom/20 text-sage-mint border border-teal-kemakom/30'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {mode === 'teacher'
                ? 'Mode Guru'
                : studentClass
                ? `Akun Siswa • ${studentClass.name}`
                : 'Akun Siswa • Belum Ada Kelas'}
            </span>
          </div>
        )}

        {/* Nav */}
        <nav
          className={`flex-1 ${
            collapsed ? 'space-y-3 flex flex-col items-center w-full px-2' : 'px-4 space-y-1.5'
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/siswa' || item.href === '/guru'
                ? pathname === item.href
                : pathname.startsWith(item.href);

            if (collapsed) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-lime-kemakom/25 text-ambercta-yellow border border-lime-gold/50 shadow-sm'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-white/15 text-white font-semibold border-r-4 border-ambercta-mid shadow-sm'
                    : 'text-white/75 hover:text-white hover:bg-white/10 font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-ambercta-yellow' : 'text-lime-gold/80'}`} />
                <span className="truncate">{item.label}</span>
                {item.badge ? (
                  <span className="ml-auto px-2 py-0.5 bg-ambercta text-white text-[10px] font-bold rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Switcher & Profile */}
        <div
          className={
            collapsed
              ? 'mt-auto pt-4 border-t border-white/10 w-full flex flex-col items-center gap-3'
              : 'p-4 mt-auto border-t border-white/10 space-y-3'
          }
        >
          {collapsed ? (
            <>
              {mode === 'student' && (
                <div className="space-y-1">
                  <label
                    htmlFor="demo-student-select"
                    className="block px-1 text-[10px] font-semibold text-lime-gold/80 uppercase tracking-wider"
                  >
                    Coba Akun Siswa (Demo)
                  </label>
                  <select
                    id="demo-student-select"
                    value={state.activeStudentId}
                    onChange={(e) => setActiveStudentId(e.target.value)}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-white/10 border border-lime-gold/30 text-[11px] font-medium text-white focus:outline-none"
                  >
                    <option value="22222222-2222-2222-2222-222222222201" className="text-forest-deep">
                      Aisyah Putri — 10A (Ketua Kel. 1)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222204" className="text-forest-deep">
                      Dina Maharani — 10A (Menunggu ACC)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222212" className="text-forest-deep">
                      Bagas Saputra — 10A (Pengaju Topik)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222213" className="text-forest-deep">
                      Salsa Amelia — 10A (Belum Pilih Kel.)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222207" className="text-forest-deep">
                      Eka Nurhaliza — Kelas 10B
                    </option>
                    <option value="22222222-2222-2222-2222-222222222208" className="text-forest-deep">
                      Fajar Ramadhan — 10B (Ketua Kel. 1)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222216" className="text-forest-deep">
                      Rafi Alamsyah — Belum Masuk Kelas
                    </option>
                  </select>
                </div>
              )}

              <button
                onClick={handleSwitchMode}
                title={mode === 'student' ? 'Beralih ke Mode Guru' : 'Beralih ke Mode Siswa'}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-ambercta/30 text-lime-gold flex items-center justify-center transition-colors"
              >
                <Repeat className="w-4 h-4" />
              </button>
              <div
                title={
                  mode === 'teacher'
                    ? `${activeProfile?.fullName ?? 'Pengguna'} (${activeProfile?.anonymousCode ?? ''})`
                    : `${activeProfile?.fullName ?? 'Siswa'}`
                }
                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 border-lime-gold/50 text-white"
                style={{ backgroundColor: activeProfile?.avatarColor ?? '#2A4D2E' }}
              >
                {activeProfile?.avatarInitials ?? 'SP'}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between px-2 text-[10px] text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <Database className="w-3 h-3 text-teal-kemakom" />
                  {supabaseLive ? 'Supabase Live' : 'Mode Demo Lokal'}
                </span>
                <button
                  onClick={resetDemoData}
                  title="Reset data demo ke awal"
                  className="text-lime-gold/80 hover:text-ambercta-yellow inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>
              </div>

              {mode === 'student' && (
                <div className="space-y-1">
                  <label
                    htmlFor="demo-student-select"
                    className="block px-1 text-[10px] font-semibold text-lime-gold/80 uppercase tracking-wider"
                  >
                    Coba Akun Siswa (Demo)
                  </label>
                  <select
                    id="demo-student-select"
                    value={state.activeStudentId}
                    onChange={(e) => setActiveStudentId(e.target.value)}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-white/10 border border-lime-gold/30 text-[11px] font-medium text-white focus:outline-none"
                  >
                    <option value="22222222-2222-2222-2222-222222222201" className="text-forest-deep">
                      Aisyah Putri — 10A (Ketua Kel. 1)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222204" className="text-forest-deep">
                      Dina Maharani — 10A (Menunggu ACC)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222212" className="text-forest-deep">
                      Bagas Saputra — 10A (Pengaju Topik)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222213" className="text-forest-deep">
                      Salsa Amelia — 10A (Belum Pilih Kel.)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222207" className="text-forest-deep">
                      Eka Nurhaliza — Kelas 10B
                    </option>
                    <option value="22222222-2222-2222-2222-222222222208" className="text-forest-deep">
                      Fajar Ramadhan — 10B (Ketua Kel. 1)
                    </option>
                    <option value="22222222-2222-2222-2222-222222222216" className="text-forest-deep">
                      Rafi Alamsyah — Belum Masuk Kelas
                    </option>
                  </select>
                </div>
              )}

              <button
                onClick={handleSwitchMode}
                className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-lime-gold/30 text-xs font-semibold text-sage-mint flex items-center justify-center gap-2 transition-all"
              >
                <Repeat className="w-3.5 h-3.5 text-ambercta-yellow" />
                {mode === 'student' ? 'Ganti ke Mode Guru' : 'Ganti ke Mode Siswa'}
              </button>

              <div className="flex items-center gap-3 px-2 pt-1">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 border-lime-gold/40 text-white flex-shrink-0"
                  style={{ backgroundColor: activeProfile?.avatarColor ?? '#2A4D2E' }}
                >
                  {activeProfile?.avatarInitials ?? 'SP'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-white truncate">
                    {activeProfile?.fullName ?? 'Pengguna'}
                  </p>
                  <p className="text-[10px] text-white/60 truncate">
                    {mode === 'teacher'
                      ? `${activeProfile?.email} • ${activeProfile?.anonymousCode}`
                      : activeProfile?.email}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-cream relative">
        {children}
      </main>
    </div>
  );
}
