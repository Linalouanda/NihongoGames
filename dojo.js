/* ============================================================================
 * 頑張RUN — Eigenständige Japan-Reise, Postkarten-, Koban- & Stempelbuch-Engine
 * ============================================================================
 * Lädt alle Regionen dynamisch aus `window.JAPAN_REGIONS` (regions/*.js).
 * Neue Regionen (z. B. regions/chugoku.js, regions/hokkaido.js) lassen sich
 * jederzeit ergänzen, OHNE Spiele (games.js) oder Listen (core.js) zu berühren.
 * ============================================================================ */

const DOJO_MODULE_VERSION = 2;

const SHINOBI_RANKS = [
  { minXp: 0,    jp: '見習い', name: 'Minarai', de: 'Lehrling',        en: 'Apprentice' },
  { minXp: 250,  jp: '下忍',   name: 'Genin',   de: 'Schattenläufer',  en: 'Shadow Runner' },
  { minXp: 700,  jp: '中忍',   name: 'Chūnin',  de: 'Dachspringer',    en: 'Roof Leaper' },
  { minXp: 1500, jp: '上忍',   name: 'Jōnin',   de: 'Meister-Shinobi', en: 'Master Shinobi' },
  { minXp: 3000, jp: '影',     name: 'Kage',    de: 'Schattenmeister', en: 'Shadow Master' },
  { minXp: 5500, jp: '先生',   name: 'Sensei',  de: 'Großmeister',     en: 'Grandmaster' }
];

// Ausblick auf künftige Regionen (sobald die jeweilige regions/*.js-Datei ergänzt wird, wird sie automatisch aktiv!)
const UPCOMING_REGIONS_PREVIEW = [
  { id: 'chugoku',  jp: '中国', icon: '🦌', de: 'Chūgoku · Miyajima', en: 'Chūgoku · Miyajima' },
  { id: 'hokkaido', jp: '北海道', icon: '❄️', de: 'Hokkaidō',          en: 'Hokkaidō' },
  { id: 'okinawa',  jp: '沖縄', icon: '🌺', de: 'Okinawa',             en: 'Okinawa' }
];

// Lebendige Postkarten-Extras (mit 🪙 Koban freischaltbar & jederzeit an-/ausschaltbar!)
const POSTCARD_EXTRAS = [
  { id: 'fireflies', icon: '✨', cost: 180, de: 'Glühwürmchen',   en: 'Fireflies' },
  { id: 'lanterns',  icon: '🏮', cost: 320, de: 'Himmelslaternen', en: 'Sky Lanterns' },
  { id: 'snow',      icon: '❄️', cost: 450, de: 'Leiser Schnee',  en: 'Gentle Snow' },
  { id: 'sunset',    icon: '🌅', cost: 600, de: 'Goldene Stunde', en: 'Golden Hour' }
];

function getJapanRegions() {
  const list = Array.isArray(window.JAPAN_REGIONS) ? [...window.JAPAN_REGIONS] : [];
  return list.sort((a, b) => (a.order || 0) - (b.order || 0));
}

