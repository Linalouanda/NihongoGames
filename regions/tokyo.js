/* ============================================================================
 * 頑張RUN — Region 1: 東京 (Tokio / Kantō)
 * 10 echte Tokio-Orte, 10 Souvenirs & 10-Schichten animierte Live-Postkarte
 * ============================================================================ */
window.JAPAN_REGIONS = window.JAPAN_REGIONS || [];

window.JAPAN_REGIONS.push({
  id: 'tokyo',
  order: 1,
  jp: '東京',
  de: 'Tokio · Kantō',
  en: 'Tokyo · Kantō',
  icon: '🗼',
  ticketCost: 0, // Startregion (kostenlos offen!)
  accent: '#ef4444',
  stamps: [
    {
      id: 'tk_asakusa', kanji: '浅草', hanko: '雷門', souvenir: '🏮',
      souvenirDe: 'Asakusa-Laterne', souvenirEn: 'Asakusa Lantern',
      placeDe: 'Asakusa • Kaminarimon', placeEn: 'Asakusa • Kaminarimon',
      factDe: 'Die rote Riesen-Laterne am Donnertor wiegt rund 700 kg.',
      factEn: 'The giant red lantern at Kaminarimon weighs around 700 kg.',
      reqDe: '3 Spielrunden abschließen', reqEn: 'Finish 3 game rounds',
      check: s => s.plays >= 3,
      progress: s => `${Math.min(3, s.plays)}/3`,
      pct: s => Math.min(100, Math.round((s.plays / 3) * 100))
    },
    {
      id: 'tk_ueno', kanji: '上野', hanko: '桜園', souvenir: '🌸',
      souvenirDe: 'Ueno-Sakura', souvenirEn: 'Ueno Sakura',
      placeDe: 'Ueno-Park • Kirschblüte', placeEn: 'Ueno Park • Sakura',
      factDe: 'Im Frühling säumen über 1.000 Kirschbäume die Allee im Ueno-Park.',
      factEn: 'Over 1,000 cherry trees line Ueno Park’s pathways every spring.',
      reqDe: '10 Wörter im Langzeit-Gedächtnis', reqEn: '10 words in long-term memory',
      check: s => s.srsMastered >= 10,
      progress: s => `${Math.min(10, s.srsMastered)}/10`,
      pct: s => Math.min(100, Math.round((s.srsMastered / 10) * 100))
    },
    {
      id: 'tk_shibuya', kanji: '渋谷', hanko: '忠犬', souvenir: '🐕',
      souvenirDe: 'Hachikō-Statue', souvenirEn: 'Hachikō Statue',
      placeDe: 'Shibuya • Hachikō', placeEn: 'Shibuya • Hachikō',
      factDe: 'Der treue Akita-Hund Hachikō wartete neun Jahre lang am Bahnhof Shibuya.',
      factEn: 'Loyal Akita dog Hachikō waited at Shibuya Station for nine years.',
      reqDe: '3 Tage Streak erreichen', reqEn: 'Reach a 3-day streak',
      check: s => s.streak >= 3,
      progress: s => `🔥 ${Math.min(3, s.streak)}/3`,
      pct: s => Math.min(100, Math.round((s.streak / 3) * 100))
    },
    {
      id: 'tk_tower', kanji: '芝塔', hanko: '東京', souvenir: '🗼',
      souvenirDe: 'Tokyo-Tower-Pin', souvenirEn: 'Tokyo Tower Pin',
      placeDe: 'Tokyo Tower • Minato', placeEn: 'Tokyo Tower • Minato',
      factDe: 'Mit 333 Metern leuchtet der rot-weiße Turm seit 1958 über Tokio.',
      factEn: 'Standing 333 m tall, the red-and-white tower has lit Tokyo since 1958.',
      reqDe: '250 Koban verdienen', reqEn: 'Earn 250 Koban',
      check: s => s.totalKoban >= 250,
      progress: s => `${Math.min(250, s.totalKoban)}/250 🪙`,
      pct: s => Math.min(100, Math.round((s.totalKoban / 250) * 100))
    },
    {
      id: 'tk_yamanote', kanji: '山手', hanko: '環状', souvenir: '🚃',
      souvenirDe: 'Yamanote-Pass', souvenirEn: 'Yamanote Pass',
      placeDe: 'Yamanote-Linie • Brücke', placeEn: 'Yamanote Line • Bridge',
      factDe: 'Die grüne Ringbahn umrundet Tokio in knapp einer Stunde mit 30 Stationen.',
      factEn: 'The iconic green loop circles Tokyo’s 30 stations in about an hour.',
      reqDe: '15 Wörter im Onsen wiederholen', reqEn: 'Review 15 words in Onsen',
      check: s => s.onsenCleared >= 15,
      progress: s => `♨️ ${Math.min(15, s.onsenCleared)}/15`,
      pct: s => Math.min(100, Math.round((s.onsenCleared / 15) * 100))
    },
    {
      id: 'tk_sumida', kanji: '隅田', hanko: '屋形', souvenir: '⛵',
      souvenirDe: 'Laternenboot', souvenirEn: 'Lantern Boat',
      placeDe: 'Sumida-Fluss • Yakatabune', placeEn: 'Sumida River • Yakatabune',
      factDe: 'Traditionelle Yakatabune-Boote schmücken den Sumida-Fluss abends mit Laternen.',
      factEn: 'Traditional Yakatabune boats glow with paper lanterns along the Sumida.',
      reqDe: '1 Liste mind. 50 % (1-Auge-Daruma)', reqEn: '1 list at 50%+ (1-Eye Daruma)',
      check: s => s.lists50 >= 1,
      progress: s => `${Math.min(1, s.lists50)}/1 👹`,
      pct: s => Math.min(100, Math.round((s.lists50 / 1) * 100))
    },
    {
      id: 'tk_meiji', kanji: '明治', hanko: '神宮', souvenir: '🎐',
      souvenirDe: 'Fūrin-Windspiel', souvenirEn: 'Fūrin Wind Chime',
      placeDe: 'Meiji-Schrein • Harajuku', placeEn: 'Meiji Shrine • Harajuku',
      factDe: 'Mitten in der Megastadt umgibt ein Wald aus 100.000 Bäumen den Schrein.',
      factEn: 'A tranquil forest of 100,000 trees surrounds the shrine right inside Tokyo.',
      reqDe: '25 Wörter im Langzeit-Gedächtnis', reqEn: '25 words in long-term memory',
      check: s => s.srsMastered >= 25,
      progress: s => `${Math.min(25, s.srsMastered)}/25`,
      pct: s => Math.min(100, Math.round((s.srsMastered / 25) * 100))
    },
    {
      id: 'tk_gotokuji', kanji: '豪徳', hanko: '招猫', souvenir: '🐱',
      souvenirDe: 'Maneki-Neko', souvenirEn: 'Maneki-Neko',
      placeDe: 'Gōtokuji • Winkekatzen', placeEn: 'Gōtokuji • Lucky Cats',
      factDe: 'Tausende weiße Winkekatzen stehen hier als Dank für erfüllte Wünsche.',
      factEn: 'Thousands of white beckoning cats fill this quiet Tokyo temple.',
      reqDe: '5 Tage Streak oder 15 Runden', reqEn: '5-day streak or 15 rounds',
      check: s => s.streak >= 5 || s.plays >= 15,
      progress: s => s.streak >= 5 ? '5/5 🔥' : `${Math.min(15, s.plays)}/15`,
      pct: s => Math.min(100, Math.max(Math.round((s.streak / 5) * 100), Math.round((s.plays / 15) * 100)))
    },
    {
      id: 'tk_skytree', kanji: '押上', hanko: '晴空', souvenir: '✨',
      souvenirDe: 'Skytree-Stern', souvenirEn: 'Skytree Star',
      placeDe: 'Tokyo Skytree • 634 m', placeEn: 'Tokyo Skytree • 634 m',
      factDe: '6-3-4 klingt auf Japanisch wie „Mu-sa-shi“, der alte Name der Region Tokio.',
      factEn: '6-3-4 reads as “Mu-sa-shi” in Japanese — the historic name of Tokyo’s province.',
      reqDe: '50 Wörter Langzeit oder 800 Koban', reqEn: '50 long-term words or 800 Koban',
      check: s => s.srsMastered >= 50 || s.totalKoban >= 800,
      progress: s => `${Math.min(50, s.srsMastered)}/50`,
      pct: s => Math.min(100, Math.max(Math.round((s.srsMastered / 50) * 100), Math.round((s.totalKoban / 800) * 100)))
    },
    {
      id: 'tk_kamakura', kanji: '鎌倉', hanko: '成就', souvenir: '👹',
      souvenirDe: '2-Augen-Daruma', souvenirEn: '2-Eye Daruma',
      placeDe: 'Tokio-Bucht • Hanabi-Finale', placeEn: 'Tokyo Bay • Hanabi Finale',
      factDe: 'Im Sommer erleuchtet das Sumida-Feuerwerk (Hanabi) den gesamten Nachthimmel.',
      factEn: 'Every summer, Sumida Hanabi fireworks illuminate the Tokyo night sky.',
      reqDe: '1 komplette Liste auf 100 % meistern', reqEn: 'Master 1 full list to 100%',
      check: s => s.masteredLists >= 1,
      progress: s => `${Math.min(1, s.masteredLists)}/1 👹`,
      pct: s => Math.min(100, Math.round((s.masteredLists / 1) * 100))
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
        </defs>

        <!-- Himmel, Mond/Sonne & weiche Wolken -->
        <rect width="420" height="260" fill="url(#tkSky)"/>
        <circle cx="316" cy="76" r="64" fill="url(#tkSun)"/>
        <circle cx="316" cy="76" r="22" fill="#FEF9C3" opacity="0.95"/>

        <g class="pc-cloud" fill="#FFFFFF" opacity="${isNight ? '0.14' : '0.24'}">
          <ellipse cx="96" cy="78" rx="44" ry="11"/><ellipse cx="126" cy="74" rx="26" ry="9"/>
          <ellipse cx="352" cy="104" rx="40" ry="10"/>
        </g>

        ${count >= 4 ? `
          <g fill="#F8FAFC" opacity="0.78">
            <circle cx="48" cy="34" r="1.1"/><circle cx="116" cy="26" r="1"/><circle cx="192" cy="40" r="1.2"/>
            <circle cx="252" cy="24" r="1"/><circle cx="372" cy="38" r="1.2"/><circle cx="396" cy="64" r="1"/>
          </g>
        ` : ''}

        <!-- 10) Hanabi-Feuerwerk (Kamakura / Finale) -->
        ${has('tk_kamakura') ? `
          <g transform="translate(208, 66)">
            <g class="pc-firework">
              <g stroke="#FDE047" stroke-width="1.6" stroke-linecap="round">
                <line x1="0" y1="-22" x2="0" y2="-8"/><line x1="0" y1="8" x2="0" y2="22"/>
                <line x1="-22" y1="0" x2="-8" y2="0"/><line x1="8" y1="0" x2="22" y2="0"/>
                <line x1="-16" y1="-16" x2="-6" y2="-6"/><line x1="6" y1="6" x2="16" y2="16"/>
                <line x1="16" y1="-16" x2="6" y2="-6"/><line x1="-6" y1="6" x2="-16" y2="16"/>
              </g>
              <circle cx="0" cy="0" r="3" fill="#FFFBEB"/>
            </g>
          </g>
          <g transform="translate(132, 54) scale(0.72)">
            <g class="pc-firework" style="animation-delay:-1.6s;">
              <g stroke="#F472B6" stroke-width="1.8" stroke-linecap="round">
                <line x1="0" y1="-20" x2="0" y2="-7"/><line x1="0" y1="7" x2="0" y2="20"/>
                <line x1="-20" y1="0" x2="-7" y2="0"/><line x1="7" y1="0" x2="20" y2="0"/>
                <line x1="-14" y1="-14" x2="-5" y2="-5"/><line x1="5" y1="5" x2="14" y2="14"/>
                <line x1="14" y1="-14" x2="5" y2="-5"/><line x1="-5" y1="5" x2="-14" y2="14"/>
              </g>
            </g>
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

        <!-- 7) Meiji-Schrein Wald-Hain im Hintergrund rechts -->
        ${has('tk_meiji') ? `
          <g fill="#14532d" opacity="0.92">
            <circle cx="318" cy="166" r="18"/><circle cx="342" cy="162" r="22"/><circle cx="372" cy="166" r="20"/><circle cx="398" cy="162" r="22"/>
            <rect x="364" y="148" width="4" height="24" fill="#92400e"/>
            <rect x="384" y="148" width="4" height="24" fill="#92400e"/>
            <path d="M358 148 Q376 152 394 148 L392 153 Q376 156 360 153 Z" fill="#b45309"/>
          </g>
        ` : ''}

        <!-- Sumida-Fluss mit sanftem Mond-Schimmer -->
        <rect x="0" y="174" width="420" height="86" fill="url(#tkRiver)"/>
        <g fill="#FEF9C3" opacity="0.28">
          <ellipse cx="316" cy="196" rx="34" ry="3"/><ellipse cx="310" cy="212" rx="26" ry="2.5"/><ellipse cx="322" cy="228" rx="18" ry="2"/>
        </g>

        <!-- 5) Yamanote-Brücke + fahrende grüne Yamanote-Bahn! -->
        ${has('tk_yamanote') ? `
          <g>
            <rect x="0" y="171" width="420" height="5" fill="#334155"/>
            <path d="M128 171 Q178 152 228 171 M228 171 Q278 152 328 171" stroke="#475569" stroke-width="2.5" fill="none"/>
            <g class="pc-train">
              <rect x="0" y="162" width="54" height="9" rx="2.5" fill="#e2e8f0" stroke="#334155" stroke-width="0.8"/>
              <rect x="0" y="166" width="54" height="2.6" fill="#65a30d"/>
              <rect x="5" y="163.5" width="7" height="3" rx="0.5" fill="#fef08a"/>
              <rect x="16" y="163.5" width="7" height="3" rx="0.5" fill="#fef08a"/>
              <rect x="27" y="163.5" width="7" height="3" rx="0.5" fill="#fef08a"/>
              <rect x="38" y="163.5" width="7" height="3" rx="0.5" fill="#fef08a"/>
            </g>
          </g>
        ` : ''}

        <!-- 6) Yakatabune-Laternenboot schaukelt sanft auf dem Sumida-Fluss -->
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
            <!-- Schwingende rote Kaminarimon-Laterne -->
            <g class="pc-sway" style="transform-origin: 72px 153px;">
              <ellipse cx="72" cy="174" rx="16" ry="20" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
              <rect x="64" y="152" width="16" height="5" rx="1.5" fill="#1e293b"/>
              <rect x="64" y="191" width="16" height="5" rx="1.5" fill="#1e293b"/>
              <text x="72" y="179" text-anchor="middle" fill="#1e293b" font-size="13" font-weight="900">雷</text>
            </g>
          </g>
        ` : ''}

        <!-- 2) Ueno-Sakura-Baum mit wehenden Kirschblüten -->
        ${has('tk_ueno') ? `
          <g>
            <path d="M396 226 Q388 186 368 158 Q352 142 332 138" stroke="#451a03" stroke-width="6.5" fill="none" stroke-linecap="round"/>
            <circle cx="338" cy="134" r="22" fill="#fbcfe8" opacity="0.93"/>
            <circle cx="368" cy="126" r="26" fill="#f9a8d4" opacity="0.93"/>
            <circle cx="398" cy="138" r="22" fill="#fbcfe8" opacity="0.9"/>
            <ellipse class="dojo-petal" cx="352" cy="144" rx="3.4" ry="1.9" fill="#fbcfe8"/>
            <ellipse class="dojo-petal" style="animation-delay:-1.6s;" cx="318" cy="126" rx="3" ry="1.8" fill="#f9a8d4"/>
            <ellipse class="dojo-petal" style="animation-delay:-3.2s;" cx="378" cy="136" rx="3.2" ry="1.8" fill="#fce7f3"/>
          </g>
        ` : ''}

        <!-- 8) Gōtokuji Maneki-Neko + warme Chōchin-Lichterkette -->
        ${has('tk_gotokuji') ? `
          <g>
            <path d="M120 156 Q200 172 332 152" stroke="#1e293b" stroke-width="1.2" fill="none" opacity="0.7"/>
            <circle cx="152" cy="162" r="4.5" fill="#fde047" class="dojo-lamp-glow"/>
            <circle cx="192" cy="166" r="4.5" fill="#fb7185"/>
            <circle cx="236" cy="165" r="4.5" fill="#fde047"/>
            <circle cx="280" cy="160" r="4.5" fill="#fb7185"/>
            <!-- Kleine weiße Maneki-Neko rechts auf der Mauer -->
            <g transform="translate(362, 204)">
              <ellipse cx="10" cy="18" rx="9" ry="11" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
              <circle cx="10" cy="8" r="7" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
              <polygon points="4,4 7,0 9,4" fill="#ffffff"/><polygon points="11,4 13,0 16,4" fill="#ffffff"/>
              <rect x="4" y="13" width="12" height="3" rx="1.5" fill="#ef4444"/>
              <circle cx="10" cy="15.5" r="2" fill="#facc15"/>
            </g>
          </g>
        ` : ''}

        ${extrasHtml}
      </svg>
    `;
  }
});
