/* ============================================================================
 * 頑張RUN — Eigenständige Japan-Reise, Postkarten-, Jahreszeiten- & Reisebuch-Engine
 * ============================================================================
 * Lädt alle Regionen dynamisch aus `window.JAPAN_REGIONS` (regions/*.js).
 * Neue Regionen lassen sich jederzeit als neue Datei ergänzen, OHNE Spiele
 * (games.js) oder Listen (core.js) zu berühren.
 * ============================================================================ */

const DOJO_MODULE_VERSION = 3;

const UPCOMING_REGIONS_PREVIEW = [
  { id: 'chugoku',  jp: '中国',   icon: '🦌', de: 'Chūgoku · Miyajima', en: 'Chūgoku · Miyajima' },
  { id: 'hokkaido', jp: '北海道', icon: '❄️', de: 'Hokkaidō',           en: 'Hokkaidō' },
  { id: 'okinawa',  jp: '沖縄',   icon: '🌺', de: 'Okinawa',            en: 'Okinawa' }
];

// 6 Ninja Wetter-Jutsu (忍術 · 4 Jahreszeiten + 2 kombinierbare Prestige-Add-ons!):
// Jahreszeiten: über nahtlosen Streak ODER Koban; Feuerwerk & Laternen: besonders wertvolle, kombinierbare Koban-Highlights!
const POSTCARD_EXTRAS = [
  { id: 'spring',   group: 'season', icon: '🌸', streakReq: 7,  cost: 600,  de: 'Sakura-Jutsu (春)',       en: 'Sakura Jutsu (春)' },
  { id: 'summer',   group: 'season', icon: '🌻', streakReq: 12, cost: 850,  de: 'Glühwürmchen-Jutsu (夏)', en: 'Firefly Jutsu (夏)' },
  { id: 'autumn',   group: 'season', icon: '🍁', streakReq: 16, cost: 1150, de: 'Herbstwind-Jutsu (秋)',   en: 'Autumn Wind Jutsu (秋)' },
  { id: 'winter',   group: 'season', icon: '❄️', streakReq: 21, cost: 1500, de: 'Schnee-Jutsu (冬)',       en: 'Snow Jutsu (冬)' },
  { id: 'hanabi',   group: 'addon',  icon: '🎆', streakReq: 0,  cost: 2400, de: 'Hanabi-Jutsu (花火)',     en: 'Hanabi Jutsu (花火)' },
  { id: 'lanterns', group: 'addon',  icon: '🏮', streakReq: 0,  cost: 3000, de: 'Laternen-Jutsu (天灯)',   en: 'Lantern Jutsu (天灯)' }
];

function getJapanRegions() {
  const list = Array.isArray(window.JAPAN_REGIONS) ? [...window.JAPAN_REGIONS] : [];
  return list.sort((a, b) => (a.order || 0) - (b.order || 0));
}

function ensureDojoMeta() {
  if (typeof store === 'undefined' || !store) {
    return { unlockedRegions: ['tokyo'], activeRegionId: 'tokyo', spentKoban: 0, ownedExtras: [], activeExtras: [], regionOwnedExtras: { tokyo: [] }, regionActiveExtras: { tokyo: [] }, maxStreak: 0, regionBaselines: {} };
  }
  if (!store.dojoMeta || typeof store.dojoMeta !== 'object') store.dojoMeta = {};
  const m = store.dojoMeta;
  const regions = getJapanRegions();
  const firstId = regions[0] ? regions[0].id : 'tokyo';
  if (!Array.isArray(m.unlockedRegions) || m.unlockedRegions.length === 0) m.unlockedRegions = [firstId];
  if (!m.unlockedRegions.includes(firstId)) m.unlockedRegions.unshift(firstId);
  if (!m.activeRegionId || !regions.some(r => r.id === m.activeRegionId)) m.activeRegionId = firstId;
  if (typeof m.spentKoban !== 'number' || m.spentKoban < 0) m.spentKoban = 0;
  if (!Array.isArray(m.ownedExtras)) m.ownedExtras = [];
  if (!Array.isArray(m.activeExtras)) m.activeExtras = [];
  // Einmalige Migration: bisherige globale Wetter-Jutsu gehören zu Region 1 (Tokio),
  // alle weiteren Regionen starten frisch bei 0 (aus & neu freizuschalten!).
  if (!m.regionOwnedExtras || typeof m.regionOwnedExtras !== 'object') {
    m.regionOwnedExtras = { [firstId]: [...m.ownedExtras] };
  }
  if (!m.regionActiveExtras || typeof m.regionActiveExtras !== 'object') {
    m.regionActiveExtras = { [firstId]: [...m.activeExtras] };
  }
  if (!Array.isArray(m.regionOwnedExtras[firstId])) m.regionOwnedExtras[firstId] = [];
  if (!Array.isArray(m.regionActiveExtras[firstId])) m.regionActiveExtras[firstId] = [];
  if (!m.regionBaselines || typeof m.regionBaselines !== 'object') m.regionBaselines = {};
  if (!m.regionStreaks || typeof m.regionStreaks !== 'object') m.regionStreaks = {};
  if (typeof m.maxStreak !== 'number') m.maxStreak = 0;
  const curStreak = (store.dailyStreak || 0);
  if (curStreak > m.maxStreak) m.maxStreak = curStreak;
  return m;
}

function getRegionOwnedExtras(regionId) {
  const meta = ensureDojoMeta();
  if (!Array.isArray(meta.regionOwnedExtras[regionId])) meta.regionOwnedExtras[regionId] = [];
  return meta.regionOwnedExtras[regionId];
}

function getRegionActiveExtras(regionId) {
  const meta = ensureDojoMeta();
  if (!Array.isArray(meta.regionActiveExtras[regionId])) meta.regionActiveExtras[regionId] = [];
  return meta.regionActiveExtras[regionId];
}

