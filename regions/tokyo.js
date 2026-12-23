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
      reqDe: '1 Tutor-Etappe abschließen', reqEn: 'Complete 1 Tutor step',
      check: s => s.tutorSteps >= 1,
      progress: s => `${Math.min(1, s.tutorSteps)}/1 🧭`,
      pct: s => Math.min(100, Math.round((s.tutorSteps / 1) * 100))
    },
    {
      id: 'tk_ueno', kanji: '観覧', hanko: '東京', souvenir: '🎡',
      souvenirDe: 'Tokio-Riesenrad', souvenirEn: 'Tokyo Ferris Wheel',
      placeDe: 'Tokio • Big-O Riesenrad', placeEn: 'Tokyo • Big O Ferris Wheel',
      factDe: 'Das berühmte „Big O“-Riesenrad in Tokio hat keine Speichen – mitten durch das Zentrum fährt eine Achterbahn!',
      factEn: 'Tokyo’s famous “Big O” Ferris wheel is hubless — a roller coaster speeds right through its center!',
      reqDe: '2 Tutor-Etappen & 5 Onsen-Wiederholungen', reqEn: '2 Tutor steps & 5 Onsen reviews',
      check: s => s.tutorSteps >= 2 && s.onsenCleared >= 5,
      progress: s => `🧭 ${Math.min(2, s.tutorSteps)}/2 · ♨️ ${Math.min(5, s.onsenCleared)}/5`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.tutorSteps / 2) + Math.min(1, s.onsenCleared / 5)) / 2) * 100))
    },
    {
      id: 'tk_shibuya', kanji: '渋谷', hanko: '忠犬', souvenir: '🐕',
      souvenirDe: 'Hachikō-Statue', souvenirEn: 'Hachikō Statue',
      placeDe: 'Shibuya • Hachikō', placeEn: 'Shibuya • Hachikō',
      factDe: 'Der treue Akita-Hund Hachikō wartete neun Jahre lang am Bahnhof Shibuya.',
      factEn: 'Loyal Akita dog Hachikō waited at Shibuya Station for nine years.',
      reqDe: '1 Liste ≥ 50 % & 10 Langzeit-Wörter', reqEn: '1 list ≥ 50% & 10 long-term words',
      check: s => s.lists50 >= 1 && s.srsMastered >= 10,
      progress: s => `${Math.min(10, s.srsMastered)}/10 · ${Math.min(1, s.lists50)}/1`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.lists50) + Math.min(1, s.srsMastered / 10)) / 2) * 100))
    },
    {
      id: 'tk_tower', kanji: '芝塔', hanko: '東京', souvenir: '🗼',
      souvenirDe: 'Tokyo-Tower-Pin', souvenirEn: 'Tokyo Tower Pin',
      placeDe: 'Tokyo Tower • Minato', placeEn: 'Tokyo Tower • Minato',
      factDe: 'Mit 333 Metern leuchtet der rot-weiße Turm seit 1958 über Tokio.',
      factEn: 'Standing 333 m tall, the red-and-white tower has lit Tokyo since 1958.',
      reqDe: '4 Tutor-Etappen & 15 Onsen-Wiederholungen', reqEn: '4 Tutor steps & 15 Onsen reviews',
      check: s => s.tutorSteps >= 4 && s.onsenCleared >= 15,
      progress: s => `🧭 ${Math.min(4, s.tutorSteps)}/4 · ♨️ ${Math.min(15, s.onsenCleared)}/15`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.tutorSteps / 4) + Math.min(1, s.onsenCleared / 15)) / 2) * 100))
    },
    {
      id: 'tk_rainbow', kanji: '虹橋', hanko: '台場', souvenir: '🌉',
      souvenirDe: 'Rainbow Bridge', souvenirEn: 'Rainbow Bridge',
      placeDe: 'Odaiba • Rainbow Bridge', placeEn: 'Odaiba • Rainbow Bridge',
      factDe: 'Die 798 m lange Hängebrücke über der Tokio-Bucht leuchtet abends in bunten Farben.',
      factEn: 'This 798 m suspension bridge across Tokyo Bay glows with colorful lights at night.',
      reqDe: '1 komplette Liste auf 100 % meistern', reqEn: 'Master 1 full list to 100%',
      check: s => s.masteredLists >= 1,
      progress: s => `${Math.min(1, s.masteredLists)}/1 (100%)`,
      pct: s => Math.min(100, Math.round((s.masteredLists / 1) * 100))
    },
    {
      id: 'tk_sumida', kanji: '隅田', hanko: '屋形', souvenir: '⛵',
      souvenirDe: 'Laternenboot', souvenirEn: 'Lantern Boat',
      placeDe: 'Sumida-Fluss • Yakatabune', placeEn: 'Sumida River • Yakatabune',
      factDe: 'Traditionelle Yakatabune-Boote schmücken den Sumida-Fluss abends mit Laternen.',
      factEn: 'Traditional Yakatabune boats glow with paper lanterns along the Sumida.',
      reqDe: '3 Tage Streak & 25 Langzeit-Wörter', reqEn: '3-day streak & 25 long-term words',
      check: s => s.streak >= 3 && s.srsMastered >= 25,
      progress: s => `🔥 ${Math.min(3, s.streak)}/3 · ${Math.min(25, s.srsMastered)}/25`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.streak / 3) + Math.min(1, s.srsMastered / 25)) / 2) * 100))
    },
    {
      id: 'tk_tsukiji', kanji: '築地', hanko: '魚河岸', souvenir: '🐟',
      souvenirDe: 'Tsukiji-Thunfisch', souvenirEn: 'Tsukiji Tuna',
      placeDe: 'Tsukiji • Fischmarkt', placeEn: 'Tsukiji • Fish Market',
      factDe: 'Schon um 5 Uhr morgens werden auf Tokios legendärem Fischmarkt riesige Thunfische versteigert.',
      factEn: 'At 5 a.m. every morning, giant bluefin tuna are auctioned at Tokyo’s legendary fish market.',
      reqDe: '2 Listen ≥ 50 % & 30 Onsen-Wiederholungen', reqEn: '2 lists ≥ 50% & 30 Onsen reviews',
      check: s => s.lists50 >= 2 && s.onsenCleared >= 30,
      progress: s => `${Math.min(2, s.lists50)}/2 · ♨️ ${Math.min(30, s.onsenCleared)}/30`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.lists50 / 2) + Math.min(1, s.onsenCleared / 30)) / 2) * 100))
    },
    {
      id: 'tk_meiji', kanji: '明治', hanko: '神宮', souvenir: '🎐',
      souvenirDe: 'Fūrin-Windspiel', souvenirEn: 'Fūrin Wind Chime',
      placeDe: 'Meiji-Schrein • Harajuku', placeEn: 'Meiji Shrine • Harajuku',
      factDe: 'Mitten in der Megastadt umgibt ein ruhiger Wald aus 100.000 Bäumen den Schrein.',
      factEn: 'A tranquil forest of 100,000 trees surrounds the shrine right inside Tokyo.',
      reqDe: '2 komplette Listen auf 100 % meistern', reqEn: 'Master 2 full lists to 100%',
      check: s => s.masteredLists >= 2,
      progress: s => `${Math.min(2, s.masteredLists)}/2 (100%)`,
      pct: s => Math.min(100, Math.round((s.masteredLists / 2) * 100))
    },
    {
      id: 'tk_skytree', kanji: '押上', hanko: '晴空', souvenir: '✨',
      souvenirDe: 'Skytree-Stern', souvenirEn: 'Skytree Star',
      placeDe: 'Tokyo Skytree • 634 m', placeEn: 'Tokyo Skytree • 634 m',
      factDe: '6-3-4 klingt auf Japanisch wie „Mu-sa-shi“, der historische Name der Region Tokio.',
      factEn: '6-3-4 reads as “Mu-sa-shi” in Japanese — the historic name of Tokyo’s province.',
      reqDe: '5 Tage Streak & 50 Langzeit-Wörter', reqEn: '5-day streak & 50 long-term words',
      check: s => s.streak >= 5 && s.srsMastered >= 50,
      progress: s => `🔥 ${Math.min(5, s.streak)}/5 · ${Math.min(50, s.srsMastered)}/50`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.streak / 5) + Math.min(1, s.srsMastered / 50)) / 2) * 100))
    },
    {
      id: 'tk_kamakura', kanji: '皇居', hanko: '江戸', souvenir: '🏯',
      souvenirDe: 'Kaiserpalast-Wappen', souvenirEn: 'Imperial Palace Crest',
      placeDe: 'Kaiserpalast • Nijūbashi', placeEn: 'Imperial Palace • Nijūbashi',
      factDe: 'Der Kaiserpalast ruht auf den gewaltigen Steinmauern der alten Edo-Burg – eine ruhige grüne Oase mitten in Tokio.',
      factEn: 'The Imperial Palace rests on the massive stone walls of Edo Castle — a tranquil oasis right in central Tokyo.',
      reqDe: '3 Listen auf 100 % & 50 Onsen-Wiederholungen', reqEn: '3 lists at 100% & 50 Onsen reviews',
      check: s => s.masteredLists >= 3 && s.onsenCleared >= 50,
      progress: s => `${Math.min(3, s.masteredLists)}/3 · ♨️ ${Math.min(50, s.onsenCleared)}/50`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 3) + Math.min(1, s.onsenCleared / 50)) / 2) * 100))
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
        <circle cx="316" cy="74" r="64" fill="url(#tkSun)"/>
        <circle cx="316" cy="74" r="22" fill="#FEF9C3" opacity="0.95"/>

        <g class="pc-cloud" fill="#FFFFFF" opacity="${isNight ? '0.14' : '0.24'}">
          <ellipse cx="96" cy="76" rx="44" ry="11"/><ellipse cx="126" cy="72" rx="26" ry="9"/>
          <ellipse cx="352" cy="102" rx="40" ry="10"/>
        </g>

        ${count >= 4 ? `
          <g fill="#F8FAFC" opacity="0.78">
            <circle cx="48" cy="34" r="1.1"/><circle cx="116" cy="26" r="1"/><circle cx="192" cy="40" r="1.2"/>
            <circle cx="252" cy="24" r="1"/><circle cx="372" cy="38" r="1.2"/><circle cx="396" cy="64" r="1"/>
          </g>
        ` : ''}

        <!-- 10) Kaiserpalast (皇居) & Nijūbashi-Bogenbrücke (Edo-Burg-Wachburg auf Steinmauer!) -->
        ${has('tk_kamakura') ? `
          <g transform="translate(22, 114)">
            <!-- Alte Edo-Steinmauer -->
            <path d="M4 58 L14 34 H68 L78 58 Z" fill="#64748b" stroke="#334155" stroke-width="1.2"/>
            <!-- Weißer Kaiserpalast-Turm (Fushimi Yagura) mit grünen Kupferdächern -->
            <rect x="20" y="18" width="42" height="17" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.9"/>
            <path d="M12 20 Q41 11 70 20 L64 24 H18 Z" fill="#0f766e" stroke="#134e4a" stroke-width="0.8"/>
            <rect x="28" y="6" width="26" height="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/>
            <path d="M22 8 Q41 0 60 8 L55 11 H27 Z" fill="#0f766e" stroke="#134e4a" stroke-width="0.8"/>
            <!-- Goldene Dachspitzen & Fenster -->
            <circle cx="29" cy="3" r="1.4" fill="#facc15"/><circle cx="53" cy="3" r="1.4" fill="#facc15"/>
            <rect x="36" y="23" width="10" height="7" rx="1" fill="#FEF08A" opacity="0.9"/>
            <!-- Berühmte steinerne Nijūbashi-Doppelbogenbrücke -->
            <path d="M2 58 H80 V66 H2 Z" fill="#94a3b8"/>
            <path d="M10 66 A14 9 0 0 1 38 66 Z" fill="#1e3a5f"/>
            <path d="M44 66 A14 9 0 0 1 72 66 Z" fill="#1e3a5f"/>
          </g>
        ` : ''}

        <!-- 9) Tokyo Skytree am Horizont -->
        ${has('tk_skytree') ? `
          <g>
            <path d="M342 174 L351 74 L355 74 L364 174 Z" fill="#cbd5e1" opacity="0.92"/>
            <rect x="352" y="42" width="2" height="34" fill="#e2e8f0"/>
            <rect x="346" y="106" width="14" height="5" rx="2" fill="#38bdf8"/>
            <rect x="348" y="88" width="10" height="4" rx="2" fill="#7dd3fc"/>
            <circle cx="353" cy="42" r="2.2" fill="#ef4444" class="dojo-lamp-glow"/>
          </g>
        ` : ''}

        <!-- 3) Tokio-Abend-Skyline (Shibuya) -->
        ${has('tk_shibuya') ? `
          <g fill="#1e293b" opacity="0.92">
            <rect x="134" y="128" width="22" height="48"/><rect x="158" y="114" width="18" height="62"/>
            <rect x="179" y="132" width="24" height="44"/><rect x="242" y="120" width="22" height="56"/>
            <rect x="267" y="108" width="20" height="68"/><rect x="290" y="130" width="26" height="46"/>
            <g fill="#FDE68A" opacity="0.72">
              <rect x="140" y="136" width="3" height="4"/><rect x="148" y="146" width="3" height="4"/>
              <rect x="163" y="124" width="3" height="4"/><rect x="168" y="138" width="3" height="4"/>
              <rect x="248" y="130" width="3" height="4"/><rect x="272" y="118" width="3" height="4"/>
              <rect x="278" y="134" width="3" height="4"/><rect x="296" y="142" width="3" height="4"/>
            </g>
          </g>
        ` : `
          <path d="M0 166 Q110 148 220 162 Q324 146 420 164 L420 185 L0 185 Z" fill="#0f172a" opacity="0.38"/>
        `}

        <!-- 4) Tokyo Tower (rot-weiß mit blinkendem Leuchtfeuer!) -->
        ${has('tk_tower') ? `
          <g>
            <path d="M204 174 L217 82 L223 82 L236 174 Z" fill="none" stroke="#ef4444" stroke-width="3.2"/>
            <path d="M210 174 L218 112 L222 112 L230 174" fill="none" stroke="#f8fafc" stroke-width="2"/>
            <rect x="211" y="124" width="18" height="6" rx="1.5" fill="#f8fafc" stroke="#ef4444" stroke-width="1.2"/>
            <rect x="215" y="102" width="10" height="4.5" rx="1" fill="#f8fafc" stroke="#ef4444" stroke-width="1"/>
            <line x1="220" y1="82" x2="220" y2="66" stroke="#f8fafc" stroke-width="2"/>
            <circle cx="220" cy="65" r="2.6" fill="#fef08a" class="dojo-lamp-glow"/>
          </g>
        ` : ''}

        <!-- 8) Meiji-Schrein Wald-Hain im Hintergrund rechts -->
        ${has('tk_meiji') ? `
          <g fill="#14532d" opacity="0.92">
            <circle cx="318" cy="166" r="18"/><circle cx="342" cy="162" r="22"/><circle cx="372" cy="166" r="20"/><circle cx="398" cy="162" r="22"/>
            <rect x="364" y="148" width="4" height="24" fill="#92400e"/>
            <rect x="384" y="148" width="4" height="24" fill="#92400e"/>
            <path d="M358 148 Q376 152 394 148 L392 153 Q376 156 360 153 Z" fill="#b45309"/>
          </g>
        ` : ''}

        <!-- Tokio-Bucht / Sumida-Fluss -->
        <rect x="0" y="174" width="420" height="86" fill="url(#tkRiver)"/>
        <g fill="#FEF9C3" opacity="0.28">
          <ellipse cx="316" cy="196" rx="34" ry="3"/><ellipse cx="310" cy="212" rx="26" ry="2.5"/><ellipse cx="322" cy="228" rx="18" ry="2"/>
        </g>

        <!-- 5) RAINBOW BRIDGE (Odaiba – weiße Doppeltürme, leuchtende Regenbogen-Kabel & fahrende Lichter!) -->
        ${has('tk_rainbow') ? `
          <g>
            <!-- Zwei markante weiße Hängebrücken-Pylone -->
            <g stroke="#f8fafc" stroke-width="3.2" fill="none">
              <line x1="154" y1="126" x2="154" y2="180"/><line x1="168" y1="126" x2="168" y2="180"/>
              <line x1="154" y1="138" x2="168" y2="138"/><line x1="154" y1="154" x2="168" y2="154"/>
              <line x1="274" y1="126" x2="274" y2="180"/><line x1="288" y1="126" x2="288" y2="180"/>
              <line x1="274" y1="138" x2="288" y2="138"/><line x1="274" y1="154" x2="288" y2="154"/>
            </g>
            <!-- Bunt beleuchtete Tragseile (Rainbow-Schimmer!) -->
            <path d="M88 172 Q128 164 161 128 Q221 174 281 128 Q314 164 356 172" stroke="url(#rbGlow)" stroke-width="2.4" fill="none"/>
            <g stroke="#e2e8f0" stroke-width="0.9" opacity="0.65">
              <line x1="184" y1="146" x2="184" y2="171"/><line x1="204" y1="155" x2="204" y2="171"/>
              <line x1="221" y1="158" x2="221" y2="171"/><line x1="238" y1="155" x2="238" y2="171"/>
              <line x1="258" y1="146" x2="258" y2="171"/>
            </g>
            <!-- Brückendeck + schimmernde Regenbogen-Reflexion im Wasser -->
            <rect x="64" y="170" width="316" height="4.5" rx="1.5" fill="#e2e8f0"/>
            <rect x="148" y="174.5" width="146" height="2" fill="url(#rbGlow)" opacity="0.85"/>
            <rect x="162" y="182" width="118" height="3" rx="1.5" fill="url(#rbGlow)" opacity="0.28"/>
            <g class="pc-train">
              <rect x="0" y="165" width="38" height="5" rx="2" fill="#f8fafc"/>
              <rect x="4" y="166.5" width="6" height="2" fill="#fde047"/><rect x="14" y="166.5" width="6" height="2" fill="#fde047"/><rect x="24" y="166.5" width="6" height="2" fill="#fde047"/>
            </g>
          </g>
        ` : ''}

        <!-- 6) Yakatabune-Laternenboot schaukelt sanft auf dem Wasser -->
        ${has('tk_sumida') ? `
          <g class="pc-boat" transform="translate(224, 210)">
            <path d="M0 10 L10 18 H68 L78 10 Z" fill="#451a03"/>
            <rect x="14" y="0" width="48" height="11" rx="2" fill="#78350f"/>
            <path d="M10 1 L38 -6 L66 1 Z" fill="#1e293b"/>
            <rect x="18" y="3" width="10" height="6" rx="1" fill="#FEF08A"/>
            <rect x="33" y="3" width="10" height="6" rx="1" fill="#FEF08A"/>
            <rect x="48" y="3" width="10" height="6" rx="1" fill="#FEF08A"/>
            <circle cx="14" cy="4" r="3" fill="#ef4444"/><circle cx="62" cy="4" r="3" fill="#ef4444"/>
          </g>
        ` : ''}

        <!-- Ufer-Promenade links & rechts -->
        <path d="M0 186 Q94 180 154 206 L154 260 L0 260 Z" fill="#1e293b"/>
        <path d="M312 222 Q368 206 420 202 L420 260 L312 260 Z" fill="#1e293b"/>

        <!-- 1) Asakusa Kaminarimon-Tor mit schwingender roter Riesen-Laterne (雷門)! -->
        ${has('tk_asakusa') ? `
          <g>
            <rect x="26" y="148" width="10" height="66" fill="#dc2626"/>
            <rect x="108" y="148" width="10" height="66" fill="#dc2626"/>
            <rect x="18" y="144" width="108" height="9" rx="2" fill="#b91c1c"/>
            <path d="M10 144 Q72 126 134 144 L126 150 Q72 138 18 150 Z" fill="#1e293b"/>
            <g class="pc-sway" style="transform-origin: 72px 153px;">
              <ellipse cx="72" cy="174" rx="16" ry="20" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
              <rect x="64" y="152" width="16" height="5" rx="1.5" fill="#1e293b"/>
              <rect x="64" y="191" width="16" height="5" rx="1.5" fill="#1e293b"/>
              <text x="72" y="179" text-anchor="middle" fill="#1e293b" font-size="13" font-weight="900">雷</text>
            </g>
          </g>
        ` : ''}

        <!-- 2) Tokio-Riesenrad (Big O – langsam drehend mit leuchtenden Gondeln, passt zu allen 4 Jahreszeiten!) -->
        ${has('tk_ueno') ? `
          <g transform="translate(362, 134)">
            <!-- Stützbeine -->
            <line x1="-18" y1="42" x2="-4" y2="2" stroke="#94a3b8" stroke-width="2.6"/>
            <line x1="18" y1="42" x2="4" y2="2" stroke="#94a3b8" stroke-width="2.6"/>
            <!-- Langsam drehendes leuchtendes Riesenrad -->
            <g class="pc-wheel">
              <circle cx="0" cy="0" r="26" fill="none" stroke="#f8fafc" stroke-width="2.2" opacity="0.92"/>
              <circle cx="0" cy="0" r="21" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.8"/>
              <g stroke="#cbd5e1" stroke-width="0.9" opacity="0.65">
                <line x1="0" y1="-26" x2="0" y2="26"/><line x1="-26" y1="0" x2="26" y2="0"/>
                <line x1="-18" y1="-18" x2="18" y2="18"/><line x1="18" y1="-18" x2="-18" y2="18"/>
              </g>
              <circle cx="0" cy="-26" r="3" fill="#f43f5e"/><circle cx="26" cy="0" r="3" fill="#fde047"/>
              <circle cx="0" cy="26" r="3" fill="#38bdf8"/><circle cx="-26" cy="0" r="3" fill="#a855f7"/>
              <circle cx="18" cy="-18" r="2.7" fill="#22c55e"/><circle cx="18" cy="18" r="2.7" fill="#fb923c"/>
              <circle cx="-18" cy="18" r="2.7" fill="#f472b6"/><circle cx="-18" cy="-18" r="2.7" fill="#facc15"/>
            </g>
            <circle cx="0" cy="0" r="4" fill="#1e293b" stroke="#f8fafc" stroke-width="1.5"/>
          </g>
        ` : ''}

        <!-- 3b) HACHIKŌ-STATUE (treuer Akita-Hund auf seinem Steinsockel im Vordergrund!) -->
        ${has('tk_shibuya') ? `
          <g transform="translate(114, 198)">
            <!-- Steinsockel mit kleiner Plakette -->
            <rect x="2" y="28" width="32" height="16" rx="2" fill="#475569" stroke="#94a3b8" stroke-width="1"/>
            <rect x="0" y="26" width="36" height="4" rx="1" fill="#64748b"/>
            <rect x="10" y="33" width="16" height="5" rx="1" fill="#fde68a" opacity="0.85"/>
            <!-- Sitzender Akita-Hund Hachikō (Bronze mit warmem Schimmer) -->
            <!-- Gerollter flauschiger Akita-Schwanz -->
            <path d="M9 24 C3 22 3 13 9 14" stroke="#b45309" stroke-width="4" fill="none" stroke-linecap="round"/>
            <!-- Sitzender Körper & aufrechte Vorderpfoten -->
            <ellipse cx="16" cy="20" rx="7.5" ry="7" fill="#92400e" stroke="#f59e0b" stroke-width="0.9"/>
            <rect x="19" y="18" width="3.5" height="9" rx="1.5" fill="#b45309"/>
            <rect x="15" y="19" width="3.2" height="8" rx="1.5" fill="#92400e"/>
            <!-- Kopf, Schnauze & spitze Akita-Ohren -->
            <circle cx="21" cy="11" r="6" fill="#b45309" stroke="#fbbf24" stroke-width="0.8"/>
            <polygon points="16.5,7 18,1 21,6" fill="#92400e" stroke="#fbbf24" stroke-width="0.6"/>
            <polygon points="21,6 24,1.5 25.5,7.5" fill="#b45309" stroke="#fbbf24" stroke-width="0.6"/>
            <ellipse cx="26" cy="12" rx="3" ry="2.2" fill="#d97706"/>
            <circle cx="28.5" cy="11.5" r="1.1" fill="#0f172a"/>
            <circle cx="23.2" cy="10" r="1" fill="#0f172a"/>
          </g>
        ` : ''}

        <!-- 7) TSUKIJI FISCHMARKT-STAND (blauer Noren-Vorhang, 魚-Schild & Holzkisten am Kai!) -->
        ${has('tk_tsukiji') ? `
          <g transform="translate(328, 192)">
            <!-- Holzstand mit blauer Noren-Markise -->
            <rect x="4" y="16" width="68" height="32" rx="2" fill="#78350f"/>
            <rect x="0" y="8" width="76" height="10" rx="2" fill="#1d4ed8"/>
            <!-- 3 Noren-Stoffbahnen mit weißem Fisch-Kanji (魚) -->
            <rect x="4" y="18" width="20" height="13" rx="1" fill="#1e3a8a"/>
            <rect x="28" y="18" width="20" height="13" rx="1" fill="#1e3a8a"/>
            <rect x="52" y="18" width="20" height="13" rx="1" fill="#1e3a8a"/>
            <text x="38" y="28" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="900">魚</text>
            <!-- Warme Markt-Lampe & frischer Fisch auf Eis in Holzkiste -->
            <circle cx="14" cy="36" r="3" fill="#FEF08A" class="dojo-lamp-glow"/>
            <rect x="22" y="34" width="44" height="12" rx="1.5" fill="#d97706" stroke="#92400e" stroke-width="1"/>
            <ellipse cx="36" cy="39" rx="7" ry="2.6" fill="#93c5fd"/>
            <ellipse cx="53" cy="39" rx="7" ry="2.6" fill="#cbd5e1"/>
          </g>
        ` : ''}

        ${extrasHtml}
      </svg>
    `;
  }
});
