/* ============================================================================
 * 頑張RUN — Eigenständiges Dojo-Garten- & Goshuin-Stempelbuch-Modul
 * ============================================================================
 * Dieses Modul ist komplett von den Spielen (games.js) und den Vokabel-Listen
 * / der Lern-Logik (core.js) getrennt.
 *
 * Erweiterungen hier (neue Garten-Stufen, Deko-Layer, Ränge, Jahreszeiten
 * oder weitere Japan-Stempel) können jederzeit eingespielt werden, OHNE
 * bestehende Spiele, Listen, SRS-Fortschritte oder Highscores zu berühren.
 * ============================================================================ */

const DOJO_MODULE_VERSION = 1;

// 1) SHINOBI-RÄNGE (beliebig nach oben erweiterbar)
const SHINOBI_RANKS = [
  { minXp: 0,    jp: '見習い', name: 'Minarai', de: 'Lehrling',        en: 'Apprentice' },
  { minXp: 150,  jp: '下忍',   name: 'Genin',   de: 'Schattenläufer',  en: 'Shadow Runner' },
  { minXp: 450,  jp: '中忍',   name: 'Chūnin',  de: 'Dachspringer',    en: 'Roof Leaper' },
  { minXp: 1000, jp: '上忍',   name: 'Jōnin',   de: 'Meister-Shinobi', en: 'Master Shinobi' },
  { minXp: 2200, jp: '影',     name: 'Kage',    de: 'Schattenmeister', en: 'Shadow Master' },
  { minXp: 4200, jp: '先生',   name: 'Sensei',  de: 'Großmeister',     en: 'Grandmaster' }
];

// 2) DOJO-GARTEN-STUFEN (beliebig durch weitere Stufen erweiterbar —
//    zusätzliche Pokale darüber hinaus lassen automatisch mehr goldene
//    Himmelslaternen & Glühwürmchen erscheinen, bis neue Stufen hinzukommen!)
const DOJO_STAGES = [
  { minTrophies: 0,  icon: '🎋', de: 'Bambus-Platz',          en: 'Bamboo Clearing' },
  { minTrophies: 1,  icon: '🏮', de: 'Steinlaternen',         en: 'Stone Lanterns' },
  { minTrophies: 2,  icon: '⛩️', de: 'Rotes Torii-Tor',       en: 'Vermilion Torii' },
  { minTrophies: 3,  icon: '🌸', de: 'Sakura-Garten',         en: 'Sakura Garden' },
  { minTrophies: 5,  icon: '🎏', de: 'Koi-Teich & Brücke',    en: 'Koi Pond & Bridge' },
  { minTrophies: 7,  icon: '🗻', de: 'Pagode & Mount Fuji',   en: 'Pagoda & Mt. Fuji' },
  { minTrophies: 10, icon: '🏯', de: 'Goldenes Mond-Dojo',    en: 'Golden Moon Dojo' }
];

