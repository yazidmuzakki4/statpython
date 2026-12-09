'use client';

export interface PyodideExecutionResult {
  stdout: string;
  stderr: string;
  charts: string[]; // data:image/png;base64,...
  durationMs: number;
  error?: string;
}

interface PyodideInstance {
  loadPackage: (packages: string | string[]) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
  FS: {
    writeFile: (path: string, data: string, opts?: { encoding: string }) => void;
  };
  globals: {
    set: (name: string, value: unknown) => void;
    get: (name: string) => unknown;
  };
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_VERSION = '0.26.4';
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise: Promise<PyodideInstance> | null = null;
let packagesReady = false;

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (window.loadPyodide) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Gagal memuat skrip Pyodide dari CDN.')));
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Gagal memuat Pyodide. Pastikan koneksi internet tersedia.'));
    document.head.appendChild(script);
  });
}

const PYTHON_BOOTSTRAP = `
import sys, io, base64, types
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

# Override plt.show agar mengekspor gambar ke list global _captured_charts
_captured_charts = []

def _statpython_show(*args, **kwargs):
    for num in plt.get_fignums():
        fig = plt.figure(num)
        buf = io.BytesIO()
        fig.savefig(buf, format='png', dpi=130, bbox_inches='tight', facecolor='#FFFFFF')
        buf.seek(0)
        b64 = base64.b64encode(buf.read()).decode('utf-8')
        _captured_charts.append('data:image/png;base64,' + b64)
        buf.close()
    plt.close('all')

plt.show = _statpython_show

# Shim seaborn ringan berbasis matplotlib agar skrip sns.* di kelas X berjalan mulus
if 'seaborn' not in sys.modules:
    sns = types.ModuleType('seaborn')
    def _set_theme(*args, **kwargs):
        plt.rcParams['axes.edgecolor'] = '#CBD5E1'
        plt.rcParams['axes.grid'] = True
        plt.rcParams['grid.alpha'] = 0.25

    def _barplot(x=None, y=None, data=None, color='#2A4D2E', ax=None, **kwargs):
        target = ax if ax is not None else plt.gca()
        if data is not None and x is not None and y is not None:
            grouped = data.groupby(x, as_index=False)[y].mean(numeric_only=True)
            xs = grouped[x].astype(str)
            ys = grouped[y]
        else:
            xs, ys = x, y
        palette = ['#0D4035', '#2A4D2E', '#667F3B', '#9DB238', '#1DB9A1', '#F57B10']
        colors = [palette[i % len(palette)] for i in range(len(xs))]
        target.bar(xs, ys, color=colors)
        target.set_xlabel(str(x or ''))
        target.set_ylabel(str(y or ''))
        return target

    def _lineplot(x=None, y=None, data=None, ax=None, **kwargs):
        target = ax if ax is not None else plt.gca()
        if data is not None and x is not None and y is not None:
            target.plot(data[x], data[y], marker='o', color='#1DB9A1', linewidth=2.2)
        else:
            target.plot(x, y, marker='o', color='#1DB9A1', linewidth=2.2)
        target.set_xlabel(str(x or ''))
        target.set_ylabel(str(y or ''))
        return target

    def _histplot(data=None, x=None, bins=10, kde=False, ax=None, **kwargs):
        target = ax if ax is not None else plt.gca()
        vals = data[x] if (isinstance(data, pd.DataFrame) and x is not None) else data
        vals = pd.to_numeric(vals, errors='coerce').dropna()
        target.hist(vals, bins=bins, color='#9DB238', edgecolor='#093128', alpha=0.85)
        return target

    def _boxplot(x=None, y=None, data=None, ax=None, **kwargs):
        target = ax if ax is not None else plt.gca()
        if data is not None and x is not None and y is not None:
            groups = [g[y].dropna().values for _, g in data.groupby(x)]
            labels = [str(k) for k, _ in data.groupby(x)]
            target.boxplot(groups, labels=labels)
        else:
            target.boxplot(data)
        return target

    def _scatterplot(x=None, y=None, data=None, ax=None, **kwargs):
        target = ax if ax is not None else plt.gca()
        if data is not None and x is not None and y is not None:
            target.scatter(data[x], data[y], color='#0D4035', alpha=0.8)
        else:
            target.scatter(x, y, color='#0D4035', alpha=0.8)
        target.set_xlabel(str(x or ''))
        target.set_ylabel(str(y or ''))
        return target

    sns.set_theme = _set_theme
    sns.barplot = _barplot
    sns.lineplot = _lineplot
    sns.histplot = _histplot
    sns.boxplot = _boxplot
    sns.scatterplot = _scatterplot
    sys.modules['seaborn'] = sns
`;

export async function ensurePyodideReady(
  onProgress?: (statusText: string) => void
): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      onProgress?.('Mengunduh runtime Python (Pyodide)...');
      await loadScriptOnce(`${PYODIDE_CDN}pyodide.js`);
      if (!window.loadPyodide) {
        throw new Error('window.loadPyodide tidak tersedia.');
      }
      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_CDN });
      onProgress?.('Memuat paket numpy, pandas, dan matplotlib...');
      await pyodide.loadPackage(['numpy', 'pandas', 'matplotlib']);
      await pyodide.runPythonAsync(PYTHON_BOOTSTRAP);
      packagesReady = true;
      onProgress?.('Python siap digunakan');
      return pyodide;
    })();
  }
  return pyodidePromise;
}

export function isPyodideLoaded(): boolean {
  return packagesReady;
}

export async function executePythonInBrowser(
  code: string,
  csvFiles: { fileName: string; content: string }[],
  onProgress?: (statusText: string) => void
): Promise<PyodideExecutionResult> {
  const start = performance.now();
  try {
    const pyodide = await ensurePyodideReady(onProgress);

    for (const file of csvFiles) {
      pyodide.FS.writeFile(file.fileName, file.content, { encoding: 'utf8' });
    }

    pyodide.globals.set('_user_python_code', code);

    const runner = `
import sys, io, traceback
import matplotlib.pyplot as plt

_captured_charts.clear()
plt.close('all')

_out_buf = io.StringIO()
_err_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _out_buf, _err_buf

_exec_ns = {'__name__': '__main__'}
try:
    exec(_user_python_code, _exec_ns)
except Exception:
    traceback.print_exc()
finally:
    sys.stdout, sys.stderr = _old_out, _old_err

_result_stdout = _out_buf.getvalue()
_result_stderr = _err_buf.getvalue()
`;

    await pyodide.runPythonAsync(runner);

    const stdout = String(pyodide.globals.get('_result_stdout') ?? '');
    const stderr = String(pyodide.globals.get('_result_stderr') ?? '');
    const chartsProxy = pyodide.globals.get('_captured_charts') as { toJs?: () => string[] } | string[];
    const charts =
      chartsProxy && typeof (chartsProxy as { toJs?: () => string[] }).toJs === 'function'
        ? (chartsProxy as { toJs: () => string[] }).toJs()
        : Array.isArray(chartsProxy)
        ? chartsProxy
        : [];

    const durationMs = Math.round(performance.now() - start);
    return {
      stdout,
      stderr,
      charts,
      durationMs,
      error: stderr ? 'Terdapat galat pada eksekusi kode Python.' : undefined,
    };
  } catch (err) {
    const durationMs = Math.round(performance.now() - start);
    const msg = err instanceof Error ? err.message : 'Gagal menjalankan Python di browser.';
    return {
      stdout: '',
      stderr: msg,
      charts: [],
      durationMs,
      error: msg,
    };
  }
}
