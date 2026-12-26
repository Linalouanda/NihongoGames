/* ============================================================================
 * 頑張RUN — Region 3: 関西 (Kansai · Kyoto, Nara & Osaka)
 * 10 echte Kansai-Orte, 10 Souvenirs & 10-Schichten animierte Kyoto-Postkarte
 * ============================================================================ */
window.JAPAN_REGIONS = window.JAPAN_REGIONS || [];

window.JAPAN_REGIONS.push({
  id: 'kansai',
  order: 3,
  jp: '関西',
  de: 'Kansai · Kyoto & Nara',
  en: 'Kansai · Kyoto & Nara',
  icon: '⛩️',
  ticketCost: 3200, // Shinkansen-Ticket nach Abschluss aller 10 Chūbu-Stempel!
  accent: '#f59e0b',
  stamps: [
    {
      id: 'ks_inari', kanji: '稲荷', hanko: '千本', souvenir: '🦊',
      souvenirDe: 'Kitsune-Fuchs', souvenirEn: 'Kitsune Fox',
      placeDe: 'Kyoto • Fushimi Inari', placeEn: 'Kyoto • Fushimi Inari',
      factDe: 'Über 10.000 zinnoberrote Torii-Tore winden sich den Berg Inari hinauf.',
      factEn: 'Over 10,000 vermilion torii gates wind up sacred Mount Inari.',
      reqDe: '2 neue Listen (100 %) & 40 Onsen in Kansai', reqEn: '2 new full lists (100%) & 40 Onsen',
      check: s => s.masteredLists >= 2 && s.onsenCleared >= 40,
      progress: s => `👹 ${Math.min(2, s.masteredLists)}/2 · ♨️ ${Math.min(40, s.onsenCleared)}/40`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 2) + Math.min(1, s.onsenCleared / 40)) / 2) * 100))
    },
    {
      id: 'ks_arashiyama', kanji: '嵐山', hanko: '竹林', souvenir: '🎍',
      souvenirDe: 'Bambus-Flöte', souvenirEn: 'Bamboo Flute',
      placeDe: 'Arashiyama • Bambuswald', placeEn: 'Arashiyama Bamboo Grove',
      factDe: 'Das Rascheln der hohen Bambushalme zählt zu Japans offiziellen Klanglandschaften.',
      factEn: 'The rustling bamboo stalks are listed among Japan’s 100 Soundscapes.',
      reqDe: '4 neue Listen (100 %) & 75 Tage Streak', reqEn: '4 new full lists (100%) & 75-day streak',
      check: s => s.masteredLists >= 4 && s.streak >= 75,
      progress: s => `👹 ${Math.min(4, s.masteredLists)}/4 · 🔥 ${Math.min(75, s.streak)}/75`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 4) + Math.min(1, s.streak / 75)) / 2) * 100))
    },
    {
      id: 'ks_nara', kanji: '奈良', hanko: '鹿苑', souvenir: '🦌',
      souvenirDe: 'Nara-Hirsch', souvenirEn: 'Nara Deer',
      placeDe: 'Nara • Tempelpark', placeEn: 'Nara • Deer Park',
      factDe: 'Die frei lebenden Hirsche verbeugen sich höflich für Shika-Senbei-Kekse.',
      factEn: 'Friendly wild deer bow politely here for traditional deer crackers.',
      reqDe: '6 neue Listen (100 %) & 80 Onsen in Kansai', reqEn: '6 new full lists (100%) & 80 Onsen',
      check: s => s.masteredLists >= 6 && s.onsenCleared >= 80,
      progress: s => `👹 ${Math.min(6, s.masteredLists)}/6 · ♨️ ${Math.min(80, s.onsenCleared)}/80`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 6) + Math.min(1, s.onsenCleared / 80)) / 2) * 100))
    },
    {
      id: 'ks_kiyomizu', kanji: '清水', hanko: '紅葉', souvenir: '🍁',
      souvenirDe: 'Momiji-Ahorn', souvenirEn: 'Momiji Maple',
      placeDe: 'Kiyomizu-dera • Holzterrasse', placeEn: 'Kiyomizu-dera Temple',
      factDe: 'Die berühmte Holzterrasse hält seit Jahrhunderten ganz ohne einen einzigen Nagel.',
      factEn: 'Its soaring wooden stage was built without using a single nail.',
      reqDe: '8 neue Listen (100 %) & 1.800 neue Koban', reqEn: '8 new full lists & 1,800 new Koban',
      check: s => s.masteredLists >= 8 && s.totalKoban >= 1800,
      progress: s => `👹 ${Math.min(8, s.masteredLists)}/8 · ${Math.min(1800, s.totalKoban)}/1800 🪙`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 8) + Math.min(1, s.totalKoban / 1800)) / 2) * 100))
    },
    {
      id: 'ks_gion', kanji: '祇園', hanko: '花街', souvenir: '🪭',
      souvenirDe: 'Kyoto-Fächer', souvenirEn: 'Kyoto Folding Fan',
      placeDe: 'Gion • Laternen-Gasse', placeEn: 'Gion • Lantern District',
      factDe: 'Abends erleuchten rote Papierlaternen die alten Teehäuser in Gion.',
      factEn: 'At dusk, warm paper lanterns glow along Gion’s wooden teahouses.',
      reqDe: '10 neue Listen (100 %) & 90 Tage Streak', reqEn: '10 new full lists & 90-day streak',
      check: s => s.masteredLists >= 10 && s.streak >= 90,
      progress: s => `👹 ${Math.min(10, s.masteredLists)}/10 · 🔥 ${Math.min(90, s.streak)}/90`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 10) + Math.min(1, s.streak / 90)) / 2) * 100))
    },
    {
      id: 'ks_dotonbori', kanji: '道頓', hanko: '大阪', souvenir: '🐙',
      souvenirDe: 'Osaka-Takoyaki', souvenirEn: 'Osaka Takoyaki',
      placeDe: 'Osaka • Dōtonbori', placeEn: 'Osaka • Dōtonbori',
      factDe: '„Kuidaore“ – Osaka ist berühmt als die lebensfrohe Küche Japans.',
      factEn: 'Osaka is affectionately known as Japan’s vibrant street-food kitchen.',
      reqDe: '12 neue Listen (100 %) & 120 neue Langzeit-Wörter', reqEn: '12 new lists & 120 new long-term words',
      check: s => s.masteredLists >= 12 && s.srsMastered >= 120,
      progress: s => `👹 ${Math.min(12, s.masteredLists)}/12 · ${Math.min(120, s.srsMastered)}/120`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 12) + Math.min(1, s.srsMastered / 120)) / 2) * 100))
    },
    {
      id: 'ks_osaka', kanji: '大坂', hanko: '名城', souvenir: '🏯',
      souvenirDe: 'Osaka-Burgwappen', souvenirEn: 'Osaka Castle Crest',
      placeDe: 'Burg Osaka', placeEn: 'Osaka Castle',
      factDe: 'Mit goldenen Shachihoko-Dachfiguren wacht die Burg über den Park.',
      factEn: 'Crowned with golden roof ornaments watching over the castle moat.',
      reqDe: '14 neue Listen (100 %) & 160 Onsen in Kansai', reqEn: '14 new full lists & 160 Onsen',
      check: s => s.masteredLists >= 14 && s.onsenCleared >= 160,
      progress: s => `👹 ${Math.min(14, s.masteredLists)}/14 · ♨️ ${Math.min(160, s.onsenCleared)}/160`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 14) + Math.min(1, s.onsenCleared / 160)) / 2) * 100))
    },
    {
      id: 'ks_kinkaku', kanji: '金閣', hanko: '鹿苑', souvenir: '✨',
      souvenirDe: 'Kinkaku-Blattgold', souvenirEn: 'Kinkaku Gold Leaf',
      placeDe: 'Kinkaku-ji • Goldener Pavillon', placeEn: 'Kinkaku-ji Golden Pavilion',
      factDe: 'Die oberen beiden Stockwerke sind vollständig mit echtem Blattgold überzogen.',
      factEn: 'Its upper two floors are completely covered in shimmering gold leaf.',
      reqDe: '16 neue Listen (100 %), 105 Tage Streak & 3.000 Koban', reqEn: '16 new lists, 105-day streak & 3,000 Koban',
      check: s => s.masteredLists >= 16 && s.streak >= 105 && s.totalKoban >= 3000,
      progress: s => `👹 ${Math.min(16, s.masteredLists)}/16 · 🔥 ${Math.min(105, s.streak)}/105`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 16) + Math.min(1, s.streak / 105) + Math.min(1, s.totalKoban / 3000)) / 3) * 100))
    },
    {
      id: 'ks_himeji', kanji: '姫路', hanko: '白鷺', souvenir: '🦢',
      souvenirDe: 'Weißer Reiher', souvenirEn: 'White Heron',
      placeDe: 'Burg Himeji', placeEn: 'Himeji Castle',
      factDe: 'Wegen ihrer strahlend weißen Mauern heißt sie „Burg des weißen Reihers“.',
      factEn: 'Called “White Heron Castle” for its bright white wing-like roofs.',
      reqDe: '18 neue Listen (100 %) & 220 Onsen in Kansai', reqEn: '18 new full lists & 220 Onsen',
      check: s => s.masteredLists >= 18 && s.onsenCleared >= 220,
      progress: s => `👹 ${Math.min(18, s.masteredLists)}/18 · ♨️ ${Math.min(220, s.onsenCleared)}/220`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 18) + Math.min(1, s.onsenCleared / 220)) / 2) * 100))
    },
    {
      id: 'ks_moon', kanji: '京都', hanko: '満月', souvenir: '🌕',
      souvenirDe: 'Kyoto-Vollmond', souvenirEn: 'Kyoto Full Moon',
      placeDe: 'Kyoto • Großmeister-Nacht', placeEn: 'Kyoto • Grandmaster Night',
      factDe: 'Tsukimi – im Herbst feiert ganz Japan das ruhige Betrachten des Vollmonds.',
      factEn: 'Tsukimi is Japan’s beloved autumn tradition of admiring the harvest moon.',
      reqDe: '20 neue Listen (100 %), 120 Tage Streak & 4.500 Koban', reqEn: '20 new lists, 120-day streak & 4,500 Koban',
      check: s => s.masteredLists >= 20 && s.streak >= 120 && s.totalKoban >= 4500,
      progress: s => `👹 ${Math.min(20, s.masteredLists)}/20 · 🔥 ${Math.min(120, s.streak)}/120`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 20) + Math.min(1, s.streak / 120) + Math.min(1, s.totalKoban / 4500)) / 3) * 100))
    }
  ],
  renderPostcard(unlockedSet, extrasHtml = '') {
    const has = id => unlockedSet.has(id);
    const count = this.stamps.filter(st => has(st.id)).length;
    return `
      <svg class="w-full h-full block" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ksSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${count >= 6 ? '#1c0f24' : '#31102f'}"/>
            <stop offset="56%" stop-color="#9a3412"/>
            <stop offset="100%" stop-color="#fde047" stop-opacity="0.82"/>
          </linearGradient>
        </defs>
        <rect width="420" height="260" fill="url(#ksSky)"/>
        <!-- 10) Großmeister-Vollmond (Tsukimi) hoch über der Mitte -->
        ${has('ks_moon') ? `<circle cx="204" cy="54" r="46" fill="#FEF9C3" opacity="0.22"/>` : ''}
        <circle cx="204" cy="54" r="${has('ks_moon') ? '26' : '17'}" fill="#FEF9C3" opacity="0.95"/>

        <!-- Ferne Kyoto-Berge -->
        <path d="M0 172 Q110 128 214 156 Q318 122 420 158 L420 182 L0 182 Z" fill="#271324" opacity="0.72"/>

        <!-- 2) Arashiyama Bambuswald — GANZ LINKS (x=6..48), 100% FREI! -->
        ${has('ks_arashiyama') ? `
          <g stroke="#15803d" stroke-linecap="round" opacity="0.94">
            <line x1="14" y1="214" x2="10" y2="38" stroke-width="5.5"/>
            <line x1="27" y1="214" x2="31" y2="54" stroke-width="4.5"/>
            <line x1="41" y1="214" x2="39" y2="72" stroke-width="3.8"/>
            <ellipse cx="20" cy="72" rx="7" ry="2.2" fill="#4ade80" stroke="none"/>
            <ellipse cx="36" cy="96" rx="7" ry="2.2" fill="#22c55e" stroke="none"/>
          </g>
        ` : ''}

        <!-- 7) Burg Osaka — LINKS-MITTE AM HORIZONT (x=66..126), grüne Dächer & goldene Shachihoko! -->
        ${has('ks_osaka') ? `
          <g transform="translate(66, 100)">
            <path d="M6 68 L14 48 H46 L54 68 Z" fill="#64748b"/>
            <rect x="14" y="34" width="32" height="15" fill="#f8fafc"/>
            <path d="M8 35 L30 25 L52 35 Z" fill="#0f766e"/>
            <rect x="18" y="20" width="24" height="12" fill="#f8fafc"/>
            <path d="M12 21 L30 12 L48 21 Z" fill="#0f766e"/>
            <rect x="22" y="10" width="16" height="8" fill="#f8fafc"/>
            <path d="M17 11 L30 3 L43 11 Z" fill="#0f766e"/>
            <circle cx="24" cy="4" r="1.5" fill="#facc15"/><circle cx="36" cy="4" r="1.5" fill="#facc15"/>
            <rect x="26" y="39" width="8" height="6" fill="#FEF08A" opacity="0.9"/>
          </g>
        ` : ''}

        <!-- 4) Kiyomizu-dera Holzterrasse & Momiji-Ahorn — RECHTS-MITTE (x=244..314), 100% FREI! -->
        ${has('ks_kiyomizu') ? `
          <g transform="translate(244, 114)">
            <!-- Hohe Holzstelzen ohne Nägel -->
            <g stroke="#78350f" stroke-width="2.2">
              <line x1="12" y1="32" x2="12" y2="56"/><line x1="26" y1="32" x2="26" y2="56"/>
              <line x1="40" y1="32" x2="40" y2="56"/><line x1="54" y1="32" x2="54" y2="56"/>
              <line x1="10" y1="42" x2="56" y2="42"/><line x1="10" y1="50" x2="56" y2="50"/>
            </g>
            <!-- Tempel-Bühne & Dach -->
            <rect x="8" y="26" width="50" height="7" rx="1" fill="#92400e"/>
            <rect x="16" y="16" width="34" height="10" fill="#fef3c7"/>
            <path d="M8 17 Q33 5 58 17 L52 21 H14 Z" fill="#451a03"/>
            <!-- Leuchtend roter Momiji-Ahorn rechts an der Terrasse -->
            <circle cx="60" cy="24" r="12" fill="#dc2626" opacity="0.95"/>
            <circle cx="52" cy="14" r="9" fill="#ea580c" opacity="0.92"/>
            <ellipse class="dojo-petal" cx="56" cy="22" rx="3.4" ry="2" fill="#ef4444"/>
            <ellipse class="dojo-petal" style="animation-delay:-1.9s;" cx="42" cy="18" rx="3.1" ry="1.8" fill="#f97316"/>
          </g>
        ` : ''}

        <!-- 9) Weiße Burg Himeji — GANZ RECHTS AM HÜGEL (x=338..406), 100% FREI! -->
        ${has('ks_himeji') ? `
          <g transform="translate(338, 96)">
            <path d="M10 72 L18 52 H52 L60 72 Z" fill="#94a3b8"/>
            <rect x="16" y="36" width="38" height="17" fill="#ffffff"/>
            <path d="M8 38 L35 26 L62 38 Z" fill="#cbd5e1"/>
            <rect x="22" y="21" width="26" height="13" fill="#ffffff"/>
            <path d="M15 23 L35 12 L55 23 Z" fill="#cbd5e1"/>
            <rect x="27" y="10" width="16" height="9" fill="#ffffff"/>
            <path d="M21 12 L35 3 L49 12 Z" fill="#e2e8f0"/>
          </g>
        ` : ''}

        <!-- Spiegelteich / Kyoto-Kanal -->
        <rect x="0" y="174" width="420" height="86" fill="#1e293b"/>

        <!-- 8) Goldener Pavillon (Kinkaku-ji) — ZENTRAL AM SPIEGELTEICH (x=152..232), 100% FREI! -->
        ${has('ks_kinkaku') ? `
          <g transform="translate(154, 118)">
            <rect x="10" y="34" width="56" height="26" fill="#f59e0b" stroke="#fef08a" stroke-width="1.1"/>
            <path d="M0 36 Q38 25 76 36 L68 41 H8 Z" fill="#b45309"/>
            <rect x="20" y="16" width="36" height="17" fill="#fbbf24" stroke="#fef08a" stroke-width="1"/>
            <path d="M12 18 Q38 8 64 18 L57 22 H19 Z" fill="#92400e"/>
            <circle cx="38" cy="8" r="2.2" fill="#fde047"/>
            <rect x="30" y="45" width="16" height="10" fill="#FEF08A" opacity="0.92"/>
            <ellipse cx="38" cy="74" rx="36" ry="7" fill="#fbbf24" opacity="0.26"/>
          </g>
        ` : ''}

        <!-- Ufer-Böschung links & rechts -->
        <path d="M0 208 Q84 202 146 226 L146 260 L0 260 Z" fill="#1c1917"/>
        <path d="M244 226 Q332 204 420 202 L420 260 L244 260 Z" fill="#1c1917"/>

        <!-- 1) Fushimi Inari Rote Torii-Allee — LINKS IM VORDERGRUND (x=66..142, unter Burg Osaka!) -->
        ${has('ks_inari') ? `
          <g>
            <g transform="translate(106,170) scale(0.62)"><rect x="8" y="12" width="6" height="44" fill="#dc2626"/><rect x="44" y="12" width="6" height="44" fill="#dc2626"/><path d="M0 10 Q29 16 58 10 L54 16 Q29 20 4 16 Z" fill="#ef4444"/></g>
            <g transform="translate(88,178) scale(0.76)"><rect x="8" y="12" width="6" height="46" fill="#dc2626"/><rect x="44" y="12" width="6" height="46" fill="#dc2626"/><path d="M0 10 Q29 16 58 10 L54 16 Q29 20 4 16 Z" fill="#ef4444"/></g>
            <g transform="translate(68,186) scale(0.92)"><rect x="8" y="12" width="7" height="50" fill="#dc2626"/><rect x="46" y="12" width="7" height="50" fill="#dc2626"/><rect x="2" y="22" width="57" height="5" fill="#b91c1c"/><path d="M0 10 Q30 16 61 10 L57 17 Q30 22 4 17 Z" fill="#ef4444"/></g>
          </g>
        ` : ''}

        <!-- 3) Nara-Hirsch — UNTEN GANZ LINKS (x=12..56, y=214..252), 100% FREI! -->
        ${has('ks_nara') ? `
          <g transform="translate(14, 214)" fill="#b45309">
            <ellipse cx="14" cy="14" rx="11" ry="6"/>
            <rect x="6" y="18" width="3" height="12"/><rect x="19" y="18" width="3" height="12"/>
            <rect x="21" y="4" width="4" height="12"/><circle cx="25" cy="4" r="4"/>
            <polygon points="22,1 23,-4 25,1" fill="#78350f"/>
            <circle cx="10" cy="13" r="1.2" fill="#fef3c7"/><circle cx="15" cy="12" r="1.2" fill="#fef3c7"/>
          </g>
        ` : ''}

        <!-- 5) Gion Laternen-Teehaus — UNTEN MITTE-RECHTS (x=244..312, y=200..252) -->
        ${has('ks_gion') ? `
          <g transform="translate(246, 200)">
            <rect x="6" y="14" width="54" height="36" rx="2" fill="#451a03" stroke="#78350f" stroke-width="1"/>
            <path d="M0 16 L33 4 L66 16 Z" fill="#334155" stroke="#94a3b8" stroke-width="1"/>
            <rect x="16" y="24" width="34" height="18" rx="1.5" fill="#FEF08A" opacity="0.86"/>
            <g class="pc-sway" style="transform-origin: 14px 16px;">
              <ellipse cx="14" cy="24" rx="5.5" ry="7.5" fill="#ef4444"/><rect x="11" y="21.5" width="6" height="4.5" fill="#FEF08A"/>
            </g>
            <g class="pc-sway" style="transform-origin: 52px 16px;">
              <ellipse cx="52" cy="24" rx="5.5" ry="7.5" fill="#ef4444"/><rect x="49" y="21.5" width="6" height="4.5" fill="#FEF08A"/>
            </g>
          </g>
        ` : ''}

        <!-- 6) Osaka Dōtonbori Neon-Schild & Takoyaki-Stand — UNTEN RECHTS (x=326..412, y=200..252) -->
        ${has('ks_dotonbori') ? `
          <g transform="translate(328, 198)">
            <rect x="4" y="18" width="68" height="34" rx="2" fill="#7c2d12"/>
            <!-- Leuchtendes Osaka-Neon-Schild -->
            <rect x="6" y="2" width="64" height="16" rx="3" fill="#0ea5e9" stroke="#fde047" stroke-width="1.6"/>
            <text x="38" y="13.5" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="900">大阪 🐙</text>
            <!-- Warmer Takoyaki-Tresen -->
            <rect x="12" y="24" width="52" height="14" rx="2" fill="#fbbf24" opacity="0.9"/>
            <circle cx="24" cy="31" r="3.2" fill="#b45309"/><circle cx="38" cy="31" r="3.2" fill="#b45309"/><circle cx="52" cy="31" r="3.2" fill="#b45309"/>
          </g>
        ` : ''}

        ${extrasHtml}
      </svg>
    `;
  }
});