function getKobanBalance() {
  const total = (typeof store !== 'undefined' && store && store.totalXp) || 0;
  const spent = ensureDojoMeta().spentKoban || 0;
  return Math.max(0, total - spent);
}

function countListsAtPct(minPct = 50) {
  if (typeof store === 'undefined' || !store || !Array.isArray(store.lists)) return 0;
  let count = 0;
  store.lists.forEach(listName => {
    const entries = typeof getEntriesForList === 'function' ? getEntriesForList(listName) : [];
    if (entries.length === 0) return;
    const pct = typeof computeMasteryPct === 'function' ? computeMasteryPct(entries) : 0;
    if (pct >= minPct) count++;
  });
  return count;
}

function getGoshuinStatsSnapshot() {
  const meta = ensureDojoMeta();
  const plays = Object.values((store && store.listRecords) || {}).reduce((sum, r) => sum + (r && r.plays ? r.plays : 0), 0);
  const srsMastered = Object.values((store && store.srs) || {}).filter(r => r && r.streak >= 2).length;
  const onsenCleared = (store && store.srsStats && store.srsStats.clearedTotal) || 0;
  const tutorSteps = Math.max(
    Object.keys((store && store.tutorDone) || {}).length,
    (store && store.tutorStepsCompleted) || 0
  );
  const totalKoban = (store && store.totalXp) || 0;
  const masteredLists = typeof countMasteredLists === 'function' ? countMasteredLists() : 0;
  const streak = Math.max((store && store.dailyStreak) || 0, meta.maxStreak || 0);
  return {
    xp: totalKoban,
    totalKoban,
    kobanBalance: getKobanBalance(),
    trophies: typeof countEarnedTrophies === 'function' ? countEarnedTrophies() : 0,
    masteredLists,
    lists50: countListsAtPct(50),
    tutorSteps,
    streak,
    plays,
    srsMastered,
    onsenCleared
  };
}

function getScaledExtraForRegion(ex, reg) {
  const order = (reg && reg.order) ? reg.order : 1;
  // Tokio 1×, Chūbu 1.8×, Kansai 2.8× (danach +1.0× je Region)
  const costMult = order <= 1 ? 1 : (order === 2 ? 1.8 : 2.8 + Math.max(0, order - 3) * 1.0);
  // Nahtlos weiterlaufende Streak-Ziele für Jahreszeiten (Add-ons Hanabi & Laternen bleiben exklusive Koban-Highlights!)
  const streakOffset = order <= 1 ? 0 : (order === 2 ? 32 : 76 + Math.max(0, order - 3) * 45);
  return {
    ...ex,
    streakReq: ex.streakReq > 0 ? (ex.streakReq + streakOffset) : 0,
    cost: Math.round((ex.cost * costMult) / 50) * 50
  };
}

function isExtraUnlocked(ex, regStats, regionId, regObj = null) {
  const regions = getJapanRegions();
  const reg = regObj || regions.find(r => r.id === (regionId || ensureDojoMeta().activeRegionId)) || regions[0];
  const scaled = getScaledExtraForRegion(ex, reg);
  const owned = getRegionOwnedExtras(reg ? reg.id : (regionId || 'tokyo'));
  return owned.includes(ex.id) || (scaled.streakReq > 0 && (regStats.streak || 0) >= scaled.streakReq);
}

function makeRegionBaseline(stats) {
  return {
    xp: stats.xp || 0,
    totalKoban: stats.totalKoban || 0,
    masteredLists: stats.masteredLists || 0,
    lists50: stats.lists50 || 0,
    tutorSteps: stats.tutorSteps || 0,
    streak: stats.streak || 0,
    plays: stats.plays || 0,
    srsMastered: stats.srsMastered || 0,
    onsenCleared: stats.onsenCleared || 0
  };
}

function updateRegionStreakIfPlayed(meta, regId, rawStats, today) {
  const base = meta.regionBaselines && meta.regionBaselines[regId];
  const hasPlayedInRegion = !base || (rawStats.plays > (base.plays || 0)) || (rawStats.onsenCleared > (base.onsenCleared || 0)) || (rawStats.tutorSteps > (base.tutorSteps || 0)) || (rawStats.totalKoban > (base.totalKoban || 0));
  if (!meta.regionStreaks[regId]) {
    meta.regionStreaks[regId] = { count: 0, maxCount: 0, lastDate: '' };
  }
  const rs = meta.regionStreaks[regId];
  const playedToday = store && store.lastPlayDate === today;
  if (playedToday && hasPlayedInRegion && rs.lastDate !== today) {
    const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    rs.count = rs.lastDate === yest ? (rs.count || 0) + 1 : 1;
    rs.lastDate = today;
    if (rs.count > (rs.maxCount || 0)) rs.maxCount = rs.count;
    return true;
  }
  return false;
}

function getStatsForRegion(reg, rawStats) {
  if (!reg || reg.id === 'tokyo' || (reg.order || 0) <= 1) return rawStats;
  const meta = ensureDojoMeta();
  const base = meta.regionBaselines && meta.regionBaselines[reg.id];
  if (!base) return rawStats;
  const delta = k => Math.max(0, (rawStats[k] || 0) - (base[k] || 0));
  // WICHTIG: Der Lern-Streak läuft beim Regionswechsel nahtlos weiter (fängt NICHT wieder bei 0 an!)
  return {
    ...rawStats,
    xp: delta('xp'),
    totalKoban: delta('totalKoban'),
    masteredLists: delta('masteredLists'),
    lists50: delta('lists50'),
    tutorSteps: delta('tutorSteps'),
    streak: rawStats.streak || 0,
    plays: delta('plays'),
    srsMastered: delta('srsMastered'),
    onsenCleared: delta('onsenCleared')
  };
}

