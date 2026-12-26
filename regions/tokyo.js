/* ============================================================================
 * 頑張RUN — Region 1: 東京 (Tokio / Kantō)
 * 10 echte Tokio-Orte (inkl. Rainbow Bridge & Tsukiji Fischmarkt),
 * 10 Souvenirs & 10-Schichten animierte Live-Postkarte
 * ============================================================================ */
window.JAPAN_REGIONS = window.JAPAN_REGIONS || [];

window.JAPAN_REGIONS.push({
  id: 'tokyo',
  order: 1,
  jp: '東京',
  de: 'Tokio · Kantō',
  en: 'Tokyo · Kantō',
  icon: '🗼',
  ticketCost: 0,
  accent: '#ef4444',
  stamps: [
    {
      id: 'tk_asakusa', kanji: '浅草', hanko: '雷門', souvenir: '🏮',
      souvenirDe: 'Asakusa-Laterne', souvenirEn: 'Asakusa Lantern',
      placeDe: 'Asakusa • Kaminarimon', placeEn: 'Asakusa • Kaminarimon',
      factDe: 'Die rote Riesen-Laterne am Donnertor wiegt rund 700 kg.',
      factEn: 'The giant red lantern at Kaminarimon weighs around 700 kg.',
      reqDe: '1 komplette Liste (100 %) im Tutor meistern', reqEn: 'Master 1 full list (100%) in Tutor',
      check: s => s.masteredLists >= 1,
      progress: s => `${Math.min(1, s.masteredLists)}/1 (100%)`,
      pct: s => Math.min(100, Math.round((s.masteredLists / 1) * 100))
    },
    {
      id: 'tk_ueno', kanji: '観覧', hanko: '東京', souvenir: '🎡',
      souvenirDe: 'Tokio-Riesenrad', souvenirEn: 'Tokyo Ferris Wheel',
      placeDe: 'Tokio • Big-O Riesenrad', placeEn: 'Tokyo • Big O Ferris Wheel',
      factDe: 'Das berühmte „Big O“-Riesenrad in Tokio hat keine Speichen – mitten durch das Zentrum fährt eine Achterbahn!',
      factEn: 'Tokyo’s famous “Big O” Ferris wheel is hubless — a roller coaster speeds right through its center!',
      reqDe: '2 komplette Listen (100 %) & 15 Onsen', reqEn: '2 full lists (100%) & 15 Onsen',
      check: s => s.masteredLists >= 2 && s.onsenCleared >= 15,
      progress: s => `👹 ${Math.min(2, s.masteredLists)}/2 · ♨️ ${Math.min(15, s.onsenCleared)}/15`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 2) + Math.min(1, s.onsenCleared / 15)) / 2) * 100))
    },
    {
      id: 'tk_shibuya', kanji: '渋谷', hanko: '忠犬', souvenir: '🐕',
      souvenirDe: 'Hachikō-Statue', souvenirEn: 'Hachikō Statue',
      placeDe: 'Shibuya • Hachikō', placeEn: 'Shibuya • Hachikō',
      factDe: 'Der treue Akita-Hund Hachikō wartete neun Jahre lang am Bahnhof Shibuya.',
      factEn: 'Loyal Akita dog Hachikō waited at Shibuya Station for nine years.',
      reqDe: '3 komplette Listen (100 %) & 5 Tage Streak', reqEn: '3 full lists (100%) & 5-day streak',
      check: s => s.masteredLists >= 3 && s.streak >= 5,
      progress: s => `👹 ${Math.min(3, s.masteredLists)}/3 · 🔥 ${Math.min(5, s.streak)}/5`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 3) + Math.min(1, s.streak / 5)) / 2) * 100))
    },
    {
      id: 'tk_tower', kanji: '芝塔', hanko: '東京', souvenir: '🗼',
      souvenirDe: 'Tokyo-Tower-Pin', souvenirEn: 'Tokyo Tower Pin',
      placeDe: 'Tokyo Tower • Minato', placeEn: 'Tokyo Tower • Minato',
      factDe: 'Mit 333 Metern leuchtet der rot-weiße Turm seit 1958 über Tokio.',
      factEn: 'Standing 333 m tall, the red-and-white tower has lit Tokyo since 1958.',
      reqDe: '4 komplette Listen (100 %) & 35 Onsen', reqEn: '4 full lists (100%) & 35 Onsen',
      check: s => s.masteredLists >= 4 && s.onsenCleared >= 35,
      progress: s => `👹 ${Math.min(4, s.masteredLists)}/4 · ♨️ ${Math.min(35, s.onsenCleared)}/35`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 4) + Math.min(1, s.onsenCleared / 35)) / 2) * 100))
    },
    {
      id: 'tk_rainbow', kanji: '虹橋', hanko: '台場', souvenir: '🌉',
      souvenirDe: 'Rainbow Bridge', souvenirEn: 'Rainbow Bridge',
      placeDe: 'Odaiba • Rainbow Bridge', placeEn: 'Odaiba • Rainbow Bridge',
      factDe: 'Die 798 m lange Hängebrücke über der Tokio-Bucht leuchtet abends in bunten Farben.',
      factEn: 'This 798 m suspension bridge across Tokyo Bay glows with colorful lights at night.',
      reqDe: '5 komplette Listen (100 %) & 10 Tage Streak', reqEn: '5 full lists (100%) & 10-day streak',
      check: s => s.masteredLists >= 5 && s.streak >= 10,
      progress: s => `👹 ${Math.min(5, s.masteredLists)}/5 · 🔥 ${Math.min(10, s.streak)}/10`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 5) + Math.min(1, s.streak / 10)) / 2) * 100))
    },
    {
      id: 'tk_sumida', kanji: '隅田', hanko: '屋形', souvenir: '⛵',
      souvenirDe: 'Laternenboot', souvenirEn: 'Lantern Boat',
      placeDe: 'Sumida-Fluss • Yakatabune', placeEn: 'Sumida River • Yakatabune',
      factDe: 'Traditionelle Yakatabune-Boote schmücken den Sumida-Fluss abends mit Laternen.',
      factEn: 'Traditional Yakatabune boats glow with paper lanterns along the Sumida.',
      reqDe: '6 komplette Listen (100 %) & 60 Onsen', reqEn: '6 full lists (100%) & 60 Onsen',
      check: s => s.masteredLists >= 6 && s.onsenCleared >= 60,
      progress: s => `👹 ${Math.min(6, s.masteredLists)}/6 · ♨️ ${Math.min(60, s.onsenCleared)}/60`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 6) + Math.min(1, s.onsenCleared / 60)) / 2) * 100))
    },
    {
      id: 'tk_tsukiji', kanji: '築地', hanko: '魚河岸', souvenir: '🐟',
      souvenirDe: 'Tsukiji-Thunfisch', souvenirEn: 'Tsukiji Tuna',
      placeDe: 'Tsukiji • Fischmarkt', placeEn: 'Tsukiji • Fish Market',
      factDe: 'Schon um 5 Uhr morgens werden auf Tokios legendärem Fischmarkt riesige Thunfische versteigert.',
      factEn: 'At 5 a.m. every morning, giant bluefin tuna are auctioned at Tokyo’s legendary fish market.',
      reqDe: '7 komplette Listen (100 %) & 80 Langzeit-Wörter', reqEn: '7 full lists (100%) & 80 long-term words',
      check: s => s.masteredLists >= 7 && s.srsMastered >= 80,
      progress: s => `👹 ${Math.min(7, s.masteredLists)}/7 · ${Math.min(80, s.srsMastered)}/80`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 7) + Math.min(1, s.srsMastered / 80)) / 2) * 100))
    },
    {
      id: 'tk_meiji', kanji: '明治', hanko: '神宮', souvenir: '🎐',
      souvenirDe: 'Fūrin-Windspiel', souvenirEn: 'Fūrin Wind Chime',
      placeDe: 'Meiji-Schrein • Harajuku', placeEn: 'Meiji Shrine • Harajuku',
      factDe: 'Mitten in der Megastadt umgibt ein ruhiger Wald aus 100.000 Bäumen den Schrein.',
      factEn: 'A tranquil forest of 100,000 trees surrounds the shrine right inside Tokyo.',
      reqDe: '8 komplette Listen (100 %) & 16 Tage Streak', reqEn: '8 full lists (100%) & 16-day streak',
      check: s => s.masteredLists >= 8 && s.streak >= 16,
      progress: s => `👹 ${Math.min(8, s.masteredLists)}/8 · 🔥 ${Math.min(16, s.streak)}/16`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 8) + Math.min(1, s.streak / 16)) / 2) * 100))
    },
    {
      id: 'tk_skytree', kanji: '押上', hanko: '晴空', souvenir: '✨',
      souvenirDe: 'Skytree-Stern', souvenirEn: 'Skytree Star',
      placeDe: 'Tokyo Skytree • 634 m', placeEn: 'Tokyo Skytree • 634 m',
      factDe: '6-3-4 klingt auf Japanisch wie „Mu-sa-shi“, der historische Name der Region Tokio.',
      factEn: '6-3-4 reads as “Mu-sa-shi” in Japanese — the historic name of Tokyo’s province.',
      reqDe: '9 komplette Listen (100 %) & 100 Onsen', reqEn: '9 full lists (100%) & 100 Onsen',
      check: s => s.masteredLists >= 9 && s.onsenCleared >= 100,
      progress: s => `👹 ${Math.min(9, s.masteredLists)}/9 · ♨️ ${Math.min(100, s.onsenCleared)}/100`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 9) + Math.min(1, s.onsenCleared / 100)) / 2) * 100))
    },
    {
      id: 'tk_kamakura', kanji: '皇居', hanko: '江戸', souvenir: '🏯',
      souvenirDe: 'Kaiserpalast-Wappen', souvenirEn: 'Imperial Palace Crest',
      placeDe: 'Kaiserpalast • Nijūbashi', placeEn: 'Imperial Palace • Nijūbashi',
      factDe: 'Der Kaiserpalast ruht auf den gewaltigen Steinmauern der alten Edo-Burg – eine ruhige grüne Oase mitten in Tokio.',
      factEn: 'The Imperial Palace rests on the massive stone walls of Edo Castle — a tranquil oasis right in central Tokyo.',
      reqDe: '10 komplette Listen (100 %) & 21 Tage Streak', reqEn: '10 full lists (100%) & 21-day streak',
      check: s => s.masteredLists >= 10 && s.streak >= 21,
      progress: s => `👹 ${Math.min(10, s.masteredLists)}/10 · 🔥 ${Math.min(21, s.streak)}/21`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 10) + Math.min(1, s.streak / 21)) / 2) * 100))
    }
  ],
  renderPostcard(unlockedSet, extrasHtml = '') {
    const has = id => unlockedSet.has(id);
    const count = this.stamps.filter(st => has(st.id)).length;
    const isSunset = count >= 6;
    const isNight = count >= 9;
    const skyTop = isNight ? '#0a1026' : (isSunset ? '#1e1b4b' : '#172554');
    const skyMid = isNight ? '#312e81' : (isSunset ? '#7c3aed' : '#3b82f6');
    const skyBot = isNight ? '#f97316' : (isSunset ? '#fb7185' : '#fde68a');

    return `
      <svg class="w-full h-full block" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="tkSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${skyTop}"/>
            <stop offset="56%" stop-color="${skyMid}"/>
            <stop offset="100%" stop-color="${skyBot}" stop-opacity="0.88"/>
          </linearGradient>
          <radialGradient id="tkSun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.96"/>
            <stop offset="50%" stop-color="#FDE68A" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="tkRiver" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${isNight ? '#1e3a5f' : '#2563eb'}"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
          <linearGradient id="rbGlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f43f5e"/>
            <stop offset="25%" stop-color="#f59e0b"/>
            <stop offset="50%" stop-color="#22c55e"/>
            <stop offset="75%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#a855f7"/>
          </linearGradient>
        </defs>

        <!-- Himmel, Mond/Sonne & weiche Wolken -->
        <rect width="420" height="260" fill="url(#tkSky)"/>
        <circle cx="294" cy="54" r="56" fill="url(#tkSun)"/>
        <circle cx="294" cy="54" r="20" fill="#FEF9C3" opacity="0.95"/>

        <g class="pc-cloud" fill="#FFFFFF" opacity="${isNight ? '0.14' : '0.24'}">
          <ellipse cx="86" cy="56" rx="40" ry="10"/><ellipse cx="114" cy="52" rx="24" ry="8"/>
          <ellipse cx="364" cy="74" rx="36" ry="9"/>
        </g>

        ${count >= 4 ? `
          <g fill="#F8FAFC" opacity="0.78">
            <circle cx="42" cy="28" r="1.1"/><circle cx="116" cy="22" r="1"/><circle cx="192" cy="34" r="1.2"/>
            <circle cx="252" cy="20" r="1"/><circle cx="372" cy="32" r="1.2"/><circle cx="398" cy="54" r="1"/>
          </g>
        ` : ''}

        <!-- 3a) Tokio-Abend-Skyline (dezenter Hintergrund hinter der Mitte, verdeckt kein Wahrzeichen) -->
        ${has('tk_shibuya') ? `
          <g fill="#1e293b" opacity="0.88">
            <rect x="106" y="132" width="18" height="36"/><rect x="126" y="118" width="16" height="50"/>
            <rect x="190" y="128" width="18" height="40"/><rect x="210" y="116" width="14" height="52"/>
            <rect x="256" y="124" width="18" height="44"/><rect x="276" y="134" width="14" height="34"/>
            <g fill="#FDE68A" opacity="0.72">
              <rect x="112" y="140" width="3" height="4"/><rect x="131" y="126" width="3" height="4"/>
              <rect x="196" y="136" width="3" height="4"/><rect x="215" y="124" width="3" height="4"/>
              <rect x="262" y="132" width="3" height="4"/><rect x="281" y="142" width="3" height="4"/>
            </g>
          </g>
        ` : `
          <path d="M0 162 Q110 146 220 158 Q324 144 420 160 L420 174 L0 174 Z" fill="#0f172a" opacity="0.34"/>
        `}

        <!-- 10) Kaiserpalast (皇居) & Nijūbashi-Bogenbrücke — GANZ LINKS AM UFER, 100% FREI! -->
        ${has('tk_kamakura') ? `
          <g transform="translate(10, 102)">
            <!-- Grüner Schlosspark-Hügel dahinter -->
            <ellipse cx="44" cy="58" rx="44" ry="14" fill="#14532d" opacity="0.9"/>
            <!-- Alte Edo-Steinmauer -->
            <path d="M8 58 L16 36 H68 L76 58 Z" fill="#64748b" stroke="#334155" stroke-width="1.1"/>
            <!-- Weißer Kaiserpalast-Turm (Fushimi Yagura) mit grünen Kupferdächern -->
            <rect x="22" y="20" width="40" height="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/>
            <path d="M14 22 Q42 13 70 22 L64 26 H20 Z" fill="#0f766e" stroke="#134e4a" stroke-width="0.8"/>
            <rect x="29" y="8" width="26" height="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/>
            <path d="M23 10 Q42 2 61 10 L56 13 H28 Z" fill="#0f766e" stroke="#134e4a" stroke-width="0.8"/>
            <!-- Goldene Dachspitzen & Fenster -->
            <circle cx="30" cy="5" r="1.4" fill="#facc15"/><circle cx="54" cy="5" r="1.4" fill="#facc15"/>
            <rect x="37" y="25" width="10" height="7" rx="1" fill="#FEF08A" opacity="0.92"/>
            <!-- Berühmte steinerne Nijūbashi-Doppelbogenbrücke -->
            <path d="M4 58 H80 V66 H4 Z" fill="#94a3b8"/>
            <path d="M12 66 A13 8 0 0 1 38 66 Z" fill="#1e3a5f"/>
            <path d="M46 66 A13 8 0 0 1 72 66 Z" fill="#1e3a5f"/>
          </g>
        ` : ''}

        <!-- 4) Tokyo Tower — MITTE-LINKS (x=154..186), komplett frei stehend! -->
        ${has('tk_tower') ? `
          <g>
            <path d="M156 168 L167 74 L173 74 L184 168 Z" fill="none" stroke="#ef4444" stroke-width="3"/>
            <path d="M161 168 L168 106 L172 106 L179 168" fill="none" stroke="#f8fafc" stroke-width="1.8"/>
            <rect x="162" y="118" width="16" height="5.5" rx="1.5" fill="#f8fafc" stroke="#ef4444" stroke-width="1.2"/>
            <rect x="165.5" y="96" width="9" height="4" rx="1" fill="#f8fafc" stroke="#ef4444" stroke-width="1"/>
            <line x1="170" y1="74" x2="170" y2="58" stroke="#f8fafc" stroke-width="2"/>
            <circle cx="170" cy="57" r="2.5" fill="#fef08a" class="dojo-lamp-glow"/>
          </g>
        ` : ''}

        <!-- 9) Tokyo Skytree — MITTE-RECHTS (x=228..252), komplett frei stehend! -->
        ${has('tk_skytree') ? `
          <g>
            <path d="M230 168 L238 68 L242 68 L250 168 Z" fill="#cbd5e1" opacity="0.94"/>
            <rect x="239" y="38" width="2" height="32" fill="#e2e8f0"/>
            <rect x="233" y="102" width="14" height="5" rx="2" fill="#38bdf8"/>
            <rect x="235" y="84" width="10" height="4" rx="2" fill="#7dd3fc"/>
            <circle cx="240" cy="38" r="2.2" fill="#ef4444" class="dojo-lamp-glow"/>
          </g>
        ` : ''}

        <!-- 2) Tokio-Riesenrad (Big O) — RECHTS-MITTE (cx=312, cy=136), komplett frei! -->
        ${has('tk_ueno') ? `
          <g transform="translate(314, 134)">
            <line x1="-15" y1="34" x2="-3" y2="2" stroke="#94a3b8" stroke-width="2.4"/>
            <line x1="15" y1="34" x2="3" y2="2" stroke="#94a3b8" stroke-width="2.4"/>
            <g class="pc-wheel">
              <circle cx="0" cy="0" r="23" fill="none" stroke="#f8fafc" stroke-width="2.1" opacity="0.94"/>
              <circle cx="0" cy="0" r="18" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.82"/>
              <g stroke="#cbd5e1" stroke-width="0.9" opacity="0.65">
                <line x1="0" y1="-23" x2="0" y2="23"/><line x1="-23" y1="0" x2="23" y2="0"/>
                <line x1="-16" y1="-16" x2="16" y2="16"/><line x1="16" y1="-16" x2="-16" y2="16"/>
              </g>
              <circle cx="0" cy="-23" r="2.8" fill="#f43f5e"/><circle cx="23" cy="0" r="2.8" fill="#fde047"/>
              <circle cx="0" cy="23" r="2.8" fill="#38bdf8"/><circle cx="-23" cy="0" r="2.8" fill="#a855f7"/>
              <circle cx="16" cy="-16" r="2.5" fill="#22c55e"/><circle cx="16" cy="16" r="2.5" fill="#fb923c"/>
              <circle cx="-16" cy="16" r="2.5" fill="#f472b6"/><circle cx="-16" cy="-16" r="2.5" fill="#facc15"/>
            </g>
            <circle cx="0" cy="0" r="3.6" fill="#1e293b" stroke="#f8fafc" stroke-width="1.4"/>
          </g>
        ` : ''}

        <!-- 8) Meiji-Schrein Wald-Hain & Torii — GANZ RECHTS (x=354..418), 100% FREI! -->
        ${has('tk_meiji') ? `
          <g>
            <g fill="#14532d" opacity="0.95">
              <circle cx="364" cy="158" r="17"/><circle cx="386" cy="150" r="22"/><circle cx="408" cy="156" r="19"/>
            </g>
            <g transform="translate(358, 128)">
              <rect x="10" y="10" width="5" height="30" fill="#92400e"/>
              <rect x="34" y="10" width="5" height="30" fill="#92400e"/>
              <rect x="5" y="16" width="39" height="4" fill="#b45309"/>
              <path d="M1 9 Q24.5 14 48 9 L45 14 Q24.5 18 4 14 Z" fill="#d97706"/>
            </g>
          </g>
        ` : ''}

        <!-- Tokio-Bucht / Sumida-Fluss -->
        <rect x="0" y="168" width="420" height="92" fill="url(#tkRiver)"/>
        <g fill="#FEF9C3" opacity="0.22">
          <ellipse cx="294" cy="192" rx="30" ry="2.6"/><ellipse cx="288" cy="206" rx="22" ry="2"/><ellipse cx="296" cy="218" rx="14" ry="1.6"/>
        </g>

        <!-- 5) RAINBOW BRIDGE (Odaiba — elegant über der mittleren Bucht, Pylone genau neben Tower & Skytree!) -->
        ${has('tk_rainbow') ? `
          <g>
            <!-- Zwei weiße Hängebrücken-Pylone bei x=138 & x=268 (keiner schneidet Tower 170 oder Skytree 240!) -->
            <g stroke="#f8fafc" stroke-width="2.8" fill="none">
              <line x1="134" y1="142" x2="134" y2="184"/><line x1="145" y1="142" x2="145" y2="184"/>
              <line x1="134" y1="152" x2="145" y2="152"/><line x1="134" y1="164" x2="145" y2="164"/>
              <line x1="264" y1="142" x2="264" y2="184"/><line x1="275" y1="142" x2="275" y2="184"/>
              <line x1="264" y1="152" x2="275" y2="152"/><line x1="264" y1="164" x2="275" y2="164"/>
            </g>
            <!-- Bunte Regenbogen-Tragseile -->
            <path d="M98 176 Q120 170 139.5 144 Q204.5 178 269.5 144 Q288 170 308 176" stroke="url(#rbGlow)" stroke-width="2.3" fill="none"/>
            <g stroke="#e2e8f0" stroke-width="0.8" opacity="0.6">
              <line x1="160" y1="155" x2="160" y2="176"/><line x1="182" y1="163" x2="182" y2="176"/>
              <line x1="204.5" y1="166" x2="204.5" y2="176"/><line x1="227" y1="163" x2="227" y2="176"/>
              <line x1="249" y1="155" x2="249" y2="176"/>
            </g>
            <!-- Brückendeck + Regenbogen-Spiegelung im Wasser -->
            <rect x="92" y="175" width="224" height="4.2" rx="1.5" fill="#e2e8f0"/>
            <rect x="134" y="179.2" width="141" height="2" fill="url(#rbGlow)" opacity="0.88"/>
            <rect x="148" y="186" width="114" height="2.8" rx="1.4" fill="url(#rbGlow)" opacity="0.28"/>
            <clipPath id="rbBridgeClip"><rect x="92" y="166" width="224" height="10"/></clipPath>
            <g clip-path="url(#rbBridgeClip)">
              <g class="pc-train">
                <rect x="0" y="170.5" width="36" height="4.5" rx="2" fill="#f8fafc"/>
                <rect x="4" y="172" width="5.5" height="1.8" fill="#fde047"/><rect x="13.5" y="172" width="5.5" height="1.8" fill="#fde047"/><rect x="23" y="172" width="5.5" height="1.8" fill="#fde047"/>
              </g>
            </g>
          </g>
        ` : ''}

        <!-- 6) Yakatabune-Laternenboot — schwimmt gleichmäßig in der Mitte (x=170..248, y=214..238) -->
        ${has('tk_sumida') ? `
          <g transform="translate(-44, 6)">
            <g class="pc-boat" transform="translate(224, 210)">
              <path d="M0 10 L10 18 H68 L78 10 Z" fill="#451a03"/>
              <rect x="14" y="0" width="48" height="11" rx="2" fill="#78350f"/>
              <path d="M10 1 L38 -6 L66 1 Z" fill="#1e293b"/>
              <rect x="18" y="3" width="10" height="6" rx="1" fill="#FEF08A"/>
              <rect x="33" y="3" width="10" height="6" rx="1" fill="#FEF08A"/>
              <rect x="48" y="3" width="10" height="6" rx="1" fill="#FEF08A"/>
              <circle cx="14" cy="4" r="3" fill="#ef4444"/><circle cx="62" cy="4" r="3" fill="#ef4444"/>
            </g>
          </g>
        ` : ''}

        <!-- Symmetrische Ufer-Promenade links & rechts mit feinem Geländer & warmen Kai-Laternen -->
        <path d="M0 212 Q92 210 152 228 L152 260 L0 260 Z" fill="#1e293b"/>
        <path d="M276 228 Q340 210 420 208 L420 260 L276 260 Z" fill="#1e293b"/>
        <path d="M0 212 Q92 210 152 228" fill="none" stroke="#475569" stroke-width="1.6"/>
        <path d="M276 228 Q340 210 420 208" fill="none" stroke="#475569" stroke-width="1.6"/>
        <!-- Kleine warme Ufer-Poller/Laterne rechts-mitte, damit das Ufer immer lebendig wirkt -->
        <g transform="translate(284, 206)">
          <rect x="5" y="10" width="2.4" height="16" fill="#475569"/>
          <circle cx="6.2" cy="8.5" r="3.4" fill="#FEF08A" class="dojo-lamp-glow"/>
          <circle cx="6.2" cy="8.5" r="7" fill="#FDE68A" opacity="0.2"/>
        </g>

        <!-- 1) Asakusa Kaminarimon-Tor — UNTEN LINKS IM VORDERGRUND (y=184..252, UNTER dem Kaiserpalast!) -->
        ${has('tk_asakusa') ? `
          <g transform="translate(8, 182)">
            <rect x="12" y="18" width="8" height="50" fill="#dc2626"/>
            <rect x="74" y="18" width="8" height="50" fill="#dc2626"/>
            <rect x="6" y="14" width="82" height="7.5" rx="2" fill="#b91c1c"/>
            <path d="M0 14 Q47 0 94 14 L88 19 Q47 9 6 19 Z" fill="#0f172a"/>
            <g class="pc-sway" style="transform-origin: 47px 21px;">
              <ellipse cx="47" cy="39" rx="13" ry="16" fill="#ef4444" stroke="#991b1b" stroke-width="1.4"/>
              <rect x="40" y="21" width="14" height="4.2" rx="1.2" fill="#1e293b"/>
              <rect x="40" y="53" width="14" height="4.2" rx="1.2" fill="#1e293b"/>
              <text x="47" y="43" text-anchor="middle" fill="#1e293b" font-size="11" font-weight="900">雷</text>
            </g>
          </g>
        ` : ''}

        <!-- 3b) HACHIKŌ-STATUE — UNTEN MITTE-LINKS (x=108..144, klar rechts neben Kaminarimon!) -->
        ${has('tk_shibuya') ? `
          <g transform="translate(108, 208)">
            <rect x="2" y="28" width="32" height="16" rx="2" fill="#475569" stroke="#94a3b8" stroke-width="1"/>
            <rect x="0" y="26" width="36" height="4" rx="1" fill="#64748b"/>
            <rect x="10" y="33" width="16" height="5" rx="1" fill="#fde68a" opacity="0.85"/>
            <path d="M9 24 C3 22 3 13 9 14" stroke="#b45309" stroke-width="4" fill="none" stroke-linecap="round"/>
            <ellipse cx="16" cy="20" rx="7.5" ry="7" fill="#92400e" stroke="#f59e0b" stroke-width="0.9"/>
            <rect x="19" y="18" width="3.5" height="9" rx="1.5" fill="#b45309"/>
            <rect x="15" y="19" width="3.2" height="8" rx="1.5" fill="#92400e"/>
            <circle cx="21" cy="11" r="6" fill="#b45309" stroke="#fbbf24" stroke-width="0.8"/>
            <polygon points="16.5,7 18,1 21,6" fill="#92400e" stroke="#fbbf24" stroke-width="0.6"/>
            <polygon points="21,6 24,1.5 25.5,7.5" fill="#b45309" stroke="#fbbf24" stroke-width="0.6"/>
            <ellipse cx="26" cy="12" rx="3" ry="2.2" fill="#d97706"/>
            <circle cx="28.5" cy="11.5" r="1.1" fill="#0f172a"/>
            <circle cx="23.2" cy="10" r="1" fill="#0f172a"/>
          </g>
        ` : ''}

        <!-- 7) TSUKIJI FISCHMARKT — GROSSZÜGIGER KAI-STAND UNTEN RECHTS (x=302..412, perfekt ausbalanciert zu links!) -->
        ${has('tk_tsukiji') ? `
          <g transform="translate(302, 194)">
            <!-- Holzbau mit geschwungenem Marktdach -->
            <rect x="6" y="18" width="96" height="40" rx="2.5" fill="#78350f" stroke="#451a03" stroke-width="1"/>
            <path d="M0 18 L10 8 H98 L108 18 Z" fill="#1d4ed8"/>
            <rect x="4" y="17" width="100" height="4" fill="#1e40af"/>
            <!-- 4 blaue Noren-Stoffbahnen mit 築地 & 魚 -->
            <rect x="8" y="21" width="21" height="14" rx="1" fill="#1e3a8a"/>
            <rect x="32" y="21" width="21" height="14" rx="1" fill="#1e3a8a"/>
            <rect x="56" y="21" width="21" height="14" rx="1" fill="#1e3a8a"/>
            <rect x="80" y="21" width="20" height="14" rx="1" fill="#1e3a8a"/>
            <text x="18.5" y="31" text-anchor="middle" fill="#bfdbfe" font-size="8" font-weight="900">築</text>
            <text x="42.5" y="31" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="900">魚</text>
            <text x="66.5" y="31" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="900">市</text>
            <text x="90" y="31" text-anchor="middle" fill="#bfdbfe" font-size="8" font-weight="900">場</text>
            <!-- Warme Hängelaterne links & Holzkiste mit Thunfisch auf Eis -->
            <ellipse cx="18" cy="44" rx="5.5" ry="7" fill="#ef4444" stroke="#991b1b" stroke-width="1"/>
            <rect x="15" y="42" width="6" height="4" fill="#FEF08A"/>
            <rect x="30" y="39" width="64" height="15" rx="2" fill="#d97706" stroke="#92400e" stroke-width="1"/>
            <rect x="33" y="41" width="58" height="5" rx="1" fill="#e0f2fe" opacity="0.85"/>
            <ellipse cx="48" cy="45" rx="10" ry="3.2" fill="#38bdf8"/>
            <polygon points="38,45 34,42 34,48" fill="#0284c7"/>
            <ellipse cx="74" cy="45" rx="10" ry="3.2" fill="#cbd5e1"/>
            <polygon points="84,45 88,42 88,48" fill="#94a3b8"/>
          </g>
        ` : ''}

        ${extrasHtml}
      </svg>
    `;
  }
});
