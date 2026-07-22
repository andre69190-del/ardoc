import db from './db';

// ── SVG Helper ────────────────────────────────────────────
function svgToDataUrl(svg) {
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg.trim())))}`;
}

// ════════════════════════════════════════════════════════════
//  FUND-ILLUSTRATIONEN
// ════════════════════════════════════════════════════════════

// ── 1. Terra Sigillata (Keramik, Römerstraße Heidelberg) ──
function ceramicFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs>
        <radialGradient id="cf1" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#D4836B"/><stop offset="60%" stop-color="#B8624A"/><stop offset="100%" stop-color="#8B3A25"/></radialGradient>
        <filter id="grain1"><feTurbulence baseFrequency="0.9" numOctaves="4" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
      </defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <path d="M120,80 Q145,65 200,70 Q260,75 280,100 Q295,130 290,170 Q285,210 260,230 Q230,248 180,245 Q140,240 125,210 Q110,180 108,140 Q105,100 120,80Z" fill="url(#cf1)" stroke="#7A3020" stroke-width="1"/>
      <path d="M120,80 Q145,65 200,70 Q260,75 280,100 Q295,130 290,170 Q285,210 260,230 Q230,248 180,245 Q140,240 125,210 Q110,180 108,140 Q105,100 120,80Z" filter="url(#grain1)" opacity="0.12"/>
      <path d="M145,105 Q190,95 260,110" fill="none" stroke="#9E4E38" stroke-width="1.2" opacity="0.7"/>
      <path d="M140,120 Q195,108 265,125" fill="none" stroke="#9E4E38" stroke-width="1" opacity="0.5"/>
      <ellipse cx="200" cy="195" rx="28" ry="18" fill="none" stroke="#7A3020" stroke-width="1.2" opacity="0.6"/>
      <text x="200" y="199" font-family="serif" font-size="10" fill="#7A3020" text-anchor="middle" opacity="0.5">OFIC·MA</text>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0001</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Terra Sigillata</text>
    </svg>`);
}
function ceramicBack() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="cb1" cx="55%" cy="45%" r="55%"><stop offset="0%" stop-color="#C47A62"/><stop offset="70%" stop-color="#A45A3E"/><stop offset="100%" stop-color="#7A3522"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <path d="M125,85 Q150,68 205,73 Q262,78 282,105 Q298,135 292,175 Q287,215 262,232 Q232,250 182,247 Q142,242 128,215 Q112,182 110,142 Q107,102 125,85Z" fill="url(#cb1)" stroke="#6B2A18" stroke-width="1"/>
      <circle cx="160" cy="130" r="2" fill="#8B4530" opacity="0.3"/><circle cx="200" cy="150" r="1.5" fill="#8B4530" opacity="0.4"/><circle cx="230" cy="120" r="2.5" fill="#8B4530" opacity="0.25"/>
      <path d="M140,110 Q200,100 270,118" fill="none" stroke="#6B2A18" stroke-width="0.6" opacity="0.3"/>
      <path d="M135,145 Q200,132 275,150" fill="none" stroke="#6B2A18" stroke-width="0.6" opacity="0.25"/>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Rückseite · Terra Sigillata</text>
    </svg>`);
}
function ceramicProfile() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <path d="M140,100 L140,200 Q142,210 160,215 L250,215 Q268,210 270,200 L270,100" fill="none" stroke="#3D2B1F" stroke-width="2"/>
      <path d="M140,100 L140,200 Q142,210 160,215 L250,215 Q268,210 270,200 L270,100 Z" fill="#C47A62" opacity="0.4"/>
      <line x1="135" y1="150" x2="145" y2="150" stroke="#C75B39" stroke-width="1"/><text x="128" y="154" font-family="monospace" font-size="8" fill="#C75B39" text-anchor="end">8mm</text>
      <line x1="205" y1="80" x2="205" y2="230" stroke="#333" stroke-width="0.5" stroke-dasharray="4,3"/>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Profil / Schnitt · Terra Sigillata</text>
    </svg>`);
}
function ceramicDetail() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="cd1" cx="50%" cy="50%" r="40%"><stop offset="0%" stop-color="#D4836B"/><stop offset="100%" stop-color="#B8624A"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <circle cx="340" cy="40" r="22" fill="none" stroke="#666" stroke-width="1.5"/><line x1="356" y1="56" x2="370" y2="70" stroke="#666" stroke-width="2"/><text x="340" y="44" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">3×</text>
      <rect x="100" y="70" width="200" height="160" rx="8" fill="url(#cd1)"/>
      <ellipse cx="200" cy="150" rx="60" ry="40" fill="none" stroke="#5A2210" stroke-width="2"/>
      <text x="200" y="143" font-family="serif" font-size="18" fill="#5A2210" text-anchor="middle" font-weight="bold" letter-spacing="3">OFIC</text>
      <text x="200" y="163" font-family="serif" font-size="14" fill="#5A2210" text-anchor="middle" letter-spacing="2">·MA·</text>
      <text x="200" y="255" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">Bodenstempel · Officina Macro(?)</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Detail Bodenstempel · Terra Sigillata</text>
    </svg>`);
}

// ── 2. Bronzefibel (Keltensiedlung Asperg) ────────────────
function fibulaFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="ff1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#7BA37A"/><stop offset="40%" stop-color="#5B8C5A"/><stop offset="100%" stop-color="#3A6638"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">3 cm</text>
      <path d="M130,180 Q135,100 200,90 Q265,100 270,180" fill="none" stroke="url(#ff1)" stroke-width="8" stroke-linecap="round"/>
      <circle cx="130" cy="185" r="12" fill="none" stroke="#5B8C5A" stroke-width="3"/><circle cx="130" cy="185" r="6" fill="none" stroke="#5B8C5A" stroke-width="2"/><circle cx="130" cy="185" r="2" fill="#5B8C5A"/>
      <path d="M270,180 L270,200 L255,200" fill="none" stroke="#5B8C5A" stroke-width="4" stroke-linecap="round"/>
      <path d="M130,185 L258,198" fill="none" stroke="#999" stroke-width="1.5" stroke-dasharray="6,4" opacity="0.5"/>
      <text x="190" y="220" font-family="sans-serif" font-size="9" fill="#999" font-style="italic">Nadel fehlt</text>
      <circle cx="180" cy="100" r="5" fill="#4A7349" opacity="0.3"/><circle cx="220" cy="110" r="7" fill="#3A5A38" opacity="0.2"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0002</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Bronzefibel</text>
    </svg>`);
}
function fibulaBack() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="fb1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#6B9369"/><stop offset="100%" stop-color="#4A7349"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">3 cm</text>
      <path d="M130,180 Q135,100 200,90 Q265,100 270,180" fill="none" stroke="url(#fb1)" stroke-width="7" stroke-linecap="round"/>
      <line x1="118" y1="185" x2="142" y2="185" stroke="#4A7349" stroke-width="2"/><circle cx="130" cy="185" r="10" fill="none" stroke="#4A7349" stroke-width="2.5"/>
      <rect x="258" y="178" width="16" height="24" rx="2" fill="none" stroke="#4A7349" stroke-width="2"/>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Rückseite · Bronzefibel</text>
    </svg>`);
}
function fibulaSpiral() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <circle cx="340" cy="40" r="22" fill="none" stroke="#666" stroke-width="1.5"/><line x1="356" y1="56" x2="370" y2="70" stroke="#666" stroke-width="2"/><text x="340" y="44" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">5×</text>
      <path d="M200,150 Q200,110 230,110 Q260,110 260,150 Q260,190 220,190 Q180,190 180,140 Q180,100 240,100 Q290,100 290,155 Q290,210 210,210 Q140,210 140,140" fill="none" stroke="#5B8C5A" stroke-width="4" stroke-linecap="round"/>
      <line x1="140" y1="150" x2="110" y2="150" stroke="#4A7349" stroke-width="3" stroke-linecap="round"/>
      <text x="200" y="255" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">Spiralkonstruktion · 4 Windungen</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Detail Spirale · Bronzefibel</text>
    </svg>`);
}