function syncGoshuinProgress() {
  try {
    if (!store.goshuinDates || typeof store.goshuinDates !== 'object') store.goshuinDates = {};
    const meta = ensureDojoMeta();
    const stats = getGoshuinStatsSnapshot();
    const regions = getJapanRegions();
    const today = new Date().toISOString().slice(0, 10);
    const newlyUnlocked = [];
    let totalStamps = 0;
    let totalUnlocked = 0;
    let dirty = false;

    // Einmalige Rekalibrierung v82 (10 Listen Tokio -> 15 Chūbu -> 20 Kansai):
    // Prüft Tokio ehrlich gegen die neuen 10-Listen-Regeln und erstattet ggf. ein verfrühtes Chūbu-Ticket!
    if ((meta.balanceVersion || 0) < 2) {
      meta.balanceVersion = 2;
      const tokyoReg = regions.find(r => r.id === 'tokyo');
      if (tokyoReg) {
        tokyoReg.stamps.forEach(st => {
          if (store.goshuinDates[st.id] && !st.check(stats)) {
            delete store.goshuinDates[st.id];
          }
        });
        const tkCount = tokyoReg.stamps.filter(st => Boolean(store.goshuinDates[st.id])).length;
        if (tkCount < tokyoReg.stamps.length && meta.unlockedRegions.includes('chubu')) {
          meta.unlockedRegions = ['tokyo'];
          meta.activeRegionId = 'tokyo';
          meta.spentKoban = Math.max(0, (meta.spentKoban || 0) - 400);
          delete meta.regionBaselines.chubu;
          delete meta.regionStreaks.chubu;
          regions.filter(r => r.id !== 'tokyo').forEach(r => {
            r.stamps.forEach(st => { if (store.goshuinDates[st.id]) delete store.goshuinDates[st.id]; });
          });
        }
      }
      dirty = true;
    }

    // Einmalige Migration: Falls eine Region ab Region 2 bereits freigeschaltet wurde,
    // aber noch keine (oder eine alte ohne streak) Baseline hatte -> sauber bei 0 starten!
    regions.forEach(reg => {
      if (reg.id === 'tokyo' || (reg.order || 0) <= 1) return;
      if (meta.unlockedRegions.includes(reg.id)) {
        if (!meta.regionBaselines[reg.id]) {
          meta.regionBaselines[reg.id] = makeRegionBaseline(stats);
          reg.stamps.forEach(st => {
            if (store.goshuinDates[st.id]) delete store.goshuinDates[st.id];
          });
          meta.regionOwnedExtras[reg.id] = [];
          meta.regionActiveExtras[reg.id] = [];
          dirty = true;
        } else if (typeof meta.regionBaselines[reg.id].streak !== 'number') {
          meta.regionBaselines[reg.id].streak = stats.streak || 0;
          meta.regionOwnedExtras[reg.id] = [];
          meta.regionActiveExtras[reg.id] = [];
          dirty = true;
        }
      }
    });

    regions.forEach(reg => {
      const regOpen = meta.unlockedRegions.includes(reg.id);
      if (regOpen && reg.id !== 'tokyo' && (reg.order || 0) > 1) {
        if (updateRegionStreakIfPlayed(meta, reg.id, stats, today)) dirty = true;
      }
      const regStats = getStatsForRegion(reg, stats);
      // Wetter-Jutsu pro Region durch Regions-Streak dauerhaft freischalten (nicht automatisch aktivieren!)
      if (regOpen) {
        const owned = getRegionOwnedExtras(reg.id);
        POSTCARD_EXTRAS.forEach(ex => {
          const scaled = getScaledExtraForRegion(ex, reg);
          if (scaled.streakReq > 0 && regStats.streak >= scaled.streakReq && !owned.includes(ex.id)) {
            owned.push(ex.id);
            dirty = true;
          }
        });
      }
      reg.stamps.forEach(st => {
        totalStamps++;
        const already = Boolean(store.goshuinDates[st.id]);
        if (regOpen && !already && st.check(regStats)) {
          store.goshuinDates[st.id] = today;
          newlyUnlocked.push({ ...st, cityDe: st.placeDe, cityEn: st.placeEn });
          dirty = true;
        }
        if (Boolean(store.goshuinDates[st.id])) totalUnlocked++;
      });
    });

    if (dirty && typeof persist === 'function') persist();
    return { newlyUnlocked, unlockedCount: totalUnlocked, total: totalStamps, stats };
  } catch (err) {
    console.warn('[Dojo] syncGoshuinProgress fallback:', err);
    return { newlyUnlocked: [], unlockedCount: 0, total: 30, stats: { xp: 0, totalKoban: 0, kobanBalance: 0, trophies: 0, masteredLists: 0, lists50: 0, tutorSteps: 0, streak: 0, plays: 0, srsMastered: 0, onsenCleared: 0 } };
  }
}

