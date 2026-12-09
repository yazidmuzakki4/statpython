'use client';

import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  BarChart2,
  CheckCircle2,
  CloudUpload,
  Code2,
  Eye,
  FileSpreadsheet,
  Lock,
  MessageSquare,
  Play,
  Plus,
  Save,
  Search,
  Send,
  Shield,
  Sparkles,
  Table2,
  Terminal,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { useStatPython } from '@/lib/store';
import {
  buildDefaultColumnConfigs,
  computeDescriptiveStats,
  maskPiiValue,
  parseCsvContent,
  serializeCsvContent,
  validateRowAgainstConfigs,
} from '@/lib/csvEngine';
import { executePythonInBrowser, isPyodideLoaded } from '@/lib/pyodide';
import { ArgumentTag, ColumnConfig, DataColumnType, PiiPolicy } from '@/types/statpython';

const ARG_TAG_LABELS: Record<ArgumentTag, string> = {
  evidence: 'Bukti Data',
  question: 'Pertanyaan',
  rebuttal: 'Sanggahan',
  consensus: 'Kesepakatan',
};

export default function WorkspacePage() {
  const {
    state,
    upsertWorkspaceFile,
    updateCsvColumnConfigs,
    setConsoleOutput,
    saveGeneratedChart,
    addDiscussionMessage,
  } = useStatPython();

  const group = state.groups.find((g) =>
    g.members.some((m) => m.studentId === state.activeStudentId)
  );
  const groupId = group?.id ?? '';
  const groupFiles = state.workspaceFiles.filter((f) => f.groupId === groupId);
  const csvFiles = groupFiles.filter((f) => f.fileType === 'csv');
  const pythonFiles = groupFiles.filter((f) => f.fileType === 'python');

  const [activePyFileName, setActivePyFileName] = useState(pythonFiles[0]?.fileName ?? 'analisis.py');
  const [selectedCsvName, setSelectedCsvName] = useState(csvFiles[0]?.fileName ?? 'forest_area.csv');
  const [outputTab, setOutputTab] = useState<'console' | 'grafik' | 'diskusi'>('console');
  const [saveLabel, setSaveLabel] = useState('Tersimpan otomatis');

  // Pyodide state
  const [isRunning, setIsRunning] = useState(false);
  const [pyStatus, setPyStatus] = useState(isPyodideLoaded() ? 'Python Siap' : 'Siap dijalankan');
  const [runtimeCharts, setRuntimeCharts] = useState<string[]>([]);
  const [execDuration, setExecDuration] = useState<number | null>(null);

  // Drawer Lab CSV (X.AD.1 - X.AD.7)
  const [showCsvLab, setShowCsvLab] = useState(false);
  const [csvSearch, setCsvSearch] = useState('');
  const [sortCol, setSortCol] = useState<string>('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedColKey, setSelectedColKey] = useState<string>('Deforestasi_Ribu_Ha');
  const [manualRowDraft, setManualRowDraft] = useState<Record<string, string>>({});
  const [manualRowError, setManualRowError] = useState<string>('');

  // Modal Ekspor Grafik + Kartu Evaluasi Diagram (X.AD.10)
  const [exportModalImg, setExportModalImg] = useState<string | null>(null);
  const [chartTitle, setChartTitle] = useState('Tren & Penyusutan Hutan Indonesia');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'scatter' | 'hist' | 'box'>('bar');
  const [prosNote, setProsNote] = useState('');
  const [consNote, setConsNote] = useState('');
  const [contradictionNote, setContradictionNote] = useState('');
  const [exportNotice, setExportNotice] = useState('');

  // Diskusi kelompok
  const [argTag, setArgTag] = useState<ArgumentTag>('evidence');
  const [discMsg, setDiscMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePyFile = pythonFiles.find((f) => f.fileName === activePyFileName) ?? pythonFiles[0];
  const activeCsvFile = csvFiles.find((f) => f.fileName === selectedCsvName) ?? csvFiles[0];

  const parsedCsv = useMemo(() => {
    if (!activeCsvFile) return { headers: [], rows: [] };
    return parseCsvContent(activeCsvFile.content);
  }, [activeCsvFile]);

  const colConfigs: ColumnConfig[] = useMemo(() => {
    if (!activeCsvFile) return [];
    if (activeCsvFile.columnConfigs && activeCsvFile.columnConfigs.length > 0) {
      return activeCsvFile.columnConfigs;
    }
    return buildDefaultColumnConfigs(parsedCsv.headers, parsedCsv.rows);
  }, [activeCsvFile, parsedCsv]);

  const activeColCfg = colConfigs.find((c) => c.key === selectedColKey) ?? colConfigs[0];

  const processedRows = useMemo(() => {
    const withIdx = parsedCsv.rows.map((r, i) => ({
      rowIndex: i + 1,
      row: r,
      validation: validateRowAgainstConfigs(r, colConfigs),
    }));

    const q = csvSearch.trim().toLowerCase();
    const filtered = q
      ? withIdx.filter((item) =>
          Object.values(item.row).some((val) => val.toLowerCase().includes(q))
        )
      : withIdx;

    if (!sortCol) return filtered;
    return [...filtered].sort((a, b) => {
      const va = a.row[sortCol] ?? '';
      const vb = b.row[sortCol] ?? '';
      const na = parseFloat(va);
      const nb = parseFloat(vb);
      const cmp =
        !isNaN(na) && !isNaN(nb) ? na - nb : va.localeCompare(vb, 'id');
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [parsedCsv.rows, colConfigs, csvSearch, sortCol, sortDir]);

  const validRowCount = processedRows.filter((r) => r.validation.isValid).length;
  const statsSummary = useMemo(
    () => computeDescriptiveStats(parsedCsv.rows, selectedColKey || parsedCsv.headers[0] || ''),
    [parsedCsv.rows, parsedCsv.headers, selectedColKey]
  );

  const handleCodeChange = (newCode: string) => {
    if (!activePyFile) return;
    setSaveLabel('Menyimpan...');
    upsertWorkspaceFile(groupId, activePyFile.fileName, 'python', newCode);
    setTimeout(() => setSaveLabel('Tersimpan otomatis'), 400);
  };

  const handleRunPython = async () => {
    if (!activePyFile) return;
    setIsRunning(true);
    setOutputTab('console');
    setPyStatus('Menjalankan...');

    const csvPayload = csvFiles.map((f) => ({ fileName: f.fileName, content: f.content }));
    const res = await executePythonInBrowser(activePyFile.content, csvPayload, (st) => setPyStatus(st));

    const combinedOut = [
      `>>> Menjalankan ${activePyFile.fileName}...`,
      res.stdout.trim(),
      res.stderr ? `\n[ERROR]\n${res.stderr.trim()}` : '',
      `\n>>> Selesai dalam ${(res.durationMs / 1000).toFixed(2)} detik (${res.charts.length} grafik dihasilkan)`,
    ]
      .filter(Boolean)
      .join('\n');

    setConsoleOutput(groupId, combinedOut);
    setRuntimeCharts(res.charts);
    setExecDuration(res.durationMs);
    setPyStatus('Python Siap');
    if (res.charts.length > 0 && !res.stderr) {
      setOutputTab('grafik');
    }
    setIsRunning(false);
  };

  const handleUploadCsv = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    const text = await f.text();
    const parsed = parseCsvContent(text);
    const cfgs = buildDefaultColumnConfigs(parsed.headers, parsed.rows);
    upsertWorkspaceFile(groupId, f.name, 'csv', text, cfgs);
    setSelectedCsvName(f.name);
    setShowCsvLab(true);
  };

  const handleAddPythonTab = () => {
    const idx = pythonFiles.length + 1;
    const name = `modul_${idx}.py`;
    upsertWorkspaceFile(
      groupId,
      name,
      'python',
      `import pandas as pd\ndf = pd.read_csv('${selectedCsvName}')\nprint(df.head())\n`
    );
    setActivePyFileName(name);
  };

  const handleUpdateColConfig = (patch: Partial<ColumnConfig>) => {
    if (!activeCsvFile || !activeColCfg) return;
    const updated = colConfigs.map((c) => (c.key === activeColCfg.key ? { ...c, ...patch } : c));
    updateCsvColumnConfigs(groupId, activeCsvFile.fileName, updated);
  };

  const handleAddManualRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCsvFile) return;
    const validation = validateRowAgainstConfigs(manualRowDraft, colConfigs);
    if (!validation.isValid) {
      const firstErr = Object.values(validation.cellErrors)[0];
      setManualRowError(`Data belum sesuai aturan kolom: ${firstErr}`);
      return;
    }
    setManualRowError('');
    const nextRows = [...parsedCsv.rows, manualRowDraft];
    const nextCsv = serializeCsvContent(parsedCsv.headers, nextRows);
    upsertWorkspaceFile(groupId, activeCsvFile.fileName, 'csv', nextCsv, colConfigs);
    setManualRowDraft({});
  };

  const handleFixCell = (rowIndex1Based: number, key: string, newVal: string) => {
    if (!activeCsvFile) return;
    const nextRows = parsedCsv.rows.map((r, i) =>
      i === rowIndex1Based - 1 ? { ...r, [key]: newVal } : r
    );
    upsertWorkspaceFile(
      groupId,
      activeCsvFile.fileName,
      'csv',
      serializeCsvContent(parsedCsv.headers, nextRows),
      colConfigs
    );
  };

  const handleExportChartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exportModalImg) return;
    saveGeneratedChart({
      groupId,
      title: chartTitle,
      chartType,
      imageBase64: exportModalImg,
      sourceScript: activePyFile?.fileName ?? 'analisis.py',
      prosJustification: prosNote,
      consJustification: consNote,
      contradictionResponse: contradictionNote,
      createdBy: state.activeStudentId,
    });
    setExportModalImg(null);
    setProsNote('');
    setConsNote('');
    setContradictionNote('');
    setExportNotice('Grafik dan catatannya berhasil dikirim ke halaman Presentasi!');
    setTimeout(() => setExportNotice(''), 4000);
  };

  const handleSendDiscussion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discMsg.trim()) return;
    addDiscussionMessage(groupId, argTag, discMsg.trim(), activePyFile?.fileName);
    setDiscMsg('');
  };

  const lineCount = (activePyFile?.content ?? '').split('\n').length;

  if (!group) {
    return (
      <AppShell mode="student" collapsed>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="kemakom-card rounded-3xl p-8 max-w-md text-center space-y-4">
            <Lock className="w-10 h-10 text-ambercta mx-auto" />
            <h2 className="font-display text-lg font-bold text-forest-deep">
              Ruang Kerja Kelompok Belum Tersedia
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Kamu belum resmi tergabung di dalam kelompok. Selesaikan dulu Langkah 2 (Pilih Kelompok) dan tunggu persetujuan gurumu.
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
      <header className="h-16 bg-white/90 border-b border-lime-kemakom/30 px-5 flex items-center justify-between flex-shrink-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-3 py-1 bg-sage text-forest-heading text-[10px] font-bold rounded-full uppercase flex-shrink-0">
            Ruang Kerja
          </span>
          <h1 className="font-display text-base lg:text-lg font-bold text-forest-deep truncate">
            {group?.finalTopicTitle ?? 'Analisis Penurunan Luas Hutan Indonesia'}
          </h1>
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-teal-dark font-medium ml-2">
            <span className="w-2 h-2 rounded-full bg-teal-kemakom" />
            {saveLabel}
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          {/* Kolaborator */}
          <div className="hidden sm:flex -space-x-2 mr-1">
            {group?.members.map((m) => {
              const prof = state.profiles.find((p) => p.id === m.studentId);
              return (
                <div
                  key={m.studentId}
                  title={`${prof?.fullName} (${m.currentRole})`}
                  className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ backgroundColor: prof?.avatarColor ?? '#2A4D2E' }}
                >
                  {prof?.avatarInitials}
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setShowCsvLab(true)}
            className="px-3.5 py-2 rounded-xl border border-olive/40 bg-sage-mint text-forest-heading text-xs font-bold hover:bg-sage inline-flex items-center gap-1.5"
          >
            <Table2 className="w-3.5 h-3.5" /> Lihat Tabel Data
          </button>

          <button
            onClick={() => activePyFile && handleCodeChange(activePyFile.content)}
            className="px-3.5 py-2 rounded-xl border border-lime-kemakom/40 bg-white text-ink text-xs font-semibold hover:bg-cream inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-olive" /> Simpan
          </button>

          <button
            onClick={handleRunPython}
            disabled={isRunning}
            className="px-4 py-2 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            {isRunning ? pyStatus : 'Jalankan Kode'}
          </button>
        </div>
      </header>

      {exportNotice && (
        <div className="bg-sage-mint border-b border-teal-kemakom/30 px-6 py-2 text-xs font-bold text-teal-dark flex items-center justify-between">
          <span>{exportNotice}</span>
          <button onClick={() => setExportNotice('')}>✕</button>
        </div>
      )}

      {/* 3-Panel Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Panel 1: File & Data */}
        <div className="w-[235px] bg-white border-r border-lime-kemakom/25 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-sage">
            <h3 className="text-[10px] font-bold text-olive uppercase tracking-widest mb-2.5">
              File &amp; Dataset
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleUploadCsv(e.target.files)}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-lime-kemakom/50 hover:border-forest bg-cream-soft hover:bg-sage/40 rounded-xl p-3.5 text-center transition-all"
            >
              <CloudUpload className="w-6 h-6 text-olive mx-auto mb-1.5" />
              <p className="text-xs font-bold text-forest-deep">Unggah File CSV</p>
              <p className="text-[10px] text-ink-muted mt-0.5">Otomatis terbaca di pandas</p>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
            <div>
              <p className="text-[10px] font-bold text-ink-muted uppercase tracking-widest mb-2">
                Dataset CSV ({csvFiles.length})
              </p>
              <div className="space-y-2">
                {csvFiles.map((f) => {
                  const rowCount = Math.max(f.content.trim().split('\n').length - 1, 0);
                  const active = f.fileName === selectedCsvName;
                  return (
                    <div
                      key={f.id}
                      onClick={() => setSelectedCsvName(f.fileName)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        active
                          ? 'bg-sage-mint border-teal-kemakom/50'
                          : 'bg-cream-soft border-sage hover:border-lime-kemakom'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-forest text-lime-gold flex items-center justify-center flex-shrink-0">
                          <FileSpreadsheet className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-forest-deep truncate">{f.fileName}</p>
                          <p className="text-[10px] text-ink-muted">{rowCount} baris</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCsvName(f.fileName);
                            setShowCsvLab(true);
                          }}
                          title="Buka Lab Tabel & Validasi"
                          className="p-1 text-olive hover:text-forest-deep"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-sage-lime/50 border border-lime-kemakom/40 text-[11px] space-y-1.5">
              <p className="font-bold text-forest-heading flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-ambercta" /> Cek Kualitas Data
              </p>
              <p className="text-ink-muted">
                Baris Valid: <strong className="text-teal-dark">{validRowCount}/{processedRows.length}</strong>
              </p>
              <button
                onClick={() => setShowCsvLab(true)}
                className="text-xs font-bold text-forest-deep underline"
              >
                Periksa Data &amp; Privasi →
              </button>
            </div>
          </div>
        </div>

        {/* Panel 2: Editor Python (Deep Forest Terminal) */}
        <div className="flex-1 flex flex-col min-w-0 forest-terminal">
          {/* Tab Bar */}
          <div className="h-10 border-b border-lime-kemakom/20 flex items-center px-3 gap-1 bg-forest-terminalDark flex-shrink-0">
            {pythonFiles.map((f) => {
              const isAct = f.fileName === activePyFile?.fileName;
              return (
                <button
                  key={f.id}
                  onClick={() => setActivePyFileName(f.fileName)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-mono transition-colors ${
                    isAct
                      ? 'bg-forest-terminal text-lime-gold border-b-2 border-ambercta font-semibold'
                      : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {f.fileName}
                </button>
              );
            })}
            <button
              onClick={handleAddPythonTab}
              title="Tambah file Python baru"
              className="ml-1 w-6 h-6 rounded flex items-center justify-center text-white/40 hover:text-lime-gold hover:bg-white/10"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <span className="ml-auto text-[10px] font-mono text-sage-mint/70 pr-2">
              {pyStatus}
            </span>
          </div>

          {/* Code Editor Area */}
          <div className="flex-1 flex overflow-hidden relative">
            {/* Line numbers */}
            <div className="w-11 py-4 pr-2 text-right font-mono text-[12px] leading-[1.6] text-lime-gold/40 bg-forest-terminalDark select-none overflow-hidden flex-shrink-0">
              {Array.from({ length: Math.max(lineCount, 20) }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <textarea
              value={activePyFile?.content ?? ''}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              className="flex-1 bg-forest-terminal text-[#EBF5EE] font-mono text-[13px] leading-[1.6] p-4 outline-none resize-none custom-scrollbar"
            />
          </div>

          {/* Status Bar */}
          <div className="h-7 border-t border-lime-kemakom/20 bg-forest-terminalDark px-4 flex items-center justify-between text-[10px] font-mono text-white/60 flex-shrink-0">
            <div className="flex items-center gap-4">
              <span>{lineCount} baris</span>
              <span>Python 3.12 (Browser)</span>
            </div>
            <div className="flex items-center gap-3">
              {execDuration !== null && <span>{(execDuration / 1000).toFixed(2)}s</span>}
              <span className="text-teal-kemakom">● UTF-8</span>
            </div>
          </div>
        </div>

        {/* Panel 3: Output Konsol, Grafik Pyodide, & Diskusi Kelompok */}
        <div className="w-[390px] bg-white border-l border-lime-kemakom/25 flex flex-col flex-shrink-0">
          <div className="h-10 border-b border-sage px-4 flex items-center gap-4 flex-shrink-0">
            {[
              { id: 'console', label: 'Konsol', icon: Terminal },
              {
                id: 'grafik',
                label: `Grafik (${runtimeCharts.length})`,
                icon: BarChart2,
              },
              {
                id: 'diskusi',
                label: `Diskusi (${state.discussions.filter((d) => d.groupId === groupId).length})`,
                icon: MessageSquare,
              },
            ].map((t) => {
              const Icon = t.icon;
              const act = outputTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setOutputTab(t.id as 'console' | 'grafik' | 'diskusi')}
                  className={`text-[11px] font-bold uppercase tracking-wider h-full inline-flex items-center gap-1.5 border-b-2 transition-colors ${
                    act
                      ? 'text-forest-deep border-ambercta'
                      : 'text-ink-muted/60 border-transparent hover:text-forest-deep'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab Konsol */}
          {outputTab === 'console' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar forest-terminal-dark p-4 font-mono text-xs whitespace-pre-wrap leading-relaxed">
              {state.lastConsoleOutput[groupId] ??
                '>>> Klik "Jalankan Kode" untuk menjalankan Python nyata di browser.'}
            </div>
          )}

          {/* Tab Grafik Asli Pyodide */}
          {outputTab === 'grafik' && (
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 bg-cream space-y-4">
              {runtimeCharts.length === 0 ? (
                <div className="kemakom-card rounded-2xl p-6 text-center space-y-2">
                  <BarChart2 className="w-8 h-8 text-olive mx-auto" />
                  <p className="text-xs font-bold text-forest-deep">Belum ada grafik dieksekusi</p>
                  <p className="text-[11px] text-ink-muted">
                    Klik <strong>Jalankan Kode</strong> untuk merender grafik matplotlib/seaborn dari skrip Python-mu.
                  </p>
                </div>
              ) : (
                runtimeCharts.map((imgSrc, idx) => (
                  <div key={idx} className="kemakom-card rounded-2xl p-3 space-y-3">
                    <img
                      src={imgSrc}
                      alt={`Grafik Python ${idx + 1}`}
                      className="w-full rounded-xl border border-sage bg-white"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-forest-deep">
                        Output Grafik #{idx + 1}
                      </span>
                      <button
                        onClick={() => {
                          setExportModalImg(imgSrc);
                          setChartTitle(`Grafik Analisis #${idx + 1} (${activePyFile?.fileName ?? ''})`);
                        }}
                        className="px-3 py-1.5 rounded-xl kemakom-cta-btn text-[11px]"
                      >
                        Ekspor ke Infografis →
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab Diskusi Terstruktur (Gillies Syarat 2 & 3) */}
          {outputTab === 'diskusi' && (
            <div className="flex-1 flex flex-col overflow-hidden bg-cream-soft">
              <div className="px-4 py-2.5 bg-sage-mint border-b border-teal-kemakom/25 text-[11px] text-teal-dark font-medium">
                <strong>Aturan Diskusi:</strong> Sampaikan pendapat dengan sopan dan sertakan bukti dari tabel atau grafik.
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
                {state.discussions
                  .filter((d) => d.groupId === groupId)
                  .map((d) => {
                    const author = state.profiles.find((p) => p.id === d.authorId);
                    return (
                      <div key={d.id} className="bg-white border border-sage rounded-xl p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-forest-deep">{author?.fullName}</span>
                          <span className="px-2 py-0.5 rounded-full bg-sage text-forest-heading text-[9px] font-bold">
                            {ARG_TAG_LABELS[d.argumentTag] ?? d.argumentTag}
                          </span>
                        </div>
                        <p className="text-ink leading-relaxed">{d.message}</p>
                        {d.linkedRef && (
                          <p className="text-[10px] font-mono text-olive">Ref: {d.linkedRef}</p>
                        )}
                      </div>
                    );
                  })}
              </div>
              <form onSubmit={handleSendDiscussion} className="p-3 border-t border-sage bg-white space-y-2">
                <select
                  value={argTag}
                  onChange={(e) => setArgTag(e.target.value as ArgumentTag)}
                  className="w-full bg-cream border border-lime-kemakom/40 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-forest-heading"
                >
                  <option value="evidence">[Bukti Data]</option>
                  <option value="question">[Pertanyaan Kritis]</option>
                  <option value="rebuttal">[Sanggahan Konstruktif]</option>
                  <option value="consensus">[Kesepakatan Kelompok]</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discMsg}
                    onChange={(e) => setDiscMsg(e.target.value)}
                    placeholder="Tulis argumen berbasis bukti..."
                    className="flex-1 bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-forest"
                  />
                  <button type="submit" className="px-3 py-2 rounded-xl kemakom-forest-btn text-xs">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* MODAL / DRAWER LAB TABEL CSV INTERAKTIF (11 ATP: X.AD.1 - X.AD.8) */}
      {showCsvLab && activeCsvFile && (
        <div className="fixed inset-0 z-50 bg-forest-deep/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-cream rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-lime-kemakom/50">
            <div className="px-6 py-4 bg-white border-b border-sage flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-forest-deep">
                  Tabel Data Interaktif — {activeCsvFile.fileName}
                </h2>
                <p className="text-xs text-ink-muted">
                  Periksa jenis data, lindungi data pribadi, tambahkan baris baru, urutkan, cari, dan lihat ringkasan angka.
                </p>
              </div>
              <button
                onClick={() => setShowCsvLab(false)}
                className="p-2 rounded-xl bg-cream hover:bg-sage text-forest-deep"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
              {/* Toolbar Search & Sort */}
              <div className="flex flex-wrap items-center gap-3 bg-white p-3.5 rounded-2xl border border-sage">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={csvSearch}
                    onChange={(e) => setCsvSearch(e.target.value)}
                    placeholder="Cari kata atau angka di tabel..."
                    className="w-full bg-cream border border-lime-kemakom/40 rounded-xl pl-9 pr-3 py-2 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-4 h-4 text-olive" />
                  <select
                    value={sortCol}
                    onChange={(e) => setSortCol(e.target.value)}
                    className="bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    <option value="">Urutkan berdasarkan...</option>
                    {parsedCsv.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                    className="px-3 py-2 rounded-xl bg-sage text-forest-heading text-xs font-bold uppercase"
                  >
                    {sortDir}
                  </button>
                </div>
                <div className="text-xs font-bold text-forest-deep ml-auto">
                  Valid: <span className="text-teal-dark">{validRowCount}</span> / {processedRows.length} baris
                </div>
              </div>

              {/* Tabel Data dengan Sorotan Anomali & Masking PII */}
              <div className="bg-white rounded-2xl border border-sage overflow-x-auto max-h-72 custom-scrollbar">
                <table className="w-full text-xs text-left">
                  <thead className="bg-forest text-white sticky top-0">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      {parsedCsv.headers.map((h) => {
                        const cfg = colConfigs.find((c) => c.key === h);
                        return (
                          <th
                            key={h}
                            onClick={() => setSelectedColKey(h)}
                            className={`px-3 py-2.5 cursor-pointer whitespace-nowrap ${
                              selectedColKey === h ? 'bg-olive text-ambercta-yellow' : ''
                            }`}
                          >
                            {h}{' '}
                            {cfg?.isPii && (
                              <span className="ml-1 px-1.5 py-0.5 bg-ambercta text-white text-[9px] rounded">
                                Rahasia
                              </span>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {processedRows.map(({ rowIndex, row, validation }) => (
                      <tr key={rowIndex} className="border-b border-sage/60 hover:bg-cream-soft">
                        <td className="px-3 py-2 font-mono text-ink-muted">{rowIndex}</td>
                        {parsedCsv.headers.map((h) => {
                          const cfg = colConfigs.find((c) => c.key === h);
                          const err = validation.cellErrors[h];
                          const rawVal = row[h] ?? '';
                          const displayVal = cfg?.isPii ? maskPiiValue(rawVal, cfg.piiPolicy) : rawVal;
                          return (
                            <td
                              key={h}
                              title={err ?? 'Klik untuk menyunting nilai sel'}
                              className={`px-3 py-2 whitespace-nowrap ${
                                err ? 'bg-red-50 text-red-700 font-bold' : ''
                              }`}
                            >
                              {err ? (
                                <div className="flex items-center gap-1.5">
                                  <AlertCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                                  <input
                                    defaultValue={rawVal}
                                    onBlur={(e) => handleFixCell(rowIndex, h, e.target.value)}
                                    className="w-24 bg-white border border-red-300 rounded px-1.5 py-0.5 text-xs text-red-800"
                                  />
                                </div>
                              ) : (
                                displayVal
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bawah: Inspektor Kolom + Tambah Manual + Statistika Deskriptif */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Inspektor Tipe, Validasi & PII */}
                {activeColCfg && (
                  <div className="bg-white rounded-2xl border border-sage p-4 space-y-3">
                    <h4 className="font-display font-bold text-sm text-forest-deep flex items-center gap-2">
                      <Shield className="w-4 h-4 text-teal-dark" /> Pengaturan Kolom: {activeColCfg.key}
                    </h4>
                    <div>
                      <label className="block text-[11px] font-bold text-ink-muted mb-1">
                        Jenis Data
                      </label>
                      <select
                        value={activeColCfg.dataType}
                        onChange={(e) =>
                          handleUpdateColConfig({ dataType: e.target.value as DataColumnType })
                        }
                        className="w-full bg-cream border border-lime-kemakom/40 rounded-lg px-2.5 py-1.5 text-xs"
                      >
                        <option value="string">Teks (String)</option>
                        <option value="integer">Angka Bulat (Integer)</option>
                        <option value="float">Angka Desimal (Float)</option>
                        <option value="date">Tanggal (Date)</option>
                        <option value="boolean">Ya / Tidak (Boolean)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-ink-muted mb-1">
                          Batas Minimum
                        </label>
                        <input
                          type="number"
                          value={activeColCfg.validationRules.min ?? ''}
                          onChange={(e) =>
                            handleUpdateColConfig({
                              validationRules: {
                                ...activeColCfg.validationRules,
                                min: e.target.value === '' ? undefined : Number(e.target.value),
                              },
                            })
                          }
                          className="w-full bg-cream border border-lime-kemakom/40 rounded-lg px-2 py-1 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-ink-muted mb-1">
                          Batas Maksimum
                        </label>
                        <input
                          type="number"
                          value={activeColCfg.validationRules.max ?? ''}
                          onChange={(e) =>
                            handleUpdateColConfig({
                              validationRules: {
                                ...activeColCfg.validationRules,
                                max: e.target.value === '' ? undefined : Number(e.target.value),
                              },
                            })
                          }
                          className="w-full bg-cream border border-lime-kemakom/40 rounded-lg px-2 py-1 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <label className="text-xs font-semibold flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={activeColCfg.isPii}
                          onChange={(e) =>
                            handleUpdateColConfig({
                              isPii: e.target.checked,
                              piiPolicy: e.target.checked ? 'mask' : 'show',
                            })
                          }
                        />
                        Data Pribadi / Rahasia
                      </label>
                      {activeColCfg.isPii && (
                        <select
                          value={activeColCfg.piiPolicy}
                          onChange={(e) =>
                            handleUpdateColConfig({ piiPolicy: e.target.value as PiiPolicy })
                          }
                          className="bg-sage-mint border border-teal-kemakom/40 rounded-lg px-2 py-1 text-[11px] font-bold text-teal-dark"
                        >
                          <option value="mask">Samarkan (***)</option>
                          <option value="exclude">Sembunyikan</option>
                          <option value="show">Tampilkan Asli</option>
                        </select>
                      )}
                    </div>
                  </div>
                )}

                {/* Ringkasan Angka */}
                <div className="bg-white rounded-2xl border border-sage p-4 space-y-3">
                  <h4 className="font-display font-bold text-sm text-forest-deep">
                    Ringkasan Angka: {statsSummary.column}
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-cream">
                      <span className="text-[10px] text-ink-muted block">Terisi / Kosong</span>
                      <strong className="text-forest-deep">
                        {statsSummary.validCount} / {statsSummary.nullCount} kosong
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-cream">
                      <span className="text-[10px] text-ink-muted block">Terkecil / Terbesar</span>
                      <strong className="text-forest-deep">
                        {statsSummary.min ?? '-'} / {statsSummary.max ?? '-'}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sage-mint">
                      <span className="text-[10px] text-teal-dark block">Rata-rata (Mean)</span>
                      <strong className="text-teal-dark">{statsSummary.mean ?? '-'}</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sage-lime">
                      <span className="text-[10px] text-forest-heading block">Nilai Tengah (Median)</span>
                      <strong className="text-forest-deep">{statsSummary.median ?? '-'}</strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    <strong>Nilai Paling Sering Muncul:</strong> {statsSummary.mode ?? '-'}
                  </p>
                </div>

                {/* Form Entri Baris Manual */}
                <form onSubmit={handleAddManualRow} className="bg-white rounded-2xl border border-sage p-4 space-y-2.5">
                  <h4 className="font-display font-bold text-sm text-forest-deep">
                    Tambah Data Secara Manual
                  </h4>
                  <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto custom-scrollbar pr-1">
                    {parsedCsv.headers.slice(0, 6).map((h) => (
                      <input
                        key={h}
                        type="text"
                        placeholder={h}
                        value={manualRowDraft[h] ?? ''}
                        onChange={(e) =>
                          setManualRowDraft((d) => ({ ...d, [h]: e.target.value }))
                        }
                        className="bg-cream border border-lime-kemakom/40 rounded-lg px-2 py-1.5 text-[11px]"
                      />
                    ))}
                  </div>
                  {manualRowError && (
                    <p className="text-[11px] font-bold text-red-600">{manualRowError}</p>
                  )}
                  <button type="submit" className="w-full py-2 rounded-xl kemakom-forest-btn text-xs">
                    + Validasi &amp; Tambah Baris
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EKSPOR GRAFIK + KARTU EVALUASI DIAGRAM (X.AD.10) */}
      {exportModalImg && (
        <div className="fixed inset-0 z-50 bg-forest-deep/55 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleExportChartSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-lime-kemakom/50 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-forest-deep">
                Catatan Grafik Sebelum Dipasang ke Presentasi
              </h3>
              <button type="button" onClick={() => setExportModalImg(null)} className="text-sm font-bold">
                ✕
              </button>
            </div>
            <p className="text-xs text-ink-muted">
              Lengkapi catatan singkat ini agar teman dan guru memahami pilihan grafik kelompokmu.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold mb-1">Judul Grafik</label>
                <input
                  required
                  value={chartTitle}
                  onChange={(e) => setChartTitle(e.target.value)}
                  className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Jenis Diagram</label>
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value as typeof chartType)}
                  className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="bar">Bar Chart (Batang)</option>
                  <option value="line">Line Chart (Garis)</option>
                  <option value="pie">Pie Chart (Lingkaran)</option>
                  <option value="hist">Histogram</option>
                  <option value="box">Boxplot</option>
                  <option value="scatter">Scatter Plot</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Mengapa jenis diagram ini cocok untuk datamu?
              </label>
              <input
                required
                value={prosNote}
                onChange={(e) => setProsNote(e.target.value)}
                placeholder="Contoh: Diagram batang memudahkan perbandingan besaran antar pulau..."
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Apa kekurangan atau hal yang belum terlihat dari diagram ini?
              </label>
              <input
                required
                value={consNote}
                onChange={(e) => setConsNote(e.target.value)}
                placeholder="Contoh: Belum memperlihatkan perubahan angka dari tahun ke tahun..."
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Apa kesimpulan grafik ini dibanding dugaan awal kelompokmu?
              </label>
              <textarea
                required
                rows={2}
                value={contradictionNote}
                onChange={(e) => setContradictionNote(e.target.value)}
                placeholder="Apa bukti grafik ini terhadap klaim awal?"
                className="w-full bg-cream border border-lime-kemakom/40 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setExportModalImg(null)}
                className="px-4 py-2 rounded-xl border border-sage text-xs font-bold"
              >
                Batal
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl kemakom-cta-btn text-xs inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Simpan &amp; Ekspor ke Infografis
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