// ── 3. Feuersteinklinge (Bandkeramik Vaihingen) ───────────
function flintFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="fl1" x1="30%" y1="0%" x2="70%" y2="100%"><stop offset="0%" stop-color="#A9A49E"/><stop offset="30%" stop-color="#8B8680"/><stop offset="70%" stop-color="#736E68"/><stop offset="100%" stop-color="#5B5750"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <path d="M200,40 L218,70 L222,120 L220,180 L215,230 L210,255 L200,260 L190,255 L185,230 L180,180 L178,120 L182,70 Z" fill="url(#fl1)" stroke="#4A4640" stroke-width="1.2"/>
      <line x1="200" y1="50" x2="200" y2="250" stroke="#5B5750" stroke-width="0.8" opacity="0.5"/>
      <path d="M182,80 Q190,95 200,90" fill="none" stroke="#6B665F" stroke-width="0.6" opacity="0.5"/>
      <path d="M218,100 Q210,115 200,110" fill="none" stroke="#6B665F" stroke-width="0.6" opacity="0.5"/>
      <path d="M180,130 Q192,145 200,140" fill="none" stroke="#6B665F" stroke-width="0.6" opacity="0.5"/>
      <path d="M178,120 L175,125 L178,130 L175,135 L178,140" fill="none" stroke="#4A4640" stroke-width="0.8" opacity="0.6"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0003</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Feuersteinklinge</text>
    </svg>`);
}
function flintBack() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="fl2" x1="70%" y1="0%" x2="30%" y2="100%"><stop offset="0%" stop-color="#9E9992"/><stop offset="50%" stop-color="#8B8680"/><stop offset="100%" stop-color="#6B665F"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <path d="M200,40 L218,70 L222,120 L220,180 L215,230 L210,255 L200,260 L190,255 L185,230 L180,180 L178,120 L182,70 Z" fill="url(#fl2)" stroke="#4A4640" stroke-width="1.2"/>
      <ellipse cx="200" cy="65" rx="12" ry="8" fill="#7A756E" opacity="0.3"/><circle cx="200" cy="58" r="2" fill="#5B5750" opacity="0.5"/>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Rückseite · Feuersteinklinge</text>
    </svg>`);
}
function flintSide() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <path d="M195,50 L205,50 L207,100 L208,150 L207,200 L205,250 L200,255 L195,250 L193,200 L192,150 L193,100 Z" fill="#8B8680" stroke="#4A4640" stroke-width="1"/>
      <line x1="180" y1="150" x2="192" y2="150" stroke="#C75B39" stroke-width="0.8"/><line x1="208" y1="150" x2="220" y2="150" stroke="#C75B39" stroke-width="0.8"/>
      <text x="230" y="154" font-family="monospace" font-size="8" fill="#C75B39">6mm</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Seitenansicht · Feuersteinklinge</text>
    </svg>`);
}

// ── 4. Ofenkachel (Burg Wersau, Reilingen) ────────────────
function tileFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs>
        <linearGradient id="tl1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#5A7A4A"/><stop offset="50%" stop-color="#3D6B30"/><stop offset="100%" stop-color="#2A4D1F"/></linearGradient>
      </defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">10 cm</text>
      <!-- Kachel -->
      <rect x="110" y="40" width="180" height="210" rx="4" fill="url(#tl1)" stroke="#2A4D1F" stroke-width="1.5"/>
      <!-- Glasur-Glanz -->
      <rect x="115" y="45" width="60" height="30" rx="2" fill="#7BA37A" opacity="0.2"/>
      <!-- Relief: Wappen/Rankenmuster -->
      <path d="M160,100 Q200,80 240,100 Q250,130 240,160 Q200,180 160,160 Q150,130 160,100Z" fill="none" stroke="#1A3D12" stroke-width="1.5" opacity="0.6"/>
      <path d="M180,110 Q200,100 220,110" fill="none" stroke="#1A3D12" stroke-width="1" opacity="0.5"/>
      <path d="M175,130 Q200,120 225,130" fill="none" stroke="#1A3D12" stroke-width="1" opacity="0.5"/>
      <circle cx="200" cy="145" r="8" fill="none" stroke="#1A3D12" stroke-width="1" opacity="0.4"/>
      <!-- Ranken -->
      <path d="M145,80 Q155,70 160,80 Q155,90 145,85" fill="none" stroke="#1A3D12" stroke-width="0.8" opacity="0.4"/>
      <path d="M255,80 Q245,70 240,80 Q245,90 255,85" fill="none" stroke="#1A3D12" stroke-width="0.8" opacity="0.4"/>
      <!-- Abplatzung -->
      <path d="M110,200 L120,195 L125,210 L115,220 L110,210Z" fill="#B8A88A" stroke="#8B7E6A" stroke-width="0.5"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0001</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Grün glasierte Ofenkachel</text>
    </svg>`);
}
function tileBack() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">10 cm</text>
      <!-- Kachel Rückseite (unglasiert, roh) -->
      <rect x="110" y="40" width="180" height="210" rx="4" fill="#C4A882" stroke="#A08A6A" stroke-width="1.5"/>
      <!-- Rauhe Oberfläche -->
      <circle cx="150" cy="90" r="3" fill="#B8A070" opacity="0.4"/><circle cx="220" cy="110" r="2" fill="#B8A070" opacity="0.3"/>
      <circle cx="180" cy="160" r="2.5" fill="#B8A070" opacity="0.35"/><circle cx="250" cy="80" r="1.8" fill="#B8A070" opacity="0.3"/>
      <!-- Zarge (Rumpf) -->
      <rect x="140" y="70" width="120" height="150" fill="none" stroke="#8B7E6A" stroke-width="1" stroke-dasharray="4,3"/>
      <text x="200" y="150" font-family="sans-serif" font-size="9" fill="#8B7E6A" text-anchor="middle">Zargenansatz</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Rückseite · Ofenkachel (unglasiert)</text>
    </svg>`);
}
function tileGlaze() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <circle cx="340" cy="40" r="22" fill="none" stroke="#666" stroke-width="1.5"/><line x1="356" y1="56" x2="370" y2="70" stroke="#666" stroke-width="2"/><text x="340" y="44" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">4×</text>
      <!-- Glasur-Nahaufnahme -->
      <rect x="80" y="60" width="240" height="180" rx="6" fill="#3D6B30"/>
      <!-- Glasur-Textur -->
      <circle cx="140" cy="110" r="15" fill="#5A7A4A" opacity="0.4"/><circle cx="220" cy="140" r="20" fill="#4A6A3A" opacity="0.3"/>
      <circle cx="180" cy="180" r="12" fill="#5A7A4A" opacity="0.25"/>
      <!-- Risse in der Glasur -->
      <path d="M120,100 L150,120 L140,150" fill="none" stroke="#2A4D1F" stroke-width="0.6" opacity="0.5"/>
      <path d="M250,90 L230,130 L240,160" fill="none" stroke="#2A4D1F" stroke-width="0.6" opacity="0.4"/>
      <text x="200" y="268" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">Grüne Bleiglasur · Krakelee sichtbar</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Detail Glasur · Ofenkachel Burg Wersau</text>
    </svg>`);
}

// ── 5. Kiliansschilling (Münze, Burg Wersau) ──────────────
function coinFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="cn1" cx="45%" cy="42%" r="50%"><stop offset="0%" stop-color="#D4C4A0"/><stop offset="60%" stop-color="#B8A878"/><stop offset="100%" stop-color="#8B7E5A"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">2 cm</text>
      <!-- Münze -->
      <circle cx="200" cy="150" r="70" fill="url(#cn1)" stroke="#6B6040" stroke-width="1.5"/>
      <!-- Randschrift-Ring -->
      <circle cx="200" cy="150" r="62" fill="none" stroke="#7A7050" stroke-width="0.8"/>
      <!-- Wappen/Kreuz -->
      <line x1="200" y1="105" x2="200" y2="195" stroke="#6B6040" stroke-width="2" opacity="0.5"/>
      <line x1="155" y1="150" x2="245" y2="150" stroke="#6B6040" stroke-width="2" opacity="0.5"/>
      <!-- Schrift -->
      <text x="200" y="125" font-family="serif" font-size="11" fill="#5A5030" text-anchor="middle" opacity="0.6">KILIAN</text>
      <text x="200" y="180" font-family="serif" font-size="10" fill="#5A5030" text-anchor="middle" opacity="0.5">1696</text>
      <!-- Abnutzung -->
      <circle cx="180" cy="130" r="8" fill="#C4B490" opacity="0.2"/>
      <circle cx="215" cy="165" r="10" fill="#C4B490" opacity="0.15"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0002</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Kiliansschilling 1696</text>
    </svg>`);
}
function coinBack() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="cn2" cx="55%" cy="48%" r="50%"><stop offset="0%" stop-color="#C8B890"/><stop offset="70%" stop-color="#A89870"/><stop offset="100%" stop-color="#7A7050"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">2 cm</text>
      <circle cx="200" cy="150" r="70" fill="url(#cn2)" stroke="#6B6040" stroke-width="1.5"/>
      <circle cx="200" cy="150" r="62" fill="none" stroke="#7A7050" stroke-width="0.8"/>
      <!-- Doppeladler/Wappen -->
      <path d="M185,120 L200,105 L215,120 L210,140 L200,150 L190,140Z" fill="none" stroke="#5A5030" stroke-width="1.2" opacity="0.5"/>
      <path d="M190,150 L200,170 L210,150" fill="none" stroke="#5A5030" stroke-width="1" opacity="0.4"/>
      <text x="200" y="195" font-family="serif" font-size="9" fill="#5A5030" text-anchor="middle" opacity="0.5">WÜRZB.</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Rückseite · Kiliansschilling 1696</text>
    </svg>`);
}