// 3) GOSHUIN TEMPEL-STEMPEL (beliebig um weitere Präfekturen/Tempel erweiterbar)
const GOSHUIN_STAMPS = [
  {
    id: 'tokio', kanji: '東京', hanko: '浅草', cityDe: 'Tokio • Asakusa', cityEn: 'Tokyo • Asakusa',
    factDe: 'Am Sensō-ji schwenkt man Weihrauch für einen klaren Kopf beim Lernen.',
    factEn: 'At Sensō-ji, visitors waft incense for clarity and wisdom.',
    reqDe: 'Erste Runde abschließen (≥ 50 XP)', reqEn: 'Finish first round (≥ 50 XP)',
    check: s => s.xp >= 50 || s.plays >= 1,
    progress: s => `${Math.min(50, s.xp)}/50 XP`
  },
  {
    id: 'kamakura', kanji: '鎌倉', hanko: '大仏', cityDe: 'Kamakura', cityEn: 'Kamakura',
    factDe: 'Alte Samurai-Hauptstadt am Meer – Heimat des Großen Buddha.',
    factEn: 'Ancient coastal samurai capital and home of the Great Buddha.',
    reqDe: '1 Pokal verdienen (25 % einer Liste)', reqEn: 'Earn 1 Trophy (25% of a list)',
    check: s => s.trophies >= 1,
    progress: s => `${Math.min(1, s.trophies)}/1 🏆`
  },
  {
    id: 'hakone', kanji: '箱根', hanko: '温泉', cityDe: 'Hakone • Onsen', cityEn: 'Hakone • Onsen',
    factDe: 'Berühmt für dampfende Vulkan-Quellen mit Blick auf den Fuji.',
    factEn: 'Famous for steaming volcanic hot springs overlooking Mt. Fuji.',
    reqDe: '3 Tage Streak oder 10 Repeat-Wörter', reqEn: '3-day streak or 10 Repeat words',
    check: s => s.streak >= 3 || s.srsMastered >= 10,
    progress: s => `🔥 ${Math.min(3, s.streak)}/3`
  },
  {
    id: 'fuji', kanji: '富士', hanko: '霊峰', cityDe: 'Mount Fuji', cityEn: 'Mount Fuji',
    factDe: 'Mit 3.776 m Japans höchster Gipfel – ein Symbol für Ausdauer.',
    factEn: 'Japan’s highest peak at 3,776 m — timeless symbol of perseverance.',
    reqDe: '2 Pokale verdienen', reqEn: 'Earn 2 Trophies',
    check: s => s.trophies >= 2,
    progress: s => `${Math.min(2, s.trophies)}/2 🏆`
  },
  {
    id: 'kyoto', kanji: '京都', hanko: '稲荷', cityDe: 'Kyoto • Fushimi Inari', cityEn: 'Kyoto • Fushimi Inari',
    factDe: 'Tausende leuchtend rote Torii-Tore winden sich den Berg hinauf.',
    factEn: 'Thousands of vermilion torii gates wind up the sacred mountain.',
    reqDe: '3 Pokale verdienen', reqEn: 'Earn 3 Trophies',
    check: s => s.trophies >= 3,
    progress: s => `${Math.min(3, s.trophies)}/3 🏆`
  },
  {
    id: 'nara', kanji: '奈良', hanko: '鹿苑', cityDe: 'Nara • Tempelpark', cityEn: 'Nara • Temple Park',
    factDe: 'Hier verbeugen sich die zutraulichen Hirsche höflich für Kekse.',
    factEn: 'Friendly deer bow politely here for traditional rice crackers.',
    reqDe: '1 Liste auf 100 % meistern', reqEn: 'Master 1 list to 100%',
    check: s => s.masteredLists >= 1,
    progress: s => `${Math.min(1, s.masteredLists)}/1 👑`
  },
  {
    id: 'osaka', kanji: '大阪', hanko: '名城', cityDe: 'Osaka • Burg', cityEn: 'Osaka • Castle',
    factDe: '„Kuidaore“ – Osaka gilt als die fröhliche Küche Japans.',
    factEn: 'Known as Japan’s vibrant kitchen — famous for street food & warmth.',
    reqDe: 'Rang 中忍 Chūnin (450 XP)', reqEn: 'Reach Chūnin rank (450 XP)',
    check: s => s.xp >= 450,
    progress: s => `${Math.min(450, s.xp)}/450 XP`
  },
  {
    id: 'miyajima', kanji: '宮島', hanko: '厳島', cityDe: 'Miyajima • Torii', cityEn: 'Miyajima • Torii',
    factDe: 'Bei Flut scheint das große rote Torii direkt auf dem Meer zu schweben.',
    factEn: 'At high tide, the grand torii appears to float on the sea.',
    reqDe: '5 Pokale verdienen', reqEn: 'Earn 5 Trophies',
    check: s => s.trophies >= 5,
    progress: s => `${Math.min(5, s.trophies)}/5 🏆`
  },
  {
    id: 'kanazawa', kanji: '金沢', hanko: '兼六', cityDe: 'Kanazawa • Garten', cityEn: 'Kanazawa • Garden',
    factDe: 'Kenroku-en zählt zu den drei schönsten Landschaftsgärten Japans.',
    factEn: 'Kenroku-en is celebrated as one of Japan’s three finest gardens.',
    reqDe: 'Rang 上忍 Jōnin (1000 XP)', reqEn: 'Reach Jōnin rank (1000 XP)',
    check: s => s.xp >= 1000,
    progress: s => `${Math.min(1000, s.xp)}/1000 XP`
  },
  {
    id: 'nikko', kanji: '日光', hanko: '東照', cityDe: 'Nikkō • Goldschrein', cityEn: 'Nikkō • Golden Shrine',
    factDe: 'Versteckt in uralten Zedernwäldern glänzt der Schrein in Blattgold.',
    factEn: 'Tucked in ancient cedar forests, shimmering with gold leaf.',
    reqDe: '7 Pokale verdienen', reqEn: 'Earn 7 Trophies',
    check: s => s.trophies >= 7,
    progress: s => `${Math.min(7, s.trophies)}/7 🏆`
  },
  {
    id: 'sapporo', kanji: '札幌', hanko: '北星', cityDe: 'Sapporo • Hokkaido', cityEn: 'Sapporo • Hokkaido',
    factDe: 'Im Winter verwandelt das Schneefest die Stadt in Eiskunst.',
    factEn: 'Every winter, giant illuminated snow sculptures fill the city.',
    reqDe: '7 Tage Streak oder 3 Listen 100 %', reqEn: '7-day streak or 3 lists at 100%',
    check: s => s.streak >= 7 || s.masteredLists >= 3,
    progress: s => `🔥 ${Math.min(7, s.streak)}/7`
  },
  {
    id: 'okinawa', kanji: '沖縄', hanko: '琉球', cityDe: 'Okinawa • Ryūkyū', cityEn: 'Okinawa • Ryūkyū',
    factDe: 'Südsee-Inselkette mit türkisblauem Wasser – Ziel der Großmeister.',
    factEn: 'Subtropical turquoise islands — the final sanctuary of masters.',
    reqDe: '10 Pokale verdienen', reqEn: 'Earn 10 Trophies',
    check: s => s.trophies >= 10,
    progress: s => `${Math.min(10, s.trophies)}/10 🏆`
  }
];

