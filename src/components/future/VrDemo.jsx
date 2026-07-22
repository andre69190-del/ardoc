import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Upload, Pencil } from 'lucide-react';

/* ─── Keramikprofil-SVG Placeholder ──────────────────── */
function CeramicProfileSvg() {
  return (
    <svg viewBox="0 0 200 280" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      {/* Hintergrund */}
      <rect width="200" height="280" fill="#FAF7F2" rx="4" />

      {/* Raster */}
      <defs>
        <pattern id="profile-grid" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E8E2DA" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="200" height="280" fill="url(#profile-grid)" />

      {/* Mittellinie (Symmetrieachse) */}
      <line x1="100" y1="20" x2="100" y2="260" stroke="#C75B39" strokeWidth="0.8" strokeDasharray="4,2" />

      {/* Keramikprofil – linke Hälfte (Außenansicht) */}
      <path
        d="M 100,40 L 100,45 Q 90,46 80,50 Q 68,56 65,70 L 62,90 Q 60,110 60,130
           Q 60,160 62,180 Q 64,200 70,220 Q 76,236 85,245 L 100,250"
        fill="none"
        stroke="#3D2B1F"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Keramikprofil – rechte Hälfte (Schnitt/Querschnitt) */}
      <path
        d="M 100,40 L 100,45 Q 108,46 115,48 L 117,50 L 115,52
           Q 112,55 110,70 L 108,90 Q 107,110 107,130
           Q 107,160 108,180 Q 110,200 113,220 Q 116,236 112,245 L 100,250"
        fill="#D4A084"
        fillOpacity="0.3"
        stroke="#3D2B1F"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Schraffur im Querschnitt */}
      {[60, 80, 100, 120, 140, 160, 180, 200, 220].map((y) => (
        <line
          key={y}
          x1="104"
          y1={y}
          x2="112"
          y2={y - 4}
          stroke="#8B7355"
          strokeWidth="0.5"
          opacity="0.5"
        />
      ))}

      {/* Rand-Detail (oben, verdickt) */}
      <circle cx="100" cy="42" r="2" fill="#3D2B1F" />

      {/* Maßangaben */}
      <text x="40" y="150" fontSize="7" fill="#8B8680" textAnchor="middle" transform="rotate(-90,40,150)">
        18,5 cm
      </text>
      <text x="100" y="270" fontSize="7" fill="#8B8680" textAnchor="middle">
        Rdm. 22 cm
      </text>

      {/* Legende */}
      <text x="10" y="20" fontSize="6" fill="#8B8680">Profil / M 1:2</text>
    </svg>
  );
}

/* ─── Three.js 3D Vase Viewer ────────────────────────── */
function ThreeViewer() {
  const mountRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    let renderer, scene, camera;

    const init = async () => {
      try {
        const THREE = await import('three');
        if (!mounted || !mountRef.current) return;

        const container = mountRef.current;
        const width = container.clientWidth;
        const height = container.clientHeight;

        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0xfaf7f2);

        // Camera
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 2, 5);
        camera.lookAt(0, 1, 0);

        // Renderer
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Lights
        const ambient = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambient);
        const directional = new THREE.DirectionalLight(0xffffff, 0.8);
        directional.position.set(3, 5, 4);
        scene.add(directional);

        // Grid floor
        const grid = new THREE.GridHelper(6, 12, 0xe8e2da, 0xe8e2da);
        scene.add(grid);

        // Vase shape (LatheGeometry from profile)
        const points = [];
        points.push(new THREE.Vector2(0.0, 0.0));
        points.push(new THREE.Vector2(0.6, 0.0));
        points.push(new THREE.Vector2(0.7, 0.05));
        points.push(new THREE.Vector2(0.75, 0.15));
        points.push(new THREE.Vector2(0.8, 0.4));
        points.push(new THREE.Vector2(0.82, 0.7));
        points.push(new THREE.Vector2(0.8, 1.0));
        points.push(new THREE.Vector2(0.75, 1.3));
        points.push(new THREE.Vector2(0.65, 1.6));
        points.push(new THREE.Vector2(0.5, 1.85));
        points.push(new THREE.Vector2(0.4, 2.0));
        points.push(new THREE.Vector2(0.38, 2.1));
        points.push(new THREE.Vector2(0.42, 2.2));
        points.push(new THREE.Vector2(0.45, 2.25));
        points.push(new THREE.Vector2(0.44, 2.3));
        points.push(new THREE.Vector2(0.4, 2.32));

        const geometry = new THREE.LatheGeometry(points, 32);
        const material = new THREE.MeshStandardMaterial({
          color: 0xc75b39,
          roughness: 0.7,
          metalness: 0.05,
        });
        const vase = new THREE.Mesh(geometry, material);
        scene.add(vase);

        // Animate
        const animate = () => {
          if (!mounted) return;
          animRef.current = requestAnimationFrame(animate);
          vase.rotation.y += 0.005;
          renderer.render(scene, camera);
        };
        animate();
      } catch (err) {
        console.warn('Three.js loading failed:', err);
      }
    };

    init();

    return () => {
      mounted = false;
      if (animRef.current) cancelAnimationFrame(animRef.current);
      if (renderer) {
        renderer.dispose();
        if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
          mountRef.current.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-[280px] rounded-xl overflow-hidden bg-kalkstein"
    />
  );
}