// ── 6. Segmentgürtel-Beschlag (Bronze, Burg Wersau) ───────
function beltFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="bt1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#C8A848"/><stop offset="40%" stop-color="#A08830"/><stop offset="100%" stop-color="#786820"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">3 cm</text>
      <!-- Gürtelbeschlag -->
      <rect x="120" y="110" width="160" height="80" rx="10" fill="url(#bt1)" stroke="#5A4810" stroke-width="1.5"/>
      <!-- Nieten -->
      <circle cx="140" cy="130" r="5" fill="#D4B850" stroke="#8B7820" stroke-width="1"/><circle cx="140" cy="170" r="5" fill="#D4B850" stroke="#8B7820" stroke-width="1"/>
      <circle cx="260" cy="130" r="5" fill="#D4B850" stroke="#8B7820" stroke-width="1"/><circle cx="260" cy="170" r="5" fill="#D4B850" stroke="#8B7820" stroke-width="1"/>
      <!-- Knebelverschluss -->
      <rect x="280" y="135" width="30" height="30" rx="15" fill="none" stroke="#8B7820" stroke-width="2"/>
      <line x1="295" y1="140" x2="295" y2="165" stroke="#A08830" stroke-width="3" stroke-linecap="round"/>
      <!-- Gravur/Dekor -->
      <path d="M165,140 Q200,125 235,140" fill="none" stroke="#5A4810" stroke-width="0.8" opacity="0.5"/>
      <path d="M165,160 Q200,175 235,160" fill="none" stroke="#5A4810" stroke-width="0.8" opacity="0.5"/>
      <!-- Patina -->
      <circle cx="190" cy="145" r="12" fill="#5A7A4A" opacity="0.15"/>
      <circle cx="230" cy="165" r="8" fill="#4A6A3A" opacity="0.1"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0003</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Segmentgürtel-Beschlag</text>
    </svg>`);
}
function beltBack() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">3 cm</text>
      <rect x="120" y="110" width="160" height="80" rx="10" fill="#8B7820" stroke="#5A4810" stroke-width="1.5"/>
      <!-- Nieten Rückseite -->
      <circle cx="140" cy="130" r="4" fill="#5A4810"/><circle cx="140" cy="170" r="4" fill="#5A4810"/>
      <circle cx="260" cy="130" r="4" fill="#5A4810"/><circle cx="260" cy="170" r="4" fill="#5A4810"/>
      <!-- Umgebogene Niet-Enden -->
      <path d="M136,130 L132,130" stroke="#5A4810" stroke-width="2"/><path d="M136,170 L132,170" stroke="#5A4810" stroke-width="2"/>
      <!-- Korrosion -->
      <circle cx="200" cy="150" r="15" fill="#6B8B5A" opacity="0.15"/>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Rückseite · Segmentgürtel-Beschlag</text>
    </svg>`);
}

// ── 7. Sandsteinquader (Burg Wersau) ──────────────────────
function stoneFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="st1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#E8D8B8"/><stop offset="50%" stop-color="#D4C4A0"/><stop offset="100%" stop-color="#B8A880"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="280" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="325" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">20 cm</text>
      <!-- Quader -->
      <rect x="70" y="60" width="260" height="180" rx="3" fill="url(#st1)" stroke="#8B7E60" stroke-width="1.5"/>
      <!-- Oberflächenbearbeitung (Scharrierung) -->
      <line x1="90" y1="80" x2="90" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.4"/>
      <line x1="100" y1="80" x2="100" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.35"/>
      <line x1="110" y1="80" x2="110" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.3"/>
      <line x1="120" y1="80" x2="120" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.4"/>
      <line x1="130" y1="80" x2="130" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.35"/>
      <line x1="140" y1="80" x2="140" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.3"/>
      <line x1="150" y1="80" x2="150" y2="220" stroke="#A09070" stroke-width="0.5" opacity="0.4"/>
      <!-- Steinmetzzeichen -->
      <path d="M260,120 L275,100 L290,120 L275,115Z" fill="none" stroke="#8B7E60" stroke-width="1.5" opacity="0.6"/>
      <!-- Verwitterung -->
      <circle cx="150" cy="180" r="15" fill="#C4B490" opacity="0.15"/>
      <circle cx="250" cy="100" r="10" fill="#C4B490" opacity="0.1"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0004</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Ansicht · Sandsteinquader mit Steinmetzzeichen</text>
    </svg>`);
}
function stoneDetail() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <circle cx="340" cy="40" r="22" fill="none" stroke="#666" stroke-width="1.5"/><line x1="356" y1="56" x2="370" y2="70" stroke="#666" stroke-width="2"/><text x="340" y="44" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">3×</text>
      <!-- Steinmetzzeichen vergrößert -->
      <rect x="100" y="60" width="200" height="180" rx="4" fill="#D4C4A0"/>
      <path d="M165,180 L200,100 L235,180 L200,165Z" fill="none" stroke="#6B6040" stroke-width="3"/>
      <!-- Scharrierung im Hintergrund -->
      <line x1="120" y1="80" x2="120" y2="220" stroke="#B8A880" stroke-width="1" opacity="0.3"/>
      <line x1="140" y1="80" x2="140" y2="220" stroke="#B8A880" stroke-width="1" opacity="0.25"/>
      <line x1="160" y1="80" x2="160" y2="220" stroke="#B8A880" stroke-width="1" opacity="0.3"/>
      <text x="200" y="268" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">Steinmetzzeichen · 16. Jh.</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Detail Steinmetzzeichen · Sandstein Burg Wersau</text>
    </svg>`);
}

// ── 8. Glasfragment (Burg Wersau) ─────────────────────────
function glassFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="gl1" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#B8D8B0" stop-opacity="0.7"/><stop offset="60%" stop-color="#7AAA70" stop-opacity="0.6"/><stop offset="100%" stop-color="#4A7A40" stop-opacity="0.8"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">3 cm</text>
      <!-- Glasfragment -->
      <path d="M160,90 Q190,80 220,85 Q245,95 250,120 Q255,160 240,190 Q220,210 195,215 Q170,210 155,190 Q145,160 150,120 Q152,95 160,90Z" fill="url(#gl1)" stroke="#3A6A30" stroke-width="1"/>
      <!-- Lichtreflexe -->
      <ellipse cx="185" cy="110" rx="15" ry="8" fill="#FFF" opacity="0.15" transform="rotate(-20,185,110)"/>
      <ellipse cx="210" cy="160" rx="10" ry="5" fill="#FFF" opacity="0.1" transform="rotate(10,210,160)"/>
      <!-- Irisierung -->
      <path d="M165,130 Q190,125 215,135" fill="none" stroke="#9AB8D0" stroke-width="1" opacity="0.3"/>
      <path d="M160,155 Q195,148 230,160" fill="none" stroke="#C8A0D0" stroke-width="0.8" opacity="0.25"/>
      <!-- Bruchkante -->
      <path d="M150,120 L145,130 L150,140 L147,155" fill="none" stroke="#3A6A30" stroke-width="1.2" stroke-dasharray="2,2"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0005</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Waldglas-Fragment</text>
    </svg>`);
}
function glassDetail() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <circle cx="340" cy="40" r="22" fill="none" stroke="#666" stroke-width="1.5"/><line x1="356" y1="56" x2="370" y2="70" stroke="#666" stroke-width="2"/><text x="340" y="44" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">5×</text>
      <!-- Irisierung Nahaufnahme -->
      <rect x="80" y="60" width="240" height="180" rx="6" fill="#5A8A50" opacity="0.7"/>
      <ellipse cx="200" cy="120" rx="80" ry="30" fill="#7AAA70" opacity="0.3"/>
      <!-- Regenbogen-Irisierung -->
      <path d="M110,100 Q200,80 290,100" fill="none" stroke="#D0A0E0" stroke-width="2" opacity="0.3"/>
      <path d="M110,115 Q200,95 290,115" fill="none" stroke="#A0B8E0" stroke-width="2" opacity="0.25"/>
      <path d="M110,130 Q200,110 290,130" fill="none" stroke="#E0C080" stroke-width="2" opacity="0.2"/>
      <!-- Luftblasen -->
      <circle cx="160" cy="160" r="4" fill="#B8D8B0" opacity="0.4"/><circle cx="220" cy="170" r="3" fill="#B8D8B0" opacity="0.35"/><circle cx="190" cy="180" r="2" fill="#B8D8B0" opacity="0.3"/>
      <text x="200" y="268" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">Irisierung + Lufteinschlüsse · Waldglas 15./16. Jh.</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Detail Irisierung · Waldglas Burg Wersau</text>
    </svg>`);
}