// 4) MODULARE GARTEN-EBENEN (neue Bauwerke einfach als neuen Layer anhängen!)
const DOJO_GARDEN_LAYERS = [
  // Ferne Berge oder ab Stufe 5: Mount Fuji + 5-stöckige Pagode
  {
    id: 'horizon',
    render: (stageIdx) => stageIdx >= 5 ? `
      <g>
        <path d="M168 184 L262 72 L286 72 L380 184 Z" fill="#1e293b" opacity="0.9"/>
        <path d="M262 72 L286 72 L308 98 L292 92 L274 104 L256 92 L240 98 Z" fill="#F8FAFC" opacity="0.96"/>
        <g fill="#0f172a" opacity="0.94">
          <rect x="61" y="72" width="2.4" height="14"/>
          <path d="M49 90 L62 83 L75 90 Z"/><rect x="55" y="90" width="14" height="8"/>
          <path d="M46 102 L62 95 L78 102 Z"/><rect x="54" y="102" width="16" height="9"/>
          <path d="M44 116 L62 108 L80 116 Z"/><rect x="52" y="116" width="20" height="10"/>
          <path d="M41 131 L62 122 L83 131 Z"/><rect x="50" y="131" width="24" height="11"/>
          <path d="M38 148 L62 138 L86 148 Z"/><rect x="48" y="148" width="28" height="34"/>
        </g>
      </g>
    ` : `
      <path d="M0 164 Q102 120 212 150 Q320 116 420 156 L420 260 L0 260 Z" fill="#0f2930" opacity="0.58"/>
      <path d="M0 182 Q130 152 246 174 Q350 150 420 176 L420 260 L0 260 Z" fill="#0d2226" opacity="0.65"/>
    `
  },
  // Stufe 6 (10+ 🏆): Goldenes Mondlicht-Dojo / Schloss + Himmelslaternen
  {
    id: 'golden-dojo',
    minStage: 6,
    render: () => `
      <g>
        <rect x="284" y="128" width="76" height="48" fill="#1e293b"/>
        <path d="M272 130 Q322 116 372 130 L360 138 L284 138 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>
        <rect x="298" y="106" width="48" height="24" fill="#1e293b"/>
        <path d="M286 108 Q322 94 358 108 L346 116 L298 116 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>
        <rect x="308" y="146" width="28" height="15" rx="2" fill="#FEF08A" opacity="0.92"/>
        <rect x="312" y="116" width="20" height="10" rx="1.5" fill="#FDE047" opacity="0.9"/>
        <g class="dojo-sky-lantern"><rect x="132" y="108" width="8" height="11" rx="2" fill="#FDE047"/></g>
        <g class="dojo-sky-lantern" style="animation-delay:-2.1s;"><rect x="236" y="92" width="7" height="10" rx="2" fill="#FDBA74"/></g>
        <g class="dojo-sky-lantern" style="animation-delay:-4.2s;"><rect x="372" y="102" width="8" height="11" rx="2" fill="#FEF08A"/></g>
      </g>
    `
  },
  // Endlos-Wachstum über die aktuell höchste Stufe hinaus: Extra-Himmelslaternen & Glühwürmchen
  {
    id: 'prestige-lights',
    render: (_stageIdx, extraTrophies) => {
      if (!extraTrophies || extraTrophies <= 0) return '';
      const spots = [
        [84, 96], [164, 78], [210, 112], [268, 84], [344, 74], [392, 118],
        [112, 134], [192, 66], [292, 114], [356, 132], [58, 128], [248, 62]
      ];
      const count = Math.min(spots.length, extraTrophies);
      let out = '<g>';
      for (let i = 0; i < count; i++) {
        const [x, y] = spots[i];
        const delay = (-0.7 * (i + 1)).toFixed(1);
        out += `<g class="dojo-sky-lantern" style="animation-delay:${delay}s;">
          <circle cx="${x}" cy="${y}" r="8" fill="url(#dojoLanternHalo)" opacity="0.55"/>
          <rect x="${x - 3}" y="${y - 4}" width="6" height="8" rx="2" fill="#FEF08A"/>
        </g>`;
      }
      out += '</g>';
      return out;
    }
  },
  // Bambuswald links & rechts + Gartenboden
  {
    id: 'bamboo-and-ground',
    render: () => `
      <g stroke="#15803d" stroke-linecap="round" opacity="0.88">
        <line x1="16" y1="215" x2="10" y2="54" stroke-width="5.5"/>
        <line x1="30" y1="215" x2="34" y2="72" stroke-width="4.2"/>
        <line x1="402" y1="215" x2="408" y2="58" stroke-width="5.5"/>
        <line x1="388" y1="215" x2="383" y2="78" stroke-width="4"/>
      </g>
      <path d="M0 178 Q110 166 210 176 Q315 186 420 172 L420 260 L0 260 Z" fill="url(#dojoGroundG)"/>
    `
  },
  // Stufe 4+: Koi-Teich & rote Holzbrücke
  {
    id: 'koi-pond',
    minStage: 4,
    render: () => `
      <g>
        <ellipse cx="302" cy="222" rx="82" ry="22" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5" opacity="0.94"/>
        <ellipse cx="294" cy="220" rx="64" ry="13" fill="#0ea5e9" opacity="0.34"/>
        <ellipse cx="274" cy="222" rx="7.5" ry="2.8" fill="#fb923c"/>
        <ellipse cx="326" cy="227" rx="7" ry="2.5" fill="#fef08a"/>
        <path d="M244 214 Q302 184 360 214" stroke="#dc2626" stroke-width="6.5" fill="none" stroke-linecap="round"/>
        <path d="M248 204 Q302 175 356 204" stroke="#ef4444" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <line x1="274" y1="199" x2="274" y2="189" stroke="#b91c1c" stroke-width="2.5"/>
        <line x1="302" y1="194" x2="302" y2="184" stroke="#b91c1c" stroke-width="2.5"/>
        <line x1="330" y1="199" x2="330" y2="189" stroke="#b91c1c" stroke-width="2.5"/>
      </g>
    `
  },
  // Stufe 1+: Trittsteine & leuchtende Steinlaterne (Ishidōrō)
  {
    id: 'stone-lantern',
    render: (stageIdx) => stageIdx >= 1 ? `
      <g>
        <ellipse cx="144" cy="236" rx="18" ry="6" fill="#94a3b8" opacity="0.82"/>
        <ellipse cx="172" cy="218" rx="14" ry="5" fill="#cbd5e1" opacity="0.88"/>
        <ellipse cx="196" cy="202" rx="11" ry="4" fill="#94a3b8" opacity="0.82"/>
        <circle cx="114" cy="172" r="24" fill="url(#dojoLanternHalo)" class="dojo-lamp-glow"/>
        <rect x="109" y="180" width="10" height="26" fill="#64748b"/>
        <rect x="103" y="203" width="22" height="5.5" rx="1.5" fill="#475569"/>
        <rect x="105" y="166" width="18" height="14" rx="1.5" fill="#475569"/>
        <rect x="109" y="169" width="10" height="8.5" rx="1" fill="#FEF08A"/>
        <path d="M98 168 L114 155 L130 168 Z" fill="#64748b"/>
      </g>
    ` : `
      <ellipse cx="182" cy="210" rx="18" ry="8" fill="#475569"/>
      <ellipse cx="208" cy="216" rx="12" ry="6" fill="#64748b"/>
    `
  },
  // Stufe 2+: Großes Rotes Torii-Tor im Zentrum
  {
    id: 'torii-gate',
    minStage: 2,
    render: () => `
      <g>
        <rect x="168" y="122" width="9" height="72" fill="#dc2626"/>
        <rect x="226" y="122" width="9" height="72" fill="#dc2626"/>
        <rect x="165" y="186" width="15" height="9" rx="1.5" fill="#1e293b"/>
        <rect x="223" y="186" width="15" height="9" rx="1.5" fill="#1e293b"/>
        <rect x="156" y="138" width="91" height="7.5" rx="2" fill="#b91c1c"/>
        <path d="M146 119 Q201 128 257 119 L252 130 Q201 136 151 130 Z" fill="#ef4444"/>
        <path d="M143 116 Q201 125 260 116 L257 122 Q201 129 146 122 Z" fill="#1e293b"/>
        <rect x="195" y="127" width="13" height="13" rx="1.5" fill="#1e293b" stroke="#fbbf24" stroke-width="1.2"/>
      </g>
    `
  },
  // Stufe 3+: Blühender Sakura-Kirschbaum & fallende Kirschblüten
  {
    id: 'sakura-tree',
    minStage: 3,
    render: () => `
      <g>
        <path d="M84 216 Q90 178 78 144 Q68 124 52 118 M81 164 Q102 146 118 134" stroke="#451a03" stroke-width="7.5" fill="none" stroke-linecap="round"/>
        <circle cx="58" cy="116" r="24" fill="#fbcfe8" opacity="0.93"/>
        <circle cx="86" cy="106" r="28" fill="#f9a8d4" opacity="0.93"/>
        <circle cx="114" cy="120" r="22" fill="#fbcfe8" opacity="0.9"/>
        <circle cx="72" cy="130" r="20" fill="#f472b6" opacity="0.72"/>
        <ellipse class="dojo-petal" cx="96" cy="124" rx="3.5" ry="2" fill="#fbcfe8"/>
        <ellipse class="dojo-petal" style="animation-delay:-1.7s;" cx="128" cy="108" rx="3" ry="1.8" fill="#f9a8d4"/>
        <ellipse class="dojo-petal" style="animation-delay:-3.4s;" cx="68" cy="116" rx="3.2" ry="1.9" fill="#fce7f3"/>
        <ellipse class="dojo-petal" style="animation-delay:-2.5s;" cx="152" cy="128" rx="2.8" ry="1.7" fill="#fbcfe8"/>
      </g>
    `
  }
];

