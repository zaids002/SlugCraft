import { useMemo, useState } from 'react';
import { generateSlug, generateBatchSlugs } from './core/slugEngine';
import { evaluateSeoScore } from './core/seoValidator';
import Toast from './components/Toast';
import './App.css';

export default function App() {
  const [mode, setMode] = useState('single'); // 'single' | 'batch'
  const [input, setInput] = useState('How to Build a Fast REST API in Node.js — 2026 Guide!');
  const [domain, setDomain] = useState('https://yoursite.com/blog/');
  const [separator, setSeparator] = useState('-');
  const [lowercase, setLowercase] = useState(true);
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [maxLength, setMaxLength] = useState(60);
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [toast, setToast] = useState('');

  const options = useMemo(
    () => ({
      separator,
      lowercase,
      removeStopWords,
      maxLength: Number(maxLength) || 0,
      prefix,
      suffix
    }),
    [separator, lowercase, removeStopWords, maxLength, prefix, suffix]
  );

  const singleSlug = useMemo(() => generateSlug(input, options), [input, options]);
  const seo = useMemo(() => evaluateSeoScore(singleSlug, separator), [singleSlug, separator]);
  const batchRows = useMemo(
    () => (mode === 'batch' ? generateBatchSlugs(input, options) : []),
    [mode, input, options]
  );

  const normalizedDomain = domain.endsWith('/') ? domain : `${domain}/`;
  const fullUrl = `${normalizedDomain}${singleSlug}`;

  const copyText = async (text, label = 'Copied') => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setToast(label);
  };

  const downloadFile = (content, filename, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Exported ${filename}`);
  };

  const exportBatch = (format) => {
    if (!batchRows.length) return;
    if (format === 'json') {
      downloadFile(JSON.stringify(batchRows, null, 2), 'slugcraft-export.json', 'application/json');
    } else {
      const escapeCsv = (v) => `"${String(v).replace(/"/g, '""')}"`;
      const csv = [
        'input,slug',
        ...batchRows.map((r) => `${escapeCsv(r.input)},${escapeCsv(r.slug)}`)
      ].join('\n');
      downloadFile(csv, 'slugcraft-export.csv', 'text/csv;charset=utf-8;');
    }
  };

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode === 'batch') {
      setInput(
        [
          'How to Build a Fast REST API in Node.js',
          'Café Menu & Pricing Guide',
          'How to Build a Fast REST API in Node.js'
        ].join('\n')
      );
    } else {
      setInput('How to Build a Fast REST API in Node.js — 2026 Guide!');
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>SlugCraft</h1>
          <p className="subtitle">Client-side URL slug &amp; permalink studio</p>
        </div>
        <div className="segmented" role="tablist">
          <button
            className={mode === 'single' ? 'active' : ''}
            onClick={() => switchMode('single')}
          >
            Single
          </button>
          <button
            className={mode === 'batch' ? 'active' : ''}
            onClick={() => switchMode('batch')}
          >
            Batch
          </button>
        </div>
      </header>

      <section className="controls">
        <div className="control-group">
          <label>Separator</label>
          <div className="chips">
            {['-', '_', '.', '/'].map((sep) => (
              <button
                key={sep}
                className={separator === sep ? 'chip active' : 'chip'}
                onClick={() => setSeparator(sep)}
              >
                {sep}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label htmlFor="maxLen">Max Length: {maxLength || 'Off'}</label>
          <input
            id="maxLen"
            type="range"
            min="0"
            max="120"
            step="5"
            value={maxLength}
            onChange={(e) => setMaxLength(Number(e.target.value))}
          />
        </div>

        <div className="control-group toggles">
          <label className="check">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
            />
            Lowercase
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={removeStopWords}
              onChange={(e) => setRemoveStopWords(e.target.checked)}
            />
            Strip stop words
          </label>
        </div>

        <div className="control-group affixes">
          <input
            type="text"
            placeholder="Prefix (e.g. v2-)"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
          />
          <input
            type="text"
            placeholder="Suffix (e.g. -guide)"
            value={suffix}
            onChange={(e) => setSuffix(e.target.value)}
          />
        </div>
      </section>

      <main className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>{mode === 'single' ? 'Title / Raw Text' : 'Batch Titles (one per line)'}</h2>
            <button className="ghost" onClick={() => setInput('')}>Clear</button>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={mode === 'single' ? 5 : 10}
            placeholder={
              mode === 'single'
                ? 'Paste a headline, article title, or phrase...'
                : 'Paste one title per line...'
            }
          />
          <div className="meta-row">
            <label className="domain-input">
              Base URL
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              />
            </label>
          </div>
        </section>

        <section className="panel">
          {mode === 'single' ? (
            <>
              <div className="panel-head">
                <h2>Output &amp; SEO Check</h2>
                <span className={`badge score-${seo.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {seo.score}/100 · {seo.label}
                </span>
              </div>

              <div className="url-box">
                <span className="url-muted">{normalizedDomain}</span>
                <span className="url-slug">{singleSlug || 'your-slug-here'}</span>
              </div>

              <div className="actions">
                <button className="primary" onClick={() => copyText(singleSlug, 'Slug copied')}>
                  Copy Slug
                </button>
                <button onClick={() => copyText(fullUrl, 'Full URL copied')}>
                  Copy URL
                </button>
                <button
                  onClick={() =>
                    copyText(`[${input.trim() || singleSlug}](${fullUrl})`, 'Markdown copied')
                  }
                >
                  Copy Markdown
                </button>
              </div>

              <ul className="checks">
                {seo.checks.map((c) => (
                  <li key={c.text} className={c.pass ? 'pass' : 'fail'}>
                    <span>{c.pass ? '✓' : '!'}</span> {c.text}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div className="panel-head">
                <h2>Batch Results ({batchRows.length})</h2>
                <div className="actions compact">
                  <button onClick={() => exportBatch('csv')}>Export CSV</button>
                  <button onClick={() => exportBatch('json')}>Export JSON</button>
                </div>
              </div>

              <div className="batch-list">
                {batchRows.map((row, idx) => (
                  <div className="batch-row" key={`${row.slug}-${idx}`}>
                    <div className="batch-text">
                      <div className="batch-input">{row.input}</div>
                      <div className="batch-slug">{row.slug || '—'}</div>
                    </div>
                    <button
                      className="ghost"
                      onClick={() => copyText(row.slug, 'Row slug copied')}
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <Toast message={toast} onDone={() => setToast('')} />
    </div>
  );
}