// ── 9. Eisennagel (Burg Wersau) ───────────────────────────
function nailFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="na1" x1="40%" y1="0%" x2="60%" y2="100%"><stop offset="0%" stop-color="#6B5B4B"/><stop offset="40%" stop-color="#4A3C30"/><stop offset="100%" stop-color="#2E2218"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">5 cm</text>
      <!-- Nagelkopf -->
      <ellipse cx="200" cy="60" rx="22" ry="10" fill="url(#na1)" stroke="#2E2218" stroke-width="1"/>
      <ellipse cx="200" cy="58" rx="18" ry="7" fill="#5A4A3A" opacity="0.3"/>
      <!-- Schaft -->
      <path d="M193,68 L191,230 Q195,245 200,248 Q205,245 209,230 L207,68" fill="url(#na1)" stroke="#2E2218" stroke-width="0.8"/>
      <!-- Rost/Korrosion -->
      <circle cx="198" cy="110" r="6" fill="#8B5A30" opacity="0.25"/><circle cx="203" cy="160" r="8" fill="#7A4A20" opacity="0.2"/>
      <circle cx="196" cy="200" r="5" fill="#8B5A30" opacity="0.3"/>
      <!-- Abplatzung -->
      <path d="M209,140 L215,145 L212,155 L207,148" fill="#6B5B4B" opacity="0.3"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0006</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Ansicht · Geschmiedeter Eisennagel</text>
    </svg>`);
}

// ── 10. Tierknochen (Burg Wersau) ─────────────────────────
function boneFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="bn1" x1="30%" y1="0%" x2="70%" y2="100%"><stop offset="0%" stop-color="#F0E8D8"/><stop offset="40%" stop-color="#D8C8A8"/><stop offset="100%" stop-color="#B8A888"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="280" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="325" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">10 cm</text>
      <!-- Röhrenknochen -->
      <!-- Proximale Epiphyse -->
      <ellipse cx="120" cy="130" rx="30" ry="40" fill="url(#bn1)" stroke="#A09070" stroke-width="1"/>
      <ellipse cx="115" cy="120" rx="12" ry="15" fill="#C8B898" opacity="0.3"/>
      <!-- Diaphyse (Schaft) -->
      <path d="M148,110 Q200,100 260,108 L265,152 Q200,160 148,150 Z" fill="url(#bn1)" stroke="#A09070" stroke-width="1"/>
      <!-- Distale Epiphyse -->
      <ellipse cx="280" cy="130" rx="25" ry="35" fill="url(#bn1)" stroke="#A09070" stroke-width="1"/>
      <!-- Gelenkflächen -->
      <ellipse cx="280" cy="115" rx="10" ry="12" fill="#C8B898" opacity="0.3"/>
      <ellipse cx="280" cy="148" rx="8" ry="10" fill="#C8B898" opacity="0.3"/>
      <!-- Schnittspuren -->
      <line x1="180" y1="108" x2="185" y2="118" stroke="#8B7050" stroke-width="1" opacity="0.5"/>
      <line x1="190" y1="106" x2="194" y2="115" stroke="#8B7050" stroke-width="1" opacity="0.4"/>
      <line x1="200" y1="105" x2="203" y2="114" stroke="#8B7050" stroke-width="1" opacity="0.45"/>
      <!-- Verfärbung -->
      <circle cx="220" cy="130" r="15" fill="#C8A868" opacity="0.1"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0007</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Ansicht · Tierknochen (Rind) mit Schnittspuren</text>
    </svg>`);
}
function boneDetail() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <circle cx="340" cy="40" r="22" fill="none" stroke="#666" stroke-width="1.5"/><line x1="356" y1="56" x2="370" y2="70" stroke="#666" stroke-width="2"/><text x="340" y="44" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">6×</text>
      <rect x="80" y="60" width="240" height="170" rx="6" fill="#D8C8A8"/>
      <!-- Schnittspuren vergrößert -->
      <line x1="130" y1="90" x2="145" y2="200" stroke="#8B6030" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="160" y1="85" x2="172" y2="195" stroke="#8B6030" stroke-width="2" stroke-linecap="round"/>
      <line x1="195" y1="88" x2="205" y2="198" stroke="#8B6030" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="230" y1="92" x2="238" y2="190" stroke="#8B6030" stroke-width="1.8" stroke-linecap="round"/>
      <!-- V-Profil -->
      <path d="M260" y="130" fill="none" stroke="#6B4020" stroke-width="1"/>
      <text x="200" y="260" font-family="sans-serif" font-size="10" fill="#666" text-anchor="middle">Schnittspuren (V-Profil) · Schlachtabfall</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Detail Schnittspuren · Tierknochen Burg Wersau</text>
    </svg>`);
}

// ── 11. Tonpfeife (Römerstraße Heidelberg) ─────────────────
function pipeFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="pp1" cx="50%" cy="40%" r="50%"><stop offset="0%" stop-color="#F0E8D8"/><stop offset="60%" stop-color="#D4C4A0"/><stop offset="100%" stop-color="#B8A880"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">3 cm</text>
      <!-- Pfeifenkopf -->
      <ellipse cx="170" cy="120" rx="30" ry="38" fill="url(#pp1)" stroke="#A09070" stroke-width="1.2"/>
      <!-- Öffnung oben -->
      <ellipse cx="170" cy="90" rx="18" ry="10" fill="#8B7E60" opacity="0.3"/>
      <ellipse cx="170" cy="90" rx="14" ry="7" fill="#5A5040" opacity="0.2"/>
      <!-- Stiel -->
      <path d="M198,130 Q230,135 280,138 L280,148 Q230,145 198,140" fill="url(#pp1)" stroke="#A09070" stroke-width="0.8"/>
      <!-- Mundstück (abgebrochen) -->
      <path d="M280,138 L285,140 L283,148 L280,148" fill="#B8A880" stroke="#A09070" stroke-width="0.8" stroke-dasharray="2,2"/>
      <!-- Fersenmarke -->
      <circle cx="170" cy="158" r="8" fill="none" stroke="#8B7E60" stroke-width="1" opacity="0.5"/>
      <text x="170" y="162" font-family="serif" font-size="7" fill="#8B7E60" text-anchor="middle" opacity="0.5">WR</text>
      <!-- Rußspuren -->
      <path d="M155,95 Q170,85 185,95" fill="#4A4040" opacity="0.15"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0004</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Seitenansicht · Tonpfeife 17./18. Jh.</text>
    </svg>`);
}