function buildPostcardExtrasSvg(activeExtras = []) {
  let out = '';
  // Frühling (春): zarter Rosa-Glanz + blühender Sakura-Zweig + wehende Kirschblütenblätter!
  if (activeExtras.includes('spring')) {
    out += `<rect width="420" height="260" fill="#f472b6" opacity="0.12"/>
      <g>
        <path d="M420 52 Q388 64 362 56 Q344 50 328 58" stroke="#451a03" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="398" cy="54" r="18" fill="#fbcfe8" opacity="0.92"/>
        <circle cx="370" cy="56" r="15" fill="#f9a8d4" opacity="0.9"/>
        <circle cx="344" cy="54" r="12" fill="#fce7f3" opacity="0.88"/>
      </g>`;
    const petals = [[54, 48, 0], [128, 32, -1.3], [210, 56, -2.5], [296, 28, -0.8], [362, 58, -2.1], [164, 88, -3.4]];
    out += '<g>' + petals.map(([x, y, d]) =>
      `<ellipse class="dojo-petal" style="animation-delay:${d}s;" cx="${x}" cy="${y}" rx="3.8" ry="2.1" fill="#fbcfe8"/>`
    ).join('') + '</g>';
  }
  // Sommer (夏): tiefblauer Abend + tanzende Glühwürmchen (蛍 Hotaru)
  if (activeExtras.includes('summer')) {
    out += `<rect width="420" height="260" fill="#1d4ed8" opacity="0.14"/>`;
    const pts = [[58, 198, 0], [124, 172, -1.1], [192, 214, -2.3], [266, 184, -0.6], [334, 206, -1.8], [386, 174, -2.9]];
    out += '<g>' + pts.map(([x, y, d]) =>
      `<circle class="pc-firefly" style="animation-delay:${d}s;" cx="${x}" cy="${y}" r="2.7" fill="#FEF08A"/>`
    ).join('') + '</g>';
  }
  // Herbst (秋): warmes Abendrot + roter Momiji-Ahornzweig + wehende Ahornblätter!
  if (activeExtras.includes('autumn')) {
    out += `<rect width="420" height="260" fill="#ea580c" opacity="0.16"/>
      <g>
        <path d="M420 52 Q388 64 362 56 Q344 50 328 58" stroke="#451a03" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="398" cy="54" r="18" fill="#dc2626" opacity="0.9"/>
        <circle cx="370" cy="56" r="15" fill="#ea580c" opacity="0.88"/>
        <circle cx="344" cy="54" r="12" fill="#f59e0b" opacity="0.88"/>
      </g>`;
    const leaves = [[62, 42, 0], [146, 26, -1.5], [234, 52, -2.7], [312, 34, -0.9], [378, 56, -2.2]];
    out += '<g>' + leaves.map(([x, y, d]) =>
      `<ellipse class="dojo-petal" style="animation-delay:${d}s;" cx="${x}" cy="${y}" rx="4" ry="2.3" fill="#ef4444"/>`
    ).join('') + '</g>';
  }
  // Winter (冬): kühler Schimmer + leise rieselnder Schnee (雪)
  if (activeExtras.includes('winter')) {
    out += `<rect width="420" height="260" fill="#93c5fd" opacity="0.14"/>`;
    const flakes = [[38, 22, 0], [92, 12, -1.4], [150, 30, -2.8], [212, 16, -0.7], [278, 26, -2.1], [342, 14, -3.5], [392, 34, -1.1]];
    out += '<g>' + flakes.map(([x, y, d]) =>
      `<circle class="pc-snow" style="animation-delay:${d}s;" cx="${x}" cy="${y}" r="2.3" fill="#FFFFFF" opacity="0.9"/>`
    ).join('') + '</g>';
  }
  // Hanabi-Feuerwerk (花火) – kombinierbares Add-on für jede Region!
  if (activeExtras.includes('hanabi')) {
    out += `
      <g transform="translate(208, 60)">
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
      <g transform="translate(126, 52) scale(0.74)">
        <g class="pc-firework" style="animation-delay:-1.6s;">
          <g stroke="#F472B6" stroke-width="1.8" stroke-linecap="round">
            <line x1="0" y1="-20" x2="0" y2="-7"/><line x1="0" y1="7" x2="0" y2="20"/>
            <line x1="-20" y1="0" x2="-7" y2="0"/><line x1="7" y1="0" x2="20" y2="0"/>
            <line x1="-14" y1="-14" x2="-5" y2="-5"/><line x1="5" y1="5" x2="14" y2="14"/>
            <line x1="14" y1="-14" x2="5" y2="-5"/><line x1="-5" y1="5" x2="-14" y2="14"/>
          </g>
        </g>
      </g>`;
  }
  // Himmelslaternen (天灯) – kombinierbar mit jeder Jahreszeit!
  if (activeExtras.includes('lanterns')) {
    const pts = [[108, 122, 0], [224, 96, -2.2], [336, 114, -4.1]];
    out += '<g>' + pts.map(([x, y, d]) =>
      `<g class="dojo-sky-lantern" style="animation-delay:${d}s;"><rect x="${x}" y="${y}" width="8" height="11" rx="2" fill="#FDE047"/></g>`
    ).join('') + '</g>';
  }
  return out;
}

function getRegionState(region) {
  const meta = ensureDojoMeta();
  const unlockedSet = new Set();
  region.stamps.forEach(st => {
    if (store && store.goshuinDates && store.goshuinDates[st.id]) unlockedSet.add(st.id);
  });
  const count = unlockedSet.size;
  const total = region.stamps.length;
  const isOpen = meta.unlockedRegions.includes(region.id);
  const nextStamp = region.stamps.find(st => !unlockedSet.has(st.id)) || null;
  return { unlockedSet, count, total, isOpen, isComplete: count >= total, nextStamp };
}

function switchActiveRegion(regionId) {
  const meta = ensureDojoMeta();
  const regions = getJapanRegions();
  if (!regions.some(r => r.id === regionId)) return;
  meta.activeRegionId = regionId;
  if (typeof persist === 'function') persist();
  renderDojoSanctuary();
  const modal = $('goshuinModal');
  if (modal && !modal.classList.contains('hidden')) renderGoshuinModal();
}

function stepActiveRegion(delta) {
  const regions = getJapanRegions();
  if (regions.length <= 1) return;
  const meta = ensureDojoMeta();
  const curIdx = Math.max(0, regions.findIndex(r => r.id === meta.activeRegionId));
  const targetIdx = curIdx + delta;
  if (targetIdx < 0 || targetIdx >= regions.length) return;
  const target = regions[targetIdx];
  if (meta.unlockedRegions.includes(target.id)) {
    switchActiveRegion(target.id);
  } else {
    openGoshuinModal(target.id);
  }
}

