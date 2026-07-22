import { useEffect } from 'react';
import { Box, ExternalLink } from 'lucide-react';
import { useI18n } from '../../i18n/i18n';

/**
 * ARDOC – 3D-Modell-Viewer (R9).
 * - .glb/.gltf → <model-viewer> (Google, per CDN nachgeladen), drehbar.
 * - Sketchfab-Link → eingebettetes iframe.
 * - sonst → Link zum Modell.
 */
let mvLoading = false;
function ensureModelViewer() {
  if (mvLoading || typeof document === 'undefined') return;
  if (customElements && customElements.get && customElements.get('model-viewer')) return;
  mvLoading = true;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
  document.head.appendChild(s);
}

function sketchfabEmbed(url) {
  const m = url.match(/([0-9a-f]{32})/i);
  return m ? `https://sketchfab.com/models/${m[1]}/embed?autospin=0.3&ui_theme=dark` : null;
}

export default function Model3D({ url, compact = false }) {
  const { t } = useI18n();
  if (!url) return null;
  const lower = url.toLowerCase();
  const isModel = lower.endsWith('.glb') || lower.endsWith('.gltf');
  const sfEmbed = lower.includes('sketchfab.com') ? sketchfabEmbed(url) : null;

  useEffect(() => { if (isModel) ensureModelViewer(); }, [isModel]);

  const Header = (
    <div className="flex items-center gap-2.5 mb-3">
      <Box size={16} className="text-terracotta" />
      <h3 className="font-serif text-base text-waldboden">{t('model.title')}</h3>
    </div>
  );

  if (isModel) {
    return (
      <div className="card p-5">
        {Header}
        {/* eslint-disable-next-line react/no-unknown-property */}
        <model-viewer
          src={url}
          camera-controls=""
          auto-rotate=""
          ar=""
          ar-modes="webxr scene-viewer quick-look"
          ar-scale="auto"
          xr-environment=""
          touch-action="pan-y"
          style={{ width: '100%', height: compact ? '220px' : '320px', background: '#F7F4F0', borderRadius: '12px' }}
        >
          {/* eslint-disable-next-line react/no-unknown-property */}
          <button slot="ar-button" style={{ position: 'absolute', bottom: '12px', right: '12px' }} className="inline-flex items-center gap-1.5 text-xs font-medium bg-terracotta text-white px-3 py-1.5 rounded-full shadow-lg">
            <Box size={13} /> {t('model.ar')}
          </button>
        </model-viewer>
        <p className="mt-2 text-xs text-stein/50">{t('model.arHint')}</p>
      </div>
    );
  }

  if (sfEmbed) {
    return (
      <div className="card p-5">
        {Header}
        <div className="rounded-xl overflow-hidden" style={{ aspectRatio: '16/10' }}>
          <iframe title="3D-Modell" src={sfEmbed} allow="autoplay; fullscreen; xr-spatial-tracking"
            allowFullScreen style={{ width: '100%', height: '100%', border: 0 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="card p-5">
      {Header}
      <a href={url} target="_blank" rel="noreferrer"
        className="inline-flex items-center gap-2 text-sm font-medium text-terracotta hover:text-terracotta-700">
        <ExternalLink size={15} /> {t('model.view')}
      </a>
    </div>
  );
}