// ── 12. Dachziegelfragment (Burg Wersau) ──────────────────
function roofTileFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="rt1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#D4906A"/><stop offset="50%" stop-color="#C47A58"/><stop offset="100%" stop-color="#A06040"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="280" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="325" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">15 cm</text>
      <!-- Ziegelfragment (Biberschwanz) -->
      <path d="M100,60 L290,55 Q300,60 295,70 L300,200 Q280,230 200,235 Q120,230 100,200 Z" fill="url(#rt1)" stroke="#8B5A3A" stroke-width="1.2"/>
      <!-- Oberfläche Rillen -->
      <line x1="120" y1="80" x2="120" y2="200" stroke="#A06040" stroke-width="0.5" opacity="0.3"/>
      <line x1="160" y1="75" x2="160" y2="210" stroke="#A06040" stroke-width="0.5" opacity="0.25"/>
      <line x1="200" y1="72" x2="200" y2="215" stroke="#A06040" stroke-width="0.5" opacity="0.3"/>
      <line x1="240" y1="70" x2="240" y2="210" stroke="#A06040" stroke-width="0.5" opacity="0.25"/>
      <!-- Nase (Aufhängung) -->
      <rect x="180" y="50" width="30" height="15" rx="2" fill="#C47A58" stroke="#8B5A3A" stroke-width="1"/>
      <!-- Bruchkante -->
      <path d="M100,60 L95,80 L102,100 L98,120 L100,140" fill="none" stroke="#8B5A3A" stroke-width="1.5" stroke-dasharray="3,3"/>
      <!-- Mörtelreste -->
      <circle cx="250" cy="100" r="12" fill="#E8E0D0" opacity="0.4"/>
      <circle cx="140" cy="170" r="8" fill="#E8E0D0" opacity="0.3"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">WER-2025-0008</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Ansicht · Biberschwanz-Dachziegel</text>
    </svg>`);
}

// ── 13. Amphoren-Henkel (Römerstraße Heidelberg) ──────────
function amphoraFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><linearGradient id="am1" x1="30%" y1="0%" x2="70%" y2="100%"><stop offset="0%" stop-color="#D4A080"/><stop offset="50%" stop-color="#C08A60"/><stop offset="100%" stop-color="#A07050"/></linearGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="300" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="335" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">10 cm</text>
      <!-- Henkel -->
      <path d="M160,80 Q140,80 130,100 Q120,130 130,170 Q140,200 165,210" fill="none" stroke="url(#am1)" stroke-width="18" stroke-linecap="round"/>
      <!-- Ansatzstelle oben -->
      <ellipse cx="165" cy="80" rx="20" ry="12" fill="url(#am1)" stroke="#8B6040" stroke-width="1"/>
      <!-- Ansatzstelle unten -->
      <ellipse cx="168" cy="210" rx="18" ry="10" fill="url(#am1)" stroke="#8B6040" stroke-width="1"/>
      <!-- Querschnitt angedeutet -->
      <path d="M260,120 L260,180" stroke="#8B6040" stroke-width="0.5" stroke-dasharray="3,3"/>
      <ellipse cx="260" cy="150" rx="15" ry="8" fill="none" stroke="#8B6040" stroke-width="1.2"/>
      <text x="260" y="200" font-family="sans-serif" font-size="8" fill="#8B6040" text-anchor="middle">Querschnitt</text>
      <text x="260" y="212" font-family="sans-serif" font-size="8" fill="#8B6040" text-anchor="middle">oval</text>
      <!-- Fingerrillen -->
      <path d="M133,120 Q128,130 133,140" fill="none" stroke="#A07050" stroke-width="0.8" opacity="0.4"/>
      <path d="M130,145 Q125,155 130,165" fill="none" stroke="#A07050" stroke-width="0.8" opacity="0.35"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0005</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Ansicht · Amphoren-Henkel (Dressel 20?)</text>
    </svg>`);
}

// ── 14. Perle (Keltensiedlung Asperg) ─────────────────────
function beadFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="bd1" cx="35%" cy="35%" r="60%"><stop offset="0%" stop-color="#4080C0"/><stop offset="40%" stop-color="#2860A0"/><stop offset="100%" stop-color="#183870"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="320" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="345" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">1 cm</text>
      <!-- Perle -->
      <circle cx="200" cy="150" r="50" fill="url(#bd1)" stroke="#183870" stroke-width="1"/>
      <!-- Fädelloch -->
      <circle cx="200" cy="150" r="8" fill="#F0EBE3" stroke="#183870" stroke-width="1"/>
      <!-- Lichtreflex -->
      <ellipse cx="180" cy="125" rx="12" ry="8" fill="#6AA0D0" opacity="0.3" transform="rotate(-30,180,125)"/>
      <!-- Glasfluss-Augen (Dekor) -->
      <circle cx="170" cy="130" r="6" fill="#F0E060" opacity="0.6" stroke="#C0A030" stroke-width="0.5"/>
      <circle cx="170" cy="130" r="2.5" fill="#183870"/>
      <circle cx="228" cy="140" r="6" fill="#F0E060" opacity="0.6" stroke="#C0A030" stroke-width="0.5"/>
      <circle cx="228" cy="140" r="2.5" fill="#183870"/>
      <circle cx="195" cy="185" r="6" fill="#F0E060" opacity="0.6" stroke="#C0A030" stroke-width="0.5"/>
      <circle cx="195" cy="185" r="2.5" fill="#183870"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0006</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Vorderseite · Glasaugenperle (La-Tène)</text>
    </svg>`);
}
function beadSide() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="320" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="345" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">1 cm</text>
      <!-- Perle Seitenprofil -->
      <ellipse cx="200" cy="150" rx="50" ry="25" fill="#2860A0" stroke="#183870" stroke-width="1"/>
      <!-- Fädelloch -->
      <line x1="200" y1="123" x2="200" y2="177" stroke="#F0EBE3" stroke-width="5"/>
      <circle cx="200" cy="123" r="4" fill="#F0EBE3"/><circle cx="200" cy="177" r="4" fill="#F0EBE3"/>
      <!-- Maße -->
      <line x1="145" y1="150" x2="145" y2="123" stroke="#C75B39" stroke-width="0.8"/><line x1="145" y1="150" x2="145" y2="177" stroke="#C75B39" stroke-width="0.8"/>
      <text x="135" y="154" font-family="monospace" font-size="8" fill="#C75B39" text-anchor="end">12mm</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Seitenansicht · Glasaugenperle</text>
    </svg>`);
}