function getShinobiRankInfo(xp = (typeof store !== 'undefined' && store.totalXp) || 0) {
  let idx = 0;
  for (let i = 0; i < SHINOBI_RANKS.length; i++) {
    if (xp >= SHINOBI_RANKS[i].minXp) idx = i;
  }
  const cur = SHINOBI_RANKS[idx];
  const next = SHINOBI_RANKS[idx + 1] || null;
  const pct = next
    ? Math.max(4, Math.min(100, Math.round(((xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)))
    : 100;
  return { idx, cur, next, pct, xp };
}

function getDojoStageInfo(trophies = (typeof countEarnedTrophies === 'function' ? countEarnedTrophies() : 0)) {
  let idx = 0;
  for (let i = 0; i < DOJO_STAGES.length; i++) {
    if (trophies >= DOJO_STAGES[i].minTrophies) idx = i;
  }
  const cur = DOJO_STAGES[idx];
  const next = DOJO_STAGES[idx + 1] || null;
  const lastMin = DOJO_STAGES[DOJO_STAGES.length - 1].minTrophies;
  const extraTrophies = Math.max(0, trophies - lastMin);
  return { idx, cur, next, trophies, extraTrophies, total: DOJO_STAGES.length };
}

function getGoshuinStatsSnapshot() {
  const plays = Object.values((store && store.listRecords) || {}).reduce((sum, r) => sum + (r && r.plays ? r.plays : 0), 0);
  const srsMastered = Object.values((store && store.srs) || {}).filter(r => r && r.streak >= 2).length;
  return {
    xp: (store && store.totalXp) || 0,
    trophies: typeof countEarnedTrophies === 'function' ? countEarnedTrophies() : 0,
    masteredLists: typeof countMasteredLists === 'function' ? countMasteredLists() : 0,
    streak: (store && store.dailyStreak) || 0,
    plays,
    srsMastered
  };
}

function syncGoshuinProgress() {
  try {
    if (!store.goshuinDates || typeof store.goshuinDates !== 'object') store.goshuinDates = {};
    const stats = getGoshuinStatsSnapshot();
    const today = new Date().toISOString().slice(0, 10);
    const newlyUnlocked = [];
    GOSHUIN_STAMPS.forEach(st => {
      if (st.check(stats) && !store.goshuinDates[st.id]) {
        store.goshuinDates[st.id] = today;
        newlyUnlocked.push(st);
      }
    });
    if (newlyUnlocked.length > 0 && typeof persist === 'function') persist();
    const unlockedCount = GOSHUIN_STAMPS.filter(st => Boolean(store.goshuinDates[st.id]) || st.check(stats)).length;
    return { newlyUnlocked, unlockedCount, total: GOSHUIN_STAMPS.length, stats };
  } catch (err) {
    console.warn('[Dojo] syncGoshuinProgress fallback:', err);
    return { newlyUnlocked: [], unlockedCount: 0, total: GOSHUIN_STAMPS.length, stats: { xp: 0, trophies: 0, masteredLists: 0, streak: 0, plays: 0, srsMastered: 0 } };
  }
}

function buildDojoSvgMarkup(stageIdx, extraTrophies = 0) {
  const skyTop = stageIdx >= 6 ? '#091124' : (stageIdx >= 5 ? '#1e1b4b' : (stageIdx >= 3 ? '#1e293b' : '#112a2e'));
  const skyMid = stageIdx >= 6 ? '#312e81' : (stageIdx >= 5 ? '#6d28d9' : (stageIdx >= 3 ? '#475569' : '#1f5359'));
  const skyBot = stageIdx >= 6 ? '#f59e0b' : (stageIdx >= 5 ? '#fb923c' : (stageIdx >= 3 ? '#fda4af' : '#86efac'));

  const layersHtml = DOJO_GARDEN_LAYERS
    .filter(layer => typeof layer.minStage !== 'number' || stageIdx >= layer.minStage)
    .map(layer => layer.render(stageIdx, extraTrophies))
    .join('\n');

  return `
    <svg class="w-full h-full block" viewBox="0 0 420 260" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="dojoSkyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${skyTop}"/>
          <stop offset="56%" stop-color="${skyMid}"/>
          <stop offset="100%" stop-color="${skyBot}" stop-opacity="0.78"/>
        </linearGradient>
        <radialGradient id="dojoSunMoon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.96"/>
          <stop offset="52%" stop-color="#FDE68A" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="dojoLanternHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FDE047" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="dojoGroundG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#225429"/>
          <stop offset="55%" stop-color="#173b1d"/>
          <stop offset="100%" stop-color="#0d2412"/>
        </linearGradient>
      </defs>

      <!-- Weiter Himmel + Sonne/Mond -->
      <rect width="420" height="260" fill="url(#dojoSkyG)"/>
      <circle cx="305" cy="78" r="68" fill="url(#dojoSunMoon)"/>
      <circle cx="305" cy="78" r="24" fill="#FEF9C3" opacity="0.94"/>

      <!-- Wolken -->
      <g fill="#FFFFFF" opacity="${stageIdx >= 5 ? '0.14' : '0.22'}">
        <ellipse cx="92" cy="88" rx="46" ry="12"/><ellipse cx="122" cy="84" rx="28" ry="10"/>
        <ellipse cx="348" cy="112" rx="44" ry="11"/>
      </g>

      ${stageIdx >= 5 ? `
        <g fill="#F8FAFC" opacity="0.78">
          <circle cx="48" cy="36" r="1.2"/><circle cx="112" cy="28" r="1"/><circle cx="186" cy="42" r="1.3"/>
          <circle cx="244" cy="26" r="1.1"/><circle cx="368" cy="38" r="1.2"/><circle cx="394" cy="64" r="1"/>
          <circle cx="78" cy="66" r="0.9"/><circle cx="216" cy="68" r="1"/>
        </g>
      ` : ''}

      ${layersHtml}
    </svg>
  `;
}

function renderDojoSanctuary() {
  try {
    const sync = syncGoshuinProgress();
    const stageInfo = getDojoStageInfo(sync.stats.trophies);
    const rankInfo = getShinobiRankInfo(sync.stats.xp);

    const host = $('dojoSvgHost');
    if (host) host.innerHTML = buildDojoSvgMarkup(stageInfo.idx, stageInfo.extraTrophies);
    if ($('dojoStageIcon')) $('dojoStageIcon').textContent = stageInfo.cur.icon;
    if ($('dojoStageCounter')) $('dojoStageCounter').textContent = `${stageInfo.idx + 1}/${stageInfo.total}`;
    if ($('dojoRankPill')) $('dojoRankPill').textContent = rankInfo.cur.jp;

    const nextLbl = $('dojoNextUnlockLabel');
    if (nextLbl) {
      if (stageInfo.next) {
        const rem = Math.max(1, stageInfo.next.minTrophies - stageInfo.trophies);
        nextLbl.textContent = `${rem} 🏆 → ${stageInfo.next.icon}`;
      } else if (stageInfo.extraTrophies > 0) {
        nextLbl.textContent = `✨ 🏮 +${stageInfo.extraTrophies}`;
      } else {
        nextLbl.textContent = `✨ ${stageInfo.cur.icon}`;
      }
    }
    if ($('dojoRankBar')) $('dojoRankBar').style.width = `${rankInfo.pct}%`;
    if ($('goshuinBtnLabel')) $('goshuinBtnLabel').textContent = `${sync.unlockedCount}/${sync.total}`;
  } catch (err) {
    console.warn('[Dojo] renderDojoSanctuary fallback:', err);
  }
}

function openGoshuinModal() {
  try {
    const modal = $('goshuinModal');
    if (!modal) return;
    renderGoshuinModal();
    modal.classList.remove('hidden');
  } catch (err) {
    console.warn('[Dojo] openGoshuinModal fallback:', err);
  }
}

function closeGoshuinModal() {
  const modal = $('goshuinModal');
  if (modal) modal.classList.add('hidden');
}

function renderGoshuinModal() {
  try {
    const sync = syncGoshuinProgress();
    const stageInfo = getDojoStageInfo(sync.stats.trophies);
    const isEn = store && store.settings && store.settings.lang === 'en';

    if ($('goshuinModalTitle')) $('goshuinModalTitle').textContent = t('Goshuin-Stempelbuch', 'Goshuin Stamp Book');
    if ($('goshuinModalSub')) $('goshuinModalSub').textContent = t('Pokale bauen dein Dojo aus & stempeln deine Japan-Reise', 'Trophies build your Dojo & stamp your journey across Japan');
    if ($('goshuinDojoHeading')) $('goshuinDojoHeading').textContent = t('🏯 Dein Dojo-Ausbau (Pokale)', '🏯 Your Dojo Growth (Trophies)');
    if ($('goshuinTrophyTotal')) $('goshuinTrophyTotal').textContent = `🏆 ${stageInfo.trophies}`;
    if ($('goshuinStampsHeading')) $('goshuinStampsHeading').textContent = t('🔖 Japan-Stempel (御朱印)', '🔖 Japan Stamps (御朱印)');
    if ($('goshuinStampTotal')) $('goshuinStampTotal').textContent = `${sync.unlockedCount} / ${sync.total}`;

    const stepsWrap = $('goshuinDojoSteps');
    if (stepsWrap) {
      stepsWrap.innerHTML = '';
      DOJO_STAGES.forEach((st, idx) => {
        const unlocked = stageInfo.trophies >= st.minTrophies;
        const isCur = idx === stageInfo.idx;
        const chip = document.createElement('div');
        chip.className = `shrink-0 rounded-xl px-2.5 py-2 border text-center min-w-[78px] ${
          isCur
            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
            : unlocked
              ? 'bg-slate-900 border-amber-400/45 text-amber-200'
              : 'bg-slate-950/70 border-slate-800 text-slate-500 opacity-65'
        }`;
        chip.innerHTML = `
          <div class="text-xl leading-none">${unlocked ? st.icon : '🔒'}</div>
          <div class="text-[10px] font-black mt-1 leading-tight truncate">${escapeHtml(isEn ? st.en : st.de)}</div>
          <div class="text-[9px] font-bold opacity-80 mt-0.5 tabular-nums">${st.minTrophies} 🏆</div>
        `;
        stepsWrap.appendChild(chip);
      });

      // Offener Ausblick-Chip am Ende, damit klar ist: der Garten wächst weiter!
      const moreChip = document.createElement('div');
      moreChip.className = 'shrink-0 rounded-xl px-2.5 py-2 border border-dashed border-amber-400/40 bg-slate-950/50 text-amber-200/90 text-center min-w-[78px]';
      moreChip.innerHTML = `
        <div class="text-xl leading-none">✨</div>
        <div class="text-[10px] font-black mt-1 leading-tight truncate">${escapeHtml(t('Demnächst', 'More soon'))}</div>
        <div class="text-[9px] font-bold opacity-80 mt-0.5 tabular-nums">${stageInfo.extraTrophies > 0 ? `+${stageInfo.extraTrophies} 🏮` : '∞ 🏆'}</div>
      `;
      stepsWrap.appendChild(moreChip);
    }

    const grid = $('goshuinStampGrid');
    if (grid) {
      grid.innerHTML = '';
      GOSHUIN_STAMPS.forEach(st => {
        const dateStr = store.goshuinDates && store.goshuinDates[st.id];
        const unlocked = Boolean(dateStr) || st.check(sync.stats);
        const card = document.createElement('div');
        if (unlocked) {
          const dispDate = dateStr ? dateStr.split('-').reverse().join('.') : '';
          card.className = 'goshuin-card-unlocked rounded-2xl p-3 flex flex-col justify-between gap-2 shadow-sm';
          card.innerHTML = `
            <div class="flex items-start justify-between gap-1.5">
              <div class="min-w-0">
                <div class="jp text-2xl font-black leading-none">${escapeHtml(st.kanji)}</div>
                <div class="text-[11px] font-black mt-1 leading-tight">${escapeHtml(isEn ? st.cityEn : st.cityDe)}</div>
              </div>
              <div class="goshuin-hanko px-1.5 py-1 rounded-md text-[10px] font-black shrink-0">${escapeHtml(st.hanko)}</div>
            </div>
            <p class="goshuin-sub text-[10px] font-semibold leading-snug">${escapeHtml(isEn ? st.factEn : st.factDe)}</p>
            ${dispDate ? `<div class="text-[9px] font-extrabold opacity-65 tabular-nums">✓ ${escapeHtml(dispDate)}</div>` : ''}
          `;
        } else {
          card.className = 'rounded-2xl p-3 bg-slate-950/70 border-2 border-dashed border-slate-800 flex flex-col justify-between gap-2 opacity-80';
          card.innerHTML = `
            <div class="flex items-start justify-between gap-1.5">
              <div class="min-w-0">
                <div class="jp text-2xl font-black text-slate-600 leading-none">${escapeHtml(st.kanji)}</div>
                <div class="text-[11px] font-black text-slate-400 mt-1 leading-tight">${escapeHtml(isEn ? st.cityEn : st.cityDe)}</div>
              </div>
              <span class="text-sm shrink-0 opacity-70">🔒</span>
            </div>
            <div class="text-[10px] font-bold text-slate-400 leading-snug">${escapeHtml(isEn ? st.reqEn : st.reqDe)}</div>
            <div class="text-[10px] font-black text-cyan-400/85 tabular-nums">${escapeHtml(st.progress(sync.stats))}</div>
          `;
        }
        grid.appendChild(card);
      });
    }
  } catch (err) {
    console.warn('[Dojo] renderGoshuinModal fallback:', err);
  }
}

// Eigenständige Event-Registrierung (unabhängig von games.js)
(function bindDojoUiEvents() {
  if (typeof document === 'undefined') return;
  const attach = () => {
    const byId = id => document.getElementById(id);
    if (byId('openGoshuinBtn')) byId('openGoshuinBtn').addEventListener('click', openGoshuinModal);
    if (byId('dojoPanoramaWrap')) byId('dojoPanoramaWrap').addEventListener('click', openGoshuinModal);
    if (byId('tutorTrophiesBadge')) byId('tutorTrophiesBadge').addEventListener('click', openGoshuinModal);
    if (byId('closeGoshuinModalBtn')) byId('closeGoshuinModalBtn').addEventListener('click', closeGoshuinModal);
    if (byId('goshuinModal')) {
      byId('goshuinModal').addEventListener('click', e => {
        if (e.target === byId('goshuinModal')) closeGoshuinModal();
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
