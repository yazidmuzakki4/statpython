'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BarChart2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  Crown,
  HelpCircle,
  MessageSquare,
  Palette,
  PenSquare,
  Plus,
  Save,
  Send,
  Terminal,
  Users,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';

const RUBRIC_META = [
  { key: 'Interpretasi', desc: 'Kesesuaian topik & makna data' },
  { key: 'Analisis', desc: 'Kematangan rencana & deteksi anomali' },
  { key: 'Evaluasi', desc: 'Pelaksanaan validasi & jenis diagram' },
  { key: 'Inferensi', desc: 'Statistik deskriptif & pemrograman' },
  { key: 'Penjelasan & Refleksi', desc: 'Infografis, presentasi, & refleksi' },
];

export default function TeacherGradingPage() {
  const { state, setActiveTeacherClassId, saveTeacherEvaluation, addInlineCodeComment } = useStatPython();
  const [groupIdx, setGroupIdx] = useState(0);
  const [reviewTab, setReviewTab] = useState<'perencanaan' | 'kode' | 'infografis' | 'output'>('perencanaan');

  const activeClass =
    state.classes.find((c) => c.id === state.activeTeacherClassId) ?? state.classes[0];
  const classGroups = state.groups.filter((g) => g.classId === activeClass?.id);
  const safeIdx = classGroups.length > 0 ? Math.min(groupIdx, classGroups.length - 1) : 0;
  const group = classGroups[safeIdx];
  const existingEval = group ? state.evaluations.find((e) => e.groupId === group.id) : undefined;
  const plan = group ? state.plans.find((p) => p.groupId === group.id) : undefined;
  const pyFiles = group
    ? state.workspaceFiles.filter((f) => f.groupId === group.id && f.fileType === 'python')
    : [];
  const activePy = pyFiles[0];
  const report = group ? state.infographics.find((r) => r.groupId === group.id) : undefined;
  const charts = group ? state.generatedCharts.filter((c) => c.groupId === group.id) : [];

  const [scores, setScores] = useState<[number, number, number, number, number]>(
    existingEval?.scores ?? [80, 90, 90, 75, 85]
  );
  const [groupNote, setGroupNote] = useState(
    existingEval?.groupNote ??
      'Kerja kelompok sangat baik! Pembagian peran merata dan pembersihan anomali CSV tepat.'
  );
  const [improvementTip, setImprovementTip] = useState(
    existingEval?.improvementTip ??
      'Tambahkan interpretasi perbandingan Mean vs Median pada kesimpulan infografis.'
  );
  const [saveNotice, setSaveNotice] = useState('');

  // Inline comment form
  const [commentLine, setCommentLine] = useState(7);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    if (existingEval) {
      setScores(existingEval.scores);
      setGroupNote(existingEval.groupNote);
      setImprovementTip(existingEval.improvementTip);
    } else {
      setScores([80, 80, 80, 80, 80]);
      setGroupNote('');
      setImprovementTip('');
    }
    setSaveNotice('');
  }, [group?.id, existingEval]);

  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / 5);

  const handleScoreChange = (idx: number, raw: string) => {
    const val = Math.min(100, Math.max(0, Number(raw) || 0));
    const next: [number, number, number, number, number] = [...scores] as [
      number,
      number,
      number,
      number,
      number
    ];
    next[idx] = val;
    setScores(next);
  };

  const handleSave = (publish: boolean) => {
    if (!group) return;
    saveTeacherEvaluation({
      groupId: group.id,
      scores,
      groupNote,
      improvementTip,
      inlineComments: existingEval?.inlineComments ?? [],
      published: publish,
    });
    setSaveNotice(
      publish ? 'Nilai & umpan balik berhasil dikirim ke murid!' : 'Draf penilaian tersimpan.'
    );
  };

  const handleAddInlineComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!group || !activePy || !commentText.trim()) return;
    addInlineCodeComment(group.id, activePy.fileName, commentLine, commentText.trim());
    setCommentText('');
  };

  const codeLines = (activePy?.content ?? '# Belum ada skrip Python').split('\n');

  return (
    <AppShell mode="teacher">
      {/* Top Header */}
      <header className="h-16 bg-white/90 border-b border-lime-kemakom/25 px-6 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/guru"
            className="w-8 h-8 rounded-lg bg-cream hover:bg-sage flex items-center justify-center text-forest-deep"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base lg:text-lg font-bold text-forest-deep">
                Penilaian Kelompok &amp; Review Artefak
              </h1>
              <select
                value={activeClass?.id ?? ''}
                onChange={(e) => {
                  setActiveTeacherClassId(e.target.value);
                  setGroupIdx(0);
                }}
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
              {group?.finalTopicTitle ?? 'Belum ada kelompok terbentuk di kelas ini.'}
            </p>
          </div>
        </div>

        {/* Selector Kelompok */}
        <div className="flex items-center gap-2">
          <button
            disabled={classGroups.length === 0}
            onClick={() =>
              setGroupIdx((i) =>
                classGroups.length > 0 ? (i - 1 + classGroups.length) % classGroups.length : 0
              )
            }
            className="w-8 h-8 rounded-lg bg-cream hover:bg-sage disabled:opacity-40 flex items-center justify-center text-forest-deep"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <select
            value={safeIdx}
            onChange={(e) => setGroupIdx(Number(e.target.value))}
            disabled={classGroups.length === 0}
            className="bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-1.5 text-xs font-bold text-forest-deep"
          >
            {classGroups.length === 0 ? (
              <option value={0}>Belum ada kelompok</option>
            ) : (
              classGroups.map((g, i) => (
                <option key={g.id} value={i}>
                  {g.groupName} ({g.members.length}/4 murid)
                </option>
              ))
            )}
          </select>
          <button
            disabled={classGroups.length === 0}
            onClick={() =>
              setGroupIdx((i) => (classGroups.length > 0 ? (i + 1) % classGroups.length : 0))
            }
            className="w-8 h-8 rounded-lg bg-cream hover:bg-sage disabled:opacity-40 flex items-center justify-center text-forest-deep"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-ink-muted ml-1">
            {classGroups.length > 0 ? `${safeIdx + 1}/${classGroups.length}` : '0/0'}
          </span>
        </div>
      </header>

      {/* Main Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Artefak Review */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs */}
          <div className="h-11 bg-white border-b border-sage px-6 flex items-center gap-6 flex-shrink-0">
            {[
              { id: 'perencanaan', label: 'Perencanaan', icon: ClipboardList },
              { id: 'kode', label: 'Kode', icon: Code2 },
              { id: 'infografis', label: 'Infografis', icon: Palette },
              { id: 'output', label: 'Output', icon: Terminal },
            ].map((t) => {
              const Icon = t.icon;
              const act = reviewTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setReviewTab(t.id as typeof reviewTab)}
                  className={`h-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 border-b-2 transition-colors ${
                    act
                      ? 'text-forest-deep border-ambercta'
                      : 'text-ink-muted/60 border-transparent hover:text-forest-deep'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}

            <div className="ml-auto hidden xl:flex items-center gap-3 text-[10px] text-ink-muted">
              <span className="font-bold uppercase">Penulis:</span>
              {group?.members.slice(0, 2).map((m, idx) => {
                const prof = state.profiles.find((p) => p.id === m.studentId);
                return (
                  <span key={m.studentId} className="inline-flex items-center gap-1">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        idx === 0 ? 'bg-forest' : 'bg-teal-kemakom'
                      }`}
                    />
                    {prof?.fullName}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Tab Perencanaan */}
          {reviewTab === 'perencanaan' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="kemakom-card rounded-2xl p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-olive mb-3 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> {group?.groupName} &amp; Rotasi Roles
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {group?.members.map((m, idx) => {
                      const prof = state.profiles.find((p) => p.id === m.studentId);
                      return (
                        <div
                          key={m.studentId}
                          className={`flex items-center gap-3 p-3 rounded-xl border-l-4 ${
                            idx % 2 === 0
                              ? 'border-l-forest bg-sage/35'
                              : 'border-l-teal-kemakom bg-sage-mint/70'
                          }`}
                        >
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: prof?.avatarColor ?? '#2A4D2E' }}
                          >
                            {prof?.avatarInitials}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-forest-deep">{prof?.fullName}</p>
                            <span className="px-2 py-0.5 rounded-full bg-white text-forest-heading text-[10px] font-bold uppercase inline-flex items-center gap-1">
                              <Crown className="w-2.5 h-2.5 text-ambercta" /> {m.currentRole}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="kemakom-card rounded-2xl p-5 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-olive flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" /> Tema &amp; Topik
                  </p>
                  <p className="text-sm font-bold text-forest-deep">{state.themes[0]?.title}</p>
                  <p className="text-sm font-semibold text-teal-dark">{group?.finalTopicTitle}</p>
                </div>

                <div className="kemakom-card rounded-2xl p-5 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-olive flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" /> Pertanyaan Inti &amp; Hipotesis
                  </p>
                  {plan ? (
                    <>
                      <ul className="list-disc pl-5 text-sm font-semibold text-forest-deep space-y-1">
                        {plan.researchQuestions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-ink-muted pt-1">
                        <strong>Hipotesis Awal:</strong> {plan.initialHypothesis}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-ink-muted">Kelompok ini belum menyimpan rencana pra-investigasi.</p>
                  )}
                </div>

                <div className="kemakom-card rounded-2xl p-5 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-olive flex items-center gap-1.5">
                    <PenSquare className="w-3.5 h-3.5" /> Metode &amp; Ringkasan Peer Review
                  </p>
                  <p className="text-xs text-ink leading-relaxed">{plan?.dataMethod ?? '-'}</p>
                  <p className="text-xs text-teal-dark font-semibold pt-2">
                    Total Intra-group Peer Review terekam:{' '}
                    {state.peerReviews.filter((r) => r.groupId === group?.id).length}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab Kode + Komentar Inline */}
          {reviewTab === 'kode' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar forest-terminal p-5 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-lime-gold pb-2 border-b border-white/10">
                <span>File: {activePy?.fileName ?? 'analisis.py'}</span>
                <span className="text-[11px] text-white/60">Author Highlight Bands + Komentar Inline</span>
              </div>

              <div className="space-y-0.5">
                {codeLines.map((line, idx) => {
                  const ln = idx + 1;
                  const block = activePy?.authorBlocks?.find(
                    (b) => ln >= b.startLine && ln <= b.endLine
                  );
                  const isSecondAuthor =
                    block && group?.members[1] && block.authorId === group.members[1].studentId;
                  const inlineComments = (existingEval?.inlineComments ?? []).filter(
                    (c) => c.lineNumber === ln
                  );

                  return (
                    <div key={ln}>
                      <div
                        className={`px-3 py-0.5 rounded border-l-4 ${
                          isSecondAuthor
                            ? 'border-l-teal-kemakom bg-teal-kemakom/10'
                            : 'border-l-lime-kemakom bg-lime-kemakom/10'
                        }`}
                      >
                        <span className="inline-block w-7 text-right mr-3 text-lime-gold/40 select-none">
                          {ln}
                        </span>
                        <span className="text-[#EBF5EE] whitespace-pre-wrap">{line || ' '}</span>
                      </div>
                      {inlineComments.map((ic) => (
                        <div
                          key={ic.id}
                          className="ml-8 my-1.5 p-2.5 rounded-xl bg-ambercta/15 border border-ambercta/40 text-ambercta-yellow text-[11px]"
                        >
                          <strong>Pak Aris (Baris {ic.lineNumber}):</strong> {ic.comment}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Form Tambah Komentar Inline */}
              <form
                onSubmit={handleAddInlineComment}
                className="mt-4 p-3 rounded-xl bg-forest-terminalDark border border-lime-kemakom/30 flex flex-wrap items-center gap-2"
              >
                <span className="text-[11px] text-lime-gold font-bold">Baris:</span>
                <input
                  type="number"
                  min={1}
                  max={Math.max(codeLines.length, 1)}
                  value={commentLine}
                  onChange={(e) => setCommentLine(Number(e.target.value))}
                  className="w-16 bg-forest-terminal border border-lime-kemakom/40 rounded px-2 py-1 text-white"
                />
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tulis komentar inline untuk baris kode ini..."
                  className="flex-1 min-w-[200px] bg-forest-terminal border border-lime-kemakom/40 rounded px-3 py-1.5 text-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg kemakom-cta-btn text-[11px] inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Komentar
                </button>
              </form>
            </div>
          )}

          {/* Tab Infografis */}
          {reviewTab === 'infografis' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-sage/45 p-6">
              <div className="max-w-2xl mx-auto space-y-3">
                <div className="flex items-center justify-between text-xs bg-white px-4 py-2.5 rounded-xl border border-sage">
                  <span>
                    Privasi Publikasi: <strong className="text-forest-deep">{report?.visibility ?? 'draft'}</strong>
                  </span>
                  <span className="text-teal-dark font-bold">
                    {report?.privacyGatePassed ? '✓ Lolos Privacy Gate' : 'Belum dipublikasikan'}
                  </span>
                </div>
                {(report?.cells ?? []).map((cell) => {
                  const author = state.profiles.find((p) => p.id === cell.authorId);
                  const linked = cell.chartId
                    ? state.generatedCharts.find((c) => c.id === cell.chartId)
                    : undefined;
                  return (
                    <div key={cell.id} className="bg-white rounded-2xl p-5 border border-sage space-y-2">
                      <span className="px-2 py-0.5 rounded-full bg-sage text-forest-heading text-[9px] font-bold uppercase">
                        {cell.type} • {author?.fullName}
                      </span>
                      {linked ? (
                        <img src={linked.imageBase64} alt={linked.title} className="w-full rounded-xl" />
                      ) : (
                        <p className={cell.type === 'heading' ? 'font-display text-xl font-bold text-forest-deep' : 'text-sm text-ink'}>
                          {cell.content}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab Output */}
          {reviewTab === 'output' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
              <div className="forest-terminal-dark rounded-2xl p-4 font-mono text-xs whitespace-pre-wrap">
                {state.lastConsoleOutput[group?.id ?? ''] ?? 'Belum ada output eksekusi Pyodide.'}
              </div>
              {charts.map((ch) => (
                <div key={ch.id} className="kemakom-card rounded-2xl p-4 space-y-2">
                  <p className="font-bold text-sm text-forest-deep flex items-center gap-2">
                    <BarChart2 className="w-4 h-4 text-olive" /> {ch.title}
                  </p>
                  <img src={ch.imageBase64} alt={ch.title} className="w-full rounded-xl border border-sage" />
                  <p className="text-xs text-ink-muted">
                    <strong>Evaluasi Diagram (X.AD.10):</strong> {ch.prosJustification} | Kekurangan:{' '}
                    {ch.consJustification}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Panel Rubrik Penilaian */}
        <aside className="w-[340px] bg-white border-l border-lime-kemakom/25 flex flex-col overflow-y-auto custom-scrollbar flex-shrink-0">
          <div className="p-5 border-b border-sage space-y-3">
            <h3 className="font-display text-sm font-bold text-forest-deep flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-olive" /> Rubrik Berpikir Kritis
            </h3>

            {RUBRIC_META.map((crit, idx) => (
              <div
                key={crit.key}
                className="flex items-center justify-between bg-cream-soft border border-sage rounded-xl px-3.5 py-2.5"
              >
                <div className="pr-2">
                  <p className="text-xs font-bold text-forest-deep">{crit.key}</p>
                  <p className="text-[10px] text-ink-muted">{crit.desc}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scores[idx]}
                    onChange={(e) => handleScoreChange(idx, e.target.value)}
                    className="w-14 bg-white border border-lime-kemakom/50 rounded-lg py-1 text-center text-sm font-bold text-forest-deep focus:outline-none focus:border-forest"
                  />
                  <span className="text-[11px] text-ink-muted">/100</span>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between bg-sage-mint border border-teal-kemakom/35 rounded-xl px-4 py-3">
              <span className="text-xs font-bold text-forest-deep">Rata-rata Nilai</span>
              <div>
                <span className="font-display text-2xl font-bold text-teal-dark">{avg}</span>
                <span className="text-xs text-ink-muted"> / 100</span>
              </div>
            </div>
          </div>

          <div className="p-5 border-b border-sage space-y-3">
            <h3 className="font-display text-sm font-bold text-forest-deep flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-olive" /> Catatan &amp; Saran Kelompok
            </h3>
            <textarea
              rows={4}
              value={groupNote}
              onChange={(e) => setGroupNote(e.target.value)}
              placeholder="Catatan apresiasi & evaluasi..."
              className="w-full bg-cream border border-lime-kemakom/40 rounded-xl p-3 text-xs resize-none"
            />
            <textarea
              rows={2}
              value={improvementTip}
              onChange={(e) => setImprovementTip(e.target.value)}
              placeholder="Saran perbaikan spesifik..."
              className="w-full bg-cream border border-lime-kemakom/40 rounded-xl p-3 text-xs resize-none"
            />
          </div>

          <div className="p-5 space-y-3">
            {saveNotice && <p className="text-xs font-bold text-teal-dark">{saveNotice}</p>}
            <div className="flex gap-2.5">
              <button
                onClick={() => handleSave(false)}
                className="flex-1 py-2.5 rounded-xl border border-olive/40 text-forest-heading text-xs font-bold hover:bg-sage inline-flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" /> Simpan
              </button>
              <button
                onClick={() => handleSave(true)}
                className="flex-1 py-2.5 rounded-xl kemakom-cta-btn text-xs inline-flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Kirim Nilai
              </button>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