function buyRegionTicket(regionId) {
  const regions = getJapanRegions();
  const idx = regions.findIndex(r => r.id === regionId);
  if (idx <= 0) return;
  const reg = regions[idx];
  const prevReg = regions[idx - 1];
  const meta = ensureDojoMeta();
  if (meta.unlockedRegions.includes(reg.id)) {
    switchActiveRegion(reg.id);
    return;
  }
  const prevState = getRegionState(prevReg);
  if (!prevState.isComplete) {
    if (typeof triggerFeedback === 'function') {
      triggerFeedback(false, t(`Erst alle 10 Stempel in ${prevReg.jp} sammeln`, `Collect all 10 stamps in ${prevReg.jp} first`));
    }
    return;
  }
  const bal = getKobanBalance();
  if (bal < reg.ticketCost) {
    if (typeof triggerFeedback === 'function') {
      triggerFeedback(false, t(`Noch ${reg.ticketCost - bal} 🪙 Koban nötig`, `Need ${reg.ticketCost - bal} more 🪙 Koban`));
    }
    return;
  }
  meta.spentKoban = (meta.spentKoban || 0) + reg.ticketCost;
  meta.unlockedRegions.push(reg.id);
  meta.regionBaselines[reg.id] = makeRegionBaseline(getGoshuinStatsSnapshot());
  meta.regionStreaks[reg.id] = { count: 0, maxCount: 0, lastDate: '' };
  meta.regionOwnedExtras[reg.id] = [];
  meta.regionActiveExtras[reg.id] = [];
  meta.activeRegionId = reg.id;
  if (typeof persist === 'function') persist();
  if (typeof sfx !== 'undefined' && sfx && typeof sfx.shinkansenChime === 'function') sfx.shinkansenChime();
  if (typeof triggerFeedback === 'function') triggerFeedback(true, `🚅 ${reg.icon} ${reg.jp} ✓`);
  renderDojoSanctuary();
  renderGoshuinModal();
}

function togglePostcardExtra(extraId, targetRegionId = null) {
  const ex = POSTCARD_EXTRAS.find(e => e.id === extraId);
  if (!ex) return;
  const meta = ensureDojoMeta();
  const regionId = targetRegionId || modalRegionId || meta.activeRegionId;
  if (!meta.unlockedRegions.includes(regionId)) {
    if (typeof triggerFeedback === 'function') {
      triggerFeedback(false, t('Erst diese Region per Shinkansen freischalten', 'Unlock this region by Shinkansen first'));
    }
    return;
  }
  const regions = getJapanRegions();
  const reg = regions.find(r => r.id === regionId) || regions[0];
  const scaled = getScaledExtraForRegion(ex, reg);
  const regStats = getStatsForRegion(reg, getGoshuinStatsSnapshot());
  const owned = getRegionOwnedExtras(regionId);
  const unlocked = isExtraUnlocked(ex, regStats, regionId, reg);

  if (!unlocked) {
    const bal = getKobanBalance();
    if (bal < scaled.cost) {
      if (typeof triggerFeedback === 'function') {
        triggerFeedback(false, scaled.streakReq > 0
          ? t(`🔥 ${scaled.streakReq} Tage Streak oder ${scaled.cost} 🪙 nötig`, `Need 🔥 ${scaled.streakReq}-day streak or ${scaled.cost} 🪙`)
          : t(`✨ Prestige-Jutsu: ${scaled.cost} 🪙 nötig (mit jeder Jahreszeit kombinierbar!)`, `✨ Prestige Jutsu: ${scaled.cost} 🪙 needed (combinable with any season!)`));
      }
      return;
    }
    meta.spentKoban = (meta.spentKoban || 0) + scaled.cost;
    owned.push(extraId);
    if (typeof sfx !== 'undefined' && sfx && typeof sfx.hit === 'function') sfx.hit(3);
    if (typeof triggerFeedback === 'function') triggerFeedback(true, `${ex.icon} ${t(ex.de, ex.en)} ${t('gemeistert ✓', 'mastered ✓')}`);
  }

  // Bei Jahreszeiten ist immer max. 1 gleichzeitig pro Region aktiv (Schalter an/aus)
  let active = getRegionActiveExtras(regionId);
  if (active.includes(extraId)) {
    meta.regionActiveExtras[regionId] = active.filter(x => x !== extraId);
  } else {
    if (ex.group === 'season') {
      const seasonIds = new Set(POSTCARD_EXTRAS.filter(e => e.group === 'season').map(e => e.id));
      active = active.filter(x => !seasonIds.has(x));
    }
    active.push(extraId);
    meta.regionActiveExtras[regionId] = active;
  }

  if (typeof persist === 'function') persist();
  renderDojoSanctuary();
  renderGoshuinModal();
}

