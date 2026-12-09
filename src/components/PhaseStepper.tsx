'use client';

import Link from 'next/link';
import { Check, Lock } from 'lucide-react';

interface PhaseStepperProps {
  currentPhase: number;
  lockedPhaseLimit?: number;
  isLocked?: boolean;
}

const PHASES = [
  { num: 1, title: 'Topik & Grup', href: '/siswa/tugas?tab=fase1' },
  { num: 2, title: 'Rencana & Roles', href: '/siswa/tugas?tab=fase2' },
  { num: 3, title: 'Lab Data & Kode', href: '/siswa/workspace' },
  { num: 4, title: 'Analisis & Grafik', href: '/siswa/workspace' },
  { num: 5, title: 'Infografis & Privasi', href: '/siswa/infografis' },
  { num: 6, title: 'Peer Review & Nilai', href: '/siswa/tugas?tab=fase6' },
];

export function PhaseStepper({
  currentPhase,
  lockedPhaseLimit = 6,
  isLocked = false,
}: PhaseStepperProps) {
  return (
    <div className="kemakom-card rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-forest-heading">
          Alur Group Investigation (6 Fase Slavin)
        </span>
        <span className="text-[11px] font-semibold text-olive">
          Fase Aktif: <strong className="text-forest-deep">Fase {currentPhase}</strong>
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {PHASES.map((p) => {
          const isDone = p.num < currentPhase;
          const isCurrent = p.num === currentPhase;
          const blocked = isLocked && p.num > lockedPhaseLimit;

          const baseClass = isCurrent
            ? 'bg-forest text-white border-forest shadow-sm'
            : isDone
            ? 'bg-sage-mint text-teal-dark border-teal-kemakom/40 hover:border-teal-kemakom'
            : blocked
            ? 'bg-cream text-ink-muted/50 border-sage cursor-not-allowed'
            : 'bg-cream-soft text-ink border-sage hover:border-lime-kemakom';

          const content = (
            <div className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 transition-all ${baseClass}`}>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                  isCurrent
                    ? 'bg-ambercta text-white'
                    : isDone
                    ? 'bg-teal-kemakom text-white'
                    : 'bg-sage text-forest-heading'
                }`}
              >
                {isDone ? <Check className="w-3 h-3" /> : blocked ? <Lock className="w-3 h-3" /> : p.num}
              </span>
              <span className="font-semibold truncate">{p.title}</span>
            </div>
          );

          return blocked ? (
            <div key={p.num}>{content}</div>
          ) : (
            <Link key={p.num} href={p.href}>
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