/* ─── Haupt-Komponente ───────────────────────────────── */
export default function VrDemo() {
  const [threeLoaded, setThreeLoaded] = useState(false);

  return (
    <div className="space-y-6">
      {/* ── 3D / VR Section ──────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
            <Box size={20} className="text-info" />
          </div>
          <div>
            <h3 className="font-serif text-lg text-waldboden">3D-Dokumentation & VR</h3>
            <p className="text-xs text-success font-medium">Ansicht umgesetzt · Photogrammetrie geplant</p>
          </div>
        </div>

        {/* 3D Viewer */}
        {!threeLoaded ? (
          <div className="w-full h-[280px] rounded-xl bg-sand-50 flex flex-col items-center justify-center gap-3">
            <Box size={36} className="text-stein/30" />
            <p className="text-sm text-stein/50">3D-Modell einer römischen Vase</p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setThreeLoaded(true)}
              className="btn-secondary text-xs"
            >
              3D-Ansicht laden
            </motion.button>
          </div>
        ) : (
          <ThreeViewer />
        )}

        <div className="mt-4 space-y-2">
          <p className="text-sm text-stein/70 leading-relaxed">
            <span className="font-semibold text-success">Bereits in ARDOC:</span> Vorhandene 3D-Modelle
            (glTF) lassen sich drehbar und per AR/VR (WebXR) in echter Größe ansehen.
          </p>
          <p className="text-sm text-stein/70 leading-relaxed">
            <span className="font-semibold text-waldboden">Geplant:</span> Automatische 3D-Rekonstruktion
            aus Multi-Angle-Fotos (Photogrammetrie) – rechenintensiv, daher über eine externe Pipeline.
          </p>
          <p className="text-sm text-stein/70 leading-relaxed">
            VR-Anwendungen für Lehre und Museumsbesucher – virtuelle Grabungstouren
            und interaktive Fundexploration.
          </p>
        </div>
      </motion.div>

      {/* ── Digitale Zeichnungen Section ─────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-bernstein/10 flex items-center justify-center">
            <Pencil size={20} className="text-bernstein" />
          </div>
          <div>
            <h3 className="font-serif text-lg text-waldboden">Digitale Zeichnungen</h3>
            <p className="text-xs text-success font-medium">Umgesetzt</p>
          </div>
        </div>

        <p className="text-sm text-stein/70 mb-5 leading-relaxed">
          <span className="font-medium text-success">Bereits in ARDOC:</span> Archäologische Hand- und
          Profilzeichnungen können direkt in der App hochgeladen und mit dem Fund verknüpft werden
          (Profilzeichnungen von Keramikrändern sind essenziell für die Datierung). Geplant ergänzend:
          KI-gestützte Erkennung von Randformen (Dragendorff/Niederbieber).
        </p>

        {/* Mockup Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Upload-Bereich */}
          <div className="border-2 border-dashed border-sand-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 bg-sand-50/50 min-h-[200px]">
            <div className="w-12 h-12 rounded-xl bg-bernstein/10 flex items-center justify-center">
              <Upload size={20} className="text-bernstein" />
            </div>
            <p className="text-sm font-medium text-waldboden">Zeichnung hochladen</p>
            <p className="text-xs text-stein/40 text-center">
              Foto oder Scan einer Profilzeichnung<br />
              JPG, PNG oder PDF
            </p>
            <button className="btn-secondary text-xs mt-2 cursor-not-allowed opacity-60" disabled>
              Datei auswählen
            </button>
          </div>

          {/* Profilzeichnung Vorschau */}
          <div className="rounded-xl overflow-hidden border border-sand-100 bg-kalkstein min-h-[200px]">
            <CeramicProfileSvg />
          </div>
        </div>

        <p className="text-sm text-stein/70 mt-4 leading-relaxed">
          <span className="font-semibold text-waldboden">Kombiniert mit KI:</span> Automatische
          Erkennung von Randformen und Vergleich mit Typologien. Das System erkennt
          Dragendorff-Formen, Niederbieber-Typen und regionale Keramiktraditionen.
        </p>
      </motion.div>
    </div>
  );
}