// ── 15. Spinnwirtel (Bandkeramik Vaihingen) ───────────────
function whorlFront() {
  return svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs><radialGradient id="sw1" cx="45%" cy="40%" r="55%"><stop offset="0%" stop-color="#D4A880"/><stop offset="60%" stop-color="#B88860"/><stop offset="100%" stop-color="#8B6840"/></radialGradient></defs>
      <rect width="400" height="300" fill="#F0EBE3" rx="4"/>
      <line x1="320" y1="260" x2="370" y2="260" stroke="#333" stroke-width="1.5"/><text x="345" y="275" font-family="monospace" font-size="10" fill="#333" text-anchor="middle">2 cm</text>
      <!-- Wirtel -->
      <circle cx="200" cy="150" r="45" fill="url(#sw1)" stroke="#6B4820" stroke-width="1.2"/>
      <!-- Loch -->
      <circle cx="200" cy="150" r="7" fill="#F0EBE3" stroke="#6B4820" stroke-width="1"/>
      <!-- Ritzdekor (konzentrische Kreise) -->
      <circle cx="200" cy="150" r="20" fill="none" stroke="#6B4820" stroke-width="0.8" opacity="0.4"/>
      <circle cx="200" cy="150" r="30" fill="none" stroke="#6B4820" stroke-width="0.6" opacity="0.3"/>
      <circle cx="200" cy="150" r="38" fill="none" stroke="#6B4820" stroke-width="0.5" opacity="0.25"/>
      <!-- Radialen -->
      <line x1="200" y1="105" x2="200" y2="112" stroke="#6B4820" stroke-width="0.6" opacity="0.3"/>
      <line x1="245" y1="150" x2="238" y2="150" stroke="#6B4820" stroke-width="0.6" opacity="0.3"/>
      <line x1="200" y1="195" x2="200" y2="188" stroke="#6B4820" stroke-width="0.6" opacity="0.3"/>
      <line x1="155" y1="150" x2="162" y2="150" stroke="#6B4820" stroke-width="0.6" opacity="0.3"/>
      <rect x="10" y="10" width="130" height="22" rx="3" fill="#3D2B1F" opacity="0.85"/><text x="75" y="25" font-family="monospace" font-size="11" fill="#F7F4F0" text-anchor="middle">ARDOC-2025-0007</text>
      <text x="15" y="290" font-family="sans-serif" font-size="9" fill="#8B8680">Draufsicht · Spinnwirtel mit Ritzdekor</text>
    </svg>`);
}

// ════════════════════════════════════════════════════════════
//  SEED-FUNKTION
// ════════════════════════════════════════════════════════════

const SEED_VERSION = 5; // Hochsetzen wenn Demo-Daten aktualisiert werden

/**
 * Fügt Demo-Daten ein, aber NUR wenn die Datenbank leer ist
 * UND der Modus "demo" ist (nicht für eingeloggte User).
 * Ersetzt alte Demo-Daten automatisch wenn SEED_VERSION erhöht wurde.
 */
export async function seedDatabase() {
  // Nur im Demo-Modus seeden
  const authMode = localStorage.getItem('ardoc-auth-mode');
  if (authMode === 'auth') {
    return false;
  }

  const lastSeedVersion = parseInt(localStorage.getItem('ardoc-seed-version') || '0', 10);
  const existingFinds = await db.finds.count();
  const existingDiary = await db.diaryEntries.count();

  // Alte Demo-Daten ersetzen wenn Version veraltet
  if (lastSeedVersion < SEED_VERSION && (existingFinds > 0 || existingDiary > 0)) {
    console.log('[ARDOC] Seed-Version veraltet, ersetze Demo-Daten…');
    await db.transaction('rw', db.finds, db.diaryEntries, async () => {
      await db.finds.clear();
      await db.diaryEntries.clear();
    });
  } else if (existingFinds > 0 || existingDiary > 0) {
    return false;
  }

  const now = new Date().toISOString();

  // ═══════════════════════════════════════════════════
  //  FUND 1: Römische Keramikscherbe (Terra Sigillata)
  // ═══════════════════════════════════════════════════
  const find1 = {
    inventoryNumber: 'ARDOC-2025-0001',
    siteName: 'Römerstraße Heidelberg',
    context: 'Grube 12, Schicht 3',
    contextType: 'Grube',
    findType: 'Keramik',
    findCategory: 'Gefäßkeramik',
    epoch: 'Mittelrömisch (2.–3. Jh.)',
    material: 'Terra Sigillata',
    findDate: '2025-03-15',
    finder: 'Yara',
    condition: 'Fragmentiert',
    status: 'Inventarisiert',
    lengthMm: 68, widthMm: 45, heightMm: 8, weightG: 34,
    latitude: 49.4094, longitude: 8.6942,
    interpretation: 'Datierung: 150–250 n.Chr. (Mittlere Kaiserzeit). Bodenstempel erkennbar, leicht abgerieben. Vgl. Dragendorff 32.',
    color: 'rötlich-braun', surface: 'geglättet',
    notes: 'Bodenstempel erkennbar, leicht abgerieben. Vgl. Dragendorff 32.',
    photos: [
      { label: 'Vorderseite',         dataUrl: ceramicFront() },
      { label: 'Rückseite',           dataUrl: ceramicBack() },
      { label: 'Profil/Schnitt',      dataUrl: ceramicProfile() },
      { label: 'Detail Bodenstempel', dataUrl: ceramicDetail() },
    ],
    createdAt: '2025-03-15T14:30:00.000Z',
    updatedAt: '2025-04-02T09:15:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 2: Bronzefibel (Eisenzeit)
  // ═══════════════════════════════════════════════════
  const find2 = {
    inventoryNumber: 'ARDOC-2025-0002',
    siteName: 'Keltensiedlung Asperg',
    context: 'Siedlungsgrube 7',
    contextType: 'Grube',
    findType: 'Metall',
    findCategory: 'Schmuck/Tracht',
    epoch: 'Latènezeit',
    material: 'Bronze',
    findDate: '2025-04-22',
    finder: 'Jona',
    condition: 'Gut erhalten',
    status: 'Beschriftet',
    lengthMm: 42, widthMm: 18, heightMm: 12, weightG: 15,
    latitude: 48.9064, longitude: 9.1461,
    interpretation: 'Datierung: 5.–3. Jh. v.Chr. (Eisenzeit / La-Tène). Spiralkonstruktion intakt, Nadel fehlt. Typologisch vergleichbar mit Fibeln vom Typ Münsingen.',
    color: 'grünlich', surface: 'verwittert',
    notes: 'Spiralkonstruktion intakt, Nadel fehlt.',
    photos: [
      { label: 'Vorderseite',    dataUrl: fibulaFront() },
      { label: 'Rückseite',      dataUrl: fibulaBack() },
      { label: 'Detail Spirale', dataUrl: fibulaSpiral() },
    ],
    createdAt: '2025-04-22T11:00:00.000Z',
    updatedAt: '2025-05-10T16:45:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 3: Feuersteinklinge (Neolithikum)
  // ═══════════════════════════════════════════════════
  const find3 = {
    inventoryNumber: 'ARDOC-2025-0003',
    siteName: 'Bandkeramik Vaihingen',
    context: 'Grube 45, obere Verfüllung',
    contextType: 'Verfüllung',
    findType: 'Stein',
    findCategory: 'Werkzeug',
    epoch: 'Frühneolithikum (Bandkeramik)',
    material: 'Feuerstein/Silex',
    findDate: '2025-05-08',
    finder: 'Kai',
    condition: 'Vollständig',
    status: 'Erfasst',
    lengthMm: 85, widthMm: 22, heightMm: 6, weightG: 12,
    latitude: 48.9321, longitude: 9.2267,
    interpretation: 'Datierung: ca. 4000 v.Chr. (Neolithikum / Bandkeramik). Dorsale Reduktion sichtbar. Hochwertiges Material, möglicherweise importiert.',
    color: 'grau', surface: 'glatt',
    notes: 'Dorsale Reduktion sichtbar. Hochwertiges Material.',
    photos: [
      { label: 'Vorderseite',   dataUrl: flintFront() },
      { label: 'Rückseite',     dataUrl: flintBack() },
      { label: 'Seitenansicht', dataUrl: flintSide() },
    ],
    createdAt: '2025-05-08T08:20:00.000Z',
    updatedAt: '2025-05-12T10:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 4: Grün glasierte Ofenkachel (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find4 = {
    inventoryNumber: 'WER-2025-0001',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Langgraben, Verfüllung Schicht 2',
    contextType: 'Graben',
    findType: 'Keramik',
    findCategory: 'Baukeramik',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Irdenware (glasiert)',
    findDate: '2025-06-12',
    finder: 'Ilyas',
    condition: 'Fragmentiert',
    status: 'Inventarisiert',
    lengthMm: 145, widthMm: 110, heightMm: 35, weightG: 380,
    latitude: 49.2978, longitude: 8.5647,
    interpretation: 'Datierung: Anfang 16. Jh. (Zeit Herzog Ulrichs von Württemberg, 1498–1550). Grüne Bleiglasur, Rankenmotiv im Relief. Teil eines Kachelofens der Burganlage.',
    color: 'grün', surface: 'glasiert',
    notes: 'Grüne Bleiglasur, Rankenmotiv im Relief. Glasur-Krakelee erkennbar. Abplatzung an der Unterkante.',
    photos: [
      { label: 'Vorderseite',  dataUrl: tileFront() },
      { label: 'Rückseite',    dataUrl: tileBack() },
      { label: 'Detail Glasur', dataUrl: tileGlaze() },
    ],
    createdAt: '2025-06-12T10:15:00.000Z',
    updatedAt: '2025-06-20T14:30:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 5: Kiliansschilling (Münze, Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find5 = {
    inventoryNumber: 'WER-2025-0002',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Vorburg, Einfahrtsbereich, Laufhorizont',
    contextType: 'Schicht',
    findType: 'Metall',
    findCategory: 'Werkzeug',
    epoch: 'Spätmittelalter',
    findCategory: 'Münze',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Silber',
    findDate: '2025-07-05',
    finder: 'Lorena',
    condition: 'Gut erhalten',
    status: 'Beschriftet',
    lengthMm: 22, widthMm: 22, heightMm: 1.5, weightG: 3.2,
    latitude: 49.2981, longitude: 8.5643,
    interpretation: 'Kiliansschilling des Bistums Würzburg, 1696. Vorderseite: Kilianskreuz mit Umschrift. Rückseite: Wappen des Fürstbischofs. Vergleichbare Münzfunde von der Burg Wersau dokumentiert.',
    color: 'silbern', surface: 'abgegriffen',
    notes: 'Leichte Abnutzung, Prägung gut erkennbar. Gefunden von Lorena im Laufhorizont.',
    photos: [
      { label: 'Vorderseite', dataUrl: coinFront() },
      { label: 'Rückseite',   dataUrl: coinBack() },
    ],
    createdAt: '2025-07-05T11:30:00.000Z',
    updatedAt: '2025-07-10T09:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 6: Segmentgürtel-Beschlag (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find6 = {
    inventoryNumber: 'WER-2025-0003',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Vorburg, Einfahrt, Planum 3',
    contextType: 'Schicht',
    findType: 'Metall',
    findCategory: 'Werkzeug',
    epoch: 'Spätmittelalter',
    findCategory: 'Schmuck/Tracht',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Bronze',
    findDate: '2025-07-19',
    finder: 'Jona',
    condition: 'Gut erhalten',
    status: 'Inventarisiert',
    lengthMm: 65, widthMm: 32, heightMm: 5, weightG: 28,
    latitude: 49.2980, longitude: 8.5645,
    interpretation: 'Datierung: 16. Jh. Segmentgürtel-Beschlag mit Knebelverschluss. Vier Nieten, Dekorrillen. Vergleichbar mit Funden aus süddeutschen Burganlagen der Renaissance.',
    color: 'bronzefarben', surface: 'patiniert',
    notes: 'Knebelverschluss intakt. Vier Nieten mit umgebogenen Enden auf der Rückseite. Grünspan-Patina.',
    photos: [
      { label: 'Vorderseite', dataUrl: beltFront() },
      { label: 'Rückseite',   dataUrl: beltBack() },
    ],
    createdAt: '2025-07-19T14:00:00.000Z',
    updatedAt: '2025-07-25T11:30:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 7: Sandsteinquader (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find7 = {
    inventoryNumber: 'WER-2025-0004',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Hauptburg, Fundamentmauer Nord, Versturz',
    contextType: 'Mauer',
    findType: 'Baumaterial',
    findCategory: 'Architekturrest',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Naturstein (verbaut)',
    findDate: '2025-08-02',
    finder: 'Yara',
    condition: 'Fragmentiert',
    status: 'Erfasst',
    lengthMm: 320, widthMm: 180, heightMm: 150, weightG: 12500,
    latitude: 49.2976, longitude: 8.5649,
    interpretation: 'Datierung: 16. Jh. Oberflächenbearbeitung (Scharrierung) typisch für Renaissance-Bauphase. Steinmetzzeichen auf der Frontseite. Aus Fundamentmauer der Hauptburg.',
    color: 'gelblich-rosa', surface: 'bearbeitet',
    notes: 'Scharrierte Oberfläche mit Steinmetzzeichen. Aus Versturzlage, sekundäre Verwendung möglich.',
    photos: [
      { label: 'Ansicht',              dataUrl: stoneFront() },
      { label: 'Detail Steinmetzzeichen', dataUrl: stoneDetail() },
    ],
    createdAt: '2025-08-02T09:45:00.000Z',
    updatedAt: '2025-08-10T16:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 8: Waldglas-Fragment (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find8 = {
    inventoryNumber: 'WER-2025-0005',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Langgraben, Schicht 4 (Abfallgrube)',
    contextType: 'Grube',
    findType: 'Glas',
    findCategory: 'Gefäßkeramik',
    epoch: 'Spätmittelalter',
    material: 'Waldglas',
    findDate: '2025-08-16',
    finder: 'Kai',
    condition: 'Fragmentiert',
    status: 'Beschriftet',
    lengthMm: 48, widthMm: 35, heightMm: 3, weightG: 8,
    latitude: 49.2977, longitude: 8.5648,
    interpretation: 'Datierung: 15./16. Jh. Fragment eines Trinkbechers aus Waldglas. Grünliche Färbung durch Eisenoxide. Deutliche Irisierung und Lufteinschlüsse. Typisch für spätmittelalterliche Gebrauchsgläser.',
    color: 'grünlich', surface: 'irisierend',
    notes: 'Irisierung und Lufteinschlüsse. Wandungsfragment, leicht gebogen. Grünliches Waldglas.',
    photos: [
      { label: 'Vorderseite',      dataUrl: glassFront() },
      { label: 'Detail Irisierung', dataUrl: glassDetail() },
    ],
    createdAt: '2025-08-16T13:20:00.000Z',
    updatedAt: now,
  };

  // ═══════════════════════════════════════════════════
  //  FUND 9: Geschmiedeter Eisennagel (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find9 = {
    inventoryNumber: 'WER-2025-0006',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Hauptburg, Fundamentmauer Süd, Mörtelbett',
    contextType: 'Mauer',
    findType: 'Metall',
    findCategory: 'Werkzeug',
    epoch: 'Spätmittelalter',
    material: 'Eisen',
    findDate: '2025-08-23',
    finder: 'Ilyas',
    condition: 'Fragmentiert',
    status: 'Erfasst',
    lengthMm: 95, widthMm: 12, heightMm: 12, weightG: 22,
    latitude: 49.2975, longitude: 8.5650,
    interpretation: 'Datierung: 15./16. Jh. Handgeschmiedeter Zimmermannsnagel mit quadratischem Schaft. Nagelkopf leicht verbogen. Starke Korrosion, aber Form gut erkennbar. Typisch für mittelalterliche Holzkonstruktionen.',
    color: 'rostbraun', surface: 'korrodiert',
    notes: 'Starke Korrosion, Schaft leicht gebogen. Im Mörtelbett der Südmauer gefunden.',
    photos: [
      { label: 'Ansicht', dataUrl: nailFront() },
    ],
    createdAt: '2025-08-23T10:30:00.000Z',
    updatedAt: '2025-08-25T09:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 10: Tierknochen (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find10 = {
    inventoryNumber: 'WER-2025-0007',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Langgraben, Schicht 4 (Abfallgrube)',
    contextType: 'Grube',
    findType: 'Knochen',
    findCategory: 'Nahrungsrest',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Knochen (Rind)',
    findDate: '2025-08-16',
    finder: 'Yara',
    condition: 'Gut erhalten',
    status: 'Beschriftet',
    lengthMm: 180, widthMm: 35, heightMm: 30, weightG: 85,
    latitude: 49.2977, longitude: 8.5647,
    interpretation: 'Röhrenknochen (Metatarsus) eines adulten Rindes. Deutliche Schnittspuren (V-Profil) an der Diaphyse weisen auf Schlachtabfall hin. Kein Brandeinfluss erkennbar.',
    color: 'gelblich-weiß', surface: 'glatt',
    notes: 'Schnittspuren an der Diaphyse. Aus derselben Abfallgrube wie Waldglas-Fragment WER-2025-0005.',
    photos: [
      { label: 'Ansicht',            dataUrl: boneFront() },
      { label: 'Detail Schnittspuren', dataUrl: boneDetail() },
    ],
    createdAt: '2025-08-16T14:00:00.000Z',
    updatedAt: '2025-08-20T11:30:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 11: Tonpfeife (Römerstraße Heidelberg)
  // ═══════════════════════════════════════════════════
  const find11 = {
    inventoryNumber: 'ARDOC-2025-0004',
    siteName: 'Römerstraße Heidelberg',
    context: 'Grube 18, Verfüllung obere Lage',
    contextType: 'Grube',
    findType: 'Keramik',
    findCategory: 'Sonstiges',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Pfeifenton (weiß)',
    findDate: '2025-05-22',
    finder: 'Jona',
    condition: 'Fragmentiert',
    status: 'Inventarisiert',
    lengthMm: 52, widthMm: 28, heightMm: 30, weightG: 18,
    latitude: 49.4096, longitude: 8.6938,
    interpretation: 'Datierung: 17./18. Jh. (Frühe Neuzeit). Kopf mit kurzem Stielansatz erhalten. Fersenmarke „WR" auf der Unterseite (Werkstatt unbekannt). Rußspuren im Inneren des Kopfes.',
    color: 'weiß', surface: 'glatt',
    notes: 'Mundstück abgebrochen. Fersenmarke „WR". Rußspuren innen.',
    photos: [
      { label: 'Seitenansicht', dataUrl: pipeFront() },
    ],
    createdAt: '2025-05-22T15:45:00.000Z',
    updatedAt: '2025-06-01T10:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 12: Dachziegelfragment (Burg Wersau)
  // ═══════════════════════════════════════════════════
  const find12 = {
    inventoryNumber: 'WER-2025-0008',
    siteName: 'Burg Wersau, Reilingen',
    context: 'Hauptburg, Versturzlage West',
    contextType: 'Schicht',
    findType: 'Baumaterial',
    findCategory: 'Baumaterial',
    epoch: 'Frühe Neuzeit (16.–17. Jh.)',
    material: 'Ziegel (gebrannter Ton)',
    findDate: '2025-09-06',
    finder: 'Lorena',
    condition: 'Fragmentiert',
    status: 'Erfasst',
    lengthMm: 210, widthMm: 150, heightMm: 18, weightG: 620,
    latitude: 49.2976, longitude: 8.5651,
    interpretation: 'Datierung: 16./17. Jh. Biberschwanz-Dachziegel mit Nase (Aufhängung). Mörtelreste auf der Oberseite. Bruchkante an der linken Seite. Teil der Dacheindeckung der Hauptburg.',
    color: 'orangerot', surface: 'rau',
    notes: 'Mörtelreste haftend. Nase vollständig erhalten. Aus Versturzlage zusammen mit Sandsteinfragmenten.',
    photos: [
      { label: 'Ansicht', dataUrl: roofTileFront() },
    ],
    createdAt: '2025-09-06T11:00:00.000Z',
    updatedAt: '2025-09-10T14:30:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 13: Amphoren-Henkel (Römerstraße Heidelberg)
  // ═══════════════════════════════════════════════════
  const find13 = {
    inventoryNumber: 'ARDOC-2025-0005',
    siteName: 'Römerstraße Heidelberg',
    context: 'Grube 12, Schicht 5 (unter Fund 0001)',
    contextType: 'Grube',
    findType: 'Keramik',
    findCategory: 'Gefäßkeramik',
    epoch: 'Römische Kaiserzeit',
    material: 'Grobkeramik (Amphore)',
    findDate: '2025-04-10',
    finder: 'Yara',
    condition: 'Gut erhalten',
    status: 'Inventarisiert',
    lengthMm: 140, widthMm: 55, heightMm: 40, weightG: 280,
    latitude: 49.4094, longitude: 8.6943,
    interpretation: 'Datierung: 1.–3. Jh. n.Chr. (Römerzeit). Henkel einer Ölamphore, möglicherweise Typ Dressel 20 (Baetica). Ovaler Querschnitt. Fingerrillen auf der Innenseite von der Herstellung.',
    color: 'beige-rosa', surface: 'rau',
    notes: 'Henkel vollständig erhalten mit beiden Ansatzstellen. Fingerrillen innen. Ovaler Querschnitt.',
    photos: [
      { label: 'Ansicht', dataUrl: amphoraFront() },
    ],
    createdAt: '2025-04-10T09:30:00.000Z',
    updatedAt: '2025-04-18T16:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 14: Glasaugenperle (Keltensiedlung Asperg)
  // ═══════════════════════════════════════════════════
  const find14 = {
    inventoryNumber: 'ARDOC-2025-0006',
    siteName: 'Keltensiedlung Asperg',
    context: 'Siedlungsgrube 7 (nahe Fibel 0002)',
    contextType: 'Grube',
    findType: 'Glas',
    findCategory: 'Schmuck/Tracht',
    epoch: 'Latènezeit',
    material: 'Glas (polychrom)',
    findDate: '2025-04-22',
    finder: 'Kai',
    condition: 'Vollständig',
    status: 'Inventarisiert',
    lengthMm: 18, widthMm: 18, heightMm: 12, weightG: 4,
    latitude: 48.9064, longitude: 9.1462,
    interpretation: 'Datierung: 4.–3. Jh. v.Chr. (La-Tène B/C). Blaue Glasaugenperle mit drei gelben „Augen" (stratifizierte Glasflusseinlagen). Fädelloch durchgehend. Vergleichbar mit Perlen aus Münsingen und Dürrnberg.',
    color: 'blau', surface: 'glatt',
    notes: 'Vollständig erhalten. Gefunden in unmittelbarer Nähe der Bronzefibel ARDOC-2025-0002.',
    photos: [
      { label: 'Vorderseite',  dataUrl: beadFront() },
      { label: 'Seitenansicht', dataUrl: beadSide() },
    ],
    createdAt: '2025-04-22T11:45:00.000Z',
    updatedAt: '2025-05-10T17:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  FUND 15: Spinnwirtel (Bandkeramik Vaihingen)
  // ═══════════════════════════════════════════════════
  const find15 = {
    inventoryNumber: 'ARDOC-2025-0007',
    siteName: 'Bandkeramik Vaihingen',
    context: 'Grube 52, untere Verfüllung',
    contextType: 'Verfüllung',
    findType: 'Keramik',
    findCategory: 'Werkzeug',
    epoch: 'Frühneolithikum (Bandkeramik)',
    material: 'Gebrannter Ton',
    findDate: '2025-06-20',
    finder: 'Kai',
    condition: 'Vollständig',
    status: 'Beschriftet',
    lengthMm: 38, widthMm: 38, heightMm: 18, weightG: 32,
    latitude: 48.9318, longitude: 9.2270,
    interpretation: 'Datierung: ca. 5000–4500 v.Chr. (Linearbandkeramik). Scheibenförmiger Spinnwirtel mit konzentrischen Ritzlinien und vier Radialen. Durchlochung zentral. Belegt Textilproduktion in der Siedlung.',
    color: 'braun', surface: 'geglättet',
    notes: 'Vollständig erhalten. Konzentrisches Ritzdekor. Beleg für bandkeramische Textilproduktion.',
    photos: [
      { label: 'Draufsicht', dataUrl: whorlFront() },
    ],
    createdAt: '2025-06-20T14:20:00.000Z',
    updatedAt: '2025-07-01T10:00:00.000Z',
  };

  // ═══════════════════════════════════════════════════
  //  TAGEBUCHEINTRÄGE
  // ═══════════════════════════════════════════════════
  const diary1 = {
    date: '2025-03-15',
    weather: 'sun',
    teamMembers: 'Yara, Jona, Kai, Ilyas, Antonia',
    workArea: 'Schnitt 3, Quadrant B2–B4',
    activities: 'Planum 2 freigelegt. Grube 12 im Profil dokumentiert. Terra-Sigillata-Scherbe in Schicht 3 geborgen (ARDOC-2025-0001). Fotodokumentation abgeschlossen.',
    problems: '',
    mood: '😊',
    createdAt: '2025-03-15T17:00:00.000Z',
  };

  const diary2 = {
    date: '2025-04-22',
    weather: 'rain',
    teamMembers: 'Jona, Kai, Lena',
    workArea: 'Siedlungsgrube 7, Keltensiedlung Asperg',
    activities: 'Trotz Regen Grabungsarbeiten fortgesetzt. Bronzefibel in Siedlungsgrube 7 entdeckt (ARDOC-2025-0002). Profil nur teilweise dokumentiert.',
    problems: 'Starkregen ab 14 Uhr – Schnitt vollgelaufen. Pumpe ausgefallen, musste manuell abgeschöpft werden. Profil Nordwand teilweise eingestürzt.',
    mood: '😕',
    createdAt: '2025-04-22T18:30:00.000Z',
  };

  const diary3 = {
    date: '2025-06-12',
    weather: 'sun',
    teamMembers: 'Ilyas, Lorena, Kai, Antonia',
    workArea: 'Burg Wersau, Langgraben',
    activities: 'Lehrgrabung mit Studierenden der Uni Heidelberg. Langgraben weiter freigelegt. Grün glasierte Ofenkachel (WER-2025-0001) aus Verfüllung Schicht 2 geborgen. Fotodokumentation und Einmessung abgeschlossen.',
    problems: '',
    mood: '😊',
    createdAt: '2025-06-12T17:30:00.000Z',
  };

  const diary4 = {
    date: '2025-07-05',
    weather: 'clouds',
    teamMembers: 'Lorena, Jona, Lena, Yara',
    workArea: 'Burg Wersau, Vorburg Einfahrt',
    activities: 'Kiliansschilling (WER-2025-0002) im Laufhorizont gefunden. Gute Teamarbeit! Segmentgürtel-Beschlag in tieferer Schicht angeschnitten.',
    problems: 'Hohe Temperaturen – zusätzliche Wasserpausen nötig.',
    mood: '😊',
    createdAt: '2025-07-05T17:00:00.000Z',
  };

  const diary5 = {
    date: '2025-08-16',
    weather: 'clouds',
    teamMembers: 'Yara, Kai, Ilyas, Antonia, Lena',
    workArea: 'Burg Wersau, Langgraben Schicht 4',
    activities: 'Abfallgrube in Schicht 4 identifiziert. Waldglas-Fragment (WER-2025-0005) mit deutlicher Irisierung geborgen. Sandsteinquader mit Steinmetzzeichen (WER-2025-0004) dokumentiert. Probenentnahme für C14-Datierung.',
    problems: 'Zugang zum Grabungsfeld durch parkende Autos erschwert.',
    mood: '😐',
    createdAt: '2025-08-16T18:00:00.000Z',
  };

  // ── Alles einfügen ──────────────────────────────
  await db.transaction('rw', db.finds, db.diaryEntries, async () => {
    await db.finds.bulkAdd([find1, find2, find3, find4, find5, find6, find7, find8, find9, find10, find11, find12, find13, find14, find15]);
    await db.diaryEntries.bulkAdd([diary1, diary2, diary3, diary4, diary5]);
  });

  localStorage.setItem('ardoc-seed-version', String(SEED_VERSION));
  console.log('[ARDOC] Demo-Daten eingefügt: 15 Funde, 5 Tagebucheinträge (v' + SEED_VERSION + ').');
  return true;
}
