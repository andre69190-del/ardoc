import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { Sparkles, Copy, CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import db from '../../db';
import { isAnyAiAvailable, generateText } from '../../lib/cloudAi';
import { useI18n } from '../../i18n/i18n';

const today = () => new Date().toISOString().slice(0, 10);
const day = (s) => (s || '').slice(0, 10);

function aggregate(finds, lang) {
  const byType = {}, byMat = {}, byEp = {};
  for (const f of finds) {
    if (f.findType) byType[f.findType] = (byType[f.findType] || 0) + 1;
    if (f.material) byMat[f.material] = (byMat[f.material] || 0) + 1;
    if (f.epoch) byEp[f.epoch] = (byEp[f.epoch] || 0) + 1;
  }
  const top = (m) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([k, v]) => `${k} (${v})`).join(', ') || '–';
  const L = lang === 'en';
  return [
    `${L ? 'Finds today' : 'Funde heute'}: ${finds.length}`,
    `${L ? 'Types' : 'Fundtypen'}: ${top(byType)}`,
    `${L ? 'Materials' : 'Materialien'}: ${top(byMat)}`,
    `${L ? 'Epochs' : 'Epochen'}: ${top(byEp)}`,
  ].join('\n');
}

export default function DailySummary() {
  const { t, lang } = useI18n();
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const finds = useLiveQuery(() => db.finds.toArray(), [], []);
  const diary = useLiveQuery(() => db.diaryEntries.toArray(), [], []);

  const d = today();
  const todaysFinds = (finds || []).filter((f) => day(f.findDate) === d || day(f.createdAt) === d);
  const todaysDiary = (diary || []).filter((e) => day(e.date) === d || day(e.createdAt) === d);

  if (!isAnyAiAvailable()) {
    return (
      <div className="card p-4 mb-5 flex items-center gap-2 flex-wrap text-xs text-stein/60">
        <Sparkles size={14} className="text-stein/40" />
        {t('daysum.offHint')}
        <Link to="/settings" className="inline-flex items-center gap-1 text-terracotta hover:text-terracotta-700 font-medium">
          <SettingsIcon size={12} /> {t('photoai.enable')}
        </Link>
      </div>
    );
  }

  const run = async () => {
    setBusy(true); setCopied(false); setText('');
    try {
      const data = aggregate(todaysFinds, lang);
      const notes = todaysDiary.map((e) => [e.activities, e.problems, e.weather && `Wetter: ${e.weather}`]
        .filter(Boolean).join('. ')).filter(Boolean).join('\n');
      const block = data + (notes ? `\n${lang === 'en' ? 'Diary' : 'Tagebuch'}:\n${notes}` : '');
      const prompt = lang === 'en'
        ? `Write a brief, factual daily excavation summary (2–3 sentences) from this data. Do not invent anything.\n\n${block}`
        : `Schreibe eine kurze, sachliche Tageszusammenfassung der Grabung (2–3 Sätze) aus diesen Daten. Erfinde nichts.\n\n${block}`;
      const out = await generateText(prompt, lang);
      setText((out || '').trim() || t('daysum.failed'));
    } catch {
      setText(t('daysum.failed'));
    } finally {
      setBusy(false);
    }
  };

  const noData = todaysFinds.length === 0 && todaysDiary.length === 0;

  return (
    <div className="card p-5 mb-5">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5">
          <Sparkles size={16} className="text-terracotta" />
          <h3 className="font-serif text-base text-waldboden">{t('daysum.title')}</h3>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={busy || noData}
          className="btn-secondary text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          {busy ? t('daysum.busy') : t('daysum.generate')}
        </button>
      </div>
      <p className="text-xs text-stein/55">
        {noData ? t('daysum.empty') : t('daysum.sub').replace('{n}', todaysFinds.length)}
      </p>
      {text && (
        <div className="mt-3 rounded-xl bg-sand-50/60 p-3">
          <p className="text-sm text-waldboden whitespace-pre-line leading-relaxed">{text}</p>
          <button
            type="button"
            onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); }}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:text-terracotta-700"
          >
            {copied ? <><CheckCircle2 size={13} /> {t('daysum.copied')}</> : <><Copy size={13} /> {t('daysum.copy')}</>}
          </button>
          <p className="mt-1 text-[10px] text-stein/40">{t('daysum.disclaimer')}</p>
        </div>
      )}
    </div>
  );
}
