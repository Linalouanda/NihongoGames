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
  ticketCost: 600, // Shinkansen-Ticket nach Abschluss von Chūbu!
  accent: '#f59e0b',
  stamps: [
    {
      id: 'ks_inari', kanji: '稲荷', hanko: '千本', souvenir: '🦊',
      souvenirDe: 'Kitsune-Fuchs', souvenirEn: 'Kitsune Fox',
      placeDe: 'Kyoto • Fushimi Inari', placeEn: 'Kyoto • Fushimi Inari',
      factDe: 'Über 10.000 zinnoberrote Torii-Tore winden sich den Berg Inari hinauf.',
      factEn: 'Over 10,000 vermilion torii gates wind up sacred Mount Inari.',
      reqDe: '45 Spielrunden abschließen', reqEn: 'Finish 45 game rounds',
      check: s => s.plays >= 45,
      progress: s => `${Math.min(45, s.plays)}/45`,
      pct: s => Math.min(100, Math.round((s.plays / 45) * 100))
    },
    {
      id: 'ks_arashiyama', kanji: '嵐山', hanko: '竹林', souvenir: '🎍',
      souvenirDe: 'Bambus-Flöte', souvenirEn: 'Bamboo Flute',
      placeDe: 'Arashiyama • Bambuswald', placeEn: 'Arashiyama Bamboo Grove',
      factDe: 'Das Rascheln der hohen Bambushalme zählt zu Japans offiziellen Klanglandschaften.',
      factEn: 'The rustling bamboo stalks are listed among Japan’s 100 Soundscapes.',
      reqDe: '150 Wörter im Langzeit-Gedächtnis', reqEn: '150 words in long-term memory',
      check: s => s.srsMastered >= 150,
      progress: s => `${Math.min(150, s.srsMastered)}/150`,
      pct: s => Math.min(100, Math.round((s.srsMastered / 150) * 100))
    },
    {
      id: 'ks_nara', kanji: '奈良', hanko: '鹿苑', souvenir: '🦌',
      souvenirDe: 'Nara-Hirsch', souvenirEn: 'Nara Deer',
      placeDe: 'Nara • Tempelpark', placeEn: 'Nara • Deer Park',
      factDe: 'Die frei lebenden Hirsche verbeugen sich höflich für Shika-Senbei-Kekse.',
      factEn: 'Friendly wild deer bow politely here for traditional deer crackers.',
      reqDe: '90 Wörter im Onsen wiederholen', reqEn: 'Review 90 words in Onsen',
      check: s => s.onsenCleared >= 90,
      progress: s => `♨️ ${Math.min(90, s.onsenCleared)}/90`,
      pct: s => Math.min(100, Math.round((s.onsenCleared / 90) * 100))
    },
    {
      id: 'ks_kiyomizu', kanji: '清水', hanko: '紅葉', souvenir: '🍁',
      souvenirDe: 'Momiji-Ahorn', souvenirEn: 'Momiji Maple',
      placeDe: 'Kiyomizu-dera • Holzterrasse', placeEn: 'Kiyomizu-dera Temple',
      factDe: 'Die berühmte Holzterrasse hält seit Jahrhunderten ganz ohne einen einzigen Nagel.',
      factEn: 'Its soaring wooden stage was built without using a single nail.',
      reqDe: '3 komplette Listen auf 100 %', reqEn: 'Master 3 full lists to 100%',
      check: s => s.masteredLists >= 3,
      progress: s => `${Math.min(3, s.masteredLists)}/3 👹`,
      pct: s => Math.min(100, Math.round((s.masteredLists / 3) * 100))
    },
    {
      id: 'ks_gion', kanji: '祇園', hanko: '花街', souvenir: '🪭',
      souvenirDe: 'Kyoto-Fächer', souvenirEn: 'Kyoto Folding Fan',
      placeDe: 'Gion • Laternen-Gasse', placeEn: 'Gion • Lantern District',
      factDe: 'Abends erleuchten rote Papierlaternen die alten Teehäuser in Gion.',
      factEn: 'At dusk, warm paper lanterns glow along Gion’s wooden teahouses.',
      reqDe: '10 Tage Streak oder 60 Runden', reqEn: '10-day streak or 60 rounds',
      check: s => s.streak >= 10 || s.plays >= 60,
      progress: s => s.streak >= 10 ? '10/10 🔥' : `${Math.min(60, s.plays)}/60`,
      pct: s => Math.min(100, Math.max(Math.round((s.streak / 10) * 100), Math.round((s.plays / 60) * 100)))
    },
    {
      id: 'ks_dotonbori', kanji: '道頓', hanko: '大阪', souvenir: '🐙',
      souvenirDe: 'Osaka-Takoyaki', souvenirEn: 'Osaka Takoyaki',
      placeDe: 'Osaka • Dōtonbori', placeEn: 'Osaka • Dōtonbori',
      factDe: '„Kuidaore“ – Osaka ist berühmt als die lebensfrohe Küche Japans.',
      factEn: 'Osaka is affectionately known as Japan’s vibrant street-food kitchen.',
      reqDe: '3.000 Koban verdienen', reqEn: 'Earn 3,000 Koban',
      check: s => s.totalKoban >= 3000,
      progress: s => `${Math.min(3000, s.totalKoban)}/3000 🪙`,
      pct: s => Math.min(100, Math.round((s.totalKoban / 3000) * 100))
    },
    {
      id: 'ks_osaka', kanji: '大坂', hanko: '名城', souvenir: '🏯',
      souvenirDe: 'Osaka-Burgwappen', souvenirEn: 'Osaka Castle Crest',
      placeDe: 'Burg Osaka', placeEn: 'Osaka Castle',
      factDe: 'Mit goldenen Shachihoko-Dachfiguren wacht die Burg über den Park.',
      factEn: 'Crowned with golden roof ornaments watching over the castle moat.',
      reqDe: '200 Wörter im Langzeit-Gedächtnis', reqEn: '200 words in long-term memory',
      check: s => s.srsMastered >= 200,
      progress: s => `${Math.min(200, s.srsMastered)}/200`,
      pct: s => Math.min(100, Math.round((s.srsMastered / 200) * 100))
    },
    {
      id: 'ks_kinkaku', kanji: '金閣', hanko: '鹿苑', souvenir: '✨',
      souvenirDe: 'Kinkaku-Blattgold', souvenirEn: 'Kinkaku Gold Leaf',
      placeDe: 'Kinkaku-ji • Goldener Pavillon', placeEn: 'Kinkaku-ji Golden Pavilion',
      factDe: 'Die oberen beiden Stockwerke sind vollständig mit echtem Blattgold überzogen.',
      factEn: 'Its upper two floors are completely covered in shimmering gold leaf.',
      reqDe: '4 komplette Listen auf 100 %', reqEn: 'Master 4 full lists to 100%',
      check: s => s.masteredLists >= 4,
      progress: s => `${Math.min(4, s.masteredLists)}/4 👹`,
      pct: s => Math.min(100, Math.round((s.masteredLists / 4) * 100))
    },
    {
      id: 'ks_himeji', kanji: '姫路', hanko: '白鷺', souvenir: '🦢',
      souvenirDe: 'Weißer Reiher', souvenirEn: 'White Heron',
      placeDe: 'Burg Himeji', placeEn: 'Himeji Castle',
      factDe: 'Wegen ihrer strahlend weißen Mauern heißt sie „Burg des weißen Reihers“.',
      factEn: 'Called “White Heron Castle” for its bright white wing-like roofs.',
      reqDe: '140 Wörter im Onsen wiederholen', reqEn: 'Review 140 words in Onsen',
      check: s => s.onsenCleared >= 140,
      progress: s => `♨️ ${Math.min(140, s.onsenCleared)}/140`,
      pct: s => Math.min(100, Math.round((s.onsenCleared / 140) * 100))
    },
    {
      id: 'ks_moon', kanji: '京都', hanko: '満月', souvenir: '🌕',
      souvenirDe: 'Kyoto-Vollmond', souvenirEn: 'Kyoto Full Moon',
      placeDe: 'Kyoto • Großmeister-Nacht', placeEn: 'Kyoto • Grandmaster Night',
      factDe: 'Tsukimi – im Herbst feiert ganz Japan das ruhige Betrachten des Vollmonds.',
      factEn: 'Tsukimi is Japan’s beloved autumn tradition of admiring the harvest moon.',
      reqDe: '5 Listen auf 100 % & 260 Langzeit', reqEn: '5 lists at 100% & 260 long-term',
      check: s => s.masteredLists >= 5 && s.srsMastered >= 260,
      progress: s => `${Math.min(5, s.masteredLists)}/5 👹`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 5) + Math.min(1, s.srsMastered / 260)) / 2) * 100))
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
        <circle cx="312" cy="72" r="${has('ks_moon') ? '30' : '20'}" fill="#FEF9C3" opacity="0.95"/>

        <!-- Ferne Kyoto-Berge & 9) Weiße Burg Himeji -->
        <path d="M0 176 Q110 128 214 158 Q318 122 420 162 L420 260 L0 260 Z" fill="#271324" opacity="0.72"/>
        ${has('ks_himeji') ? `
          <g fill="#f8fafc" opacity="0.92">
            <rect x="336" y="132" width="40" height="22"/><path d="M328 134 L356 122 L384 134 Z" fill="#cbd5e1"/>
            <rect x="344" y="114" width="24" height="14"/><path d="M338 116 L356 104 L374 116 Z" fill="#cbd5e1"/>
          </g>
        ` : ''}

        <!-- 2) Arashiyama Bambuswald links -->
        ${has('ks_arashiyama') ? `
          <g stroke="#15803d" stroke-linecap="round" opacity="0.9">
            <line x1="16" y1="224" x2="12" y2="48" stroke-width="5.5"/>
            <line x1="30" y1="224" x2="34" y2="62" stroke-width="4.5"/>
            <line x1="44" y1="224" x2="42" y2="78" stroke-width="3.8"/>
          </g>
        ` : ''}

        <!-- 8) Goldener Pavillon (Kinkaku-ji) am Spiegelteich -->
        <rect x="0" y="182" width="420" height="78" fill="#1e293b"/>
        ${has('ks_kinkaku') ? `
          <g>
            <rect x="242" y="144" width="66" height="32" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>
            <path d="M230 146 Q275 134 320 146 L310 152 L240 152 Z" fill="#b45309"/>
            <rect x="254" y="122" width="42" height="20" fill="#fbbf24" stroke="#fef08a" stroke-width="1"/>
            <path d="M244 124 Q275 112 306 124 L298 129 L252 129 Z" fill="#92400e"/>
            <rect x="266" y="156" width="18" height="12" fill="#FEF08A" opacity="0.9"/>
            <ellipse cx="275" cy="196" rx="44" ry="8" fill="#fbbf24" opacity="0.22"/>
          </g>
        ` : ''}

        <!-- 1) Fushimi Inari Rote Torii-Allee -->
        ${has('ks_inari') ? `
          <g>
            <g transform="translate(154,142) scale(0.72)"><rect x="8" y="12" width="6" height="44" fill="#dc2626"/><rect x="44" y="12" width="6" height="44" fill="#dc2626"/><path d="M0 10 Q29 16 58 10 L54 16 Q29 20 4 16 Z" fill="#ef4444"/></g>
            <g transform="translate(132,148) scale(0.86)"><rect x="8" y="12" width="6" height="48" fill="#dc2626"/><rect x="44" y="12" width="6" height="48" fill="#dc2626"/><path d="M0 10 Q29 16 58 10 L54 16 Q29 20 4 16 Z" fill="#ef4444"/></g>
            <g transform="translate(106,154)"><rect x="8" y="12" width="7" height="52" fill="#dc2626"/><rect x="46" y="12" width="7" height="52" fill="#dc2626"/><rect x="2" y="22" width="57" height="5" fill="#b91c1c"/><path d="M0 10 Q30 16 61 10 L57 17 Q30 22 4 17 Z" fill="#ef4444"/></g>
          </g>
        ` : ''}

        <!-- 4) Momiji-Ahornblätter (Herbstrot, wehend!) -->
        ${has('ks_kiyomizu') ? `
          <g>
            <circle cx="386" cy="128" r="24" fill="#dc2626" opacity="0.92"/>
            <circle cx="358" cy="118" r="20" fill="#ea580c" opacity="0.9"/>
            <circle cx="396" cy="152" r="18" fill="#f97316" opacity="0.88"/>
            <ellipse class="dojo-petal" cx="350" cy="136" rx="3.8" ry="2.2" fill="#ef4444"/>
            <ellipse class="dojo-petal" style="animation-delay:-1.9s;" cx="316" cy="122" rx="3.4" ry="2" fill="#f97316"/>
            <ellipse class="dojo-petal" style="animation-delay:-3.4s;" cx="372" cy="144" rx="3.2" ry="1.9" fill="#fbbf24"/>
          </g>
        ` : ''}

        <!-- 3) Kleiner Nara-Hirsch im Vordergrund + 5) Gion-Laterne -->
        ${has('ks_nara') ? `
          <g transform="translate(62, 206)" fill="#b45309">
            <ellipse cx="14" cy="14" rx="11" ry="6"/>
            <rect x="6" y="18" width="3" height="12"/><rect x="19" y="18" width="3" height="12"/>
            <rect x="21" y="4" width="4" height="12"/><circle cx="25" cy="4" r="4"/>
            <circle cx="10" cy="13" r="1.2" fill="#fef3c7"/><circle cx="15" cy="12" r="1.2" fill="#fef3c7"/>
          </g>
        ` : ''}
        ${has('ks_gion') ? `
          <g class="pc-sway" style="transform-origin: 210px 186px;">
            <ellipse cx="210" cy="196" rx="7" ry="10" fill="#ef4444"/><rect x="206" y="193" width="8" height="6" fill="#FEF08A"/>
          </g>
        ` : ''}

        ${extrasHtml}
      </svg>
    `;
  }
});