function ensureDojoMeta() {
  if (typeof store === 'undefined' || !store) {
    return { unlockedRegions: ['tokyo'], activeRegionId: 'tokyo', spentKoban: 0, ownedExtras: [], activeExtras: [] };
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
  return m;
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

function getGoshuinStatsSnapshot() {
  const plays = Object.values((store && store.listRecords) || {}).reduce((sum, r) => sum + (r && r.plays ? r.plays : 0), 0);
  const srsMastered = Object.values((store && store.srs) || {}).filter(r => r && r.streak >= 2).length;
  const onsenCleared = (store && store.srsStats && store.srsStats.clearedTotal) || 0;
  const totalKoban = (store && store.totalXp) || 0;
  const masteredLists = typeof countMasteredLists === 'function' ? countMasteredLists() : 0;
  return {
    xp: totalKoban,
    totalKoban,
    kobanBalance: getKobanBalance(),
    trophies: typeof countEarnedTrophies === 'function' ? countEarnedTrophies() : 0,
    masteredLists,
    lists50: countListsAtPct(50),
    streak: (store && store.dailyStreak) || 0,
    plays,
    srsMastered,
    onsenCleared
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

    regions.forEach(reg => {
      const regOpen = meta.unlockedRegions.includes(reg.id);
      reg.stamps.forEach(st => {
        totalStamps++;
        const already = Boolean(store.goshuinDates[st.id]);
        if (regOpen && !already && st.check(stats)) {
          store.goshuinDates[st.id] = today;
          newlyUnlocked.push({ ...st, cityDe: st.placeDe, cityEn: st.placeEn });
        }
        if (Boolean(store.goshuinDates[st.id])) totalUnlocked++;
      });
    });

    if (newlyUnlocked.length > 0 && typeof persist === 'function') persist();
    return { newlyUnlocked, unlockedCount: totalUnlocked, total: totalStamps, stats };
  } catch (err) {
    console.warn('[Dojo] syncGoshuinProgress fallback:', err);
    return { newlyUnlocked: [], unlockedCount: 0, total: 30, stats: { xp: 0, totalKoban: 0, kobanBalance: 0, trophies: 0, masteredLists: 0, lists50: 0, streak: 0, plays: 0, srsMastered: 0, onsenCleared: 0 } };
  }
}

function buildPostcardExtrasSvg(activeExtras = []) {
  let out = '';
  if (activeExtras.includes('sunset')) {
    out += `<rect width="420" height="260" fill="#f59e0b" opacity="0.16" style="mix-blend-mode:soft-light;"/>`;
  }
  if (activeExtras.includes('fireflies')) {
    const pts = [[62, 198, 0], [128, 174, -1.1], [194, 212, -2.3], [268, 186, -0.6], [336, 204, -1.8], [386, 176, -2.9]];
    out += '<g>' + pts.map(([x, y, d]) =>
      `<circle class="pc-firefly" style="animation-delay:${d}s;" cx="${x}" cy="${y}" r="2.6" fill="#FEF08A"/>`
    ).join('') + '</g>';
  }
  if (activeExtras.includes('lanterns')) {
    const pts = [[112, 118, 0], [224, 98, -2.2], [338, 112, -4.1]];
    out += '<g>' + pts.map(([x, y, d]) =>
      `<g class="dojo-sky-lantern" style="animation-delay:${d}s;"><rect x="${x}" y="${y}" width="8" height="11" rx="2" fill="#FDE047"/></g>`
    ).join('') + '</g>';
  }
  if (activeExtras.includes('snow')) {
    const flakes = [[42, 24, 0], [98, 12, -1.4], [156, 32, -2.8], [218, 18, -0.7], [284, 28, -2.1], [348, 14, -3.5], [392, 36, -1.1]];
    out += '<g>' + flakes.map(([x, y, d]) =>
      `<circle class="pc-snow" style="animation-delay:${d}s;" cx="${x}" cy="${y}" r="2.2" fill="#FFFFFF" opacity="0.88"/>`
    ).join('') + '</g>';
  }
  return out;
}

function getRegionState(region, stats) {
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
  const nextIdx = (curIdx + delta + regions.length) % regions.length;
  const target = regions[nextIdx];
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
  const stats = getGoshuinStatsSnapshot();
  const prevState = getRegionState(prevReg, stats);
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
  meta.activeRegionId = reg.id;
  if (typeof persist === 'function') persist();
  if (typeof sfx !== 'undefined' && sfx && typeof sfx.shinkansenChime === 'function') sfx.shinkansenChime();
  if (typeof triggerFeedback === 'function') {
    triggerFeedback(true, `🚅 ${reg.icon} ${reg.jp} ✓`);
  }
  renderDojoSanctuary();
  renderGoshuinModal();
}

function togglePostcardExtra(extraId) {
  const ex = POSTCARD_EXTRAS.find(e => e.id === extraId);
  if (!ex) return;
  const meta = ensureDojoMeta();
  if (meta.ownedExtras.includes(extraId)) {
    if (meta.activeExtras.includes(extraId)) {
      meta.activeExtras = meta.activeExtras.filter(x => x !== extraId);
    } else {
      meta.activeExtras.push(extraId);
    }
  } else {
    const bal = getKobanBalance();
    if (bal < ex.cost) {
      if (typeof triggerFeedback === 'function') {
        triggerFeedback(false, t(`Noch ${ex.cost - bal} 🪙 Koban nötig`, `Need ${ex.cost - bal} more 🪙 Koban`));
      }
      return;
    }
    meta.spentKoban = (meta.spentKoban || 0) + ex.cost;
    meta.ownedExtras.push(extraId);
    meta.activeExtras.push(extraId);
    if (typeof sfx !== 'undefined' && sfx && typeof sfx.hit === 'function') sfx.hit(3);
    if (typeof triggerFeedback === 'function') {
      triggerFeedback(true, `${ex.icon} ${t(ex.de, ex.en)} ✓`);
    }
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

    const activeReg = regions.find(r => r.id === meta.activeRegionId) || regions[0];
    const regState = getRegionState(activeReg, sync.stats);
    const rankInfo = getShinobiRankInfo(sync.stats.totalKoban);

    // 1. Lebendige Postkarte der aktuellen Region rendern
    const host = $('dojoSvgHost');
    if (host) {
      const extrasSvg = buildPostcardExtrasSvg(meta.activeExtras);
      host.innerHTML = activeReg.renderPostcard(regState.unlockedSet, extrasSvg);
    }

    // 2. Schwebende Glas-Pills aktualisieren (🪙 Koban, 👹 Daruma, Rang, Stempel)
    if ($('tutorXpBadge')) $('tutorXpBadge').textContent = `🪙 ${sync.stats.kobanBalance}`;
    if ($('tutorTrophiesBadge')) $('tutorTrophiesBadge').textContent = `👹 ${sync.stats.masteredLists}`;
    if ($('dojoRankPill')) $('dojoRankPill').textContent = rankInfo.cur.jp;
    if ($('dojoRankBar')) $('dojoRankBar').style.width = `${rankInfo.pct}%`;
    if ($('goshuinBtnLabel')) $('goshuinBtnLabel').textContent = `${regState.count}/${regState.total}`;

    if ($('dojoStageIcon')) $('dojoStageIcon').textContent = activeReg.icon;
    if ($('dojoStageCounter')) $('dojoStageCounter').textContent = `${activeReg.jp} ${regState.count}/${regState.total}`;

    const nextLbl = $('dojoNextUnlockLabel');
    if (nextLbl) {
      const curIdx = regions.findIndex(r => r.id === activeReg.id);
      const nextReg = regions[curIdx + 1] || null;
      if (regState.nextStamp) {
        nextLbl.textContent = `${regState.nextStamp.souvenir} ${regState.nextStamp.progress(sync.stats)}`;
      } else if (nextReg && !meta.unlockedRegions.includes(nextReg.id)) {
        nextLbl.textContent = `🚅 ${nextReg.icon} ${nextReg.ticketCost} 🪙`;
      } else {
        nextLbl.textContent = `✨ ${activeReg.jp} 10/10`;
      }
    }

    // 3. Sichtbare 5×2 Reisebuch-Stempelleiste direkt UNTER der Postkarte!
    const miniGrid = $('dojoMiniStampsGrid');
    if (miniGrid) {
      miniGrid.innerHTML = '';
      activeReg.stamps.forEach(st => {
        const isUnlocked = regState.unlockedSet.has(st.id);
        const isNext = regState.nextStamp && regState.nextStamp.id === st.id;
        const pct = isUnlocked ? 100 : (typeof st.pct === 'function' ? st.pct(sync.stats) : 0);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.title = `${st.placeDe} — ${st.reqDe}`;
        btn.className = `relative rounded-xl py-1.5 px-1 border flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-95 transition overflow-hidden ${
          isUnlocked
            ? 'goshuin-mini-unlocked border-amber-400/70 shadow-xs'
            : isNext
              ? 'bg-slate-900/90 border-emerald-400/75 text-slate-200'
              : 'bg-slate-950/60 border-slate-800/80 text-slate-500 opacity-75'
        }`;
        btn.innerHTML = `
          <span class="text-lg leading-none ${isUnlocked ? '' : 'grayscale opacity-55'}">${st.souvenir}</span>
          <span class="jp text-[9px] font-black leading-none truncate max-w-full ${isUnlocked ? 'text-rose-700' : 'text-slate-400'}">${escapeHtml(st.kanji)}</span>
          ${isUnlocked
            ? `<span class="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-rose-500"></span>`
            : `<span class="absolute bottom-0 inset-x-0 h-0.5 bg-slate-800"><span class="block h-full bg-emerald-400" style="width:${pct}%"></span></span>`
          }
        `;
        btn.addEventListener('click', () => openGoshuinModal(activeReg.id));
        miniGrid.appendChild(btn);
      });
    }
  } catch (err) {
    console.warn('[Dojo] renderDojoSanctuary fallback:', err);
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
    const regState = getRegionState(reg, sync.stats);
    const isEn = store && store.settings && store.settings.lang === 'en';

    if ($('goshuinModalTitle')) $('goshuinModalTitle').textContent = t('Japan-Reisebuch', 'Japan Travel Book');
    if ($('goshuinModalSub')) $('goshuinModalSub').textContent = `${reg.icon} ${isEn ? reg.en : reg.de} • 🪙 ${sync.stats.kobanBalance} Koban • 👹 ${sync.stats.masteredLists} Daruma`;
    if ($('goshuinDojoHeading')) $('goshuinDojoHeading').textContent = t('🚅 Shinkansen-Reiseroute', '🚅 Shinkansen Route');
    if ($('goshuinTrophyTotal')) $('goshuinTrophyTotal').textContent = `🪙 ${sync.stats.kobanBalance}`;
    if ($('goshuinStampsHeading')) $('goshuinStampsHeading').textContent = `${reg.icon} ${isEn ? reg.en : reg.de} (${t('10 Orte & Souvenirs', '10 Places & Souvenirs')})`;
    if ($('goshuinStampTotal')) $('goshuinStampTotal').textContent = `${regState.count} / ${regState.total}`;

    // 1. Shinkansen-Route (alle Regionen + Ausblick)
    const stepsWrap = $('goshuinDojoSteps');
    if (stepsWrap) {
      stepsWrap.innerHTML = '';
      regions.forEach((r, idx) => {
        const st = getRegionState(r, sync.stats);
        const isSelected = r.id === reg.id;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `shrink-0 rounded-xl px-3 py-2 border text-center min-w-[88px] cursor-pointer transition ${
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
        chip.className = 'shrink-0 rounded-xl px-2.5 py-2 border border-dashed border-slate-700 bg-slate-950/50 text-slate-500 text-center min-w-[78px] opacity-70';
        chip.innerHTML = `
          <div class="text-lg leading-none">${up.icon}</div>
          <div class="jp text-[10px] font-black mt-1 leading-tight">${escapeHtml(up.jp)}</div>
          <div class="text-[9px] font-bold mt-0.5">${escapeHtml(t('Bald', 'Soon'))}</div>
        `;
        stepsWrap.appendChild(chip);
      });
    }

    // 2. Ticket-Banner falls gewählte Region gesperrt ist ODER nächste Region bereit zum Freischalten!
    const ticketBanner = $('goshuinTicketBanner');
    if (ticketBanner) {
      const nextReg = regions[regIdx + 1] || null;
      if (!regState.isOpen && regIdx > 0) {
        const prevReg = regions[regIdx - 1];
        const prevState = getRegionState(prevReg, sync.stats);
        const canBuy = prevState.isComplete && sync.stats.kobanBalance >= reg.ticketCost;
        ticketBanner.classList.remove('hidden');
        ticketBanner.innerHTML = `
          <div class="flex items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="text-xs font-black text-amber-200">🚅 ${escapeHtml(t(`Shinkansen nach ${reg.de}`, `Shinkansen to ${reg.en}`))}</div>
              <div class="text-[10px] font-bold text-slate-300 mt-0.5">${
                prevState.isComplete
                  ? escapeHtml(t(`Alle ${prevReg.jp}-Stempel voll! Ticket kostet ${reg.ticketCost} 🪙`, `All ${prevReg.jp} stamps done! Ticket costs ${reg.ticketCost} 🪙`))
                  : escapeHtml(t(`Zuerst ${prevState.count}/${prevState.total} Stempel in ${prevReg.jp} sammeln`, `First collect ${prevState.count}/${prevState.total} stamps in ${prevReg.jp}`))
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
              <div class="text-[10px] font-bold text-slate-300 mt-0.5">${escapeHtml(t('Shinkansen-Ticket löst die nächste Live-Postkarte aus', 'Shinkansen ticket unlocks the next live postcard'))}</div>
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

    // 3. Die 10 Orte, Goshuin-Stempel & Omiyage-Souvenirs dieser Region
    const grid = $('goshuinStampGrid');
    if (grid) {
      grid.innerHTML = '';
      reg.stamps.forEach(st => {
        const dateStr = store.goshuinDates && store.goshuinDates[st.id];
        const unlocked = Boolean(dateStr);
        const pct = unlocked ? 100 : (typeof st.pct === 'function' ? st.pct(sync.stats) : 0);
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
              <div class="text-[10px] font-black text-cyan-400/90 tabular-nums">${regState.isOpen ? escapeHtml(st.progress(sync.stats)) : escapeHtml(t('Region noch gesperrt', 'Region locked'))}</div>
            </div>
          `;
        }
        grid.appendChild(card);
      });
    }

    // 4. Koban-Werkstatt: Lebendige Postkarten-Extras freischalten & umschalten
    const extrasGrid = $('goshuinExtrasGrid');
    if (extrasGrid) {
      extrasGrid.innerHTML = '';
      POSTCARD_EXTRAS.forEach(ex => {
        const owned = meta.ownedExtras.includes(ex.id);
        const active = meta.activeExtras.includes(ex.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `rounded-xl px-2.5 py-2 border text-left flex items-center justify-between gap-2 cursor-pointer transition ${
          active
            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
            : owned
              ? 'bg-slate-900 border-slate-700 text-slate-200'
              : 'bg-slate-950/75 border-slate-800 text-slate-300'
        }`;
        btn.innerHTML = `
          <span class="flex items-center gap-1.5 min-w-0">
            <span class="text-base leading-none">${ex.icon}</span>
            <span class="text-[11px] font-black truncate">${escapeHtml(isEn ? ex.en : ex.de)}</span>
          </span>
          <span class="text-[10px] font-black shrink-0 tabular-nums ${active ? 'text-emerald-300' : (owned ? 'text-slate-400' : 'text-amber-300')}">${
            owned ? (active ? 'AN ✓' : 'AUS') : `${ex.cost} 🪙`
          }</span>
        `;
        btn.addEventListener('click', () => togglePostcardExtra(ex.id));
        extrasGrid.appendChild(btn);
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
    if (byId('openGoshuinBtn')) byId('openGoshuinBtn').addEventListener('click', e => { e.stopPropagation(); openGoshuinModal(); });
    if (byId('dojoPanoramaWrap')) byId('dojoPanoramaWrap').addEventListener('click', () => openGoshuinModal());
    if (byId('tutorTrophiesBadge')) byId('tutorTrophiesBadge').addEventListener('click', e => { e.stopPropagation(); openGoshuinModal(); });
    if (byId('tutorXpBadge')) byId('tutorXpBadge').addEventListener('click', e => { e.stopPropagation(); openGoshuinModal(); });
    if (byId('dojoPrevRegionBtn')) byId('dojoPrevRegionBtn').addEventListener('click', e => { e.stopPropagation(); stepActiveRegion(-1); });
    if (byId('dojoNextRegionBtn')) byId('dojoNextRegionBtn').addEventListener('click', e => { e.stopPropagation(); stepActiveRegion(1); });
    if (byId('dojoOpenBookBarBtn')) byId('dojoOpenBookBarBtn').addEventListener('click', () => openGoshuinModal());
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