function renderDojoSanctuary() {
  try {
    const sync = syncGoshuinProgress();
    const meta = ensureDojoMeta();
    const regions = getJapanRegions();
    if (regions.length === 0) return;

    const curIdx = Math.max(0, regions.findIndex(r => r.id === meta.activeRegionId));
    const activeReg = regions[curIdx] || regions[0];
    const prevReg = regions[curIdx - 1] || null;
    const nextReg = regions[curIdx + 1] || null;
    const regState = getRegionState(activeReg);

    // 1. JR-BAHNHOBSSCHILD ÜBER DER POSTKARTE (Vorherige ← Aktuelle → Nächste + Shinkansen-Ticket-Fortschritt!)
    const prevBtn = $('dojoPrevRegionBtn');
    if (prevBtn) {
      prevBtn.disabled = !prevReg;
      prevBtn.classList.toggle('opacity-30', !prevReg);
      prevBtn.innerHTML = prevReg ? `<span>◀</span><span class="jp">${escapeHtml(prevReg.jp)}</span>` : `<span>◀</span>`;
    }
    const nextBtn = $('dojoNextRegionBtn');
    if (nextBtn) {
      nextBtn.disabled = !nextReg;
      nextBtn.classList.toggle('opacity-30', !nextReg);
      const nextOpen = nextReg && meta.unlockedRegions.includes(nextReg.id);
      nextBtn.innerHTML = nextReg
        ? `<span class="jp">${escapeHtml(nextReg.jp)}</span><span>${nextOpen ? '▶' : '🔒'}</span>`
        : `<span>✨</span>`;
    }
    if ($('dojoStageIcon')) $('dojoStageIcon').textContent = activeReg.icon;
    if ($('dojoStageCounter')) $('dojoStageCounter').textContent = `${activeReg.jp} · ${regState.count}/${regState.total}`;

    // Shinkansen-Ticket-Fortschrittszeile direkt im Bahnhofsschild!
    const ticketLine = $('dojoNextUnlockLabel');
    if (ticketLine) {
      if (nextReg && !meta.unlockedRegions.includes(nextReg.id)) {
        const remStamps = Math.max(0, regState.total - regState.count);
        const remKoban = Math.max(0, nextReg.ticketCost - sync.stats.kobanBalance);
        if (remStamps === 0 && remKoban === 0) {
          ticketLine.textContent = `🚅 ${nextReg.icon} ${nextReg.jp} (${nextReg.ticketCost} 🪙) ▶`;
          ticketLine.className = 'text-[11px] font-black text-emerald-300 tabular-nums cursor-pointer';
          ticketLine.onclick = () => buyRegionTicket(nextReg.id);
        } else if (remStamps === 0) {
          ticketLine.textContent = `🚅 ${nextReg.jp}: noch ${remKoban} 🪙`;
          ticketLine.className = 'text-[11px] font-black text-amber-300 tabular-nums cursor-pointer';
          ticketLine.onclick = () => openGoshuinModal(nextReg.id);
        } else {
          ticketLine.textContent = `🚅 ${nextReg.jp}: ${regState.count}/${regState.total} · ${Math.min(nextReg.ticketCost, sync.stats.kobanBalance)}/${nextReg.ticketCost} 🪙`;
          ticketLine.className = 'text-[10px] font-bold text-slate-300 tabular-nums cursor-pointer';
          ticketLine.onclick = () => openGoshuinModal(nextReg.id);
        }
      } else if (nextReg) {
        ticketLine.textContent = `🚅 ${nextReg.icon} ${nextReg.jp} ✓`;
        ticketLine.className = 'text-[10px] font-bold text-emerald-300 cursor-pointer';
        ticketLine.onclick = () => switchActiveRegion(nextReg.id);
      } else {
        ticketLine.textContent = `✨ ${activeReg.jp} ${regState.count}/${regState.total}`;
        ticketLine.className = 'text-[10px] font-bold text-amber-300 cursor-pointer';
        ticketLine.onclick = () => openGoshuinModal(activeReg.id);
      }
    }

    // 2. Lebendige Postkarte (sauber, frei & mit aktiven Wetter-Jutsu DIESER Region!)
    const host = $('dojoSvgHost');
    if (host) {
      const extrasSvg = buildPostcardExtrasSvg(getRegionActiveExtras(activeReg.id));
      host.innerHTML = activeReg.renderPostcard(regState.unlockedSet, extrasSvg);
    }

    // 3. Die 3 großen Kacheln unter der Postkarte (Streak + ggf. 🍵 Ruhetage • Koban • Reisebuch)
    const restCount = (typeof store !== 'undefined' && store && store.restPasses) || 0;
    if ($('tutorStreakBadge')) $('tutorStreakBadge').textContent = restCount > 0 ? `🔥 ${sync.stats.streak} · 🍵${restCount}` : `🔥 ${sync.stats.streak}`;
    if ($('tutorXpBadge')) $('tutorXpBadge').textContent = `🪙 ${sync.stats.kobanBalance}`;
    if ($('goshuinBtnLabel')) $('goshuinBtnLabel').textContent = `${regState.count}/${regState.total}`;
  } catch (err) {
    console.warn('[Dojo] renderDojoSanctuary fallback:', err);
  }
}

