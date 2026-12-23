/* ============================================================================
 * 頑張RUN — Region 2: 中部 (Chūbu · Mount Fuji & Kanazawa)
 * 10 echte Chūbu-Orte, 10 Souvenirs & 10-Schichten animierte Fuji-Postkarte
 * ============================================================================ */
window.JAPAN_REGIONS = window.JAPAN_REGIONS || [];

window.JAPAN_REGIONS.push({
  id: 'chubu',
  order: 2,
  jp: '中部',
  de: 'Chūbu · Mount Fuji',
  en: 'Chūbu · Mt. Fuji',
  icon: '🗻',
  ticketCost: 800, // Shinkansen-Ticket nach Abschluss aller 10 Tokio-Stempel!
  accent: '#0ea5e9',
  stamps: [
    {
      id: 'cb_hakone', kanji: '箱根', hanko: '温泉', souvenir: '♨️',
      souvenirDe: 'Hakone-Onsen', souvenirEn: 'Hakone Onsen',
      placeDe: 'Hakone • Vulkan-Quellen', placeEn: 'Hakone • Hot Springs',
      factDe: 'Dampfende Onsen-Quellen mit klarem Blick auf den Mount Fuji.',
      factEn: 'Steaming volcanic hot springs overlooking Mount Fuji.',
      reqDe: '1 neue Liste (100 %) & 25 Onsen in Chūbu', reqEn: '1 new full list (100%) & 25 Onsen',
      check: s => s.masteredLists >= 1 && s.onsenCleared >= 25,
      progress: s => `👹 ${Math.min(1, s.masteredLists)}/1 · ♨️ ${Math.min(25, s.onsenCleared)}/25`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 1) + Math.min(1, s.onsenCleared / 25)) / 2) * 100))
    },
    {
      id: 'cb_shizuoka', kanji: '静岡', hanko: '緑茶', souvenir: '🍵',
      souvenirDe: 'Matcha-Schale', souvenirEn: 'Matcha Bowl',
      placeDe: 'Shizuoka • Teefelder', placeEn: 'Shizuoka • Tea Fields',
      factDe: 'Rund 40 % des japanischen Grüntees wachsen auf Shizuokas sonnigen Hügeln.',
      factEn: 'Around 40% of Japan’s green tea grows on Shizuoka’s sunny hills.',
      reqDe: '2 neue Listen (100 %) & 4 Tage Regions-Streak', reqEn: '2 new full lists (100%) & 4-day streak',
      check: s => s.masteredLists >= 2 && s.streak >= 4,
      progress: s => `👹 ${Math.min(2, s.masteredLists)}/2 · 🔥 ${Math.min(4, s.streak)}/4`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 2) + Math.min(1, s.streak / 4)) / 2) * 100))
    },
    {
      id: 'cb_kawaguchi', kanji: '河口', hanko: '逆富士', souvenir: '🌊',
      souvenirDe: 'Spiegel-See', souvenirEn: 'Mirror Lake',
      placeDe: 'Kawaguchiko • Spiegel-Fuji', placeEn: 'Lake Kawaguchi',
      factDe: 'Bei Windstille spiegelt sich der Fuji kopfüber im See – „Sakasa-Fuji“.',
      factEn: 'On calm mornings, Mount Fuji mirrors upside-down across the water.',
      reqDe: '4 neue Listen (100 %) & 50 Onsen in Chūbu', reqEn: '4 new full lists (100%) & 50 Onsen',
      check: s => s.masteredLists >= 4 && s.onsenCleared >= 50,
      progress: s => `👹 ${Math.min(4, s.masteredLists)}/4 · ♨️ ${Math.min(50, s.onsenCleared)}/50`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 4) + Math.min(1, s.onsenCleared / 50)) / 2) * 100))
    },
    {
      id: 'cb_fuji', kanji: '富士', hanko: '霊峰', souvenir: '🗻',
      souvenirDe: 'Fuji-Bonsai', souvenirEn: 'Fuji Bonsai',
      placeDe: 'Mount Fuji • 3.776 m', placeEn: 'Mount Fuji • 3,776 m',
      factDe: 'Japans heiliger Gipfel ist seit Jahrhunderten Symbol für Ausdauer.',
      factEn: 'Japan’s sacred 3,776 m peak has symbolized perseverance for centuries.',
      reqDe: '6 neue Listen (100 %) & 1.000 neue Koban', reqEn: '6 new full lists (100%) & 1,000 Koban',
      check: s => s.masteredLists >= 6 && s.totalKoban >= 1000,
      progress: s => `👹 ${Math.min(6, s.masteredLists)}/6 · ${Math.min(1000, s.totalKoban)}/1000 🪙`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 6) + Math.min(1, s.totalKoban / 1000)) / 2) * 100))
    },
    {
      id: 'cb_chureito', kanji: '忠霊', hanko: '五重', souvenir: '🏯',
      souvenirDe: 'Rote Pagode', souvenirEn: 'Red Pagoda',
      placeDe: 'Chureito-Pagode', placeEn: 'Chureito Pagoda',
      factDe: '398 Stufen führen hinauf zur berühmten roten 5-stöckigen Pagode vor dem Fuji.',
      factEn: '398 steps climb up to the iconic red 5-story pagoda facing Mt. Fuji.',
      reqDe: '7 neue Listen (100 %) & 7 Tage Regions-Streak', reqEn: '7 new full lists (100%) & 7-day streak',
      check: s => s.masteredLists >= 7 && s.streak >= 7,
      progress: s => `👹 ${Math.min(7, s.masteredLists)}/7 · 🔥 ${Math.min(7, s.streak)}/7`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 7) + Math.min(1, s.streak / 7)) / 2) * 100))
    },
    {
      id: 'cb_matsumoto', kanji: '松本', hanko: '烏城', souvenir: '⚔️',
      souvenirDe: 'Krähenburg-Siegel', souvenirEn: 'Crow Castle Seal',
      placeDe: 'Burg Matsumoto', placeEn: 'Matsumoto Castle',
      factDe: 'Wegen ihrer tiefschwarzen Holzfassade heißt sie liebevoll „Krähenburg“.',
      factEn: 'Nicknamed “Crow Castle” for its dramatic black wooden exterior.',
      reqDe: '9 neue Listen (100 %) & 80 neue Langzeit-Wörter', reqEn: '9 new full lists & 80 new long-term words',
      check: s => s.masteredLists >= 9 && s.srsMastered >= 80,
      progress: s => `👹 ${Math.min(9, s.masteredLists)}/9 · ${Math.min(80, s.srsMastered)}/80`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 9) + Math.min(1, s.srsMastered / 80)) / 2) * 100))
    },
    {
      id: 'cb_shirakawa', kanji: '白川', hanko: '合掌', souvenir: '🏡',
      souvenirDe: 'Gasshō-Häuschen', souvenirEn: 'Gasshō Cottage',
      placeDe: 'Shirakawa-gō • Alpendorf', placeEn: 'Shirakawa-gō Village',
      factDe: 'Die steilen Strohdächer erinnern an zum Gebet gefaltete Hände (Gasshō).',
      factEn: 'Steep thatched roofs resemble hands folded in prayer against heavy snow.',
      reqDe: '11 neue Listen (100 %) & 100 Onsen in Chūbu', reqEn: '11 new full lists (100%) & 100 Onsen',
      check: s => s.masteredLists >= 11 && s.onsenCleared >= 100,
      progress: s => `👹 ${Math.min(11, s.masteredLists)}/11 · ♨️ ${Math.min(100, s.onsenCleared)}/100`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 11) + Math.min(1, s.onsenCleared / 100)) / 2) * 100))
    },
    {
      id: 'cb_takayama', kanji: '高山', hanko: '飛騨', souvenir: '🎎',
      souvenirDe: 'Sarubobo-Glücksbringer', souvenirEn: 'Sarubobo Charm',
      placeDe: 'Takayama • Altstadt', placeEn: 'Takayama • Old Town',
      factDe: 'Traditionelle Holz-Handwerkskunst & rote Sarubobo-Puppen aus Hida.',
      factEn: 'Famous for Edo-period carpentry and red Sarubobo lucky charms.',
      reqDe: '12 neue Listen (100 %) & 10 Tage Regions-Streak', reqEn: '12 new full lists & 10-day streak',
      check: s => s.masteredLists >= 12 && s.streak >= 10,
      progress: s => `👹 ${Math.min(12, s.masteredLists)}/12 · 🔥 ${Math.min(10, s.streak)}/10`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 12) + Math.min(1, s.streak / 10)) / 2) * 100))
    },
    {
      id: 'cb_nagano', kanji: '長野', hanko: '雪猿', souvenir: '🐒',
      souvenirDe: 'Onsen-Schneeaffe', souvenirEn: 'Snow Monkey',
      placeDe: 'Nagano • Jigokudani', placeEn: 'Nagano • Snow Monkeys',
      factDe: 'Im Winter baden hier wilde Japanmakaken entspannt in heißen Quellen.',
      factEn: 'Wild Japanese macaques soak warmly in natural alpine hot springs.',
      reqDe: '14 neue Listen (100 %) & 140 Onsen & 1.800 Koban', reqEn: '14 new lists, 140 Onsen & 1,800 Koban',
      check: s => s.masteredLists >= 14 && s.onsenCleared >= 140 && s.totalKoban >= 1800,
      progress: s => `👹 ${Math.min(14, s.masteredLists)}/14 · ♨️ ${Math.min(140, s.onsenCleared)}/140`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 14) + Math.min(1, s.onsenCleared / 140) + Math.min(1, s.totalKoban / 1800)) / 3) * 100))
    },
    {
      id: 'cb_kanazawa', kanji: '金沢', hanko: '兼六', souvenir: '🎏',
      souvenirDe: 'Kenroku-en Koi', souvenirEn: 'Kenroku-en Koi',
      placeDe: 'Kanazawa • Kenroku-en', placeEn: 'Kanazawa • Kenroku-en',
      factDe: 'Einer der drei schönsten Landschaftsgärten Japans – berühmt für Blattgold.',
      factEn: 'One of Japan’s three finest gardens, famed for gold leaf & stone lanterns.',
      reqDe: '15 neue Listen (100 %), 14 Tage Streak & 2.500 Koban', reqEn: '15 new lists, 14-day streak & 2,500 Koban',
      check: s => s.masteredLists >= 15 && s.streak >= 14 && s.totalKoban >= 2500,
      progress: s => `👹 ${Math.min(15, s.masteredLists)}/15 · 🔥 ${Math.min(14, s.streak)}/14`,
      pct: s => Math.min(100, Math.round(((Math.min(1, s.masteredLists / 15) + Math.min(1, s.streak / 14) + Math.min(1, s.totalKoban / 2500)) / 3) * 100))
    }
  ],
  renderPostcard(unlockedSet, extrasHtml = '') {
    const has = id => unlockedSet.has(id);
    const count = this.stamps.filter(st => has(st.id)).length;
    return `
      <svg class="w-full h-full block" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="cbSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${count >= 7 ? '#1e1b4b' : '#0284c7'}"/>
            <stop offset="56%" stop-color="${count >= 7 ? '#6d28d9' : '#7dd3fc'}"/>
            <stop offset="100%" stop-color="#fde68a"/>
          </linearGradient>
          <linearGradient id="cbLake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0369a1"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="420" height="260" fill="url(#cbSky)"/>
        <circle cx="318" cy="72" r="24" fill="#FFFBEB" opacity="0.92"/>
        <g class="pc-cloud" fill="#FFFFFF" opacity="0.34">
          <ellipse cx="90" cy="72" rx="46" ry="11"/><ellipse cx="330" cy="100" rx="42" ry="10"/>
        </g>

        <!-- 4) Majestätischer Mount Fuji — ZENTRAL, 100% FREI! -->
        ${has('cb_fuji') ? `
          <g>
            <path d="M116 176 Q172 132 198 58 L222 58 Q248 132 304 176 Z" fill="#1e3a5f"/>
            <path d="M198 58 L222 58 L242 98 L228 90 L210 102 L192 90 L178 98 Z" fill="#FFFFFF" opacity="0.97"/>
          </g>
        ` : `
          <path d="M116 176 Q172 140 198 78 L222 78 Q248 140 304 176 Z" fill="#334155" opacity="0.32"/>
        `}

        <!-- 6) Burg Matsumoto — RECHTS AM HORIZONT (x=334..394), klar rechts vom Fuji! -->
        ${has('cb_matsumoto') ? `
          <g fill="#0f172a">
            <rect x="340" y="140" width="46" height="32"/><path d="M332 142 L363 130 L394 142 Z"/>
            <rect x="348" y="120" width="30" height="16"/><path d="M340 122 L363 110 L386 122 Z"/>
            <rect x="355" y="104" width="16" height="10"/><path d="M349 106 L363 96 L377 106 Z"/>
            <rect x="358" y="146" width="10" height="8" fill="#FEF08A" opacity="0.88"/>
          </g>
        ` : ''}

        <!-- 3) Kawaguchiko-See (mit klar sichtbarer Fuji-Spiegelung in der Mitte!) -->
        ${has('cb_kawaguchi') ? `
          <rect x="0" y="176" width="420" height="84" fill="url(#cbLake)"/>
          ${has('cb_fuji') ? `
            <path d="M150 182 L210 228 L270 182 Z" fill="#93c5fd" opacity="0.24"/>
            <path d="M194 216 L210 228 L226 216 Z" fill="#ffffff" opacity="0.22"/>
          ` : ''}
        ` : `
          <rect x="0" y="176" width="420" height="84" fill="#14532d"/>
        `}

        <!-- 2) Grüne Shizuoka-Teefeld-Terrassen LINKS & RECHTS (lassen den Spiegel-Fuji in der Mitte frei!) -->
        ${has('cb_shizuoka') ? `
          <g>
            <path d="M0 162 Q64 150 144 178 L144 202 L0 202 Z" fill="#16a34a"/>
            <path d="M0 176 Q58 166 130 192 L130 212 L0 212 Z" fill="#15803d"/>
            <path d="M276 178 Q346 152 420 164 L420 202 L276 202 Z" fill="#16a34a"/>
            <path d="M292 192 Q358 168 420 178 L420 212 L292 212 Z" fill="#15803d"/>
          </g>
        ` : ''}

        <!-- 5) Rote 5-stöckige Chureito-Pagode — GANZ LINKS (x=24..82, y=64..178) -->
        ${has('cb_chureito') ? `
          <g>
            <rect x="52" y="64" width="2.4" height="14" fill="#facc15"/>
            <path d="M39 82 L53 74 L67 82 Z" fill="#1e293b"/><rect x="45" y="82" width="16" height="8" fill="#dc2626"/>
            <path d="M35 96 L53 88 L71 96 Z" fill="#1e293b"/><rect x="43" y="96" width="20" height="9" fill="#dc2626"/>
            <path d="M32 111 L53 102 L74 111 Z" fill="#1e293b"/><rect x="41" y="111" width="24" height="10" fill="#dc2626"/>
            <path d="M28 127 L53 117 L78 127 Z" fill="#1e293b"/><rect x="39" y="127" width="28" height="12" fill="#dc2626"/>
            <path d="M24 145 L53 134 L82 145 Z" fill="#1e293b"/><rect x="37" y="145" width="32" height="32" fill="#dc2626"/>
          </g>
        ` : ''}

        <!-- 8) Takayama Altstadt-Holztor mit schwingender Laterne — LINKS-MITTE AM UFER (x=96..134) -->
        ${has('cb_takayama') ? `
          <g transform="translate(94, 152)">
            <rect x="6" y="10" width="4" height="30" fill="#78350f"/>
            <rect x="30" y="10" width="4" height="30" fill="#78350f"/>
            <path d="M0 10 L20 2 L40 10 L36 14 H4 Z" fill="#451a03"/>
            <g class="pc-sway" style="transform-origin: 20px 14px;">
              <rect x="16" y="14" width="8" height="13" rx="3" fill="#ef4444"/>
              <rect x="17" y="17.5" width="6" height="6" fill="#FEF08A"/>
            </g>
          </g>
        ` : ''}

        <!-- 7) Shirakawa-gō Strohdach-Häuschen — RECHTS AM UFER-HÜGEL (x=284..332, y=162..200) -->
        ${has('cb_shirakawa') ? `
          <g transform="translate(284, 162)">
            <polygon points="0,24 22,0 44,24" fill="#b45309" stroke="#78350f" stroke-width="1.5"/>
            <rect x="7" y="24" width="30" height="14" fill="#fef3c7"/>
            <rect x="16" y="27" width="10" height="8" fill="#fde047"/>
          </g>
        ` : ''}

        <!-- 1) Hakone-Onsen (unten links) & 9) Nagano-Schneeaffe im heißen Bad -->
        ${has('cb_hakone') ? `
          <g transform="translate(14, 210)">
            <ellipse cx="48" cy="24" rx="44" ry="15" fill="#38bdf8" stroke="#64748b" stroke-width="4.5"/>
            <path class="pc-steam" d="M26 14 Q22 4 28 -4" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.65"/>
            <path class="pc-steam" style="animation-delay:-1.2s;" d="M50 12 Q54 2 48 -8" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.65"/>
            <path class="pc-steam" style="animation-delay:-2.3s;" d="M72 15 Q68 5 74 -3" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.6"/>
            ${has('cb_nagano') ? `
              <g transform="translate(48, 17)">
                <circle cx="-8" cy="-1" r="2.8" fill="#92400e"/><circle cx="8" cy="-1" r="2.8" fill="#92400e"/>
                <circle cx="0" cy="0" r="8" fill="#92400e"/>
                <ellipse cx="0" cy="1" rx="5.5" ry="4.5" fill="#fda4af"/>
                <circle cx="-2.2" cy="0.5" r="1" fill="#0f172a"/><circle cx="2.2" cy="0.5" r="1" fill="#0f172a"/>
                <rect x="-5" y="-9.5" width="10" height="3.2" rx="1.2" fill="#ffffff"/>
              </g>
            ` : ''}
          </g>
        ` : ''}

        <!-- 10) Kanazawa Kenroku-en Kotoji-Steinlaterne, Kiefer & Gold-Kois — UNTEN RECHTS, 100% FREI! -->
        ${has('cb_kanazawa') ? `
          <g>
            <ellipse cx="278" cy="232" rx="8.5" ry="3.2" fill="#fb923c"/><ellipse cx="318" cy="239" rx="7.5" ry="2.8" fill="#fde047"/>
            <g transform="translate(342, 198)">
              <path d="M12 18 L6 42 M20 18 L28 42" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
              <rect x="9" y="10" width="14" height="10" rx="1.5" fill="#cbd5e1"/>
              <rect x="12" y="12" width="8" height="6" fill="#FEF08A" class="dojo-lamp-glow"/>
              <path d="M2 11 L16 0 L30 11 Z" fill="#64748b"/>
              <!-- Kleine japanische Garten-Kiefer rechts neben der Laterne -->
              <rect x="44" y="22" width="5" height="22" rx="2" fill="#78350f"/>
              <ellipse cx="46" cy="20" rx="16" ry="7" fill="#15803d"/>
              <ellipse cx="42" cy="13" rx="12" ry="6" fill="#16a34a"/>
            </g>
          </g>
        ` : ''}

        ${extrasHtml}
      </svg>
    `;
  }
});
