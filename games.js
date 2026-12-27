    /**
     * ============================================================================
     * 13. SPIELE HUB, SETUP & EINHEITLICHER REPEAT-STAPEL
     * ============================================================================
     */
    function renderPlayHub() {
      updateRepeatBadges();
      $('bestKanjiTag').textContent = `🏆 ${store.bestKanji}`;
      $('bestMemoryTag').textContent = `🏆 ${store.bestMemory}`;
      $('bestBingoTag').textContent = store.bestBingoBlitz > 0 ? `⚡ ${store.bestBingoBlitz}` : `🏆 ${store.bestBingo}`;
      $('bestSnapTag').textContent = `🏆 ${store.bestSnap}`;
      $('bestMeteorTag').textContent = `🏆 ${store.bestMeteor}`;
      if ($('bestBambooTag')) $('bestBambooTag').textContent = `🏆 ${store.bestBamboo || 0}`;
      if ($('bestSumoTag')) $('bestSumoTag').textContent = `🏆 ${store.bestSumo || 0}`;
      if ($('bestKoiTag')) $('bestKoiTag').textContent = `🏆 ${store.bestKoi || 0}`;
      if ($('bestShinkansenTag')) $('bestShinkansenTag').textContent = `🏆 ${store.bestShinkansen || 0}`;
      if ($('bestForgeTag')) $('bestForgeTag').textContent = `🏆 ${store.bestForge || 0}`;
      if ($('bestIzakayaTag')) $('bestIzakayaTag').textContent = `🏆 ${store.bestIzakaya || 0}`;

      const mastered = Object.values(store.srs).filter(r => r.streak >= 2).length;
      $('hubMasteredCount').textContent = `${mastered} / ${getAllEntries().length}`;
    }

    function openGameSetup(gameType) {
      runtime.tutorContext = null;
      runtime.setupGame = gameType;
      showOnlyView('setupScreen');

      const meta = {
        kanji: { icon: '🍣', title: t('Sushi-Band', 'Sushi Belt'), sub: t('Schnapp dir den passenden Teller vom laufenden Band.', 'Catch the matching plate off the moving belt.') },
        memory: { icon: '🎴', title: t('Hanafuda', 'Hanafuda'), sub: t('Decke zwei passende Kartenpaare auf.', 'Flip and match pairs of cards.') },
        bingo: { icon: '🥤', title: t('Automat', 'Jihanki'), sub: t('Tippe das gesuchte Wort im Getränkeautomat an.', 'Tap the matching word in the vending machine.') },
        snap: { icon: '🍱', title: t('Bento-Tippen', 'Bento Typing'), sub: t('Tippe das Wort auf Japanisch ein, um die Bento-Box aufzuessen.', 'Type the word in Japanese to finish the bento box.') },
        bamboo: { icon: '🎍', title: t('Bambuswald', 'Bamboo Grove'), sub: t('Setze die Kana-Silben in der richtigen Reihenfolge zusammen.', 'Put the Kana syllables together in the right order.') },
        sumo: { icon: '🤼', title: t('Sumo-Kampf', 'Sumo Match'), sub: t('Wähle die richtige Antwort und schiebe den Gegner aus dem Ring.', 'Pick the right answer to push your rival out of the ring.') },
        koi: { icon: '🎏', title: t('Koi-Teich', 'Koi Pond'), sub: t('Tippe den schwimmenden Koi mit dem passenden Wort an.', 'Tap the swimming Koi with the matching word.') },
        shinkansen: { icon: '🚅', title: t('Shinkansen', 'Shinkansen'), sub: t('Passt der Bahnhof zur Fahrkarte? Tür antippen zum Aussteigen, sonst 🔴 schließen.', 'Does the station match your ticket? Tap the door to exit, or 🔴 to close.') },
        forge: { icon: '⛩️', title: t('Kanji-Schmiede', 'Kanji Forge'), sub: t('Setze die passenden Bausteine in die Kanji-Form ein.', 'Place the matching parts into the Kanji mold.') },
        izakaya: { icon: '🏮', title: t('Izakaya-Satz', 'Izakaya Sentence'), sub: t('Wähle das passende Wort für die Lücke im japanischen Satz.', 'Pick the right word to fill the gap in the Japanese sentence.') },
        meteor: { icon: '🥷', title: t('Ninja-Springen', 'Ninja Jump'), sub: t('Tippe das passende Wort, damit der Ninja zum nächsten Dach springt.', 'Type the matching word so the Ninja leaps to the next roof.') }
      }[gameType];

      $('setupGameIcon').textContent = meta.icon;
      $('setupGameTitle').textContent = meta.title;
      $('setupGameSub').textContent = meta.sub;

      $('setupKanjiExtra').classList.toggle('hidden', gameType !== 'kanji');
      $('setupMemoryExtra').classList.toggle('hidden', gameType !== 'memory');
      $('setupBingoExtra').classList.toggle('hidden', gameType !== 'bingo');
      $('setupSnapExtra').classList.toggle('hidden', gameType !== 'snap');
      $('setupMeteorExtra').classList.toggle('hidden', gameType !== 'meteor');
      if ($('setupShinkansenExtra')) $('setupShinkansenExtra').classList.toggle('hidden', gameType !== 'shinkansen');
      if ($('setupIzakayaExtra')) $('setupIzakayaExtra').classList.toggle('hidden', gameType !== 'izakaya');
      $('setupTypingModeBox').classList.toggle('hidden', !(gameType === 'meteor' || (gameType === 'snap' && runtime.cfg.snapMode !== 'reverse')));
      const izaTransOn = store.settings.izakayaShowTrans !== false;
      document.querySelectorAll('.izatrans-pill').forEach(p => {
        const on = (p.dataset.izatrans === 'on') === izaTransOn;
        p.className = `izatrans-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });

      const diffHints = { easy: t('Klar verschieden', 'Clearly distinct'), medium: t('Gemischt', 'Mixed'), hard: t('Super ähnlich!', 'Very similar!') };
      $('difficultyHintText').textContent = diffHints[store.settings.difficulty] || t('Gemischt', 'Mixed');
      document.querySelectorAll('.diff-pill').forEach(p => {
        const on = p.dataset.diff === store.settings.difficulty;
        const activeCls = p.dataset.diff === 'hard' ? 'bg-rose-500 text-white' : p.dataset.diff === 'easy' ? 'bg-emerald-400 text-slate-950' : 'bg-amber-400 text-slate-950';
        p.className = `diff-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? activeCls : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });

      const errPol = getErrorExplainPolicy();
      const errHints = {
        smart: t('Automatisch bei Bedarf', 'Auto when helpful'),
        always: t('Immer Popup-Erklärung', 'Always show popup'),
        never: t('Nur rotes Flash-Licht', 'Red flash only')
      };
      $('gameErrHintText').textContent = errHints[errPol] || errHints.smart;
      document.querySelectorAll('.gerr-pill').forEach(p => {
        const on = p.dataset.gerr === errPol;
        const activeCls = p.dataset.gerr === 'smart'
          ? 'bg-emerald-400 text-slate-950'
          : (p.dataset.gerr === 'always' ? 'bg-cyan-500 text-slate-950' : 'bg-rose-500 text-white');
        p.className = `gerr-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? activeCls : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });

      document.querySelectorAll('.jpdisp-pill').forEach(p => {
        const on = p.dataset.jpdisp === store.settings.jpDisplay;
        p.className = `jpdisp-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-indigo-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.pdisp-pill').forEach(p => {
        const on = p.dataset.pdisp === store.settings.promptDisplay;
        p.className = `pdisp-pill py-2 rounded-xl text-[11px] font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.inpmode-pill').forEach(p => {
        const on = p.dataset.inpmode === store.settings.inputMode;
        p.className = `inpmode-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.source-pill').forEach(p => {
        const on = p.dataset.source === runtime.cfg.source;
        p.className = `source-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.kspeed-pill').forEach(p => {
        const on = parseInt(p.dataset.kspeed, 10) === runtime.cfg.kanjiSpeed;
        p.className = `kspeed-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-indigo-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      const curKDir = (store.settings && store.settings.sushiDirection) || 'rtl';
      document.querySelectorAll('.kdir-pill').forEach(p => {
        const on = p.dataset.kdir === curKDir;
        p.className = `kdir-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.mpairs-pill').forEach(p => {
        const on = parseInt(p.dataset.mpairs, 10) === runtime.cfg.memoryPairs;
        p.className = `mpairs-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-emerald-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.brule-pill').forEach(p => {
        const on = p.dataset.brule === runtime.cfg.bingoRule;
        p.className = `brule-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-rose-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.bmode-pill').forEach(p => {
        const on = p.dataset.bmode === runtime.cfg.bingoMode;
        p.className = `bmode-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.bsize-pill').forEach(p => {
        const on = parseInt(p.dataset.bsize, 10) === runtime.cfg.bingoSize;
        p.className = `bsize-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.smode-pill').forEach(p => {
        const on = p.dataset.smode === runtime.cfg.snapMode;
        p.className = `smode-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.stimer-pill').forEach(p => {
        const on = (p.dataset.stimer === 'on') === Boolean(runtime.cfg.snapTimerEnabled);
        p.className = `stimer-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.mspeed-pill').forEach(p => {
        const on = parseFloat(p.dataset.mspeed) === runtime.cfg.meteorSpeed;
        p.className = `mspeed-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-rose-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.mprog-pill').forEach(p => {
        const on = p.dataset.mprogression === runtime.cfg.meteorProgression;
        p.className = `mprog-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-rose-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.mlen-pill').forEach(p => {
        const on = p.dataset.mlen === (runtime.cfg.meteorLength || 'all');
        p.className = `mlen-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.shintimer-pill').forEach(p => {
        const on = (p.dataset.shintimer === 'on') === Boolean(runtime.cfg.shinTimerEnabled);
        p.className = `shintimer-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      const shinSide = store.settings.shinBtnSide === 'right' ? 'right' : 'left';
      document.querySelectorAll('.shinside-pill').forEach(p => {
        const on = p.dataset.shinside === shinSide;
        p.className = `shinside-pill py-2 px-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-rose-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });

      syncSelectedListsWithActive();
      const activeLists = getActiveListNames();
      const selectedLists = runtime.gameSelectedLists;
      const isDueOnly = runtime.cfg.source === 'due_only';
      const dueAllCount = getDueEntries().length;
      const selectedEntries = getEntriesForLists(selectedLists);
      $('setupActiveCount').textContent = isDueOnly ? dueAllCount : selectedEntries.length;

      const selAllBtn = $('setupSelectAllActiveBtn');
      const allSel = activeLists.length > 0 && selectedLists.length === activeLists.length;
      selAllBtn.classList.toggle('hidden', isDueOnly || activeLists.length <= 1);
      selAllBtn.textContent = allSel ? '✓ Alle' : 'Alle';

      const chips = $('setupActiveListsChips');
      chips.innerHTML = '';
      if (isDueOnly) {
        chips.innerHTML = `<div class="text-[11px] text-amber-300 font-bold">🔁 Repeat-Stapel (SRS): nutzt alle ${dueAllCount} fälligen Einträge aus allen Listen – unabhängig von der Listenauswahl.</div>`;
      } else if (activeLists.length === 0) {
        chips.innerHTML = `<div class="text-[11px] text-amber-300 font-bold">Keine Liste aktiv — bitte unter 📚 Listen mindestens eine aktivieren.</div>`;
      } else {
        activeLists.forEach(l => {
          const on = selectedLists.includes(l);
          const cnt = getEntriesForList(l).length;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
            on ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
          }`;
          btn.textContent = `${on ? '☑' : '☐'} ${l} (${cnt})`;
          btn.addEventListener('click', () => {
            if (runtime.gameSelectedLists.includes(l)) {
              if (runtime.gameSelectedLists.length <= 1) {
                triggerFeedback(false, 'Mindestens 1 Liste wählen');
                return;
              }
              runtime.gameSelectedLists = runtime.gameSelectedLists.filter(x => x !== l);
            } else {
              runtime.gameSelectedLists.push(l);
            }
            openGameSetup(runtime.setupGame);
          });
          chips.appendChild(btn);
        });
      }
    }

    function launchConfiguredGame() {
      sfx.unlock(true);
      const pool = buildSessionPool();
      if (pool.length === 0) {
        triggerFeedback(false, runtime.cfg.source === 'due_only'
          ? 'Keine fälligen Einträge im Repeat-Stapel'
          : 'Bitte zuerst unter 📚 Listen eine Liste aktivieren');
        return;
      }
      const g = runtime.setupGame;
      if (g === 'kanji') launchKanjiCatch();
      else if (g === 'memory') launchMemory();
      else if (g === 'bingo') launchBingo();
      else if (g === 'snap') launchSnap();
      else if (g === 'meteor') launchMeteor();
      else if (g === 'bamboo') launchBamboo();
      else if (g === 'sumo') launchSumo();
      else if (g === 'koi') launchKoi();
      else if (g === 'shinkansen') launchShinkansen();
      else if (g === 'forge') launchKanjiForge();
      else if (g === 'izakaya') launchIzakaya();
    }

    function renderRepeatTab() {
      updateRepeatBadges();
      const due = getDueEntries();
      $('repeatDueTotal').textContent = due.length;
      const srs = store.srsStats || { bestRating: 0, clearedTotal: 0 };
      $('repeatStatsSub').textContent = srs.bestRating > 0
        ? `🏆 ${srs.bestRating} ★ • ${srs.clearedTotal || 0} ✓`
        : '';

      const startBtn = $('onsenAutoStartBtn');
      const startLbl = $('onsenAutoStartLabel');
      const planBox = $('onsenPlanPreview');
      if (startLbl) startLbl.textContent = t('Onsen-Training starten ▶', 'Start Onsen Training ▶');
      if (startBtn) {
        startBtn.disabled = due.length === 0;
        startBtn.classList.toggle('opacity-45', due.length === 0);
      }

      const box = $('repeatListContainer');
      box.innerHTML = '';
      if (due.length === 0) {
        if (planBox) planBox.innerHTML = '';
        box.innerHTML = `<div class="bg-slate-900/85 border border-slate-800 rounded-2xl p-8 text-center space-y-1"><div class="text-3xl">✨</div><div class="text-sm font-black text-emerald-300">${t('Keine Einträge fällig', 'No entries due')}</div></div>`;
        return;
      }

      // Zeige kompakte Auto-Mix-Vorschau nach Lernstand (Kana / Kanji / Tempo)
      if (planBox) {
        const counts = { kana: 0, kanji: 0, speed: 0 };
        due.forEach(e => { counts[classifyOnsenBucket(e)]++; });
        const pills = [];
        ['kana', 'kanji', 'speed'].forEach(b => {
          if (!counts[b]) return;
          const m = getOnsenBucketMeta(b);
          pills.push(`<span class="px-2 py-0.5 rounded-full border ${m.cls} text-[10px] font-black">${counts[b]}× ${m.icon} ${store.settings.lang === 'en' ? m.en : m.de}</span>`);
        });
        planBox.innerHTML = `<span class="text-[10px] text-slate-400 font-bold">${t('Auto-Mix:', 'Auto-mix:')}</span>${pills.join('')}`;
      }

      due.forEach(e => {
        const rec = getEntrySrs(e) || { streak: 0, avgMs: 0, intervalMin: 0 };
        const sec = rec.avgMs ? `${(rec.avgMs / 1000).toFixed(1)}s` : '—';
        const bucket = classifyOnsenBucket(e);
        const bMeta = getOnsenBucketMeta(bucket);
        const row = document.createElement('div');
        row.className = 'bg-slate-900/90 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-2';
        row.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-2xl">${escapeHtml(e.scene || '🇯🇵')}</span>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="jp font-black text-sm text-white">${escapeHtml(bucket === 'kana' ? e.kana : (e.kanji || e.kana))}</span>
                ${bucket !== 'kana' && e.kanji && e.kanji !== e.kana ? `<span class="jp text-xs text-cyan-300 font-bold">(${escapeHtml(e.kana)})</span>` : ''}
                <span class="px-1.5 py-0.5 rounded-full border ${bMeta.cls} text-[9px] font-black">${bMeta.icon} ${store.settings.lang === 'en' ? bMeta.en : bMeta.de}</span>
              </div>
              <div class="text-xs text-slate-300 truncate">${escapeHtml(e.de)} • ${escapeHtml(e.en)}</div>
              <div class="text-[10px] text-amber-300/90 font-bold mt-0.5">${escapeHtml(e.list)} • Serie ${rec.streak}x • Ø ${sec} • ${formatIntervalDe(rec.intervalMin)}</div>
            </div>
          </div>
          <button type="button" class="w-8 h-8 rounded-lg bg-slate-800 text-xs shrink-0 cursor-pointer">🔊</button>
        `;
        row.querySelector('button').addEventListener('click', () => { sfx.unlock(); sfx.speak(e.kana, true, 'ja-JP'); });
        box.appendChild(row);
      });
    }

    /**
     * ============================================================================
     * 14. SPIEL 1: KANJI CATCH (EINHEITLICH – NUTZT EXAKT DEN LISTEN-POOL!)
     * ============================================================================
     */
    function getSushiDirection() {
      return (store.settings && store.settings.sushiDirection === 'ltr') ? 'ltr' : 'rtl';
    }

    function getSushiOrderMode() {
      const m = store.settings && store.settings.sushiOrderMode;
      return (m === 'read' || m === 'audio' || m === 'both') ? m : 'both';
    }

    function getKanjiBeltMetrics() {
      const arena = $('kanjiArena');
      const w = (arena && arena.clientWidth) || 360;
      const h = (arena && arena.clientHeight) || 340;
      // 3 übersichtliche Reihen im Hochformat (im sehr flachen Querformat automatisch 2)
      const lanes = h >= 260 ? 3 : 2;
      const padY = Math.max(12, Math.floor(h * 0.045));
      const laneH = (h - padY * 2) / lanes;
      const tileH = Math.min(82, Math.max(52, Math.floor(laneH - 12)));
      const tileW = Math.min(148, Math.max(106, Math.floor(Math.min(w * 0.36, tileH * 1.9))));
      const solved = runtime.solved || 0;
      const goal = runtime.sessionGoalTotal || 8;
      const rushThreshold = Math.max(3, Math.floor(goal / 2));
      const isRushHour = solved >= rushThreshold;
      const slotSpacing = Math.round((tileW + Math.max(62, Math.floor(w * 0.20))) * (isRushHour ? 0.84 : 1.0));
      const speedTable = [30, 46, 66, 90];
      const rawSpeed = speedTable[activeKanjiSpeed()] || 46;
      // Sanfter Einstieg bei den ersten 2 Tellern, ab der 2. Rundenhälfte echte Rush-Hour (bis 2,05× + Gegenverkehr + Express-Bahn!)
      const warmup = solved === 0 ? 0.86 : (solved === 1 ? 0.94 : 1.0);
      const progressBoost = isRushHour
        ? Math.min(2.05, 1.38 + (solved - rushThreshold) * 0.14)
        : (solved <= 2 ? 1.0 : 1 + (solved - 2) * 0.08);
      const baseSpeed = rawSpeed * warmup * progressBoost;
      return { w, h, lanes, padY, laneH, tileH, tileW, slotSpacing, baseSpeed, isRushHour };
    }

    function getSushiLaneProfile(laneIdx, m, baseDir) {
      if (!m || !m.isRushHour) {
        return { dir: baseDir, speedMult: 1.0 };
      }
      // Rush-Hour in der 2. Rundenhälfte: mittlere Bahn fährt gegenläufig, Express-Spur deutlich schneller!
      if (laneIdx === 1) return { dir: baseDir === 'rtl' ? 'ltr' : 'rtl', speedMult: 1.18 };
      if (laneIdx === 2) return { dir: baseDir, speedMult: 1.36 };
      return { dir: baseDir, speedMult: 1.04 };
    }

    function renderSushiPlateStack() {
      const stack = $('kcPlateStack');
      const cnt = $('kcPlateCount');
      const eaten = runtime.solved || 0;
      if (cnt) cnt.textContent = `${eaten} 🍽️`;
      if (!stack) return;
      const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#22c55e'];
      const visible = Math.min(6, eaten);
      stack.innerHTML = '';
      for (let i = 0; i < visible; i++) {
        const bar = document.createElement('div');
        bar.style.cssText = `width:28px;height:4px;border-radius:999px;background:${colors[i % 4]};border:1px solid rgba(255,255,255,0.35);`;
        stack.appendChild(bar);
      }
      if (visible === 0) {
        stack.innerHTML = '<div style="width:28px;height:4px;border-radius:999px;background:rgba(148,163,184,0.25);"></div>';
      }
    }

    function updateSushiOrderModeUi() {
      const mode = getSushiOrderMode();
      const btn = $('kcOrderModeBtn');
      if (btn) {
        btn.textContent = mode === 'both' ? '🔊+📖' : (mode === 'read' ? '📖' : '👂');
      }
    }

    function syncKanjiOrientationAndBelt() {
      const dir = getSushiDirection();
      const arena = $('kanjiArena');
      if (arena) arena.classList.toggle('dir-rtl', dir === 'rtl');
      const exitGlow = $('kcExitGlow');
      if (exitGlow) {
        exitGlow.classList.toggle('left-0', dir === 'rtl');
        exitGlow.classList.toggle('right-0', dir === 'ltr');
        exitGlow.classList.toggle('sushi-exit-fade-left', dir === 'rtl');
        exitGlow.classList.toggle('sushi-exit-fade-right', dir === 'ltr');
      }
      if ($('kcFlipDirBtn')) $('kcFlipDirBtn').textContent = dir === 'rtl' ? 'R ← L' : 'L → R';
      updateSushiOrderModeUi();

      if (arena && runtime.kcTiles && runtime.kcTiles.length > 0) {
        const m = getKanjiBeltMetrics();
        runtime.kcTiles.forEach(t => {
          t.dir = dir;
          t.speed = m.baseSpeed;
          t.laneIdx = t.laneIdx % m.lanes;
          t.w = m.tileW;
          t.h = m.tileH;
          t.y = m.padY + t.laneIdx * m.laneH + Math.max(0, (m.laneH - m.tileH) / 2);
          t.el.style.width = `${m.tileW}px`;
          t.el.style.height = `${m.tileH}px`;
          t.el.style.transform = `translate(${t.x}px, ${t.y}px)`;
        });
      }
    }

    function launchKanjiCatch(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'kanji';
      runtime.setupGame = 'kanji';
      runtime.sessionPool = buildSessionPool(forcedList);
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.kcPlateSeq = 0;
      runtime.kcOrderSeq = 0;
      runtime.kcRushAnnounced = false;
      runtime.kcNeedTargetSpawn = false;
      runtime.kcNextOrderTimer = null;
      runtime.kcCalloutTimer = null;
      runtime.kcGraceUntil = 0;
      runtime.kcFullPause = false;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? ((runtime.tutorContext.overrides && runtime.tutorContext.overrides.goalCount) || Math.min(8, runtime.sessionPool.length))
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      sfx.prefetchEntries(runtime.sessionPool, true);
      runtime.recentIds = [];
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.kcTiles = []; runtime.kcLastTs = 0;
      runtime.kcPendingNext = false;

      $('kanjiArena').querySelectorAll('.kc-tile').forEach(el => el.remove());
      showOnlyView('gameKanji');
      sfx.sushiWelcome();
      syncKanjiOrientationAndBelt();
      renderSushiPlateStack();
      updateHud();

      runtime.kcOn = true;
      pickNextKanjiTarget(true);
      seedContinuousSushiBelt();
      runtime.kcRaf = requestAnimationFrame(stepKanjiLoop);
    }

    function showKanjiOrderCallout(labelText, isFirst = false) {
      const box = $('kcOrderCallout');
      const main = $('kcCalloutMain');
      if (!box || !main) return;
      setFittedBoardText(main, labelText || '', false);
      box.classList.remove('hidden', 'anim-pop');
      void box.offsetWidth;
      box.classList.add('anim-pop');
      const holdMs = isFirst ? 1050 : 850;
      runtime.kcFullPause = isFirst;
      runtime.kcGraceUntil = performance.now() + holdMs;
      if (runtime.kcCalloutTimer) clearTimeout(runtime.kcCalloutTimer);
      runtime.kcCalloutTimer = setTimeout(() => {
        if ($('kcOrderCallout')) $('kcOrderCallout').classList.add('hidden');
      }, holdMs);
    }

    function renderKanjiOrderCard(speakNow = true, isFirst = false) {
      const tEntry = runtime.kcTarget;
      if (!tEntry) return;
      const diff = activeDifficulty();
      const diffBadge = diff === 'hard' ? t('🔴 Schwer', '🔴 Hard') : diff === 'easy' ? t('🟢 Leicht', '🟢 Easy') : t('🟡 Mittel', '🟡 Medium');
      if ($('kcCatBadge')) $('kcCatBadge').textContent = `${tEntry.list} • ${diffBadge}`;

      const ov = (runtime.tutorContext && runtime.tutorContext.overrides) || {};
      const pDisp = activePromptDisplay();
      const jpDisp = activeJpDisplay();
      const orderMode = getSushiOrderMode();
      const meaningText = getMeaningForPrompt(tEntry, pDisp);

      runtime.kcWaveTileMode = (ov.kanjiCatchKanaPrompt && hasDistinctKanji(tEntry))
        ? 'kanji'
        : (jpDisp === 'kana' ? 'kana' : 'kanji');

      const headerEl = $('kcOrderHeader');
      if (headerEl) {
        headerEl.textContent = runtime.kcWaveTileMode === 'kana'
          ? t('🍣 Deine Bestellung • Kana greifen', '🍣 Your Order • Grab Kana')
          : t('🍣 Deine Bestellung • ご注文', '🍣 Your Order • ご注文');
      }

      const isJpOrder = Boolean((ov.kanjiCatchKanaPrompt && hasDistinctKanji(tEntry)) || orderMode === 'audio');
      const audioBtn = $('kcAudioBtn');
      if (audioBtn) {
        audioBtn.onclick = () => {
          sfx.unlock();
          if (isJpOrder) sfx.speak(tEntry.kana, true, 'ja-JP');
          else sfx.speakPrompt(tEntry, true);
        };
      }

      let calloutText = '';
      if (ov.kanjiCatchKanaPrompt && hasDistinctKanji(tEntry)) {
        $('kcExtraHint').textContent = tEntry.scene || '';
        setFittedBoardText($('kcMainPrompt'), tEntry.kana, true);
        $('kcSubPrompt').textContent = `${meaningText} • ${t('Passendes Kanji greifen', 'Grab the matching Kanji')}`;
        calloutText = `${tEntry.kana} (${meaningText})`;
      } else if (orderMode === 'audio') {
        $('kcExtraHint').textContent = '👂';
        setFittedBoardText($('kcMainPrompt'), t('Hören & Zugreifen!', 'Listen & Grab!'), false);
        $('kcSubPrompt').textContent = t('Tippe 🔊 zum Wiederholen', 'Tap 🔊 to replay');
        calloutText = t('👂 Hören & Zugreifen!', '👂 Listen & Grab!');
      } else {
        const showEmoji = pDisp !== 'de' && pDisp !== 'en' && Boolean(tEntry.scene);
        $('kcExtraHint').textContent = showEmoji ? tEntry.scene : '';
        const disp = pDisp === 'visual' ? (tEntry.scene || '🇯🇵') : meaningText;
        setFittedBoardText($('kcMainPrompt'), disp, false);
        $('kcSubPrompt').textContent = runtime.kcWaveTileMode === 'kana'
          ? t('Passenden Kana-Teller schnappen', 'Grab the matching Kana plate')
          : t('Passenden japanischen Teller schnappen', 'Grab the matching Japanese plate');
        calloutText = `${showEmoji ? tEntry.scene + ' ' : ''}${disp}`.trim();
      }

      const card = $('kcPromptCard');
      if (card) {
        card.classList.remove('anim-pop');
        void card.offsetWidth;
        card.classList.add('anim-pop');
      }
      showKanjiOrderCallout(calloutText, isFirst);

      if (speakNow && orderMode !== 'read') {
        if (isJpOrder) sfx.speak(tEntry.kana, false, 'ja-JP');
        else if (pDisp !== 'visual') sfx.speakPrompt(tEntry);
      }
    }

    function createSushiPlateTile(item, laneIdx, xPos, m, dir, assignedOrderSeq = 0) {
      const tileMode = runtime.kcWaveTileMode || (activeJpDisplay() === 'kana' ? 'kana' : 'kanji');
      const text = tileMode === 'kana' ? item.kana : (item.kanji || item.kana);
      const len = [...text].length;
      const textSize = len <= 1
        ? 'text-3xl sm:text-4xl'
        : len === 2
          ? 'text-2xl sm:text-3xl'
          : len === 3
            ? 'text-lg sm:text-xl'
            : len <= 5
              ? 'text-sm sm:text-base'
              : 'text-xs sm:text-sm';

      const y = m.padY + laneIdx * m.laneH + Math.max(0, (m.laneH - m.tileH) / 2);
      const styleIdx = (runtime.kcPlateSeq++) % 4;

      const el = document.createElement('button');
      el.type = 'button';
      el.style.width = `${m.tileW}px`;
      el.style.height = `${m.tileH}px`;
      el.className = `kc-tile sushi-plate sushi-plate-rim-${styleIdx} sushi-kind-${styleIdx} absolute top-0 left-0 active:scale-95 cursor-pointer z-20`;
      el.innerHTML = `<div class="sushi-rice"><span class="jp font-black ${textSize} text-center leading-tight">${escapeHtml(text)}</span></div>`;
      el.style.transform = `translate(${xPos}px, ${y}px)`;

      const tileObj = {
        item,
        el,
        laneIdx,
        x: xPos,
        y,
        w: m.tileW,
        h: m.tileH,
        speed: m.baseSpeed,
        dir,
        forOrderSeq: assignedOrderSeq,
        isTarget: Boolean(runtime.kcTarget && item.id === runtime.kcTarget.id)
      };
      el.addEventListener('pointerdown', e => { e.preventDefault(); handleKanjiTap(tileObj); });
      $('kanjiArena').appendChild(el);
      runtime.kcTiles.push(tileObj);
      return tileObj;
    }

    function pickBeltDistractor(excludeIds = new Set()) {
      const target = runtime.kcTarget;
      const pool = getDistractorPool();
      const candidates = pickDistractors(target, pool, Math.max(6, pool.length), activeDifficulty())
        .filter(e => (!target || e.id !== target.id) && !excludeIds.has(e.id));
      if (candidates.length > 0) return candidates[Math.floor(Math.random() * Math.min(4, candidates.length))];
      const fallback = pool.filter(e => !target || e.id !== target.id);
      if (fallback.length > 0) return fallback[Math.floor(Math.random() * fallback.length)];
      return target;
    }

    function seedContinuousSushiBelt() {
      if (!runtime.kcOn || !runtime.kcTarget) return;
      $('kanjiArena').querySelectorAll('.kc-tile').forEach(el => el.remove());
      runtime.kcTiles = [];

      const m = getKanjiBeltMetrics();
      const dir = getSushiDirection();
      const target = runtime.kcTarget;
      const slotsPerLane = Math.max(2, Math.ceil((m.w + m.tileW) / m.slotSpacing));
      const targetLane = Math.floor(Math.random() * m.lanes);
      const usedIds = new Set([target.id]);

      for (let lane = 0; lane < m.lanes; lane++) {
        const lanePos = (lane - targetLane + m.lanes) % m.lanes;
        const laneOffset = Math.floor(lanePos * (m.slotSpacing / m.lanes));
        for (let s = 0; s < slotsPerLane; s++) {
          const distFromEntry = laneOffset + s * m.slotSpacing + 12;
          const x = dir === 'rtl' ? (m.w - distFromEntry) : (distFromEntry - m.tileW);
          const isTargetSlot = (lane === targetLane && s === 0);
          let entry = target;
          if (!isTargetSlot) {
            entry = pickBeltDistractor(usedIds);
            if (entry) usedIds.add(entry.id);
          }
          if (entry) createSushiPlateTile(entry, lane, x, m, dir, isTargetSlot ? runtime.kcOrderSeq : 0);
        }
      }
      runtime.kcNeedTargetSpawn = false;
    }

    function pickNextKanjiTarget(isInitial = false) {
      if (runtime.sessionPool.length === 0) { endSession(true); return; }
      runtime.kcOrderSeq = (runtime.kcOrderSeq || 0) + 1;
      runtime.kcTarget = nextEntryFromPool();
      runtime.promptShownAt = Date.now();
      sfx.sushiOrderPing();
      renderKanjiOrderCard(true, isInitial);

      // FAIRNESS: Nur ein Teller, der gerade erst frisch am Band-Eingang ist (<= 22% zurückgelegt), zählt für diese Bestellung!
      // Bereits halb vorbeigefahrene alte Ablenker-Teller werden NIE als unfairer Timeout gewertet!
      const m = getKanjiBeltMetrics();
      const baseDir = getSushiDirection();
      if (m.isRushHour && !runtime.kcRushAnnounced) {
        runtime.kcRushAnnounced = true;
        triggerFeedback(true, t('🔥 RUSH-HOUR! Gegenverkehr & Express-Band!', '🔥 RUSH HOUR! Reverse lane & express speed!'));
      }
      let foundFreshFairTarget = false;
      runtime.kcTiles.forEach(t => {
        const isMatch = Boolean(runtime.kcTarget && t.item.id === runtime.kcTarget.id);
        t.isTarget = isMatch;
        t.forOrderSeq = 0;
        if (isMatch && !foundFreshFairTarget) {
          const lp = getSushiLaneProfile(t.laneIdx, m, baseDir);
          const progress = lp.dir === 'rtl' ? (m.w - t.x) / (m.w + t.w) : (t.x + t.w) / (m.w + t.w);
          if (progress <= 0.22) {
            t.forOrderSeq = runtime.kcOrderSeq;
            foundFreshFairTarget = true;
          }
        }
      });
      runtime.kcNeedTargetSpawn = !isInitial && !foundFreshFairTarget;
    }

    function spawnKanjiWave() {
      seedContinuousSushiBelt();
    }

    function handleKanjiTap(tileObj) {
      if (!runtime.kcOn || runtime.correctionOpen || !runtime.kcTarget || runtime.kcPendingNext) return;
      if (tileObj.item.id === runtime.kcTarget.id) {
        runtime.kcPendingNext = true;
        const caughtItem = tileObj.item;
        handleEntrySuccess(caughtItem, 20, 2200, `🥢 ${caughtItem.kanji || caughtItem.kana} ✓`);
        renderSushiPlateStack();

        const grabBadge = document.createElement('div');
        grabBadge.className = 'float-badge text-2xl';
        grabBadge.textContent = '🥢';
        grabBadge.style.left = `${Math.max(12, tileObj.x + tileObj.w * 0.4)}px`;
        grabBadge.style.top = `${Math.max(10, tileObj.y)}px`;
        $('kanjiArena').appendChild(grabBadge);
        setTimeout(() => grabBadge.remove(), 480);

        runtime.kcTiles = runtime.kcTiles.filter(t => t !== tileObj);
        tileObj.el.classList.add('border-emerald-400', 'sushi-plate-grab');
        setTimeout(() => tileObj.el.remove(), 240);

        const goalCount = (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.goalCount) || Math.min(8, runtime.sessionPool.length);
        const orderMode = getSushiOrderMode();
        const isFinished = Boolean(runtime.tutorContext && runtime.solved >= goalCount);

        const proceedNext = () => {
          runtime.kcPendingNext = false;
          if (!runtime.kcOn || runtime.activeGame !== 'kanji' || runtime.correctionOpen) return;
          if (isFinished) { endSession(true); return; }
          pickNextKanjiTarget(false);
        };

        if (runtime.kcNextOrderTimer) { clearTimeout(runtime.kcNextOrderTimer); runtime.kcNextOrderTimer = null; }
        // Allgemeine Regel: laufendes Wort nicht abbrechen, sondern erst sauber zu Ende sprechen lassen!
        if (orderMode !== 'read') {
          sfx.speakThen(caughtItem.kana, proceedNext, { minDelayMs: 280, afterEndMs: 180 });
        } else {
          sfx.waitForSpeechThen(proceedNext, { minDelayMs: 240, afterEndMs: 160 });
        }
      } else {
        tileObj.el.classList.add('border-rose-500', 'bg-rose-500/30', 'anim-shake');
        failCurrentKanji(runtime.kcTarget, tileObj.item);
      }
    }

    function failCurrentKanji(targetItem, wrongTappedItem = null) {
      if (runtime.kcNextOrderTimer) { clearTimeout(runtime.kcNextOrderTimer); runtime.kcNextOrderTimer = null; }
      const userChoiceText = wrongTappedItem
        ? `${wrongTappedItem.kanji || wrongTappedItem.kana} (${wrongTappedItem.kana}) – „${wrongTappedItem.de}“`
        : t('Bestellung vorbeigefahren (zu spät)', 'Order passed by (too late)');
      const correctMain = `${targetItem.kanji || targetItem.kana}${targetItem.kanji && targetItem.kanji !== targetItem.kana ? ` (${targetItem.kana})` : ''}`;
      const correctSub = `${targetItem.de} • ${targetItem.en} • ${targetItem.romaji}`;
      const reason = wrongTappedItem
        ? `Verwechslung: ${wrongTappedItem.kanji || wrongTappedItem.kana} bedeutet „${wrongTappedItem.de}“, bestellt war „${targetItem.de}“ (${targetItem.kanji || targetItem.kana}). ${targetItem.bridge || ''}`
        : (targetItem.bridge || `${targetItem.kana} = ${targetItem.de}`);

      const explain = shouldExplainErrors('kanji', targetItem, { isTimeout: !wrongTappedItem });
      handleEntryFailure(targetItem, {
        icon: targetItem.scene || '🍣',
        userChoice: userChoiceText,
        correctMain,
        correctSub,
        reason,
        speak: targetItem.kana
      }, explain ? `Bestellt: ${targetItem.kanji || targetItem.kana}` : '');

      if (!explain) {
        runtime.kcPendingNext = true;
        sfx.waitForSpeechThen(() => {
          runtime.kcPendingNext = false;
          if (runtime.activeGame !== 'kanji') return;
          if (runtime.lives <= 0) endSession(false);
          else { runtime.kcLastTs = 0; pickNextKanjiTarget(false); }
        }, { minDelayMs: 320, afterEndMs: 160 });
        return;
      }

      showCorrectionModal({
        title: wrongTappedItem ? t('❌ Falscher Sushi-Teller', '❌ Wrong Sushi Plate') : t('⏱️ Bestellung vorbeigefahren', '⏱️ Order Passed By'),
        userChoice: userChoiceText,
        correctMain,
        correctSub,
        reason,
        speak: targetItem.kana,
        targetEntry: targetItem,
        wrongEntry: wrongTappedItem || null,
        onContinue: () => {
          if (runtime.lives <= 0) endSession(false);
          else if (runtime.activeGame === 'kanji') {
            runtime.kcLastTs = 0;
            pickNextKanjiTarget(true);
            seedContinuousSushiBelt();
          }
        }
      });
    }

    function stepKanjiLoop(ts) {
      if (!runtime.kcOn) return;
      if (runtime.correctionOpen) { runtime.kcLastTs = ts; runtime.kcRaf = requestAnimationFrame(stepKanjiLoop); return; }
      if (!runtime.kcLastTs) runtime.kcLastTs = ts;
      const dt = Math.min((ts - runtime.kcLastTs) / 1000, 0.05);
      runtime.kcLastTs = ts;

      const m = getKanjiBeltMetrics();
      const baseDir = getSushiDirection();
      // Kurze Lese-/Hör-Ansage (oder Warten bis altes Wort zu Ende gesprochen wurde): Band sanft abbremsen!
      const inGrace = (runtime.kcGraceUntil && ts < runtime.kcGraceUntil) || runtime.kcPendingNext;
      const moveFactor = inGrace ? (runtime.kcFullPause ? 0 : 0.25) : 1;
      const moveDt = dt * moveFactor;
      let missedTarget = null;

      for (let i = runtime.kcTiles.length - 1; i >= 0; i--) {
        const tile = runtime.kcTiles[i];
        const lp = getSushiLaneProfile(tile.laneIdx, m, baseDir);
        tile.dir = lp.dir;
        tile.speed = m.baseSpeed * lp.speedMult;
        if (lp.dir === 'rtl') {
          tile.x -= tile.speed * moveDt;
          tile.el.style.transform = `translate(${tile.x}px, ${tile.y}px)`;
          if (tile.x + tile.w < 10) {
            const wasAssignedTarget = Boolean(runtime.kcTarget && tile.forOrderSeq === runtime.kcOrderSeq && tile.item.id === runtime.kcTarget.id);
            tile.el.remove();
            runtime.kcTiles.splice(i, 1);
            if (wasAssignedTarget && !runtime.kcTiles.some(other => other.forOrderSeq === runtime.kcOrderSeq)) {
              missedTarget = tile.item;
            }
          }
        } else {
          tile.x += tile.speed * moveDt;
          tile.el.style.transform = `translate(${tile.x}px, ${tile.y}px)`;
          if (tile.x > m.w - 10) {
            const wasAssignedTarget = Boolean(runtime.kcTarget && tile.forOrderSeq === runtime.kcOrderSeq && tile.item.id === runtime.kcTarget.id);
            tile.el.remove();
            runtime.kcTiles.splice(i, 1);
            if (wasAssignedTarget && !runtime.kcTiles.some(other => other.forOrderSeq === runtime.kcOrderSeq)) {
              missedTarget = tile.item;
            }
          }
        }
      }

      if (missedTarget && !runtime.kcPendingNext) {
        failCurrentKanji(missedTarget, null);
        runtime.kcRaf = requestAnimationFrame(stepKanjiLoop);
        return;
      }

      const activeIds = new Set(runtime.kcTiles.map(t => t.item.id));
      const hasAssignedTarget = Boolean(runtime.kcTarget && runtime.kcTiles.some(t => t.forOrderSeq === runtime.kcOrderSeq));
      const needTarget = Boolean(runtime.kcTarget && (runtime.kcNeedTargetSpawn || !hasAssignedTarget));

      for (let lane = 0; lane < m.lanes; lane++) {
        const lp = getSushiLaneProfile(lane, m, baseDir);
        const laneTiles = runtime.kcTiles.filter(t => t.laneIdx === lane);
        let canSpawn = false;
        let spawnX = lp.dir === 'rtl' ? (m.w + 8) : (-m.tileW - 8);

        if (laneTiles.length === 0) {
          canSpawn = true;
        } else if (lp.dir === 'rtl') {
          const rightmost = Math.max(...laneTiles.map(t => t.x));
          if (rightmost <= m.w - m.slotSpacing + 8) {
            canSpawn = true;
            spawnX = Math.max(m.w + 4, rightmost + m.slotSpacing);
          }
        } else {
          const leftmost = Math.min(...laneTiles.map(t => t.x));
          if (leftmost >= m.slotSpacing - m.tileW - 8) {
            canSpawn = true;
            spawnX = Math.min(-m.tileW - 4, leftmost - m.slotSpacing);
          }
        }

        if (canSpawn) {
          let nextEntry = null;
          let assignedSeq = 0;
          if (needTarget && !runtime.kcTiles.some(t => t.forOrderSeq === runtime.kcOrderSeq)) {
            nextEntry = runtime.kcTarget;
            assignedSeq = runtime.kcOrderSeq;
            runtime.kcNeedTargetSpawn = false;
          } else {
            nextEntry = pickBeltDistractor(activeIds);
          }
          if (nextEntry) {
            activeIds.add(nextEntry.id);
            createSushiPlateTile(nextEntry, lane, spawnX, m, lp.dir, assignedSeq);
          }
        }
      }

      runtime.kcRaf = requestAnimationFrame(stepKanjiLoop);
    }

    /**
     * ============================================================================
     * 15. SPIEL 2: MEMORY (BIS 6×6, KEIN BERICHT DANACH, STRIKTER POOL)
     * ============================================================================
     */
    function launchMemory(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'memory';
      runtime.setupGame = 'memory';
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];

      const pool = buildSessionPool(forcedList);
      const count = Math.min(activeMemoryPairs(), pool.length);
      const chosen = pickClusteredSet(pool, count, activeDifficulty());
      runtime.sessionGoalTotal = 0;
      if (!isTutorQuietAudio()) sfx.prefetchEntries(chosen, false);
      const memVar = (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.memoryVariant) || 'standard';

      runtime.memTotalPairs = chosen.length;
      runtime.memMatched = 0;
      runtime.memMoves = 0;
      runtime.memFlipped = [];
      runtime.memLock = false;
      runtime.memPairBothSeenTurn = {};
      runtime.memFlaggedOnsenIds = new Set();
      runtime.promptShownAt = Date.now();

      $('memModeBadge').classList.add('hidden');

      const cards = [];
      chosen.forEach(e => {
        if (memVar === 'kana_kanji') {
          cards.push({ id: `${e.id}_kn`, key: e.id, type: 'kana_only', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
          cards.push({ id: `${e.id}_kj`, key: e.id, type: 'kanji_only', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
        } else if (memVar === 'audio_meaning') {
          cards.push({ id: `${e.id}_aud`, key: e.id, type: 'audio', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
          cards.push({ id: `${e.id}_de`, key: e.id, type: 'de', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
        } else if (memVar === 'audio_kana') {
          cards.push({ id: `${e.id}_aud`, key: e.id, type: 'audio', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
          cards.push({ id: `${e.id}_jp`, key: e.id, type: 'jp', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
        } else {
          cards.push({ id: `${e.id}_jp`, key: e.id, type: 'jp', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
          cards.push({ id: `${e.id}_de`, key: e.id, type: 'de', entry: e, matched: false, flipped: false, wrong: false, seenCount: 0 });
        }
      });
      runtime.memCards = cards.sort(() => Math.random() - 0.5);

      $('memoryDoneBar').classList.add('hidden');
      showOnlyView('gameMemory');
      updateHud();
      renderMemoryGrid();
    }

    function renderMemoryGrid() {
      $('memPairsLabel').textContent = `${runtime.memMatched} / ${runtime.memTotalPairs}`;
      $('memMovesLabel').textContent = runtime.memMoves;

      const pairs = runtime.memTotalPairs;
      const colsCls = pairs >= 18 ? 'grid-cols-6' : pairs >= 15 ? 'grid-cols-5' : pairs >= 8 ? 'grid-cols-4' : 'grid-cols-3';
      const cardHeightCls = pairs >= 15 ? 'h-14 sm:h-16 p-1' : pairs >= 10 ? 'h-16 sm:h-20 p-1.5' : 'h-20 sm:h-24 p-1.5';
      const jpTextCls = pairs >= 15 ? 'text-[10px] sm:text-xs' : pairs >= 10 ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
      const compactPrompt = pairs >= 12;
      const jpDisp = activeJpDisplay();
      const pDisp = activePromptDisplay();

      const grid = $('memoryGrid');
      grid.className = `hanafuda-table flex-1 min-h-0 scroll-area grid ${colsCls} gap-1.5 sm:gap-2 content-start`;
      grid.innerHTML = '';
      const uniformHanafudaCrest = `<svg class="${pairs >= 15 ? 'w-6 h-6' : 'w-8 h-8'} drop-shadow" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" stroke="#FDE68A" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="18" cy="18" r="5.5" fill="#FDE68A" fill-opacity="0.9"/><path d="M18 4V9M18 27V32M4 18H9M27 18H32" stroke="#FDE68A" stroke-width="1.6" stroke-linecap="round"/></svg>`;

      runtime.memCards.forEach((c, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const show = c.flipped || c.matched;
        btn.className = `${cardHeightCls} rounded-2xl border-2 flex flex-col items-center justify-center text-center transition cursor-pointer overflow-hidden ${
          c.matched ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
          : c.wrong ? 'bg-rose-500/25 border-rose-400 text-white'
          : show ? 'hanafuda-face text-white anim-pop'
          : 'hanafuda-back'
        }`;

        if (!show) {
          btn.innerHTML = uniformHanafudaCrest;
        } else if (c.type === 'kana_only') {
          btn.innerHTML = `<span class="jp font-black ${jpTextCls} text-cyan-300 leading-tight px-1">${escapeHtml(c.entry.kana)}</span>`;
        } else if (c.type === 'kanji_only') {
          btn.innerHTML = `<span class="jp font-black text-lg sm:text-xl text-white leading-tight px-1">${escapeHtml(c.entry.kanji || c.entry.kana)}</span>`;
        } else if (c.type === 'audio') {
          btn.innerHTML = c.matched
            ? `<span class="text-lg">🔊</span><span class="text-[10px] font-bold text-emerald-200 truncate max-w-full">${escapeHtml(c.entry.de)}</span>`
            : `<span class="text-2xl">🔊</span><span class="text-[10px] font-black text-cyan-300 mt-0.5">Klang</span>`;
        } else if (c.type === 'jp') {
          btn.innerHTML = `<div class="text-cyan-300 flex flex-col items-center">${renderJpCardHtml(c.entry, jpDisp, jpTextCls)}</div>`;
        } else {
          btn.innerHTML = renderPromptCardHtml(c.entry, pDisp, compactPrompt);
        }

        btn.addEventListener('click', () => handleMemoryFlip(idx));
        grid.appendChild(btn);
      });
    }

    function finishMemoryWithoutReport() {
      sfx.bingo();
      let tutorDoneNow = false;
      if (runtime.tutorContext) {
        if (runtime.tutorContext.lists.length > 0) store.lastTutorList = runtime.tutorContext.lists[0];
        completeCurrentTutorStep(runtime.tutorContext);
        tutorDoneNow = true;
        updateTutorProgressStrip();
      }
      const reward = awardRoundGamification(true);
      const recTag = reward.isNewRecord ? t('🏆 Neuer Rekord! • ', '🏆 New Record! • ') : '';
      const srsTag = reward.isSrs ? ' (2× XP)' : '';
      $('memDoneStats').textContent = `${recTag}⚡ +${reward.xpEarned} XP${srsTag} • ${reward.rating} ★ • ${runtime.memMoves} ${t('Züge', 'moves')}`;
      const mLine = runtime.tutorContext ? buildTutorMasteryStatusLine(runtime.tutorContext, true) : '';
      const memStampLine = reward.newStamps && reward.newStamps.length > 0
        ? reward.newStamps.map(st => `⛩️ ${t('Neuer Stempel', 'New Stamp')}: ${st.kanji} ${store.settings.lang === 'en' ? st.cityEn : st.cityDe}!`).join(' • ')
        : '';
      const memCombined = [memStampLine, mLine].filter(Boolean).join('  ');
      const mEl = $('memDoneMasteryLine');
      if (mEl) {
        mEl.textContent = memCombined;
        mEl.classList.toggle('hidden', !memCombined);
      }
      $('memDoneTutorNextBtn').classList.toggle('hidden', !tutorDoneNow);
      if (tutorDoneNow) {
        const inOnsen = Boolean(runtime.tutorContext && runtime.tutorContext.isOnsenAuto);
        $('memDoneTutorNextBtn').textContent = inOnsen
          ? (getDueEntries().length === 0 ? t('✨ Zurück zum Dojo', '✨ Back to Dojo') : t('Weiter im Onsen →', 'Next in Onsen →'))
          : t('Weiter im Tutor →', 'Continue Tutor →');
      }
      sfx.gameWin();
      $('memoryDoneBar').classList.remove('hidden');
    }

    function handleMemoryFlip(idx) {
      if (runtime.correctionOpen) return;
      // Wenn gerade ein falsches Paar kurz angezeigt wird (ohne Popup): Tipp auf eine Karte schließt es sofort!
      if (runtime.memLock) {
        if (runtime.memPendingResetFn) {
          const tappedCard = runtime.memCards[idx];
          const wasShowingWrong = Boolean(tappedCard && tappedCard.wrong);
          clearTimeout(runtime.memResetTimer);
          runtime.memResetTimer = null;
          const fn = runtime.memPendingResetFn;
          runtime.memPendingResetFn = null;
          fn();
          if (wasShowingWrong) return;
        } else {
          return;
        }
      }
      const c = runtime.memCards[idx];
      if (!c || c.flipped || c.matched) return;

      c.flipped = true;
      c.seenCount = (c.seenCount || 0) + 1;
      sfx.cardFlip();
      // Im Memory NIEMALS deutsche/englische Karten vorlesen – nur japanischen Klang auf Kana-/JP-Karten!
      if (c.type === 'audio' || c.type === 'kana_only') {
        sfx.speak(c.entry.kana, false, 'ja-JP');
      } else if (!isTutorSilentPrompt() && !isTutorQuietAudio()) {
        if (c.type === 'jp' || c.type === 'kanji_only') {
          sfx.speak(c.entry.kana, false, 'ja-JP');
        }
      }
      runtime.memFlipped.push(c);
      renderMemoryGrid();

      if (runtime.memFlipped.length === 2) {
        runtime.memMoves++;
        const [a, b] = runtime.memFlipped;
        const partnerOfA = runtime.memCards.find(x => x.key === a.key && x.id !== a.id);
        // War der Partner der 1. Karte schon VOR diesem Zug bekannt?
        const wasAPartnerKnown = Boolean(partnerOfA && partnerOfA !== b && (partnerOfA.seenCount || 0) >= 1);

        // Merken, ab welchem Zug beide Karten eines Paares mindestens 1x aufgedeckt waren
        if (!runtime.memPairBothSeenTurn) runtime.memPairBothSeenTurn = {};
        if (!runtime.memFlaggedOnsenIds) runtime.memFlaggedOnsenIds = new Set();
        [a.key, b.key].forEach(k => {
          if (typeof runtime.memPairBothSeenTurn[k] !== 'number') {
            const pairCards = runtime.memCards.filter(x => x.key === k);
            if (pairCards.length === 2 && (pairCards[0].seenCount || 0) >= 1 && (pairCards[1].seenCount || 0) >= 1) {
              runtime.memPairBothSeenTurn[k] = runtime.memMoves;
            }
          }
        });

        if (a.key === b.key) {
          const remainingBeforeMatch = runtime.memTotalPairs - runtime.memMatched;
          const bothTurn = runtime.memPairBothSeenTurn[a.key];
          const minLag = runtime.memTotalPairs >= 5 ? 3 : 2;
          const maxLeftover = runtime.memTotalPairs >= 5 ? 2 : 1;
          const ignoredLong = typeof bothTurn === 'number' && (runtime.memMoves - bothTurn) >= minLag;
          // Nur als "nicht erkannt" werten, wenn beide Karten früh gesehen wurden und bis zum Rest übrig blieben (oder >=3× aufgedeckt!)
          const isLeftoverUnrecognized = (remainingBeforeMatch <= maxLeftover && ignoredLong) || (a.seenCount || 0) >= 3 || (b.seenCount || 0) >= 3;

          a.matched = true;
          b.matched = true;
          runtime.memMatched++;
          runtime.memFlipped = [];

          if (isLeftoverUnrecognized) {
            runtime.solved++;
            runtime.score += 15;
            if (!runtime.memFlaggedOnsenIds.has(a.entry.id)) {
              runtime.memFlaggedOnsenIds.add(a.entry.id);
              recordSrsReview(a.entry.id, false, 8000);
              if (runtime.tutorContext) recordTutorStageOutcome(a.entry, false, 8000);
            }
            sfx.hit(1);
            triggerFeedback(true, `♨️ ${a.entry.kana} → Onsen`);
            updateHud();
          } else {
            handleEntrySuccess(a.entry, 30, 5000);
          }

          if (isTutorSilentPrompt() && !isTutorQuietAudio()) sfx.speak(a.entry.kana, false, 'ja-JP');
          runtime.promptShownAt = Date.now();
          renderMemoryGrid();

          if (runtime.memMatched >= runtime.memTotalPairs) {
            sfx.waitForSpeechThen(() => { if (runtime.activeGame === 'memory') finishMemoryWithoutReport(); }, { minDelayMs: 400, afterEndMs: 180 });
          }
        } else {
          runtime.memLock = true;
          a.wrong = true;
          b.wrong = true;
          renderMemoryGrid();

          const isMissedKnownPair = wasAPartnerKnown;
          const mainEntry = a.entry;
          const explain = shouldExplainErrors('memory', mainEntry, { isMissedKnownPair });

          // Nur ins Onsen schieben, wenn ein bereits bekanntes Paar wirklich verpasst wurde — NIEMALS beim normalen blinden Suchen!
          if (isMissedKnownPair) {
            if (!runtime.memFlaggedOnsenIds.has(mainEntry.id)) {
              runtime.memFlaggedOnsenIds.add(mainEntry.id);
              handleEntryFailure(mainEntry, null, explain ? t('Bekanntes Paar verpasst', 'Missed known pair') : '');
            } else {
              sfx.miss();
              triggerFeedback(false, '');
            }
          } else {
            sfx.miss();
            triggerFeedback(false, '');
          }

          const resetPair = () => {
            runtime.memResetTimer = null;
            runtime.memPendingResetFn = null;
            a.flipped = false; b.flipped = false;
            a.wrong = false; b.wrong = false;
            runtime.memFlipped = [];
            runtime.memLock = false;
            renderMemoryGrid();
          };

          if (!explain) {
            runtime.memPendingResetFn = resetPair;
            runtime.memResetTimer = setTimeout(resetPair, 1900);
            return;
          }
          showMemoryCorrection(a, b, resetPair);
        }
      }
    }

    /**
     * ============================================================================
     * 16. SPIEL 3: WORT-BINGO (KLASSISCH & 1-MIN-BLITZ, STRIKTER POOL)
     * ============================================================================
     */
    function buildNewBingoBoard() {
      let pool = buildSessionPool(runtime.bingoForcedList);
      const isFullBoard = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.bingoFullBoard);
      if (isFullBoard) {
        const chosen = shuffleCopy(pool);
        runtime.bingoSize = chosen.length <= 4 ? 2 : 3;
        runtime.bingoLines = 0;
        runtime.bingoCells = chosen.map(e => ({ entry: e, marked: false }));
        runtime.bingoQueue = shuffleCopy(chosen);
        return;
      }
      let size = activeBingoSize() || 3;
      if (runtime.tutorContext && pool.length < size * size && Array.isArray(runtime.tutorContext.introducedEntries)) {
        const poolIds = new Set(pool.map(e => e.id));
        const extras = runtime.tutorContext.introducedEntries.filter(e => !poolIds.has(e.id)).sort(() => Math.random() - 0.5);
        pool = [...pool, ...extras.slice(0, size * size - pool.length)];
      }
      if (pool.length < size * size) size = pool.length >= 9 ? 3 : 2;
      const total = Math.min(size * size, pool.length);
      const chosen = pickClusteredSet(pool, total, activeDifficulty());

      runtime.bingoSize = size;
      runtime.bingoLines = 0;
      runtime.bingoCells = chosen.sort(() => Math.random() - 0.5).map(e => ({ entry: e, marked: false }));
      runtime.bingoQueue = [...chosen].sort(() => Math.random() - 0.5);
    }

    function launchBingo(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'bingo';
      runtime.setupGame = 'bingo';
      runtime.bingoForcedList = forcedList;
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.bingoBlitzBingos = 0;
      runtime.bingoBlitzSec = 60;
      runtime.bingoLock = false;

      const isBlitz = activeBingoRule() === 'timed60';
      $('bingoBlitzTimerBadge').classList.toggle('hidden', !isBlitz);
      $('bingoBlitzCountBadge').classList.toggle('hidden', !isBlitz);
      $('bingoBlitzTimerBadge').textContent = '⏱️ 60s';
      $('bingoBlitzCountBadge').textContent = '0 ✓';

      buildNewBingoBoard();
      const dispTray = $('bingoDispenserTray');
      if (dispTray) {
        dispTray.innerHTML = `<span class="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>`;
      }
      runtime.sessionGoalTotal = isBlitz ? 0 : runtime.bingoCells.length;
      if (activeBingoMode() !== 'text') sfx.prefetchEntries(runtime.bingoCells.map(c => c.entry), activeBingoMode() === 'both');
      showOnlyView('gameBingo');
      sfx.vendingCoin();
      updateHud();
      nextBingoCall();

      if (isBlitz) {
        let blitzWarmup = 1; // 1 Sekunde Lese-Ansage vor dem 60s-Countdown
        runtime.bingoBlitzInterval = setInterval(() => {
          if (runtime.activeGame !== 'bingo' || runtime.correctionOpen) return;
          if (blitzWarmup > 0) { blitzWarmup--; return; }
          runtime.bingoBlitzSec--;
          $('bingoBlitzTimerBadge').textContent = `⏱️ ${Math.max(0, runtime.bingoBlitzSec)}s`;
          updateHud();
          if (runtime.bingoBlitzSec <= 0) {
            clearInterval(runtime.bingoBlitzInterval);
            runtime.bingoBlitzInterval = null;
            endSession(true);
          }
        }, 1000);
      }
    }

    function nextBingoCall() {
      runtime.bingoLock = false;
      sfx.stop();
      if (runtime.bingoQueue.length === 0) {
        if (activeBingoRule() === 'timed60' && runtime.bingoBlitzSec > 0) buildNewBingoBoard();
        else { endSession(true); return; }
      }
      runtime.bingoTarget = runtime.bingoQueue.shift();
      runtime.promptShownAt = Date.now();
      const target = runtime.bingoTarget;
      const pDisp = activePromptDisplay();
      const bMode = activeBingoMode();

      const callerCard = $('bingoCallerCard');
      if (callerCard) {
        callerCard.classList.remove('anim-pop');
        void callerCard.offsetWidth;
        callerCard.classList.add('anim-pop');
      }

      $('bingoStatusTag').textContent = t('Gesuchtes Wort', 'Target Word');
      $('bingoSpeakBtn').classList.toggle('hidden', bMode === 'text' && (pDisp === 'visual' || isTutorQuietAudio()));

      const promptText = pDisp === 'visual'
        ? (target.scene || '🇯🇵')
        : pDisp === 'visual_text'
          ? `${target.scene || ''} ${getMeaningForPrompt(target, pDisp)}`
          : getMeaningForPrompt(target, pDisp);

      if (bMode === 'audio') {
        setFittedBoardText($('bingoCallerText'), t('🔊 Hör genau hin...', '🔊 Listen closely...'), false);
        sfx.speak(target.kana, false, 'ja-JP');
      } else if (bMode === 'text') {
        sfx.stop();
        setFittedBoardText($('bingoCallerText'), promptText, false);
      } else {
        setFittedBoardText($('bingoCallerText'), promptText, false);
        // Gesuchtes Wort (DE/EN) vorlesen – NIEMALS die japanische Lösung verraten!
        sfx.speakPrompt(target);
      }
      renderBingoGrid();
    }

    const JIHANKI_DRINKS = [
      { kind: 'bottle', cap: '#15803d', bg: 'linear-gradient(180deg, #86efac 0%, #22c55e 100%)', border: '#15803d', rad: '16px 16px 8px 8px', temp: 'cold', icon: '🍵' },
      { kind: 'can',    cap: '#94a3b8', bg: 'linear-gradient(180deg, #b45309 0%, #78350f 100%)', border: '#78350f', rad: '6px 6px 6px 6px',   temp: 'hot',  icon: '☕' },
      { kind: 'ramune', cap: '#0284c7', bg: 'linear-gradient(180deg, #7dd3fc 0%, #0ea5e9 100%)', border: '#0369a1', rad: '18px 18px 10px 10px', temp: 'cold', icon: '🫧' },
      { kind: 'carton', cap: '#f9a8d4', bg: 'linear-gradient(180deg, #fbcfe8 0%, #f472b6 100%)', border: '#db2777', rad: '4px 4px 6px 6px',   temp: 'cold', icon: '🍑' },
      { kind: 'can',    cap: '#94a3b8', bg: 'linear-gradient(180deg, #fde047 0%, #eab308 100%)', border: '#a16207', rad: '6px 6px 6px 6px',   temp: 'cold', icon: '🍋' },
      { kind: 'bottle', cap: '#1d4ed8', bg: 'linear-gradient(180deg, #eff6ff 0%, #93c5fd 100%)', border: '#2563eb', rad: '16px 16px 8px 8px', temp: 'cold', icon: '🥛' },
      { kind: 'bottle', cap: '#92400e', bg: 'linear-gradient(180deg, #fcd34d 0%, #d97706 100%)', border: '#92400e', rad: '16px 16px 8px 8px', temp: 'hot',  icon: '🧋' },
      { kind: 'can',    cap: '#94a3b8', bg: 'linear-gradient(180deg, #4ade80 0%, #10b981 100%)', border: '#047857', rad: '6px 6px 6px 6px',   temp: 'cold', icon: '🍈' },
      { kind: 'bottle', cap: '#7e22ce', bg: 'linear-gradient(180deg, #d8b4fe 0%, #9333ea 100%)', border: '#6b21a8', rad: '16px 16px 8px 8px', temp: 'cold', icon: '🍇' },
      { kind: 'carton', cap: '#fca5a5', bg: 'linear-gradient(180deg, #fecaca 0%, #ef4444 100%)', border: '#b91c1c', rad: '4px 4px 6px 6px',   temp: 'cold', icon: '🍓' },
      { kind: 'can',    cap: '#94a3b8', bg: 'linear-gradient(180deg, #fdba74 0%, #f97316 100%)', border: '#c2410c', rad: '6px 6px 6px 6px',   temp: 'cold', icon: '🍊' },
      { kind: 'bottle', cap: '#0f766e', bg: 'linear-gradient(180deg, #99f6e4 0%, #14b8a6 100%)', border: '#0f766e', rad: '16px 16px 8px 8px', temp: 'cold', icon: '💧' }
    ];

    function renderBingoGrid() {
      const grid = $('bingoGrid');
      const cols = runtime.bingoSize === 4 ? 'grid-cols-4' : runtime.bingoSize === 2 ? 'grid-cols-2' : 'grid-cols-3';
      grid.className = `jihanki-window flex-1 min-h-0 rounded-2xl p-2 grid gap-1.5 sm:gap-2 content-center ${cols}`;
      grid.innerHTML = '';
      const jpDisp = activeJpDisplay();

      const compactCell = runtime.bingoSize === 4 || runtime.bingoCells.length > 9;
      runtime.bingoCells.forEach((cell, idx) => {
        const drink = JIHANKI_DRINKS[idx % JIHANKI_DRINKS.length];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `drink-slot ${compactCell ? 'h-20 sm:h-24' : 'h-24 sm:h-28'} transition cursor-pointer ${cell.marked ? 'is-marked' : 'hover:scale-[1.03]'}`;
        btn.style.setProperty('--dk-cap', drink.cap);
        btn.style.setProperty('--dk-bg', drink.bg);
        btn.style.setProperty('--dk-border', drink.border);
        btn.style.setProperty('--dk-rad', drink.rad);
        const sizeCls = runtime.bingoSize === 4 ? 'text-xs' : 'text-sm sm:text-base';
        const pushCls = cell.marked ? 'is-sold' : '';
        const pushTxt = cell.marked ? '✓' : '●';
        btn.innerHTML = `
          <div class="drink-vessel">
            <div class="drink-cap is-${drink.kind}"></div>
            <div class="drink-body">
              <div class="drink-label-band">
                ${renderJpCardHtml(cell.entry, jpDisp, sizeCls)}
              </div>
            </div>
          </div>
          <div class="drink-push-btn ${pushCls}">${pushTxt}</div>
        `;
        btn.addEventListener('click', () => handleBingoTap(idx));
        grid.appendChild(btn);
      });
    }

    function checkBingoLines() {
      const n = runtime.bingoSize;
      if (runtime.bingoCells.length < n * n) return 0;
      const m = (r, c) => runtime.bingoCells[r * n + c].marked;
      let lines = 0;
      for (let r = 0; r < n; r++) if (Array.from({ length: n }, (_, c) => m(r, c)).every(Boolean)) lines++;
      for (let c = 0; c < n; c++) if (Array.from({ length: n }, (_, r) => m(r, c)).every(Boolean)) lines++;
      if (Array.from({ length: n }, (_, i) => m(i, i)).every(Boolean)) lines++;
      if (Array.from({ length: n }, (_, i) => m(i, n - 1 - i)).every(Boolean)) lines++;
      return lines;
    }

    function handleBingoTap(idx) {
      if (runtime.correctionOpen || runtime.bingoLock) return;
      const cell = runtime.bingoCells[idx];
      if (!cell || cell.marked || !runtime.bingoTarget) return;

      const tEntry = runtime.bingoTarget;
      const isBlitz = activeBingoRule() === 'timed60';
      const isFullBoard = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.bingoFullBoard);
      if (cell.entry.id === tEntry.id || normalizeKana(cell.entry.kana) === normalizeKana(tEntry.kana)) {
        runtime.bingoLock = true;
        cell.marked = true;
        // Getränk sichtbar unten ins Ausgabefach fallen lassen (neutrale Flasche/Dose ohne verwirrende Geschmacks-Emojis!)
        const drink = JIHANKI_DRINKS[idx % JIHANKI_DRINKS.length];
        const tray = $('bingoDispenserTray');
        if (tray) {
          const vesselSvg = drink.kind === 'can'
            ? `<svg class="w-4 h-5 shrink-0" viewBox="0 0 18 24" fill="none"><rect x="3" y="4" width="12" height="17" rx="3" fill="${drink.border}" stroke="#ffffff" stroke-width="1.4"/><rect x="5" y="2" width="8" height="2.5" rx="1" fill="#e2e8f0"/><rect x="4" y="10" width="10" height="5" rx="1" fill="#ffffff" fill-opacity="0.85"/></svg>`
            : `<svg class="w-4 h-5 shrink-0" viewBox="0 0 18 24" fill="none"><rect x="6" y="1.5" width="6" height="3" rx="1" fill="${drink.cap}"/><path d="M5 7C5 5.5 6.5 4.5 9 4.5C11.5 4.5 13 5.5 13 7L14 10V20C14 21.2 13 22 11.8 22H6.2C5 22 4 21.2 4 20V10L5 7Z" fill="${drink.border}" stroke="#ffffff" stroke-width="1.3"/><rect x="5" y="11" width="8" height="5" rx="1" fill="#ffffff" fill-opacity="0.85"/></svg>`;
          tray.innerHTML = `
            <span class="drink-dispensed-anim inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/30 text-white font-black text-xs shadow-md" style="background:${drink.bg};">
              ${vesselSvg}
              <span class="jp bg-white/95 text-slate-900 px-1.5 py-0.5 rounded text-[11px] font-black">${escapeHtml(cell.entry.kana)}</span>
            </span>
            <span class="text-[10px] font-bold text-emerald-300 truncate">✓ ${escapeHtml(store.settings.lang === 'en' ? cell.entry.en : cell.entry.de)}</span>
          `;
        }
        handleEntrySuccess(cell.entry, 25, 3200, `${cell.entry.kana} ✓`);
        if (isBlitz) $('bingoBlitzCountBadge').textContent = `${runtime.solved} ✓`;
        updateHud();
        renderBingoGrid();

        const bMode = activeBingoMode();
        const finishBingoTurn = (afterFn, minMs = 260) => {
          if (bMode === 'text') {
            sfx.waitForSpeechThen(afterFn, { minDelayMs: minMs, afterEndMs: 160 });
          } else if (bMode === 'audio') {
            sfx.waitForSpeechThen(afterFn, { minDelayMs: minMs, afterEndMs: 180 });
          } else {
            sfx.speakThen(cell.entry.kana, afterFn, { minDelayMs: minMs, afterEndMs: 180 });
          }
        };

        if (isFullBoard) {
          if (runtime.bingoCells.every(c => c.marked)) {
            runtime.score += 100;
            sfx.bingo();
            triggerFeedback(true, '🎉 BINGO! +100');
            updateHud();
            finishBingoTurn(() => { if (runtime.activeGame === 'bingo') endSession(true); }, 600);
            return;
          }
          finishBingoTurn(() => { if (runtime.activeGame === 'bingo') nextBingoCall(); }, 240);
          return;
        }

        const lines = checkBingoLines();
        if (lines > runtime.bingoLines) {
          runtime.bingoLines = lines;
          runtime.bingoBlitzBingos++;
          runtime.score += 100;
          sfx.bingo();
          triggerFeedback(true, '🎉 BINGO! +100');
          updateHud();
          renderBingoGrid();

          if (isBlitz) {
            finishBingoTurn(() => {
              if (runtime.activeGame === 'bingo' && runtime.bingoBlitzSec > 0) { buildNewBingoBoard(); nextBingoCall(); }
            }, 450);
          } else {
            finishBingoTurn(() => { if (runtime.activeGame === 'bingo') endSession(true); }, 650);
          }
          return;
        }
        finishBingoTurn(() => { if (runtime.activeGame === 'bingo') nextBingoCall(); }, 240);
      } else {
        const picked = cell.entry;
        const kanaOnlyMode = activeJpDisplay() === 'kana';
        const userChoice = kanaOnlyMode
          ? `${picked.kana} – „${picked.de}“`
          : `${picked.kanji || picked.kana} (${picked.kana}) – „${picked.de}“`;
        const correctMain = kanaOnlyMode
          ? tEntry.kana
          : `${tEntry.kanji || tEntry.kana}${tEntry.kanji && tEntry.kanji !== tEntry.kana ? ` (${tEntry.kana})` : ''}`;
        const correctSub = `${tEntry.de} • ${tEntry.en} • ${tEntry.romaji}`;
        const reason = `Du hast „${picked.kana}“ (${picked.de}) gewählt. Gesucht war „${tEntry.de}“ = ${tEntry.kana}. ${tEntry.bridge ? 'Eselsbrücke: ' + tEntry.bridge : ''}`;

        const explain = shouldExplainErrors('bingo', tEntry, { isTimeout: false });
        handleEntryFailure(tEntry, {
          icon: tEntry.scene || '🎰',
          userChoice,
          correctMain,
          correctSub,
          reason,
          speak: tEntry.kana
        }, explain ? t('Falsches Feld!', 'Wrong tile!') : '');

        if (!explain) {
          if (!isBlitz && runtime.lives <= 0) setTimeout(() => endSession(false), 320);
          return;
        }

        showCorrectionModal({
          title: t('❌ Falsches Bingo-Feld', '❌ Wrong Bingo tile'),
          userChoice,
          correctMain,
          correctSub,
          reason,
          speak: tEntry.kana,
          targetEntry: tEntry,
          wrongEntry: picked,
          onContinue: () => { if (!isBlitz && runtime.lives <= 0) endSession(false); }
        });
      }
    }

    /**
     * ============================================================================
     * 17. SPIEL 4: VISUAL & REVERSE SNAP (STRIKTER POOL)
     * ============================================================================
     */
    function launchSnap(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'snap';
      runtime.setupGame = 'snap';
      runtime.sessionPool = buildSessionPool(forcedList);
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      const useExactQueue = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.exactQueue);
      runtime.snapQueue = useExactQueue ? shuffleCopy(runtime.sessionPool) : [];
      runtime.sessionGoalTotal = useExactQueue
        ? runtime.sessionPool.length
        : (runtime.tutorContext
          ? Math.min(8, Math.max(5, runtime.sessionPool.length))
          : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0));
      if (!isTutorQuietAudio()) sfx.prefetchEntries(runtime.sessionPool, false);
      runtime.recentIds = [];
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.snapEatenCount = 0;
      renderSnapBentoDishes(0, -1);

      syncInputModeUi();
      showOnlyView('gameSnap');
      updateHud();
      nextSnapRound();
    }

    function renderSnapBentoDishes(eatenTotal = 0, justEatenStep = -1) {
      const svg = $('snapBentoSvg');
      if (!svg) return;
      // 8 Ess-Stufen (4 prall gefüllte Fächer: jeweils erst halb angebissen mit Knabberspuren -> dann leer mit Krümeln!)
      const step = eatenTotal > 0 && eatenTotal % 8 === 0 ? 8 : (eatenTotal % 8);
      const cntEl = $('snapEatenCounter');
      if (cntEl) cntEl.textContent = `${step}/8`;

      // Fach-Status: 0 = voll, 1 = angebissen (Knabberspur!), 2 = aufgegessen (nur Krümel!)
      const sRice   = step >= 2 ? 2 : (step >= 1 ? 1 : 0);
      const sKara   = step >= 4 ? 2 : (step >= 3 ? 1 : 0);
      const sTamago = step >= 6 ? 2 : (step >= 5 ? 1 : 0);
      const sTako   = step >= 8 ? 2 : (step >= 7 ? 1 : 0);

      svg.innerHTML = `
        <!-- Äußere schwarz-rote Lack-Bento-Box mit 4 Fächern -->
        <rect x="6" y="6" width="308" height="178" rx="18" fill="#1C100C" stroke="#431407" stroke-width="5"/>
        <rect x="13" y="13" width="294" height="164" rx="12" fill="#7F1D1D"/>
        <!-- Fach 1: Oben links (Reis mit Sesam & Umeboshi) -->
        <rect x="19" y="19" width="136" height="72" rx="7" fill="#5C1313" stroke="#1C100C" stroke-width="3"/>
        <!-- Fach 2: Oben rechts (Karaage + Salat + Zitrone) -->
        <rect x="165" y="19" width="136" height="72" rx="7" fill="#5C1313" stroke="#1C100C" stroke-width="3"/>
        <!-- Fach 3: Unten links (Tamagoyaki + Edamame) -->
        <rect x="19" y="100" width="136" height="71" rx="7" fill="#5C1313" stroke="#1C100C" stroke-width="3"/>
        <!-- Fach 4: Unten rechts (Tako-Wiener + Karottenblüten + Brokkoli) -->
        <rect x="165" y="100" width="136" height="71" rx="7" fill="#5C1313" stroke="#1C100C" stroke-width="3"/>

        <!-- ===== FACH 1: REIS + SESAM + UMEBOSHI ===== -->
        ${sRice === 0 ? `
          <rect x="23" y="23" width="128" height="64" rx="8" fill="#FFFDF7" stroke="#E5DCC9" stroke-width="1.5"/>
          <circle cx="87" cy="55" r="12" fill="#DC2626" stroke="#991B1B" stroke-width="1.5"/>
          <circle cx="84" cy="52" r="3" fill="#FCA5A5" opacity="0.6"/>
          <g fill="#1E293B">
            <ellipse cx="66" cy="40" rx="2.2" ry="1.1" transform="rotate(-25 66 40)"/><ellipse cx="108" cy="41" rx="2.2" ry="1.1" transform="rotate(20 108 41)"/>
            <ellipse cx="63" cy="66" rx="2.2" ry="1.1" transform="rotate(15 63 66)"/><ellipse cx="112" cy="64" rx="2.2" ry="1.1" transform="rotate(-30 112 64)"/>
            <ellipse cx="76" cy="34" rx="2" ry="1"/><ellipse cx="99" cy="73" rx="2" ry="1"/><ellipse cx="52" cy="53" rx="2" ry="1"/><ellipse cx="122" cy="52" rx="2" ry="1"/>
          </g>
        ` : sRice === 1 ? `
          <!-- Angebissen: linke Hälfte noch da mit gezackter Biss-Spur + verstreute Reiskörner rechts -->
          <path d="M23 23H98C92 31 98 39 90 47C98 55 91 63 97 71C91 77 95 83 92 87H23V23Z" fill="#FFFDF7" stroke="#E5DCC9" stroke-width="1.5"/>
          <circle cx="72" cy="54" r="10" fill="#DC2626" stroke="#991B1B" stroke-width="1.4"/>
          <g fill="#FFFDF7"><ellipse cx="114" cy="38" rx="3.5" ry="1.8" transform="rotate(25 114 38)"/><ellipse cx="126" cy="54" rx="3.5" ry="1.8" transform="rotate(-20 126 54)"/><ellipse cx="109" cy="72" rx="3.5" ry="1.8" transform="rotate(12 109 72)"/></g>
          <g fill="#1E293B"><circle cx="120" cy="46" r="1.4"/><circle cx="136" cy="64" r="1.4"/><circle cx="105" cy="58" r="1.3"/></g>
        ` : `
          <!-- Aufgegessen: nur paar verstreute Reiskörner & Sesam-Krümel -->
          <g fill="#FFFDF7" opacity="0.9">
            <ellipse cx="42" cy="42" rx="3.4" ry="1.7" transform="rotate(20 42 42)"/><ellipse cx="86" cy="66" rx="3.4" ry="1.7" transform="rotate(-25 86 66)"/>
            <ellipse cx="118" cy="39" rx="3.2" ry="1.6" transform="rotate(15 118 39)"/><ellipse cx="64" cy="75" rx="3" ry="1.5"/>
          </g>
          <g fill="#1E293B" opacity="0.85"><circle cx="58" cy="52" r="1.4"/><circle cx="104" cy="58" r="1.4"/><circle cx="128" cy="72" r="1.3"/></g>
        `}

        <!-- ===== FACH 2: KARAAGE + SALAT + ZITRONE ===== -->
        ${sKara === 0 ? `
          <path d="M174 36C184 22 212 22 224 29C236 22 268 23 282 37C294 50 288 76 268 82H184C170 76 168 48 174 36Z" fill="#4ADE80" stroke="#15803D" stroke-width="1.5"/>
          <ellipse cx="204" cy="48" rx="20" ry="15" fill="#D97706" stroke="#78350F" stroke-width="1.8"/>
          <ellipse cx="246" cy="46" rx="20" ry="15" fill="#EA580C" stroke="#78350F" stroke-width="1.8"/>
          <ellipse cx="225" cy="66" rx="21" ry="15" fill="#F59E0B" stroke="#78350F" stroke-width="1.8"/>
          <path d="M262 78A22 22 0 0 0 293 52L276 64Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.5"/>
        ` : sKara === 1 ? `
          <!-- Angebissen: nur noch 1 angebissenes Karaage + goldene Panade-Krümel -->
          <path d="M176 42C186 28 214 28 228 36C240 44 236 74 218 80H184C172 74 170 54 176 42Z" fill="#4ADE80" stroke="#15803D" stroke-width="1.4"/>
          <path d="M188 52C188 40 206 36 218 42C213 48 219 54 214 61C202 66 188 62 188 52Z" fill="#D97706" stroke="#78350F" stroke-width="1.7"/>
          <path d="M262 78A22 22 0 0 0 293 52L276 64Z" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.4"/>
          <g fill="#FBBF24"><circle cx="236" cy="44" r="2.6"/><circle cx="248" cy="58" r="2.2"/><circle cx="232" cy="70" r="2.5"/><circle cx="255" cy="39" r="1.8"/></g>
        ` : `
          <!-- Aufgegessen: Zitronenschale + goldene Krümel -->
          <path d="M266 78A18 18 0 0 0 290 58" stroke="#FACC15" stroke-width="3.5" stroke-linecap="round"/>
          <g fill="#FBBF24" opacity="0.9"><circle cx="192" cy="44" r="2.2"/><circle cx="218" cy="62" r="2.5"/><circle cx="242" cy="48" r="2"/><circle cx="204" cy="73" r="1.8"/><circle cx="252" cy="68" r="2.1"/></g>
        `}

        <!-- ===== FACH 3: TAMAGOYAKI + EDAMAME ===== -->
        ${sTamago === 0 ? `
          <rect x="27" y="110" width="28" height="52" rx="9" fill="#FDE047" stroke="#A16207" stroke-width="1.8"/>
          <path d="M35 120V152C35 156 47 156 47 150V124C47 119 40 119 40 124V146" stroke="#D97706" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="59" y="110" width="28" height="52" rx="9" fill="#FACC15" stroke="#A16207" stroke-width="1.8"/>
          <path d="M67 120V152C67 156 79 156 79 150V124C79 119 72 119 72 124V146" stroke="#D97706" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M97 156C100 132 118 112 136 112C136 134 120 158 97 156Z" fill="#4ADE80" stroke="#15803D" stroke-width="1.8"/>
          <circle cx="112" cy="142" r="5" fill="#16A34A"/><circle cx="123" cy="127" r="5" fill="#16A34A"/>
          <path d="M114 164C120 144 134 128 148 128C148 146 136 165 114 164Z" fill="#86EFAC" stroke="#15803D" stroke-width="1.6"/>
        ` : sTamago === 1 ? `
          <!-- Angebissen: 1 angebissenes Tamagoyaki + leere Edamame-Hülse + gelbe Krümel -->
          <path d="M27 128C33 122 39 128 45 122C50 126 55 123 55 130V154C55 159 49 162 41 162C33 162 27 159 27 154V128Z" fill="#FDE047" stroke="#A16207" stroke-width="1.7"/>
          <path d="M108 158C114 142 130 128 144 128C140 144 128 158 108 158Z" fill="#4ADE80" fill-opacity="0.55" stroke="#15803D" stroke-width="1.5" stroke-dasharray="3 2"/>
          <g fill="#FDE047"><circle cx="72" cy="126" r="2.5"/><circle cx="84" cy="148" r="2.8"/><circle cx="68" cy="156" r="2"/></g>
        ` : `
          <!-- Aufgegessen: nur kleine Ei-Krümel & 1 Edamame-Schale -->
          <path d="M108 156C116 144 130 136 142 138" stroke="#4ADE80" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
          <g fill="#FDE047" opacity="0.9"><circle cx="44" cy="134" r="2.2"/><circle cx="68" cy="148" r="2.5"/><circle cx="88" cy="126" r="1.9"/><circle cx="54" cy="156" r="2"/></g>
        `}

        <!-- ===== FACH 4: TAKO-WIENER + KAROTTENBLÜTEN + BROKKOLI ===== -->
        ${sTako === 0 ? `
          <!-- 2 süße Tintenfisch-Würstchen -->
          <g>
            <path d="M178 136C178 122 198 122 198 136V154L204 162H197L192 155L188 163H183L186 155L179 162H173L178 154V136Z" fill="#FB7185" stroke="#9F1239" stroke-width="1.6"/>
            <circle cx="185" cy="135" r="1.8" fill="#1E293B"/><circle cx="192" cy="135" r="1.8" fill="#1E293B"/>
            <path d="M204 128C204 114 224 114 224 128V148L229 156H222L218 149L214 157H209L212 149L205 156H199L204 148V128Z" fill="#F43F5E" stroke="#9F1239" stroke-width="1.6"/>
            <circle cx="211" cy="127" r="1.8" fill="#1E293B"/><circle cx="218" cy="127" r="1.8" fill="#1E293B"/>
          </g>
          <!-- Karottenblüten & Brokkoli -->
          <circle cx="244" cy="148" r="10" fill="#FB923C" stroke="#C2410C" stroke-width="1.5"/>
          <circle cx="244" cy="148" r="3" fill="#FED7AA"/>
          <circle cx="274" cy="126" r="12" fill="#16A34A" stroke="#14532D" stroke-width="1.6"/>
          <circle cx="285" cy="134" r="9" fill="#22C55E" stroke="#14532D" stroke-width="1.5"/>
          <circle cx="276" cy="154" r="11" fill="#15803D" stroke="#14532D" stroke-width="1.6"/>
        ` : sTako === 1 ? `
          <!-- Angebissen: 1 Tako-Wiener + angebissene Karotte + Krümel -->
          <path d="M180 136C180 122 200 122 200 136V154L205 162H198L193 155L189 163H184L187 155L180 162H175L180 154V136Z" fill="#FB7185" stroke="#9F1239" stroke-width="1.6"/>
          <circle cx="187" cy="135" r="1.8" fill="#1E293B"/><circle cx="194" cy="135" r="1.8" fill="#1E293B"/>
          <path d="M242 138A10 10 0 0 1 252 154L244 148Z" fill="#FB923C" stroke="#C2410C" stroke-width="1.4"/>
          <g fill="#4ADE80"><circle cx="272" cy="132" r="2.6"/><circle cx="282" cy="148" r="2.2"/><circle cx="266" cy="154" r="2.4"/></g>
          <g fill="#FB7185"><circle cx="222" cy="144" r="2.4"/><circle cx="228" cy="158" r="2"/></g>
        ` : `
          <!-- Aufgegessen: bunte Krümel im leeren Fach -->
          <g opacity="0.9">
            <circle cx="188" cy="134" r="2.4" fill="#FB7185"/><circle cx="214" cy="152" r="2.2" fill="#FB923C"/>
            <circle cx="246" cy="138" r="2.5" fill="#4ADE80"/><circle cx="274" cy="154" r="2.2" fill="#22C55E"/>
            <circle cx="232" cy="160" r="1.8" fill="#FDE047"/>
          </g>
        `}
      `;

      // Kleiner Krümel-Effekt beim Abbeißen!
      const wrap = $('snapBentoBoxWrap');
      if (wrap && justEatenStep >= 0) {
        const colors = ['#FFFDF7', '#FBBF24', '#FDE047', '#4ADE80', '#FB7185'];
        for (let i = 0; i < 6; i++) {
          const c = document.createElement('span');
          c.className = 'bento-crumb-fx';
          c.style.background = colors[i % colors.length];
          c.style.left = `${35 + Math.random() * 30}%`;
          c.style.top = `${35 + Math.random() * 30}%`;
          c.style.setProperty('--cx', `${(Math.random() - 0.5) * 44}px`);
          c.style.setProperty('--cy', `${-12 - Math.random() * 24}px`);
          wrap.appendChild(c);
          setTimeout(() => c.remove(), 580);
        }
      }
    }

    function nextSnapRound() {
      if (runtime.activeGame !== 'snap') return;
      sfx.stop();
      if (runtime.lives <= 0 || (!runtime.tutorContext && runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0)) {
        endSession(runtime.lives > 0);
        return;
      }

      const useExactQueue = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.exactQueue);
      if (useExactQueue && runtime.snapQueue.length === 0) {
        endSession(true);
        return;
      }

      runtime.snapLock = false;
      runtime.snapHintsUsed = 0;
      runtime.snapTarget = useExactQueue ? runtime.snapQueue.shift() : nextEntryFromPool();
      runtime.snapTokens = tokenizeKanaWord(normalizeKana(runtime.snapTarget.kana));
      runtime.snapOrigTokens = tokenizeKanaWord(String(runtime.snapTarget.kana || '').trim());
      runtime.snapLockedCount = 0;
      runtime.promptShownAt = Date.now();
      if (runtime.solved === 0) sfx.bentoOpen();
      updateHud();
      const target = runtime.snapTarget;
      const syls = tokenizeKanaWord(target.kana).length;
      const pDisp = activePromptDisplay();
      const jpDisp = activeJpDisplay();
      const diff = activeDifficulty();
      const sMode = activeSnapMode();

      $('snapStageBadge').classList.add('hidden');
      const hideSnapAudio = (sMode !== 'reverse' && pDisp === 'visual');
      $('snapAudioBtn').classList.toggle('hidden', hideSnapAudio);

      const snapPromptEl = $('snapPromptCard') || $('snapCard');
      snapPromptEl.classList.remove('anim-pop', 'anim-shake');
      void snapPromptEl.offsetWidth;
      snapPromptEl.classList.add('anim-pop');

      if (sMode === 'reverse') {
        $('snapKanaSlots').classList.add('hidden');
        $('snapInputDock').classList.add('hidden');
        $('snapReverseDock').classList.remove('hidden');
        $('snapReverseDock').classList.add('grid');

        if (jpDisp === 'kana') {
          $('snapEmoji').textContent = target.kana;
          $('snapPromptText').textContent = '';
        } else if (jpDisp === 'kanji') {
          $('snapEmoji').textContent = target.kanji || target.kana;
          $('snapPromptText').textContent = '';
        } else {
          $('snapEmoji').textContent = target.kanji || target.kana;
          $('snapPromptText').textContent = target.kana;
        }
        $('snapEmoji').className = 'text-3xl sm:text-5xl font-black jp text-cyan-300 mb-1';
        $('snapSubText').textContent = '';
        if (!isTutorSilentPrompt() && !isTutorQuietAudio()) sfx.speak(target.kana, false, 'ja-JP');

        const distractors = pickDistractors(target, getDistractorPool(), 3, diff);
        const choices = [target, ...distractors].sort(() => Math.random() - 0.5);
        const dock = $('snapReverseDock');
        dock.innerHTML = '';

        choices.forEach(c => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bento-kobachi p-2.5 text-center flex flex-col items-center justify-center transition cursor-pointer min-h-[58px]';
          btn.innerHTML = renderPromptCardHtml(c, pDisp, false);
          btn.addEventListener('click', () => {
            if (runtime.snapLock || runtime.correctionOpen) return;
            runtime.snapLock = true;
            clearInterval(runtime.snapTimer);
            if (c.id === target.id) {
              btn.classList.add('border-emerald-400', 'bg-emerald-500/20');
              handleEntrySuccess(target, 20, 2200);
              const finishStep = () => {
                if (runtime.activeGame !== 'snap') return;
                if (useExactQueue) { nextSnapRound(); return; }
                if (runtime.tutorContext && runtime.solved >= Math.min(8, Math.max(5, runtime.sessionPool.length))) { endSession(true); return; }
                nextSnapRound();
              };
              sfx.waitForSpeechThen(finishStep, { minDelayMs: 380, afterEndMs: 180 });
            } else {
              btn.classList.add('border-rose-500', 'bg-rose-500/20');
              failSnapRound(`${t('Gewählt', 'Picked')}: „${store.settings.lang === 'en' ? c.en : c.de}“ (= ${c.kana})`);
            }
          });
          dock.appendChild(btn);
        });
      } else {
        $('snapReverseDock').classList.add('hidden');
        $('snapReverseDock').classList.remove('grid');
        $('snapInputDock').classList.remove('hidden');

        if (pDisp === 'visual') {
          $('snapEmoji').classList.remove('hidden');
          $('snapEmoji').textContent = target.scene || '';
          $('snapEmoji').className = 'text-5xl mb-1 leading-none';
          setFittedBoardText($('snapPromptText'), '???', false);
          $('snapSubText').textContent = `${syls} Kana`;
        } else if (pDisp === 'de') {
          $('snapEmoji').textContent = '';
          $('snapEmoji').className = 'hidden';
          setFittedBoardText($('snapPromptText'), target.de, false);
          $('snapSubText').textContent = `${syls} Kana`;
        } else if (pDisp === 'en') {
          $('snapEmoji').textContent = '';
          $('snapEmoji').className = 'hidden';
          setFittedBoardText($('snapPromptText'), target.en, false);
          $('snapSubText').textContent = `${syls} Kana`;
        } else {
          $('snapEmoji').textContent = target.scene || '';
          $('snapEmoji').className = target.scene ? 'text-4xl sm:text-5xl mb-0.5 leading-none' : 'hidden';
          setFittedBoardText($('snapPromptText'), store.settings.lang === 'en' ? target.en : target.de, false);
          $('snapSubText').textContent = `${store.settings.lang === 'en' ? target.de : target.en} • ${syls} Kana`;
        }

        const inp = $('snapInput');
        inp.value = '';
        syncInputModeUi();
        updateSnapKanaSlots('', false);
        if (store.settings.inputMode === 'jp') inp.focus();
        if (pDisp !== 'visual') sfx.speakPrompt(target);
      }

      if (runtime.snapTimer) clearInterval(runtime.snapTimer);
      const noTimerOverride = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.noTimer);
      const timedSnap = !noTimerOverride && Boolean(runtime.cfg.snapTimerEnabled);
      const barWrap = $('snapBar') ? $('snapBar').parentElement : null;
      if (barWrap) barWrap.classList.toggle('hidden', !timedSnap);
      if ($('snapBar')) $('snapBar').style.width = '100%';
      if (timedSnap) {
        let pct = 100;
        let graceMs = 1100; // 1,1s Lese-Gnadenfrist, bevor die Zeit runterläuft
        const stepMs = 80;
        const totalMs = activeSnapMode() === 'reverse' ? 8500 : 14000;
        runtime.snapTimer = setInterval(() => {
          if (runtime.snapLock || runtime.correctionOpen || runtime.activeGame !== 'snap') return;
          if (graceMs > 0) { graceMs -= stepMs; return; }
          pct -= (stepMs / totalMs) * 100;
          if ($('snapBar')) $('snapBar').style.width = `${Math.max(0, pct)}%`;
          if (pct <= 0) {
            clearInterval(runtime.snapTimer);
            failSnapRound(t('Zeit abgelaufen', 'Time up'));
          }
        }, stepMs);
      }
    }

    function checkSnapAnswerNow(fromSubmit = false) {
      if (runtime.activeGame !== 'snap' || runtime.snapLock || runtime.correctionOpen || !runtime.snapTarget) return;
      if ($('snapInputDock').classList.contains('hidden')) return;
      const inp = $('snapInput');
      const isJpMode = store.settings.inputMode === 'jp';

      if (!isJpMode && !runtime.isComposing) {
        const { kana, buffer } = convertRomajiStream(inp.value);
        if (fromSubmit && buffer === 'n') {
          inp.value = kana + 'ん';
          $('snapBuffer').textContent = '—';
        } else {
          inp.value = kana + buffer;
          $('snapBuffer').textContent = buffer || '—';
        }
      }
      const currentVal = inp.value;

      if (matchesJapaneseAnswer(currentVal, runtime.snapTarget)) {
        updateSnapKanaSlots(currentVal, true);
        runtime.snapLock = true;
        clearInterval(runtime.snapTimer);
        const solvedEntry = runtime.snapTarget;
        const pts = runtime.snapHintsUsed > 0 ? Math.max(5, 25 - runtime.snapHintsUsed * 8) : 25;
        const ov = (runtime.tutorContext && runtime.tutorContext.overrides) || {};
        const needsCleanRepeat = Boolean(ov.requireCleanWrite && runtime.snapHintsUsed > 0 && runtime.snapQueue.length < 24 && !runtime.snapQueue.includes(solvedEntry));
        if (needsCleanRepeat) {
          runtime.snapQueue.push(solvedEntry);
        }
        if (runtime.snapHintsUsed > 0 && runtime.tutorContext) markTutorWeakWord(solvedEntry);
        const biteStep = (runtime.snapEatenCount || 0) % 8;
        runtime.snapEatenCount = (runtime.snapEatenCount || 0) + 1;
        renderSnapBentoDishes(runtime.snapEatenCount, biteStep);
        handleEntrySuccess(solvedEntry, pts, 3400, needsCleanRepeat ? t('Gut! Kommt nochmal ohne Tipp', 'Good! Repeats once without hints') : `${solvedEntry.kana} ✓`, runtime.snapHintsUsed > 0);
        $('snapPromptText').textContent = activeJpDisplay() === 'kana'
          ? solvedEntry.kana
          : (solvedEntry.kanji && solvedEntry.kanji !== solvedEntry.kana ? `${solvedEntry.kanji} (${solvedEntry.kana})` : solvedEntry.kana);
        inp.value = '';
        const advanceSnap = () => {
          if (runtime.activeGame !== 'snap') return;
          const useExactQueue = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.exactQueue);
          if (useExactQueue) { nextSnapRound(); if (store.settings.inputMode === 'jp') $('snapInput').focus(); return; }
          if (runtime.tutorContext && runtime.solved >= Math.min(6, runtime.sessionPool.length)) { endSession(true); return; }
          nextSnapRound();
          if (store.settings.inputMode === 'jp') $('snapInput').focus();
        };
        sfx.speakThen(solvedEntry.kana, advanceSnap, { minDelayMs: 420, afterEndMs: 180 });
      } else {
        if (!runtime.isComposing) updateSnapKanaSlots(currentVal, false);
        if (fromSubmit && currentVal.trim()) {
          const sp = $('snapPromptCard') || $('snapCard');
          sp.classList.remove('anim-shake');
          void sp.offsetWidth;
          sp.classList.add('anim-shake');
          showHintToast(t('Rot markierte Kana korrigieren oder 💡 nutzen', 'Fix red Kana or tap 💡'));
        }
      }
    }

    function useSnapHint() {
      if (runtime.activeGame !== 'snap' || runtime.snapLock || runtime.correctionOpen || !runtime.snapTarget) return;
      if ($('snapInputDock').classList.contains('hidden')) return;
      sfx.unlock();

      const targetEntry = runtime.snapTarget;
      const inp = $('snapInput');
      const prevTyped = inp.value.trim();
      const { revealed, addedToken, isComplete, totalTokens, newLockedCount } = computeNextKanaHint(inp.value, targetEntry, runtime.snapLockedCount);

      runtime.snapHintsUsed++;
      runtime.lives = Math.max(0, Math.round((runtime.lives - 0.5) * 2) / 2);
      runtime.score = Math.max(0, runtime.score - 10);
      updateHud();
      sfx.beep(440, 620, 0.1, 'sine', 0.14);

      if (runtime.lives <= 0) {
        failSnapRound(
          prevTyped ? `${t('Keine Herzen mehr', 'Out of hearts')}: „${prevTyped}“` : t('Keine Herzen mehr (Tipp)', 'Out of hearts (hint)'),
          true, 0, 0, prevTyped
        );
        return;
      }

      runtime.snapLockedCount = newLockedCount;
      inp.value = revealed;
      $('snapBuffer').textContent = '—';
      updateSnapKanaSlots(revealed, isComplete);
      showHintToast(`💡 +${addedToken}  −0,5 ❤️  −10 Pkt`);

      if (isComplete) {
        runtime.snapLock = true;
        clearInterval(runtime.snapTimer);
        const allRevealed = runtime.snapHintsUsed >= totalTokens;
        const ov = (runtime.tutorContext && runtime.tutorContext.overrides) || {};
        const shouldRequeue = Boolean(ov.exactQueue && (ov.requireCleanWrite || allRevealed) && runtime.snapQueue.length < 24 && !runtime.snapQueue.includes(targetEntry));
        if (shouldRequeue) {
          runtime.snapQueue.push(targetEntry);
        } else {
          runtime.solved++;
        }
        if (runtime.tutorContext) markTutorWeakWord(targetEntry);
        if (allRevealed) recordSrsReview(targetEntry.id, false, 8000);
        $('snapPromptText').textContent = activeJpDisplay() === 'kana'
          ? targetEntry.kana
          : (targetEntry.kanji && targetEntry.kanji !== targetEntry.kana ? `${targetEntry.kanji} (${targetEntry.kana})` : targetEntry.kana);
        inp.value = '';
        updateHud();
        const advanceAfterHint = () => {
          if (runtime.activeGame !== 'snap') return;
          const useExactQueue = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.exactQueue);
          if (useExactQueue) { nextSnapRound(); if (store.settings.inputMode === 'jp') $('snapInput').focus(); return; }
          if (runtime.tutorContext && runtime.solved >= Math.min(6, runtime.sessionPool.length)) { endSession(true); return; }
          nextSnapRound();
          if (store.settings.inputMode === 'jp') $('snapInput').focus();
        };
        sfx.speakThen(targetEntry.kana, advanceAfterHint, { minDelayMs: 500, afterEndMs: 180 });
      }
    }

    function failSnapRound(userChoiceLabel = 'Lösung angesehen', forceExplain = false, lifeCost = 1, scorePenalty = 0, userTyped = null) {
      runtime.snapLock = true;
      clearInterval(runtime.snapTimer);
      const targetEntry = runtime.snapTarget;
      const useExactQueue = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.exactQueue);
      if (useExactQueue && targetEntry && runtime.snapQueue.length < 24 && !runtime.snapQueue.includes(targetEntry)) {
        runtime.snapQueue.push(targetEntry);
      }
      const kanaOnlyMode = activeJpDisplay() === 'kana';
      const correctMain = kanaOnlyMode
        ? targetEntry.kana
        : `${targetEntry.kanji || targetEntry.kana}${targetEntry.kanji && targetEntry.kanji !== targetEntry.kana ? ` (${targetEntry.kana})` : ''}`;
      const correctSub = `${targetEntry.de} • ${targetEntry.en} • ${targetEntry.romaji}`;
      const reason = targetEntry.bridge || `${targetEntry.kana} (${targetEntry.romaji}) bedeutet „${targetEntry.de}“.`;

      const isTypingSnap = activeSnapMode() !== 'reverse';
      const typedStr = userTyped !== null ? String(userTyped) : (isTypingSnap ? $('snapInput').value.trim() : '');
      const diffHtml = isTypingSnap ? buildKanaComparisonHtml(typedStr, targetEntry, kanaOnlyMode) : null;
      const plainChoice = isTypingSnap
        ? (typedStr ? `${t('Eingabe', 'Input')}: „${typedStr}“` : t('Keine Eingabe (Lösung angesehen)', 'No input (solution viewed)'))
        : userChoiceLabel;

      if (scorePenalty > 0) runtime.score = Math.max(0, runtime.score - scorePenalty);
      const isTimeoutErr = /Zeit|Time/i.test(String(userChoiceLabel || ''));
      const explain = forceExplain || shouldExplainErrors('snap', targetEntry, { isWriting: isTypingSnap, isTimeout: isTimeoutErr, forceExplain });
      handleEntryFailure(targetEntry, {
        icon: targetEntry.scene || '🖼️',
        userChoice: plainChoice,
        correctMain,
        correctSub,
        reason,
        speak: targetEntry.kana
      }, explain ? `${targetEntry.de} = ${targetEntry.kana}` : '', lifeCost);

      ($('snapPromptCard') || $('snapCard')).classList.add('anim-shake');

      if (!explain) {
        sfx.waitForSpeechThen(() => {
          if (runtime.lives <= 0) endSession(false);
          else if (runtime.activeGame === 'snap') nextSnapRound();
        }, { minDelayMs: 420, afterEndMs: 160 });
        return;
      }

      showCorrectionModal({
        title: forceExplain ? t('👁️ Vergleich & Lösung', '👁️ Compare & Solution') : t('❌ Vergleich & Korrektur', '❌ Compare & Correction'),
        userChoice: plainChoice,
        userChoiceHtml: diffHtml ? diffHtml.userHtml : '',
        correctMain,
        correctMainHtml: diffHtml ? diffHtml.correctHtml : '',
        correctSub,
        reason,
        speak: targetEntry.kana,
        onContinue: () => {
          if (runtime.lives <= 0) endSession(false);
          else if (runtime.activeGame === 'snap') nextSnapRound();
        }
      });
    }

    /**
     * ============================================================================
     * 18. SPIEL 5: METEOR DEFENSE (STRIKTER POOL)
     * ============================================================================
     */
    const NINJA_STARS = Array.from({ length: 115 }, (_, i) => {
      const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const s3 = Math.sin(i * 419.2 + 71.9) * 43758.5453;
      const rx = s1 - Math.floor(s1);
      const ry = s2 - Math.floor(s2);
      const rr = s3 - Math.floor(s3);
      return {
        x: rx,
        y: ry * 0.68,
        r: 0.45 + rr * 1.15,
        a: 0.25 + rr * 0.72,
        phase: rr * Math.PI * 2
      };
    });

    function renderNinjaMoonlitScene(ts = 0) {
      const canvas = $('ninjaBackdropCanvas');
      const arena = $('meteorArena');
      if (!canvas || !arena) return;
      const cssW = arena.clientWidth || 360;
      const cssH = arena.clientHeight || 220;
      if (cssW <= 0 || cssH <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);

      const W = cssW;
      const H = cssH;
      const timeSec = ts * 0.001;
      const scroll = runtime.ninjaBgScroll || 0;
      const targetScroll = runtime.ninjaBgScrollTarget || 0;
      runtime.ninjaBgScroll = scroll + (targetScroll - scroll) * 0.08;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#03070f');
      skyGrad.addColorStop(0.38, '#081322');
      skyGrad.addColorStop(0.72, '#132539');
      skyGrad.addColorStop(1, '#09111c');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      const moonX = W * 0.49;
      const moonY = H * 0.34;
      const moonR = Math.min(W * 0.145, H * 0.245);

      const skyGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.6, moonX, moonY, Math.max(W, H) * 0.72);
      skyGlow.addColorStop(0, 'rgba(215, 234, 252, 0.30)');
      skyGlow.addColorStop(0.28, 'rgba(130, 175, 218, 0.15)');
      skyGlow.addColorStop(0.62, 'rgba(42, 74, 108, 0.06)');
      skyGlow.addColorStop(1, 'rgba(4, 10, 20, 0)');
      ctx.fillStyle = skyGlow;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < NINJA_STARS.length; i++) {
        const st = NINJA_STARS[i];
        const sx = st.x * W;
        const sy = st.y * H;
        const distMoon = Math.hypot(sx - moonX, sy - moonY);
        if (distMoon < moonR * 1.45) continue;
        const twinkle = 0.68 + 0.32 * Math.sin(timeSec * 1.6 + st.phase);
        const fadeNearMoon = Math.min(1, (distMoon - moonR * 1.45) / (moonR * 1.4));
        ctx.fillStyle = `rgba(226, 238, 255, ${(st.a * twinkle * fadeNearMoon).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.85, moonX, moonY, moonR * 2.45);
      halo.addColorStop(0, 'rgba(241, 248, 255, 0.55)');
      halo.addColorStop(0.35, 'rgba(186, 218, 248, 0.22)');
      halo.addColorStop(0.75, 'rgba(120, 165, 210, 0.06)');
      halo.addColorStop(1, 'rgba(120, 165, 210, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 2.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.clip();

      const discGrad = ctx.createRadialGradient(moonX - moonR * 0.18, moonY - moonR * 0.22, moonR * 0.08, moonX, moonY, moonR);
      discGrad.addColorStop(0, '#ffffff');
      discGrad.addColorStop(0.55, '#eef5fc');
      discGrad.addColorStop(0.86, '#cbd9e8');
      discGrad.addColorStop(1, '#9ab0c7');
      ctx.fillStyle = discGrad;
      ctx.fillRect(moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

      const maria = [
        [-0.32, -0.18, 0.36, 0.26, 0.24],
        [-0.45, 0.14, 0.32, 0.34, 0.22],
        [0.12, -0.24, 0.28, 0.22, 0.23],
        [0.30, -0.02, 0.30, 0.24, 0.25],
        [0.14, 0.16, 0.24, 0.18, 0.19],
        [-0.10, -0.02, 0.20, 0.17, 0.16],
        [0.44, 0.22, 0.20, 0.16, 0.18],
        [-0.22, 0.44, 0.18, 0.13, 0.14]
      ];
      maria.forEach(([ox, oy, rx, ry, alpha]) => {
        const cx = moonX + ox * moonR;
        const cy = moonY + oy * moonR;
        const mg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * moonR);
        mg.addColorStop(0, `rgba(92, 112, 136, ${alpha})`);
        mg.addColorStop(0.62, `rgba(110, 130, 152, ${(alpha * 0.65).toFixed(2)})`);
        mg.addColorStop(1, 'rgba(110, 130, 152, 0)');
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(0, 0, rx * moonR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      const tycho = ctx.createRadialGradient(moonX - moonR * 0.08, moonY + moonR * 0.56, 0, moonX - moonR * 0.08, moonY + moonR * 0.56, moonR * 0.28);
      tycho.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
      tycho.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = tycho;
      ctx.beginPath();
      ctx.arc(moonX - moonR * 0.08, moonY + moonR * 0.56, moonR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const drawCloudBank = (baseX, baseY, scaleX, scaleY, speed, litSide) => {
        const drift = ((timeSec * speed) % (W + 240)) - 120;
        const cx = ((baseX + drift + W + 240) % (W + 240)) - 120;
        const puffs = [
          [-0.65, 0.10, 0.45], [-0.28, -0.06, 0.56], [0.12, -0.02, 0.52],
          [0.52, 0.08, 0.44], [0.82, 0.16, 0.34]
        ];
        puffs.forEach(([px, py, pr]) => {
          const x = cx + px * scaleX;
          const y = baseY + py * scaleY;
          const r = pr * scaleY;
          const cg = ctx.createRadialGradient(x + litSide * r * 0.22, y - r * 0.28, r * 0.08, x, y, r);
          cg.addColorStop(0, 'rgba(192, 214, 236, 0.22)');
          cg.addColorStop(0.42, 'rgba(72, 98, 126, 0.26)');
          cg.addColorStop(0.75, 'rgba(18, 32, 48, 0.44)');
          cg.addColorStop(1, 'rgba(8, 16, 28, 0)');
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(1.65, 0.72);
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      };
      drawCloudBank(W * 0.16, H * 0.47, W * 0.24, H * 0.20, 3.2, 1);
      drawCloudBank(W * 0.78, H * 0.52, W * 0.26, H * 0.19, 2.4, -1);
      drawCloudBank(W * 0.52, H * 0.62, W * 0.34, H * 0.16, 1.8, 0);

      const drawDistantRoofs = (yBase, fillCol, rimCol, parallax, roofList) => {
        const shift = ((runtime.ninjaBgScroll || 0) * parallax) % W;
        for (let rep = -1; rep <= 1; rep++) {
          const ox = rep * W - shift;
          roofList.forEach(([rx, rw, rh, peakOff]) => {
            const x = ox + rx * W;
            const w = rw * W;
            const h = rh * H;
            const y = yBase * H;
            ctx.beginPath();
            ctx.moveTo(x - w * 0.08, y + h * 0.48);
            ctx.quadraticCurveTo(x + w * 0.18, y + h * 0.22, x + w * (0.5 + peakOff), y);
            ctx.quadraticCurveTo(x + w * 0.82, y + h * 0.22, x + w * 1.08, y + h * 0.48);
            ctx.lineTo(x + w * 0.96, y + h * 0.60);
            ctx.lineTo(x + w * 0.96, H);
            ctx.lineTo(x + w * 0.04, H);
            ctx.lineTo(x + w * 0.04, y + h * 0.60);
            ctx.closePath();
            ctx.fillStyle = fillCol;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(x - w * 0.08, y + h * 0.48);
            ctx.quadraticCurveTo(x + w * 0.18, y + h * 0.22, x + w * (0.5 + peakOff), y);
            ctx.quadraticCurveTo(x + w * 0.82, y + h * 0.22, x + w * 1.08, y + h * 0.48);
            ctx.strokeStyle = rimCol;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          });
        }
      };

      drawDistantRoofs(0.61, '#0d1927', 'rgba(175, 202, 228, 0.28)', 0.22, [
        [0.02, 0.26, 0.18, 0], [0.27, 0.22, 0.15, -0.04], [0.49, 0.24, 0.16, 0.03], [0.74, 0.28, 0.20, -0.02]
      ]);

      const fogGrad = ctx.createLinearGradient(0, H * 0.56, 0, H * 0.92);
      fogGrad.addColorStop(0, 'rgba(148, 184, 218, 0)');
      fogGrad.addColorStop(0.55, 'rgba(130, 168, 205, 0.16)');
      fogGrad.addColorStop(1, 'rgba(10, 20, 34, 0.55)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, H * 0.56, W, H * 0.44);

      drawDistantRoofs(0.67, '#08101b', 'rgba(195, 218, 240, 0.34)', 0.48, [
        [0.08, 0.28, 0.17, 0.02], [0.38, 0.24, 0.15, 0], [0.64, 0.32, 0.19, -0.03]
      ]);

      const chasmMist = ctx.createRadialGradient(W * 0.50, H * 0.90, 12, W * 0.50, H * 0.90, W * 0.34);
      chasmMist.addColorStop(0, 'rgba(165, 200, 232, 0.28)');
      chasmMist.addColorStop(0.58, 'rgba(86, 122, 158, 0.12)');
      chasmMist.addColorStop(1, 'rgba(6, 12, 22, 0)');
      ctx.fillStyle = chasmMist;
      ctx.fillRect(W * 0.16, H * 0.58, W * 0.68, H * 0.42);

      // Leuchtende Parabel-Flugbahn über den weiten Abgrund (wächst mit jedem grünen Kana!)
      const activeM = runtime.meteors && runtime.meteors[0];
      const arcProg = runtime.ninjaLandingAnim
        ? runtime.ninjaLandingAnim.arc
        : (activeM ? (activeM.arcProgress || 0.10) : 0);

      const arcPt = (p) => ({
        x: (0.19 + 0.64 * p) * W,
        y: (0.72 - 0.42 * 4 * p * (1 - p)) * H
      });

      ctx.save();
      // Gestrichelte silberne Wunsch-Flugbahn bis zum Zieldach
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.32)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const pt = arcPt(s / 24);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Grüner/Türkiser Leucht-Schweif für bereits richtig getippte Kana
      if (arcProg > 0.02) {
        ctx.setLineDash([]);
        const trailGrad = ctx.createLinearGradient(W * 0.19, 0, W * 0.83, 0);
        trailGrad.addColorStop(0, 'rgba(52, 211, 153, 0.18)');
        trailGrad.addColorStop(0.65, 'rgba(52, 211, 153, 0.78)');
        trailGrad.addColorStop(1, 'rgba(103, 232, 249, 0.96)');
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = Math.max(4, Math.round(arcProg * 28));
        for (let s = 0; s <= steps; s++) {
          const pt = arcPt((s / steps) * Math.min(1, arcProg));
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      ctx.restore();

      const drawKawaraRoof = (isLeft) => {
        // Dächer weit auseinander (0..21% links, 79..100% rechts -> 58% dramatischer Flug-Abgrund unter dem Vollmond!)
        const edgeX = isLeft ? W * 0.21 : W * 0.79;
        const farX = isLeft ? -8 : W + 8;
        const ridgeYFar = isLeft ? H * 0.79 : H * 0.77;
        const ridgeYEdge = isLeft ? H * 0.775 : H * 0.775;
        const eaveTipX = isLeft ? edgeX + 10 : edgeX - 10;
        const eaveTipY = ridgeYEdge - 8;

        ctx.save();
        ctx.beginPath();
        if (isLeft) {
          ctx.moveTo(farX, ridgeYFar);
          ctx.lineTo(edgeX - 4, ridgeYEdge);
          ctx.quadraticCurveTo(edgeX + 4, ridgeYEdge, eaveTipX, eaveTipY);
          ctx.lineTo(edgeX + 3, ridgeYEdge + 12);
          ctx.lineTo(edgeX - 10, H + 4);
          ctx.lineTo(farX, H + 4);
        } else {
          ctx.moveTo(farX, ridgeYFar);
          ctx.lineTo(edgeX + 4, ridgeYEdge);
          ctx.quadraticCurveTo(edgeX - 4, ridgeYEdge, eaveTipX, eaveTipY);
          ctx.lineTo(edgeX - 3, ridgeYEdge + 12);
          ctx.lineTo(edgeX + 10, H + 4);
          ctx.lineTo(farX, H + 4);
        }
        ctx.closePath();

        const roofBody = ctx.createLinearGradient(0, ridgeYEdge - 6, 0, H);
        roofBody.addColorStop(0, '#1e2c3d');
        roofBody.addColorStop(0.28, '#101a28');
        roofBody.addColorStop(0.7, '#070d16');
        roofBody.addColorStop(1, '#03060c');
        ctx.fillStyle = roofBody;
        ctx.fill();
        ctx.clip();

        const cols = 7;
        const span = Math.abs(edgeX - farX);
        const step = span / cols;
        for (let c = 0; c <= cols; c++) {
          const topX = isLeft ? farX + c * step : farX - c * step;
          const botX = isLeft ? topX - 14 : topX + 14;

          ctx.strokeStyle = 'rgba(2, 5, 10, 0.92)';
          ctx.lineWidth = Math.max(2.6, step * 0.24);
          ctx.beginPath();
          ctx.moveTo(topX, ridgeYEdge - 2);
          ctx.lineTo(botX, H + 4);
          ctx.stroke();

          const proximity = Math.max(0.28, 1 - Math.abs(topX - moonX) / (W * 0.72));
          const tileHighlight = ctx.createLinearGradient(topX, ridgeYEdge, botX, H);
          tileHighlight.addColorStop(0, `rgba(226, 240, 255, ${(0.60 * proximity).toFixed(2)})`);
          tileHighlight.addColorStop(0.45, `rgba(148, 178, 208, ${(0.30 * proximity).toFixed(2)})`);
          tileHighlight.addColorStop(1, 'rgba(30, 45, 65, 0.08)');
          ctx.strokeStyle = tileHighlight;
          ctx.lineWidth = Math.max(1.5, step * 0.14);
          ctx.beginPath();
          ctx.moveTo(topX + (isLeft ? 3 : -3), ridgeYEdge + 2);
          ctx.lineTo(botX + (isLeft ? 3 : -3), H + 4);
          ctx.stroke();
        }

        const rows = 4;
        for (let r = 1; r <= rows; r++) {
          const ry = ridgeYEdge + (H - ridgeYEdge) * (r / (rows + 0.4));
          ctx.strokeStyle = 'rgba(2, 5, 10, 0.65)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(farX, ry);
          ctx.lineTo(edgeX + (isLeft ? 10 : -10), ry);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(186, 212, 238, 0.18)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(farX, ry + 1.4);
          ctx.lineTo(edgeX + (isLeft ? 10 : -10), ry + 1.4);
          ctx.stroke();
        }

        ctx.fillStyle = '#0d1623';
        ctx.fillRect(isLeft ? farX : edgeX - 10, ridgeYEdge - 2, span + 18, 6);
        ctx.restore();

        const rimGrad = ctx.createLinearGradient(farX, 0, eaveTipX, 0);
        rimGrad.addColorStop(0, 'rgba(148, 178, 208, 0.35)');
        rimGrad.addColorStop(0.65, 'rgba(218, 234, 250, 0.80)');
        rimGrad.addColorStop(1, 'rgba(248, 252, 255, 0.96)');
        ctx.strokeStyle = rimGrad;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(farX, ridgeYFar);
        ctx.lineTo(edgeX + (isLeft ? -4 : 4), ridgeYEdge);
        ctx.quadraticCurveTo(edgeX + (isLeft ? 4 : -4), ridgeYEdge, eaveTipX, eaveTipY);
        ctx.stroke();

        ctx.fillStyle = '#080e18';
        ctx.strokeStyle = 'rgba(226, 240, 255, 0.82)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(eaveTipX, eaveTipY + 1, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };

      drawKawaraRoof(true);
      drawKawaraRoof(false);
      ctx.restore();
    }

    function positionAirborneNinja(arcProgress, fallRatio) {
      const ninja = $('ninjaRunner');
      const arena = $('meteorArena');
      if (!ninja || !arena) return;
      const W = arena.clientWidth || 360;
      const H = arena.clientHeight || 220;
      const p = Math.max(0, Math.min(1, arcProgress));
      const xPct = 19 + 64 * p;
      const idealYPct = 72 - 42 * 4 * p * (1 - p);
      // Schwerkraft zieht den Ninja bei Zeitablauf langsam nach unten in den Nebel-Abgrund!
      const dropPct = Math.max(0, fallRatio) * 44;
      const yPct = Math.min(96, idealYPct + dropPct);
      // Neigung folgt natürlich der Flugparabel + leichtes Absinken bei Gefahr
      const slopeDeg = (p - 0.5) * 34 + Math.max(0, fallRatio) * 24;
      ninja.style.left = `${xPct.toFixed(1)}%`;
      ninja.style.top = `${yPct.toFixed(1)}%`;
      ninja.style.transform = `translate(-50%, -58%) rotate(${slopeDeg.toFixed(1)}deg)`;
    }

    function spawnNinjaBoostFx(arcProgress, fallRatio) {
      const arena = $('meteorArena');
      if (!arena) return;
      const p = Math.max(0, Math.min(1, arcProgress));
      const xPct = 19 + 64 * p;
      const yPct = Math.min(92, (72 - 42 * 4 * p * (1 - p)) + Math.max(0, fallRatio) * 44);
      const ring = document.createElement('div');
      ring.className = 'ninja-boost-fx';
      ring.style.left = `${xPct.toFixed(1)}%`;
      ring.style.top = `${yPct.toFixed(1)}%`;
      arena.appendChild(ring);
      setTimeout(() => ring.remove(), 440);
    }

    function launchMeteor(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'meteor';
      runtime.setupGame = 'meteor';
      let pool = buildSessionPool(forcedList);
      if (!runtime.tutorContext && activeMeteorLength() === 'short') {
        const short5 = pool.filter(e => tokenizeKanaWord(normalizeKana(e.kana)).length <= 5);
        if (short5.length >= 3) {
          pool = short5;
        } else {
          const short6 = pool.filter(e => tokenizeKanaWord(normalizeKana(e.kana)).length <= 6);
          if (short6.length >= 2) pool = short6;
        }
      }
      runtime.sessionPool = pool;
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.meteorLastSpawnX = null;
      runtime.ninjaBgScroll = 0;
      runtime.ninjaBgScrollTarget = 0;
      runtime.ninjaLandingAnim = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? ((runtime.tutorContext.overrides && runtime.tutorContext.overrides.goalCount) || Math.min(7, Math.max(5, runtime.sessionPool.length)))
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      if (!isTutorQuietAudio()) sfx.prefetchEntries(runtime.sessionPool, false);
      runtime.recentIds = [];
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.meteors = []; runtime.meteorWave = 1; runtime.meteorBlasted = 0;
      runtime.meteorLastTs = 0; runtime.meteorSpawnTs = performance.now();

      $('meteorArena').querySelectorAll('.meteor-item').forEach(el => el.remove());
      if ($('meteorSvg')) $('meteorSvg').classList.add('hidden');

      syncInputModeUi();
      showOnlyView('gameMeteor');
      updateHud();

      const ninja = $('ninjaRunner');
      if (ninja) {
        ninja.classList.remove('ninja-jumping', 'ninja-falling', 'ninja-running');
        ninja.classList.add('ninja-airborne');
      }
      renderNinjaMoonlitScene(performance.now());
      $('meteorWaveLabel').textContent = `${runtime.meteorWave}`;
      $('meteorStatusLabel').textContent = t('Tippe zum Fliegen!', 'Type to soar!');

      const inp = $('meteorInput');
      inp.value = '';
      $('meteorBuffer').textContent = '—';
      if (store.settings.inputMode === 'jp') {
        inp.focus();
        requestAnimationFrame(() => inp.focus());
      }

      runtime.meteorOn = true;
      spawnMeteorEntity();
      runtime.meteorSpawnTs = performance.now();
      runtime.meteorRaf = requestAnimationFrame(stepMeteorLoop);
    }

    function spawnMeteorEntity() {
      if (!runtime.meteorOn) return;
      const arena = $('meteorArena');
      arena.querySelectorAll('.meteor-item').forEach(el => el.remove());
      runtime.meteors = [];
      runtime.ninjaLandingAnim = null;
      const w = arena.clientWidth || 320;
      const entry = nextEntryFromPool(new Set());
      const pDisp = activePromptDisplay();

      // Prominente zentrierte Mondlicht-Tafel oben in der Arena (sofort im Blickfeld!)
      const el = document.createElement('div');
      el.className = 'meteor-item anim-pop absolute left-1/2 -translate-x-1/2 top-7 rounded-2xl bg-slate-950/90 backdrop-blur-sm border-2 border-cyan-300/60 px-4 py-2 text-center shadow-[0_10px_28px_rgba(0,0,0,0.8)] z-20 max-w-[82%] min-w-[140px]';

      const ov = (runtime.tutorContext && runtime.tutorContext.overrides) || {};
      let labelHtml = '';
      let isKanjiOnlyPrompt = false;
      const meteorTextCls = (str, isJp = false) => {
        const l = [...String(str || '')].length;
        if (isJp) return l <= 3 ? 'text-2xl sm:text-3xl' : (l <= 6 ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg');
        return l <= 12 ? 'text-lg sm:text-xl' : (l <= 22 ? 'text-base sm:text-lg' : 'text-xs sm:text-sm');
      };
      // Strikte Regel für Ninja-Springen: Kanji-Prompt NUR wenn echter Kanji-Anteil (kein bloßes Kana-Abtippen!)
      const isStrongKanjiPrompt = (e) => {
        if (!hasDistinctKanji(e)) return false;
        const kStr = String(e.kanji || '').trim();
        const kChars = extractKanjiChars(kStr);
        const totalChars = [...kStr].length || 1;
        return kChars.length >= 2 || (kChars.length / totalChars) >= 0.45;
      };
      if (ov.meteorMixed || (!runtime.tutorContext && activeJpDisplay() === 'kanji')) {
        const variants = isStrongKanjiPrompt(entry) ? ['meaning', 'kanji'] : ['meaning'];
        const picked = variants[Math.floor(Math.random() * variants.length)];
        if (picked === 'kanji') {
          isKanjiOnlyPrompt = true;
          labelHtml = `<span class="jp ${meteorTextCls(entry.kanji, true)} font-black text-amber-200 leading-tight">${escapeHtml(entry.kanji)}</span>`;
        } else {
          const txt = store.settings.lang === 'en' ? entry.en : entry.de;
          labelHtml = `<span class="${meteorTextCls(txt, false)} font-black text-white leading-tight">${escapeHtml(txt)}</span>`;
        }
      } else {
        const txt = pDisp === 'de' ? entry.de : (pDisp === 'en' ? entry.en : (store.settings.lang === 'en' ? entry.en : entry.de));
        labelHtml = pDisp === 'visual'
          ? `<span class="text-3xl leading-none">${escapeHtml(entry.scene || '')}</span>`
          : (pDisp === 'de' || pDisp === 'en')
            ? `<span class="${meteorTextCls(txt, false)} font-black text-white leading-tight">${escapeHtml(txt)}</span>`
            : `${entry.scene ? `<span class="text-lg leading-none">${escapeHtml(entry.scene)}</span>` : ''}<span class="${meteorTextCls(txt, false)} font-black text-white leading-tight">${escapeHtml(txt)}</span>`;
      }

      el.innerHTML = `
        <div class="flex items-center justify-center gap-2 flex-wrap">${labelHtml}</div>
        <div class="m-prog jp text-sm font-black text-emerald-300 leading-tight min-h-[18px] mt-0.5"></div>
      `;

      // Gesuchtes Wort (DE/EN) einmal ansagen – verrät die japanische Lösung nie!
      if (!isKanjiOnlyPrompt && pDisp !== 'visual') {
        sfx.speakPrompt(entry);
      }

      // Fall-Tempo in der Luft (längere Wörter geben spürbar mehr Zeit + 1,1s Lese-Ansage vor Fallbeginn!)
      const mult = activeMeteorSpeed() || 1.0;
      const tokLen = Math.max(1, tokenizeKanaWord(normalizeKana(entry.kana)).length);
      const lenFactor = tokLen <= 3 ? 1.0 : (tokLen <= 5 ? 0.72 : (tokLen <= 7 ? 0.54 : 0.42));
      const warmupFactor = runtime.meteorBlasted < 2 ? 0.76 : (runtime.meteorBlasted < 4 ? 0.88 : 1.0);
      const waveBonus = activeMeteorProgression() === 'constant' ? 0 : Math.min((runtime.meteorWave - 1) * 0.018, 0.10);
      const fallSpeed = Math.max(0.065, (0.125 + waveBonus) * mult * lenFactor * warmupFactor);

      const ninja = $('ninjaRunner');
      if (ninja) {
        ninja.classList.remove('ninja-jumping', 'ninja-falling', 'ninja-running');
        ninja.classList.add('ninja-airborne');
      }

      const item = {
        entry,
        el,
        totalTokens: tokLen,
        maxMatchedTokens: 0,
        arcProgress: 0.06,
        targetArc: 0.12,
        fallRatio: 0,
        fallSpeed,
        graceMs: 1100,
        x: w * 0.68,
        y: 40,
        width: 120,
        spawnedAt: Date.now(),
        usedHint: false
      };
      positionAirborneNinja(item.arcProgress, 0);
      arena.appendChild(el);
      runtime.meteors.push(item);
    }

    function blastMeteor(m) {
      const arena = $('meteorArena');
      runtime.ninjaBgScrollTarget = (runtime.ninjaBgScrollTarget || 0) + 110;

      const speedSvg = $('meteorSvg');
      if (speedSvg) {
        speedSvg.classList.remove('hidden', 'ninja-speed-fx');
        void speedSvg.offsetWidth;
        speedSvg.classList.add('ninja-speed-fx');
        setTimeout(() => { speedSvg.classList.add('hidden'); speedSvg.classList.remove('ninja-speed-fx'); }, 480);
      }

      // Sanfter Ziel-Landeflug auf das rechte Kawara-Ziegeldach (arc -> 1.0, fallRatio -> 0)!
      runtime.ninjaLandingAnim = {
        startArc: m ? (m.arcProgress || 0.72) : 0.72,
        startFall: m ? (m.fallRatio || 0) : 0,
        arc: m ? (m.arcProgress || 0.72) : 0.72,
        startedAt: performance.now(),
        duration: 420
      };
      spawnNinjaBoostFx(0.88, 0);

      setTimeout(() => {
        if (!arena) return;
        const dust = document.createElement('div');
        dust.className = 'ninja-dust-fx absolute bottom-[21%] right-[12%] w-10 h-3.5 rounded-full bg-slate-200/70 blur-[2px] pointer-events-none z-20';
        arena.appendChild(dust);
        setTimeout(() => dust.remove(), 460);
      }, 300);

      const badge = document.createElement('div');
      badge.className = 'float-badge text-emerald-300 text-sm jp';
      badge.textContent = activeJpDisplay() === 'kanji' ? (m.entry.kanji || m.entry.kana) : m.entry.kana;
      badge.style.left = '76%';
      badge.style.top = '52%';
      arena.appendChild(badge);
      setTimeout(() => badge.remove(), 550);
    }

    function checkMeteorAnswerNow(fromSubmit = false, fromCompositionEnd = false) {
      if (!runtime.meteorOn || runtime.correctionOpen) return;
      const inp = $('meteorInput');
      const isJpMode = store.settings.inputMode === 'jp';

      if (!isJpMode && !runtime.isComposing) {
        const { kana, buffer } = convertRomajiStream(inp.value);
        if (fromSubmit && buffer === 'n') {
          inp.value = kana + 'ん';
          $('meteorBuffer').textContent = '—';
        } else {
          inp.value = kana + buffer;
          $('meteorBuffer').textContent = buffer || '—';
        }
      }

      const rawVal = inp.value.trim();
      let locked = null;

      for (let i = 0; i < runtime.meteors.length; i++) {
        const m = runtime.meteors[i];
        const prog = m.el.querySelector('.m-prog');

        if (rawVal.length > 0 && matchesJapanesePrefix(rawVal, m.entry)) {
          locked = m;
          m.el.classList.add('is-locked', 'border-emerald-400', 'bg-emerald-950/75');
          const targetStr = (m.entry.kanji && m.entry.kanji.startsWith(rawVal)) ? m.entry.kanji : normalizeKana(m.entry.kana);
          const curLen = normalizeKana(rawVal).length;
          prog.textContent = rawVal + '・'.repeat(Math.max(0, targetStr.length - curLen));

          // Jedes richtig getippte grüne Kana steuert den Ninja weiter auf der idealen Flugbahn über den Mond!
          const matchedToks = Math.min(m.totalTokens || 1, tokenizeKanaWord(normalizeKana(rawVal)).length);
          const frac = matchedToks / Math.max(1, m.totalTokens || 1);
          m.targetArc = 0.12 + frac * 0.76;
          if (matchedToks > (m.maxMatchedTokens || 0)) {
            m.maxMatchedTokens = matchedToks;
            m.fallRatio = Math.max(0, (m.fallRatio || 0) - 0.16);
            spawnNinjaBoostFx(m.arcProgress || m.targetArc, m.fallRatio);
            if (!matchesJapaneseAnswer(rawVal, m.entry)) sfx.ninjaRoofStep();
          }

          if (matchesJapaneseAnswer(rawVal, m.entry)) {
            blastMeteor(m);
            m.el.remove();
            runtime.meteors.splice(i, 1);
            inp.value = '';
            $('meteorBuffer').textContent = '—';
            $('meteorStatusLabel').textContent = `${m.entry.kana} ✓`;

            runtime.promptShownAt = m.spawnedAt;
            runtime.meteorBlasted++;
            runtime.meteorWave = 1 + Math.floor(runtime.meteorBlasted / 5);
            $('meteorWaveLabel').textContent = `${runtime.meteorWave}`;
            handleEntrySuccess(m.entry, 25, 4200, '', Boolean(m.usedHint));
            // Bewusst KEINE Sprachausgabe bei Meteor Defense, damit nichts beim Tippen ablenkt!

            const meteorGoal = (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.goalCount) || Math.min(7, Math.max(5, runtime.sessionPool.length));
            if (runtime.tutorContext && runtime.meteorBlasted >= meteorGoal) {
              sfx.waitForSpeechThen(() => { if (runtime.activeGame === 'meteor') endSession(true); }, { minDelayMs: 540, afterEndMs: 180 });
              return;
            }
            if (!runtime.tutorContext && runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) {
              sfx.waitForSpeechThen(() => { if (runtime.activeGame === 'meteor') endSession(true); }, { minDelayMs: 450, afterEndMs: 180 });
              return;
            }
            if (runtime.meteors.length === 0) {
              sfx.waitForSpeechThen(() => {
                if (runtime.meteorOn && runtime.activeGame === 'meteor' && runtime.meteors.length === 0) {
                  spawnMeteorEntity();
                  runtime.meteorSpawnTs = performance.now();
                }
              }, { minDelayMs: 540, afterEndMs: 180 });
            }
            return;
          }
        } else {
          m.el.classList.remove('is-locked', 'border-emerald-400', 'bg-emerald-950/75');
          prog.textContent = '';
          // Bei falschem Zeichen verliert der Ninja etwas Höhe!
          if (rawVal.length > 0 && !/[a-zA-Z]$/.test(rawVal)) {
            m.fallRatio = Math.min(0.96, (m.fallRatio || 0) + 0.08);
          }
        }
      }

      // Automatisch leeren, wenn abgeschlossene Eingabe (Enter oder JP-IME-Bestätigung) zu keinem Ziel passt!
      if (!locked && rawVal.length > 0 && (fromSubmit || fromCompositionEnd)) {
        if (runtime.meteors[0]) {
          runtime.meteors[0].fallRatio = Math.min(0.98, (runtime.meteors[0].fallRatio || 0) + 0.14);
        }
        const snapshot = inp.value;
        $('meteorStatusLabel').textContent = 'Passt nicht – neu tippen';
        setTimeout(() => {
          if (runtime.activeGame === 'meteor' && $('meteorInput').value === snapshot) {
            $('meteorInput').value = '';
            $('meteorBuffer').textContent = '—';
          }
        }, 160);
        return;
      }

      $('meteorStatusLabel').textContent = locked ? (locked.entry.en || locked.entry.de) : t('Ziel erfassen!', 'Lock target!');
    }

    function useMeteorHint() {
      if (runtime.activeGame !== 'meteor' || !runtime.meteorOn || runtime.correctionOpen || runtime.meteors.length === 0) return;
      sfx.unlock();
      const inp = $('meteorInput');
      const rawVal = inp.value.trim();

      let target = rawVal ? runtime.meteors.find(m => matchesJapanesePrefix(rawVal, m.entry)) : null;
      if (!target) {
        target = runtime.meteors.reduce((low, cur) => (cur.y > low.y ? cur : low), runtime.meteors[0]);
      }
      if (!target) return;

      const { revealed, addedToken } = computeNextKanaHint(inp.value, target.entry);
      target.usedHint = true;
      if (runtime.tutorContext) markTutorWeakWord(target.entry);
      runtime.lives = Math.max(0, Math.round((runtime.lives - 0.5) * 2) / 2);
      runtime.score = Math.max(0, runtime.score - 10);
      updateHud();
      sfx.beep(440, 620, 0.1, 'sine', 0.14);
      showHintToast(`💡 +${addedToken}  −0,5 ❤️  −10 Pkt`);

      if (runtime.lives <= 0) {
        endSession(false);
        return;
      }

      inp.value = revealed;
      $('meteorBuffer').textContent = '—';
      checkMeteorAnswerNow(false);
    }

    function stepMeteorLoop(ts) {
      if (!runtime.meteorOn) return;
      renderNinjaMoonlitScene(ts);
      if (runtime.correctionOpen) { runtime.meteorLastTs = ts; runtime.meteorRaf = requestAnimationFrame(stepMeteorLoop); return; }
      if (!runtime.meteorLastTs) runtime.meteorLastTs = ts;
      const dt = Math.min((ts - runtime.meteorLastTs) / 1000, 0.05);
      runtime.meteorLastTs = ts;

      const ninja = $('ninjaRunner');
      // Lande-Animation nach vollständigem Wort: Ninja gleitet elegant auf das rechte Ziegeldach!
      if (runtime.ninjaLandingAnim) {
        const la = runtime.ninjaLandingAnim;
        const p = Math.min(1, (ts - la.startedAt) / la.duration);
        const eased = 1 - Math.pow(1 - p, 3);
        la.arc = la.startArc + (1.0 - la.startArc) * eased;
        const curFall = la.startFall * (1 - eased);
        positionAirborneNinja(la.arc, curFall);
        if (p >= 1) runtime.ninjaLandingAnim = null;
      }

      for (let i = runtime.meteors.length - 1; i >= 0; i--) {
        const m = runtime.meteors[i];
        // Weiches Gleiten auf die durch grüne Kana vorgegebene Flugposition + 1,1s Lese-Gnadenfrist vor Schwerkraft!
        m.arcProgress = (m.arcProgress || 0.06) + ((m.targetArc || 0.12) - (m.arcProgress || 0.06)) * Math.min(1, dt * 8.5);
        if ((m.graceMs || 0) > 0) {
          m.graceMs = Math.max(0, m.graceMs - dt * 1000);
        } else {
          m.fallRatio = (m.fallRatio || 0) + (m.fallSpeed || 0.11) * dt;
        }
        if (ninja && !ninja.classList.contains('ninja-falling')) {
          positionAirborneNinja(m.arcProgress, m.fallRatio);
        }

        // Zeit abgelaufen -> Ninja stürzt in den Nebel-Abgrund!
        if (m.fallRatio >= 1.0) {
          m.el.remove();
          runtime.meteors.splice(i, 1);

          if (ninja) {
            ninja.classList.remove('ninja-jumping', 'ninja-falling', 'ninja-running', 'ninja-airborne');
            void ninja.offsetWidth;
            ninja.classList.add('ninja-falling');
            setTimeout(() => {
              ninja.classList.remove('ninja-falling');
              ninja.classList.add('ninja-airborne');
              positionAirborneNinja(0.08, 0);
            }, 640);
          }
          sfx.ninjaFall();

          const typedSoFar = $('meteorInput').value.trim();
          const stillMatchesRemaining = typedSoFar && runtime.meteors.some(rem => matchesJapanesePrefix(typedSoFar, rem.entry));
          if (!stillMatchesRemaining) {
            $('meteorInput').value = '';
            $('meteorBuffer').textContent = '—';
          }
          const userChoice = typedSoFar ? `Vom Dach gefallen (Eingabe: „${typedSoFar}“)` : 'Zu langsam – vom Dach gefallen';
          const kanaOnlyMode = activeJpDisplay() === 'kana';
          const correctMain = kanaOnlyMode
            ? m.entry.kana
            : `${m.entry.kanji || m.entry.kana}${m.entry.kanji && m.entry.kanji !== m.entry.kana ? ` (${m.entry.kana})` : ''}`;
          const correctSub = `${m.entry.de} • ${m.entry.en} • ${m.entry.romaji}`;
          const reason = m.entry.bridge || `${m.entry.kana} (${m.entry.romaji}) bedeutet „${m.entry.de}“.`;

          const explain = shouldExplainErrors('meteor', m.entry, { isTimeout: true, isWriting: true });
          handleEntryFailure(m.entry, {
            icon: m.entry.scene || '',
            userChoice,
            correctMain,
            correctSub,
            reason,
            speak: m.entry.kana
          }, explain ? `${m.entry.de} = ${m.entry.kana}` : '');
          $('meteorStatusLabel').textContent = `${m.entry.de} = ${m.entry.kana}`;

          if (!explain) {
            if (runtime.lives <= 0) { endSession(false); return; }
            if (runtime.meteors.length === 0) setTimeout(() => { if (runtime.meteorOn && runtime.meteors.length === 0) spawnMeteorEntity(); }, 550);
            break;
          }

          const meteorDiff = buildKanaComparisonHtml(typedSoFar, m.entry, kanaOnlyMode);
          showCorrectionModal({
            title: t('Dach verpasst – Vergleich', 'Missed the roof – Compare'),
            userChoice,
            userChoiceHtml: meteorDiff.userHtml,
            correctMain,
            correctMainHtml: meteorDiff.correctHtml,
            correctSub,
            reason,
            speak: m.entry.kana,
            onContinue: () => {
              if (runtime.lives <= 0) endSession(false);
              else if (runtime.activeGame === 'meteor') {
                runtime.meteorLastTs = 0;
                $('meteorInput').value = '';
                $('meteorBuffer').textContent = '—';
                if (store.settings.inputMode === 'jp') $('meteorInput').focus();
                if (runtime.meteors.length === 0) spawnMeteorEntity();
              }
            }
          });
          break;
        }
      }
      runtime.meteorRaf = requestAnimationFrame(stepMeteorLoop);
    }

    /**
     * ============================================================================
     * 18b. SPIEL 6: BAMBUSWALD (KANA-SILBEN ZUSAMMENBAUEN)
     * ============================================================================
     */
    function launchBamboo(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'bamboo';
      runtime.setupGame = 'bamboo';
      runtime.sessionPool = buildSessionPool(forcedList);
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? runtime.sessionPool.length
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      if (!isTutorQuietAudio()) sfx.prefetchEntries(runtime.sessionPool, false);
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.bamQueue = runtime.tutorContext ? shuffleCopy(runtime.sessionPool) : [];
      runtime.bamLock = false;
      runtime.bamTarget = null;
      runtime.bamTokens = [];
      runtime.bamPicked = [];
      runtime.bamTiles = [];
      runtime.bamHintsUsed = 0;

      showOnlyView('gameBamboo');
      updateHud();
      nextBambooRound();
    }

    function nextBambooRound() {
      if (runtime.activeGame !== 'bamboo') return;
      if (runtime.tutorContext) {
        if (runtime.bamQueue.length === 0) { endSession(true); return; }
        runtime.bamTarget = runtime.bamQueue.shift();
      } else {
        if (runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) { endSession(true); return; }
        runtime.bamTarget = nextEntryFromPool();
      }
      if (!runtime.bamTarget) { endSession(true); return; }

      const e = runtime.bamTarget;
      runtime.bamLock = false;
      runtime.bamHintsUsed = 0;
      runtime.bamTokens = tokenizeKanaWord(String(e.kana || '').trim());
      runtime.bamPicked = [];
      runtime.promptShownAt = Date.now();

      // Ablenker-Kana aus anderen Pool-Wörtern (je nach Schwierigkeit 2–4 extra Silben)
      const diff = activeDifficulty();
      const extraCount = diff === 'easy' ? 2 : (diff === 'hard' ? 4 : 3);
      const targetNormSet = new Set(runtime.bamTokens.map(normalizeKana));
      const poolKana = [];
      getDistractorPool().forEach(item => {
        if (item.id === e.id) return;
        tokenizeKanaWord(String(item.kana || '').trim()).forEach(tok => {
          if (!targetNormSet.has(normalizeKana(tok))) poolKana.push(tok);
        });
      });
      const fallbackKana = ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'た', 'ち', 'て', 'と', 'な', 'に', 'の', 'は', 'ま', 'み', 'め', 'も', 'ら', 'り', 'る', 'ん'];
      const distractors = [];
      const shuffledPoolKana = shuffleCopy(poolKana);
      for (const tok of shuffledPoolKana) {
        if (distractors.length >= extraCount) break;
        if (!distractors.includes(tok)) distractors.push(tok);
      }
      for (const tok of shuffleCopy(fallbackKana)) {
        if (distractors.length >= extraCount) break;
        if (!targetNormSet.has(normalizeKana(tok)) && !distractors.includes(tok)) distractors.push(tok);
      }

      const rawTiles = [
        ...runtime.bamTokens.map((tok, i) => ({ id: `t_${i}`, tok, used: false })),
        ...distractors.map((tok, i) => ({ id: `d_${i}`, tok, used: false }))
      ];
      runtime.bamTiles = shuffleCopy(rawTiles);

      const pDisp = activePromptDisplay();
      $('bamEmoji').textContent = (pDisp === 'de' || pDisp === 'en') ? '' : (e.scene || '');
      $('bamEmoji').classList.toggle('hidden', !$('bamEmoji').textContent);
      setFittedBoardText($('bamPromptText'), pDisp === 'visual' ? '' : getMeaningForPrompt(e, pDisp), false);
      $('bamSubText').textContent = `${runtime.bamTokens.length} ${t('Bambusrinnen fürs Reisfeld legen', 'bamboo troughs to water the rice paddy')}`;
      $('bamAudioBtn').onclick = () => { sfx.unlock(); sfx.speakPrompt(e, true); };
      const bamCard = $('bamPromptCard');
      if (bamCard) {
        bamCard.classList.remove('anim-pop');
        void bamCard.offsetWidth;
        bamCard.classList.add('anim-pop');
      }
      if (pDisp !== 'visual') sfx.speakPrompt(e);
      if ($('bamPipeChannel')) $('bamPipeChannel').classList.remove('is-flowing');
      if ($('bamPaddyWater1')) $('bamPaddyWater1').setAttribute('fill-opacity', '0.10');
      if ($('bamPaddyWater2')) $('bamPaddyWater2').setAttribute('fill-opacity', '0.06');
      if ($('bamRiceStalks')) {
        $('bamRiceStalks').setAttribute('stroke', '#65A30D');
        $('bamRiceStalks').setAttribute('opacity', '0.42');
      }
      if ($('bamBasinSplash')) $('bamBasinSplash').setAttribute('opacity', '0');
      if ($('bamBasinOut')) $('bamBasinOut').classList.remove('scale-105');

      renderBambooBoard();
      updateHud();
    }

    function renderBambooBoard() {
      const slotsEl = $('bamSlots');
      const tilesEl = $('bamTiles');
      const svgEl = $('bamWaterSvg');
      if (!slotsEl || !tilesEl || !svgEl) return;

      const n = Math.max(1, runtime.bamTokens.length);
      const pickedLen = runtime.bamPicked.length;
      const isComplete = pickedLen >= n;
      const W = 180;
      const H = 260;

      // Jede Kana-Silbe ist eine halboffene schräge Bambusrinne (Kakehi), die im Zickzack bergab
      // Wasser direkt in die nächste offene Bambusrinne darunter gießt -> unten ins Reisfeld!
      const topPad = 18;
      const botPad = 16;
      const stepY = (H - topPad - botPad) / n;
      const troughHalfDx = 42;
      const troughDy = Math.min(20, Math.max(11, stepY * 0.36));

      const segs = [];
      for (let i = 0; i < n; i++) {
        const dir = i % 2 === 0 ? 1 : -1; // 1 = links oben -> rechts unten, -1 = rechts oben -> links unten
        const cy = topPad + (i + 0.5) * stepY;
        const cx = dir === 1 ? 86 : 94;
        const x1 = cx - dir * troughHalfDx;
        const y1 = cy - troughDy * 0.5;
        const x2 = cx + dir * troughHalfDx;
        const y2 = cy + troughDy * 0.5;
        segs.push({ i, dir, x1, y1, x2, y2, cx, cy });
      }

      let svgParts = [];

      // 1. Bergquelle oben links gießt klares Wasser in den Start der 1. Bambusrinne!
      const s0 = segs[0];
      svgParts.push(`
        <path d="M 38 0 Q ${(38 + s0.x1) / 2} ${s0.y1 * 0.5} ${s0.x1 + 5} ${s0.y1}" stroke="#38BDF8" stroke-width="5.5" stroke-linecap="round" fill="none" opacity="0.88"/>
        <path d="M 38 0 Q ${(38 + s0.x1) / 2} ${s0.y1 * 0.5} ${s0.x1 + 5} ${s0.y1}" stroke="#E0F2FE" stroke-width="2.2" stroke-linecap="round" fill="none" class="bam-svg-water-dash"/>
      `);

      // 2. Bambus-Stützpfosten + halboffene Bambusrinnen + Schnur-Knoten + Wasserfall zur nächsten Rinne!
      segs.forEach((s, idx) => {
        const filled = idx < pickedLen;
        const isNext = idx === pickedLen;
        const angle = Math.atan2(s.y2 - s.y1, s.x2 - s.x1) * 180 / Math.PI;
        const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);

        if (filled) {
          // Stütz-Bambuspfahl unter der Rinne
          svgParts.push(`<line x1="${s.cx}" y1="${s.cy + 6}" x2="${s.cx}" y2="${Math.min(H, s.cy + 26)}" stroke="#57534E" stroke-width="3.2" stroke-linecap="round" opacity="0.55"/>`);
          // Halboffene aufgeschnittene Bambusrinne (Außenrinde + ausgehöhlter Innenkanal + Bambusknoten + grüne Schnur)
          svgParts.push(`
            <g transform="translate(${s.cx} ${s.cy}) rotate(${angle})">
              <!-- Äußere grüne Bambuswand (Schatten & Tiefe) -->
              <rect x="${-len / 2 - 4}" y="-9" width="${len + 8}" height="18" rx="7" fill="#3F6212" stroke="#1A2E05" stroke-width="1.6"/>
              <!-- Offener ausgehöhlter Innenkanal (helles Bambusholz) -->
              <rect x="${-len / 2 - 1}" y="-6" width="${len + 2}" height="11" rx="4.5" fill="#D9F99D" opacity="0.35"/>
              <rect x="${-len / 2 - 1}" y="-5" width="${len + 2}" height="9" rx="4" fill="#92400E" opacity="0.55"/>
              <!-- Bambus-Knotenring + grüne Wickelschnur (wie im Foto!) -->
              <line x1="${-len * 0.22}" y1="-9" x2="${-len * 0.22}" y2="9" stroke="#15803D" stroke-width="2.6"/>
              <line x1="${len * 0.26}" y1="-9" x2="${len * 0.26}" y2="9" stroke="#15803D" stroke-width="2.6"/>
              <!-- Klares fließendes Wasser im offenen Kanal -->
              <line x1="${-len / 2 + 2}" y1="0" x2="${len / 2 + 2}" y2="0" stroke="#0EA5E9" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
              <line x1="${-len / 2 + 2}" y1="0" x2="${len / 2 + 2}" y2="0" stroke="#E0F2FE" stroke-width="2.6" stroke-linecap="round" class="bam-svg-water-dash"/>
              <!-- Schräg abgeschnittene Ausguss-Lippe -->
              <ellipse cx="${len / 2 + 2}" cy="0" rx="3.2" ry="6.5" fill="#FEF08A" stroke="#365314" stroke-width="1.2"/>
              <ellipse cx="${len / 2 + 2}" cy="0" rx="2" ry="4.2" fill="#38BDF8"/>
            </g>
          `);

          // Wasserfall vom Ende dieser Rinne hinunter in die nächste Rinne (oder unten direkt ins Reisfeld!)
          if (idx < n - 1) {
            const nxt = segs[idx + 1];
            const pourEndX = idx + 1 < pickedLen ? (nxt.x1 + (nxt.dir * 8)) : (s.x2 + s.dir * 6);
            const pourEndY = idx + 1 < pickedLen ? nxt.y1 : Math.min(H - 6, s.y2 + 24);
            const ctrlX = s.x2 + s.dir * 12;
            const ctrlY = (s.y2 + pourEndY) / 2;
            svgParts.push(`
              <path d="M ${s.x2} ${s.y2 + 1} Q ${ctrlX} ${ctrlY} ${pourEndX} ${pourEndY}" stroke="#38BDF8" stroke-width="5.2" stroke-linecap="round" fill="none" opacity="0.92"/>
              <path d="M ${s.x2} ${s.y2 + 1} Q ${ctrlX} ${ctrlY} ${pourEndX} ${pourEndY}" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" fill="none" class="bam-svg-water-dash"/>
            `);
          } else {
            // Letzte Rinne gießt vollen Wasserstrahl direkt ins Reisfeld darunter!
            svgParts.push(`
              <path d="M ${s.x2} ${s.y2 + 1} Q ${s.x2 + s.dir * 6} ${(s.y2 + H) / 2} ${90} ${H}" stroke="#38BDF8" stroke-width="6.5" stroke-linecap="round" fill="none"/>
              <path d="M ${s.x2} ${s.y2 + 1} Q ${s.x2 + s.dir * 6} ${(s.y2 + H) / 2} ${90} ${H}" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" fill="none" class="bam-svg-water-dash"/>
            `);
          }
        } else {
          // Noch offener Platzhalter für die nächste Bambusrinne
          const strokeCol = isNext ? '#0284C7' : '#16A34A';
          const fillCol = isNext ? 'rgba(56,189,248,0.16)' : 'rgba(22,163,74,0.09)';
          svgParts.push(`
            <g transform="translate(${s.cx} ${s.cy}) rotate(${angle})">
              <rect x="${-len / 2 - 2}" y="-8" width="${len + 4}" height="16" rx="6" fill="${fillCol}" stroke="${strokeCol}" stroke-width="${isNext ? 2 : 1.5}" stroke-dasharray="5 4"/>
            </g>
          `);
        }
      });

      svgEl.innerHTML = svgParts.join('');

      // Reisfeld-Bewässerung stufenweise mit jedem verlegten Bambus-Trog leicht anfeuchten!
      const ratio = pickedLen / n;
      if (!isComplete) {
        if ($('bamPaddyWater1')) $('bamPaddyWater1').setAttribute('fill-opacity', (0.10 + ratio * 0.32).toFixed(2));
        if ($('bamPaddyWater2')) $('bamPaddyWater2').setAttribute('fill-opacity', (0.06 + ratio * 0.20).toFixed(2));
      }

      // Kana-Plaketten sauber auf jeder Bambusrinne platzieren
      slotsEl.innerHTML = '';
      segs.forEach((s, idx) => {
        const filled = idx < pickedLen;
        const isNext = idx === pickedLen;
        const badge = document.createElement('div');
        badge.className = `bam-trough-badge jp font-black ${
          filled ? 'is-filled text-base anim-pop' : (isNext ? 'is-next text-xs' : 'is-empty text-xs')
        }`;
        badge.style.left = `${(s.cx / W) * 100}%`;
        badge.style.top = `${(s.cy / H) * 100}%`;
        badge.textContent = filled ? runtime.bamPicked[idx].tok : `${idx + 1}`;
        slotsEl.appendChild(badge);
      });

      tilesEl.innerHTML = '';
      runtime.bamTiles.forEach((tile, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = tile.used || runtime.bamLock;
        btn.className = tile.used
          ? 'min-w-[54px] h-12 px-3 py-2 rounded-2xl border-2 border-emerald-900/20 bg-emerald-950/15 text-slate-500 opacity-25 jp font-black text-xl'
          : 'bamboo-tile min-w-[54px] h-12 px-3 py-2 jp font-black text-xl cursor-pointer active:translate-y-0.5 transition';
        btn.textContent = tile.tok;
        btn.addEventListener('click', () => handleBambooTileTap(idx, btn));
        tilesEl.appendChild(btn);
      });
    }

    function handleBambooTileTap(tileIdx, btnEl) {
      if (runtime.bamLock || runtime.correctionOpen || !runtime.bamTarget) return;
      const tile = runtime.bamTiles[tileIdx];
      if (!tile || tile.used) return;
      sfx.unlock();

      const nextIdx = runtime.bamPicked.length;
      const expectedTok = runtime.bamTokens[nextIdx];
      if (normalizeKana(tile.tok) === normalizeKana(expectedTok)) {
        tile.used = true;
        runtime.bamPicked.push(tile);
        renderBambooBoard();

        if (runtime.bamPicked.length >= runtime.bamTokens.length) {
          runtime.bamLock = true;
          if ($('bamPipeChannel')) $('bamPipeChannel').classList.add('is-flowing');
          if ($('bamPaddyWater1')) $('bamPaddyWater1').setAttribute('fill-opacity', '0.88');
          if ($('bamPaddyWater2')) $('bamPaddyWater2').setAttribute('fill-opacity', '0.82');
          if ($('bamRiceStalks')) {
            $('bamRiceStalks').setAttribute('stroke', '#16A34A');
            $('bamRiceStalks').setAttribute('opacity', '1');
          }
          if ($('bamBasinSplash')) $('bamBasinSplash').setAttribute('opacity', '1');
          if ($('bamBasinOut')) $('bamBasinOut').classList.add('scale-105');
          const solvedEntry = runtime.bamTarget;
          const pts = runtime.bamHintsUsed > 0 ? Math.max(8, 24 - runtime.bamHintsUsed * 6) : 24;
          if (runtime.bamHintsUsed > 0 && runtime.tutorContext) markTutorWeakWord(solvedEntry);
          handleEntrySuccess(solvedEntry, pts, 4500, `${solvedEntry.kana} ✓`, runtime.bamHintsUsed > 0);
          $('bamPromptText').textContent = activeJpDisplay() === 'kana'
            ? solvedEntry.kana
            : (solvedEntry.kanji && solvedEntry.kanji !== solvedEntry.kana ? `${solvedEntry.kanji} (${solvedEntry.kana})` : solvedEntry.kana);
          sfx.speakThen(solvedEntry.kana, () => {
            if (runtime.activeGame === 'bamboo') nextBambooRound();
          }, { minDelayMs: 750, afterEndMs: 200 });
        } else {
          sfx.bambooClack(nextIdx);
        }
      } else {
        if (btnEl) {
          btnEl.classList.add('border-rose-500', 'bg-rose-500/20', 'anim-shake');
          setTimeout(() => btnEl.classList.remove('border-rose-500', 'bg-rose-500/20', 'anim-shake'), 320);
        }
        const e = runtime.bamTarget;
        const explain = shouldExplainErrors('bamboo', e, { isWriting: true });
        handleEntryFailure(e, {
          icon: e.scene || '🎍',
          userChoice: `${t('Falsche Silbe', 'Wrong syllable')}: „${tile.tok}“`,
          correctMain: e.kana,
          correctSub: `${e.de} • ${e.en}`,
          reason: e.bridge || `${e.kana} = ${e.de}`,
          speak: e.kana
        }, explain ? `${t('Nächstes Kana', 'Next Kana')}: ${expectedTok}` : '', 0.5);

        if (runtime.lives <= 0) { endSession(false); return; }
        if (explain) {
          showCorrectionModal({
            title: t('🎍 Bambus-Check', '🎍 Bamboo Check'),
            userChoice: `${t('Getippt', 'Tapped')}: „${tile.tok}“ (erwartet: ${expectedTok})`,
            correctMain: e.kana,
            correctSub: `${e.de} • ${e.en}`,
            reason: e.bridge || `${e.kana} = ${e.de}`,
            speak: e.kana,
            onContinue: () => { if (runtime.lives <= 0) endSession(false); }
          });
        }
      }
    }

    function useBambooHint() {
      if (runtime.activeGame !== 'bamboo' || runtime.bamLock || runtime.correctionOpen || !runtime.bamTarget) return;
      const nextIdx = runtime.bamPicked.length;
      const expectedTok = runtime.bamTokens[nextIdx];
      const matchIdx = runtime.bamTiles.findIndex(x => !x.used && normalizeKana(x.tok) === normalizeKana(expectedTok));
      if (matchIdx === -1) return;
      runtime.bamHintsUsed++;
      runtime.lives = Math.max(0, Math.round((runtime.lives - 0.5) * 2) / 2);
      runtime.score = Math.max(0, runtime.score - 10);
      updateHud();
      showHintToast(`💡 +${expectedTok}  −0,5 ❤️  −10 Pkt`);
      if (runtime.lives <= 0) { endSession(false); return; }
      handleBambooTileTap(matchIdx, null);
    }

    /**
     * ============================================================================
     * 18c. SPIEL 7: SUMO-KAMPF (DOHYO-RING DUELL)
     * ============================================================================
     */
    function launchSumo(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'sumo';
      runtime.setupGame = 'sumo';
      runtime.sessionPool = buildSessionPool(forcedList);
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? runtime.sessionPool.length
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      if (!isTutorQuietAudio()) sfx.prefetchEntries(runtime.sessionPool, false);
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.sumoQueue = runtime.tutorContext ? shuffleCopy(runtime.sessionPool) : [];
      runtime.sumoPos = 0; // -3 (verloren) bis +5 (Yorikiri-Sieg, dann nächster Gegner!)
      runtime.sumoWins = 0;
      runtime.sumoLock = false;
      runtime.sumoTarget = null;

      showOnlyView('gameSumo');
      renderSumoRing(t('🤼 Hakkeyoi! Schieb ihn aus dem Ring!', '🤼 Hakkeyoi! Push them out of the ring!'));
      updateHud();
      nextSumoRound();
    }

    function renderSumoRing(statusTxt = '') {
      const pct = Math.max(12, Math.min(88, 50 + runtime.sumoPos * 10));
      const wEl = $('sumoWrestlers');
      if (wEl) wEl.style.left = `${pct}%`;
      if (statusTxt && $('sumoStatusLabel')) $('sumoStatusLabel').textContent = statusTxt;
      if ($('sumoRoundLabel')) {
        $('sumoRoundLabel').textContent = runtime.sumoWins > 0
          ? `🏆 ${runtime.sumoWins}`
          : `${runtime.sumoPos >= 0 ? '+' : ''}${runtime.sumoPos}`;
      }
    }

    function nextSumoRound() {
      if (runtime.activeGame !== 'sumo') return;
      sfx.stop();
      if (runtime.tutorContext) {
        if (runtime.sumoQueue.length === 0) { endSession(true); return; }
        runtime.sumoTarget = runtime.sumoQueue.shift();
      } else {
        if (runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) { endSession(true); return; }
        runtime.sumoTarget = nextEntryFromPool();
      }
      if (!runtime.sumoTarget) { endSession(true); return; }

      const e = runtime.sumoTarget;
      runtime.sumoLock = false;
      runtime.promptShownAt = Date.now();
      if (runtime.solved === 0) sfx.sumoHyoshigi();

      const jpDisp = activeJpDisplay();
      const pDisp = activePromptDisplay();
      const showJpPrompt = jpDisp === 'kanji' || (runtime.tutorContext && runtime.tutorContext.phase === 2);

      $('sumoAudioBtn').onclick = () => {
        sfx.unlock();
        if (showJpPrompt) sfx.speak(e.kana, true, 'ja-JP');
        else sfx.speakPrompt(e, true);
      };
      const sumoBoard = document.querySelector('#sumoPromptCard .sumo-scoreboard');
      if (sumoBoard) {
        sumoBoard.classList.remove('anim-pop');
        void sumoBoard.offsetWidth;
        sumoBoard.classList.add('anim-pop');
      }
      const sumoSub = $('sumoPromptSub');
      if (showJpPrompt) {
        $('sumoEmoji').textContent = '';
        $('sumoEmoji').classList.add('hidden');
        setFittedBoardText($('sumoPromptMain'), jpDisp === 'kana' ? e.kana : (e.kanji || e.kana), true);
        const subHint = (jpDisp === 'both' && e.kanji && e.kanji !== e.kana) ? e.kana : '';
        sumoSub.textContent = subHint;
        sumoSub.classList.toggle('hidden', !subHint);
        if (!isTutorSilentPrompt() && !isTutorQuietAudio()) sfx.speak(e.kana, false, 'ja-JP');
      } else {
        const showSc = pDisp !== 'de' && pDisp !== 'en' && Boolean(e.scene);
        $('sumoEmoji').textContent = showSc ? e.scene : '';
        $('sumoEmoji').classList.toggle('hidden', !showSc);
        const rawMeaning = pDisp === 'visual' ? '' : getMeaningForPrompt(e, pDisp);
        // Begriff groß auf der Arena-Tafel anzeigen (automatisch kleiner bei langen Begriffen!), Klammer-Erklärung sauber darunter
        const parenMatches = rawMeaning ? rawMeaning.match(/\([^)]+\)/g) : null;
        if (parenMatches && parenMatches.length > 0) {
          const cleanMain = rawMeaning.replace(/\s*\([^)]+\)/g, '').replace(/\s+,/g, ',').trim();
          const noteText = parenMatches.map(m => m.slice(1, -1).trim()).filter(Boolean).join(' • ');
          setFittedBoardText($('sumoPromptMain'), cleanMain || rawMeaning, false);
          sumoSub.textContent = noteText;
          sumoSub.classList.toggle('hidden', !noteText);
        } else {
          setFittedBoardText($('sumoPromptMain'), rawMeaning, false);
          sumoSub.textContent = '';
          sumoSub.classList.add('hidden');
        }
        if (pDisp !== 'visual') sfx.speakPrompt(e);
      }

      const distractors = pickDistractors(e, getDistractorPool(), 3, activeDifficulty());
      const options = shuffleCopy([e, ...distractors]);
      const box = $('sumoChoices');
      box.innerHTML = '';
      options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sumo-plaque p-3.5 min-h-[68px] flex flex-col items-center justify-center text-center cursor-pointer transition hover:scale-[1.02]';
        if (showJpPrompt) {
          btn.innerHTML = renderPromptCardHtml(opt, pDisp, false);
        } else {
          btn.innerHTML = renderJpCardHtml(opt, jpDisp, 'text-lg sm:text-xl');
        }
        btn.addEventListener('click', () => handleSumoChoice(opt, btn));
        box.appendChild(btn);
      });
      updateHud();
    }

    function handleSumoChoice(picked, btnEl) {
      if (runtime.sumoLock || runtime.correctionOpen || !runtime.sumoTarget) return;
      sfx.unlock();
      runtime.sumoLock = true;
      const target = runtime.sumoTarget;
      const isOk = picked.id === target.id;

      if (isOk) {
        btnEl.classList.add('border-emerald-500', 'bg-emerald-500/20');
        runtime.sumoPos++;
        let msg = t('Starker Stoß! +1 Schritt vor', 'Strong push! +1 step forward');
        let isRingWin = false;
        if (runtime.sumoPos >= 4) {
          runtime.sumoWins++;
          isRingWin = true;
          msg = t('YORIKIRI! Gegner vom Podest geworfen!', 'YORIKIRI! Rival thrown off the Dohyo!');
        }
        renderSumoRing(msg);
        handleEntrySuccess(target, 25, 3200, '', false, isRingWin);
        const jpDispNow = activeJpDisplay();
        const wasJpPrompt = jpDispNow === 'kanji' || (runtime.tutorContext && runtime.tutorContext.phase === 2);
        const finishSumoAdvance = (afterFn, minDelayMs) => {
          if (wasJpPrompt) {
            sfx.waitForSpeechThen(afterFn, { minDelayMs, afterEndMs: 180 });
          } else {
            sfx.speakThen(target.kana, afterFn, { minDelayMs, afterEndMs: 180 });
          }
        };
        if (isRingWin) {
          sfx.sumoDrum(true);
          setTimeout(() => sfx.crowdApplause(), 150);
          const rival = $('sumoRivalSvg');
          const aud = $('sumoAudience');
          const arena = $('sumoPromptCard');
          if (rival) rival.classList.add('sumo-rival-falling');
          if (aud) {
            aud.style.transform = 'translateY(-6px)';
            setTimeout(() => { aud.style.transform = ''; }, 500);
          }
          if (arena) {
            const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#22C55E', '#A855F7'];
            for (let z = 0; z < 8; z++) {
              const pad = document.createElement('span');
              pad.className = 'sumo-zabuton';
              pad.style.left = `${10 + z * 11}%`;
              pad.style.bottom = `${45 + Math.random() * 20}%`;
              pad.style.background = colors[z % colors.length];
              pad.style.animationDelay = `${z * 55}ms`;
              arena.appendChild(pad);
              setTimeout(() => pad.remove(), 1100);
            }
          }
          finishSumoAdvance(() => {
            runtime.sumoPos = 0;
            if (rival) rival.classList.remove('sumo-rival-falling');
            renderSumoRing(t('Neuer Gegner betritt das Podest!', 'Next rival enters the ring!'));
            if (runtime.activeGame === 'sumo') nextSumoRound();
          }, 900);
        } else {
          finishSumoAdvance(() => { if (runtime.activeGame === 'sumo') nextSumoRound(); }, 520);
        }
      } else {
        btnEl.classList.add('border-rose-500', 'bg-rose-500/20', 'anim-shake');
        runtime.sumoPos = Math.max(-3, runtime.sumoPos - 1);
        renderSumoRing(t('😬 Zurückgedrängt! Dranbleiben!', '😬 Pushed back! Hold your ground!'));
        const explain = shouldExplainErrors('sumo', target, { isTimeout: false });
        const kanaOnly = activeJpDisplay() === 'kana';
        const correctMain = kanaOnly ? target.kana : `${target.kanji || target.kana}${target.kanji && target.kanji !== target.kana ? ` (${target.kana})` : ''}`;
        handleEntryFailure(target, {
          icon: target.scene || '🤼',
          userChoice: `${picked.kanji || picked.kana} (${picked.de})`,
          correctMain,
          correctSub: `${target.de} • ${target.en}`,
          reason: target.bridge || `${target.kana} = ${target.de}`,
          speak: target.kana
        }, explain ? `${target.de} = ${target.kana}` : '');

        if (runtime.tutorContext && runtime.sumoQueue.length < 20 && !runtime.sumoQueue.includes(target)) {
          runtime.sumoQueue.push(target);
        }
        if (!explain) {
          sfx.waitForSpeechThen(() => {
            if (runtime.lives <= 0) endSession(false);
            else if (runtime.activeGame === 'sumo') nextSumoRound();
          }, { minDelayMs: 520, afterEndMs: 160 });
          return;
        }
        showCorrectionModal({
          title: t('🤼 Sumo-Korrektur', '🤼 Sumo Check'),
          userChoice: `${picked.kanji || picked.kana} — ${picked.de}`,
          correctMain,
          correctSub: `${target.de} • ${target.en}`,
          reason: target.bridge || `${target.kana} = ${target.de}`,
          speak: target.kana,
          targetEntry: target,
          wrongEntry: picked,
          onContinue: () => {
            if (runtime.lives <= 0) endSession(false);
            else if (runtime.activeGame === 'sumo') nextSumoRound();
          }
        });
      }
    }

    /**
     * ============================================================================
     * 18d. SPIEL 8: KOI-TEICH (SCHWIMMENDE KOI-KARPFEN FANGEN)
     * ============================================================================
     */
    function launchKoi(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'koi';
      runtime.setupGame = 'koi';
      runtime.sessionPool = buildSessionPool(forcedList);
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? runtime.sessionPool.length
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      if (!isTutorQuietAudio()) sfx.prefetchEntries(runtime.sessionPool, false);
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.koiQueue = runtime.tutorContext ? shuffleCopy(runtime.sessionPool) : [];
      runtime.koiFish = [];
      runtime.koiOn = true;
      runtime.koiLock = false;
      runtime.koiLastTs = 0;
      runtime.koiTarget = null;

      showOnlyView('gameKoi');
      updateHud();
      nextKoiRound();
      runtime.koiRaf = requestAnimationFrame(stepKoiLoop);
    }

    function nextKoiRound() {
      if (runtime.activeGame !== 'koi' || !runtime.koiOn) return;
      sfx.stop();
      if (runtime.tutorContext) {
        if (runtime.koiQueue.length === 0) { endSession(true); return; }
        runtime.koiTarget = runtime.koiQueue.shift();
      } else {
        if (runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) { endSession(true); return; }
        runtime.koiTarget = nextEntryFromPool();
      }
      if (!runtime.koiTarget) { endSession(true); return; }

      const e = runtime.koiTarget;
      runtime.koiLock = false;
      runtime.promptShownAt = Date.now();

      const pDisp = activePromptDisplay();
      const jpDisp = activeJpDisplay();
      const showKoiSc = pDisp !== 'de' && pDisp !== 'en' && Boolean(e.scene);
      $('koiEmoji').textContent = showKoiSc ? e.scene : '';
      $('koiEmoji').classList.toggle('hidden', !showKoiSc);
      setFittedBoardText($('koiPromptText'), pDisp === 'visual' ? (e.scene || '') : getMeaningForPrompt(e, pDisp), false);
      $('koiPromptSub').textContent = pDisp === 'visual' ? t('Tippe den passenden schwimmenden Koi!', 'Tap the matching swimming Koi!') : (store.settings.lang === 'de' && e.en ? e.en : '');
      $('koiAudioBtn').onclick = () => { sfx.unlock(); sfx.speakPrompt(e, true); };
      const koiBoard = $('koiPromptCard');
      if (koiBoard) {
        koiBoard.classList.remove('anim-pop');
        void koiBoard.offsetWidth;
        koiBoard.classList.add('anim-pop');
      }
      if (pDisp !== 'visual') sfx.speakPrompt(e);

      const arena = $('koiArena');
      arena.querySelectorAll('.koi-fish').forEach(el => el.remove());
      runtime.koiFish = [];

      const count = activeDifficulty() === 'easy' ? 4 : 5;
      const distractors = pickDistractors(e, getDistractorPool(), count - 1, activeDifficulty());
      const items = shuffleCopy([e, ...distractors]);
      const aw = arena.clientWidth || 320;
      const ah = arena.clientHeight || 360;
      // Kois schwimmen sauber unterhalb der integrierten Teichtafel!
      const topSafeY = Math.max(92, (koiBoard ? koiBoard.offsetHeight + 18 : 96));
      const swimH = Math.max(140, ah - topSafeY - 14);
      const rowH = Math.max(54, Math.floor(swimH / items.length));

      items.forEach((item, idx) => {
        const label = jpDisp === 'kana' ? item.kana : (jpDisp === 'kanji' ? (item.kanji || item.kana) : (item.kanji && item.kanji !== item.kana ? `${item.kanji} · ${item.kana}` : item.kana));
        const fishW = Math.min(aw - 42, Math.max(114, Math.min(196, 54 + label.length * 14)));
        const fishH = 48;
        const x = 22 + Math.random() * Math.max(12, aw - fishW - 44);
        const y = topSafeY + idx * rowH + Math.max(0, Math.min(10, (rowH - fishH) / 2));
        const vx = (Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 20);
        const vy = (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 10);

        const el = document.createElement('button');
        el.type = 'button';
        const facingLeft = vx < 0;
        el.className = `koi-fish koi-var-${idx % 6} ${facingLeft ? 'facing-left' : ''} cursor-pointer z-10`;
        el.style.width = `${fishW}px`;
        el.style.height = `${fishH}px`;
        const tailSvgRight = '<svg viewBox="0 0 24 36" width="24" height="36" fill="none"><path d="M23 18C16 14 9 6 2 3C5 11 5 25 2 33C9 30 16 22 23 18Z" fill="var(--koi-fin)" stroke="var(--koi-border)" stroke-width="2" stroke-linejoin="round"/></svg>';
        const tailSvgLeft = '<svg viewBox="0 0 24 36" width="24" height="36" fill="none"><path d="M1 18C8 14 15 6 22 3C19 11 19 25 22 33C15 30 8 22 1 18Z" fill="var(--koi-fin)" stroke="var(--koi-border)" stroke-width="2" stroke-linejoin="round"/></svg>';
        el.innerHTML = `
          <span class="koi-tail">${facingLeft ? tailSvgLeft : tailSvgRight}</span>
          <span class="koi-fin-top"></span>
          <span class="koi-fin-bot"></span>
          <span class="koi-body">
            <span class="koi-spot"></span>
            <span class="koi-label jp font-black text-base truncate">${escapeHtml(label)}</span>
            <span class="koi-eye"></span>
          </span>
        `;
        el.style.transform = `translate(${x}px, ${y}px)`;

        const fishObj = { item, el, x, y, w: fishW, h: fishH, vx, vy, isTarget: item.id === e.id, facingLeft, tailSvgLeft, tailSvgRight };
        el.addEventListener('pointerdown', ev => { ev.preventDefault(); handleKoiTap(fishObj); });
        arena.appendChild(el);
        runtime.koiFish.push(fishObj);
      });
      updateHud();
    }

    function stepKoiLoop(ts) {
      if (!runtime.koiOn || runtime.activeGame !== 'koi') return;
      if (runtime.correctionOpen || runtime.koiLock) {
        runtime.koiLastTs = ts;
        runtime.koiRaf = requestAnimationFrame(stepKoiLoop);
        return;
      }
      if (!runtime.koiLastTs) runtime.koiLastTs = ts;
      const dt = Math.min((ts - runtime.koiLastTs) / 1000, 0.05);
      runtime.koiLastTs = ts;

      const arena = $('koiArena');
      const aw = arena.clientWidth || 320;
      const ah = arena.clientHeight || 360;
      const koiBoard = $('koiPromptCard');
      const minY = Math.max(92, (koiBoard ? koiBoard.offsetHeight + 18 : 96));

      runtime.koiFish.forEach(f => {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x <= 22) { f.x = 22; f.vx = Math.abs(f.vx); }
        if (f.x + f.w >= aw - 22) { f.x = Math.max(22, aw - f.w - 22); f.vx = -Math.abs(f.vx); }
        if (f.y <= minY) { f.y = minY; f.vy = Math.abs(f.vy); }
        if (f.y + f.h >= ah - 14) { f.y = Math.max(minY, ah - f.h - 14); f.vy = -Math.abs(f.vy); }
        const nowLeft = f.vx < 0;
        if (nowLeft !== f.facingLeft) {
          f.facingLeft = nowLeft;
          f.el.classList.toggle('facing-left', nowLeft);
          const tailEl = f.el.querySelector('.koi-tail');
          if (tailEl) tailEl.innerHTML = nowLeft ? f.tailSvgLeft : f.tailSvgRight;
        }
        f.el.style.transform = `translate(${f.x}px, ${f.y}px)`;
      });
      runtime.koiRaf = requestAnimationFrame(stepKoiLoop);
    }

    function handleKoiTap(fishObj) {
      if (runtime.koiLock || runtime.correctionOpen || !runtime.koiTarget) return;
      sfx.unlock();
      const target = runtime.koiTarget;

      if (fishObj.isTarget) {
        runtime.koiLock = true;
        fishObj.el.classList.add('kanji-burst');
        const cx = fishObj.x + fishObj.w / 2;
        const cy = fishObj.y + fishObj.h / 2;
        const ring = document.createElement('div');
        ring.className = 'koi-catch-ring';
        ring.style.left = `${cx}px`;
        ring.style.top = `${cy}px`;
        $('koiArena').appendChild(ring);
        setTimeout(() => ring.remove(), 580);

        const badge = document.createElement('div');
        badge.className = 'float-badge text-emerald-400 text-lg';
        badge.textContent = `💦 ${target.kana}`;
        badge.style.left = `${cx}px`;
        badge.style.top = `${fishObj.y}px`;
        $('koiArena').appendChild(badge);
        setTimeout(() => badge.remove(), 550);

        handleEntrySuccess(target, 22, 3600);
        const advanceKoi = () => { if (runtime.activeGame === 'koi') nextKoiRound(); };
        if (!isTutorQuietAudio()) {
          sfx.speakThen(target.kana, advanceKoi, { minDelayMs: 500, afterEndMs: 180 });
        } else {
          sfx.waitForSpeechThen(advanceKoi, { minDelayMs: 460, afterEndMs: 160 });
        }
      } else {
        fishObj.el.classList.add('border-rose-500', 'anim-shake');
        setTimeout(() => fishObj.el.classList.remove('border-rose-500', 'anim-shake'), 300);
        const explain = shouldExplainErrors('koi', target, { isTimeout: false });
        const kanaOnly = activeJpDisplay() === 'kana';
        const correctMain = kanaOnly ? target.kana : `${target.kanji || target.kana}${target.kanji && target.kanji !== target.kana ? ` (${target.kana})` : ''}`;
        handleEntryFailure(target, {
          icon: target.scene || '🎏',
          userChoice: `${fishObj.item.kana} (${fishObj.item.de})`,
          correctMain,
          correctSub: `${target.de} • ${target.en}`,
          reason: target.bridge || `${target.kana} = ${target.de}`,
          speak: target.kana
        }, explain ? `${target.de} = ${target.kana}` : '');

        if (runtime.lives <= 0) { endSession(false); return; }
        if (explain) {
          showCorrectionModal({
            title: t('🎏 Falscher Koi!', '🎏 Wrong Koi!'),
            userChoice: `${fishObj.item.kana} — ${fishObj.item.de}`,
            correctMain,
            correctSub: `${target.de} • ${target.en}`,
            reason: target.bridge || `${target.kana} = ${target.de}`,
            speak: target.kana,
            targetEntry: target,
            wrongEntry: fishObj.item,
            onContinue: () => { if (runtime.lives <= 0) endSession(false); }
          });
        }
      }
    }

    /**
     * ============================================================================
     * 18e. SPIEL 9: SHINKANSEN AUSSTIEGSTÜR (SCHIEBETÜREN + JAPANISCHE TÜRGERÄUSCHE!)
     * ============================================================================
     */
    function applyShinkansenBottomLayout() {
      const bar = $('shinBottomBar');
      if (!bar) return;
      const isRight = store.settings.shinBtnSide === 'right';
      bar.classList.toggle('flex-row-reverse', isRight);
    }

    function setShinkansenDoors(open) {
      const stage = $('shinDoorStage');
      if (stage) stage.classList.toggle('doors-open', Boolean(open));
      if ($('shinSpeedBadge')) {
        $('shinSpeedBadge').textContent = open ? '🚪' : '🔒';
      }
    }

    function launchShinkansen(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'shinkansen';
      runtime.setupGame = 'shinkansen';
      runtime.sessionPool = buildSessionPool(forcedList);
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? Math.min(8, Math.max(5, runtime.sessionPool.length))
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      if (!isTutorQuietAudio()) sfx.prefetchEntries(runtime.sessionPool, false);
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.shinLock = true;
      runtime.shinTarget = null;
      runtime.shinStationEntry = null;
      runtime.shinStationQueue = [];
      runtime.shinStopCount = 0;
      runtime.shinIsMatch = true;

      applyShinkansenBottomLayout();
      if ($('shinPostcardBg') && typeof renderActivePostcardBackdrop === 'function') {
        $('shinPostcardBg').innerHTML = renderActivePostcardBackdrop('sh_');
      }
      setShinkansenDoors(false);
      showOnlyView('gameShinkansen');
      updateHud();
      startNextShinkansenTicket();
    }

    function startNextShinkansenTicket() {
      if (runtime.activeGame !== 'shinkansen') return;
      sfx.stop();
      clearInterval(runtime.shinTimer);
      if (runtime.shinDoorTimer) { clearTimeout(runtime.shinDoorTimer); runtime.shinDoorTimer = null; }
      if (runtime.tutorContext && runtime.solved >= runtime.sessionGoalTotal) { endSession(true); return; }
      if (!runtime.tutorContext && runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) { endSession(true); return; }

      const e = nextEntryFromPool();
      if (!e) { endSession(true); return; }
      runtime.shinTarget = e;
      runtime.shinStopCount = 0;
      runtime.shinLock = true;
      setShinkansenDoors(false);

      // Variable 0 bis 5 Zwischenhalte + ~14% Chance „Zug fährt durch“ (Zielbahnhof gar nicht dabei!)
      const isExpress = (runtime.streak || 0) >= 3;
      const effDiff = isExpress ? 'hard' : activeDifficulty();
      const distractors = pickDistractors(e, getDistractorPool(), 5, effDiff);
      const roll = Math.random();
      const rawWrong = roll < 0.15 ? 0 : (roll < 0.37 ? 1 : (roll < 0.61 ? 2 : (roll < 0.79 ? 3 : (roll < 0.92 ? 4 : 5))));
      const wrongCount = Math.min(rawWrong, distractors.length);
      const passThrough = wrongCount >= 2 && Math.random() < 0.16;
      runtime.shinPassThrough = passThrough;
      runtime.shinExpressMode = isExpress;
      runtime.shinStationQueue = passThrough
        ? [...distractors.slice(0, wrongCount)]
        : [...distractors.slice(0, wrongCount), e];

      // Fahrkarte unten klar anzeigen (dynamische Schriftgröße!) & ansagen
      const pDisp = activePromptDisplay();
      const showShinScene = pDisp !== 'de' && pDisp !== 'en' && Boolean(e.scene);
      $('shinBottomEmoji').textContent = showShinScene ? e.scene : '';
      $('shinBottomEmoji').classList.toggle('hidden', !showShinScene);
      setFittedBoardText($('shinBottomMeaning'), pDisp === 'visual' ? (e.scene || '🇯🇵') : getMeaningForPrompt(e, pDisp), false);
      if ($('shinTicketLabel')) $('shinTicketLabel').textContent = t('Aussteigen bei • 降車駅', 'Get off at • 降車駅');

      const ticket = $('shinTicketCard');
      if (ticket) {
        ticket.classList.remove('anim-pop');
        void ticket.offsetWidth;
        ticket.classList.add('anim-pop');
      }
      if (pDisp !== 'visual') sfx.speakPrompt(e);

      // Kurz warten (Ticket lesen), dann fahren die Schiebetüren mit japanischem Türgong auf!
      runtime.shinDoorTimer = setTimeout(() => {
        if (runtime.activeGame === 'shinkansen') openNextShinkansenDoor(true);
      }, 420);
    }

    function nextShinkansenRound() {
      startNextShinkansenTicket();
    }

    function openNextShinkansenDoor(isFirstStopOfTicket = false) {
      if (runtime.activeGame !== 'shinkansen') return;
      clearInterval(runtime.shinTimer);
      if (!runtime.shinStationQueue || runtime.shinStationQueue.length === 0) {
        startNextShinkansenTicket();
        return;
      }

      const station = runtime.shinStationQueue.shift();
      runtime.shinStationEntry = station;
      runtime.shinIsMatch = Boolean(runtime.shinTarget && station.id === runtime.shinTarget.id);
      runtime.shinStopCount = (runtime.shinStopCount || 0) + 1;
      runtime.promptShownAt = Date.now();

      const jpDisp = activeJpDisplay();
      const ov = (runtime.tutorContext && runtime.tutorContext.overrides) || {};
      const hasK = hasDistinctKanji(station);
      let showKanji = false;
      if (jpDisp === 'kana') {
        showKanji = false;
      } else if (jpDisp === 'kanji' && !ov.shinkansenMix) {
        showKanji = hasK;
      } else {
        // Im Mix / „Beides“-Modus: abwechselnd reines Kanji ODER reines Kana – NIEMALS beides als Spoiler übereinander!
        showKanji = hasK && (((runtime.solved || 0) + (runtime.shinStopCount || 0)) % 3 !== 0);
      }
      setFittedBoardText($('shinTopJp'), showKanji ? station.kanji : station.kana, true);
      if ($('shinTopSub')) {
        $('shinTopSub').textContent = '';
        $('shinTopSub').classList.add('hidden');
      }
      $('shinAudioBtn').onclick = ev => { ev.stopPropagation(); sfx.unlock(); sfx.speak(station.kana, true, 'ja-JP'); };
      if ($('shinTicketStopPill')) $('shinTicketStopPill').textContent = `#${runtime.shinStopCount}`;

      const lines = ['山手線 • Yamanote Line', '東海道新幹線 • Tokaido', '中央線 • Chuo Line', '京浜東北線 • Keihin'];
      $('shinStationBar').textContent = runtime.shinExpressMode
        ? `⚡ のぞみ Express • ${lines[(runtime.solved || 0) % lines.length]}`
        : `🚅 ${lines[(runtime.solved || 0) % lines.length]}`;

      // Türen fahren mit echtem japanischem Tür-Öffnen-Klang auf!
      sfx.trainDoorOpen();
      setShinkansenDoors(true);
      runtime.shinLock = false;

      const useTimer = typeof ov.shinTimer === 'boolean' ? ov.shinTimer : Boolean(runtime.cfg.shinTimerEnabled);
      const bar = $('shinTimerBar');
      bar.style.width = '100%';
      if (useTimer) {
        let left = 100;
        let graceTicks = isFirstStopOfTicket ? (runtime.shinExpressMode ? 10 : 13) : (runtime.shinExpressMode ? 7 : 9);
        const stepDec = runtime.shinExpressMode ? 2.4 : 2.0;
        runtime.shinTimer = setInterval(() => {
          if (runtime.shinLock || runtime.correctionOpen || runtime.activeGame !== 'shinkansen') return;
          if (graceTicks > 0) { graceTicks--; return; }
          left -= stepDec;
          bar.style.width = `${Math.max(0, left)}%`;
          if (left <= 0) {
            clearInterval(runtime.shinTimer);
            handleShinkansenAnswer(null);
          }
        }, 100);
      }
      updateHud();
    }

    function handleShinkansenAnswer(userGetsOff) {
      if (runtime.shinLock || runtime.correctionOpen || !runtime.shinTarget || !runtime.shinStationEntry) return;
      sfx.unlock();
      runtime.shinLock = true;
      clearInterval(runtime.shinTimer);

      const target = runtime.shinTarget;
      const station = runtime.shinStationEntry;
      const isCorrect = userGetsOff !== null && (userGetsOff === runtime.shinIsMatch);

      if (isCorrect) {
        if (userGetsOff) {
          // Richtig ausgestiegen am Zielbahnhof: Wort komplett zu Ende sprechen lassen, dann Türen schließen & nächstes Ticket!
          handleEntrySuccess(target, 25, 2800, t('🚪 Richtig ausgestiegen! ✓', '🚪 Right stop! ✓'));
          const closeAndAdvance = () => {
            if (runtime.activeGame !== 'shinkansen') return;
            setShinkansenDoors(false);
            runtime.shinDoorTimer = setTimeout(() => {
              if (runtime.activeGame === 'shinkansen') startNextShinkansenTicket();
            }, 380);
          };
          if (!isTutorQuietAudio()) {
            sfx.speakThen(target.kana, closeAndAdvance, { minDelayMs: 420, afterEndMs: 180 });
          } else {
            sfx.waitForSpeechThen(closeAndAdvance, { minDelayMs: 420, afterEndMs: 160 });
          }
        } else {
          // Roter Tür-zu-Knopf gedrückt: japanisches Tür-Schließen-Geräusch -> Schiebetüren zu -> nächster Halt ODER Express-Durchfahrt bestanden!
          sfx.trainDoorClose();
          setShinkansenDoors(false);
          if (runtime.shinPassThrough && (!runtime.shinStationQueue || runtime.shinStationQueue.length === 0)) {
            handleEntrySuccess(target, 28, 3000, t('🚅 Zug fuhr durch – perfekt sitzen geblieben! ✓', '🚅 Express passed through — well stayed on! ✓'));
            sfx.waitForSpeechThen(() => {
              if (runtime.activeGame === 'shinkansen') startNextShinkansenTicket();
            }, { minDelayMs: 680, afterEndMs: 180 });
          } else {
            runtime.score += 10;
            runtime.streak++;
            runtime.maxStreak = Math.max(runtime.maxStreak, runtime.streak);
            triggerFeedback(true, t('🔴 Tür zu – weiter zum nächsten Halt!', '🔴 Doors closing — next stop!'));
            updateHud();
            runtime.shinDoorTimer = setTimeout(() => {
              if (runtime.activeGame === 'shinkansen') openNextShinkansenDoor(false);
            }, 680);
          }
        }
      } else {
        if (userGetsOff === false || userGetsOff === null) {
          sfx.trainDoorClose();
          setShinkansenDoors(false);
        }
        const explain = shouldExplainErrors('shinkansen', target, { isTimeout: userGetsOff === null });
        const stationJp = `${station.kanji || station.kana}${station.kanji && station.kanji !== station.kana ? ` (${station.kana})` : ''}`;
        const targetJp = `${target.kanji || target.kana}${target.kanji && target.kanji !== target.kana ? ` (${target.kana})` : ''}`;

        let userLabel = '';
        let reason = '';
        if (userGetsOff === null) {
          userLabel = t('⏱️ Tür automatisch geschlossen (zu spät)', '⏱️ Doors closed automatically (too slow)');
          reason = runtime.shinIsMatch
            ? t(`${targetJp} war dein Zielbahnhof („${target.de}“) – in die offene Tür tippen!`, `${targetJp} was your stop (“${target.en}”) — tap the open door!`)
            : t(`${stationJp} bedeutet „${station.de}“ – einfach auf 🔴 Tür zu drücken!`, `${stationJp} means “${station.en}” — press 🔴 Close Door!`);
        } else if (userGetsOff) {
          userLabel = t(`🚪 Am falschen Bahnsteig ausgestiegen: ${stationJp} („${station.de}“)`, `🚪 Got off at wrong platform: ${stationJp} (“${station.en}”)`);
          reason = t(`${stationJp} bedeutet „${station.de}“. Dein Ziel „${target.de}“ ist ${targetJp}!`, `${stationJp} means “${station.en}”. Your stop “${target.en}” is ${targetJp}!`);
        } else {
          userLabel = t(`🔴 Tür vor deinem Zielbahnhof geschlossen! (${targetJp})`, `🔴 Closed doors at your own stop! (${targetJp})`);
          reason = t(`${targetJp} bedeutet „${target.de}“ – hier hättest du aussteigen müssen! ${target.bridge || ''}`, `${targetJp} means “${target.en}” — you should have stepped out here! ${target.bridge || ''}`);
        }

        handleEntryFailure(target, {
          icon: target.scene || '🚅',
          userChoice: userLabel,
          correctMain: targetJp,
          correctSub: `${target.de} • ${target.en}`,
          reason,
          speak: target.kana
        }, explain ? `${target.kana} = ${target.de}` : '');

        if (!explain) {
          sfx.waitForSpeechThen(() => {
            if (runtime.lives <= 0) endSession(false);
            else if (runtime.activeGame === 'shinkansen') startNextShinkansenTicket();
          }, { minDelayMs: 560, afterEndMs: 160 });
          return;
        }
        showCorrectionModal({
          title: userGetsOff ? t('🚪 Falscher Bahnhof!', '🚪 Wrong Station!') : t('💨 Bahnhof verpasst!', '💨 Missed Your Stop!'),
          userChoice: userLabel,
          correctMain: targetJp,
          correctSub: `${target.de} • ${target.en}`,
          reason,
          speak: target.kana,
          targetEntry: target,
          wrongEntry: userGetsOff ? station : null,
          onContinue: () => {
            if (runtime.lives <= 0) endSession(false);
            else if (runtime.activeGame === 'shinkansen') startNextShinkansenTicket();
          }
        });
      }
    }

    /**
     * ============================================================================
     * 18f. SPIEL 10: KANJI-SCHMIEDE (RÄUMLICHE GUSSFORM FÜR 2–4 TEILE & KOMPOSITA!)
     * ============================================================================
     */
    const KANJI_FORGE_EXPLICIT_LAYOUT = {
      // 4-Teile-Kanji
      '朝': 'l3_r',     // 十 / 日 / 十 | 月
      '競': 'grid2x2',  // 立/兄 | 立/兄
      '能': 'grid2x2',  // ム/月 | ヒ/ヒ
      '愛': 'tb4',      // 爪 / 冖 / 心 / 夂
      // 3-Teile-Kanji
      '京': 'tmb', '五': 'tmb', '売': 'tmb', '奥': 'tmb', '寒': 'tmb',
      '春': 'tmb', '茶': 'tmb', '葉': 'tmb', '歯': 'tmb', '傘': 'tmb',
      '前': 't_lr', '夜': 't_lr', '宿': 't_lr',
      '新': 'tb_r', '親': 'tb_r',
      '塩': 'l_tb', '曜': 'l_tb', '濯': 'l_tb', '語': 'l_tb',
      '同': 'enc_tb', '厚': 'enc_tb',
      '両': 't_enc', '南': 't_enc', '向': 't_enc',
      // 2-Teile-Kanji: Überlagert / Strich-Kombination (freier Tiegel)
      '七': 'combo', '万': 'combo', '丈': 'combo', '中': 'combo', '丸': 'combo',
      '九': 'combo', '卵': 'combo', '少': 'combo', '本': 'combo', '来': 'combo',
      '東': 'combo', '犬': 'combo', '太': 'combo', '夫': 'combo', '束': 'combo',
      '氷': 'combo', '乗': 'combo', '弱': 'combo', '未': 'combo', '末': 'combo',
      // 2-Teile-Kanji: Umfassung / Dach / Weg / Tor (Außen + Innen)
      '国': 'enc', '困': 'enc', '回': 'enc', '四': 'enc', '園': 'enc', '図': 'enc',
      '聞': 'enc', '問': 'enc', '開': 'enc', '閉': 'enc', '間': 'enc', '関': 'enc',
      '達': 'enc', '道': 'enc', '近': 'enc', '起': 'enc', '遅': 'enc', '違': 'enc',
      '遠': 'enc', '返': 'enc', '辺': 'enc', '週': 'enc', '遊': 'enc', '過': 'enc',
      '込': 'enc', '送': 'enc', '通': 'enc', '運': 'enc', '途': 'enc', '連': 'enc',
      '選': 'enc', '店': 'enc', '座': 'enc', '庭': 'enc', '広': 'enc', '庫': 'enc',
      '廊': 'enc', '序': 'enc', '痛': 'enc', '疲': 'enc', '病': 'enc', '療': 'enc',
      '履': 'enc', '屋': 'enc', '局': 'enc', '届': 'enc', '匹': 'enc', '医': 'enc',
      '区': 'enc', '肉': 'enc', '冊': 'enc', '円': 'enc', '風': 'enc', '灰': 'enc',
      '石': 'enc', '磨': 'enc', '気': 'enc', '建': 'enc', '戻': 'enc',
      // 2-Teile-Kanji: Oben / Unten
      '上': 'tb', '下': 'tb', '主': 'tb', '元': 'tb', '兄': 'tb', '先': 'tb',
      '公': 'tb', '六': 'tb', '写': 'tb', '冬': 'tb', '分': 'tb', '勢': 'tb',
      '千': 'tb', '午': 'tb', '半': 'tb', '去': 'tb', '古': 'tb', '台': 'tb',
      '号': 'tb', '名': 'tb', '堂': 'tb', '士': 'tb', '声': 'tb', '夏': 'tb',
      '天': 'tb', '字': 'tb', '安': 'tb', '官': 'tb', '室': 'tb', '家': 'tb',
      '差': 'tb', '忘': 'tb', '悪': 'tb', '意': 'tb', '早': 'tb', '昼': 'tb',
      '暑': 'tb', '曇': 'tb', '書': 'tb', '果': 'tb', '業': 'tb', '歩': 'tb',
      '点': 'tb', '男': 'tb', '白': 'tb', '百': 'tb', '皆': 'tb', '着': 'tb',
      '空': 'tb', '章': 'tb', '符': 'tb', '筆': 'tb', '筒': 'tb', '答': 'tb',
      '箱': 'tb', '箸': 'tb', '置': 'tb', '習': 'tb', '背': 'tb', '花': 'tb',
      '若': 'tb', '英': 'tb', '荷': 'tb', '菓': 'tb', '菜': 'tb', '薬': 'tb',
      '見': 'tb', '警': 'tb', '買': 'tb', '貸': 'tb', '質': 'tb', '赤': 'tb',
      '走': 'tb', '足': 'tb', '音': 'tb', '雪': 'tb', '雲': 'tb', '零': 'tb',
      '電': 'tb', '青': 'tb', '看': 'tb', '察': 'tb', '苦': 'tb', '寺': 'tb',
      '究': 'tb', '界': 'tb', '思': 'tb', '悲': 'tb', '喜': 'tb', '怒': 'tb',
      '笑': 'tb', '告': 'tb', '宅': 'tb', '泉': 'tb', '紫': 'tb', '華': 'tb',
      '農': 'tb', '髪': 'tb', '驚': 'tb', '守': 'tb', '恋': 'tb', '費': 'tb',
      '普': 'tb', '簡': 'tb', '易': 'tb', '煮': 'tb', '腐': 'tb', '袋': 'tb',
      '肩': 'tb', '血': 'tb', '息': 'tb', '想': 'tb', '負': 'tb', '並': 'tb',
      '再': 'tb', '全': 'tb', '今': 'tb', '会': 'tb', '光': 'tb'
    };

    function getKanjiForgeLayout(ch, items) {
      const n = items.length;
      const exp = KANJI_FORGE_EXPLICIT_LAYOUT[ch];
      if (exp) {
        if (n === 2 && ['lr', 'tb', 'enc', 'combo'].includes(exp)) return exp;
        if (n === 3 && ['tmb', 't_lr', 'tb_r', 'l_tb', 'enc_tb', 't_enc'].includes(exp)) return exp;
        if (n === 4 && ['l3_r', 'grid2x2', 'tb4'].includes(exp)) return exp;
      }
      if (n === 2) {
        const r0 = items[0] ? items[0].symbol : '';
        if ('辶囗門广疒尸匚冂几厂廴走'.includes(r0)) return 'enc';
        if ('艹宀冖穴竹⺮雨亠丷罒'.includes(r0)) return 'tb';
        return 'lr';
      }
      if (n === 3) {
        const r0 = items[0] ? items[0].symbol : '';
        if ('亻氵扌木言糸金女口日月火土禾牛犭忄衤飠馬革車矢弓阝'.includes(r0)) return 'l_tb';
        return 'tmb';
      }
      return 'tb4';
    }

    function getForgeSlotLabels(layout, count) {
      const L = (de, en) => t(de, en);
      if (layout === 'compound') return Array.from({ length: count }, (_, i) => L(`${i + 1}. Kanji`, `#${i + 1} Kanji`));
      if (layout === 'lr') return [L('⬅ Links', '⬅ Left'), L('➡ Rechts', '➡ Right')];
      if (layout === 'tb') return [L('⬆ Oben', '⬆ Top'), L('⬇ Unten', '⬇ Bottom')];
      if (layout === 'enc') return [L('⬜ Außen', '⬜ Outer'), L('▪ Innen', '▪ Inner')];
      if (layout === 'combo') return [L('🔥 Teil A', '🔥 Part A'), L('🔥 Teil B', '🔥 Part B')];
      if (layout === 'tmb') return [L('⬆ Oben', '⬆ Top'), L('● Mitte', '● Mid'), L('⬇ Unten', '⬇ Bottom')];
      if (layout === 't_lr') return [L('⬆ Oben', '⬆ Top'), L('↙ Unten-L', '↙ Bot-L'), L('↘ Unten-R', '↘ Bot-R')];
      if (layout === 'tb_r') return [L('↖ Links-O', '↖ Left-T'), L('↙ Links-U', '↙ Left-B'), L('➡ Rechts', '➡ Right')];
      if (layout === 'l_tb') return [L('⬅ Links', '⬅ Left'), L('↗ Rechts-O', '↗ Right-T'), L('↘ Rechts-U', '↘ Right-B')];
      if (layout === 'enc_tb') return [L('⬜ Außen', '⬜ Outer'), L('⬆ Innen-O', '⬆ In-Top'), L('⬇ Innen-U', '⬇ In-Bot')];
      if (layout === 't_enc') return [L('⬆ Oben', '⬆ Top'), L('⬜ Rahmen', '⬜ Frame'), L('▪ Innen', '▪ Inner')];
      if (layout === 'l3_r') return [L('↖ L-Oben', '↖ L-Top'), L('⬅ L-Mitte', '⬅ L-Mid'), L('↙ L-Unten', '↙ L-Bot'), L('➡ Rechts', '➡ Right')];
      if (layout === 'grid2x2') return [L('↖ Oben-L', '↖ Top-L'), L('↙ Unten-L', '↙ Bot-L'), L('↗ Oben-R', '↗ Top-R'), L('↘ Unten-R', '↘ Bot-R')];
      return Array.from({ length: count }, (_, i) => L(`Ebene ${i + 1}`, `Layer ${i + 1}`));
    }

    function parseRadicalPart(raw) {
      const clean = String(raw || '').trim();
      const tokens = clean.split(/\s+/);
      return {
        key: clean,
        symbol: tokens[0] || clean,
        label: tokens.slice(1).join(' ') || clean
      };
    }

    function getForgeTargetForEntry(entry) {
      if (!entry || !hasDistinctKanji(entry)) return null;
      const chars = extractKanjiChars(entry.kanji);
      // Modus A: 2–4 Kanji-Komposit (z. B. 自分 -> 自+分, 飛行機 -> 飛+行+機, 自動販売機 -> 4 Slots!)
      if (chars.length >= 2 && chars.length <= 4) {
        const labels = getForgeSlotLabels('compound', chars.length);
        return {
          mode: 'compound',
          layout: 'compound',
          positional: true,
          word: entry.kanji,
          chars,
          items: chars.map((ch, idx) => {
            const info = getKanjiMetaInfo(ch, entry);
            const mean = (info && info[0] && info[0] !== 'Kanji') ? info[0] : ch;
            return { key: ch, symbol: ch, meaning: mean, slotLabel: labels[idx] };
          })
        };
      }
      // Modus B: 1 Einzel-Kanji mit 2–4 klaren, lesbaren Bausteinen in echter räumlicher Gussform!
      if (chars.length === 1) {
        const ch = chars[0];
        const info = getKanjiMetaInfo(ch, entry);
        const parts = String((info && info[1]) || '').split('+').map(s => s.trim()).filter(Boolean);
        if (parts.length >= 2 && parts.length <= 4 && parts.every(isCleanRadicalLabel)) {
          const parsed = parts.map(parseRadicalPart);
          const layout = getKanjiForgeLayout(ch, parsed);
          const labels = getForgeSlotLabels(layout, parsed.length);
          const items = parsed.map((p, idx) => ({ ...p, slotLabel: labels[idx] }));
          return {
            mode: 'radical',
            layout,
            positional: layout !== 'combo',
            ch,
            word: entry.kanji,
            meaning: (info && info[0] && info[0] !== 'Kanji') ? info[0] : entry.de,
            items
          };
        }
      }
      return null;
    }

    function updateForgeBladeHeat(filledCount, totalCount) {
      const grp = $('forgeBladeGroup');
      if (!grp) return;
      const ratio = totalCount > 0 ? filledCount / totalCount : 0;
      const level = ratio >= 1 ? 3 : (ratio >= 0.65 ? 2 : (ratio > 0 ? 1 : 0));
      grp.className.baseVal = `forge-blade-heat-${level}`;
    }

    function triggerForgeStrikeFx(isComplete = false) {
      const hammer = $('forgeHammerIcon');
      if (hammer) {
        hammer.classList.remove('forge-hammer-hit');
        void hammer.offsetWidth;
        hammer.classList.add('forge-hammer-hit');
      }
      const zone = $('forgeAnvilZone');
      if (!zone) return;
      const count = isComplete ? 16 : 8;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        dot.className = 'forge-spark-dot';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const dist = (isComplete ? 48 : 28) + Math.random() * (isComplete ? 46 : 26);
        dot.style.left = '50%';
        dot.style.top = '48%';
        dot.style.setProperty('--sx', `${Math.round(Math.cos(angle) * dist)}px`);
        dot.style.setProperty('--sy', `${Math.round(Math.sin(angle) * dist - 12)}px`);
        zone.appendChild(dot);
        setTimeout(() => dot.remove(), 560);
      }
    }

    function launchKanjiForge(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'forge';
      runtime.setupGame = 'forge';
      const rawPool = buildSessionPool(forcedList);
      const forgePool = rawPool.filter(e => Boolean(getForgeTargetForEntry(e)));
      if (forgePool.length === 0) {
        triggerFeedback(false, t('Keine schmiedbaren Kanji in dieser Auswahl – starte Sumo!', 'No forgeable Kanji here — launching Sumo!'));
        launchSumo(forcedList);
        return;
      }
      runtime.sessionPool = forgePool;
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? Math.min(6, forgePool.length)
        : (runtime.cfg.source === 'due_only' ? forgePool.length : 0);
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.forgeQueue = runtime.tutorContext ? shuffleCopy(forgePool).slice(0, runtime.sessionGoalTotal) : [];
      runtime.forgeTarget = null;
      runtime.forgePlaced = [];
      runtime.forgeActiveSlot = 0;
      runtime.forgeOptions = [];
      runtime.forgeLock = false;

      showOnlyView('gameForge');
      updateHud();
      nextForgeRound();
    }

    function getForgeLayoutBadgeText(spec) {
      if (spec.mode === 'compound') return t(`⚔️ ${spec.items.length}er-Wort-Kanji`, `⚔️ ${spec.items.length}-Kanji Compound`);
      const map = {
        lr: t('🔥 Links | Rechts', '🔥 Left | Right'),
        tb: t('🔥 Oben / Unten', '🔥 Top / Bottom'),
        enc: t('🔥 Außen [ Innen ]', '🔥 Outer [ Inner ]'),
        combo: t('🔥 Schmiede-Tiegel', '🔥 Forge Crucible'),
        tmb: t('🔥 3 Ebenen (O/M/U)', '🔥 3 Layers (T/M/B)'),
        t_lr: t('🔥 Oben + L | R', '🔥 Top + L | R'),
        tb_r: t('🔥 Links (O/U) | R', '🔥 Left (T/B) | R'),
        l_tb: t('🔥 L | Rechts (O/U)', '🔥 L | Right (T/B)'),
        enc_tb: t('🔥 Rahmen [ O/U ]', '🔥 Frame [ T/B ]'),
        t_enc: t('🔥 Oben + Rahmen', '🔥 Top + Frame'),
        l3_r: t('🔥 4 Teile (3×L | R)', '🔥 4 Parts (3×L | R)'),
        grid2x2: t('🔥 4 Teile (2×2)', '🔥 4 Parts (2×2)'),
        tb4: t('🔥 4 Ebenen (O→U)', '🔥 4 Layers (T→B)')
      };
      return map[spec.layout] || t('🔥 Gussform schmieden', '🔥 Forge Mold');
    }

    function nextForgeRound() {
      if (runtime.activeGame !== 'forge') return;
      sfx.stop();
      if (runtime.lives <= 0) { endSession(false); return; }
      if (runtime.tutorContext && runtime.forgeQueue.length === 0) { endSession(true); return; }
      if (!runtime.tutorContext && runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) { endSession(true); return; }

      const entry = runtime.tutorContext ? runtime.forgeQueue.shift() : nextEntryFromPool();
      const spec = getForgeTargetForEntry(entry);
      if (!entry || !spec) { endSession(true); return; }

      runtime.forgeTarget = { entry, ...spec, usedHint: false, hintStage: 0, mistakes: 0 };
      runtime.forgePlaced = new Array(spec.items.length).fill(null);
      runtime.forgeActiveSlot = 0;
      runtime.forgeLock = false;
      runtime.promptShownAt = Date.now();
      updateForgeBladeHeat(0, spec.items.length);

      const confPartners = getTopConfusionPartnerIds(entry.id)
        .map(id => getAllEntries().find(x => x.id === id))
        .filter(Boolean);
      const extraSources = [...confPartners, ...pickDistractors(entry, getDistractorPool(), 6, 'hard')];
      const totalBtns = spec.items.length >= 4 ? 8 : 6;
      const wantDist = Math.max(2, totalBtns - spec.items.length);

      if (spec.mode === 'compound') {
        const neededChars = new Set(spec.chars);
        const distChars = [];
        const addDistChar = (ch) => {
          if (!ch || !/[\u4e00-\u9faf]/.test(ch) || neededChars.has(ch) || distChars.includes(ch)) return;
          distChars.push(ch);
        };
        spec.chars.forEach(targetCh => {
          for (const grp of KANJI_SIMILAR_GROUPS) {
            if (grp.includes(targetCh)) {
              for (const gch of grp) addDistChar(gch);
            }
          }
        });
        extraSources.forEach(other => extractKanjiChars(other.kanji || '').forEach(addDistChar));
        const fallbackKeys = shuffleCopy(Object.keys(KANJI_COMPONENTS));
        for (const k of fallbackKeys) {
          if (distChars.length >= 8) break;
          addDistChar(k);
        }
        const pickedDist = shuffleCopy(distChars).slice(0, wantDist).map((ch, idx) => {
          const info = getKanjiMetaInfo(ch, null);
          const mean = (info && info[0] && info[0] !== 'Kanji') ? info[0] : ch;
          return { id: `no_${idx}`, key: ch, symbol: ch, meaning: mean, isNeeded: false, used: false };
        });
        runtime.forgeOptions = shuffleCopy([
          ...spec.items.map((it, idx) => ({ id: `ok_${idx}`, key: it.key, symbol: it.symbol, meaning: it.meaning, isNeeded: true, used: false })),
          ...pickedDist
        ]);
      } else {
        const neededKeys = new Set(spec.items.map(i => i.key));
        const neededSymbols = new Set(spec.items.map(i => i.symbol));
        const distParts = [];
        const usedSym = new Set(neededSymbols);
        const addPart = (raw) => {
          const clean = String(raw || '').trim();
          if (!clean || neededKeys.has(clean) || !isCleanRadicalLabel(clean)) return;
          const parsed = parseRadicalPart(clean);
          if (usedSym.has(parsed.symbol)) return;
          usedSym.add(parsed.symbol);
          distParts.push(parsed);
        };
        extraSources.forEach(other => {
          extractKanjiChars(other.kanji || '').forEach(ch => {
            const info = getKanjiMetaInfo(ch, other);
            String((info && info[1]) || '').split('+').forEach(addPart);
          });
        });
        const fallbackKeys = shuffleCopy(Object.keys(KANJI_COMPONENTS));
        for (const k of fallbackKeys) {
          if (distParts.length >= 8) break;
          String(KANJI_COMPONENTS[k][1] || '').split('+').forEach(addPart);
        }
        runtime.forgeOptions = shuffleCopy([
          ...spec.items.map((it, idx) => ({ id: `ok_${idx}`, key: it.key, symbol: it.symbol, label: it.label, isNeeded: true, used: false })),
          ...distParts.slice(0, wantDist).map((it, idx) => ({ id: `no_${idx}`, key: it.key, symbol: it.symbol, label: it.label, isNeeded: false, used: false }))
        ]);
      }

      const goalDisp = runtime.sessionGoalTotal || runtime.sessionPool.length || 6;
      if ($('forgeCounterPill')) $('forgeCounterPill').textContent = `⚒️ ${Math.min(goalDisp, runtime.solved + 1)}/${goalDisp}`;
      if ($('forgeModeBadge')) $('forgeModeBadge').textContent = getForgeLayoutBadgeText(spec);
      if ($('forgeEmoji')) $('forgeEmoji').textContent = entry.scene || '⚒️';
      if ($('forgeMeaning')) $('forgeMeaning').textContent = store.settings.lang === 'en' ? (entry.en || entry.de) : entry.de;
      if ($('forgeReading')) $('forgeReading').textContent = entry.kana;
      if ($('forgeWordHint')) {
        if (spec.mode !== 'compound' && entry.kanji && entry.kanji.length > 1) {
          $('forgeWordHint').textContent = entry.kanji.replace(spec.ch, '【？】');
        } else {
          $('forgeWordHint').textContent = '';
        }
      }
      if ($('forgeResultKanji')) {
        $('forgeResultKanji').textContent = spec.mode === 'compound' ? spec.word : spec.ch;
        $('forgeResultKanji').classList.add('hidden');
      }
      if ($('forgeTipLine')) $('forgeTipLine').textContent = '';
      if ($('forgeHintBtn')) $('forgeHintBtn').textContent = t('💡 Tipp', '💡 Hint');

      // Direkt beim Laden des neuen Wortes die japanische Lesung abspielen!
      sfx.speak(entry.kana, false, 'ja-JP');

      renderForgeBoard();
      updateHud();
    }

    function createForgeSlotEl(idx, compact = false) {
      const target = runtime.forgeTarget;
      const item = target.items[idx];
      const chosen = runtime.forgePlaced[idx];
      const isActive = !chosen && target.positional && idx === runtime.forgeActiveSlot;

      const el = document.createElement('button');
      el.type = 'button';
      el.dataset.forgeSlot = String(idx);
      el.disabled = Boolean(chosen) || runtime.forgeLock || !target.positional;
      const padCls = compact ? 'px-2 py-1 min-w-[54px] min-h-[38px]' : 'px-3 py-1.5 min-w-[74px] min-h-[48px]';
      if (chosen) {
        el.className = `forge-anvil-slot-filled ${padCls} rounded-xl flex flex-col items-center justify-center anim-pop`;
        const subTxt = target.mode === 'compound' ? chosen.meaning : chosen.label;
        el.innerHTML = `<span class="jp ${compact ? 'text-lg' : 'text-2xl'} font-black text-amber-100 leading-none">${escapeHtml(chosen.symbol)}</span><span class="text-[9px] font-bold text-amber-200/95 leading-tight mt-0.5 max-w-[76px] truncate">${escapeHtml(subTxt)}</span>`;
      } else {
        el.className = `forge-anvil-slot ${isActive ? 'forge-anvil-slot-active' : 'opacity-80 hover:opacity-100'} ${padCls} rounded-xl flex flex-col items-center justify-center ${target.positional ? 'cursor-pointer' : ''}`;
        el.innerHTML = `<span class="text-[9px] font-black ${isActive ? 'text-amber-300' : 'text-orange-200/80'} leading-none">${escapeHtml(item.slotLabel)}</span><span class="${compact ? 'text-xs' : 'text-sm'} font-black ${isActive ? 'text-white' : 'text-orange-300/75'} leading-tight">？</span>`;
        if (target.positional) {
          el.addEventListener('click', () => {
            if (runtime.forgeLock || runtime.forgePlaced[idx]) return;
            runtime.forgeActiveSlot = idx;
            target.hintStage = 0;
            if ($('forgeHintBtn')) $('forgeHintBtn').textContent = t('💡 Tipp', '💡 Hint');
            if ($('forgeTipLine')) $('forgeTipLine').textContent = '';
            renderForgeBoard();
          });
        }
      }
      return el;
    }

    function renderForgeBoard() {
      const target = runtime.forgeTarget;
      const slotsWrap = $('forgeSlotsWrap');
      const grid = $('forgePartsGrid');
      if (!target || !slotsWrap || !grid) return;

      const filledCount = runtime.forgePlaced.filter(Boolean).length;
      updateForgeBladeHeat(filledCount, target.items.length);

      slotsWrap.innerHTML = '';
      const frame = document.createElement('div');
      frame.className = 'forge-mold-frame inline-flex items-center justify-center';
      const ly = target.layout;

      if (ly === 'compound' || ly === 'combo') {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-center gap-1.5 flex-wrap';
        target.items.forEach((_, idx) => {
          if (idx > 0 && ly === 'combo') {
            const plus = document.createElement('span');
            plus.className = 'text-sm font-black text-orange-300';
            plus.textContent = '+';
            row.appendChild(plus);
          }
          row.appendChild(createForgeSlotEl(idx, target.items.length >= 4));
        });
        frame.appendChild(row);
      } else if (ly === 'lr') {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-2 gap-1.5 min-w-[168px]';
        row.appendChild(createForgeSlotEl(0));
        row.appendChild(createForgeSlotEl(1));
        frame.appendChild(row);
      } else if (ly === 'tb') {
        const col = document.createElement('div');
        col.className = 'flex flex-col gap-1.5 min-w-[144px]';
        col.appendChild(createForgeSlotEl(0, true));
        col.appendChild(createForgeSlotEl(1, true));
        frame.appendChild(col);
      } else if (ly === 'enc' || ly === 'enc_tb') {
        const outerChosen = runtime.forgePlaced[0];
        const outerActive = !outerChosen && runtime.forgeActiveSlot === 0;
        const box = document.createElement('div');
        box.className = `forge-enc-outer ${outerChosen ? 'forge-enc-outer-filled' : (outerActive ? 'forge-enc-outer-active' : '')}`;
        const hdr = document.createElement('button');
        hdr.type = 'button';
        hdr.dataset.forgeSlot = '0';
        hdr.disabled = Boolean(outerChosen) || runtime.forgeLock;
        hdr.className = 'flex items-center justify-between gap-2 px-2 py-0.5 rounded-lg bg-stone-950/65 text-left cursor-pointer';
        hdr.innerHTML = outerChosen
          ? `<span class="text-[10px] font-black text-amber-200">${escapeHtml(target.items[0].slotLabel)}</span><span class="jp text-xl font-black text-amber-100 leading-none">${escapeHtml(outerChosen.symbol)} <span class="text-[10px] font-bold text-amber-200">${escapeHtml(outerChosen.label)}</span></span>`
          : `<span class="text-[10px] font-black ${outerActive ? 'text-amber-300' : 'text-orange-200/80'}">${escapeHtml(target.items[0].slotLabel)}</span><span class="text-xs font-black text-white">？</span>`;
        if (!outerChosen) {
          hdr.addEventListener('click', () => {
            if (runtime.forgeLock) return;
            runtime.forgeActiveSlot = 0;
            if ($('forgeTipLine')) $('forgeTipLine').textContent = t(`Aktives Feld: ${target.items[0].slotLabel}`, `Active slot: ${target.items[0].slotLabel}`);
            renderForgeBoard();
          });
        }
        box.appendChild(hdr);
        const innerWrap = document.createElement('div');
        innerWrap.className = 'pl-3 pr-1 flex flex-col gap-1';
        innerWrap.appendChild(createForgeSlotEl(1, true));
        if (ly === 'enc_tb') innerWrap.appendChild(createForgeSlotEl(2, true));
        box.appendChild(innerWrap);
        frame.appendChild(box);
      } else if (ly === 'tmb') {
        const col = document.createElement('div');
        col.className = 'flex flex-col gap-1 min-w-[144px]';
        [0, 1, 2].forEach(i => col.appendChild(createForgeSlotEl(i, true)));
        frame.appendChild(col);
      } else if (ly === 't_lr') {
        const col = document.createElement('div');
        col.className = 'flex flex-col gap-1 min-w-[168px]';
        col.appendChild(createForgeSlotEl(0, true));
        const bot = document.createElement('div');
        bot.className = 'grid grid-cols-2 gap-1';
        bot.appendChild(createForgeSlotEl(1, true));
        bot.appendChild(createForgeSlotEl(2, true));
        col.appendChild(bot);
        frame.appendChild(col);
      } else if (ly === 'tb_r') {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-2 gap-1.5 items-stretch min-w-[172px]';
        const left = document.createElement('div');
        left.className = 'flex flex-col gap-1';
        left.appendChild(createForgeSlotEl(0, true));
        left.appendChild(createForgeSlotEl(1, true));
        row.appendChild(left);
        row.appendChild(createForgeSlotEl(2, true));
        frame.appendChild(row);
      } else if (ly === 'l_tb') {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-2 gap-1.5 items-stretch min-w-[172px]';
        row.appendChild(createForgeSlotEl(0, true));
        const right = document.createElement('div');
        right.className = 'flex flex-col gap-1';
        right.appendChild(createForgeSlotEl(1, true));
        right.appendChild(createForgeSlotEl(2, true));
        row.appendChild(right);
        frame.appendChild(row);
      } else if (ly === 't_enc') {
        const col = document.createElement('div');
        col.className = 'flex flex-col gap-1 min-w-[168px]';
        col.appendChild(createForgeSlotEl(0, true));
        const bot = document.createElement('div');
        bot.className = 'grid grid-cols-2 gap-1';
        bot.appendChild(createForgeSlotEl(1, true));
        bot.appendChild(createForgeSlotEl(2, true));
        col.appendChild(bot);
        frame.appendChild(col);
      } else if (ly === 'l3_r') {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-2 gap-1.5 items-stretch min-w-[178px]';
        const left = document.createElement('div');
        left.className = 'flex flex-col gap-1';
        [0, 1, 2].forEach(i => left.appendChild(createForgeSlotEl(i, true)));
        row.appendChild(left);
        row.appendChild(createForgeSlotEl(3, true));
        frame.appendChild(row);
      } else if (ly === 'grid2x2') {
        const row = document.createElement('div');
        row.className = 'grid grid-cols-2 gap-1.5 min-w-[172px]';
        const left = document.createElement('div');
        left.className = 'flex flex-col gap-1';
        left.appendChild(createForgeSlotEl(0, true));
        left.appendChild(createForgeSlotEl(1, true));
        const right = document.createElement('div');
        right.className = 'flex flex-col gap-1';
        right.appendChild(createForgeSlotEl(2, true));
        right.appendChild(createForgeSlotEl(3, true));
        row.appendChild(left);
        row.appendChild(right);
        frame.appendChild(row);
      } else {
        const col = document.createElement('div');
        col.className = 'grid grid-cols-2 gap-1 min-w-[172px]';
        target.items.forEach((_, idx) => col.appendChild(createForgeSlotEl(idx, true)));
        frame.appendChild(col);
      }
      slotsWrap.appendChild(frame);

      grid.className = runtime.forgeOptions.length > 6
        ? 'forge-grate-tray rounded-2xl p-2 grid grid-cols-4 gap-2'
        : 'forge-grate-tray rounded-2xl p-2.5 grid grid-cols-3 gap-2.5';
      grid.innerHTML = '';
      runtime.forgeOptions.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = opt.used || runtime.forgeLock;
        btn.className = opt.used
          ? 'py-2 px-1.5 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex flex-col items-center justify-center min-h-[58px] opacity-35'
          : 'forge-stone-btn py-2 px-1.5 rounded-2xl flex flex-col items-center justify-center min-h-[58px] cursor-pointer';
        if (target.mode === 'compound') {
          btn.innerHTML = `<span class="jp text-2xl sm:text-3xl font-black leading-none">${escapeHtml(opt.symbol)}</span>`;
        } else {
          btn.innerHTML = `<span class="jp text-2xl font-black leading-none">${escapeHtml(opt.symbol)}</span><span class="text-[10px] font-extrabold text-orange-200 leading-tight mt-1 max-w-full truncate">${escapeHtml(opt.label)}</span>`;
        }
        if (!opt.used && !runtime.forgeLock) {
          attachForgeDragAndTap(btn, opt);
        }
        grid.appendChild(btn);
      });
    }

    function attachForgeDragAndTap(btn, opt) {
      let movedDist = 0;
      let startX = 0;
      let startY = 0;
      let ghost = null;
      let hoveredSlotEl = null;

      const setSlotsBeacon = (on) => {
        document.querySelectorAll('#forgeSlotsWrap [data-forge-slot]').forEach(el => {
          const sIdx = parseInt(el.dataset.forgeSlot, 10);
          if (!Number.isNaN(sIdx) && !runtime.forgePlaced[sIdx]) {
            el.classList.toggle('forge-slot-beacon', on);
          } else {
            el.classList.remove('forge-slot-beacon');
          }
        });
      };

      const clearHover = () => {
        if (hoveredSlotEl) {
          hoveredSlotEl.classList.remove('forge-slot-drop-hover');
          hoveredSlotEl = null;
        }
      };
      const cleanup = () => {
        clearHover();
        setSlotsBeacon(false);
        if (ghost) { ghost.remove(); ghost = null; }
        btn.style.opacity = '';
      };

      btn.addEventListener('pointerdown', ev => {
        if (runtime.forgeLock || runtime.correctionOpen || opt.used) return;
        ev.preventDefault();
        sfx.unlock(true);
        startX = ev.clientX;
        startY = ev.clientY;
        movedDist = 0;
        try { btn.setPointerCapture(ev.pointerId); } catch (e) {}

        // SOFORT sichtbar abheben beim Antippen, damit Drag & Drop sofort fühlbar & klar ist!
        btn.style.opacity = '0.22';
        ghost = document.createElement('div');
        ghost.className = 'forge-drag-ghost';
        ghost.innerHTML = `<span class="jp text-3xl font-black leading-none">${escapeHtml(opt.symbol)}</span>`;
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
        document.body.appendChild(ghost);
        setSlotsBeacon(true);

        const onMove = moveEv => {
          movedDist = Math.max(movedDist, Math.hypot(moveEv.clientX - startX, moveEv.clientY - startY));
          if (ghost) {
            ghost.style.left = `${moveEv.clientX}px`;
            ghost.style.top = `${moveEv.clientY}px`;
            const under = document.elementFromPoint(moveEv.clientX, moveEv.clientY);
            const slotEl = under && under.closest ? under.closest('[data-forge-slot]') : null;
            if (slotEl !== hoveredSlotEl) {
              clearHover();
              if (slotEl) {
                const sIdx = parseInt(slotEl.dataset.forgeSlot, 10);
                if (!Number.isNaN(sIdx) && !runtime.forgePlaced[sIdx]) {
                  hoveredSlotEl = slotEl;
                  hoveredSlotEl.classList.add('forge-slot-drop-hover');
                }
              }
            }
          }
        };

        const onUp = upEv => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerup', onUp);
          btn.removeEventListener('pointercancel', onCancel);
          try { btn.releasePointerCapture(upEv.pointerId); } catch (e) {}
          const under = document.elementFromPoint(upEv.clientX, upEv.clientY);
          const slotEl = under && under.closest ? under.closest('[data-forge-slot]') : null;
          const inAnvil = Boolean(under && under.closest && (under.closest('#forgeSlotsWrap') || under.closest('#forgeAnvilZone')));
          cleanup();
          if (slotEl) {
            const sIdx = parseInt(slotEl.dataset.forgeSlot, 10);
            if (!Number.isNaN(sIdx) && !runtime.forgePlaced[sIdx]) {
              handleForgePartTap(opt, btn, sIdx);
            }
          } else if (inAnvil && movedDist > 18) {
            // Auf den Amboss gezogen -> ins nächste freie Feld einrasten
            handleForgePartTap(opt, btn, -1);
          } else if (movedDist <= 10) {
            // Kurzes Antippen ohne Ziehen: kurz die Amboss-Felder aufleuchten lassen als visuelles Signal!
            setSlotsBeacon(true);
            setTimeout(() => setSlotsBeacon(false), 650);
          }
        };

        const onCancel = () => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerup', onUp);
          btn.removeEventListener('pointercancel', onCancel);
          cleanup();
        };

        btn.addEventListener('pointermove', onMove);
        btn.addEventListener('pointerup', onUp);
        btn.addEventListener('pointercancel', onCancel);
      });
    }

    function handleForgePartTap(opt, btnEl, forcedSlotIdx = -1) {
      if (runtime.forgeLock || runtime.correctionOpen || !runtime.forgeTarget || opt.used) return;
      sfx.unlock(true);
      const target = runtime.forgeTarget;

      // Ziel-Feld bestimmen (beim Drag & Drop exakt das Zielfeld, sonst aktives freies Feld)
      let slotIdx = (forcedSlotIdx >= 0 && forcedSlotIdx < target.items.length && !runtime.forgePlaced[forcedSlotIdx])
        ? forcedSlotIdx
        : runtime.forgeActiveSlot;
      if (slotIdx < 0 || slotIdx >= target.items.length || runtime.forgePlaced[slotIdx]) {
        slotIdx = runtime.forgePlaced.findIndex(x => !x);
        runtime.forgeActiveSlot = slotIdx;
      }
      const expectedItem = target.items[slotIdx];

      let isRightNow = false;
      let otherEmptyIdx = -1;

      if (target.positional) {
        if (expectedItem && opt.symbol === expectedItem.symbol) {
          isRightNow = true;
        } else {
          otherEmptyIdx = target.items.findIndex((it, idx) => !runtime.forgePlaced[idx] && it.symbol === opt.symbol);
        }
      } else {
        // Freier Tiegel (überlagerte Strich-Kanji wie 東/本/中)
        const matchSlot = target.items.findIndex((it, idx) => !runtime.forgePlaced[idx] && it.symbol === opt.symbol);
        if (matchSlot >= 0) {
          isRightNow = true;
          slotIdx = matchSlot;
        }
      }

      if (isRightNow) {
        opt.used = true;
        target.hintStage = 0;
        if ($('forgeHintBtn')) $('forgeHintBtn').textContent = t('💡 Tipp', '💡 Hint');
        runtime.forgePlaced[slotIdx] = opt;
        const nextEmpty = runtime.forgePlaced.findIndex(x => !x);
        runtime.forgeActiveSlot = nextEmpty >= 0 ? nextEmpty : 0;
        const isComplete = nextEmpty === -1;
        triggerForgeStrikeFx(isComplete);
        renderForgeBoard();

        if (isComplete) {
          runtime.forgeLock = true;
          const forgedText = target.mode === 'compound' ? target.word : target.ch;
          if ($('forgeResultKanji')) {
            $('forgeResultKanji').textContent = forgedText;
            $('forgeResultKanji').classList.remove('hidden');
          }
          const recipe = target.mode === 'compound'
            ? target.items.map(i => `${i.symbol} (${i.meaning})`).join(' + ')
            : target.items.map(i => `${i.symbol} (${i.label})`).join(' + ');
          if ($('forgeTipLine')) $('forgeTipLine').textContent = `✨ ${forgedText} = ${recipe}`;
          // handleEntrySuccess spielt automatisch sfx.gameHit('forge') -> sfx.forgeComplete()!
          handleEntrySuccess(target.entry, 26, 4800, `⚒️ ${forgedText} ✓`, Boolean(target.usedHint));
          if (runtime.activeGame === 'forge') store.bestForge = Math.max(store.bestForge || 0, runtime.score);
          let moved = false;
          const advance = () => {
            if (moved || runtime.activeGame !== 'forge') return;
            moved = true;
            runtime.forgeAdvanceFn = null;
            nextForgeRound();
          };
          runtime.forgeAdvanceFn = advance;
          sfx.speakThen(target.entry.kana, advance, { minDelayMs: 2100, afterEndMs: 450 });
        } else {
          sfx.forgeStrike();
          const nextItem = target.items[nextEmpty];
          if ($('forgeTipLine')) {
            const placedLbl = target.mode === 'compound' ? opt.meaning : opt.label;
            $('forgeTipLine').textContent = target.positional
              ? t(`🔥 ${opt.symbol} (${placedLbl}) sitzt! Jetzt: ${nextItem.slotLabel}`, `🔥 ${opt.symbol} (${placedLbl}) forged! Next: ${nextItem.slotLabel}`)
              : t(`🔥 ${opt.symbol} (${placedLbl}) glüht! Noch ${runtime.forgePlaced.filter(x => !x).length} Baustein…`, `🔥 ${opt.symbol} (${placedLbl}) glowing! ${runtime.forgePlaced.filter(x => !x).length} left…`);
          }
        }
        return;
      }

      // Falscher Baustein oder falsche Position -> sanfter Abzug (-0.5 ❤️) + sofort räumliche Erklärung!
      if (btnEl) {
        btnEl.classList.add('border-rose-500', 'bg-rose-500/25', 'anim-shake');
        setTimeout(() => btnEl.classList.remove('border-rose-500', 'bg-rose-500/25', 'anim-shake'), 380);
      }
      target.mistakes = (target.mistakes || 0) + 1;

      const recipe = target.mode === 'compound'
        ? target.items.map(i => `${i.slotLabel}: ${i.symbol} (${i.meaning})`).join(' · ')
        : target.items.map(i => `${i.slotLabel}: ${i.symbol} (${i.label})`).join(' · ');
      const optDesc = target.mode === 'compound' ? opt.meaning : opt.label;
      let liveMsg = '';
      if (otherEmptyIdx >= 0) {
        const rightSlotLbl = target.items[otherEmptyIdx].slotLabel;
        liveMsg = t(
          `↕️ ${opt.symbol} (${optDesc}) gehört nach „${rightSlotLbl}“ — erst Feld „${rightSlotLbl}“ antippen oder „${expectedItem.slotLabel}“ füllen!`,
          `↕️ ${opt.symbol} (${optDesc}) belongs in “${rightSlotLbl}” — tap “${rightSlotLbl}” first or fill “${expectedItem.slotLabel}”!`
        );
      } else if (target.mode === 'compound') {
        liveMsg = t(
          `❌ ${opt.symbol} = „${optDesc}“ — für ${expectedItem.slotLabel} brauchst du „${expectedItem.meaning}“!`,
          `❌ ${opt.symbol} = “${optDesc}” — ${expectedItem.slotLabel} needs “${expectedItem.meaning}”!`
        );
      } else {
        liveMsg = t(
          `❌ ${opt.symbol} (${optDesc}) gehört nicht zu „${target.meaning}“!`,
          `❌ ${opt.symbol} (${optDesc}) is not part of “${target.meaning}”!`
        );
      }
      if ($('forgeTipLine')) $('forgeTipLine').textContent = liveMsg;

      const forgedWord = target.mode === 'compound' ? target.word : target.ch;
      const correctMain = `${forgedWord} (${target.entry.kana})`;
      const fullReason = `${forgedWord} → ${recipe}.${target.entry.kanjiHint ? ` ${target.entry.kanjiHint}` : (target.entry.bridge ? ` ${target.entry.bridge}` : '')}`;

      handleEntryFailure(target.entry, {
        icon: target.entry.scene || '⛩️',
        userChoice: otherEmptyIdx >= 0
          ? `${t('Falsche Position', 'Wrong position')}: ${opt.symbol} → ${expectedItem.slotLabel}`
          : `${t('Falscher Baustein', 'Wrong part')}: ${opt.symbol} (${optDesc})`,
        correctMain,
        correctSub: `${target.entry.de} • ${target.entry.en}`,
        reason: fullReason,
        speak: target.entry.kana
      }, '', 0.5);

      if (runtime.tutorContext && runtime.forgeQueue.length < 18 && !runtime.forgeQueue.includes(target.entry)) {
        runtime.forgeQueue.push(target.entry);
      }
      if (runtime.lives <= 0) { endSession(false); return; }

      const showPopup = getErrorExplainPolicy() === 'always' || (getErrorExplainPolicy() !== 'never' && target.mistakes >= 2);
      if (showPopup) {
        showCorrectionModal({
          title: t('⛩️ Schmiede-Bauplan', '⛩️ Forge Blueprint'),
          userChoice: `${opt.symbol} (${optDesc})`,
          correctMain,
          correctSub: `${target.entry.de} • ${target.entry.en}`,
          reason: fullReason,
          speak: target.entry.kana,
          targetEntry: target.entry,
          onContinue: () => { if (runtime.lives <= 0) endSession(false); }
        });
      }
    }

    function useForgeHint() {
      if (runtime.activeGame !== 'forge' || runtime.forgeLock || !runtime.forgeTarget) return;
      sfx.unlock(true);
      const target = runtime.forgeTarget;
      let slotIdx = runtime.forgeActiveSlot;
      if (slotIdx < 0 || slotIdx >= target.items.length || runtime.forgePlaced[slotIdx]) {
        slotIdx = runtime.forgePlaced.findIndex(x => !x);
        runtime.forgeActiveSlot = slotIdx;
      }
      const expected = target.items[slotIdx];
      if (!expected) return;
      const matchOpt = runtime.forgeOptions.find(o => !o.used && o.symbol === expected.symbol);
      if (!matchOpt) return;
      target.usedHint = true;
      const desc = target.mode === 'compound' ? expected.meaning : expected.label;
      if ((target.hintStage || 0) === 0) {
        target.hintStage = 1;
        if ($('forgeTipLine')) {
          $('forgeTipLine').textContent = t(
            `💡 Tipp für ${expected.slotLabel}: bedeutet „${desc}“ (nochmal tippen = einsetzen)`,
            `💡 Hint for ${expected.slotLabel}: means “${desc}” (tap again to place)`
          );
        }
        if ($('forgeHintBtn')) $('forgeHintBtn').textContent = t('⚒️ Stein einsetzen', '⚒️ Place stone');
        return;
      }
      handleForgePartTap(matchOpt, null);
    }

    function useForgeSolution() {
      if (runtime.activeGame !== 'forge' || runtime.forgeLock || !runtime.forgeTarget) return;
      sfx.unlock(true);
      runtime.forgeLock = true;
      const target = runtime.forgeTarget;
      // Alle Felder mit der richtigen Lösung füllen
      target.items.forEach((it, idx) => {
        const opt = runtime.forgeOptions.find(o => o.symbol === it.symbol && !runtime.forgePlaced.includes(o));
        if (opt) { opt.used = true; runtime.forgePlaced[idx] = opt; }
      });
      renderForgeBoard();
      const forgedText = target.mode === 'compound' ? target.word : target.ch;
      if ($('forgeResultKanji')) {
        $('forgeResultKanji').textContent = forgedText;
        $('forgeResultKanji').classList.remove('hidden');
      }
      const recipe = target.mode === 'compound'
        ? target.items.map(i => `${i.symbol} (${i.meaning})`).join(' + ')
        : target.items.map(i => `${i.symbol} (${i.label})`).join(' + ');
      if ($('forgeTipLine')) $('forgeTipLine').textContent = `👁️ ${forgedText} = ${recipe} — ${t('Tippen für weiter →', 'Tap to continue →')}`;

      handleEntryFailure(target.entry, {
        icon: target.entry.scene || '⛩️',
        userChoice: t('Lösung angezeigt', 'Solution shown'),
        correctMain: `${forgedText} (${target.entry.kana})`,
        correctSub: `${target.entry.de} • ${target.entry.en}`,
        reason: `${forgedText} → ${recipe}`,
        speak: target.entry.kana
      }, '', 0.5);
      if (runtime.tutorContext && runtime.forgeQueue.length < 18 && !runtime.forgeQueue.includes(target.entry)) {
        runtime.forgeQueue.push(target.entry);
      }
      let moved = false;
      const advance = () => {
        if (moved || runtime.activeGame !== 'forge') return;
        moved = true;
        runtime.forgeAdvanceFn = null;
        if (runtime.lives <= 0) endSession(false);
        else nextForgeRound();
      };
      runtime.forgeAdvanceFn = advance;
      sfx.speakThen(target.entry.kana, advance, { minDelayMs: 2500, afterEndMs: 500 });
    }

    /**
     * ============================================================================
     * 18g. SPIEL 11: IZAKAYA-YOKOCHO (MINI-SATZ – RESPEKTIERT KANA/KANJI/BEIDES!)
     * ============================================================================
     */
    const IZAKAYA_CONTEXT_MAP = {
      // Verben
      'たべる': { jp: 'おなかが すいたから、ラーメンを【 ＿＿ 】。', de: 'Weil ich Hunger habe, [esse] ich Ramen.', en: 'I’m hungry, so I [eat] ramen.' },
      'のむ': { jp: 'のどが かわいたから、つめたい みずを【 ＿＿ 】。', de: 'Weil ich Durst habe, [trinke] ich kaltes Wasser.', en: 'I’m thirsty, so I [drink] cold water.' },
      'かう': { jp: 'スーパーで あたらしい りんごを【 ＿＿ 】。', de: 'Ich [kaufe] frische Äpfel im Supermarkt.', en: 'I [buy] fresh apples at the supermarket.' },
      'いく': { jp: 'あした でんしゃで とうきょうへ【 ＿＿ 】。', de: 'Morgen [fahre/gehe] ich mit dem Zug nach Tokio.', en: 'Tomorrow I [go] to Tokyo by train.' },
      'くる': { jp: 'ともだちが うちの パーティーに【 ＿＿ 】。', de: 'Mein Freund [kommt] zu meiner Party.', en: 'My friend [comes] to my party.' },
      'みる': { jp: 'えいがかんで おもしろい えいがを【 ＿＿ 】。', de: 'Im Kino [schaue] ich einen spannenden Film.', en: 'I [watch] an interesting movie at the cinema.' },
      'きく': { jp: 'まいにち おんがくを【 ＿＿ 】のが すきです。', de: 'Ich [höre] jeden Tag gern Musik.', en: 'I like [listening] to music every day.' },
      'いう': { jp: 'あさ あったら「おはよう」と【 ＿＿ 】。', de: 'Wenn man sich morgens trifft, [sagt] man „Guten Morgen“.', en: 'When you meet in the morning, you [say] “Good morning”.' },
      'しる': { jp: 'その ゆうめいな ニュースを よく【 ＿＿ 】。', de: 'Ich [kenne] diese bekannte Nachricht gut.', en: 'I [know] that famous news well.' },
      'とる': { jp: 'テーブルの うえから ペンを【 ＿＿ 】。', de: 'Ich [nehme] den Stift vom Tisch.', en: 'I [take] the pen from the table.' },
      'もつ': { jp: 'おもい かばんを てに【 ＿＿ 】。', de: 'Ich [halte/trage] die schwere Tasche in der Hand.', en: 'I [hold] the heavy bag in my hand.' },
      'よむ': { jp: 'ねる まえに おもしろい ほんを【 ＿＿ 】。', de: 'Vor dem Schlafen [lese] ich ein spannendes Buch.', en: 'Before sleeping I [read] an interesting book.' },
      'かく': { jp: 'ノートに にほんごの かんじを【 ＿＿ 】。', de: 'Ich [schreibe] japanische Kanji ins Heft.', en: 'I [write] Japanese Kanji in my notebook.' },
      'でる': { jp: 'あさ はちじに いえを【 ＿＿ 】。', de: 'Morgens um 8 Uhr [verlasse] ich das Haus.', en: 'At 8 a.m. I [leave] the house.' },
      'あう': { jp: 'えきの まえで ともだちに【 ＿＿ 】。', de: 'Vor dem Bahnhof [treffe] ich einen Freund.', en: 'I [meet] my friend in front of the station.' },
      'する': { jp: 'まいにち にほんごの べんきょうを【 ＿＿ 】。', de: 'Jeden Tag [mache] ich Japanisch-Übungen.', en: 'Every day I [do] Japanese study.' },
      'ある': { jp: 'つくえの うえに ほんが【 ＿＿ 】。', de: 'Auf dem Tisch [gibt es / liegt] ein Buch.', en: 'There [is] a book on the desk.' },
      'いる': { jp: 'こうえんに いぬが【 ＿＿ 】。', de: 'Im Park [ist] ein Hund.', en: 'There [is] a dog in the park.' },
      'わかる': { jp: 'この にほんごの いみが よく【 ＿＿ 】。', de: 'Ich [verstehe] die Bedeutung gut.', en: 'I [understand] this meaning well.' },
      'おきる': { jp: 'まいあさ しちじに【 ＿＿ 】。', de: 'Jeden Morgen [stehe ich um 7 Uhr auf].', en: 'Every morning I [wake up] at seven.' },
      'ねる': { jp: 'よる じゅういちじに【 ＿＿ 】。', de: 'Abends um 23 Uhr [gehe ich schlafen].', en: 'I [sleep] at 11 p.m.' },
      'はたらく': { jp: 'おおきい かいしゃで【 ＿＿ 】。', de: 'Ich [arbeite] in einer großen Firma.', en: 'I [work] at a big company.' },
      'やすむ': { jp: 'つかれたから すこし【 ＿＿ 】。', de: 'Weil ich müde bin, [ruhe ich mich aus].', en: 'I’m tired, so I [rest] a little.' },
      'あそぶ': { jp: 'こうえんで ともだちと【 ＿＿ 】。', de: 'Im Park [spiele] ich mit Freunden.', en: 'I [play] with friends in the park.' },
      'およぐ': { jp: 'なつに うみで【 ＿＿ 】のが すきです。', de: 'Im Sommer [schwimme] ich gern im Meer.', en: 'In summer I like to [swim] in the sea.' },
      'はしる': { jp: 'あさ こうえんを【 ＿＿ 】。', de: 'Morgens [renne/jogge] ich im Park.', en: 'In the morning I [run] in the park.' },
      'あるく': { jp: 'えきまで じゅっぷん【 ＿＿ 】。', de: 'Ich [gehe zu Fuß] zehn Minuten zum Bahnhof.', en: 'I [walk] ten minutes to the station.' },
      'のる': { jp: 'あさ でんしゃに【 ＿＿ 】。', de: 'Morgens [steige] ich in den Zug [ein].', en: 'In the morning I [get on] the train.' },
      'おりる': { jp: 'つぎの えきで【 ＿＿ 】。', de: 'An der nächsten Station [steige ich aus].', en: 'I [get off] at the next station.' },
      'まつ': { jp: 'えきの まえで ともだちを【 ＿＿ 】。', de: 'Vor dem Bahnhof [warte] ich auf meinen Freund.', en: 'I [wait] for my friend in front of the station.' },
      'つかう': { jp: 'まいにち パソコンを【 ＿＿ 】。', de: 'Jeden Tag [benutze] ich den Computer.', en: 'Every day I [use] a computer.' },
      'つくる': { jp: 'よる おいしい ごはんを【 ＿＿ 】。', de: 'Abends [koche/mache] ich leckeres Essen.', en: 'In the evening I [make] delicious food.' },
      'うる': { jp: 'この みせで くだものを【 ＿＿ 】。', de: 'In diesem Laden [verkauft] man Obst.', en: 'They [sell] fruit at this shop.' },
      'かす': { jp: 'ともだちに かさを【 ＿＿ 】。', de: 'Ich [leihe] meinem Freund einen Schirm.', en: 'I [lend] an umbrella to my friend.' },
      'かりる': { jp: 'としょかんで ほんを【 ＿＿ 】。', de: 'In der Bibliothek [leihe] ich ein Buch [aus].', en: 'I [borrow] a book from the library.' },
      'おしえる': { jp: 'せんせいが にほんごを【 ＿＿ 】。', de: 'Der Lehrer [unterrichtet] Japanisch.', en: 'The teacher [teaches] Japanese.' },
      'ならう': { jp: 'にほんごを【 ＿＿ 】のが たのしいです。', de: 'Japanisch zu [lernen] macht Spaß.', en: 'It is fun to [learn] Japanese.' },
      'はなす': { jp: 'ともだちと にほんごで【 ＿＿ 】。', de: 'Ich [spreche] mit Freunden auf Japanisch.', en: 'I [speak] Japanese with friends.' },
      'わすれる': { jp: 'かさを でんしゃに【 ＿＿ 】ことが あります。', de: 'Manchmal [vergesse] ich den Schirm im Zug.', en: 'Sometimes I [forget] my umbrella on the train.' },
      'おぼえる': { jp: 'あたらしい かんじを【 ＿＿ 】。', de: 'Ich [merke mir] neue Kanji.', en: 'I [memorize] new Kanji.' },
      'あける': { jp: 'あついから まどを【 ＿＿ 】。', de: 'Weil es heiß ist, [öffne] ich das Fenster.', en: 'It’s hot, so I [open] the window.' },
      'しめる': { jp: 'さむいから ドアを【 ＿＿ 】。', de: 'Weil es kalt ist, [schließe] ich die Tür.', en: 'It’s cold, so I [close] the door.' },
      'つける': { jp: 'くらいから でんきを【 ＿＿ 】。', de: 'Weil es dunkel ist, [schalte] ich das Licht [ein].', en: 'It’s dark, so I [turn on] the light.' },
      'けす': { jp: 'ねる まえに でんきを【 ＿＿ 】。', de: 'Vor dem Schlafen [mache] ich das Licht [aus].', en: 'Before sleeping I [turn off] the light.' },
      'きる': { jp: 'さむいから コートを【 ＿＿ 】。', de: 'Weil es kalt ist, [ziehe] ich einen Mantel [an].', en: 'It’s cold, so I [wear] a coat.' },
      'ぬぐ': { jp: 'いえに はいる とき くつを【 ＿＿ 】。', de: 'Beim Betreten des Hauses [zieht] man die Schuhe [aus].', en: 'When entering a house, you [take off] your shoes.' },
      'あらう': { jp: 'ごはんの まえに てを【 ＿＿ 】。', de: 'Vor dem Essen [wasche] ich die Hände.', en: 'Before eating I [wash] my hands.' },
      'かえる': { jp: 'しごとの あとで いえへ【 ＿＿ 】。', de: 'Nach der Arbeit [kehre] ich nach Hause [zurück].', en: 'After work I [return] home.' },
      'はいる': { jp: 'よる おふろに【 ＿＿ 】。', de: 'Abends [gehe] ich ins Bad [hinein].', en: 'In the evening I [enter] the bath.' },
      'すわる': { jp: 'いすに【 ＿＿ 】のが らくです。', de: 'Auf dem Stuhl zu [sitzen] ist bequem.', en: 'It’s comfortable to [sit] on a chair.' },
      'たつ': { jp: 'でんしゃの なかで【 ＿＿ 】。', de: 'Ich [stehe] im Zug.', en: 'I [stand] in the train.' },
      'ふる': { jp: 'きょうは あめが【 ＿＿ 】そうです。', de: 'Heute soll es [regnen / fallen].', en: 'It looks like rain will [fall] today.' },
      'なくす': { jp: 'かぎを【 ＿＿ 】と こまります。', de: 'Wenn man den Schlüssel [verliert], ist es blöd.', en: 'It’s trouble if you [lose] your key.' },
      'すむ': { jp: 'とうきょうに【 ＿＿ 】のが ゆめです。', de: 'In Tokio zu [wohnen] ist mein Traum.', en: 'It’s my dream to [live] in Tokyo.' },
      // Positionen & Richtungen
      'まえ': { jp: 'えきの【 ＿＿ 】で ともだちに あいます。', de: 'Ich treffe einen Freund [vor] dem Bahnhof.', en: 'I meet a friend [in front of] the station.' },
      'うしろ': { jp: 'がっこうの【 ＿＿ 】に こうえんが あります。', de: '[Hinter] der Schule gibt es einen Park.', en: 'There is a park [behind] the school.' },
      'うえ': { jp: 'つくえの【 ＿＿ 】に ほんが あります。', de: '[Auf/oben] auf dem Tisch liegt ein Buch.', en: 'There is a book [on top of] the desk.' },
      'した': { jp: 'いすの【 ＿＿ 】に ねこが います。', de: '[Unter] dem Stuhl ist eine Katze.', en: 'There is a cat [under] the chair.' },
      'なか': { jp: 'かばんの【 ＿＿ 】に かぎが あります。', de: '[In/innen] in der Tasche ist der Schlüssel.', en: 'The key is [inside] the bag.' },
      'そと': { jp: 'てんきが いいから【 ＿＿ 】で あそびます。', de: 'Das Wetter ist schön, also spielen wir [draußen].', en: 'The weather is nice, so we play [outside].' },
      'みぎ': { jp: 'つぎの かどを【 ＿＿ 】へ まがります。', de: 'An der nächsten Ecke biege ich nach [rechts] ab.', en: 'At the next corner I turn [right].' },
      'ひだり': { jp: 'ぎんこうは【 ＿＿ 】に あります。', de: 'Die Bank befindet sich [links].', en: 'The bank is on the [left].' },
      'となり': { jp: 'えきの【 ＿＿ 】に コンビニが あります。', de: '[Neben] dem Bahnhof ist ein Konbini.', en: 'There is a convenience store [next to] the station.' },
      'ちかく': { jp: 'いえの【 ＿＿ 】に スーパーが あります。', de: 'In der [Nähe] meines Hauses gibt es einen Supermarkt.', en: 'There is a supermarket [near] my house.' },
      'あいだ': { jp: 'ぎんこうと ほんやの【 ＿＿ 】に カフェが あります。', de: '[Zwischen] der Bank und dem Buchladen ist ein Café.', en: 'There is a café [between] the bank and bookstore.' },
      'よこ': { jp: 'つくえの【 ＿＿ 】に かばんを おきます。', de: 'Ich stelle die Tasche [neben/seitlich] den Tisch.', en: 'I put the bag [beside] the desk.' },
      'そば': { jp: 'えきの【 ＿＿ 】に おいしい みせが あります。', de: '[Direkt neben] dem Bahnhof gibt es ein leckeres Lokal.', en: 'There is a tasty shop [beside] the station.' },
      // Pronomen, Demonstrativa & Fragewörter
      'わたし': { jp: '【 ＿＿ 】は にほんごを べんきょうしています。', de: '[Ich] lerne Japanisch.', en: '[I] am studying Japanese.' },
      'あなた': { jp: '【 ＿＿ 】の なまえは なんですか。', de: 'Wie ist [dein] Name?', en: 'What is [your] name?' },
      'じぶん': { jp: '【 ＿＿ 】で りょうりを つくります。', de: 'Ich koche [selbst].', en: 'I cook by [myself].' },
      'みな': { jp: '【 ＿＿ 】で いっしょに ごはんを たべます。', de: 'Wir essen [alle] zusammen.', en: 'We [all] eat together.' },
      'みんな': { jp: '【 ＿＿ 】で しゃしんを とりましょう。', de: 'Lass uns [alle] zusammen ein Foto machen.', en: 'Let’s [everyone] take a photo together.' },
      'だれ': { jp: 'あの ひとは【 ＿＿ 】ですか。', de: '[Wer] ist die Person dort?', en: '[Who] is that person?' },
      'どなた': { jp: 'しつれいですが、【 ＿＿ 】ですか。', de: 'Entschuldigung, [wer] sind Sie (höflich)?', en: 'Excuse me, [who] are you (polite)?' },
      'どこ': { jp: 'すみません、トイレは【 ＿＿ 】ですか。', de: 'Entschuldigung, [wo] ist die Toilette?', en: 'Excuse me, [where] is the restroom?' },
      'いつ': { jp: 'にほんへ【 ＿＿ 】いきますか。', de: '[Wann] fährst du nach Japan?', en: '[When] are you going to Japan?' },
      'どうして': { jp: '【 ＿＿ 】にほんごを べんきょうしていますか。', de: '[Warum] lernst du Japanisch?', en: '[Why] are you studying Japanese?' },
      'どちら': { jp: 'おちゃと コーヒーと、【 ＿＿ 】が いいですか。', de: 'Tee oder Kaffee — [welches] möchtest du?', en: 'Tea or coffee — [which one] would you like?' },
      'これ': { jp: 'すみません、【 ＿＿ 】を ください。', de: 'Entschuldigung, [das hier] bitte.', en: 'Excuse me, [this one] please.' },
      'それ': { jp: '【 ＿＿ 】は わたしの かさです。', de: '[Das dort] ist mein Regenschirm.', en: '[That] is my umbrella.' },
      'あれ': { jp: '【 ＿＿ 】は ふじさんです。', de: '[Das dort drüben] ist der Mount Fuji.', en: '[That over there] is Mt. Fuji.' },
      'この': { jp: '【 ＿＿ 】ラーメンは とても おいしいです。', de: '[Diese] Ramen sind sehr lecker.', en: '[This] ramen is very delicious.' },
      'その': { jp: '【 ＿＿ 】ほんを みせて ください。', de: 'Zeig mir bitte [jenes/das] Buch.', en: 'Please show me [that] book.' },
      'ここ': { jp: '【 ＿＿ 】に すわっても いいですか。', de: 'Darf ich [hier] sitzen?', en: 'May I sit [here]?' },
      'そこ': { jp: '【 ＿＿ 】に かばんを おいて ください。', de: 'Stell die Tasche bitte [dort] hin.', en: 'Please put the bag [there].' },
      // Zeit
      'いま': { jp: '【 ＿＿ 】なんじ ですか。', de: 'Wie spät ist es [jetzt]?', en: 'What time is it [now]?' },
      'きょう': { jp: '【 ＿＿ 】は いい てんき ですね。', de: '[Heute] ist schönes Wetter, oder?', en: '[Today] is nice weather, isn’t it?' },
      'あした': { jp: '【 ＿＿ 】ともだちに あいます。', de: '[Morgen] treffe ich einen Freund.', en: '[Tomorrow] I will meet a friend.' },
      'きのう': { jp: '【 ＿＿ 】えいがを みました。', de: '[Gestern] habe ich einen Film geschaut.', en: '[Yesterday] I watched a movie.' },
      'あさ': { jp: '【 ＿＿ 】コーヒーを のみます。', de: 'Am [Morgen] trinke ich Kaffee.', en: 'In the [morning] I drink coffee.' },
      'ひる': { jp: '【 ＿＿ 】に ラーメンを たべます。', de: 'Am [Mittag] esse ich Ramen.', en: 'At [noon] I eat ramen.' },
      'よる': { jp: '【 ＿＿ 】ほんを よみます。', de: 'Am [Abend / in der Nacht] lese ich ein Buch.', en: 'At [night] I read a book.' },
      'とき': { jp: 'ひまな【 ＿＿ 】おんがくを ききます。', de: '[Wenn / zur Zeit] ich frei habe, höre ich Musik.', en: '[When] I have free time, I listen to music.' },
      'じかん': { jp: 'えきまで どのくらい【 ＿＿ 】が かかりますか。', de: 'Wie viel [Zeit] dauert es bis zum Bahnhof?', en: 'How much [time] does it take to the station?' },
      'はる': { jp: '【 ＿＿ 】に さくらが さきます。', de: 'Im [Frühling] blühen die Kirschblüten.', en: 'In [spring] the cherry blossoms bloom.' },
      'なつ': { jp: '【 ＿＿ 】は とても あついです。', de: 'Der [Sommer] ist sehr heiß.', en: '[Summer] is very hot.' },
      'あき': { jp: '【 ＿＿ 】は すずしくて きもちいいです。', de: 'Der [Herbst] ist kühl und angenehm.', en: '[Autumn] is cool and pleasant.' },
      'ふゆ': { jp: '【 ＿＿ 】に ゆきが ふります。', de: 'Im [Winter] fällt Schnee.', en: 'In [winter] it snows.' },
      // Personen
      'ひと': { jp: 'あの【 ＿＿ 】は とても しんせつです。', de: 'Die [Person] dort ist sehr freundlich.', en: 'That [person] is very kind.' },
      'がいこくじん': { jp: 'とうきょうには【 ＿＿ 】が たくさん います。', de: 'In Tokio gibt es viele [Ausländer].', en: 'There are many [foreigners] in Tokyo.' },
      'せんせい': { jp: 'やまださんは にほんごの【 ＿＿ 】です。', de: 'Herr Yamada ist Japanisch-[Lehrer].', en: 'Mr. Yamada is a Japanese [teacher].' },
      'がくせい': { jp: 'わたしは だいがくの【 ＿＿ 】です。', de: 'Ich bin Uni-[Student].', en: 'I am a university [student].' },
      'ともだち': { jp: 'しゅうまつに【 ＿＿ 】と あそびます。', de: 'Am Wochenende unternehme ich etwas mit [Freunden].', en: 'On weekends I hang out with [friends].' },
      'こども': { jp: 'こうえんで【 ＿＿ 】が げんきに あそんでいます。', de: 'Im Park spielen [Kinder] fröhlich.', en: '[Children] are playing happily in the park.' },
      'ちち': { jp: 'わたしの【 ＿＿ 】は まいにち コーヒーを のみます。', de: 'Mein [Vater] trinkt jeden Tag Kaffee.', en: 'My [father] drinks coffee every day.' },
      'はは': { jp: 'わたしの【 ＿＿ 】の りょうりは おいしいです。', de: 'Das Essen meiner [Mutter] ist lecker.', en: 'My [mother]’s cooking is delicious.' },
      'おとこ': { jp: 'あそこに【 ＿＿ 】の ひとが います。', de: 'Dort drüben steht ein [Mann].', en: 'There is a [man] over there.' },
      'おんな': { jp: 'あそこに【 ＿＿ 】の ひとが います。', de: 'Dort drüben steht eine [Frau].', en: 'There is a [woman] over there.' },
      'おばさん': { jp: 'あした【 ＿＿ 】の いえへ いきます。', de: 'Morgen besuche ich das Haus meiner [Tante].', en: 'Tomorrow I visit my [aunt]’s house.' },
      // Orte & Dinge
      'がっこう': { jp: 'まいあさ はちじに【 ＿＿ 】へ いきます。', de: 'Jeden Morgen um 8 Uhr gehe ich zur [Schule].', en: 'Every morning at 8 I go to [school].' },
      'かいしゃ': { jp: 'まいあさ でんしゃで【 ＿＿ 】へ いきます。', de: 'Jeden Morgen fahre ich mit dem Zug zur [Firma].', en: 'Every morning I commute to the [company] by train.' },
      'いえ': { jp: 'しごとの あとで【 ＿＿ 】へ かえります。', de: 'Nach der Arbeit kehre ich nach [Hause] zurück.', en: 'After work I return [home].' },
      'へや': { jp: 'わたしの【 ＿＿ 】に ベッドと つくえが あります。', de: 'In meinem [Zimmer] stehen ein Bett und ein Schreibtisch.', en: 'There is a bed and desk in my [room].' },
      'えき': { jp: '【 ＿＿ 】から いえまで あるいて ごふんです。', de: 'Vom [Bahnhof] nach Hause sind es 5 Minuten zu Fuß.', en: 'It is a 5-minute walk from the [station] to my house.' },
      'ところ': { jp: 'きょうとは とても きれいな【 ＿＿ 】です。', de: 'Kyoto ist ein sehr schöner [Ort].', en: 'Kyoto is a very beautiful [place].' },
      'ほん': { jp: 'としょかんで にほんごの【 ＿＿ 】を かります。', de: 'In der Bibliothek leihe ich ein Japanisch-[Buch].', en: 'I borrow a Japanese [book] at the library.' },
      'くるま': { jp: 'みちに あかい【 ＿＿ 】が はしっています。', de: 'Auf der Straße fährt ein rotes [Auto].', en: 'A red [car] is driving on the road.' },
      'しごと': { jp: 'げつようびから きんようびまで【 ＿＿ 】を します。', de: 'Von Montag bis Freitag mache ich [Arbeit].', en: 'From Monday to Friday I do [work].' },
      'もの': { jp: 'かばんに たいせつな【 ＿＿ 】を いれます。', de: 'Ich packe wichtige [Dinge] in die Tasche.', en: 'I put important [things] in the bag.' },
      'もんだい': { jp: 'この テストの【 ＿＿ 】は すこし むずかしいです。', de: 'Diese Prüfungs-[Aufgabe] ist etwas schwer.', en: 'This test [question/problem] is a bit hard.' },
      'みず': { jp: 'あつい ひに つめたい【 ＿＿ 】を のみます。', de: 'An heißen Tagen trinke ich kaltes [Wasser].', en: 'On hot days I drink cold [water].' },
      'さかな': { jp: 'うみで とれた しんせんな【 ＿＿ 】を たべます。', de: 'Ich esse frischen [Fisch] aus dem Meer.', en: 'I eat fresh [fish] caught from the sea.' },
      'にく': { jp: 'やきにくやで おいしい【 ＿＿ 】を やきます。', de: 'Im Yakiniku-Lokal grille ich leckeres [Fleisch].', en: 'I grill delicious [meat] at the yakiniku shop.' },
      'あめ': { jp: 'こどもに あまい【 ＿＿ 】を あげます。', de: 'Ich gebe dem Kind ein süßes [Bonbon].', en: 'I give the child a sweet [candy].' },
      'はがき': { jp: 'にほんから ともだちに【 ＿＿ 】を だします。', de: 'Ich schicke meinem Freund eine [Postkarte] aus Japan.', en: 'I send a [postcard] to my friend from Japan.' },
      // Adjektive & Adverbien
      'すき': { jp: 'わたしは すしと ラーメンが【 ＿＿ 】です。', de: 'Ich [mag] Sushi und Ramen.', en: 'I [like] sushi and ramen.' },
      'よい': { jp: 'きょうは とても【 ＿＿ 】てんき ですね。', de: 'Heute ist wirklich [gutes] Wetter, oder?', en: 'Today is really [good] weather, isn’t it?' },
      'あたらしい': { jp: 'きのう【 ＿＿ 】くつを かいました。', de: 'Gestern habe ich [neue] Schuhe gekauft.', en: 'Yesterday I bought [new] shoes.' },
      'おいしい': { jp: 'この ラーメンは とても【 ＿＿ 】です。', de: 'Diese Ramen sind sehr [lecker].', en: 'This ramen is very [delicious].' },
      'まずい': { jp: 'この りょうりは ちょっと【 ＿＿ 】です。', de: 'Dieses Gericht schmeckt leider [ungenießbar].', en: 'This dish tastes [bad].' },
      'ぬるい': { jp: 'この おちゃは もう【 ＿＿ 】ですね。', de: 'Dieser Tee ist schon [lauwarm], oder?', en: 'This tea is already [lukewarm], isn’t it?' },
      'きれい': { jp: 'この こうえんは とても【 ＿＿ 】です。', de: 'Dieser Park ist sehr [schön / sauber].', en: 'This park is very [pretty / clean].' },
      'まっすぐ': { jp: 'この みちを【 ＿＿ 】いって ください。', de: 'Gehen Sie diese Straße bitte [geradeaus].', en: 'Please go [straight ahead] along this street.' },
      'ちょっと': { jp: 'すみません、【 ＿＿ 】まって ください。', de: 'Entschuldigung, warte bitte [kurz / ein bisschen].', en: 'Excuse me, please wait [a bit].' },
      'すぐに': { jp: 'でんわを したら【 ＿＿ 】きて くれました。', de: 'Als ich anrief, kam er [sofort].', en: 'When I called, they came [immediately].' },
      'まだ': { jp: 'しゅくだいは【 ＿＿ 】おわって いません。', de: 'Die Hausaufgaben sind [noch] nicht fertig.', en: 'The homework is [not yet] finished.' },
      'よく': { jp: 'しゅうまつに【 ＿＿ 】カフェへ いきます。', de: 'Am Wochenende gehe ich [oft] ins Café.', en: 'On weekends I [often] go to a café.' },
      'ちょうど': { jp: 'いま【 ＿＿ 】じゅうにじ です。', de: 'Es ist jetzt [genau] 12 Uhr.', en: 'It is [exactly] 12 o’clock now.' }
    };

    const IZAKAYA_DISHES = ['🍢', '🍜', '🥟', '🍶', '🍣', '🍡', '🍤', '🍱'];

    function cleanMeaningForSentence(raw) {
      return String(raw || '')
        .replace(/\([^)]*\)/g, '')
        .replace(/\s+/g, ' ')
        .trim() || String(raw || '').trim();
    }

    function buildIzakayaSentence(entry, jpDisp = 'both') {
      const displayTarget = jpDisp === 'kana' ? entry.kana : (entry.kanji || entry.kana);
      const langEn = store.settings && store.settings.lang === 'en';
      const rawMeaning = langEn ? (entry.en || entry.de) : entry.de;
      const meaning = cleanMeaningForSentence(rawMeaning);
      const k = normalizeKana(entry.kana);
      const wordExplain = `${entry.kanji || entry.kana}${hasDistinctKanji(entry) ? ` (${entry.kana})` : ''} = ${meaning}`;

      // 1) Eigener Beispielsatz auf der Karteikarte → immer Vorrang!
      if (entry.exampleJp && entry.exampleJp.trim()) {
        const rawJp = entry.exampleJp.trim();
        const needle = rawJp.includes(entry.kanji || '___') ? entry.kanji : (rawJp.includes(entry.kana) ? entry.kana : '');
        if (needle) {
          const trans = entry.exampleDe ? entry.exampleDe : (langEn ? `Sentence with “${meaning}”` : `Satz mit „${meaning}“`);
          return {
            jpGap: rawJp.replace(needle, '【 ＿＿ 】'),
            jpFull: rawJp,
            transBefore: trans,
            afterExplain: `${trans} · ${wordExplain}`
          };
        }
      }

      // 2) Kuratierter Alltagssatz mit klarer Übersetzung
      const curated = IZAKAYA_CONTEXT_MAP[k];
      if (curated) {
        const trans = langEn ? curated.en : curated.de;
        return {
          jpGap: curated.jp,
          jpFull: curated.jp.replace('【 ＿＿ 】', displayTarget),
          transBefore: trans,
          afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
        };
      }

      // 3) Semantisch sicherer Satz-Rahmen (verhindert Unsinn wie „wo gibt es vor, vorne?“!)
      const deClean = cleanMeaningForSentence(entry.de || '');
      const deLow = String(entry.de || '').toLowerCase();
      const enLow = String(entry.en || '').toLowerCase();
      const firstDe = deClean.split(/[,/]/)[0].trim();
      const isDeLower = /^[a-zäöüß]/.test(firstDe);
      const isNaAdj = deLow.includes('na-adj') || enLow.includes('na-adj');
      const isVerb = enLow.startsWith('to ') || deLow.includes('(verb') || deLow.includes('(trans') || deLow.includes('(intrans');
      const nounEndingI = /(せい|さい|かい|だい|たい|まい|ない|らい|けい|てい|めい|れい|へい|えい|すい|るい|がい|ばい|ぱい|ざい)$/.test(k);
      const isIAdj = !isVerb && !isNaAdj && k.endsWith('い') && k.length >= 2 && (
        deLow.includes('i-adj') || enLow.includes('i-adj') || (!nounEndingI && isDeLower && !/en$/.test(firstDe))
      );

      if (isIAdj) {
        const jp = 'これは とても【 ＿＿ 】ですね。';
        const trans = langEn
          ? `This is very [${meaning}], isn’t it?`
          : `Das ist sehr [${meaning}], oder?`;
        return {
          jpGap: jp,
          jpFull: jp.replace('【 ＿＿ 】', displayTarget),
          transBefore: trans,
          afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
        };
      }
      if (isNaAdj) {
        const jp = 'とても【 ＿＿ 】ですね。';
        const trans = langEn
          ? `It is very [${meaning}], isn’t it?`
          : `Es ist sehr [${meaning}], oder?`;
        return {
          jpGap: jp,
          jpFull: jp.replace('【 ＿＿ 】', displayTarget),
          transBefore: trans,
          afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
        };
      }

      // Echte Orte / Gebäude
      const isPlace = /\b(bahnhof|schule|laden|geschäft|krankenhaus|bank|post|park|hotel|restaurant|flughafen|kino|bibliothek|museum|tempel|schrein|universität|apotheke|bäckerei|supermarkt|café|toilette|zimmer|küche|garten|büro|markt|halle|station|shop|store|hospital|school|library|office|room|building)\b/i.test(`${deLow} ${enLow}`);
      if (isPlace && !isVerb) {
        const jp = 'すみません、【 ＿＿ 】は どこですか。';
        const trans = langEn
          ? `Excuse me, where is [${meaning}]?`
          : `Entschuldigung, wo ist [${meaning}]?`;
        return {
          jpGap: jp,
          jpFull: jp.replace('【 ＿＿ 】', displayTarget),
          transBefore: trans,
          afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
        };
      }

      // Essen & Trinken
      const foodEmojis = ['🍜', '🍣', '🍙', '🍱', '🍛', '🍡', '🍢', '🍤', '🥟', '🍰', '🍞', '🍎', '🍊', '🍌', '🍇', '🍓', '🥕', '🥩', '🐟', '🍗', '🍳', '🥛', '☕', '🍵', '🍺', '🍶'];
      const isFood = /\b(tee|kaffee|wasser|bier|wein|milch|saft|brot|reis|suppe|fleisch|fisch|gemüse|obst|apfel|ei|salz|zucker|kuchen|nudeln|ramen|sushi|essen|mahlzeit|frühstück|mittagessen|abendessen|tea|coffee|water|beer|milk|juice|bread|rice|soup|meat|fish|vegetable|fruit|apple|egg|salt|sugar|cake|noodle)\b/i.test(`${deLow} ${enLow}`)
        || foodEmojis.some(em => String(entry.scene || '').includes(em));
      if (isFood && !isVerb) {
        const jp = 'きょうは【 ＿＿ 】を たのみます。';
        const trans = langEn
          ? `Today I’ll order [${meaning}].`
          : `Heute bestelle ich [${meaning}].`;
        return {
          jpGap: jp,
          jpFull: jp.replace('【 ＿＿ 】', displayTarget),
          transBefore: trans,
          afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
        };
      }

      // Personen / Berufe
      const isPerson = /\b(lehrer|schüler|student|arzt|freund|ausländer|kind|mann|frau|vater|mutter|bruder|schwester|chef|polizist|gast|kunde|nachbar|person|mensch|onkel|tante|oma|opa|ehemann|ehefrau|teacher|student|doctor|friend|foreigner|child|father|mother|brother|sister|person)\b/i.test(`${deLow} ${enLow}`);
      if (isPerson && !isVerb) {
        const jp = 'あの ひとは【 ＿＿ 】です。';
        const trans = langEn
          ? `That person is [${meaning}].`
          : `Die Person dort ist [${meaning}].`;
        return {
          jpGap: jp,
          jpFull: jp.replace('【 ＿＿ 】', displayTarget),
          transBefore: trans,
          afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
        };
      }

      // Universeller, IMMER sinnvoller Satz für alle übrigen Wörter (Verben, abstrakte Nomen, Adverbien, Zahlen, eigene Vokabeln)
      const jp = 'にほんごで「【 ＿＿ 】」と いいます。';
      const trans = langEn
        ? `In Japanese you say [${meaning}].`
        : `Auf Japanisch sagt man [${meaning}].`;
      return {
        jpGap: jp,
        jpFull: jp.replace('【 ＿＿ 】', displayTarget),
        transBefore: trans,
        afterExplain: `${trans.replace(/\[|\]/g, '')} · ${wordExplain}`
      };
    }

    function launchIzakaya(forcedList = null) {
      stopAllTimers();
      runtime.activeGame = 'izakaya';
      runtime.setupGame = 'izakaya';
      runtime.sessionPool = buildSessionPool(forcedList);
      if (runtime.sessionPool.length === 0) {
        triggerFeedback(false, t('Keine Einträge verfügbar', 'No entries available'));
        switchTab('play');
        return;
      }
      runtime.poolBag = [];
      runtime.lastPickedId = null;
      runtime.sessionGoalTotal = runtime.tutorContext
        ? Math.min(6, runtime.sessionPool.length)
        : (runtime.cfg.source === 'due_only' ? runtime.sessionPool.length : 0);
      runtime.score = 0; runtime.streak = 0; runtime.maxStreak = 0; runtime.solved = 0; runtime.lives = 3;
      runtime.responseTimes = []; runtime.sessionMistakes = [];
      runtime.izaQueue = runtime.tutorContext ? shuffleCopy(runtime.sessionPool).slice(0, runtime.sessionGoalTotal) : [];
      runtime.izaTarget = null;
      runtime.izaSentence = null;
      runtime.izaLock = false;
      runtime.izaAdvanceFn = null;
      const isOnsen = Boolean((runtime.tutorContext && runtime.tutorContext.isOnsenAuto) || runtime.cfg.source === 'due_only');
      runtime.izaIsOnsen = isOnsen;
      runtime.izaShowTrans = isOnsen ? false : (store.settings.izakayaShowTrans !== false);
      runtime.izaDishes = [];
      if ($('izaDishTray')) $('izaDishTray').textContent = '';

      showOnlyView('gameIzakaya');
      updateHud();
      nextIzakayaRound();
    }

    function nextIzakayaRound() {
      if (runtime.activeGame !== 'izakaya') return;
      sfx.stop();
      if (runtime.izaNextTimer) { clearTimeout(runtime.izaNextTimer); runtime.izaNextTimer = null; }
      if (runtime.lives <= 0) { endSession(false); return; }
      if (runtime.tutorContext && runtime.izaQueue.length === 0) { endSession(true); return; }
      if (!runtime.tutorContext && runtime.cfg.source === 'due_only' && runtime.sessionPool.length === 0) { endSession(true); return; }

      const target = runtime.tutorContext ? runtime.izaQueue.shift() : nextEntryFromPool();
      if (!target) { endSession(true); return; }

      const jpDisp = activeJpDisplay();
      runtime.izaTarget = target;
      runtime.izaSentence = buildIzakayaSentence(target, jpDisp);
      runtime.izaLock = false;
      runtime.izaAdvanceFn = null;
      runtime.izaShowTrans = runtime.izaIsOnsen ? false : (store.settings.izakayaShowTrans !== false);
      runtime.promptShownAt = Date.now();
      sfx.izakayaNoren();
      // Übersetzung NUR ansagen, wenn sie aktiviert ist (im Onsen standardmäßig aus → Kontext verstehen, per 👁️ DE/EN anfragbar!)
      if (runtime.izaShowTrans) {
        const cueLang = (store.settings && store.settings.lang === 'en') ? 'en-US' : 'de-DE';
        const cueText = String(runtime.izaSentence.transBefore || '').replace(/\[|\]/g, '').trim();
        if (cueText) sfx.speak(cueText, false, cueLang);
      }

      const goalDisp = runtime.sessionGoalTotal || runtime.sessionPool.length || 6;
      if ($('izaProgressPill')) $('izaProgressPill').textContent = `🏮 ${Math.min(goalDisp, runtime.solved + 1)}/${goalDisp}`;
      if ($('izaSceneEmoji')) $('izaSceneEmoji').textContent = target.scene || '🏮';
      if ($('izaSentenceJp')) {
        $('izaSentenceJp').innerHTML = escapeHtml(runtime.izaSentence.jpGap)
          .replace('【 ＿＿ 】', '<span class="inline-block px-2.5 py-0.5 mx-1 rounded-xl bg-amber-300/80 border-2 border-dashed border-amber-800 text-amber-950 font-black">？</span>');
      }
      // Satz-Übersetzung standardmäßig sichtbar (mit [Zielwort] hervorgehoben, KEINE Eselsbrücke!), per 👁️ DE/EN ausblendbar!
      if ($('izaSentenceDe')) {
        const transHtml = escapeHtml(runtime.izaSentence.transBefore)
          .replace(/\[([^\]]+)\]/g, '<span class="px-1.5 py-0.5 rounded-md bg-rose-600/15 border border-rose-700/35 text-rose-900 font-black">$1</span>');
        $('izaSentenceDe').innerHTML = transHtml;
        $('izaSentenceDe').classList.toggle('hidden', !runtime.izaShowTrans);
      }
      if ($('izaHintBtn')) {
        $('izaHintBtn').textContent = runtime.izaShowTrans ? t('🙈 Ausblenden', '🙈 Hide') : t('💡 Übersetzung', '💡 Translation');
      }
      if ($('izaStampBadge')) $('izaStampBadge').classList.add('hidden');
      if ($('izaChefSpeech')) {
        const prompts = [
          t('いらっしゃい！Wähle das passende Holzschild!', 'Welcome! Pick the matching wooden plaque!'),
          t('へいお待ち！Welches Wort passt in den Satz?', 'Coming right up! Which word fits the sentence?'),
          t('今夜のおすすめ！Fülle die Lücke auf der Tafel!', 'Tonight’s special! Fill the gap on the menu!')
        ];
        $('izaChefSpeech').textContent = prompts[runtime.solved % prompts.length];
      }

      const distractors = pickDistractors(target, getDistractorPool(), 3, activeDifficulty());
      const choices = shuffleCopy([target, ...distractors]);
      const grid = $('izaChoicesGrid');
      if (grid) {
        grid.innerHTML = '';
        choices.forEach((c, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `izakaya-kifuda izakaya-kifuda-c${idx % 4} pt-6 pb-3 px-2.5 text-center flex flex-col items-center justify-center min-h-[82px] cursor-pointer`;
          // Respektiert im Spiele-Tab frei die Schriftwahl (Kana / Kanji / Beides) & im Onsen exakt die Stufe (Kana vs. pures Kanji ohne Furigana)!
          if (jpDisp === 'kana') {
            const len = [...c.kana].length;
            const sz = len <= 3 ? 'text-xl sm:text-2xl' : (len <= 5 ? 'text-lg sm:text-xl' : 'text-base');
            btn.innerHTML = `<span class="jp ${sz} font-black leading-tight">${escapeHtml(c.kana)}</span>`;
          } else if (jpDisp === 'kanji') {
            const text = hasDistinctKanji(c) ? c.kanji : c.kana;
            const len = [...text].length;
            const sz = len <= 2 ? 'text-2xl sm:text-3xl' : (len <= 4 ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg');
            btn.innerHTML = `<span class="jp ${sz} font-black leading-tight">${escapeHtml(text)}</span>`;
          } else {
            // 'both': Kanji + Kana darunter (wenn Kanji vorhanden), sonst Kana
            if (hasDistinctKanji(c)) {
              const len = [...c.kanji].length;
              const sz = len <= 2 ? 'text-2xl' : (len <= 4 ? 'text-xl' : 'text-base');
              btn.innerHTML = `<span class="jp ${sz} font-black leading-tight">${escapeHtml(c.kanji)}</span><span class="jp text-[11px] font-bold opacity-80 leading-tight mt-0.5">${escapeHtml(c.kana)}</span>`;
            } else {
              const len = [...c.kana].length;
              const sz = len <= 3 ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg';
              btn.innerHTML = `<span class="jp ${sz} font-black leading-tight">${escapeHtml(c.kana)}</span>`;
            }
          }
          btn.addEventListener('click', () => handleIzakayaChoice(c, btn));
          grid.appendChild(btn);
        });
      }
      updateHud();
    }

    function handleIzakayaChoice(picked, btnEl) {
      if (runtime.izaLock || runtime.correctionOpen || !runtime.izaTarget) return;
      sfx.unlock(true);
      runtime.izaLock = true;
      const target = runtime.izaTarget;
      const sent = runtime.izaSentence;
      const jpDisp = activeJpDisplay();
      const solvedDisplay = jpDisp === 'kana' ? target.kana : (target.kanji || target.kana);

      if (picked.id === target.id) {
        if (btnEl) btnEl.classList.add('izakaya-kifuda-ok');
        if ($('izaSentenceJp')) {
          $('izaSentenceJp').innerHTML = escapeHtml(sent.jpGap)
            .replace('【 ＿＿ 】', `<span class="inline-block px-2 py-0.5 mx-0.5 rounded-xl bg-emerald-200 border-2 border-emerald-700 text-emerald-950 font-black">${escapeHtml(solvedDisplay)}</span>`);
        }
        if ($('izaSentenceDe')) {
          $('izaSentenceDe').textContent = sent.afterExplain;
          $('izaSentenceDe').classList.remove('hidden');
        }
        if ($('izaStampBadge')) $('izaStampBadge').classList.remove('hidden');

        // Lebendige Koch-Reaktion + serviertes Gericht auf der Theke!
        const chef = $('izaChefIcon');
        if (chef) {
          chef.classList.remove('izakaya-chef-cheer');
          void chef.offsetWidth;
          chef.classList.add('izakaya-chef-cheer');
        }
        if ($('izaChefSpeech')) {
          const cheers = [
            t('まいどあり！Genau richtig serviert!', 'Thank you! Served perfectly!'),
            t('うまい！Köstlicher Volltreffer!', 'Delicious! Spot on!'),
            t('最高！Spitze verstanden!', 'Awesome! Nailed it!'),
            t('お見事！Meisterhaft gewählt!', 'Bravo! Masterful choice!')
          ];
          $('izaChefSpeech').textContent = cheers[runtime.solved % cheers.length];
        }
        runtime.izaDishes = [...(runtime.izaDishes || []), IZAKAYA_DISHES[runtime.solved % IZAKAYA_DISHES.length]].slice(-6);
        if ($('izaDishTray')) $('izaDishTray').textContent = runtime.izaDishes.join('');

        // handleEntrySuccess spielt sfx.gameHit('izakaya') -> sfx.izakayaOk(streak)!
        handleEntrySuccess(target, 24, 3400, `🏮 ${solvedDisplay} ✓`);
        if (runtime.activeGame === 'izakaya') store.bestIzakaya = Math.max(store.bestIzakaya || 0, runtime.score);

        // Sauberes Timing: Satz komplett zu Ende lesen lassen (NIEMALS abschneiden!), BEVOR das nächste Wort erscheint (oder Tafel tippen!)
        let moved = false;
        const advanceNow = () => {
          if (moved || runtime.activeGame !== 'izakaya') return;
          moved = true;
          runtime.izaAdvanceFn = null;
          sfx.stop();
          nextIzakayaRound();
        };
        runtime.izaAdvanceFn = advanceNow;
        sfx.speakThen(sent.jpFull, advanceNow, { minDelayMs: 850, afterEndMs: 280 });
      } else {
        if (btnEl) btnEl.classList.add('izakaya-kifuda-miss', 'anim-shake');
        if ($('izaChefSpeech')) {
          $('izaChefSpeech').textContent = t('おっと！Knapp daneben — nächstes Schild sitzt!', 'Oops! Close one — next plaque will hit!');
        }
        const explain = shouldExplainErrors('izakaya', target, { isTimeout: false });
        const pickedLabel = jpDisp === 'kana' ? picked.kana : (picked.kanji || picked.kana);
        const correctMain = jpDisp === 'kana'
          ? target.kana
          : `${target.kanji || target.kana}${hasDistinctKanji(target) ? ` (${target.kana})` : ''}`;
        const reason = `${pickedLabel} bedeutet „${picked.de}“. In den Satz passt „${target.de}“ (${correctMain}). ${target.kanjiHint || target.bridge || ''}`;
        handleEntryFailure(target, {
          icon: target.scene || '🏮',
          userChoice: `${pickedLabel} („${picked.de}“)`,
          correctMain,
          correctSub: `${target.de} • ${target.en}`,
          reason,
          speak: target.kana
        }, explain ? `${solvedDisplay} = ${target.de}` : '');

        if (runtime.tutorContext && runtime.izaQueue.length < 18 && !runtime.izaQueue.includes(target)) {
          runtime.izaQueue.push(target);
        }
        if (!explain) {
          sfx.waitForSpeechThen(() => {
            if (runtime.lives <= 0) endSession(false);
            else if (runtime.activeGame === 'izakaya') nextIzakayaRound();
          }, { minDelayMs: 580, afterEndMs: 180 });
          return;
        }
        showCorrectionModal({
          title: t('🏮 Izakaya-Korrektur', '🏮 Izakaya Check'),
          userChoice: `${pickedLabel} — ${picked.de}`,
          correctMain,
          correctSub: `${target.de} • ${target.en}`,
          reason,
          speak: target.kana,
          targetEntry: target,
          wrongEntry: picked,
          onContinue: () => {
            if (runtime.lives <= 0) endSession(false);
            else if (runtime.activeGame === 'izakaya') nextIzakayaRound();
          }
        });
      }
    }

    function useIzakayaSolution() {
      if (runtime.activeGame !== 'izakaya' || runtime.izaLock || runtime.correctionOpen || !runtime.izaTarget) return;
      sfx.unlock(true);
      runtime.izaLock = true;
      const target = runtime.izaTarget;
      const sent = runtime.izaSentence;
      const jpDisp = activeJpDisplay();
      const solvedDisplay = jpDisp === 'kana' ? target.kana : (target.kanji || target.kana);

      if ($('izaSentenceJp')) {
        $('izaSentenceJp').innerHTML = escapeHtml(sent.jpGap)
          .replace('【 ＿＿ 】', `<span class="inline-block px-2 py-0.5 mx-0.5 rounded-xl bg-amber-200 border-2 border-amber-700 text-amber-950 font-black">${escapeHtml(solvedDisplay)}</span>`);
      }
      if ($('izaSentenceDe')) {
        $('izaSentenceDe').textContent = sent.afterExplain;
        $('izaSentenceDe').classList.remove('hidden');
      }
      if ($('izaStampBadge')) $('izaStampBadge').classList.remove('hidden');

      handleEntryFailure(target, {
        icon: target.scene || '🏮',
        userChoice: t('Lösung angezeigt', 'Solution shown'),
        correctMain: `${target.kanji || target.kana}${hasDistinctKanji(target) ? ` (${target.kana})` : ''}`,
        correctSub: `${target.de} • ${target.en}`,
        reason: sent.afterExplain,
        speak: target.kana
      }, '', 0.5);
      if (runtime.tutorContext && runtime.izaQueue.length < 18 && !runtime.izaQueue.includes(target)) {
        runtime.izaQueue.push(target);
      }
      let moved = false;
      const advanceNow = () => {
        if (moved || runtime.activeGame !== 'izakaya') return;
        moved = true;
        runtime.izaAdvanceFn = null;
        sfx.stop();
        if (runtime.lives <= 0) endSession(false);
        else nextIzakayaRound();
      };
      runtime.izaAdvanceFn = advanceNow;
      sfx.speakThen(sent.jpFull, advanceNow, { minDelayMs: 2200, afterEndMs: 450 });
    }
    function getLearnFilteredEntries() {
      if (runtime.learnFilter === '__TUTOR__' && runtime.tutorContext && runtime.tutorContext.lists) {
        return getEntriesForLists(runtime.tutorContext.lists);
      }
      if (runtime.learnFilter === '__ACTIVE__') return getEntriesForLists(getActiveListNames());
      if (runtime.learnFilter === '__DUE__') return getDueEntries();
      if (runtime.learnFilter === '__ALL__') return getAllEntries();
      return getEntriesForList(runtime.learnFilter);
    }

    function renderLearnTab() {
      const showTutor = runtime.tutorContext && runtime.tutorContext.stepId === 'learn';
      $('learnTutorBanner').classList.toggle('hidden', !showTutor);
      if (showTutor) $('learnTutorLabel').textContent = `${runtime.tutorContext.label} • Karten ansehen`;

      const sel = $('learnListFilter');
      const lists = getAllListNames();
      const activeLists = getActiveListNames();
      const dueCount = getDueEntries().length;

      let optsHtml = '';
      if (showTutor) {
        optsHtml += `<option value="__TUTOR__">🧭 ${escapeHtml(runtime.tutorContext.label)} (${getEntriesForLists(runtime.tutorContext.lists).length})</option>`;
      }
      if (activeLists.length > 0) {
        optsHtml += `<option value="__ACTIVE__">✅ ${t('Aktive Listen', 'Active Lists')} (${getEntriesForLists(activeLists).length})</option>`;
      }
      optsHtml += `<option value="__ALL__">${t('Alle Einträge', 'All Entries')} (${getAllEntries().length})</option>`;
      if (dueCount > 0) optsHtml += `<option value="__DUE__">🔁 ${t('Fällige SRS', 'Due SRS')} (${dueCount})</option>`;
      optsHtml += lists.map(l => {
        const mark = store.activeLists.includes(l) ? '☑ ' : '';
        return `<option value="${escapeHtml(l)}">${mark}${escapeHtml(l)} (${getEntriesForList(l).length})</option>`;
      }).join('');
      sel.innerHTML = optsHtml;

      if ([...sel.options].some(o => o.value === runtime.learnFilter)) sel.value = runtime.learnFilter;
      else { runtime.learnFilter = activeLists.length > 0 ? '__ACTIVE__' : (lists[0] || '__ALL__'); sel.value = runtime.learnFilter; }

      const entries = getLearnFilteredEntries();
      if (entries.length === 0) {
        runtime.learnIndex = 0;
        $('lcVisual').textContent = '✨'; $('lcKanji').textContent = 'Leer'; $('lcKana').textContent = '—';
        $('lcReadings').classList.add('hidden');
        $('lcDe').textContent = 'Keine Einträge'; $('lcEn').textContent = ''; $('lcBridge').textContent = '';
        $('learnListContainer').innerHTML = '';
        return;
      }

      if (runtime.learnIndex >= entries.length) runtime.learnIndex = 0;
      if (runtime.learnIndex < 0) runtime.learnIndex = entries.length - 1;

      const e = entries[runtime.learnIndex];
      const rec = getEntrySrs(e);
      $('lcCategory').textContent = e.list;
      $('lcCounter').textContent = `${runtime.learnIndex + 1} / ${entries.length}`;
      $('lcVisual').textContent = e.scene || '🇯🇵';
      $('lcKanji').textContent = e.kanji || e.kana;
      $('lcKana').textContent = e.kana;
      const showExtraReadings = e.readings && e.readings !== e.kana;
      $('lcReadings').classList.toggle('hidden', !showExtraReadings);
      if (showExtraReadings) $('lcReadings').textContent = `${t('Lesungen', 'Readings')}: ${e.readings}`;
      $('lcRomaji').textContent = e.romaji || kanaToApproxRomaji(e.kana);
      $('lcDe').textContent = e.de;
      $('lcEn').textContent = e.en;
      const lcHasKanji = hasDistinctKanji(e);
      if ($('lcKanjiBox')) {
        $('lcKanjiBox').classList.toggle('hidden', !lcHasKanji);
        if (lcHasKanji) {
          renderKanjiBreakdownBoxes(e, $('lcComponentsList'), $('lcRelatedWrap'), $('lcRelatedList'), false);
        }
      }
      $('lcBridge').textContent = e.bridge || `${e.kana} = ${e.de}`;
      $('lcNoteEditor').classList.add('hidden');
      $('lcBridge').classList.remove('hidden');
      if ($('learnFlashcard')) $('learnFlashcard').scrollTop = 0;

      if (!rec) { $('lcSrsBadge').textContent = t('Neu', 'New'); $('lcSrsBadge').className = 'px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold'; }
      else if (isItemDue(rec)) { $('lcSrsBadge').textContent = t('Fällig', 'Due'); $('lcSrsBadge').className = 'px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold'; }
      else { $('lcSrsBadge').textContent = formatIntervalDe(rec.intervalMin); $('lcSrsBadge').className = 'px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold'; }
      $('lcDueLabel').textContent = isItemDue(rec) ? t('Bereits in Repeat ✓', 'Already in Repeat ✓') : t('Sofort in Repeat', 'Add to Repeat');

      const listWrap = $('learnListContainer');
      listWrap.innerHTML = '';
      entries.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-1.5 cursor-pointer';
        card.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-2xl">${escapeHtml(item.scene || '🇯🇵')}</span>
              <div>
                <div class="jp font-black text-sm text-white">${escapeHtml(item.kanji || item.kana)} <span class="text-cyan-300 font-bold">(${escapeHtml(item.kana)})</span></div>
                <div class="text-xs text-slate-300">🇩🇪 ${escapeHtml(item.de)} • 🇬🇧 ${escapeHtml(item.en)}</div>
              </div>
            </div>
            <button type="button" class="w-8 h-8 rounded-full bg-slate-800 text-xs cursor-pointer">🔊</button>
          </div>
          <div class="text-[11px] bg-amber-500/10 border border-amber-500/25 text-amber-200 rounded-xl px-2.5 py-1.5 font-semibold">🐴 ${escapeHtml(item.bridge || item.de)}</div>
        `;
        card.querySelector('button').addEventListener('click', e => { e.stopPropagation(); sfx.unlock(); sfx.speak(item.kana, true, 'ja-JP'); });
        card.addEventListener('click', ev => {
          if (ev.target.tagName === 'BUTTON') return;
          runtime.learnIndex = idx; setLearnViewMode('card'); renderLearnTab();
        });
        listWrap.appendChild(card);
      });
    }

    function setLearnViewMode(mode) {
      runtime.learnView = mode;
      const isCard = mode === 'card';
      $('learnSingleContainer').classList.toggle('hidden', !isCard);
      $('learnListContainer').classList.toggle('hidden', isCard);
      $('learnCardViewBtn').className = `px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${isCard ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`;
      $('learnGridViewBtn').className = `px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${!isCard ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`;
    }

    function showConfirmModal(title, body, okLabel, onOk) {
      $('confirmTitle').textContent = title;
      $('confirmBody').textContent = body;
      $('confirmOkBtn').textContent = okLabel || 'Löschen';
      runtime.confirmCallback = onOk;
      $('confirmModal').classList.remove('hidden');
    }

    function closeConfirmModal() {
      $('confirmModal').classList.add('hidden');
      runtime.confirmCallback = null;
    }

    function deleteListWithConfirm(listName) {
      if (store.lists.length <= 1) { triggerFeedback(false, 'Mindestens 1 Liste erforderlich'); return; }
      const cnt = getEntriesForList(listName).length;
      showConfirmModal(
        `Liste „${listName}“ löschen?`,
        `Dadurch werden die Liste sowie alle ${cnt} Einträge in dieser Liste entfernt.`,
        'Endgültig löschen',
        () => {
          store.lists = store.lists.filter(l => l !== listName);
          store.activeLists = store.activeLists.filter(l => l !== listName);
          store.entries = store.entries.filter(e => e.list !== listName);
          if (store.activeLists.length === 0 && store.lists.length > 0) store.activeLists = [store.lists[0]];
          if (store.lastTutorList === listName) store.lastTutorList = store.lists[0];
          syncSelectedListsWithActive();
          persist();
          renderDecksTab();
          triggerFeedback(true, 'Liste gelöscht');
        }
      );
    }

    function renderDecksTab() {
      const lists = getAllListNames();
      const archivedSet = new Set(Array.isArray(store.archivedLists) ? store.archivedLists : []);
      const brokenSet = new Set(Array.isArray(store.brokenSealLists) ? store.brokenSealLists : []);
      const q = ($('decksSearchInput').value || '').trim().toLowerCase();
      const filteredActive = lists.filter(l => !archivedSet.has(l) && (!q || l.toLowerCase().includes(q)));
      const filteredArchived = lists.filter(l => archivedSet.has(l) && (!q || l.toLowerCase().includes(q)));

      const activeEntryCount = getAllEntries().filter(e => store.activeLists.includes(e.list)).length;
      $('decksActiveSummary').textContent = `${store.activeLists.length} ${t('Listen', 'lists')} • ${activeEntryCount} ${t('Einträge', 'entries')}`;

      const grid = $('decksChecklist');
      grid.innerHTML = '';

      filteredActive.forEach(listName => {
        const items = getEntriesForList(listName);
        const cnt = items.length;
        const pct = computeMasteryPct(items, listName);
        const trophy = getTrophyForPct(pct);
        const isBroken = brokenSet.has(listName);
        const checked = store.activeLists.includes(listName);

        const row = document.createElement('div');
        row.className = `rounded-xl border flex flex-col gap-1 p-1.5 transition ${
          isBroken
            ? 'bg-rose-500/15 border-rose-400/70 text-rose-100'
            : checked ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-800 text-slate-400'
        }`;

        const topBar = document.createElement('div');
        topBar.className = 'flex items-center justify-between gap-0.5';

        const checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = 'pl-1.5 pr-1 py-1 text-sm leading-none shrink-0 cursor-pointer';
        checkBtn.title = checked ? 'Liste deaktivieren' : 'Liste aktivieren';
        checkBtn.textContent = checked ? '☑' : '☐';
        checkBtn.addEventListener('click', () => {
          let addedList = null;
          if (store.activeLists.includes(listName)) {
            store.activeLists = store.activeLists.filter(x => x !== listName);
          } else {
            store.activeLists.push(listName);
            addedList = listName;
          }
          syncSelectedListsWithActive(addedList);
          persist();
          renderDecksTab();
        });

        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'flex-1 min-w-0 py-1 px-1 flex items-center justify-between text-xs font-bold text-left cursor-pointer hover:text-white transition gap-1';
        openBtn.title = 'Liste öffnen & Wörter bearbeiten';
        openBtn.innerHTML = `<span class="truncate flex items-center gap-1"><span>${isBroken ? '💔' : trophy.icon}</span><span class="truncate">${escapeHtml(listName)}</span></span><span class="text-[10px] font-black tabular-nums shrink-0 flex items-center gap-1 ${pct >= 100 ? 'text-emerald-300' : (isBroken ? 'text-rose-300' : 'opacity-85')}">${isBroken ? t('Nachschärfen', 'Sharpen') : `${pct}%`} · ${cnt} ›</span>`;
        openBtn.addEventListener('click', () => openDeckDetail(listName));

        topBar.appendChild(checkBtn);
        topBar.appendChild(openBtn);

        if (pct >= 100 && !isBroken) {
          const archBtn = document.createElement('button');
          archBtn.type = 'button';
          archBtn.className = 'px-1.5 py-1 text-xs text-amber-300 hover:text-amber-200 cursor-pointer shrink-0';
          archBtn.title = t('Versiegeln & ins Archiv legen', 'Seal & move to archive');
          archBtn.textContent = '📦';
          archBtn.addEventListener('click', () => {
            archiveListNow(listName, { showStoryIfFirst: true, isRestore: false });
            renderDecksTab();
          });
          topBar.appendChild(archBtn);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'px-1.5 py-1 text-xs text-slate-400 hover:text-rose-400 cursor-pointer shrink-0';
        delBtn.title = 'Liste löschen';
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', () => deleteListWithConfirm(listName));
        topBar.appendChild(delBtn);

        // Dezenter Fortschrittsbalken pro Liste
        const barWrap = document.createElement('div');
        barWrap.className = 'w-full h-1 rounded-full bg-slate-900/90 overflow-hidden mx-0.5';
        barWrap.innerHTML = `<div class="h-full rounded-full ${isBroken ? 'bg-rose-400' : (pct >= 100 ? 'bg-amber-400' : 'bg-emerald-400')}" style="width:${Math.max(pct > 0 ? 4 : 0, pct)}%"></div>`;

        row.appendChild(topBar);
        row.appendChild(barWrap);
        grid.appendChild(row);
      });

      // 📦 Schriftrollen-Archiv (100% versiegelte Listen)
      const archSec = $('secDecksArchive');
      const archListEl = $('decksArchiveList');
      if (archSec && archListEl) {
        archSec.classList.toggle('hidden', filteredArchived.length === 0);
        if ($('decksArchiveSummary')) $('decksArchiveSummary').textContent = `${filteredArchived.length} 🏮`;
        archListEl.innerHTML = '';
        filteredArchived.forEach(listName => {
          const cnt = getEntriesForList(listName).length;
          const card = document.createElement('div');
          card.className = 'rounded-xl border border-amber-400/45 bg-amber-500/10 p-2 flex items-center justify-between gap-1.5';
          const openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.className = 'flex-1 min-w-0 text-left flex items-center justify-between gap-1 text-xs font-black text-amber-100 cursor-pointer';
          openBtn.innerHTML = `<span class="truncate">🏮 ${escapeHtml(listName)}</span><span class="text-[10px] font-bold text-amber-300 shrink-0">100% · ${cnt} ›</span>`;
          openBtn.addEventListener('click', () => openDeckDetail(listName));

          const unarchBtn = document.createElement('button');
          unarchBtn.type = 'button';
          unarchBtn.className = 'px-2 py-1 rounded-lg bg-slate-900/80 border border-slate-700 text-[10px] font-black text-slate-300 cursor-pointer shrink-0';
          unarchBtn.title = t('Aus Archiv holen', 'Unarchive');
          unarchBtn.textContent = '↩️';
          unarchBtn.addEventListener('click', () => {
            store.archivedLists = (store.archivedLists || []).filter(x => x !== listName);
            if (!store.activeLists.includes(listName)) store.activeLists.push(listName);
            syncSelectedListsWithActive(listName);
            persist();
            renderDecksTab();
          });

          card.appendChild(openBtn);
          card.appendChild(unarchBtn);
          archListEl.appendChild(card);
        });
      }

      const opts = lists.map(l => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');
      const prevAdd = $('addTargetListSelect').value;
      const prevBulk = $('bulkTargetListSelect').value;
      const prevAi = $('aiTargetListSelect') ? $('aiTargetListSelect').value : '';
      $('addTargetListSelect').innerHTML = opts;
      $('bulkTargetListSelect').innerHTML = opts;
      if ($('aiTargetListSelect')) $('aiTargetListSelect').innerHTML = opts;
      if (lists.includes(prevAdd)) $('addTargetListSelect').value = prevAdd;
      if (lists.includes(prevBulk)) $('bulkTargetListSelect').value = prevBulk;
      else $('bulkTargetListSelect').value = $('addTargetListSelect').value;
      if ($('aiTargetListSelect')) {
        if (lists.includes(prevAi)) $('aiTargetListSelect').value = prevAi;
        else $('aiTargetListSelect').value = $('addTargetListSelect').value;
      }
      syncAiKeyStatusUi();
      syncAiTargetModeUi();

      if (runtime.inspectedList && lists.includes(runtime.inspectedList)) {
        $('decksOverviewWrap').classList.add('hidden');
        $('deckDetailView').classList.remove('hidden');
        renderDeckDetail();
      } else {
        runtime.inspectedList = null;
        $('deckDetailView').classList.add('hidden');
        $('decksOverviewWrap').classList.remove('hidden');
      }
    }

    function openDeckDetail(listName) {
      runtime.inspectedList = listName;
      $('deckDetailSearchInput').value = '';
      $('decksOverviewWrap').classList.add('hidden');
      $('deckDetailView').classList.remove('hidden');
      $('tabDecks').scrollTop = 0;
      renderDeckDetail();
    }

    function closeDeckDetail() {
      runtime.inspectedList = null;
      $('deckDetailView').classList.add('hidden');
      $('decksOverviewWrap').classList.remove('hidden');
      renderDecksTab();
    }

    function renderDeckDetail() {
      const listName = runtime.inspectedList;
      if (!listName) return;
      const allInList = getEntriesForList(listName);
      const q = ($('deckDetailSearchInput').value || '').trim().toLowerCase();
      const entries = allInList.filter(e => {
        if (!q) return true;
        return [e.kana, e.kanji, e.de, e.en, e.bridge, e.romaji].some(v => String(v || '').toLowerCase().includes(q));
      });

      $('deckDetailTitle').textContent = listName;
      $('deckDetailCount').textContent = `${entries.length}${q ? ` / ${allInList.length}` : ''} ${t('Einträge • Wort antippen zum Bearbeiten', 'entries • Tap a word to edit')}`;

      const isActive = store.activeLists.includes(listName);
      const actBtn = $('deckDetailToggleActiveBtn');
      actBtn.textContent = isActive ? t('☑ Aktiv', '☑ Active') : t('☐ Inaktiv', '☐ Inactive');
      actBtn.className = `px-2.5 py-1 rounded-xl border text-[11px] font-black shrink-0 cursor-pointer ${
        isActive ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200' : 'bg-slate-950 border-slate-700 text-slate-400'
      }`;

      const wrap = $('deckDetailEntries');
      wrap.innerHTML = '';

      if (entries.length === 0) {
        wrap.innerHTML = `<div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400">${q ? t('Keine passenden Wörter gefunden.', 'No matching words found.') : t('Diese Liste ist noch leer. Tippe oben auf „+ Wort“.', 'This list is empty. Tap “+ Word” above.')}</div>`;
        return;
      }

      entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'bg-slate-900/95 border border-slate-800 hover:border-cyan-400/60 rounded-2xl p-3 flex items-center justify-between gap-2.5 transition';

        const mainBtn = document.createElement('button');
        mainBtn.type = 'button';
        mainBtn.className = 'flex-1 min-w-0 text-left flex items-start gap-2.5 cursor-pointer';
        const showKanji = entry.kanji && entry.kanji !== entry.kana;
        mainBtn.innerHTML = `
          <span class="text-2xl leading-none pt-0.5 shrink-0">${escapeHtml(entry.scene || '🇯🇵')}</span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-baseline gap-x-1.5">
              <span class="jp font-black text-sm text-white">${escapeHtml(showKanji ? entry.kanji : entry.kana)}</span>
              ${showKanji ? `<span class="jp text-xs font-bold text-cyan-300">${escapeHtml(entry.kana)}</span>` : ''}
            </div>
            <div class="text-xs text-slate-200 font-semibold truncate">${escapeHtml(entry.de)}${entry.en ? ` <span class="text-slate-400 font-normal">• ${escapeHtml(entry.en)}</span>` : ''}</div>
            ${entry.bridge ? `<div class="text-[11px] text-amber-200/90 truncate mt-0.5">🐴 ${escapeHtml(entry.bridge)}</div>` : ''}
          </div>
        `;
        mainBtn.addEventListener('click', () => openEntryEditor(entry.id, listName));

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-1 shrink-0';

        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs flex items-center justify-center cursor-pointer';
        speakBtn.title = 'Anhören';
        speakBtn.textContent = '🔊';
        speakBtn.addEventListener('click', e => { e.stopPropagation(); sfx.unlock(); sfx.speak(entry.kana, true, 'ja-JP'); });

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'w-8 h-8 rounded-xl bg-slate-800 hover:bg-cyan-500/20 text-xs flex items-center justify-center cursor-pointer';
        editBtn.title = 'Bearbeiten';
        editBtn.textContent = '✏️';
        editBtn.addEventListener('click', e => { e.stopPropagation(); openEntryEditor(entry.id, listName); });

        actions.appendChild(speakBtn);
        actions.appendChild(editBtn);

        card.appendChild(mainBtn);
        card.appendChild(actions);
        wrap.appendChild(card);
      });
    }

    function openEntryEditor(entryId = null, defaultListName = null) {
      const lists = getAllListNames();
      const sel = $('editEntryList');
      sel.innerHTML = lists.map(l => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('');

      const existing = entryId ? store.entries.find(e => e.id === entryId) : null;
      runtime.editingEntryId = existing ? existing.id : null;

      if (existing) {
        $('entryEditTitle').textContent = t('✏️ Eintrag bearbeiten', '✏️ Edit Entry');
        sel.value = lists.includes(existing.list) ? existing.list : (lists[0] || '');
        $('editEntryKana').value = existing.kana || '';
        $('editEntryKanji').value = existing.kanji && existing.kanji !== existing.kana ? existing.kanji : '';
        $('editEntryDe').value = existing.de || '';
        $('editEntryEn').value = existing.en || '';
        $('editEntryEmoji').value = existing.scene || '';
        $('editEntryReading').value = existing.readings || existing.reading || '';
        $('editEntryBridge').value = existing.bridge || '';
        if ($('editEntryKanjiHint')) $('editEntryKanjiHint').value = existing.kanjiHint || '';
        if ($('editEntryNotes')) $('editEntryNotes').value = existing.notes || '';
        if ($('editEntryPitch')) $('editEntryPitch').value = existing.pitch || '';
        if ($('editEntryExampleJp')) $('editEntryExampleJp').value = existing.exampleJp || '';
        if ($('editEntryExampleDe')) $('editEntryExampleDe').value = existing.exampleDe || '';
        $('editEntryDeleteBtn').classList.remove('hidden');
      } else {
        $('entryEditTitle').textContent = t('➕ Neues Wort hinzufügen', '➕ Add New Word');
        sel.value = (defaultListName && lists.includes(defaultListName)) ? defaultListName : (lists[0] || '');
        $('editEntryKana').value = '';
        $('editEntryKanji').value = '';
        $('editEntryDe').value = '';
        $('editEntryEn').value = '';
        $('editEntryEmoji').value = '';
        $('editEntryReading').value = '';
        $('editEntryBridge').value = '';
        if ($('editEntryKanjiHint')) $('editEntryKanjiHint').value = '';
        if ($('editEntryNotes')) $('editEntryNotes').value = '';
        if ($('editEntryPitch')) $('editEntryPitch').value = '';
        if ($('editEntryExampleJp')) $('editEntryExampleJp').value = '';
        if ($('editEntryExampleDe')) $('editEntryExampleDe').value = '';
        $('editEntryDeleteBtn').classList.add('hidden');
      }

      syncEditReadingRequired();
      $('entryEditModal').classList.remove('hidden');
      $('entryEditBody').scrollTop = 0;
      syncVisualViewport();
    }

    function closeEntryEditor() {
      runtime.editingEntryId = null;
      $('entryEditModal').classList.add('hidden');
    }

    // EINHEITLICHER Dubletten-Check (Kana oder Kanji gegen gesamte Master-Datenbank)
    function findDuplicateEntry(incoming) {
      const targetKana = normalizeKana(incoming.kana);
      const targetKanji = String(incoming.kanji || '').trim();
      return store.entries.find(e => {
        if (normalizeKana(e.kana) === targetKana) return true;
        if (targetKanji && targetKanji !== incoming.kana && e.kanji && e.kanji.trim() === targetKanji) return true;
        return false;
      }) || null;
    }

    function formatEntryCardHtml(entry) {
      return `
        <div class="jp font-black text-sm text-white">${escapeHtml(entry.scene || '🇯🇵')} ${escapeHtml(entry.kanji || entry.kana)} <span class="text-cyan-300 font-bold">(${escapeHtml(entry.kana)})</span></div>
        <div class="text-slate-200">🇩🇪 ${escapeHtml(entry.de)} • 🇬🇧 ${escapeHtml(entry.en)}</div>
        <div class="text-[11px] text-amber-200">🐴 ${escapeHtml(entry.bridge || '—')}</div>
        <div class="text-[10px] text-slate-400">Liste: ${escapeHtml(entry.list)}</div>
      `;
    }

    function processIncomingEntries(items, onFinish) {
      const dupes = [];
      let addedDirect = 0;

      items.forEach(data => {
        const existing = findDuplicateEntry(data);
        if (existing) {
          dupes.push({ existing, incoming: data });
        } else {
          store.entries.unshift({ ...data, id: uid('u') });
          if (!store.lists.includes(data.list)) store.lists.unshift(data.list);
          if (!store.activeLists.includes(data.list)) { store.activeLists.push(data.list); syncSelectedListsWithActive(data.list); }
          addedDirect++;
        }
      });

      if (dupes.length === 0) {
        syncSelectedListsWithActive();
        persist();
        renderDecksTab();
        if (typeof onFinish === 'function') onFinish({ added: addedDirect, updated: 0, skipped: 0 });
        return;
      }

      runtime.dupQueue = dupes;
      runtime.dupIdx = 0;
      runtime.dupStats = { added: addedDirect, updated: 0, skipped: 0 };
      runtime.dupOnFinish = onFinish;
      showNextDuplicateDialog();
    }

    function showNextDuplicateDialog() {
      if (runtime.dupIdx >= runtime.dupQueue.length) {
        $('duplicateModal').classList.add('hidden');
        syncSelectedListsWithActive();
        persist();
        renderDecksTab();
        const stats = runtime.dupStats;
        const cb = runtime.dupOnFinish;
        runtime.dupQueue = [];
        runtime.dupOnFinish = null;
        if (typeof cb === 'function') cb(stats);
        return;
      }

      const cur = runtime.dupQueue[runtime.dupIdx];
      $('dupTitle').textContent = t('⚠️ Wort existiert schon', '⚠️ Word already exists');
      $('dupProgress').textContent = `${runtime.dupIdx + 1} / ${runtime.dupQueue.length}`;
      if ($('dupExistingListTag')) $('dupExistingListTag').textContent = cur.existing.list || '';
      if ($('dupIncomingListTag')) $('dupIncomingListTag').textContent = cur.incoming.list || '';
      $('dupExistingView').innerHTML = formatEntryCardHtml(cur.existing);
      $('dupIncomingView').innerHTML = formatEntryCardHtml(cur.incoming);
      const remaining = runtime.dupQueue.length - runtime.dupIdx;
      const keepMoveBtn = $('dupKeepOldMoveBtn');
      const keepAllBtn = $('dupKeepAllMoveBtn');
      const bulkRow = $('dupBulkRow');
      const sameList = cur.existing.list === cur.incoming.list;
      if (keepMoveBtn) {
        keepMoveBtn.classList.toggle('hidden', sameList);
        if ($('dupKeepOldMoveTitle')) {
          $('dupKeepOldMoveTitle').textContent = t(
            `📦 In „${cur.incoming.list}“ verschieben`,
            `📦 Move to “${cur.incoming.list}”`
          );
        }
        if ($('dupKeepOldMoveSub')) {
          $('dupKeepOldMoveSub').textContent = t(
            'Fortschritt & alte Eselsbrücke bleiben erhalten',
            'Keeps your progress & existing mnemonic'
          );
        }
      }
      if ($('dupReplaceTitle')) {
        $('dupReplaceTitle').textContent = t('✏️ Mit neuem Eintrag ersetzen', '✏️ Replace with new entry');
      }
      if ($('dupReplaceSub')) {
        $('dupReplaceSub').textContent = sameList
          ? t('Überschreibt Text & Eselsbrücke, Fortschritt bleibt', 'Updates text & mnemonic, keeps progress')
          : t(`Verschiebt nach „${cur.incoming.list}“ & überschreibt Text (Fortschritt bleibt)`, `Moves to “${cur.incoming.list}” & updates text (keeps progress)`);
      }
      if ($('dupSkipTitle')) {
        $('dupSkipTitle').textContent = t('⏭️ Alles behalten wie es ist', '⏭️ Keep as is');
      }
      if ($('dupSkipSub')) {
        $('dupSkipSub').textContent = t(
          `Bleibt unverändert in „${cur.existing.list}“`,
          `Stays unchanged in “${cur.existing.list}”`
        );
      }
      if (bulkRow) bulkRow.classList.toggle('hidden', remaining <= 1);
      if ($('dupBulkLabel')) $('dupBulkLabel').textContent = t(`Alle ${remaining}:`, `All ${remaining}:`);
      if (keepAllBtn) {
        keepAllBtn.classList.toggle('hidden', sameList);
        keepAllBtn.textContent = t('📦 Alle verschieben', '📦 Move all');
      }
      if ($('dupSkipAllBtn')) {
        $('dupSkipAllBtn').textContent = t('⏭️ Alle behalten', '⏭️ Keep all');
      }
      $('duplicateModal').classList.remove('hidden');
    }

    function keepOldAndMoveAllRemainingDuplicates() {
      while (runtime.dupIdx < runtime.dupQueue.length) {
        const cur = runtime.dupQueue[runtime.dupIdx];
        if (cur) {
          cur.existing.list = cur.incoming.list;
          if (!cur.existing.readings && cur.incoming.readings) cur.existing.readings = cur.incoming.readings;
          if (!store.lists.includes(cur.incoming.list)) store.lists.unshift(cur.incoming.list);
          if (!store.activeLists.includes(cur.incoming.list)) { store.activeLists.push(cur.incoming.list); syncSelectedListsWithActive(cur.incoming.list); }
          runtime.dupStats.updated++;
        }
        runtime.dupIdx++;
      }
      showNextDuplicateDialog();
    }

    function skipAllRemainingDuplicates() {
      const remaining = Math.max(0, runtime.dupQueue.length - runtime.dupIdx);
      runtime.dupStats.skipped += remaining;
      runtime.dupIdx = runtime.dupQueue.length;
      showNextDuplicateDialog();
    }

    function resolveCurrentDuplicate(action) {
      const cur = runtime.dupQueue[runtime.dupIdx];
      if (!cur) return;

      if (action === 'keep_old_move') {
        cur.existing.list = cur.incoming.list;
        if (!cur.existing.readings && cur.incoming.readings) cur.existing.readings = cur.incoming.readings;
        if (!store.lists.includes(cur.incoming.list)) store.lists.unshift(cur.incoming.list);
        if (!store.activeLists.includes(cur.incoming.list)) { store.activeLists.push(cur.incoming.list); syncSelectedListsWithActive(cur.incoming.list); }
        runtime.dupStats.updated++;
      } else if (action === 'replace') {
        Object.assign(cur.existing, cur.incoming, { id: cur.existing.id });
        if (!store.lists.includes(cur.incoming.list)) store.lists.unshift(cur.incoming.list);
        if (!store.activeLists.includes(cur.incoming.list)) { store.activeLists.push(cur.incoming.list); syncSelectedListsWithActive(cur.incoming.list); }
        runtime.dupStats.updated++;
      } else if (action === 'add_new') {
        store.entries.unshift({ ...cur.incoming, id: uid('u') });
        if (!store.lists.includes(cur.incoming.list)) store.lists.unshift(cur.incoming.list);
        if (!store.activeLists.includes(cur.incoming.list)) { store.activeLists.push(cur.incoming.list); syncSelectedListsWithActive(cur.incoming.list); }
        runtime.dupStats.added++;
      } else {
        runtime.dupStats.skipped++;
      }

      runtime.dupIdx++;
      showNextDuplicateDialog();
    }

    /**
     * ============================================================================
     * 19b. WEBSITE-INTERNER GEMINI KI-IMPORT (INTERACTIONS API v1, STRUCTURED JSON)
     * ============================================================================
     */
    const GEMINI_VOCAB_SCHEMA = {
      type: 'object',
      properties: {
        entries: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              kana: { type: 'string', description: 'Japanese reading in Hiragana or Katakana (mandatory).' },
              kanji: { type: 'string', description: 'Standard Kanji writing matching the exact same grammatical form as kana, or empty string if written only in Kana.' },
              de: { type: 'string', description: 'Concise German meaning (mandatory, in German).' },
              en: { type: 'string', description: 'Concise English meaning (mandatory, in English).' },
              bridge: { type: 'string', description: 'Short catchy German/English phonetic keyword mnemonic connecting sound & meaning.' },
              scene: { type: 'string', description: '1-2 fitting emojis.' },
              readings: { type: 'string', description: 'MANDATORY when kanji is non-empty: Kun/On readings of the Kanji (e.g. すてる / シャ or しんちょう). Empty string if kanji is empty.' },
              kanjiParts: {
                type: 'array',
                description: 'For every Kanji character used in "kanji": its concise German meaning and radical/component breakdown using "+" (e.g. {"char":"華","meaning":"Pracht / China","breakdown":"艹 Gras + 化 Wandel"}). Empty array if no Kanji.',
                items: {
                  type: 'object',
                  properties: {
                    char: { type: 'string', description: 'Single Kanji character.' },
                    meaning: { type: 'string', description: 'Concise German meaning of this single Kanji.' },
                    breakdown: { type: 'string', description: 'Radical/component parts separated by " + " (e.g. "扌 Hand + 舎 Hütte").' }
                  },
                  required: ['char', 'meaning', 'breakdown']
                }
              }
            },
            required: ['kana', 'kanji', 'de', 'en', 'bridge', 'scene', 'readings', 'kanjiParts']
          }
        }
      },
      required: ['entries']
    };

    function extractTextFromGeminiInteraction(data) {
      if (!data) return '';
      if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
      const steps = Array.isArray(data.steps) ? data.steps : [];
      for (let i = steps.length - 1; i >= 0; i--) {
        const st = steps[i];
        if (st && st.type === 'model_output' && Array.isArray(st.content)) {
          const texts = st.content.filter(c => c && c.type === 'text' && typeof c.text === 'string').map(c => c.text);
          if (texts.length > 0) return texts.join('').trim();
        }
      }
      const outputs = Array.isArray(data.outputs) ? data.outputs : [];
      for (let i = outputs.length - 1; i >= 0; i--) {
        if (outputs[i] && typeof outputs[i].text === 'string' && outputs[i].text.trim()) return outputs[i].text.trim();
      }
      return '';
    }

    function syncAiKeyStatusUi() {
      const hasKey = Boolean((store.settings.geminiApiKey || '').trim());
      const pill = $('aiKeyStatusPill');
      if (pill) {
        pill.textContent = hasKey ? t('⚡ Gemini bereit', '⚡ Gemini ready') : t('⚙️ Key einrichten →', '⚙️ Set up key →');
        pill.className = `px-2 py-0.5 rounded-full border text-[10px] font-black shrink-0 cursor-pointer ${
          hasKey
            ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
            : 'bg-amber-400/15 border-amber-400/45 text-amber-300'
        }`;
      }
      const st = $('settingsGeminiStatus');
      if (st) {
        st.textContent = hasKey ? t('✓ Aktiv', '✓ Active') : t('Nicht aktiv', 'Not set');
        st.className = `px-2 py-0.5 rounded-full text-[10px] font-black border ${
          hasKey
            ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
            : 'border-slate-700 bg-slate-950 text-slate-400'
        }`;
      }
    }

    function getAiFallbackChain() {
      // Immer zuerst Gemini Helium – bei Auslastung/Timeout/Free-Tier-Limit Rückfall NUR auf starke Free-Tier-Modelle (kein Paid-Only, kein Flash-Lite!)
      return ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash'];
    }

    function cleanMnemonicOutput(rawText, kana = '') {
      let s = String(rawText || '').replace(/^["'„“]+|["'„“]+$/g, '').trim();
      if (!s) return '';
      const approxRomaji = kana ? kanaToApproxRomaji(kana).toLowerCase() : '';
      // Entfernt versehentliches "Romaji – ..." oder "Kana: ..." am Anfang
      const mLead = s.match(/^([^\s–—:-][^–—:]{0,28}?)\s*(?:\([^\)]{1,20}\))?\s*[–—:]\s+(.+)$/);
      if (mLead) {
        const head = mLead[1].trim().toLowerCase().replace(/[āīūēō]/g, c => ({ ā: 'a', ī: 'i', ū: 'u', ē: 'e', ō: 'o' }[c] || c));
        const looksLikeWord = (kana && mLead[1].includes(kana))
          || (approxRomaji && (head === approxRomaji || head.replace(/[\s'-]/g, '') === approxRomaji.replace(/ou/g, 'o')))
          || (/^[a-zāīūēō\s'-]{2,20}$/i.test(mLead[1].trim()) && mLead[1].trim().split(/\s+/).length <= 2 && mLead[2].length >= 10);
        if (looksLikeWord) s = mLead[2].trim();
      }
      // Entfernt angehängtes "(romaji)" am Ende
      s = s.replace(/\s*\([a-zA-Zāīūēō\s'-]{2,24}\)([!?.]*)$/, '$1').trim();
      if (s.startsWith('„') && s.length > 1) s = '„' + s[1].toUpperCase() + s.slice(2);
      else if (s && /^[a-zäöü]/.test(s)) s = s[0].toUpperCase() + s.slice(1);
      return s;
    }

    async function generateContrastHintWithAi(targetEntry, wrongEntry) {
      const lang = store.settings && store.settings.lang === 'en' ? 'English' : 'German';
      const tChars = extractKanjiChars(targetEntry.kanji || '').map(c => `${c} (${getKanjiMetaInfo(c, targetEntry)[1]})`).join(', ');
      const wChars = extractKanjiChars(wrongEntry.kanji || '').map(c => `${c} (${getKanjiMetaInfo(c, wrongEntry)[1]})`).join(', ');
      const prompt = `A Japanese learner keeps confusing these two words:
1) TARGET: ${targetEntry.kanji || targetEntry.kana} (${targetEntry.kana}) = "${targetEntry.de}"${tChars ? ` | Radicals: ${tChars}` : ''}
2) CONFUSED WITH: ${wrongEntry.kanji || wrongEntry.kana} (${wrongEntry.kana}) = "${wrongEntry.de}"${wChars ? ` | Radicals: ${wChars}` : ''}

Write ONE super crisp, vivid visual comparison tip in ${lang} (max 22 words) that uses the concrete visual difference between the Kanji radicals so the learner never confuses them again!
Example: "取 = Ohr+Hand (am Ohr nehmen), 知 = Pfeil+Mund (Worte wie ein Pfeil = wissen)!"
Output ONLY the single comparison sentence, no quotes, no intro.`;
      const { text } = await callGeminiInteractions(prompt, false);
      return String(text || '').replace(/^["'„“\s]+|["'„“\s]+$/g, '').trim();
    }

    async function generateSingleMnemonicWithAi(kana, de, en = '', kanji = '', avoidText = '') {
      const romaji = kanaToApproxRomaji(kana);
      const avoidLine = avoidText ? `\nDo NOT repeat or closely paraphrase this previous mnemonic: "${avoidText}". Invent a completely different, genuinely clever sound pun!` : '';
      const prompt = `Invent ONE super catchy, natural, witty phonetic keyword mnemonic (Eselsbrücke) for this Japanese word.

Word: ${kana} (pronunciation: ${romaji})${kanji && kanji !== kana ? ` • Kanji: ${kanji}` : ''} • German: ${de}${en ? ` • English: ${en}` : ''}

Strict Rules:
- Start DIRECTLY with the short punchy German (or natural German/English mix) memory sentence — NEVER repeat "${romaji}" or "${kana}" at the beginning (NO "Romaji – ..." prefix!) and NEVER append "(${romaji})" at the end!
- The sound pun must feel natural, vivid, and memorable (max 12 words, 1 single sentence).
- FORBIDDEN: forced nonsense puns, boring definitions ("X bedeutet Y"), meta-talk ("Merke dir..."), or repeating the Japanese word.${avoidLine}

Gold-standard examples:
- しごと (Arbeit) -> "Schick Otto endlich zur Arbeit!"
- ゆうめい (berühmt) -> "You may know him – weltberühmt!"
- きのう (gestern) -> "Im Kino war ich doch gestern!"
- おかね (Geld) -> "Oh, keine Knete mehr – kein Geld!"
- あめ (Regen) -> "Am Ende nass – typisch Regen!"

Output ONLY the single mnemonic sentence, no quotes, no prefix, no explanation.`;
      const { text } = await callGeminiInteractions(prompt, false);
      return cleanMnemonicOutput(text, kana);
    }

    function isRetryableGeminiError(status, msg) {
      if (status === 408 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504) return true;
      const m = String(msg || '').toLowerCase();
      return m.includes('high demand') || m.includes('overloaded') || m.includes('unavailable') || m.includes('temporarily') || m.includes('timeout') || m.includes('timed out') || m.includes('abort') || m.includes('try again');
    }

    function formatGeminiBusyReason(status, apiMsg, isTimeout) {
      if (isTimeout) return t('Zeitüberschreitung nach 45 Sekunden', 'Timed out after 45 seconds');
      const m = String(apiMsg || '').toLowerCase();
      if (status === 503 || m.includes('high demand') || m.includes('overloaded') || m.includes('unavailable')) {
        return t('Googles Server sind gerade stark ausgelastet (503)', 'Google servers are temporarily overloaded (503)');
      }
      if (status === 429 || m.includes('quota') || m.includes('rate') || m.includes('resource_exhausted') || m.includes('too many')) {
        return t('Kurzzeit- oder Tageslimit erreicht (429)', 'Short-term or daily rate limit reached (429)');
      }
      if (status === 403 || status === 404) {
        return t(`Modell aktuell nicht verfügbar (HTTP ${status})`, `Model currently unavailable (HTTP ${status})`);
      }
      return apiMsg ? String(apiMsg).slice(0, 110) : t('Modell antwortet gerade nicht', 'Model is not responding right now');
    }

    function askAiModelChoiceModal(reasonText) {
      return new Promise(resolve => {
        const modal = $('aiModelBusyModal');
        const card = $('aiModelBusyCard');
        const titleEl = $('aiBusyTitle');
        const reasonEl = $('aiBusyReasonLabel');
        const subEl = $('aiBusySubtext');
        const switchBtn = $('aiBusySwitchBtn');
        const retryBtn = $('aiBusyRetryBtn');
        const laterBtn = $('aiBusyLaterBtn');
        const closeBtn = $('aiBusyCloseBtn');
        if (!modal || !switchBtn || !retryBtn || !laterBtn) {
          resolve('fallback');
          return;
        }
        if (titleEl) titleEl.textContent = t('⏳ Gemini Helium ist gerade ausgelastet', '⏳ Gemini Helium is currently busy');
        if (reasonEl) reasonEl.textContent = reasonText || t('Googles Server sind gerade kurz ausgelastet', 'Google servers are temporarily busy');
        if (subEl) subEl.textContent = t(
          'Möchtest du direkt auf ein starkes Ersatzmodell wechseln oder später nochmal probieren? Deine Notizen bleiben erhalten.',
          'Would you like to switch to a strong backup model right now, or try again later? Your notes stay intact.'
        );
        switchBtn.textContent = t('⚡ Modell wechseln (Hydrogen / Flash)', '⚡ Switch model (Hydrogen / Flash)');
        retryBtn.textContent = t('🔄 Nochmal mit Helium versuchen', '🔄 Retry with Helium');
        laterBtn.textContent = t('⏰ Später nochmal probieren', '⏰ Try again later');

        let settled = false;
        const finish = choice => {
          if (settled) return;
          settled = true;
          modal.classList.add('hidden');
          switchBtn.removeEventListener('click', onSwitch);
          retryBtn.removeEventListener('click', onRetry);
          laterBtn.removeEventListener('click', onLater);
          if (closeBtn) closeBtn.removeEventListener('click', onLater);
          modal.removeEventListener('click', onBackdrop);
          document.removeEventListener('keydown', onKey);
          resolve(choice);
        };
        const onSwitch = () => finish('fallback');
        const onRetry = () => finish('retry');
        const onLater = () => finish('later');
        const onBackdrop = e => { if (e.target === modal || (card && !card.contains(e.target))) finish('later'); };
        const onKey = e => { if (e.key === 'Escape') finish('later'); };

        switchBtn.addEventListener('click', onSwitch);
        retryBtn.addEventListener('click', onRetry);
        laterBtn.addEventListener('click', onLater);
        if (closeBtn) closeBtn.addEventListener('click', onLater);
        modal.addEventListener('click', onBackdrop);
        document.addEventListener('keydown', onKey);
        modal.classList.remove('hidden');
      });
    }

    async function fetchGeminiModelOnce(apiKey, model, inputText, useVocabSchema) {
      const body = {
        model,
        store: false,
        input: inputText
      };
      if (useVocabSchema) {
        body.response_format = {
          type: 'text',
          mime_type: 'application/json',
          schema: GEMINI_VOCAB_SCHEMA
        };
      }

      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timerId = controller ? setTimeout(() => controller.abort(), 45000) : null;

      try {
        const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify(body),
          signal: controller ? controller.signal : undefined
        });
        if (timerId) clearTimeout(timerId);

        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          const apiMsg = (data && data.error && data.error.message) ? data.error.message : `HTTP ${resp.status}`;
          const isBadKey = resp.status === 401 || /api[\s_-]*key.*invalid|invalid.*api[\s_-]*key|api_key_invalid/i.test(apiMsg);
          return {
            ok: false,
            isBadKey,
            status: resp.status,
            apiMsg,
            reasonLabel: formatGeminiBusyReason(resp.status, apiMsg, false)
          };
        }

        const text = extractTextFromGeminiInteraction(data);
        if (!text) {
          return {
            ok: false,
            isBadKey: false,
            status: 200,
            apiMsg: t('Leere Antwort', 'Empty response'),
            reasonLabel: t('Leere Antwort vom Modell', 'Empty response from model')
          };
        }
        return { ok: true, text, usedModel: model };
      } catch (err) {
        if (timerId) clearTimeout(timerId);
        const isTimeout = Boolean(err && err.name === 'AbortError');
        const apiMsg = isTimeout ? 'Timeout (45s)' : String(err && err.message || err || 'Network error');
        return {
          ok: false,
          isBadKey: false,
          status: 0,
          apiMsg,
          reasonLabel: formatGeminiBusyReason(0, apiMsg, isTimeout)
        };
      }
    }

    async function callGeminiInteractions(inputText, useVocabSchema = true, onStatus = null) {
      const apiKey = (store.settings.geminiApiKey || '').trim();
      if (!apiKey) throw new Error(t('Kein Gemini API Key gespeichert.', 'No Gemini API key saved.'));
      const chain = getAiFallbackChain();
      const primaryModel = chain[0] || 'gemini-helium';
      const fallbackModels = chain.slice(1);

      // 1) Immer zuerst Gemini Helium versuchen – bei Auslastung entscheidet der Nutzer im Popup!
      while (true) {
        const res = await fetchGeminiModelOnce(apiKey, primaryModel, inputText, useVocabSchema);
        if (res.ok) return { text: res.text, usedModel: res.usedModel };
        if (res.isBadKey) {
          throw new Error(t(`Ungültiger API Key (${res.apiMsg})`, `Invalid API key (${res.apiMsg})`));
        }

        const choice = await askAiModelChoiceModal(res.reasonLabel);
        if (choice === 'retry') {
          if (typeof onStatus === 'function') {
            onStatus(t('🔄 Versuche nochmal mit Gemini Helium…', '🔄 Retrying with Gemini Helium…'));
          }
          continue;
        }
        if (choice === 'later') {
          const cancelErr = new Error(t('Später nochmal probieren – deine Notizen bleiben erhalten.', 'Try again later — your notes are kept.'));
          cancelErr.isUserCancelled = true;
          throw cancelErr;
        }
        // choice === 'fallback' -> weiter zu den starken Ersatzmodellen
        break;
      }

      // 2) Nutzer hat "Modell wechseln" gewählt -> starke Ersatzmodelle (Hydrogen -> 3.8 Flash -> 3.6 Flash)
      let lastErr = null;
      for (let i = 0; i < fallbackModels.length; i++) {
        const model = fallbackModels[i];
        if (typeof onStatus === 'function') {
          onStatus(t(`⚡ Wechsle zu ${model}…`, `⚡ Switching to ${model}…`));
        }
        const res = await fetchGeminiModelOnce(apiKey, model, inputText, useVocabSchema);
        if (res.ok) return { text: res.text, usedModel: res.usedModel };
        if (res.isBadKey) {
          throw new Error(t(`Ungültiger API Key (${res.apiMsg})`, `Invalid API key (${res.apiMsg})`));
        }
        lastErr = new Error(`${model}: ${res.apiMsg}`);
        if (i < fallbackModels.length - 1) {
          await new Promise(r => setTimeout(r, 350));
        }
      }
      throw lastErr || new Error(t('Alle Modelle sind gerade ausgelastet – bitte später nochmal versuchen.', 'All models are currently busy — please try again later.'));
    }

    function getResolvedAiTargetList() {
      if (runtime.aiTargetMode === 'new') {
        return ($('aiNewListInput') ? $('aiNewListInput').value : '').trim();
      }
      return ($('aiTargetListSelect') ? $('aiTargetListSelect').value : '') || store.lists[0] || '';
    }

    function syncAiTargetModeUi() {
      const isNew = runtime.aiTargetMode === 'new';
      const newBtn = $('aiModeNewBtn');
      const exBtn = $('aiModeExistingBtn');
      const inp = $('aiNewListInput');
      const sel = $('aiTargetListSelect');
      const badge = $('aiResolvedTargetBadge');
      if (newBtn) {
        newBtn.className = `py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition ${
          isNew ? 'bg-indigo-400 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
        }`;
      }
      if (exBtn) {
        exBtn.className = `py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition ${
          !isNew ? 'bg-cyan-400 text-slate-950' : 'bg-slate-950 border border-slate-800 text-slate-400'
        }`;
      }
      if (inp) inp.classList.toggle('hidden', !isNew);
      if (sel) sel.classList.toggle('hidden', isNew);
      if (badge) {
        const target = getResolvedAiTargetList();
        if (isNew) {
          if (target) {
            const exists = store.lists.includes(target);
            badge.className = 'text-[11px] font-bold text-emerald-300 px-1';
            badge.textContent = exists
              ? t(`→ Ziel: „${target}“ (existiert bereits – wird ergänzt)`, `→ Target: “${target}” (exists — will append)`)
              : t(`→ Ziel: „${target}“ (neue Liste wird erstellt)`, `→ Target: “${target}” (new list will be created)`);
          } else {
            badge.className = 'text-[11px] font-bold text-amber-300 px-1';
            badge.textContent = t('→ Bitte Namen für die neue Liste oben eingeben', '→ Enter a name for the new list above');
          }
        } else {
          badge.className = 'text-[11px] font-bold text-cyan-300 px-1';
          badge.textContent = t(`→ Ziel: „${target}“ (bestehende Liste)`, `→ Target: “${target}” (existing list)`);
        }
      }
      if (runtime.aiPreviewItems && runtime.aiPreviewItems.length > 0) renderAiPreviewList();
    }

    function renderAiPreviewList() {
      const wrap = $('aiPreviewWrap');
      const listEl = $('aiPreviewList');
      const items = runtime.aiPreviewItems || [];
      if (!items.length) {
        wrap.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }
      wrap.classList.remove('hidden');
      const checkedCount = items.filter(it => it.selected).length;
      const tgt = getResolvedAiTargetList();
      $('aiPreviewTitle').textContent = t(`${checkedCount} von ${items.length} Einträgen ausgewählt`, `${checkedCount} of ${items.length} entries selected`);
      $('aiConfirmImportBtn').textContent = tgt
        ? t(`✓ ${checkedCount} Einträge in „${tgt}“ speichern`, `✓ Save ${checkedCount} entries to “${tgt}”`)
        : t(`✓ ${checkedCount} Einträge importieren`, `✓ Import ${checkedCount} entries`);
      $('aiConfirmImportBtn').disabled = checkedCount === 0;
      $('aiConfirmImportBtn').classList.toggle('opacity-50', checkedCount === 0);

      listEl.innerHTML = '';
      items.forEach((it, idx) => {
        const row = document.createElement('div');
        row.className = `flex items-start gap-2 rounded-xl border p-2 transition ${
          it.selected ? 'bg-slate-950/90 border-indigo-400/40' : 'bg-slate-950/40 border-slate-800 opacity-55'
        }`;
        const kanjiPart = (it.kanji && it.kanji !== it.kana) ? `<span class="text-white font-black">${escapeHtml(it.kanji)}</span> ` : '';
        const readPart = it.readings ? `<span class="text-amber-300/90">• ${escapeHtml(it.readings)}</span>` : '';
        const dupBadge = it.existingList
          ? (it.existingLearned
              ? `<span class="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-[9px] font-black text-slate-300">✓ ${t('Schon gelernt', 'Learned')} (${escapeHtml(it.existingList)})</span>`
              : `<span class="px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-[9px] font-black text-emerald-300">📦 ${t('Zieht aus', 'Moves from')} ${escapeHtml(it.existingList)}</span>`)
          : '';
        const toggleBridgeBtn = (it.existingBridge && it.aiBridge && it.existingBridge !== it.aiBridge)
          ? `<button type="button" class="ai-prev-toggle px-1.5 py-0.5 rounded-md bg-slate-800 text-[9px] font-black text-cyan-300 cursor-pointer shrink-0">${it.usingExistingBridge ? t('✨ KI-Text', '✨ AI text') : t('♻️ Alte', '♻️ Old')}</button>`
          : '';
        row.innerHTML = `
          <input type="checkbox" ${it.selected ? 'checked' : ''} class="ai-prev-chk mt-1 accent-emerald-400 shrink-0 cursor-pointer" />
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-1.5 text-xs jp flex-wrap">
              <span>${escapeHtml(it.scene || '🇯🇵')}</span>
              ${kanjiPart}
              <span class="text-cyan-300 font-bold">${escapeHtml(it.kana)}</span>
              ${readPart}
              ${dupBadge}
            </div>
            <div class="text-[11px] font-bold text-slate-200 truncate">🇩🇪 ${escapeHtml(it.de)} • 🇬🇧 ${escapeHtml(it.en)}</div>
            <div class="flex items-center gap-1">
              <input type="text" value="${escapeHtml(it.bridge)}" class="ai-prev-bridge flex-1 min-w-0 bg-slate-900 border border-slate-800 focus:border-amber-400 rounded-lg px-2 py-1 text-[11px] text-amber-100 focus:outline-none" />
              ${toggleBridgeBtn}
              <button type="button" class="ai-prev-dice px-1.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-[11px] cursor-pointer shrink-0" title="${t('Neue Eselsbrücke würfeln', 'Roll new mnemonic')}">🎲</button>
            </div>
          </div>
        `;
        row.querySelector('.ai-prev-chk').addEventListener('change', e => {
          it.selected = e.target.checked;
          renderAiPreviewList();
        });
        row.querySelector('.ai-prev-bridge').addEventListener('input', e => {
          it.bridge = e.target.value;
        });
        const tBtn = row.querySelector('.ai-prev-toggle');
        if (tBtn) {
          tBtn.addEventListener('click', () => {
            it.usingExistingBridge = !it.usingExistingBridge;
            it.bridge = it.usingExistingBridge ? it.existingBridge : it.aiBridge;
            renderAiPreviewList();
          });
        }
        const dBtn = row.querySelector('.ai-prev-dice');
        dBtn.addEventListener('click', async () => {
          dBtn.disabled = true;
          dBtn.textContent = '⏳';
          try {
            const fresh = await generateSingleMnemonicWithAi(it.kana, it.de, it.en, it.kanji, it.bridge);
            if (fresh) {
              it.aiBridge = fresh;
              it.bridge = fresh;
              it.usingExistingBridge = false;
              renderAiPreviewList();
            }
          } catch (err) {
            if (!(err && err.isUserCancelled)) {
              triggerFeedback(false, err && err.message ? err.message : t('Fehler beim Würfeln', 'Generation failed'));
            }
          } finally {
            dBtn.disabled = false;
            dBtn.textContent = '🎲';
          }
        });
        listEl.appendChild(row);
      });
    }

    async function runAiNotesImport() {
      if (runtime.aiBusy) return;
      const apiKey = (store.settings.geminiApiKey || '').trim();
      if (!apiKey) {
        triggerFeedback(false, t('Bitte erst Gemini API Key in ⚙️ Einstellungen eingeben', 'Please set your Gemini API key in ⚙️ Settings first'));
        switchTab('settings');
        setTimeout(() => { if ($('settingsGeminiKey')) $('settingsGeminiKey').focus(); }, 180);
        return;
      }

      const rawNotes = ($('aiNotesArea').value || '').trim();
      if (!rawNotes) {
        triggerFeedback(false, t('Bitte zuerst Unterrichtsnotizen einfügen', 'Please paste lesson notes first'));
        $('aiNotesArea').focus();
        return;
      }

      const btn = $('runAiNotesImportBtn');
      const fb = $('aiImportFeedback');
      runtime.aiBusy = true;
      btn.disabled = true;
      btn.classList.add('opacity-60');
      btn.textContent = t('⏳ KI arbeitet…', '⏳ Converting…');
      fb.className = 'text-[11px] font-bold text-indigo-200 min-w-0 truncate';
      fb.textContent = t('Extrahiere Vokabeln, Kanji, Lesungen & Eselsbrücken…', 'Extracting vocab, Kanji, readings & mnemonics…');

      const prompt = `Extract Japanese vocabulary entries from these lesson notes for a Japanese learning app.

Rules:
- Extract individual words and short useful expressions. Ignore full grammar/example sentences.
- Split paired words (e.g. いす / せき) into separate entries.
- Use dictionary form for verbs CONSISTENTLY in BOTH "kana" AND "kanji" (e.g. kana "すてる", kanji "捨てる" — NEVER mix すてる with 捨てます!) unless the notes specifically teach a polite/conjugated expression.
- "kana": Hiragana or Katakana reading (mandatory, clean, no spaces).
- "kanji": Standard Kanji form if commonly written with Kanji (same conjugation as kana); otherwise "" (empty string for pure Kana / Katakana loanwords).
- "readings": MANDATORY whenever "kanji" is non-empty (list main Kun/On readings of the Kanji, e.g. "すてる / シャ" or "しんちょう"). Must be "" if "kanji" is empty.
- "kanjiParts": For every unique Kanji character in "kanji", return { char, meaning (German), breakdown (radicals joined with " + ", e.g. "扌 Hand + 舎 Hütte") }. Empty array [] if "kanji" is empty.
- "de": Concise, UNAMBIGUOUS German meaning (mandatory, strictly German). Whenever a Japanese word has common synonyms or register/grammar distinctions, add a brief parenthetical hint so the learner knows exactly which word/form is asked — e.g. "(mein) Vater (bescheiden)", "Vater (höflich)", "heiß (Wetter)", "etw. öffnen (trans.)", "(locker)", "(ます-Form)".
- "en": Concise, unambiguous English meaning (mandatory, strictly English — never repeat German here!), with matching parenthetical disambiguation when helpful.
- "bridge": A PUNCHY, natural phonetic sound-alike keyword mnemonic (Eselsbrücke) linking the Japanese pronunciation directly to the meaning!
  • Start DIRECTLY with the short vivid German (or natural German/English mix) memory sentence (max 12 words).
  • NEVER repeat the Japanese word or Romaji at the start (NO "Romaji – ..." prefix!) and NEVER append "(romaji)" at the end — the word is already displayed above the card!
  • FORBIDDEN: forced nonsense puns, boring definitions ("X bedeutet Y"), or meta phrases ("Merke dir...").
  • Gold-standard examples:
    - しごと (Arbeit) -> "Schick Otto endlich zur Arbeit!"
    - ゆうめい (berühmt) -> "You may know him – weltberühmt!"
    - きのう (gestern) -> "Im Kino war ich doch gestern!"
    - おかね (Geld) -> "Oh, keine Knete mehr – kein Geld!"
    - あめ (Regen) -> "Am Ende nass – typisch Regen!"
- "scene": 1-2 fitting emojis.

Lesson notes:
${rawNotes}`;

      try {
        const { text, usedModel } = await callGeminiInteractions(prompt, true, statusMsg => {
          fb.className = 'text-[11px] font-bold text-amber-300 min-w-0 leading-snug';
          fb.textContent = statusMsg;
        });
        const cleanJson = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
        const parsed = JSON.parse(cleanJson);
        const rawList = Array.isArray(parsed.entries) ? parsed.entries : (Array.isArray(parsed) ? parsed : []);

        const normalized = [];
        rawList.forEach(item => {
          const kana = String(item.kana || '').trim();
          const de = String(item.de || item.en || '').trim();
          if (!kana || !de) return;
          const kanjiRaw = String(item.kanji || '').trim();
          const hasKanji = Boolean(kanjiRaw && kanjiRaw !== kana && /[\u4e00-\u9faf]/.test(kanjiRaw));
          const readings = hasKanji ? (String(item.readings || '').trim() || kana) : '';
          const aiBridge = cleanMnemonicOutput(item.bridge || `${kana} = ${de}`, kana) || `${kana} = ${de}`;
          const candidate = {
            kana,
            kanji: hasKanji ? kanjiRaw : kana
          };
          const existing = findDuplicateEntry(candidate);
          const existingRec = existing ? ensureWordStageRec(existing) : null;
          const existingLearned = Boolean(existing && (
            (existingRec && (existingRec.stage || 0) >= 2)
            || (store.srs && store.srs[existing.id] && (store.srs[existing.id].streak || 0) >= 1)
          ));
          const hasGoodExistingBridge = Boolean(existing && existing.bridge && existing.bridge.trim() && existing.bridge.trim() !== `${existing.kana} = ${existing.de}`);
          const kanjiParts = Array.isArray(item.kanjiParts) ? item.kanjiParts : [];
          if (!store.kanjiMeta) store.kanjiMeta = {};
          kanjiParts.forEach(kp => {
            const ch = String(kp && kp.char || '').trim();
            const mean = String(kp && kp.meaning || '').trim();
            const brk = String(kp && kp.breakdown || '').trim();
            if (ch && /^[\u4e00-\u9faf]$/.test(ch) && mean && brk && !KANJI_COMPONENTS[ch]) {
              store.kanjiMeta[ch] = [mean, brk];
            }
          });
          normalized.push({
            selected: !existingLearned,
            kana,
            kanji: hasKanji ? kanjiRaw : kana,
            de,
            en: String(item.en || de).trim(),
            bridge: hasGoodExistingBridge ? existing.bridge.trim() : aiBridge,
            aiBridge,
            existingBridge: hasGoodExistingBridge ? existing.bridge.trim() : '',
            existingId: existing ? existing.id : '',
            existingList: existing ? existing.list : '',
            existingLearned,
            usingExistingBridge: hasGoodExistingBridge,
            scene: String(item.scene || (existing && existing.scene) || '🇯🇵').trim() || '🇯🇵',
            readings: readings || (existing && existing.readings) || '',
            romaji: kanaToApproxRomaji(kana)
          });
        });

        if (normalized.length === 0) {
          throw new Error(t('Keine Vokabeln in den Notizen gefunden.', 'No vocabulary words found in notes.'));
        }

        runtime.aiPreviewItems = normalized;
        renderAiPreviewList();
        fb.className = 'text-[11px] font-bold text-emerald-300 min-w-0 leading-snug';
        fb.textContent = t(`✨ ${normalized.length} Vokabeln bereit (${usedModel}) – unten prüfen & speichern!`, `✨ ${normalized.length} words ready (${usedModel}) — review & save below!`);
      } catch (err) {
        if (err && err.isUserCancelled) {
          fb.className = 'text-[11px] font-bold text-slate-300 min-w-0 leading-snug';
          fb.textContent = `⏸️ ${err.message}`;
        } else {
          fb.className = 'text-[11px] font-bold text-rose-300 min-w-0 leading-snug';
          fb.textContent = `❌ ${err && err.message ? err.message : t('KI-Anfrage fehlgeschlagen', 'AI request failed')}`;
        }
      } finally {
        runtime.aiBusy = false;
        btn.disabled = false;
        btn.classList.remove('opacity-60');
        btn.textContent = t('✨ Mit KI umwandeln', '✨ Convert with AI');
      }
    }

    /**
     * ============================================================================
     * 19c. VOLLSTÄNDIGES BACKUP & AUTOMATISCHES BACKUP (DATEI + LOKALE SNAPSHOTS)
     * ============================================================================
     */
    function buildFullBackupObject() {
      return {
        app: 'GanbaRUN',
        schemaVersion: 28,
        exportedAt: new Date().toISOString(),
        data: {
          lists: store.lists,
          entries: store.entries,
          activeLists: store.activeLists,
          srs: store.srs,
          wordStages: store.wordStages,
          tutorDone: store.tutorDone,
          tutorProgress: store.tutorProgress,
          tutorStepsCompleted: store.tutorStepsCompleted || 0,
          tutorWeakWords: store.tutorWeakWords || {},
          confusions: store.confusions || {},
          archivedLists: store.archivedLists || [],
          sealedListsEver: store.sealedListsEver || [],
          brokenSealLists: store.brokenSealLists || [],
          sealStorySeen: store.sealStorySeen || { first: false, broken: false, restored: false },
          restPasses: store.restPasses || 0,
          restPassUsedDates: store.restPassUsedDates || [],
          restPassMeta: store.restPassMeta || {},
          achievements: store.achievements || {},
          introDone: Boolean(store.introDone),
          goshuinDates: store.goshuinDates || {},
          dojoMeta: store.dojoMeta || {},
          kanjiMeta: store.kanjiMeta || {},
          totalXp: store.totalXp,
          dailyStreak: store.dailyStreak,
          lastPlayDate: store.lastPlayDate,
          listRecords: store.listRecords,
          srsStats: store.srsStats,
          lastTutorList: store.lastTutorList,
          bestKanji: store.bestKanji,
          bestMemory: store.bestMemory,
          bestBingo: store.bestBingo,
          bestBingoBlitz: store.bestBingoBlitz,
          bestSnap: store.bestSnap,
          bestMeteor: store.bestMeteor,
          bestBamboo: store.bestBamboo || 0,
          bestSumo: store.bestSumo || 0,
          bestKoi: store.bestKoi || 0,
          bestShinkansen: store.bestShinkansen || 0,
          bestForge: store.bestForge || 0,
          bestIzakaya: store.bestIzakaya || 0,
          settings: {
            ...store.settings,
            geminiApiKey: ''
          }
        }
      };
    }

    function loadAutoSnapshots() {
      try {
        const raw = localStorage.getItem(AUTO_BACKUP_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }

    function saveAutoSnapshots(arr) {
      let list = arr.slice(0, 5);
      while (list.length > 0) {
        try {
          localStorage.setItem(AUTO_BACKUP_KEY, JSON.stringify(list));
          return true;
        } catch (e) {
          list = list.slice(0, -1);
        }
      }
      return false;
    }

    function createLocalSnapshot(label = '') {
      const snap = {
        id: uid('bk'),
        createdAt: Date.now(),
        label: label || t('Auto-Sicherung', 'Auto Snapshot'),
        entryCount: (store.entries || []).length,
        listCount: (store.lists || []).length,
        xp: store.totalXp || 0,
        payload: buildFullBackupObject()
      };
      const existing = loadAutoSnapshots();
      existing.unshift(snap);
      saveAutoSnapshots(existing);
      store.settings.lastAutoSnapAt = snap.createdAt;
      persist();
      return snap;
    }

    function formatShortDateTime(ts) {
      if (!ts) return t('Noch nie', 'Never');
      try {
        const d = new Date(ts);
        return d.toLocaleString(store.settings.lang === 'en' ? 'en-GB' : 'de-DE', {
          day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'
        });
      } catch (e) { return ''; }
    }

    function getAutoBackupIntervalMs() {
      const mode = store.settings.autoBackupMode || 'daily';
      if (mode === 'weekly') return 7 * 24 * 60 * 60 * 1000;
      if (mode === 'daily') return 24 * 60 * 60 * 1000;
      return 0;
    }

    function runAutoBackupCheck() {
      const mode = store.settings.autoBackupMode || 'daily';
      const intervalMs = getAutoBackupIntervalMs();
      const now = Date.now();
      const hasUserData = (store.totalXp || 0) > 0 || (store.lists || []).some(l => !DEFAULT_LISTS.includes(l)) || Object.keys(store.srs || {}).length > 0;

      if (mode !== 'off' && intervalMs > 0 && hasUserData) {
        if (!store.settings.lastAutoSnapAt || (now - store.settings.lastAutoSnapAt) >= intervalMs) {
          createLocalSnapshot(t('Auto-Sicherung', 'Auto Snapshot'));
        }
      }

      const banner = $('autoBackupDueBanner');
      if (banner) {
        const snoozed = (store.settings.backupSnoozeUntil || 0) > now;
        const fileDue = mode !== 'off' && intervalMs > 0 && hasUserData && !snoozed &&
          (!store.settings.lastFileBackupAt || (now - store.settings.lastFileBackupAt) >= intervalMs);
        banner.classList.toggle('hidden', !fileDue);
      }
    }

    function downloadFullBackupFile() {
      const obj = buildFullBackupObject();
      const json = JSON.stringify(obj, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const day = new Date().toISOString().slice(0, 10);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GanbaRUN-Backup-${day}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 300);

      store.settings.lastFileBackupAt = Date.now();
      store.settings.backupSnoozeUntil = 0;
      persist();
      runAutoBackupCheck();
      if (runtime.tab === 'settings') renderSettingsTab();
      triggerFeedback(true, t('💾 Backup heruntergeladen ✓', '💾 Backup downloaded ✓'));
    }

    function applyRestoredBackup(rawObj) {
      const src = (rawObj && rawObj.data && typeof rawObj.data === 'object') ? rawObj.data : rawObj;
      if (!src || !Array.isArray(src.entries) || src.entries.length === 0) {
        triggerFeedback(false, t('Ungültige Backup-Datei', 'Invalid backup file'));
        return;
      }

      const keepApiKey = store.settings.geminiApiKey || '';
      const restoredSettings = {
        ...defaultSettings(),
        ...(src.settings || {}),
        errorExplainPolicy: (src.settings && ['smart', 'always', 'never'].includes(src.settings.errorExplainPolicy)) ? src.settings.errorExplainPolicy : 'smart',
        gameErrorExplain: { ...defaultGameErrorExplain(), ...((src.settings && src.settings.gameErrorExplain) || {}) }
      };
      if (!restoredSettings.geminiApiKey && keepApiKey) restoredSettings.geminiApiKey = keepApiKey;

      store.lists = Array.isArray(src.lists) && src.lists.length ? [...new Set(src.lists)] : [...new Set(src.entries.map(e => e.list).filter(Boolean))];
      store.entries = syncBuiltinStandardReadings(src.entries, createDefaultMasterEntries());
      store.activeLists = Array.isArray(src.activeLists) && src.activeLists.length ? src.activeLists.filter(l => store.lists.includes(l)) : [store.lists[0]];
      if (store.activeLists.length === 0 && store.lists.length > 0) store.activeLists = [store.lists[0]];
      store.srs = healSrsIntervals(src.srs && typeof src.srs === 'object' ? src.srs : {});
      store.wordStages = src.wordStages && typeof src.wordStages === 'object' ? src.wordStages : {};
      store.tutorDone = src.tutorDone && typeof src.tutorDone === 'object' ? src.tutorDone : {};
      store.tutorProgress = src.tutorProgress && typeof src.tutorProgress === 'object' ? src.tutorProgress : {};
      store.tutorStepsCompleted = Number(src.tutorStepsCompleted) || 0;
      store.tutorWeakWords = src.tutorWeakWords && typeof src.tutorWeakWords === 'object' ? src.tutorWeakWords : {};
      store.confusions = src.confusions && typeof src.confusions === 'object' ? src.confusions : {};
      store.archivedLists = Array.isArray(src.archivedLists) ? src.archivedLists.filter(l => store.lists.includes(l)) : [];
      store.sealedListsEver = Array.isArray(src.sealedListsEver) ? src.sealedListsEver : [];
      store.brokenSealLists = Array.isArray(src.brokenSealLists) ? src.brokenSealLists : [];
      store.sealStorySeen = (src.sealStorySeen && typeof src.sealStorySeen === 'object') ? src.sealStorySeen : { first: false, broken: false, restored: false };
      store.restPasses = typeof src.restPasses === 'number' ? Math.max(0, Math.min(3, src.restPasses)) : 0;
      store.restPassUsedDates = Array.isArray(src.restPassUsedDates) ? src.restPassUsedDates : [];
      store.restPassMeta = (src.restPassMeta && typeof src.restPassMeta === 'object') ? src.restPassMeta : { lastRecordWeek: '', streakRewardedAt: 0, onsenCleanDays: 0, lastOnsenCleanDate: '' };
      store.achievements = (src.achievements && typeof src.achievements === 'object') ? src.achievements : {};
      store.introDone = Boolean(src.introDone || (src.dojoMeta && src.dojoMeta.introDone) || (Number(src.totalXp) || 0) > 0);
      store.goshuinDates = src.goshuinDates && typeof src.goshuinDates === 'object' ? src.goshuinDates : {};
      store.dojoMeta = src.dojoMeta && typeof src.dojoMeta === 'object' ? src.dojoMeta : {};
      store.kanjiMeta = src.kanjiMeta && typeof src.kanjiMeta === 'object' ? src.kanjiMeta : {};
      store.totalXp = Number(src.totalXp) || 0;
      store.dailyStreak = Number(src.dailyStreak) || 0;
      store.lastPlayDate = src.lastPlayDate || '';
      store.listRecords = src.listRecords && typeof src.listRecords === 'object' ? src.listRecords : {};
      store.srsStats = src.srsStats && typeof src.srsStats === 'object' ? src.srsStats : { bestRating: 0, clearedTotal: 0, clearedRounds: 0, xp: 0 };
      store.lastTutorList = src.lastTutorList || store.activeLists[0] || store.lists[0];
      store.bestKanji = Number(src.bestKanji) || 0;
      store.bestMemory = Number(src.bestMemory) || 0;
      store.bestBingo = Number(src.bestBingo) || 0;
      store.bestBingoBlitz = Number(src.bestBingoBlitz) || 0;
      store.bestSnap = Number(src.bestSnap) || 0;
      store.bestMeteor = Number(src.bestMeteor) || 0;
      store.bestBamboo = Number(src.bestBamboo) || 0;
      store.bestSumo = Number(src.bestSumo) || 0;
      store.bestKoi = Number(src.bestKoi) || 0;
      store.bestShinkansen = Number(src.bestShinkansen) || 0;
      store.bestForge = Number(src.bestForge) || 0;
      store.bestIzakaya = Number(src.bestIzakaya) || 0;
      store.settings = restoredSettings;

      syncSelectedListsWithActive();
      persist();
      applyThemeUi();
      applyFontSizeUi();
      applyLanguageUi();
      syncAudioButtons();
      syncInputModeUi();
      renderSettingsTab();
      renderTutorTab();
      renderDecksTab();
      if (typeof renderDojoCard === 'function') renderDojoCard();
      updateRepeatBadges();
      triggerFeedback(true, t(`💾 Backup wiederhergestellt (${store.entries.length} Wörter) ✓`, `💾 Backup restored (${store.entries.length} words) ✓`));
    }

    function renderAutoBackupList() {
      const box = $('autoBackupList');
      if (!box) return;
      const snaps = loadAutoSnapshots();
      box.innerHTML = '';
      if (snaps.length === 0) {
        box.innerHTML = `<div class="text-[11px] text-slate-500 py-1">${t('Noch keine lokalen Sicherungspunkte vorhanden.', 'No local snapshots saved yet.')}</div>`;
        return;
      }
      snaps.forEach(sn => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 bg-slate-950/90 border border-slate-800 rounded-xl px-2.5 py-2';
        row.innerHTML = `
          <div class="min-w-0">
            <div class="text-[11px] font-bold text-slate-200 truncate">${escapeHtml(formatShortDateTime(sn.createdAt))} • ${escapeHtml(sn.label || 'Auto')}</div>
            <div class="text-[10px] text-slate-400 tabular-nums">${sn.listCount || 0} ${t('Listen', 'lists')} • ${sn.entryCount || 0} ${t('Wörter', 'words')} • ⚡ ${sn.xp || 0} XP</div>
          </div>
          <button type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-500/20 text-[10px] font-black text-emerald-300 shrink-0 cursor-pointer">${t('Laden', 'Restore')}</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          showConfirmModal(
            t('💾 Sicherungspunkt laden?', '💾 Restore snapshot?'),
            t(
              `Sicherung vom ${formatShortDateTime(sn.createdAt)} (${sn.entryCount} Wörter, ${sn.xp} XP) wiederherstellen? Dein aktueller Stand wird ersetzt.`,
              `Restore snapshot from ${formatShortDateTime(sn.createdAt)} (${sn.entryCount} words, ${sn.xp} XP)? Current state will be replaced.`
            ),
            t('Wiederherstellen', 'Restore'),
            () => applyRestoredBackup(sn.payload)
          );
        });
        box.appendChild(row);
      });
    }

    /**
     * ============================================================================
     * 20. SETTINGS TAB
     * ============================================================================
     */
    function renderSettingsTab() {
      const s = store.settings;
      sfx.refreshVoices();

      document.querySelectorAll('.sinpmode-pill').forEach(p => {
        const on = p.dataset.sinpmode === s.inputMode;
        p.className = `sinpmode-pill py-2.5 px-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-indigo-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      const shinSide = s.shinBtnSide === 'right' ? 'right' : 'left';
      document.querySelectorAll('.shinside-pill').forEach(p => {
        const on = p.dataset.shinside === shinSide;
        p.className = `shinside-pill py-2 px-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-rose-500 text-white' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      const errPol = getErrorExplainPolicy();
      document.querySelectorAll('.epolicy-pill').forEach(p => {
        const on = p.dataset.epolicy === errPol;
        const activeCls = p.dataset.epolicy === 'smart'
          ? 'bg-emerald-400 text-slate-950'
          : (p.dataset.epolicy === 'always' ? 'bg-cyan-500 text-slate-950' : 'bg-rose-500 text-white');
        p.className = `epolicy-pill py-2 px-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${on ? activeCls : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.cmode-pill').forEach(p => {
        const on = p.dataset.cmode === s.correctionMode;
        p.className = `cmode-pill py-2.5 px-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      $('correctionSecondsWrap').classList.toggle('opacity-45', s.correctionMode !== 'timed');
      document.querySelectorAll('.csec-pill').forEach(p => {
        const on = parseInt(p.dataset.csec, 10) === s.correctionSeconds;
        p.className = `csec-pill py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      document.querySelectorAll('.lang-pill').forEach(p => {
        const on = p.dataset.lang === s.lang;
        p.className = `lang-pill py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${on ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-400 border-2 border-slate-800'}`;
      });
      const curTheme = s.theme === 'dark' ? 'dark' : 'light';
      document.querySelectorAll('.theme-pill').forEach(p => {
        const on = p.dataset.theme === curTheme;
        p.className = `theme-pill py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${on ? 'btn-3d btn-3d-matcha' : 'bg-slate-950 text-slate-400 border-2 border-slate-800'}`;
      });
      if ($('themeModeHint')) {
        $('themeModeHint').textContent = curTheme === 'dark' ? t('Dunkel (Nacht)', 'Dark (Night)') : t('Hell (Washi)', 'Light (Washi)');
      }
      const fSize = s.fontSize || 'normal';
      document.querySelectorAll('.fontsize-pill').forEach(p => {
        const on = p.dataset.fontsize === fSize;
        const sizeCls = p.dataset.fontsize === 'xlarge' ? 'text-base' : (p.dataset.fontsize === 'large' ? 'text-sm' : 'text-xs');
        p.className = `fontsize-pill py-2 rounded-xl ${sizeCls} font-extrabold cursor-pointer ${on ? 'bg-cyan-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      if ($('fontSizeHint')) {
        $('fontSizeHint').textContent = fSize === 'xlarge' ? t('Extra Groß', 'Extra Large') : (fSize === 'large' ? t('Groß', 'Large') : 'Normal');
      }
      $('toggleSfxBtn').className = `py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-between cursor-pointer ${
        s.soundEffects ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'
      }`;
      $('sfxStateLabel').textContent = s.soundEffects ? t('An', 'On') : t('Aus', 'Off');
      $('toggleTtsBtn').className = `py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-between cursor-pointer ${
        s.speechEnabled ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'
      }`;
      $('ttsStateLabel').textContent = s.speechEnabled ? t('An', 'On') : t('Aus', 'Off');
      document.querySelectorAll('.ttsrate-pill').forEach(p => {
        const on = Math.abs(parseFloat(p.dataset.ttsrate) - s.speechRate) < 0.05;
        p.className = `ttsrate-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      const curEngine = s.ttsEngine === 'hd' ? 'hd' : 'system';
      document.querySelectorAll('.ttsengine-pill').forEach(p => {
        const on = p.dataset.ttsengine === curEngine;
        p.className = `ttsengine-pill py-2.5 px-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-emerald-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      if ($('settingsGeminiKey')) $('settingsGeminiKey').value = s.geminiApiKey || '';
      const abMode = s.autoBackupMode || 'daily';
      document.querySelectorAll('.autobackup-pill').forEach(p => {
        const on = p.dataset.autobackup === abMode;
        p.className = `autobackup-pill py-2 rounded-xl text-xs font-extrabold cursor-pointer ${on ? 'bg-emerald-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'}`;
      });
      if ($('setSumDisplay')) {
        const fTag = fSize === 'xlarge' ? ' • A++' : (fSize === 'large' ? ' • A+' : '');
        const tIcon = curTheme === 'dark' ? '🌙' : '☀️';
        $('setSumDisplay').textContent = `${tIcon} • ${(s.lang || 'de').toUpperCase()}${fTag}`;
      }
      if ($('setSumAudio')) {
        const sfxIcon = s.soundEffects ? '🔔' : '🔕';
        const ttsIcon = s.speechEnabled ? '🔊' : '🔇';
        $('setSumAudio').textContent = `${sfxIcon} ${ttsIcon}`;
      }
      if ($('setSumInput')) {
        const kbdTxt = s.inputMode === 'jp' ? '📱 JP' : '⌨️ App';
        const polTxt = errPol === 'never' ? '🔴' : (errPol === 'always' ? '📖' : '🧠');
        $('setSumInput').textContent = `${kbdTxt} • ${polTxt}`;
      }
      if ($('setSumBackup')) {
        const modeTxt = abMode === 'off' ? t('Aus', 'Off') : (abMode === 'weekly' ? t('Wöchentlich', 'Weekly') : t('Täglich', 'Daily'));
        $('setSumBackup').textContent = `Auto: ${modeTxt}`;
      }
      if ($('backupLastSavedLabel')) {
        $('backupLastSavedLabel').textContent = `${t('Letztes Datei-Backup', 'Last file backup')}: ${formatShortDateTime(s.lastFileBackupAt)}`;
      }
      renderAutoBackupList();
      syncAiKeyStatusUi();
      syncAudioButtons();
    }

    /**
     * ============================================================================
     * 21. EVENT-VERKNÜPFUNGEN
     * ============================================================================
     */
    $('brandHomeBtn').addEventListener('click', () => {
      runtime.tutorBriefCallback = null;
      runtime.tutorIntroAfter = null;
      runtime.tutorContext = null;
      switchTab('tutor');
      if ($('tabTutor')) $('tabTutor').scrollTop = 0;
    });
    document.querySelectorAll('.nav-tab').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    $('decksIconBtn').addEventListener('click', () => {
      if (runtime.tab === 'decks') switchTab(runtime.prevTab || 'tutor');
      else switchTab('decks');
    });
    $('decksCloseBtn').addEventListener('click', () => switchTab(runtime.prevTab || 'tutor'));
    $('settingsBtn').addEventListener('click', () => {
      if (runtime.tab === 'settings') switchTab(runtime.prevTab || 'tutor');
      else switchTab('settings');
    });
    $('settingsCloseBtn').addEventListener('click', () => switchTab(runtime.prevTab || 'tutor'));
    $('repeatBackBtn').addEventListener('click', () => switchTab(runtime.prevTab || 'play'));

    $('tutorJumpListsBtn').addEventListener('click', () => switchTab('decks'));
    $('tutorSelectAllActiveBtn').addEventListener('click', () => {
      runtime.tutorSelectionCleared = false;
      runtime.tutorSelectedLists = [...getActiveListNames()];
      renderTutorTab();
    });
    if ($('tutorSelectNoneActiveBtn')) {
      $('tutorSelectNoneActiveBtn').addEventListener('click', () => {
        runtime.tutorSelectionCleared = true;
        runtime.tutorSelectedLists = [];
        renderTutorTab();
      });
    }
    if ($('tutorRankingToggleBtn')) {
      $('tutorRankingToggleBtn').addEventListener('click', () => {
        renderTutorRankings();
        const modal = $('rankingModal');
        if (modal) modal.classList.remove('hidden');
      });
    }
    if ($('closeRankingModalBtn')) {
      $('closeRankingModalBtn').addEventListener('click', () => {
        if ($('rankingModal')) $('rankingModal').classList.add('hidden');
      });
    }
    if ($('rankingModal')) {
      $('rankingModal').addEventListener('click', e => {
        if (e.target === $('rankingModal')) $('rankingModal').classList.add('hidden');
      });
    }
    $('decksSearchInput').addEventListener('input', renderDecksTab);

    // Settings
    if ($('settingsOpenKanaBtn')) $('settingsOpenKanaBtn').addEventListener('click', () => $('kanaModal').classList.remove('hidden'));
    if ($('snapKanaHelpBtn')) $('snapKanaHelpBtn').addEventListener('click', () => $('kanaModal').classList.remove('hidden'));
    document.querySelectorAll('.sinpmode-pill').forEach(p => p.addEventListener('click', () => { store.settings.inputMode = p.dataset.sinpmode; persist(); syncInputModeUi(); renderSettingsTab(); }));
    document.querySelectorAll('.epolicy-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.errorExplainPolicy = p.dataset.epolicy;
      persist();
      renderSettingsTab();
    }));
    document.querySelectorAll('.cmode-pill').forEach(p => p.addEventListener('click', () => { store.settings.correctionMode = p.dataset.cmode; persist(); renderSettingsTab(); }));
    document.querySelectorAll('.csec-pill').forEach(p => p.addEventListener('click', () => { store.settings.correctionSeconds = parseInt(p.dataset.csec, 10); store.settings.correctionMode = 'timed'; persist(); renderSettingsTab(); }));
    document.querySelectorAll('.lang-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.lang = p.dataset.lang;
      persist();
      applyLanguageUi();
      renderSettingsTab();
    }));
    document.querySelectorAll('.fontsize-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.fontSize = p.dataset.fontsize;
      persist();
      applyFontSizeUi();
      renderSettingsTab();
    }));
    document.querySelectorAll('.theme-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.theme = p.dataset.theme === 'dark' ? 'dark' : 'light';
      persist();
      applyThemeUi();
      renderSettingsTab();
    }));
    if ($('themeToggleBtn')) {
      $('themeToggleBtn').addEventListener('click', () => {
        store.settings.theme = store.settings.theme === 'dark' ? 'light' : 'dark';
        persist();
        applyThemeUi();
        if (runtime.tab === 'settings') renderSettingsTab();
      });
    }
    $('copyImportPromptBtn').addEventListener('click', () => {
      const text = $('settingsImportPromptText').value;
      const done = () => triggerFeedback(true, t('Import-Prompt kopiert ✓', 'Import prompt copied ✓'));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => {
          $('settingsImportPromptText').select();
          try { document.execCommand('copy'); } catch (e) {}
          done();
        });
      } else {
        $('settingsImportPromptText').select();
        try { document.execCommand('copy'); } catch (e) {}
        done();
      }
    });
    $('toggleSfxBtn').addEventListener('click', () => {
      store.settings.soundEffects = !store.settings.soundEffects;
      if (!store.settings.soundEffects) {
        sfx.stopAmbience(false);
        sfx.pauseIosPlaybackSession();
      } else {
        sfx.unlock();
        sfx.syncAmbienceForView(runtime.activeViewId);
      }
      persist();
      renderSettingsTab();
      if (store.settings.soundEffects) sfx.hit(2);
    });
    $('toggleTtsBtn').addEventListener('click', () => { store.settings.speechEnabled = !store.settings.speechEnabled; persist(); renderSettingsTab(); if (store.settings.speechEnabled) sfx.speak('こんにちは'); });
    document.querySelectorAll('.ttsrate-pill').forEach(p => p.addEventListener('click', () => { store.settings.speechRate = parseFloat(p.dataset.ttsrate); persist(); renderSettingsTab(); }));
    $('testSfxBtn').addEventListener('click', () => { sfx.unlock(); sfx.bingo(); });
    $('testTtsBtn').addEventListener('click', () => { sfx.unlock(); sfx.speak('こんにちは、がんばりましょう', true); });

    // Gemini API Key Settings
    $('toggleGeminiKeyVisBtn').addEventListener('click', () => {
      const inp = $('settingsGeminiKey');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });
    $('clearGeminiKeyBtn').addEventListener('click', () => {
      store.settings.geminiApiKey = '';
      $('settingsGeminiKey').value = '';
      $('settingsGeminiFeedback').classList.add('hidden');
      persist();
      syncAiKeyStatusUi();
      triggerFeedback(true, t('API Key entfernt', 'API key removed'));
    });
    $('saveGeminiKeyBtn').addEventListener('click', () => {
      const val = ($('settingsGeminiKey').value || '').trim();
      store.settings.geminiApiKey = val;
      persist();
      syncAiKeyStatusUi();
      const fb = $('settingsGeminiFeedback');
      fb.classList.remove('hidden');
      fb.className = 'text-[11px] font-bold text-emerald-300';
      fb.textContent = val
        ? t('✓ Key lokal gespeichert – du kannst jetzt unter 📚 Listen direkt Notizen umwandeln!', '✓ Key saved locally — you can now convert notes under 📚 Lists!')
        : t('Key geleert.', 'Key cleared.');
      triggerFeedback(true, val ? t('Key gespeichert ✓', 'Key saved ✓') : t('Key geleert', 'Key cleared'));
    });
    $('testGeminiKeyBtn').addEventListener('click', async () => {
      const val = ($('settingsGeminiKey').value || '').trim();
      if (val) { store.settings.geminiApiKey = val; persist(); syncAiKeyStatusUi(); }
      const fb = $('settingsGeminiFeedback');
      fb.classList.remove('hidden');
      fb.className = 'text-[11px] font-bold text-indigo-300';
      fb.textContent = t('⏳ Verbindung zu Gemini wird geprüft…', '⏳ Testing Gemini connection…');
      try {
        const { text: reply, usedModel } = await callGeminiInteractions('Reply with only: OK', false, statusMsg => {
          fb.className = 'text-[11px] font-bold text-amber-300';
          fb.textContent = statusMsg;
        });
        fb.className = 'text-[11px] font-bold text-emerald-300';
        fb.textContent = t(`✓ Verbindung erfolgreich (${usedModel}): ${reply.slice(0, 24)}`, `✓ Connection OK (${usedModel}): ${reply.slice(0, 24)}`);
      } catch (err) {
        if (err && err.isUserCancelled) {
          fb.className = 'text-[11px] font-bold text-slate-300';
          fb.textContent = t('⏸️ Test abgebrochen – probiere es später einfach nochmal.', '⏸️ Test cancelled — try again later.');
        } else {
          fb.className = 'text-[11px] font-bold text-rose-300';
          fb.textContent = `❌ ${err && err.message ? err.message : t('Verbindung fehlgeschlagen', 'Connection failed')}`;
        }
      }
    });

    // KI-Import Events in 📚 Listen
    $('aiKeyStatusPill').addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      switchTab('settings');
      if ($('secSettingsAi')) $('secSettingsAi').open = true;
      setTimeout(() => { if ($('settingsGeminiKey')) $('settingsGeminiKey').focus(); }, 180);
    });
    $('aiModeNewBtn').addEventListener('click', () => { runtime.aiTargetMode = 'new'; syncAiTargetModeUi(); $('aiNewListInput').focus(); });
    $('aiModeExistingBtn').addEventListener('click', () => { runtime.aiTargetMode = 'existing'; syncAiTargetModeUi(); });
    $('aiNewListInput').addEventListener('input', syncAiTargetModeUi);
    $('aiTargetListSelect').addEventListener('change', syncAiTargetModeUi);

    // Backup & Auto-Backup Events
    $('downloadFullBackupBtn').addEventListener('click', downloadFullBackupFile);
    $('autoBackupDueSaveBtn').addEventListener('click', downloadFullBackupFile);
    $('autoBackupDueDismissBtn').addEventListener('click', () => {
      store.settings.backupSnoozeUntil = Date.now() + 24 * 60 * 60 * 1000;
      persist();
      $('autoBackupDueBanner').classList.add('hidden');
    });
    $('uploadFullBackupBtn').addEventListener('click', () => $('backupFileInput').click());
    $('backupFileInput').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          const src = (parsed && parsed.data) ? parsed.data : parsed;
          const cnt = Array.isArray(src && src.entries) ? src.entries.length : 0;
          const xp = Number(src && src.totalXp) || 0;
          if (!cnt) throw new Error('empty');
          showConfirmModal(
            t('📤 Backup wiederherstellen?', '📤 Restore backup?'),
            t(
              `Datei „${file.name}“ enthält ${cnt} Wörter und ${xp} XP. Dein aktueller Stand auf diesem Gerät wird ersetzt (dein Gemini API Key bleibt erhalten).`,
              `File “${file.name}” contains ${cnt} words and ${xp} XP. Your current state on this device will be replaced (your Gemini API key stays intact).`
            ),
            t('Wiederherstellen', 'Restore'),
            () => applyRestoredBackup(parsed)
          );
        } catch (err) {
          triggerFeedback(false, t('Backup-Datei konnte nicht gelesen werden', 'Could not read backup file'));
        }
      };
      reader.readAsText(file);
    });
    document.querySelectorAll('.autobackup-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.autoBackupMode = p.dataset.autobackup;
      persist();
      runAutoBackupCheck();
      renderSettingsTab();
    }));
    $('createSnapshotNowBtn').addEventListener('click', () => {
      createLocalSnapshot(t('Manueller Snapshot', 'Manual Snapshot'));
      renderSettingsTab();
      triggerFeedback(true, t('📸 Sicherungspunkt gespeichert ✓', '📸 Snapshot saved ✓'));
    });
    $('runAiNotesImportBtn').addEventListener('click', runAiNotesImport);
    $('aiDiscardPreviewBtn').addEventListener('click', () => {
      runtime.aiPreviewItems = [];
      renderAiPreviewList();
      $('aiImportFeedback').textContent = '';
    });
    $('aiConfirmImportBtn').addEventListener('click', () => {
      const chosen = (runtime.aiPreviewItems || []).filter(it => it.selected);
      if (!chosen.length) return;
      const targetList = getResolvedAiTargetList();
      if (!targetList) {
        triggerFeedback(false, t('Bitte zuerst einen Namen für die neue Liste eingeben!', 'Please enter a name for the new list first!'));
        if ($('aiNewListInput')) $('aiNewListInput').focus();
        return;
      }
      if (!store.lists.includes(targetList)) store.lists.unshift(targetList);
      if (!store.activeLists.includes(targetList)) store.activeLists.push(targetList);
      syncSelectedListsWithActive(targetList);
      persist();

      // Direkter Import ohne Dubletten-Popup: vorhandene Wörter ziehen sauber in die Ziel-Liste um (Fortschritt bleibt!)
      let added = 0;
      let moved = 0;
      chosen.forEach(it => {
        const existing = (it.existingId && store.entries.find(e => e.id === it.existingId)) || findDuplicateEntry(it);
        if (existing) {
          existing.list = targetList;
          if (it.bridge && it.bridge.trim()) existing.bridge = it.bridge.trim();
          if (!existing.readings && it.readings) existing.readings = it.readings;
          if (!existing.scene && it.scene) existing.scene = it.scene;
          moved++;
        } else {
          const { selected, aiBridge, existingBridge, existingId, existingList, existingLearned, usingExistingBridge, ...clean } = it;
          store.entries.unshift({ ...clean, list: targetList, id: uid('u') });
          added++;
        }
      });
      syncSelectedListsWithActive(targetList);
      persist();
      renderDecksTab();
      runtime.aiPreviewItems = [];
      renderAiPreviewList();
      $('aiNotesArea').value = '';
      if (runtime.aiTargetMode === 'new') $('aiNewListInput').value = '';
      syncAiTargetModeUi();
      const parts = [];
      if (added) parts.push(`+${added} ${t('neu', 'new')}`);
      if (moved) parts.push(`📦 ${moved} ${t('umgezogen', 'moved')}`);
      const msg = `${parts.join(' • ')} → „${targetList}“`;
      $('aiImportFeedback').className = 'text-[11px] font-bold text-emerald-300 min-w-0 leading-snug';
      $('aiImportFeedback').textContent = `✓ ${msg}`;
      triggerFeedback(true, msg);
      renderTutorTab();
    });

    async function upgradeAllUserLists() {
      const btn = $('upgradeListsBtn');
      const statusEl = $('upgradeListsStatus');
      if (!btn || btn.disabled) return;
      btn.disabled = true;
      btn.classList.add('opacity-60');
      if (statusEl) {
        statusEl.classList.remove('hidden');
        statusEl.className = 'text-[11px] font-bold text-cyan-300 leading-snug';
        statusEl.textContent = t('🔄 Gleiche Listen lokal ab…', '🔄 Syncing lists locally…');
      }

      try {
        // 1) Lokaler Abgleich mit neuester Standard-Datenbank + Dubletten-Bereinigung (ohne Fortschritt zu verlieren!)
        const defaults = createDefaultMasterEntries();
        const defByKey = new Map();
        defaults.forEach(d => {
          const key = `${normalizeKana(d.kana)}::${String(d.kanji || d.kana).trim()}`;
          defByKey.set(key, d);
          defByKey.set(normalizeKana(d.kana), d);
        });

        let localUpdated = 0;
        let deduped = 0;

        // Exakte Dubletten zusammenführen (höheren Fortschritt behalten)
        const seen = new Map();
        const kept = [];
        store.entries.forEach(e => {
          const key = `${normalizeKana(e.kana)}::${String(e.kanji || e.kana).trim()}`;
          if (!seen.has(key)) {
            seen.set(key, e);
            kept.push(e);
          } else {
            const prev = seen.get(key);
            const prevScore = ((store.srs && store.srs[prev.id] && store.srs[prev.id].streak) || 0) + ((ensureWordStageRec(prev).stage || 0) * 3);
            const curScore = ((store.srs && store.srs[e.id] && store.srs[e.id].streak) || 0) + ((ensureWordStageRec(e).stage || 0) * 3);
            const winner = curScore > prevScore ? e : prev;
            const loser = winner === e ? prev : e;
            if (!winner.readings && loser.readings) winner.readings = loser.readings;
            if (!winner.bridge && loser.bridge) winner.bridge = loser.bridge;
            if (!winner.kanjiHint && loser.kanjiHint) winner.kanjiHint = loser.kanjiHint;
            if (!winner.exampleJp && loser.exampleJp) { winner.exampleJp = loser.exampleJp; winner.exampleDe = loser.exampleDe || ''; }
            if (winner === e) {
              const idx = kept.indexOf(prev);
              if (idx >= 0) kept[idx] = e;
              seen.set(key, e);
            }
            deduped++;
          }
        });
        store.entries = kept;

        // Fehlende Felder aus neuester Standard-Datenbank ergänzen (eigene Eselsbrücken/Notizen bleiben unberührt!)
        store.entries.forEach(e => {
          let changed = false;
          const exact = defByKey.get(`${normalizeKana(e.kana)}::${String(e.kanji || e.kana).trim()}`) || defByKey.get(normalizeKana(e.kana));
          if (!e.romaji && e.kana) { e.romaji = kanaToApproxRomaji(e.kana); changed = true; }
          if (exact) {
            if (hasDistinctKanji(e) && (!e.readings || !String(e.readings).trim()) && exact.readings) { e.readings = exact.readings; changed = true; }
            if ((!e.scene || e.scene === '🇯🇵') && exact.scene) { e.scene = exact.scene; changed = true; }
            const genericBridge = !e.bridge || e.bridge.trim() === `${e.kana} = ${e.de}`;
            if (genericBridge && exact.bridge) { e.bridge = exact.bridge; changed = true; }
          }
          if (changed) localUpdated++;
        });
        persist();

        // 2) Optionaler KI-Feinschliff (wenn Gemini API Key aktiv ist!)
        const apiKey = (store.settings.geminiApiKey || '').trim();
        let aiUpdated = 0;
        let aiPartsAdded = 0;
        if (apiKey) {
          if (!store.kanjiMeta) store.kanjiMeta = {};
          const needAi = store.entries.filter(e => {
            if (!e || !e.kana) return false;
            const hasK = hasDistinctKanji(e);
            const missingReadings = hasK && (!e.readings || !String(e.readings).trim());
            const missingParts = hasK && extractKanjiChars(e.kanji).some(ch => !KANJI_COMPONENTS[ch] && !store.kanjiMeta[ch]);
            const missingBridge = !e.bridge || !String(e.bridge).trim() || e.bridge.trim() === `${e.kana} = ${e.de}`;
            const isCustom = !DEFAULT_LISTS.includes(e.list);
            const missingExample = isCustom && (!e.exampleJp || !String(e.exampleJp).trim());
            return missingReadings || missingParts || missingBridge || missingExample;
          }).slice(0, 48); // max. 48 pro Durchlauf (4 Batches à 12), jederzeit erneut startbar!

          if (needAi.length > 0) {
            const batchSize = 12;
            for (let i = 0; i < needAi.length; i += batchSize) {
              const batch = needAi.slice(i, i + batchSize);
              if (statusEl) {
                statusEl.textContent = t(
                  `✨ KI ergänzt ${Math.min(i + batch.length, needAi.length)} / ${needAi.length} Wörter…`,
                  `✨ AI enriching ${Math.min(i + batch.length, needAi.length)} / ${needAi.length} words…`
                );
              }
              const listStr = batch.map((e, idx) => `${idx}: kana="${e.kana}", kanji="${e.kanji || ''}", de="${e.de}", en="${e.en || ''}"`).join('\n');
              const prompt = `Enrich these Japanese vocabulary entries with missing metadata for a learning app. Return ONLY valid JSON: { "items": [ { "index": 0, "readings": "...", "kanjiHint": "...", "bridge": "...", "exampleJp": "...", "exampleDe": "...", "kanjiParts": [ { "char": "取", "meaning": "nehmen", "breakdown": "耳 Ohr + 又 Hand" } ] } ] }.
Rules:
- "readings": main Kun/On readings if kanji is present, else "".
- "kanjiHint": concise visual German Kanji memory tip if kanji is present, else "".
- "bridge": punchy German phonetic mnemonic (max 12 words, no Romaji prefix).
- "exampleJp": natural short N5/N4 Japanese sentence containing the exact word (kanji if present, else kana).
- "exampleDe": natural German translation of exampleJp.
- "kanjiParts": radical breakdown for each Kanji character in the word.

Entries:
${listStr}`;
              const { text } = await callGeminiInteractions(prompt, false);
              const cleanJson = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
              const parsed = JSON.parse(cleanJson);
              const resItems = Array.isArray(parsed.items) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
              resItems.forEach(ri => {
                const target = batch[Number(ri.index)];
                if (!target) return;
                let touched = false;
                if (hasDistinctKanji(target) && (!target.readings || !String(target.readings).trim()) && ri.readings) {
                  target.readings = String(ri.readings).trim(); touched = true;
                }
                if (hasDistinctKanji(target) && (!target.kanjiHint || !String(target.kanjiHint).trim()) && ri.kanjiHint) {
                  target.kanjiHint = String(ri.kanjiHint).trim(); touched = true;
                }
                const genericBridge = !target.bridge || target.bridge.trim() === `${target.kana} = ${target.de}`;
                if (genericBridge && ri.bridge) {
                  target.bridge = cleanMnemonicOutput(String(ri.bridge), target.kana) || target.bridge; touched = true;
                }
                if ((!target.exampleJp || !String(target.exampleJp).trim()) && ri.exampleJp && ri.exampleDe) {
                  target.exampleJp = String(ri.exampleJp).trim();
                  target.exampleDe = String(ri.exampleDe).trim();
                  touched = true;
                }
                if (Array.isArray(ri.kanjiParts)) {
                  ri.kanjiParts.forEach(kp => {
                    const ch = String(kp && kp.char || '').trim();
                    const mean = String(kp && kp.meaning || '').trim();
                    const brk = String(kp && kp.breakdown || '').trim();
                    if (ch && /^[\u4e00-\u9faf]$/.test(ch) && mean && brk && !KANJI_COMPONENTS[ch] && !store.kanjiMeta[ch]) {
                      store.kanjiMeta[ch] = [mean, brk];
                      aiPartsAdded++;
                    }
                  });
                }
                if (touched) aiUpdated++;
              });
              persist();
            }
          }
        }

        renderDecksTab();
        renderTutorTab();
        const parts = [];
        if (localUpdated) parts.push(t(`${localUpdated} lokal ergänzt`, `${localUpdated} local updated`));
        if (deduped) parts.push(t(`${deduped} Dubletten bereinigt`, `${deduped} duplicates merged`));
        if (aiUpdated || aiPartsAdded) parts.push(t(`✨ ${aiUpdated} per KI + ${aiPartsAdded} Kanji-Bausteine`, `✨ ${aiUpdated} via AI + ${aiPartsAdded} Kanji parts`));
        const summary = parts.length
          ? `✓ ${parts.join(' • ')}`
          : (apiKey
              ? t('✓ Alle Listen sind bereits auf dem neuesten Stand!', '✓ All lists are already up to date!')
              : t('✓ Lokaler Abgleich fertig (mit Gemini Key ergänzt auch die KI Beispielsätze & Bausteine).', '✓ Local sync done (with Gemini Key, AI also adds sentences & parts).'));
        if (statusEl) {
          statusEl.className = 'text-[11px] font-bold text-emerald-300 leading-snug';
          statusEl.textContent = summary;
        }
        triggerFeedback(true, t('Listen abgeglichen ✓', 'Lists synced ✓'));
      } catch (err) {
        if (statusEl) {
          statusEl.className = 'text-[11px] font-bold text-rose-300 leading-snug';
          statusEl.textContent = err && err.message ? err.message : t('Abgleich abgebrochen', 'Sync interrupted');
        }
      } finally {
        btn.disabled = false;
        btn.classList.remove('opacity-60');
      }
    }
    if ($('upgradeListsBtn')) $('upgradeListsBtn').addEventListener('click', upgradeAllUserLists);

    $('restoreDefaultsBtn').addEventListener('click', () => {
      showConfirmModal(
        'JLPT-N5-Standardsets wiederherstellen?',
        'Fehlende JLPT-N5-Sets aus Japanese.app werden wieder hinzugefügt. Deine eigenen Listen, Notizen und Lernfortschritte bleiben erhalten.',
        'Wiederherstellen',
        () => {
          const customLists = store.lists.filter(l => !DEFAULT_LISTS.includes(l));
          store.lists = [...customLists, ...DEFAULT_LISTS];
          const defAll = createDefaultMasterEntries();
          defAll.forEach(de => {
            const ex = store.entries.find(e => e.id === de.id);
            if (!ex) store.entries.push(de);
            else if (de.readings && (!ex.readings || !String(ex.readings).trim())) ex.readings = de.readings;
          });
          if (store.activeLists.length === 0) store.activeLists = [DEFAULT_LISTS[0]];
          syncSelectedListsWithActive();
          persist();
          triggerFeedback(true, 'JLPT-N5-Sets wiederhergestellt');
        }
      );
    });

    // Korrektur & Modals (Klick außerhalb schließt!)
    $('corrContinueBtn').addEventListener('click', () => closeCorrection(false));
    $('correctionOverlay').addEventListener('click', e => { if (e.target === $('correctionOverlay')) closeCorrection(false); });
    $('memCorrContinueBtn').addEventListener('click', () => closeCorrection(false));
    $('memoryGrid').addEventListener('click', e => {
      if (runtime.activeGame === 'memory' && runtime.correctionOpen) { e.stopPropagation(); e.preventDefault(); closeCorrection(false); }
    }, true);
    if ($('dupKeepOldMoveBtn')) $('dupKeepOldMoveBtn').addEventListener('click', () => resolveCurrentDuplicate('keep_old_move'));
    if ($('dupKeepAllMoveBtn')) $('dupKeepAllMoveBtn').addEventListener('click', keepOldAndMoveAllRemainingDuplicates);
    if ($('dupReplaceBtn')) $('dupReplaceBtn').addEventListener('click', () => resolveCurrentDuplicate('replace'));
    if ($('dupAddNewBtn')) $('dupAddNewBtn').addEventListener('click', () => resolveCurrentDuplicate('add_new'));
    if ($('dupSkipBtn')) $('dupSkipBtn').addEventListener('click', () => resolveCurrentDuplicate('skip'));
    if ($('dupSkipAllBtn')) $('dupSkipAllBtn').addEventListener('click', skipAllRemainingDuplicates);
    $('confirmCancelBtn').addEventListener('click', closeConfirmModal);
    $('confirmModal').addEventListener('click', e => { if (e.target === $('confirmModal')) closeConfirmModal(); });
    $('confirmOkBtn').addEventListener('click', () => { const cb = runtime.confirmCallback; closeConfirmModal(); if (typeof cb === 'function') cb(); });

    // Tutor Intro (Stufe 1 Hören & Stufe 5 Kanji-Bausteine)
    $('tIntroQuitBtn').addEventListener('click', () => switchTab('tutor'));
    $('tIntroPlayBtn').addEventListener('click', () => {
      sfx.unlock();
      const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
      if (e) sfx.speak(e.kana, true, 'ja-JP');
    });
    $('tIntroSlowBtn').addEventListener('click', () => {
      sfx.unlock();
      const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
      if (e) sfx.speak(e.kana, true, 'ja-JP', 0.65);
    });
    $('tIntroPrevBtn').addEventListener('click', () => {
      if (runtime.tutorIntroStage === 1 && runtime.introSubStep === 'write') {
        renderTutorIntroCard();
        return;
      }
      if (runtime.tutorIntroIdx > 0) { runtime.tutorIntroIdx--; renderTutorIntroCard(); }
    });
    $('tIntroNextBtn').addEventListener('click', () => {
      sfx.unlock(true);
      if (runtime.tutorIntroStage === 1 && runtime.introSubStep !== 'write') {
        openIntroWriteStep();
        return;
      }
      if (runtime.tutorIntroStage === 1 && runtime.introSubStep === 'write' && !runtime.introStepReady) {
        return;
      }
      runtime.tutorIntroIdx++;
      renderTutorIntroCard();
    });
    if ($('tIntroWriteAudioBtn')) {
      $('tIntroWriteAudioBtn').addEventListener('click', () => {
        sfx.unlock(true);
        const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
        if (e) sfx.speak(e.kana, true, 'ja-JP');
      });
    }
    if ($('tIntroPeekBtn')) {
      $('tIntroPeekBtn').addEventListener('click', () => {
        const box = $('tIntroPeekBox');
        if (!box) return;
        const hiddenNow = box.classList.toggle('hidden');
        $('tIntroPeekBtn').textContent = hiddenNow ? t('👀 Spicken', '👀 Peek') : t('🙈 Verstecken', '🙈 Hide');
      });
    }

    // Interaktive Bento-Teishoku Controls (Direkt bearbeiten, KI-Eselsbrücke, 1x tippen, Kann ich schon)
    if ($('tIntroEditToggleBtn')) {
      $('tIntroEditToggleBtn').addEventListener('click', () => {
        const d = $('tIntroEditDrawer');
        if (d) d.classList.toggle('hidden');
      });
    }
    if ($('tIntroEditCancelBtn')) {
      $('tIntroEditCancelBtn').addEventListener('click', () => {
        if ($('tIntroEditDrawer')) $('tIntroEditDrawer').classList.add('hidden');
      });
    }
    if ($('tIntroEditSaveBtn')) {
      $('tIntroEditSaveBtn').addEventListener('click', () => {
        const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
        if (!e) return;
        if ($('tIntroEditBridge')) e.bridge = $('tIntroEditBridge').value.trim();
        if ($('tIntroEditKanjiHint')) e.kanjiHint = $('tIntroEditKanjiHint').value.trim();
        if ($('tIntroEditNotes')) e.notes = $('tIntroEditNotes').value.trim();
        if ($('tIntroEditPitch')) e.pitch = $('tIntroEditPitch').value.trim();
        if ($('tIntroEditExampleJp')) e.exampleJp = $('tIntroEditExampleJp').value.trim();
        if ($('tIntroEditExampleDe')) e.exampleDe = $('tIntroEditExampleDe').value.trim();
        persist();
        if (typeof checkAchievements === 'function') checkAchievements();
        renderTutorIntroCard();
        triggerFeedback(true, t('💾 Änderungen gespeichert ✓', '💾 Saved ✓'));
      });
    }
    if ($('tIntroAiBridgeBtn')) {
      $('tIntroAiBridgeBtn').addEventListener('click', async () => {
        const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
        if (!e) return;
        if (!store.settings.geminiApiKey) {
          triggerFeedback(false, t('Bitte erst Gemini API-Key in Menü → KI-Import hinterlegen', 'Set Gemini API key in Settings first'));
          return;
        }
        const btn = $('tIntroAiBridgeBtn');
        btn.disabled = true;
        btn.textContent = '⏳…';
        try {
          const fresh = await generateSingleMnemonicWithAi(e.kana, e.de, e.en, e.kanji, e.bridge || '');
          if (fresh && $('tIntroEditBridge')) {
            $('tIntroEditBridge').value = fresh;
            e.bridge = fresh;
            persist();
            $('tIntroBridge').textContent = fresh;
            triggerFeedback(true, t('✨ Neue Eselsbrücke erstellt!', '✨ Fresh mnemonic created!'));
          }
        } catch (err) {
          triggerFeedback(false, t('KI gerade nicht erreichbar', 'AI unavailable'));
        } finally {
          btn.disabled = false;
          btn.textContent = t('✨ Neue KI-Eselsbrücke', '✨ New AI Mnemonic');
        }
      });
    }
    if ($('tIntroSkipKnownBtn')) {
      $('tIntroSkipKnownBtn').addEventListener('click', () => {
        const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
        if (e) {
          const rec = ensureWordStageRec(e);
          rec.stage = Math.max(rec.stage || 0, 3);
          rec.seenStage1 = true;
          persist();
        }
        runtime.tutorIntroIdx++;
        renderTutorIntroCard();
      });
    }
    if ($('tIntroPracticeInput')) {
      $('tIntroPracticeInput').addEventListener('compositionstart', () => { runtime.isComposing = true; });
      $('tIntroPracticeInput').addEventListener('compositionend', () => { runtime.isComposing = false; checkIntroPracticeInput(false); });
      $('tIntroPracticeInput').addEventListener('input', () => checkIntroPracticeInput(false));
      $('tIntroPracticeInput').addEventListener('keydown', ev => {
        if (ev.key === 'Enter' && !runtime.isComposing) {
          ev.preventDefault();
          checkIntroPracticeInput(true);
          if (runtime.introStepReady) {
            runtime.tutorIntroIdx++;
            renderTutorIntroCard();
          }
        }
      });
    }

    // Kanji-Schmiede & Izakaya Controls
    if ($('forgeResetBtn')) {
      $('forgeResetBtn').addEventListener('click', () => {
        if (!runtime.forgeTarget || runtime.forgeLock) return;
        sfx.unlock(true);
        runtime.forgePlaced = new Array(runtime.forgeTarget.items.length).fill(null);
        runtime.forgeActiveSlot = 0;
        runtime.forgeTarget.hintStage = 0;
        runtime.forgeOptions.forEach(o => { o.used = false; });
        if ($('forgeHintBtn')) $('forgeHintBtn').textContent = t('💡 Tipp', '💡 Hint');
        if ($('forgeTipLine')) $('forgeTipLine').textContent = '';
        renderForgeBoard();
      });
    }
    if ($('forgeHintBtn')) $('forgeHintBtn').addEventListener('click', useForgeHint);
    if ($('forgeSolveBtn')) $('forgeSolveBtn').addEventListener('click', useForgeSolution);
    if ($('forgeAnvilZone')) {
      $('forgeAnvilZone').addEventListener('click', () => {
        if (typeof runtime.forgeAdvanceFn === 'function') runtime.forgeAdvanceFn();
      });
    }
    if ($('forgeAudioBtn')) {
      $('forgeAudioBtn').addEventListener('click', () => {
        sfx.unlock(true);
        if (runtime.forgeTarget && runtime.forgeTarget.entry) sfx.speak(runtime.forgeTarget.entry.kana, true, 'ja-JP');
      });
    }
    if ($('izaAudioBtn')) {
      $('izaAudioBtn').addEventListener('click', () => {
        sfx.unlock(true);
        if (runtime.izaSentence) {
          const txt = runtime.izaLock
            ? runtime.izaSentence.jpFull
            : runtime.izaSentence.jpGap.replace('【 ＿＿ 】', '、なに、');
          sfx.speak(txt, true, 'ja-JP');
        }
      });
    }
    if ($('izaHintBtn')) {
      $('izaHintBtn').addEventListener('click', () => {
        sfx.unlock(true);
        runtime.izaShowTrans = !runtime.izaShowTrans;
        if (!runtime.izaIsOnsen) {
          store.settings.izakayaShowTrans = runtime.izaShowTrans;
          persist();
        }
        if ($('izaSentenceDe')) $('izaSentenceDe').classList.toggle('hidden', !runtime.izaShowTrans);
        $('izaHintBtn').textContent = runtime.izaShowTrans ? t('🙈 Ausblenden', '🙈 Hide') : t('💡 Übersetzung', '💡 Translation');
        if (runtime.izaShowTrans && !runtime.izaLock && runtime.izaSentence) {
          const cueLang = (store.settings && store.settings.lang === 'en') ? 'en-US' : 'de-DE';
          const cueText = String(runtime.izaSentence.transBefore || '').replace(/\[|\]/g, '').trim();
          if (cueText) sfx.speak(cueText, false, cueLang);
        }
      });
    }
    if ($('izaSolveBtn')) $('izaSolveBtn').addEventListener('click', useIzakayaSolution);
    document.querySelectorAll('.izatrans-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.izakayaShowTrans = p.dataset.izatrans === 'on';
      persist();
      openGameSetup('izakaya');
    }));
    if ($('izaBoardCard')) {
      $('izaBoardCard').addEventListener('click', () => {
        if (typeof runtime.izaAdvanceFn === 'function') runtime.izaAdvanceFn();
      });
    }

    // Sprach-Engine Umschalter (⚡ iPhone-Stimme vs. 🌐 Google HD-Audio) — spielt direkt Hörprobe ab!
    document.querySelectorAll('.ttsengine-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.ttsEngine = p.dataset.ttsengine === 'hd' ? 'hd' : 'system';
      persist();
      sfx.refreshVoices();
      renderSettingsTab();
      sfx.unlock();
      sfx.stop();
      sfx.speak('こんにちは', true, 'ja-JP');
    }));
    if ($('sealStoryCloseBtn')) {
      $('sealStoryCloseBtn').addEventListener('click', () => {
        if ($('sealStoryModal')) $('sealStoryModal').classList.add('hidden');
        try { if (sealStoryAudioEl) { sealStoryAudioEl.pause(); sealStoryAudioEl.currentTime = 0; } } catch (e) {}
      });
    }
    if ($('sealStoryModal')) {
      $('sealStoryModal').addEventListener('click', e => {
        if (e.target === $('sealStoryModal')) {
          $('sealStoryModal').classList.add('hidden');
          try { if (sealStoryAudioEl) { sealStoryAudioEl.pause(); sealStoryAudioEl.currentTime = 0; } } catch (err) {}
        }
      });
    }

    // Kurze 1-Karten-Spieleinführung
    $('tBriefCancelBtn').addEventListener('click', () => { runtime.tutorBriefCallback = null; switchTab('tutor'); });
    $('tBriefStartBtn').addEventListener('click', () => {
      sfx.unlock();
      const cb = runtime.tutorBriefCallback;
      runtime.tutorBriefCallback = null;
      if (typeof cb === 'function') cb();
    });

    // Memory Done
    $('memDoneTutorNextBtn').addEventListener('click', advanceCurrentTutorSession);
    $('memDoneReplayBtn').addEventListener('click', () => {
      if (runtime.tutorContext) startTutorSession(runtime.tutorContext.lists, { blockIdx: runtime.tutorContext.blockIdx, stepIdx: runtime.tutorContext.stepIdx });
      else launchMemory();
    });
    $('memDoneHomeBtn').addEventListener('click', () => switchTab(runtime.tutorContext ? 'tutor' : 'play'));

    // Spiel-Setup
    document.querySelectorAll('.setup-trigger').forEach(btn => btn.addEventListener('click', () => openGameSetup(btn.dataset.openSetup)));
    $('setupBackBtn').addEventListener('click', () => switchTab('play'));
    $('setupJumpListsBtn').addEventListener('click', () => switchTab('decks'));
    $('setupSelectAllActiveBtn').addEventListener('click', () => {
      runtime.gameSelectedLists = [...getActiveListNames()];
      openGameSetup(runtime.setupGame);
    });
    $('launchConfiguredGameBtn').addEventListener('click', launchConfiguredGame);

    document.querySelectorAll('.diff-pill').forEach(p => p.addEventListener('click', () => { store.settings.difficulty = p.dataset.diff; persist(); openGameSetup(runtime.setupGame); }));
    document.querySelectorAll('.gerr-pill').forEach(p => p.addEventListener('click', () => {
      const pol = p.dataset.gerr;
      if (pol === 'smart' || pol === 'always' || pol === 'never') {
        store.settings.errorExplainPolicy = pol;
        persist();
        openGameSetup(runtime.setupGame);
      }
    }));
    document.querySelectorAll('.jpdisp-pill').forEach(p => p.addEventListener('click', () => { store.settings.jpDisplay = p.dataset.jpdisp; persist(); openGameSetup(runtime.setupGame); }));
    document.querySelectorAll('.pdisp-pill').forEach(p => p.addEventListener('click', () => { store.settings.promptDisplay = p.dataset.pdisp; persist(); openGameSetup(runtime.setupGame); }));
    document.querySelectorAll('.inpmode-pill').forEach(p => p.addEventListener('click', () => { store.settings.inputMode = p.dataset.inpmode; persist(); syncInputModeUi(); openGameSetup(runtime.setupGame); }));
    document.querySelectorAll('.source-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.source = p.dataset.source; openGameSetup(runtime.setupGame); }));
    document.querySelectorAll('.kspeed-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.kanjiSpeed = parseInt(p.dataset.kspeed, 10); openGameSetup('kanji'); }));
    document.querySelectorAll('.kdir-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.sushiDirection = p.dataset.kdir === 'rtl' ? 'rtl' : 'ltr';
      persist();
      openGameSetup('kanji');
    }));
    if ($('kcOrderModeBtn')) {
      $('kcOrderModeBtn').addEventListener('click', () => {
        sfx.unlock();
        const order = ['both', 'read', 'audio'];
        const cur = getSushiOrderMode();
        const next = order[(order.indexOf(cur) + 1) % order.length];
        store.settings.sushiOrderMode = next;
        persist();
        updateSushiOrderModeUi();
        if (runtime.activeGame === 'kanji') renderKanjiOrderCard(next !== 'read');
      });
    }
    if ($('kcFlipDirBtn')) {
      $('kcFlipDirBtn').addEventListener('click', () => {
        store.settings.sushiDirection = getSushiDirection() === 'rtl' ? 'ltr' : 'rtl';
        persist();
        syncKanjiOrientationAndBelt();
      });
    }
    // Globale iOS-Safari AudioContext-Rettung bei jedem Tap
    document.addEventListener('click', () => sfx.resumeIfNeeded(), { passive: true });

    window.addEventListener('resize', () => {
      syncVisualViewport(true);
      if (runtime.activeGame === 'kanji') syncKanjiOrientationAndBelt();
    });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        syncVisualViewport(true);
        if (runtime.activeGame === 'kanji') syncKanjiOrientationAndBelt();
      }, 220);
    });
    document.querySelectorAll('.mpairs-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.memoryPairs = parseInt(p.dataset.mpairs, 10); openGameSetup('memory'); }));
    document.querySelectorAll('.brule-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.bingoRule = p.dataset.brule; openGameSetup('bingo'); }));
    document.querySelectorAll('.bmode-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.bingoMode = p.dataset.bmode; openGameSetup('bingo'); }));
    document.querySelectorAll('.bsize-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.bingoSize = parseInt(p.dataset.bsize, 10); openGameSetup('bingo'); }));
    document.querySelectorAll('.smode-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.snapMode = p.dataset.smode; openGameSetup('snap'); }));
    document.querySelectorAll('.stimer-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.snapTimerEnabled = (p.dataset.stimer === 'on'); openGameSetup('snap'); }));
    document.querySelectorAll('.mspeed-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.meteorSpeed = parseFloat(p.dataset.mspeed); openGameSetup('meteor'); }));
    document.querySelectorAll('.mprog-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.meteorProgression = p.dataset.mprogression; openGameSetup('meteor'); }));
    document.querySelectorAll('.mlen-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.meteorLength = p.dataset.mlen; openGameSetup('meteor'); }));
    document.querySelectorAll('.shintimer-pill').forEach(p => p.addEventListener('click', () => { runtime.cfg.shinTimerEnabled = p.dataset.shintimer === 'on'; openGameSetup('shinkansen'); }));
    document.querySelectorAll('.shinside-pill').forEach(p => p.addEventListener('click', () => {
      store.settings.shinBtnSide = p.dataset.shinside === 'right' ? 'right' : 'left';
      persist();
      applyShinkansenBottomLayout();
      if (runtime.tab === 'settings') renderSettingsTab();
      if (runtime.setupGame === 'shinkansen' && !$('setupScreen').classList.contains('hidden')) openGameSetup('shinkansen');
    }));
    $('bamHintBtn').addEventListener('click', useBambooHint);
    $('bamUndoBtn').addEventListener('click', () => {
      if (runtime.activeGame !== 'bamboo' || runtime.bamLock || runtime.bamPicked.length === 0) return;
      const last = runtime.bamPicked.pop();
      if (last) last.used = false;
      renderBambooBoard();
    });
    if ($('shinPlatformExitBtn')) $('shinPlatformExitBtn').addEventListener('click', () => handleShinkansenAnswer(true));
    if ($('shinFalseBtn')) $('shinFalseBtn').addEventListener('click', () => handleShinkansenAnswer(false));

    // Einheitlicher Repeat-Stapel (immer ALLE fälligen Einträge aus allen Listen, unabhängig von der Listenauswahl)
    function launchRepeatGame(gameType) {
      if (getDueEntries().length === 0) {
        triggerFeedback(false, 'Aktuell keine fälligen Einträge im Repeat-Stapel');
        return;
      }
      runtime.tutorContext = null;
      runtime.cfg.source = 'due_only';
      if (gameType === 'kanji') launchKanjiCatch();
      else if (gameType === 'memory') launchMemory();
      else if (gameType === 'bingo') launchBingo();
      else if (gameType === 'snap') launchSnap();
      else if (gameType === 'meteor') launchMeteor();
    }
    $('hubRepeatBtn').addEventListener('click', () => switchTab('repeat'));
    $('tutorRepeatQuickBtn').addEventListener('click', () => switchTab('repeat'));
    if ($('onsenAutoStartBtn')) $('onsenAutoStartBtn').addEventListener('click', () => startOnsenAutoSession());

    // Header Controls
    $('hudQuitBtn').addEventListener('click', () => endSession(false, true));
    $('muteToggleBtn').addEventListener('click', () => {
      sfx.unlock();
      const anyOn = store.settings.soundEffects || store.settings.speechEnabled;
      store.settings.soundEffects = !anyOn;
      store.settings.speechEnabled = !anyOn;
      if (anyOn) {
        sfx.stopAmbience(false);
        sfx.pauseIosPlaybackSession();
        try { sfx.audioEl.pause(); } catch (e) {}
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      } else {
        sfx.unlock();
        sfx.syncAmbienceForView(runtime.activeViewId);
      }
      persist();
      syncAudioButtons();
      if (runtime.tab === 'settings') renderSettingsTab();
      if (!anyOn) sfx.hit(2);
    });
    // Dojo/Goshuin-Events werden eigenständig in dojo.js registriert
    $('closeKanaModalBtn').addEventListener('click', () => $('kanaModal').classList.add('hidden'));
    $('kanaModal').addEventListener('click', e => { if (e.target === $('kanaModal')) $('kanaModal').classList.add('hidden'); });

    // Lernen
    $('learnCompleteTutorStepBtn').addEventListener('click', () => {
      if (runtime.tutorContext) {
        store.tutorDone[`${runtime.tutorContext.key}::learn`] = true;
        if (runtime.tutorContext.lists.length > 0) store.lastTutorList = runtime.tutorContext.lists[0];
        persist();
        triggerFeedback(true, 'Weiter im Tutor ✓');
        advanceCurrentTutorSession();
        return;
      }
      switchTab('tutor');
    });
    $('learnListFilter').addEventListener('change', e => { runtime.learnFilter = e.target.value; runtime.learnIndex = 0; renderLearnTab(); });
    $('learnCardViewBtn').addEventListener('click', () => setLearnViewMode('card'));
    $('learnGridViewBtn').addEventListener('click', () => setLearnViewMode('list'));
    $('lcPrevBtn').addEventListener('click', () => {
      sfx.unlock();
      runtime.learnIndex--;
      renderLearnTab();
      const e = getLearnFilteredEntries()[runtime.learnIndex];
      if (e) sfx.speak(e.kana, false, 'ja-JP');
    });
    $('lcNextBtn').addEventListener('click', () => {
      sfx.unlock();
      runtime.learnIndex++;
      renderLearnTab();
      const e = getLearnFilteredEntries()[runtime.learnIndex];
      if (e) sfx.speak(e.kana, false, 'ja-JP');
    });
    $('lcAudioBtn').addEventListener('click', () => { sfx.unlock(); const e = getLearnFilteredEntries()[runtime.learnIndex]; if (e) sfx.speak(e.kana, true, 'ja-JP'); });
    $('lcDueNowBtn').addEventListener('click', () => { const e = getLearnFilteredEntries()[runtime.learnIndex]; if (e) { recordSrsReview(e.id, false, 8000); renderLearnTab(); } });
    $('lcEditNoteBtn').addEventListener('click', () => {
      const e = getLearnFilteredEntries()[runtime.learnIndex];
      if (!e) return;
      $('lcNoteInput').value = e.bridge || '';
      $('lcBridge').classList.add('hidden');
      $('lcNoteEditor').classList.remove('hidden');
      $('lcNoteInput').focus();
    });
    $('lcNoteCancelBtn').addEventListener('click', () => { $('lcNoteEditor').classList.add('hidden'); $('lcBridge').classList.remove('hidden'); });
    $('lcNoteSaveBtn').addEventListener('click', () => {
      const e = getLearnFilteredEntries()[runtime.learnIndex];
      if (!e) return;
      e.bridge = $('lcNoteInput').value.trim() || `${e.kana} = ${e.de}`;
      persist();
      renderLearnTab();
      triggerFeedback(true, 'Notiz gespeichert');
    });

    // Einheitliche Listen & Import
    $('selectFirst3ListsBtn').addEventListener('click', () => {
      store.activeLists = store.lists.slice(0, 3);
      runtime.tutorSelectedLists = [...store.activeLists];
      runtime.gameSelectedLists = [...store.activeLists];
      persist();
      renderDecksTab();
    });
    $('selectAllListsBtn').addEventListener('click', () => {
      store.activeLists = [...store.lists];
      runtime.tutorSelectedLists = [...store.activeLists];
      runtime.gameSelectedLists = [...store.activeLists];
      persist();
      renderDecksTab();
    });
    $('clearAllListsBtn').addEventListener('click', () => {
      store.activeLists = [];
      runtime.tutorSelectedLists = [];
      runtime.gameSelectedLists = [];
      persist();
      renderDecksTab();
    });
    $('createListBtn').addEventListener('click', () => {
      const name = $('newListNameInput').value.trim();
      if (!name || getAllListNames().includes(name)) return;
      store.lists.unshift(name);
      store.activeLists.push(name);
      syncSelectedListsWithActive(name);
      $('newListNameInput').value = '';
      persist();
      renderDecksTab();
      $('addTargetListSelect').value = name;
      $('bulkTargetListSelect').value = name;
      triggerFeedback(true, `Liste „${name}“ erstellt`);
    });
    $('addTargetListSelect').addEventListener('change', e => {
      $('bulkTargetListSelect').value = e.target.value;
      if ($('aiTargetListSelect')) $('aiTargetListSelect').value = e.target.value;
    });
    $('bulkTargetListSelect').addEventListener('change', e => {
      $('addTargetListSelect').value = e.target.value;
      if ($('aiTargetListSelect')) $('aiTargetListSelect').value = e.target.value;
    });
    $('aiTargetListSelect').addEventListener('change', e => {
      $('addTargetListSelect').value = e.target.value;
      $('bulkTargetListSelect').value = e.target.value;
    });

    $('uniKanji').addEventListener('input', syncAddReadingRequired);
    $('uniReadings').addEventListener('input', syncAddReadingRequired);
    $('unifiedAddForm').addEventListener('submit', e => {
      e.preventDefault();
      const kana = $('uniKana').value.trim();
      const kanjiRaw = $('uniKanji').value.trim();
      const kanji = kanjiRaw || kana;
      const readings = $('uniReadings').value.trim();
      const de = $('uniDe').value.trim();
      const en = $('uniEn').value.trim() || de;
      const bridge = $('uniBridge').value.trim();
      const scene = $('uniEmoji').value.trim() || '🇯🇵';
      const list = $('addTargetListSelect').value || store.lists[0];
      if (!kana || !de) return;
      if (kanjiRaw && kanjiRaw !== kana && !readings) {
        syncAddReadingRequired();
        $('uniReadings').focus();
        triggerFeedback(false, t('Bei Kanji ist die Lesung Pflicht!', 'Kanji reading is mandatory!'));
        return;
      }

      processIncomingEntries([{
        kana, kanji, de, en, scene,
        bridge: bridge || `${kana} = ${de}`,
        readings: kanjiRaw ? readings : '',
        romaji: kanaToApproxRomaji(kana),
        list
      }], stats => {
        e.target.reset();
        syncAddReadingRequired();
        $('addTargetListSelect').value = list;
        if (stats.added > 0) triggerFeedback(true, t('Eintrag gespeichert', 'Entry saved'));
        else if (stats.updated > 0) triggerFeedback(true, t('Eintrag aktualisiert', 'Entry updated'));
      });
    });

    $('loadSampleCsvBtn').addEventListener('click', () => {
      $('bulkImportArea').value =
        "あめ;飴;Bonbon;candy;Süßes Bonbon im Regen (ame)!;🍬;あめ\n" +
        "さくら;桜;Kirschblüte;cherry blossom;Sack voll rosa Kirschblüten (sakura)!;🌸;さくら / オウ\n" +
        "ねこ;;Katze;cat;Neckisch schnurrt die Katze (neko)!;🐱;";
    });

    $('runBulkImportBtn').addEventListener('click', () => {
      const raw = $('bulkImportArea').value.trim();
      if (!raw) return;
      const targetList = $('bulkTargetListSelect').value || $('addTargetListSelect').value || store.lists[0];
      const parsed = [];

      if (raw.startsWith('[') || raw.startsWith('{')) {
        try {
          const obj = JSON.parse(raw);
          const arr = Array.isArray(obj) ? obj : (Array.isArray(obj.entries) ? obj.entries : [...(obj.words || []), ...(obj.kanji || [])]);
          arr.forEach(item => {
            const kana = (item.kana || item.r || '').trim();
            const kanjiRaw = (item.kanji || item.k || '').trim();
            const de = (item.de || item.m || item.en || '').trim();
            const en = (item.en || de).trim();
            const readings = (item.readings || item.reading || (kanjiRaw && kanjiRaw !== kana ? kana : '')).trim();
            if (kana && de) {
              parsed.push({
                kana, kanji: kanjiRaw || kana, de, en,
                scene: item.scene || '🇯🇵',
                bridge: item.bridge || item.ex || `${kana} = ${de}`,
                readings,
                romaji: item.romaji || kanaToApproxRomaji(kana),
                list: item.list || targetList
              });
            }
          });
        } catch (err) {
          $('importFeedback').textContent = t('Ungültiges JSON', 'Invalid JSON');
          return;
        }
      } else {
        raw.split(/\r?\n/).forEach(line => {
          const tLine = line.trim();
          if (!tLine) return;
          const sep = tLine.includes(';') ? ';' : (tLine.includes('\t') ? '\t' : ',');
          const parts = tLine.split(sep).map(s => s.trim());
          if (parts.length >= 3 && parts[0]) {
            const [kana, kanjiRaw, de, en, bridge, scene, readingsRaw] = parts;
            const hasKanji = Boolean(kanjiRaw && kanjiRaw !== kana);
            parsed.push({
              kana, kanji: kanjiRaw || kana, de, en: en || de,
              scene: scene || '🇯🇵',
              bridge: bridge || `${kana} = ${de}`,
              readings: hasKanji ? (readingsRaw || kana) : (readingsRaw || ''),
              romaji: kanaToApproxRomaji(kana),
              list: targetList
            });
          }
        });
      }

      if (parsed.length === 0) { $('importFeedback').textContent = t('Keine gültigen Zeilen erkannt', 'No valid rows detected'); return; }

      processIncomingEntries(parsed, stats => {
        $('bulkImportArea').value = '';
        const msg = `+${stats.added} neu${stats.updated ? ` • ${stats.updated} geändert` : ''}${stats.skipped ? ` • ${stats.skipped} übersprungen` : ''}`;
        $('importFeedback').textContent = msg;
        triggerFeedback(true, msg);
        setTimeout(() => { $('importFeedback').textContent = ''; }, 3500);
      });
    });

    $('exportJsonBtn').addEventListener('click', () => {
      $('bulkImportArea').value = JSON.stringify({ lists: store.lists, entries: store.entries }, null, 2);
      $('bulkImportArea').select();
      try { document.execCommand('copy'); } catch (e) {}
      $('importFeedback').textContent = 'Backup-JSON kopiert';
      setTimeout(() => { $('importFeedback').textContent = ''; }, 2500);
    });

    // Spiel-Inputs (eingebaute App-Tastatur + optionale Handy-Tastatur)
    function toggleQuickInputMode(inputEl) {
      store.settings.inputMode = store.settings.inputMode === 'jp' ? 'romaji' : 'jp';
      persist();
      syncInputModeUi();
      if (inputEl) {
        if (store.settings.inputMode === 'jp') inputEl.focus();
        else inputEl.blur();
      }
    }
    $('snapModeToggleBtn').addEventListener('click', () => toggleQuickInputMode($('snapInput')));
    $('meteorModeToggleBtn').addEventListener('click', () => toggleQuickInputMode($('meteorInput')));
    $('bingoSpeakBtn').addEventListener('click', () => {
      sfx.unlock();
      if (!runtime.bingoTarget) return;
      if (activeBingoMode() === 'audio') sfx.speak(runtime.bingoTarget.kana, true, 'ja-JP');
      else sfx.speakPrompt(runtime.bingoTarget, true);
    });

    $('snapInput').addEventListener('compositionstart', () => { runtime.isComposing = true; });
    $('snapInput').addEventListener('compositionend', () => { runtime.isComposing = false; checkSnapAnswerNow(false); });
    $('snapInput').addEventListener('input', () => checkSnapAnswerNow(false));
    $('snapInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !runtime.isComposing) { e.preventDefault(); checkSnapAnswerNow(true); } });
    $('snapClearBtn').addEventListener('click', () => {
      const keep = store.settings.inputMode === 'jp' ? '' : getSnapLockedPrefix();
      $('snapInput').value = keep;
      if (store.settings.inputMode !== 'jp') $('snapBuffer').textContent = '—';
      updateSnapKanaSlots(keep, false);
      if (store.settings.inputMode === 'jp') $('snapInput').focus();
    });
    $('snapCheckBtn').addEventListener('click', () => checkSnapAnswerNow(true));
    $('snapHintBtn').addEventListener('click', useSnapHint);
    $('snapSkipBtn').addEventListener('click', () => {
      if (!runtime.snapLock && !runtime.correctionOpen) {
        const typedNow = $('snapInput').value.trim();
        failSnapRound(
          typedNow ? `${t('Eingabe', 'Input')}: „${typedNow}“` : t('Keine Eingabe (Lösung angesehen)', 'No input (solution viewed)'),
          true, 1, 15, typedNow
        );
      }
    });
    $('snapAudioBtn').addEventListener('click', () => {
      sfx.unlock();
      if (!runtime.snapTarget) return;
      if (activeSnapMode() === 'reverse') sfx.speak(runtime.snapTarget.kana, true, 'ja-JP');
      else sfx.speakPrompt(runtime.snapTarget, true);
    });
    $('snapEmoji').addEventListener('click', () => {
      sfx.unlock();
      if (runtime.snapTarget && activeSnapMode() === 'reverse') sfx.speak(runtime.snapTarget.kana, true, 'ja-JP');
    });

    $('meteorInput').addEventListener('compositionstart', () => { runtime.isComposing = true; });
    $('meteorInput').addEventListener('compositionend', () => { runtime.isComposing = false; checkMeteorAnswerNow(false, true); });
    $('meteorInput').addEventListener('input', () => { checkMeteorAnswerNow(false); });
    $('meteorInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !runtime.isComposing) { e.preventDefault(); checkMeteorAnswerNow(true); } });
    $('meteorHintBtn').addEventListener('click', useMeteorHint);
    $('meteorClearBtn').addEventListener('click', () => {
      $('meteorInput').value = '';
      $('meteorBuffer').textContent = '—';
      checkMeteorAnswerNow(false);
      if (store.settings.inputMode === 'jp') $('meteorInput').focus();
    });
    $('meteorArena').addEventListener('pointerdown', () => {
      if (runtime.activeGame === 'meteor' && !runtime.correctionOpen && store.settings.inputMode === 'jp') $('meteorInput').focus();
    });

    // Hardware-Tastatur-Unterstützung (Mac / iPad / Bluetooth) im App-Tastatur-Modus
    document.addEventListener('keydown', e => {
      if (store.settings.inputMode === 'jp' || runtime.correctionOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!$('kanaModal').classList.contains('hidden') || !$('duplicateModal').classList.contains('hidden') || !$('confirmModal').classList.contains('hidden') || !$('entryEditModal').classList.contains('hidden')) return;

      const ae = document.activeElement;
      if (ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || (ae.tagName === 'INPUT' && ae.id !== 'snapInput' && ae.id !== 'meteorInput'))) return;

      const inSnapTyping = runtime.activeGame === 'snap' && !$('gameSnap').classList.contains('hidden') && !$('snapInputDock').classList.contains('hidden');
      const inMeteor = runtime.activeGame === 'meteor' && !$('gameMeteor').classList.contains('hidden') && runtime.meteorOn;
      if (!inSnapTyping && !inMeteor) return;

      const targetGame = inSnapTyping ? 'snap' : 'meteor';
      if (/^[a-zA-Z-]$/.test(e.key)) {
        e.preventDefault();
        handleVirtualRomajiKey(targetGame, e.key.toLowerCase());
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleVirtualRomajiKey(targetGame, '⌫');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (targetGame === 'snap') checkSnapAnswerNow(true);
        else checkMeteorAnswerNow(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (targetGame === 'snap') {
          const keep = getSnapLockedPrefix();
          $('snapInput').value = keep;
          $('snapBuffer').textContent = '—';
          updateSnapKanaSlots(keep, false);
        } else {
          $('meteorInput').value = '';
          $('meteorBuffer').textContent = '—';
          checkMeteorAnswerNow(false);
        }
      }
    });

    // Listen-Detailansicht & Wort-Editor Events
    $('deckDetailBackBtn').addEventListener('click', closeDeckDetail);
    $('deckDetailSearchInput').addEventListener('input', renderDeckDetail);
    $('deckDetailAddWordBtn').addEventListener('click', () => openEntryEditor(null, runtime.inspectedList));
    $('deckDetailToggleActiveBtn').addEventListener('click', () => {
      const listName = runtime.inspectedList;
      if (!listName) return;
      let addedList = null;
      if (store.activeLists.includes(listName)) {
        store.activeLists = store.activeLists.filter(x => x !== listName);
      } else {
        store.activeLists.push(listName);
        addedList = listName;
      }
      syncSelectedListsWithActive(addedList);
      persist();
      renderDeckDetail();
    });
    $('entryEditCloseBtn').addEventListener('click', closeEntryEditor);
    $('editEntryCancelBtn').addEventListener('click', closeEntryEditor);
    $('entryEditModal').addEventListener('click', e => { if (e.target === $('entryEditModal')) closeEntryEditor(); });
    $('entryEditBody').addEventListener('focusin', e => {
      setTimeout(() => {
        syncVisualViewport();
        if (e.target && typeof e.target.scrollIntoView === 'function') {
          e.target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }, 180);
    });

    $('editEntryKanji').addEventListener('input', syncEditReadingRequired);
    $('editEntryReading').addEventListener('input', syncEditReadingRequired);
    $('editEntryGenBridgeBtn').addEventListener('click', async () => {
      const apiKey = (store.settings.geminiApiKey || '').trim();
      if (!apiKey) {
        triggerFeedback(false, t('Bitte zuerst Gemini API Key in ⚙️ Einstellungen eingeben', 'Please set Gemini API key in ⚙️ Settings first'));
        return;
      }
      const kana = ($('editEntryKana').value || '').trim();
      const de = ($('editEntryDe').value || '').trim();
      const en = ($('editEntryEn').value || '').trim();
      const kanji = ($('editEntryKanji').value || '').trim();
      if (!kana || !de) {
        triggerFeedback(false, t('Bitte erst Kana & Deutsch ausfüllen', 'Please fill Kana & German first'));
        return;
      }
      const btn = $('editEntryGenBridgeBtn');
      btn.disabled = true;
      btn.textContent = '⏳ …';
      try {
        const fresh = await generateSingleMnemonicWithAi(kana, de, en, kanji, $('editEntryBridge').value.trim());
        if (fresh) {
          $('editEntryBridge').value = fresh;
          triggerFeedback(true, t('🎲 Neue Eselsbrücke erstellt ✓', '🎲 New mnemonic created ✓'));
        }
      } catch (err) {
        if (!(err && err.isUserCancelled)) {
          triggerFeedback(false, err && err.message ? err.message : t('KI-Fehler', 'AI error'));
        }
      } finally {
        btn.disabled = false;
        btn.textContent = t('🎲 KI-Eselsbrücke', '🎲 AI Mnemonic');
      }
    });
    $('entryEditForm').addEventListener('submit', e => {
      e.preventDefault();
      const kana = $('editEntryKana').value.trim();
      const kanjiRaw = $('editEntryKanji').value.trim();
      const de = $('editEntryDe').value.trim();
      const en = $('editEntryEn').value.trim();
      const scene = $('editEntryEmoji').value.trim() || '🇯🇵';
      const readings = $('editEntryReading').value.trim();
      const bridge = $('editEntryBridge').value.trim();
      const list = $('editEntryList').value || runtime.inspectedList || store.lists[0];
      if (!kana || !de) return;
      if (kanjiRaw && kanjiRaw !== kana && !readings) {
        syncEditReadingRequired();
        $('editEntryReading').focus();
        triggerFeedback(false, t('Bei Kanji ist die Lesung Pflicht!', 'Kanji reading is mandatory!'));
        return;
      }

      if (runtime.editingEntryId) {
        const entry = store.entries.find(x => x.id === runtime.editingEntryId);
        if (entry) {
          entry.kana = kana;
          entry.kanji = kanjiRaw || '';
          entry.de = de;
          entry.en = en || de;
          entry.scene = scene;
          entry.readings = kanjiRaw ? readings : '';
          delete entry.reading;
          entry.bridge = bridge;
          if ($('editEntryKanjiHint')) entry.kanjiHint = $('editEntryKanjiHint').value.trim();
          if ($('editEntryNotes')) entry.notes = $('editEntryNotes').value.trim();
          if ($('editEntryPitch')) entry.pitch = $('editEntryPitch').value.trim();
          if ($('editEntryExampleJp')) entry.exampleJp = $('editEntryExampleJp').value.trim();
          if ($('editEntryExampleDe')) entry.exampleDe = $('editEntryExampleDe').value.trim();
          entry.list = list;
          entry.romaji = kanaToApproxRomaji(kana);
          persist();
          if (typeof checkAchievements === 'function') checkAchievements();
          closeEntryEditor();
          renderDecksTab();
          triggerFeedback(true, t('Eintrag gespeichert ✓', 'Entry saved ✓'));
        }
      } else {
        const incoming = {
          kana,
          kanji: kanjiRaw || '',
          de,
          en: en || de,
          scene,
          readings: kanjiRaw ? readings : '',
          bridge,
          kanjiHint: $('editEntryKanjiHint') ? $('editEntryKanjiHint').value.trim() : '',
          notes: $('editEntryNotes') ? $('editEntryNotes').value.trim() : '',
          pitch: $('editEntryPitch') ? $('editEntryPitch').value.trim() : '',
          exampleJp: $('editEntryExampleJp') ? $('editEntryExampleJp').value.trim() : '',
          exampleDe: $('editEntryExampleDe') ? $('editEntryExampleDe').value.trim() : '',
          list,
          romaji: kanaToApproxRomaji(kana)
        };
        closeEntryEditor();
        processIncomingEntries([incoming], stats => {
          renderDecksTab();
          if (stats.added > 0) triggerFeedback(true, t('Wort hinzugefügt ✓', 'Word added ✓'));
          else if (stats.updated > 0) triggerFeedback(true, t('Wort aktualisiert ✓', 'Word updated ✓'));
        });
      }
    });

    $('editEntryDeleteBtn').addEventListener('click', () => {
      const targetId = runtime.editingEntryId;
      const entry = targetId ? store.entries.find(x => x.id === targetId) : null;
      if (!entry) return;
      showConfirmModal(
        t('🗑️ Eintrag löschen?', '🗑️ Delete entry?'),
        t(
          `Möchtest du „${entry.kanji || entry.kana} (${entry.de})“ wirklich aus der Liste „${entry.list}“ entfernen?`,
          `Delete “${entry.kanji || entry.kana} (${entry.en || entry.de})” from “${entry.list}”?`
        ),
        t('Löschen', 'Delete'),
        () => {
          store.entries = store.entries.filter(x => x.id !== targetId);
          delete store.srs[targetId];
          delete store.wordStages[targetId];
          persist();
          closeEntryEditor();
          renderDecksTab();
          triggerFeedback(true, t('Eintrag gelöscht', 'Entry deleted'));
        }
      );
    });

    // Game Over Buttons
    $('overTutorNextBtn').addEventListener('click', advanceCurrentTutorSession);
    $('overRepeatDueBtn').addEventListener('click', () => {
      startOnsenAutoSession();
    });
    $('overReplayBtn').addEventListener('click', () => {
      if (runtime.tutorContext && runtime.tutorContext.isOnsenAuto) launchOnsenAutoStep(runtime.tutorContext.stepIdx || 0);
      else if (runtime.tutorContext) startTutorSession(runtime.tutorContext.lists, { blockIdx: runtime.tutorContext.blockIdx, stepIdx: runtime.tutorContext.stepIdx });
      else launchConfiguredGame();
    });
    $('overHomeBtn').addEventListener('click', () => switchTab(runtime.tutorContext ? 'tutor' : 'play'));

    // iOS Wisch-Schutz
    function armBackGuard() { try { if (!history.state || !history.state.n5guard) history.pushState({ n5guard: true }, ''); } catch (e) {} }
    let toastTimer = null;
    function showBackToast(text) {
      let t = $('backToast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'backToast';
        t.className = 'px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-slate-100 shadow-lg pointer-events-none';
        document.body.appendChild(t);
      }
      t.textContent = text; t.style.opacity = '1';
      clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 1800);
    }
    document.addEventListener('pointerdown', armBackGuard, true);
    window.addEventListener('popstate', () => {
      if ($('rankingModal') && !$('rankingModal').classList.contains('hidden')) {
        $('rankingModal').classList.add('hidden');
        armBackGuard();
        return;
      }
      if ($('goshuinModal') && !$('goshuinModal').classList.contains('hidden')) {
        if (typeof closeGoshuinModal === 'function') closeGoshuinModal();
        else $('goshuinModal').classList.add('hidden');
        armBackGuard();
        return;
      }
      if (!$('kanaModal').classList.contains('hidden')) { $('kanaModal').classList.add('hidden'); armBackGuard(); return; }
      if (!$('duplicateModal').classList.contains('hidden')) { armBackGuard(); return; }
      if (!$('confirmModal').classList.contains('hidden')) { closeConfirmModal(); armBackGuard(); return; }
      if (!$('entryEditModal').classList.contains('hidden')) { closeEntryEditor(); armBackGuard(); return; }
      if (runtime.correctionOpen) { closeCorrection(false); armBackGuard(); return; }
      if (runtime.tab === 'decks' && runtime.inspectedList) { closeDeckDetail(); armBackGuard(); return; }
      const onHome = runtime.tab === 'tutor' && !$('tabTutor').classList.contains('hidden');
      if (!onHome) { switchTab('tutor'); armBackGuard(); return; }
      showBackToast('Nochmal wischen, um die App zu verlassen');
    });

    mountRomajiKeyboard('snapRomajiKbd', 'snap');
    mountRomajiKeyboard('meteorRomajiKbd', 'meteor');
    applyLanguageUi();
    syncAudioButtons();
    syncInputModeUi();
    switchTab('tutor');