// Liefert die aktuelle, lebendige Postkarte (inkl. freigeschalteter Wahrzeichen & aktiver Wetter-Jutsu)
// mit eindeutigen SVG-IDs – perfekt als Ausblick durch die Shinkansen-Ausstiegstür!
function renderActivePostcardBackdrop(idPrefix = 'sh_') {
  try {
    const meta = ensureDojoMeta();
    const regions = getJapanRegions();
    if (!regions.length) return '';
    const activeReg = regions.find(r => r.id === meta.activeRegionId) || regions[0];
    const regState = getRegionState(activeReg);
    const extrasSvg = buildPostcardExtrasSvg(getRegionActiveExtras(activeReg.id));
    let svg = activeReg.renderPostcard(regState.unlockedSet, extrasSvg);
    if (idPrefix) {
      svg = svg
        .replace(/\bid="([^"]+)"/g, (_, id) => `id="${idPrefix}${id}"`)
        .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${idPrefix}${id})`);
    }
    return svg;
  } catch (err) {
    console.warn('[Dojo] renderActivePostcardBackdrop fallback:', err);
    return '';
  }
}

let modalRegionId = null;

function openGoshuinModal(focusRegionId = null) {
  try {
    const modal = $('goshuinModal');
    if (!modal) return;
    const meta = ensureDojoMeta();
    modalRegionId = focusRegionId || meta.activeRegionId;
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
    const meta = ensureDojoMeta();
    const regions = getJapanRegions();
    if (regions.length === 0) return;

    const reg = regions.find(r => r.id === modalRegionId) || regions.find(r => r.id === meta.activeRegionId) || regions[0];
    const regIdx = regions.findIndex(r => r.id === reg.id);
    const regState = getRegionState(reg);
    const isEn = store && store.settings && store.settings.lang === 'en';

    if ($('goshuinModalTitle')) $('goshuinModalTitle').textContent = t('Japan-Reisebuch', 'Japan Travel Book');
    if ($('goshuinModalSub')) $('goshuinModalSub').textContent = `${reg.icon} ${isEn ? reg.en : reg.de} • 🔥 ${sync.stats.streak} • 🪙 ${sync.stats.kobanBalance}`;
    if ($('goshuinDojoHeading')) $('goshuinDojoHeading').textContent = t('🚅 Shinkansen-Reiseroute', '🚅 Shinkansen Route');
    if ($('goshuinTrophyTotal')) $('goshuinTrophyTotal').textContent = `🪙 ${sync.stats.kobanBalance}`;
    if ($('goshuinExtrasHeading')) $('goshuinExtrasHeading').textContent = t('🌀 Wetter-Jutsu (忍術 · 🔥 / 🪙)', '🌀 Weather Jutsu (忍術 · 🔥 / 🪙)');
    if ($('goshuinStampsHeading')) $('goshuinStampsHeading').textContent = `${reg.icon} ${isEn ? reg.en : reg.de} (${t('Postkarten-Souvenirs', 'Postcard Souvenirs')})`;
    if ($('goshuinStampTotal')) $('goshuinStampTotal').textContent = `${regState.count} / ${regState.total}`;

    // 1. Shinkansen-Route
    const stepsWrap = $('goshuinDojoSteps');
    if (stepsWrap) {
      stepsWrap.innerHTML = '';
      regions.forEach(r => {
        const st = getRegionState(r);
        const isSelected = r.id === reg.id;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `shrink-0 rounded-xl px-3 py-2 border text-center min-w-[86px] cursor-pointer transition ${
          isSelected
            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
            : st.isOpen
              ? 'bg-slate-900 border-amber-400/45 text-amber-200'
              : 'bg-slate-950/70 border-slate-800 text-slate-400 opacity-75'
        }`;
        chip.innerHTML = `
          <div class="text-xl leading-none">${st.isOpen ? r.icon : '🔒'}</div>
          <div class="jp text-[11px] font-black mt-1 leading-tight">${escapeHtml(r.jp)}</div>
          <div class="text-[9px] font-bold opacity-85 mt-0.5 tabular-nums">${st.isOpen ? `${st.count}/${st.total}${st.isComplete ? ' ✓' : ''}` : `${r.ticketCost} 🪙`}</div>
        `;
        chip.addEventListener('click', () => {
          modalRegionId = r.id;
          if (st.isOpen) {
            meta.activeRegionId = r.id;
            if (typeof persist === 'function') persist();
            renderDojoSanctuary();
          }
          renderGoshuinModal();
        });
        stepsWrap.appendChild(chip);
      });

      UPCOMING_REGIONS_PREVIEW.forEach(up => {
        if (regions.some(r => r.id === up.id)) return;
        const chip = document.createElement('div');
        chip.className = 'shrink-0 rounded-xl px-2.5 py-2 border border-dashed border-slate-700 bg-slate-950/50 text-slate-500 text-center min-w-[74px] opacity-70';
        chip.innerHTML = `
          <div class="text-lg leading-none">${up.icon}</div>
          <div class="jp text-[10px] font-black mt-1 leading-tight">${escapeHtml(up.jp)}</div>
          <div class="text-[9px] font-bold mt-0.5">${escapeHtml(t('Bald', 'Soon'))}</div>
        `;
        stepsWrap.appendChild(chip);
      });
    }

    // 2. Shinkansen-Ticket Banner
    const ticketBanner = $('goshuinTicketBanner');
    if (ticketBanner) {
      const nextReg = regions[regIdx + 1] || null;
      if (!regState.isOpen && regIdx > 0) {
        const prevReg = regions[regIdx - 1];
        const prevState = getRegionState(prevReg);
        const canBuy = prevState.isComplete && sync.stats.kobanBalance >= reg.ticketCost;
        ticketBanner.classList.remove('hidden');
        ticketBanner.innerHTML = `
          <div class="flex items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="text-xs font-black text-amber-200">🚅 ${escapeHtml(t(`Shinkansen nach ${reg.de}`, `Shinkansen to ${reg.en}`))}</div>
              <div class="text-[10px] font-bold text-slate-300 mt-0.5">${
                prevState.isComplete
                  ? escapeHtml(t(`Alle ${prevReg.jp}-Souvenirs gesammelt! Ticket: ${reg.ticketCost} 🪙`, `All ${prevReg.jp} souvenirs done! Ticket: ${reg.ticketCost} 🪙`))
                  : escapeHtml(t(`Zuerst ${prevState.count}/${prevState.total} Souvenirs in ${prevReg.jp} sammeln`, `First collect ${prevState.count}/${prevState.total} souvenirs in ${prevReg.jp}`))
              }</div>
            </div>
            <button id="buyRegionTicketBtn" type="button" class="px-3 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer ${canBuy ? 'btn-3d btn-3d-matcha' : 'bg-slate-800 text-slate-400'}">${reg.ticketCost} 🪙</button>
          </div>
        `;
        const b = $('buyRegionTicketBtn');
        if (b) b.addEventListener('click', () => buyRegionTicket(reg.id));
      } else if (regState.isComplete && nextReg && !meta.unlockedRegions.includes(nextReg.id)) {
        const canBuy = sync.stats.kobanBalance >= nextReg.ticketCost;
        ticketBanner.classList.remove('hidden');
        ticketBanner.innerHTML = `
          <div class="flex items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="text-xs font-black text-emerald-300">🎉 ${escapeHtml(reg.jp)} 10/10! ${escapeHtml(t(`Weiter nach ${nextReg.de}`, `Continue to ${nextReg.en}`))}</div>
              <div class="text-[10px] font-bold text-slate-300 mt-0.5">${escapeHtml(t('Shinkansen-Ticket öffnet die nächste Postkarte', 'Shinkansen ticket opens the next postcard'))}</div>
            </div>
            <button id="buyRegionTicketBtn" type="button" class="px-3 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer ${canBuy ? 'btn-3d btn-3d-matcha' : 'bg-slate-800 text-slate-400'}">🚅 ${nextReg.ticketCost} 🪙</button>
          </div>
        `;
        const b = $('buyRegionTicketBtn');
        if (b) b.addEventListener('click', () => buyRegionTicket(nextReg.id));
      } else {
        ticketBanner.classList.add('hidden');
        ticketBanner.innerHTML = '';
      }
    }

    // 3. Wetter-Jutsu DIESER Region (freischaltbar durch 🔥 Regions-Streak ODER 🪙 Koban!)
    const extrasGrid = $('goshuinExtrasGrid');
    const regStatsForModal = getStatsForRegion(reg, sync.stats);
    const regActiveExtras = getRegionActiveExtras(reg.id);
    if (extrasGrid) {
      extrasGrid.innerHTML = '';
      POSTCARD_EXTRAS.forEach(ex => {
        const scaled = getScaledExtraForRegion(ex, reg);
        const unlocked = regState.isOpen && isExtraUnlocked(ex, regStatsForModal, reg.id, reg);
        const active = regState.isOpen && regActiveExtras.includes(ex.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `rounded-xl px-2.5 py-2 border text-left flex items-center justify-between gap-1.5 cursor-pointer transition ${
          active
            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
            : unlocked
              ? 'bg-slate-900 border-slate-700 text-slate-200'
              : 'bg-slate-950/75 border-slate-800 text-slate-300'
        }`;
        btn.innerHTML = `
          <span class="flex items-center gap-1.5 min-w-0">
            <span class="text-base leading-none">${ex.icon}</span>
            <span class="text-[11px] font-black truncate">${escapeHtml(isEn ? ex.en : ex.de)}</span>
          </span>
          <span class="text-[10px] font-black shrink-0 tabular-nums ${active ? 'text-emerald-300' : (unlocked ? 'text-slate-400' : 'text-amber-300')}">${
            unlocked ? (active ? 'AN ✓' : 'AUS') : (regState.isOpen ? (scaled.streakReq > 0 ? `🔥${scaled.streakReq} / ${scaled.cost}🪙` : `✨ ${scaled.cost}🪙`) : '🔒')
          }</span>
        `;
        btn.addEventListener('click', () => togglePostcardExtra(ex.id, reg.id));
        extrasGrid.appendChild(btn);
      });
    }

    // 4. Die 10 Orte, Funfacts & Souvenirs dieser Region
    const grid = $('goshuinStampGrid');
    if (grid) {
      grid.innerHTML = '';
      const regStats = getStatsForRegion(reg, sync.stats);
      reg.stamps.forEach(st => {
        const dateStr = store.goshuinDates && store.goshuinDates[st.id];
        const unlocked = Boolean(dateStr);
        const pct = unlocked ? 100 : (typeof st.pct === 'function' ? st.pct(regStats) : 0);
        const card = document.createElement('div');
        if (unlocked) {
          const dispDate = dateStr ? dateStr.split('-').reverse().join('.') : '';
          card.className = 'goshuin-card-unlocked rounded-2xl p-3 flex flex-col justify-between gap-1.5 shadow-sm';
          card.innerHTML = `
            <div class="flex items-start justify-between gap-1.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="text-xl leading-none">${st.souvenir}</span>
                  <span class="jp text-xl font-black leading-none">${escapeHtml(st.kanji)}</span>
                </div>
                <div class="text-[11px] font-black mt-1 leading-tight">${escapeHtml(isEn ? st.placeEn : st.placeDe)}</div>
              </div>
              <div class="goshuin-hanko px-1.5 py-1 rounded-md text-[10px] font-black shrink-0">${escapeHtml(st.hanko)}</div>
            </div>
            <p class="goshuin-sub text-[10px] font-semibold leading-snug">${escapeHtml(isEn ? st.factEn : st.factDe)}</p>
            <div class="flex items-center justify-between text-[9px] font-extrabold opacity-75">
              <span>${st.souvenir} ${escapeHtml(isEn ? st.souvenirEn : st.souvenirDe)}</span>
              ${dispDate ? `<span class="tabular-nums">✓ ${escapeHtml(dispDate)}</span>` : ''}
            </div>
          `;
        } else {
          card.className = 'rounded-2xl p-3 bg-slate-950/70 border-2 border-dashed border-slate-800 flex flex-col justify-between gap-1.5 opacity-85';
          card.innerHTML = `
            <div class="flex items-start justify-between gap-1.5">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <span class="text-lg leading-none grayscale opacity-60">${st.souvenir}</span>
                  <span class="jp text-xl font-black text-slate-500 leading-none">${escapeHtml(st.kanji)}</span>
                </div>
                <div class="text-[11px] font-black text-slate-300 mt-1 leading-tight">${escapeHtml(isEn ? st.placeEn : st.placeDe)}</div>
              </div>
              <span class="text-xs shrink-0 opacity-70">🔒</span>
            </div>
            <div class="text-[10px] font-bold text-slate-400 leading-snug">${escapeHtml(isEn ? st.reqEn : st.reqDe)}</div>
            <div class="space-y-1">
              <div class="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div class="h-full bg-emerald-400 rounded-full" style="width:${regState.isOpen ? pct : 0}%"></div>
              </div>
              <div class="text-[10px] font-black text-cyan-400/90 tabular-nums">${regState.isOpen ? escapeHtml(st.progress(regStats)) : escapeHtml(t('Region noch gesperrt', 'Region locked'))}</div>
            </div>
          `;
        }
        grid.appendChild(card);
      });
    }
  } catch (err) {
    console.warn('[Dojo] renderGoshuinModal fallback:', err);
  }
}

(function bindDojoUiEvents() {
  if (typeof document === 'undefined') return;
  const attach = () => {
    const byId = id => document.getElementById(id);
    if (byId('openGoshuinBtn')) byId('openGoshuinBtn').addEventListener('click', e => { e.stopPropagation(); openGoshuinModal(); });
    if (byId('dojoPanoramaWrap')) byId('dojoPanoramaWrap').addEventListener('click', () => openGoshuinModal());
    if (byId('dojoStageCenterBtn')) byId('dojoStageCenterBtn').addEventListener('click', () => openGoshuinModal());
    if (byId('dojoPrevRegionBtn')) byId('dojoPrevRegionBtn').addEventListener('click', e => { e.stopPropagation(); stepActiveRegion(-1); });
    if (byId('dojoNextRegionBtn')) byId('dojoNextRegionBtn').addEventListener('click', e => { e.stopPropagation(); stepActiveRegion(1); });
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
