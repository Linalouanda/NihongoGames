/* ============================================================================
 * 頑張RUN — Eigenständiges Sensei-Intro, Animierte Dojo-Story & Spotlight-Tour
 * ============================================================================
 * Vollständig eigenständiges Modul (berührt games.js & Listen nicht):
 * 1. Sprachauswahl (DE / EN) -> wird direkt in store.settings.lang gespeichert
 *    und entsperrt gleichzeitig den Ton auf iOS Safari.
 * 2. 3 animierte Dojo-Story-Szenen mit echten Neural-Studio-MP3s (sounds/intro/).
 * 3. 6-Stationen-Spotlight-Tour direkt über die echten Buttons & Tabs der App.
 * 4. Startet automatisch nur bei echten Neulingen (alles auf 0) und ist
 *    jederzeit in den Einstellungen neu startbar.
 * ============================================================================ */

(function () {
  const INTRO_ASSET_V = '77';

  const STORY_SLIDES = [
    {
      id: 'story_1',
      badgeDe: 'Kapitel 1 · Das Dojo',
      badgeEn: 'Chapter 1 · The Dojo',
      titleDe: 'Tritt ein, junger Ninja',
      titleEn: 'Step Inside, Young Ninja',
      de: 'ふむ……ようこそ、若い忍者よ。よく来たな。 Tritt ein… junger Ninja. Lange war dieses Dojo still. Doch heute beginnt dein Weg. Ich bin dein Sensei — und vor dir liegt eine große Reise durch ganz Japan: von Tokio bis Kyoto. Merk dir eines: Jedes japanische Wort ist ein Schlüssel. Und mit jedem Wort… wächst deine Kraft.',
      en: 'Step inside… young ninja. This dojo has been quiet for a long time. Today, your journey begins. I am your Sensei — and ahead of you lies a great quest across Japan: from the glowing streets of Tokyo to the ancient temples of Kyoto. Remember this: every Japanese word is a key. And with every word… your strength grows.'
    },
    {
      id: 'story_2',
      badgeDe: 'Kapitel 2 · Japan-Reise',
      badgeEn: 'Chapter 2 · Japan Journey',
      titleDe: 'Postkarte, Stempel & Shinkansen',
      titleEn: 'Postcard, Stamps & Shinkansen',
      de: 'Deine Mission ist klar. In jeder Region warten zehn verborgene Stempel darauf, von dir erobert zu werden. Mit jedem Stempel erwacht ein neues Wahrzeichen direkt auf deiner lebendigen Postkarte. Erst wenn alle zehn beisammen sind, öffnet sich das Gleis — und der Shinkansen trägt dich hinaus in die nächste Region.',
      en: 'Your mission is clear. In every region, ten hidden stamps await your mastery. With each stamp you claim, a new landmark awakens right on your living postcard. Only when all ten stand together does the gate open — and the Shinkansen carries you onward to the next region.'
    },
    {
      id: 'story_3',
      badgeDe: 'Kapitel 3 · Jutsu & Serie',
      badgeEn: 'Chapter 3 · Jutsu & Streak',
      titleDe: 'Koban, Flamme & Wetter-Jutsu',
      titleEn: 'Koban, Flame & Weather Jutsu',
      de: 'Doch wahre Kraft entsteht nicht an einem einzigen Tag. Mit jedem Training füllst du deinen Beutel mit Koban-Münzen und hältst deine Flamme — deine Serie — am Brennen. Mit ihnen entfesselst du uralte Wetter-Jutsu: fallende Kirschblüten, stillen Schnee oder funkelndes Feuerwerk! Komm… ich zeige dir nun die Geheimnisse unseres Dojos.',
      en: 'Yet true strength is not forged in a single day. Every session fills your pouch with Koban coins and keeps your flame — your streak — alive. With them, you unlock ancient Weather Jutsu: drifting cherry blossoms, quiet snow, or blazing fireworks! Come… let me show you the secrets of our dojo.'
    }
  ];

  const TOUR_STOPS = [
    {
      id: 'tour_1',
      tab: 'tutor',
      targets: ['#dojoStationHeader', '#dojoPanoramaWrap'],
      titleDe: 'Deine lebendige Japan-Postkarte',
      titleEn: 'Your Living Japan Postcard',
      de: 'Sieh her — deine lebendige Japan-Postkarte. Noch wirkt sie ruhig, doch mit jedem Stempel füllst du sie mit Leben. Und über das Bahnhofsschild oben steigst du später in den Shinkansen und reist weiter.',
      en: 'Look closely — your living Japan postcard. Quiet for now, yet every stamp breathes new life into it. And through the station sign at the top, you will board the Shinkansen to ride to new regions.'
    },
    {
      id: 'tour_2',
      tab: 'tutor',
      targets: ['#openGoshuinBtn', '#tutorRepeatQuickBtn'],
      titleDe: 'Reisebuch & Onsen (2×)',
      titleEn: 'Travel Book & Onsen (2×)',
      de: 'Links liegt dein Reisebuch: Dort bewahrst du alle erkämpften Stempel und deine Wetter-Jutsu auf. Und rechts dampft dein Onsen. Wer dort alte Wörter noch einmal pflegt, erntet doppelte Punkte.',
      en: 'To your left rests your Travel Book — home to every stamp you earn and all your Weather Jutsu. To your right, your warm Onsen awaits. Return there to sharpen old words, and you will earn double points.'
    },
    {
      id: 'tour_3',
      tab: 'tutor',
      targets: ['#tutorHeroActionBtn'],
      titleDe: 'Dein tägliches Training',
      titleEn: 'Your Daily Training',
      de: 'Und hier beginnt dein tägliches Training. Ein einziger Tipp genügt — dann führe ich dich Schritt für Schritt durch neue Wörter, scharfe Hörübungen und spannende Mini-Spiele.',
      en: 'And right here begins your daily training. A single tap is all it takes — and I will guide you step by step through new words, sharp listening drills, and exciting mini-games.'
    },
    {
      id: 'tour_4',
      tab: 'play',
      targets: ['[data-open-setup="meteor"]'],
      titleDe: 'Die Spiele-Arkade',
      titleEn: 'The Games Arcade',
      de: 'Willst du deine Reflexe frei auf die Probe stellen? Im Spiele-Tab warten neun Japan-Herausforderungen auf dich — ganz oben unser Ninja-Springen, dazu Sushi-Band, Shinkansen, Sumo und mehr!',
      en: 'Ready to test your reflexes in free play? Nine Japanese trials await in the Games tab — led by Ninja Jump right at the top, plus Sushi Belt, Shinkansen, Sumo, and more!'
    },
    {
      id: 'tour_5',
      tab: 'decks',
      targets: ['#secDecksActive'],
      fallback: '#decksIconBtn',
      titleDe: 'Eigene Listen & KI-Import',
      titleEn: 'Your Lists & AI Import',
      de: 'Unter Listen findest du all deine JLPT-Pakete — dein geordnetes Wissen. Und noch besser: Du kannst sogar eigene Vokabeln oder Notizen direkt aus deinem Unterricht mitbringen und importieren.',
      en: 'Under Lists, you will find all your JLPT packs — your gathered knowledge. Better still, you can bring your own vocabulary or class notes and import them straight into your dojo.'
    },
    {
      id: 'tour_6',
      tab: 'tutor',
      targets: ['#settingsBtn'],
      titleDe: 'Einstellungen & Hilfe',
      titleEn: 'Settings & Help',
      de: 'Zuletzt die Einstellungen: Hier passt du Sprache, Tempo oder Design ganz nach deinem Weg an — und rufst mich jederzeit wieder für diese Tour. Das Tor steht offen. Bist du bereit? Ganbare, junger Ninja!',
      en: 'Finally, your Settings: shape language, speed, or theme to fit your path — and summon me back for this tour anytime. The gate stands open. Are you ready? Ganbare, young ninja!'
    }
  ];

  const introState = {
    mode: null,       // null | 'lang' | 'story' | 'tour'
    index: 0,
    audio: null,
    preloadCache: new Map(),
    speaking: false,
    muted: false,
    playToken: 0,
    repositionTimer: null
  };

  function getLang() {
    return (typeof store !== 'undefined' && store && store.settings && store.settings.lang === 'en') ? 'en' : 'de';
  }

  function isIntroMuted() {
    return introState.muted || Boolean(typeof store !== 'undefined' && store && store.settings && store.settings.muted);
  }

  function getAudioEl() {
    if (!introState.audio) {
      introState.audio = new Audio();
      introState.audio.preload = 'auto';
      introState.audio.playsInline = true;
      introState.audio.addEventListener('play', () => setSpeakingVisual(true));
      introState.audio.addEventListener('ended', () => setSpeakingVisual(false));
      introState.audio.addEventListener('pause', () => setSpeakingVisual(false));
    }
    return introState.audio;
  }

  function setSpeakingVisual(active) {
    introState.speaking = Boolean(active);
    if (typeof sfx !== 'undefined' && sfx && typeof sfx.setSpeaking === 'function') {
      sfx.setSpeaking(Boolean(active));
    }
    document.querySelectorAll('.sensei-speaking-target').forEach(el => {
      el.classList.toggle('is-speaking', Boolean(active));
    });
  }

  function stopIntroAudio() {
    introState.playToken++;
    if (introState.audio) {
      try {
        introState.audio.pause();
        introState.audio.currentTime = 0;
      } catch (e) {}
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
    setSpeakingVisual(false);
  }

  function clipUrl(clipId, lang) {
    return `sounds/intro/${clipId}_${lang}.m4a?v=${INTRO_ASSET_V}`;
  }

  function preloadClip(clipId, lang) {
    if (!clipId) return;
    const url = clipUrl(clipId, lang);
    if (introState.preloadCache.has(url)) return;
    try {
      const a = new Audio();
      a.preload = 'auto';
      a.src = url;
      introState.preloadCache.set(url, a);
    } catch (e) {}
  }

  function playIntroClip(clipId, fallbackText, langOverride) {
    const lang = langOverride || getLang();
    stopIntroAudio();
    if (isIntroMuted()) return;

    const myToken = introState.playToken;
    const audio = getAudioEl();
    const url = clipUrl(clipId, lang);

    audio.onerror = () => {
      if (myToken !== introState.playToken) return;
      setSpeakingVisual(false);
      if (typeof speakText === 'function' && fallbackText) {
        setSpeakingVisual(true);
        speakText(fallbackText, { lang: lang === 'en' ? 'en-US' : 'de-DE' });
        setTimeout(() => {
          if (myToken === introState.playToken) setSpeakingVisual(false);
        }, Math.max(2800, Math.min(8500, fallbackText.length * 62)));
      }
    };

    try {
      audio.src = url;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (myToken !== introState.playToken) return;
          setSpeakingVisual(false);
        });
      }
    } catch (e) {
      setSpeakingVisual(false);
    }
  }

  function markIntroCompleted() {
    try {
      if (typeof store !== 'undefined' && store) {
        store.introDone = true;
        if (typeof persist === 'function') persist();
      }
    } catch (e) {}
  }

  function isBrandNewUser() {
    if (typeof store === 'undefined' || !store) return false;
    if (store.introDone) return false;
    const xp = store.totalXp || 0;
    const tutorCount = Object.keys(store.tutorDone || {}).length;
    const srsCount = Object.keys(store.srs || {}).length;
    const stampCount = Object.keys(store.goshuinDates || {}).length;
    const plays = Object.values(store.listRecords || {}).reduce((s, r) => s + ((r && r.plays) || 0), 0);
    return xp === 0 && tutorCount === 0 && srsCount === 0 && stampCount === 0 && plays === 0;
  }

  // ==================== ANIMIERTE SENSEI-FIGUR & SZENEN ====================

  function buildSenseiCharacterSvg(x, y, scale = 1) {
    return `
      <g transform="translate(${x}, ${y}) scale(${scale})">
        <g class="sensei-bob">
          <!-- Flatternde rote Stirnband-Enden -->
          <g class="sensei-scarf">
            <path d="M-16 -24 Q-44 -30 -56 -16 Q-40 -14 -20 -18 Z" fill="#ef4444"/>
            <path d="M-16 -20 Q-38 -16 -50 -2 Q-34 -4 -18 -13 Z" fill="#dc2626"/>
          </g>
          <!-- Katana-Griff auf dem Rücken -->
          <g transform="rotate(-24)">
            <rect x="6" y="-58" width="7" height="32" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1"/>
            <rect x="2" y="-30" width="15" height="4" rx="1.5" fill="#fbbf24"/>
          </g>
          <!-- Körper / Kimono-Robe -->
          <path d="M-28 52 Q-30 14 -16 4 L16 4 Q30 14 28 52 Z" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <path d="M-10 6 L0 26 L10 6" fill="none" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
          <rect x="-24" y="28" width="48" height="7" rx="3" fill="#dc2626"/>
          <rect x="-6" y="26" width="12" height="11" rx="2.5" fill="#fbbf24"/>
          <!-- Kopf & Ninja-Kapuze -->
          <circle cx="0" cy="-16" r="22" fill="#0f172a" stroke="#334155" stroke-width="2"/>
          <!-- Gesichtsfenster -->
          <rect x="-15" y="-23" width="30" height="14" rx="7" fill="#fde68a"/>
          <!-- Stirnband -->
          <rect x="-22" y="-31" width="44" height="7.5" rx="3.5" fill="#ef4444"/>
          <rect x="-7" y="-30" width="14" height="5.5" rx="2" fill="#cbd5e1"/>
          <!-- Weise weiße Augenbrauen -->
          <path d="M-13 -21 Q-8 -25 -3 -21" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <path d="M3 -21 Q8 -25 13 -21" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          <!-- Freundliche Augen (blinzeln) -->
          <g class="sensei-eyes">
            <circle cx="-7.5" cy="-16" r="2.2" fill="#0f172a"/>
            <circle cx="7.5" cy="-16" r="2.2" fill="#0f172a"/>
            <circle cx="-6.8" cy="-16.8" r="0.7" fill="#ffffff"/>
            <circle cx="8.2" cy="-16.8" r="0.7" fill="#ffffff"/>
          </g>
          <!-- Weiser weißer Bart + animierter Mund beim Sprechen -->
          <path d="M-13 -8 Q0 12 13 -8 Q6 -3 0 -4 Q-6 -3 -13 -8 Z" fill="#f8fafc"/>
          <ellipse class="sensei-mouth" cx="0" cy="-10" rx="3.6" ry="1.8" fill="#7f1d1d"/>
        </g>
      </g>
    `;
  }

  function buildStorySceneSvg(slideIdx) {
    const skyBase = `
      <defs>
        <linearGradient id="siSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#070d1d"/>
          <stop offset="55%" stop-color="#132245"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
        <radialGradient id="siMoonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#fef9c3" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="400" height="210" fill="url(#siSky)"/>
      <circle cx="322" cy="48" r="46" fill="url(#siMoonGlow)"/>
      <circle cx="322" cy="48" r="20" fill="#fef3c7"/>
      <circle cx="330" cy="42" r="17" fill="#0f1b38"/>
      <circle cx="42" cy="30" r="1.4" fill="#fff" opacity="0.8"/>
      <circle cx="118" cy="22" r="1.6" fill="#fef08a" opacity="0.9"/>
      <circle cx="212" cy="36" r="1.3" fill="#fff" opacity="0.7"/>
      <circle cx="268" cy="20" r="1.5" fill="#bae6fd" opacity="0.85"/>
      <circle cx="372" cy="76" r="1.3" fill="#fff" opacity="0.7"/>
    `;

    const petals = [[76, 26, 0], [184, 18, -1.6], [286, 42, -2.9], [356, 28, -0.9]].map(([x, y, d]) =>
      `<ellipse class="dojo-petal" style="animation-delay:${d}s;" cx="${x}" cy="${y}" rx="3.8" ry="2.1" fill="#fbcfe8"/>`
    ).join('');

    if (slideIdx === 0) {
      // Szene 1: Mondbeschienenes Dojo + Tokyo Tower in der Ferne + Sensei begrüßt dich
      return `<svg viewBox="0 0 400 210" class="w-full h-full block" aria-hidden="true">
        ${skyBase}
        <!-- Ferne Skyline & Tokyo Tower -->
        <g opacity="0.85">
          <rect x="210" y="128" width="22" height="52" fill="#1e293b"/>
          <rect x="236" y="114" width="20" height="66" fill="#0f172a"/>
          <rect x="330" y="122" width="28" height="58" fill="#1e293b"/>
          <path d="M286 178 L296 90 L300 90 L310 178" stroke="#ef4444" stroke-width="3" fill="none"/>
          <line x1="298" y1="74" x2="298" y2="90" stroke="#f87171" stroke-width="2.2"/>
          <rect x="291" y="122" width="14" height="5" rx="1" fill="#fef08a"/>
        </g>
        <!-- Dojo-Dach & leuchtendes Kanji 道 -->
        <path d="M0 176 Q90 156 196 172 L196 210 L0 210 Z" fill="#0b1326"/>
        <path d="M188 182 Q294 166 400 180 L400 210 L188 210 Z" fill="#091020"/>
        <g transform="translate(238, 86)">
          <circle cx="0" cy="0" r="24" fill="#fbbf24" opacity="0.14"/>
          <circle cx="0" cy="0" r="19" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>
          <text x="0" y="7" text-anchor="middle" fill="#fde68a" font-size="22" font-weight="900" class="jp">道</text>
        </g>
        ${buildSenseiCharacterSvg(118, 134, 1.15)}
        ${petals}
      </svg>`;
    }

    if (slideIdx === 1) {
      // Szene 2: Lebendige Postkarte mit Fuji, gleitendem Shinkansen & rotem Hanko-Stempel
      return `<svg viewBox="0 0 400 210" class="w-full h-full block" aria-hidden="true">
        ${skyBase}
        <!-- Postkarten-Rahmen rechts -->
        <g transform="translate(174, 24)">
          <rect x="0" y="0" width="204" height="148" rx="14" fill="#0f172a" stroke="#fde68a" stroke-width="2.5"/>
          <clipPath id="siCardClip"><rect x="3" y="3" width="198" height="142" rx="11"/></clipPath>
          <g clip-path="url(#siCardClip)">
            <rect x="3" y="3" width="198" height="142" fill="#1e3a8a"/>
            <circle cx="164" cy="36" r="16" fill="#fda4af" opacity="0.85"/>
            <!-- Mount Fuji -->
            <path d="M18 118 L76 46 L134 118 Z" fill="#334155"/>
            <path d="M58 68 L76 46 L94 68 L85 64 L76 70 L67 64 Z" fill="#f8fafc"/>
            <!-- Brücke & animierter Shinkansen -->
            <rect x="3" y="114" width="198" height="31" fill="#0f172a"/>
            <line x1="3" y1="116" x2="201" y2="116" stroke="#38bdf8" stroke-width="2"/>
            <g class="sensei-shinkansen">
              <path d="M0 112 H62 C72 112 78 108 78 104 C78 100 70 97 58 97 H0 Z" fill="#ffffff"/>
              <rect x="0" y="105" width="73" height="3" fill="#0284c7"/>
              <rect x="52" y="99" width="14" height="4" rx="1.5" fill="#0f172a"/>
            </g>
            <!-- Roter Hanko-Stempel -->
            <g transform="translate(154, 82)">
              <g class="sensei-stamp-pop">
                <rect x="-20" y="-20" width="40" height="40" rx="8" fill="#dc2626" fill-opacity="0.92" stroke="#fecaca" stroke-width="2"/>
                <text x="0" y="-2" text-anchor="middle" fill="#fff" font-size="13" font-weight="900" class="jp">東京</text>
                <text x="0" y="13" text-anchor="middle" fill="#fde68a" font-size="9" font-weight="900">10/10</text>
              </g>
            </g>
          </g>
        </g>
        ${buildSenseiCharacterSvg(88, 138, 1.08)}
        ${petals}
      </svg>`;
    }

    // Szene 3: Koban, Streak-Flamme & Wetter-Jutsu (Sakura, Schnee, Hanabi)
    return `<svg viewBox="0 0 400 210" class="w-full h-full block" aria-hidden="true">
      ${skyBase}
      <!-- Hanabi Feuerwerk -->
      <g transform="translate(274, 58)">
        <g class="pc-firework">
          <g stroke="#fde047" stroke-width="2" stroke-linecap="round">
            <line x1="0" y1="-26" x2="0" y2="-10"/><line x1="0" y1="10" x2="0" y2="26"/>
            <line x1="-26" y1="0" x2="-10" y2="0"/><line x1="10" y1="0" x2="26" y2="0"/>
            <line x1="-18" y1="-18" x2="-7" y2="-7"/><line x1="7" y1="7" x2="18" y2="18"/>
            <line x1="18" y1="-18" x2="7" y2="-7"/><line x1="-7" y1="7" x2="-18" y2="18"/>
          </g>
          <circle cx="0" cy="0" r="3.5" fill="#fffbeb"/>
        </g>
      </g>
      <!-- Jutsu-Kreis mit Koban & Flamme -->
      <g transform="translate(276, 138)">
        <circle cx="0" cy="0" r="44" fill="#fbbf24" opacity="0.1"/>
        <circle cx="0" cy="0" r="36" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4"/>
        <!-- Koban Goldmünze -->
        <g transform="translate(-14, 0)">
          <ellipse cx="0" cy="0" rx="14" ry="22" fill="#facc15" stroke="#b45309" stroke-width="2"/>
          <rect x="-5" y="-6" width="10" height="12" rx="1.5" fill="none" stroke="#92400e" stroke-width="1.6"/>
        </g>
        <!-- Streak-Flamme -->
        <g transform="translate(18, 2)">
          <path d="M0 -22 C12 -10 15 4 8 15 C4 20 -4 20 -8 15 C-15 4 -12 -10 0 -22 Z" fill="#f97316"/>
          <path d="M0 -10 C6 -3 7 6 3 12 C1 15 -1 15 -3 12 C-7 6 -6 -3 0 -10 Z" fill="#fde047"/>
        </g>
      </g>
      <!-- Schneeflocken -->
      <circle class="pc-snow" style="animation-delay:-0.5s;" cx="196" cy="24" r="2.6" fill="#fff"/>
      <circle class="pc-snow" style="animation-delay:-2.4s;" cx="348" cy="18" r="2.4" fill="#e0f2fe"/>
      ${buildSenseiCharacterSvg(104, 136, 1.12)}
      ${petals}
    </svg>`;
  }

  function buildMiniSenseiAvatarSvg() {
    return `<svg viewBox="-34 -44 68 88" class="w-11 h-11 shrink-0" aria-hidden="true">${buildSenseiCharacterSvg(0, 6, 0.92)}</svg>`;
  }

  // ==================== DOM AUFBAUEN ====================

  function ensureIntroDom() {
    if (!document.getElementById('senseiIntroModal')) {
      const modal = document.createElement('div');
      modal.id = 'senseiIntroModal';
      modal.className = 'hidden fixed inset-0 z-[80] bg-slate-950/88 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
      modal.innerHTML = `<div id="senseiIntroCard" class="sensei-modal-card w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl border-2 border-amber-400/40 bg-slate-900 text-white shadow-2xl anim-pop"></div>`;
      document.body.appendChild(modal);
    }

    if (!document.getElementById('senseiTourOverlay')) {
      const overlay = document.createElement('div');
      overlay.id = 'senseiTourOverlay';
      overlay.className = 'hidden fixed inset-0 z-[85]';
      overlay.innerHTML = `
        <div id="senseiTourBackdrop" class="fixed inset-0 bg-transparent"></div>
        <div id="senseiSpotlightBox" class="sensei-spotlight-box pointer-events-none"></div>
        <div id="senseiTourCard" class="sensei-tour-card fixed z-[87] w-[calc(100vw-24px)] max-w-sm rounded-3xl border-2 border-amber-400/60 bg-slate-900 text-white shadow-2xl p-4 space-y-3"></div>
      `;
      document.body.appendChild(overlay);
    }
  }

  // ==================== PHASE 0: SPRACHWAHL ====================

  function renderLangPicker() {
    ensureIntroDom();
    introState.mode = 'lang';
    stopIntroAudio();

    const tourEl = document.getElementById('senseiTourOverlay');
    if (tourEl) tourEl.classList.add('hidden');

    const modal = document.getElementById('senseiIntroModal');
    const card = document.getElementById('senseiIntroCard');
    if (!modal || !card) return;

    modal.classList.remove('hidden');

    card.innerHTML = `
      <div class="p-5 sm:p-6 text-center space-y-5">
        <div class="relative rounded-2xl overflow-hidden border border-slate-700/80 h-44 bg-slate-950">
          ${buildStorySceneSvg(0)}
          <img src="logo-mark.png?v=${INTRO_ASSET_V}" alt="頑張RUN" class="absolute top-3 left-3 w-11 h-11 rounded-xl border border-amber-300/60 shadow-lg object-cover" onerror="this.style.display='none'" />
          <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 border border-amber-400/40 text-[11px] font-black text-amber-300 jp">ようこそ</span>
        </div>

        <div class="space-y-1.5">
          <h2 class="text-2xl font-black tracking-tight text-white">
            <span class="jp">頑張</span><span class="text-rose-400 italic">RUN</span>
          </h2>
          <p class="text-sm font-bold text-slate-300">Wähle deine Sprache · Choose your language</p>
        </div>

        <div class="grid grid-cols-2 gap-3 pt-1">
          <button id="senseiPickDeBtn" type="button" class="py-4 px-3 btn-3d btn-3d-matcha font-black text-base flex flex-col items-center justify-center gap-1 cursor-pointer">
            <span class="text-2xl leading-none">🇩🇪</span>
            <span>Deutsch</span>
          </button>
          <button id="senseiPickEnBtn" type="button" class="py-4 px-3 btn-3d btn-3d-noren font-black text-base flex flex-col items-center justify-center gap-1 cursor-pointer">
            <span class="text-2xl leading-none">🇬🇧</span>
            <span>English</span>
          </button>
        </div>

        <p class="text-[11px] font-semibold text-slate-400">🔊 Der Sensei erzählt dir kurz deine Mission (mit Ton)</p>

        <button id="senseiLangSkipBtn" type="button" class="text-xs font-bold text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer pt-1">
          Überspringen / Skip
        </button>
      </div>
    `;

    const pickLang = (lang) => {
      if (typeof store !== 'undefined' && store && store.settings) {
        store.settings.lang = lang;
        if (typeof persist === 'function') persist();
      }
      if (typeof applyLanguageUi === 'function') applyLanguageUi();
      if (typeof renderSettingsTab === 'function') renderSettingsTab();
      if (typeof sfx !== 'undefined' && sfx && typeof sfx.unlock === 'function') sfx.unlock();
      // Direkt innerhalb des Nutzer-Klicks starten -> iOS Safari spielt sofort das Studio-MP3!
      introState.mode = 'story';
      introState.index = 0;
      renderStorySlide(0, true);
    };

    document.getElementById('senseiPickDeBtn').addEventListener('click', () => pickLang('de'));
    document.getElementById('senseiPickEnBtn').addEventListener('click', () => pickLang('en'));
    document.getElementById('senseiLangSkipBtn').addEventListener('click', () => closeSenseiAll(true));
  }

  // ==================== PHASE 1: ANIMIERTE DOJO-STORY ====================

  function renderStorySlide(idx, autoPlayAudio = true) {
    ensureIntroDom();
    introState.mode = 'story';
    introState.index = idx;

    const modal = document.getElementById('senseiIntroModal');
    const card = document.getElementById('senseiIntroCard');
    if (!modal || !card) return;
    modal.classList.remove('hidden');

    const lang = getLang();
    const isEn = lang === 'en';
    const slide = STORY_SLIDES[idx] || STORY_SLIDES[0];
    const isLast = idx === STORY_SLIDES.length - 1;
    const text = isEn ? slide.en : slide.de;

    // Nächsten Clip vorladen
    if (!isLast) preloadClip(STORY_SLIDES[idx + 1].id, lang);
    else preloadClip(TOUR_STOPS[0].id, lang);

    const dots = STORY_SLIDES.map((_, i) =>
      `<span class="h-2 rounded-full transition-all ${i === idx ? 'w-6 bg-amber-400' : (i < idx ? 'w-2 bg-emerald-400' : 'w-2 bg-slate-700')}"></span>`
    ).join('');

    card.innerHTML = `
      <div class="p-4 sm:p-5 space-y-4">
        <!-- Kopfzeile -->
        <div class="flex items-center justify-between gap-2">
          <span class="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-[11px] font-black text-amber-300">
            ${escapeHtml(isEn ? slide.badgeEn : slide.badgeDe)}
          </span>
          <div class="flex items-center gap-1.5">
            <button id="senseiMuteBtn" type="button" class="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-sm flex items-center justify-center cursor-pointer" title="${isEn ? 'Toggle sound' : 'Ton an/aus'}">
              ${isIntroMuted() ? '🔇' : '🔊'}
            </button>
            <button id="senseiStorySkipBtn" type="button" class="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-white cursor-pointer">
              ${isEn ? 'Skip' : 'Überspringen'}
            </button>
          </div>
        </div>

        <!-- Animierte Dojo-Bühne -->
        <div class="sensei-speaking-target relative rounded-2xl overflow-hidden border-2 border-slate-700/80 h-48 sm:h-52 bg-slate-950 shadow-inner">
          ${buildStorySceneSvg(idx)}
          <div class="absolute bottom-2.5 left-2.5 flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-950/80 border border-amber-400/40">
            <span class="text-xs font-black text-amber-300">🥷 Sensei</span>
            <span class="sensei-wave flex items-end gap-0.5 h-3">
              <i></i><i></i><i></i><i></i>
            </span>
          </div>
          <button id="senseiReplayStoryBtn" type="button" class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-slate-950/80 border border-cyan-400/45 text-[11px] font-black text-cyan-200 flex items-center gap-1 cursor-pointer active:scale-95 transition">
            <span>🔊</span><span>${isEn ? 'Replay' : 'Nochmal'}</span>
          </button>
        </div>

        <!-- Story-Text -->
        <div class="space-y-1.5 px-0.5">
          <h3 class="text-lg font-black text-white leading-tight">${escapeHtml(isEn ? slide.titleEn : slide.titleDe)}</h3>
          <p class="text-sm font-semibold text-slate-200 leading-relaxed">${escapeHtml(text)}</p>
        </div>

        <!-- Fortschritt & Buttons -->
        <div class="flex items-center justify-center gap-1.5">${dots}</div>

        <div class="flex items-center gap-2.5 pt-1">
          <button id="senseiStoryPrevBtn" type="button" class="px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-sm font-black text-slate-200 cursor-pointer">←</button>
          <button id="senseiStoryNextBtn" type="button" class="flex-1 py-3 px-4 btn-3d btn-3d-matcha font-black text-base cursor-pointer">
            ${isLast ? (isEn ? 'Start Dojo Tour 🧭 →' : 'Dojo-Tour starten 🧭 →') : (isEn ? 'Next →' : 'Weiter →')}
          </button>
        </div>
      </div>
    `;

    document.getElementById('senseiStorySkipBtn').addEventListener('click', () => closeSenseiAll(true));
    document.getElementById('senseiMuteBtn').addEventListener('click', () => {
      introState.muted = !introState.muted;
      if (introState.muted) stopIntroAudio();
      else playIntroClip(slide.id, text, lang);
      const b = document.getElementById('senseiMuteBtn');
      if (b) b.textContent = isIntroMuted() ? '🔇' : '🔊';
    });
    document.getElementById('senseiReplayStoryBtn').addEventListener('click', () => {
      introState.muted = false;
      const b = document.getElementById('senseiMuteBtn');
      if (b) b.textContent = isIntroMuted() ? '🔇' : '🔊';
      playIntroClip(slide.id, text, lang);
    });
    document.getElementById('senseiStoryPrevBtn').addEventListener('click', () => {
      if (idx === 0) renderLangPicker();
      else renderStorySlide(idx - 1, true);
    });
    document.getElementById('senseiStoryNextBtn').addEventListener('click', () => {
      if (isLast) startSenseiTour(0);
      else renderStorySlide(idx + 1, true);
    });

    if (autoPlayAudio) {
      playIntroClip(slide.id, text, lang);
    }
  }

  // ==================== PHASE 2: INTERAKTIVE SPOTLIGHT-TOUR ====================

  function getUnionRect(selectors, fallbackSel) {
    const rects = [];
    (selectors || []).forEach(sel => {
      const el = document.querySelector(sel);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) rects.push(r);
    });
    if (rects.length === 0 && fallbackSel) {
      const fb = document.querySelector(fallbackSel);
      if (fb) {
        const r = fb.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) rects.push(r);
      }
    }
    if (rects.length === 0) return null;
    const left = Math.min(...rects.map(r => r.left));
    const top = Math.min(...rects.map(r => r.top));
    const right = Math.max(...rects.map(r => r.right));
    const bottom = Math.max(...rects.map(r => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function positionSpotlightAndCard(stop) {
    const box = document.getElementById('senseiSpotlightBox');
    const card = document.getElementById('senseiTourCard');
    if (!box || !card) return;

    const vw = window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const rect = getUnionRect(stop.targets, stop.fallback);

    if (rect) {
      const pad = 6;
      const sx = Math.max(4, rect.left - pad);
      const sy = Math.max(4, rect.top - pad);
      const sw = Math.min(vw - sx - 4, rect.width + pad * 2);
      const maxSpotH = Math.max(180, Math.round(vh * 0.52));
      const sh = Math.min(vh - sy - 4, Math.min(rect.height + pad * 2, maxSpotH));

      box.style.opacity = '1';
      box.style.left = `${sx}px`;
      box.style.top = `${sy}px`;
      box.style.width = `${sw}px`;
      box.style.height = `${sh}px`;

      // Karte intelligent über oder unter dem Spotlight platzieren
      const cardRect = card.getBoundingClientRect();
      const ch = cardRect.height || 210;
      const cw = cardRect.width || Math.min(360, vw - 24);
      const spaceBelow = vh - (sy + sh) - 14;
      const spaceAbove = sy - 14;

      let topPos;
      if (spaceBelow >= ch + 10) {
        topPos = sy + sh + 12;
      } else if (spaceAbove >= ch + 10) {
        topPos = sy - ch - 12;
      } else if (spaceBelow >= spaceAbove) {
        topPos = Math.max(12, vh - ch - 14);
      } else {
        topPos = 12;
      }

      const targetCenterX = sx + sw / 2;
      const leftPos = Math.max(12, Math.min(vw - cw - 12, targetCenterX - cw / 2));

      card.style.left = `${leftPos}px`;
      card.style.top = `${topPos}px`;
      card.style.transform = 'none';
    } else {
      box.style.opacity = '0';
      card.style.left = '50%';
      card.style.top = '50%';
      card.style.transform = 'translate(-50%, -50%)';
    }
  }

  function renderTourStop(idx) {
    ensureIntroDom();
    introState.mode = 'tour';
    introState.index = idx;

    const modal = document.getElementById('senseiIntroModal');
    if (modal) modal.classList.add('hidden');

    const overlay = document.getElementById('senseiTourOverlay');
    const card = document.getElementById('senseiTourCard');
    if (!overlay || !card) return;
    overlay.classList.remove('hidden');

    const stop = TOUR_STOPS[idx] || TOUR_STOPS[0];
    const lang = getLang();
    const isEn = lang === 'en';
    const isLast = idx === TOUR_STOPS.length - 1;
    const text = isEn ? stop.en : stop.de;

    if (!isLast) preloadClip(TOUR_STOPS[idx + 1].id, lang);

    // Tab umschalten & Element sauber ins Sichtfeld scrollen
    if (typeof switchTab === 'function' && stop.tab) {
      switchTab(stop.tab);
      const tabSectionId = { tutor: 'tabTutor', play: 'tabPlay', decks: 'tabDecks', settings: 'tabSettings' }[stop.tab];
      const tabSec = tabSectionId && document.getElementById(tabSectionId);
      if (tabSec && (idx === 0 || stop.tab === 'play' || stop.tab === 'decks')) {
        tabSec.scrollTop = 0;
      }
    }
    const firstEl = document.querySelector((stop.targets && stop.targets[0]) || stop.fallback);
    if (firstEl && typeof firstEl.scrollIntoView === 'function' && idx !== 0 && stop.tab !== 'play' && stop.tab !== 'decks') {
      try { firstEl.scrollIntoView({ behavior: 'instant', block: 'center' }); } catch (e) {}
    }

    const dots = TOUR_STOPS.map((_, i) =>
      `<span class="h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-amber-400' : (i < idx ? 'w-1.5 bg-emerald-400' : 'w-1.5 bg-slate-700')}"></span>`
    ).join('');

    card.innerHTML = `
      <div class="sensei-speaking-target flex items-start gap-3">
        <div class="w-12 h-12 rounded-2xl bg-slate-950 border-2 border-amber-400/50 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
          ${buildMiniSenseiAvatarSvg()}
        </div>
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center justify-between gap-1.5">
            <span class="text-[11px] font-black uppercase tracking-wider text-amber-300 truncate">${escapeHtml(isEn ? stop.titleEn : stop.titleDe)}</span>
            <span class="text-[10px] font-black text-slate-400 tabular-nums shrink-0">${idx + 1}/${TOUR_STOPS.length}</span>
          </div>
          <p class="text-xs sm:text-sm font-semibold text-slate-100 leading-snug">${escapeHtml(text)}</p>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 pt-0.5">
        <div class="flex items-center gap-1.5">
          <button id="senseiTourReplayBtn" type="button" class="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-black text-cyan-200 cursor-pointer flex items-center gap-1">
            <span>🔊</span><span class="sensei-wave flex items-end gap-0.5 h-2.5"><i></i><i></i><i></i></span>
          </button>
          <button id="senseiTourSkipBtn" type="button" class="px-2.5 py-1.5 rounded-xl bg-slate-800/80 text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer">
            ${isEn ? 'Skip' : 'Beenden'}
          </button>
        </div>
        <div class="flex items-center gap-1.5">
          <button id="senseiTourPrevBtn" type="button" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-black text-slate-200 cursor-pointer">←</button>
          <button id="senseiTourNextBtn" type="button" class="px-4 py-2 btn-3d btn-3d-matcha text-xs sm:text-sm font-black cursor-pointer">
            ${isLast ? (isEn ? "Let's go! 🥷" : "Los geht's! 🥷") : (isEn ? 'Next →' : 'Weiter →')}
          </button>
        </div>
      </div>
      <div class="flex items-center justify-center gap-1">${dots}</div>
    `;

    // Positionieren (sofort + nach kurzem Layout-Settle)
    positionSpotlightAndCard(stop);
    clearTimeout(introState.repositionTimer);
    introState.repositionTimer = setTimeout(() => positionSpotlightAndCard(stop), 70);

    document.getElementById('senseiTourReplayBtn').addEventListener('click', () => {
      introState.muted = false;
      playIntroClip(stop.id, text, lang);
    });
    document.getElementById('senseiTourSkipBtn').addEventListener('click', () => closeSenseiAll(true));
    document.getElementById('senseiTourPrevBtn').addEventListener('click', () => {
      if (idx === 0) {
        overlay.classList.add('hidden');
        renderStorySlide(STORY_SLIDES.length - 1, true);
      } else {
        renderTourStop(idx - 1);
      }
    });
    document.getElementById('senseiTourNextBtn').addEventListener('click', () => {
      if (isLast) {
        closeSenseiAll(true, true);
      } else {
        renderTourStop(idx + 1);
      }
    });

    playIntroClip(stop.id, text, lang);
  }

  function closeSenseiAll(markDone = true, celebrate = false) {
    stopIntroAudio();
    introState.mode = null;
    const modal = document.getElementById('senseiIntroModal');
    const overlay = document.getElementById('senseiTourOverlay');
    if (modal) modal.classList.add('hidden');
    if (overlay) overlay.classList.add('hidden');
    if (markDone) markIntroCompleted();
    if (celebrate) {
      if (typeof switchTab === 'function') switchTab('tutor');
      if (typeof sfx !== 'undefined' && sfx && typeof sfx.hit === 'function') sfx.hit(4);
      if (typeof triggerFeedback === 'function') {
        triggerFeedback(true, getLang() === 'en' ? '🥷 Ganbare! Welcome to the Dojo!' : '🥷 Ganbare! Willkommen im Dojo!');
      }
    }
  }

  // ==================== ÖFFENTLICHE API ====================

  function openSenseiIntro(opts = {}) {
    ensureIntroDom();
    introState.muted = false;
    if (opts && opts.skipLang) {
      renderStorySlide(0, true);
    } else {
      renderLangPicker();
    }
  }

  function startSenseiTour(startIdx = 0) {
    ensureIntroDom();
    introState.muted = false;
    renderTourStop(startIdx);
  }

  window.openSenseiIntro = openSenseiIntro;
  window.startSenseiTour = startSenseiTour;
  window.closeSenseiIntro = () => closeSenseiAll(true);

  // Resize / Scroll hält Spotlight immer perfekt ausgerichtet
  window.addEventListener('resize', () => {
    if (introState.mode === 'tour') {
      const stop = TOUR_STOPS[introState.index];
      if (stop) positionSpotlightAndCard(stop);
    }
  });

  // Escape schließt sauber
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && introState.mode) {
      closeSenseiAll(true);
    }
  });

  // iOS Back-Swipe schließt zuerst das Intro/Tour-Overlay
  window.addEventListener('popstate', () => {
    if (introState.mode) closeSenseiAll(true);
  });

  // Settings-Buttons & automatischer Erststart
  function bindIntroTriggers() {
    const introBtn = document.getElementById('settingsReplayIntroBtn');
    if (introBtn && !introBtn.dataset.bound) {
      introBtn.dataset.bound = '1';
      introBtn.addEventListener('click', () => openSenseiIntro({ skipLang: false }));
    }
    const tourBtn = document.getElementById('settingsReplayTourBtn');
    if (tourBtn && !tourBtn.dataset.bound) {
      tourBtn.dataset.bound = '1';
      tourBtn.addEventListener('click', () => startSenseiTour(0));
    }

    // Automatischer Start NUR bei echten Neulingen (alles auf 0)
    if (isBrandNewUser()) {
      setTimeout(() => {
        if (!introState.mode && isBrandNewUser()) {
          openSenseiIntro({ skipLang: false });
        }
      }, 280);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindIntroTriggers);
  } else {
    bindIntroTriggers();
  }
})();
