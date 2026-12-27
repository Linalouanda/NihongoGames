    /**
     * ============================================================================
     * 1. iOS VISUAL VIEWPORT LOCK & HELPERS
     * ============================================================================
     */
    let _vvRaf = 0;
    let _lastVvh = 0;
    let _lastVvt = -1;
    let _lastScrollResetAt = 0;
    function syncVisualViewport(allowScrollReset = false) {
      if (_vvRaf) return;
      _vvRaf = requestAnimationFrame(() => {
        _vvRaf = 0;
        const vv = window.visualViewport;
        if (vv) {
          const h = Math.round(vv.height);
          const t = Math.max(0, Math.round(vv.offsetTop));
          if (Math.abs(h - _lastVvh) >= 2) {
            _lastVvh = h;
            document.documentElement.style.setProperty('--vvh', `${h}px`);
          }
          if (Math.abs(t - _lastVvt) >= 2) {
            _lastVvt = t;
            document.documentElement.style.setProperty('--vvt', `${t}px`);
          }
          // Niemals aus einem visualViewport-Scroll-Event heraus window.scrollTo aufrufen (verhindert iOS-Safari-Flimmer-Schleife!)
          if (allowScrollReset && (window.scrollY > 1 || window.scrollX > 1)) {
            const now = Date.now();
            if (now - _lastScrollResetAt > 180) {
              _lastScrollResetAt = now;
              window.scrollTo(0, 0);
            }
          }
        } else {
          const h = Math.round(window.innerHeight);
          if (Math.abs(h - _lastVvh) >= 2) {
            _lastVvh = h;
            document.documentElement.style.setProperty('--vvh', `${h}px`);
          }
          if (_lastVvt !== 0) {
            _lastVvt = 0;
            document.documentElement.style.setProperty('--vvt', '0px');
          }
        }
      });
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => syncVisualViewport(true));
      window.visualViewport.addEventListener('scroll', () => syncVisualViewport(false));
    }
    window.addEventListener('resize', () => syncVisualViewport(true));
    syncVisualViewport(false);

    const $ = id => document.getElementById(id);

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    /**
     * ============================================================================
     * 2. LIVE ROMAJI -> KANA IME ENGINE
     * ============================================================================
     */
    const ROMAJI_MAP = {
      a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
      ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
      ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
      kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ', gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
      sa: 'さ', shi: 'し', si: 'し', su: 'す', se: 'せ', so: 'そ',
      za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
      sha: 'しゃ', sya: 'しゃ', shu: 'しゅ', syu: 'しゅ', sho: 'しょ', syo: 'しょ',
      ja: 'じゃ', jya: 'じゃ', zya: 'じゃ', ju: 'じゅ', jyu: 'じゅ', zyu: 'じゅ', jo: 'じょ', jyo: 'じょ', zyo: 'じょ',
      ta: 'た', chi: 'ち', ti: 'ち', tsu: 'つ', tu: 'つ', te: 'て', to: 'と',
      da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
      cha: 'ちゃ', tya: 'ちゃ', cya: 'ちゃ', chu: 'ちゅ', tyu: 'ちゅ', cyu: 'ちゅ', cho: 'ちょ', tyo: 'ちょ', cyo: 'ちょ',
      na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の', nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
      ha: 'は', hi: 'ひ', fu: 'ふ', hu: 'ふ', he: 'へ', ho: 'ほ',
      ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
      pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
      hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ', bya: 'びゃ', byu: 'びゅ', byo: 'びょ', pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
      ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も', mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
      ya: 'や', yu: 'ゆ', yo: 'よ',
      ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ', rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
      wa: 'わ', wi: 'うぃ', we: 'うぇ', wo: 'を', nn: 'ん', "n'": 'ん',
      xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ', la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
      xtsu: 'っ', ltsu: 'っ', xtu: 'っ', ltu: 'っ', xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ', lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ',
      '-': 'ー'
    };

    const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);

    function convertRomajiStream(rawInput) {
      let output = '';
      let buf = '';
      const lower = rawInput.toLowerCase();
      for (let i = 0; i < lower.length; i++) {
        const ch = lower[i];
        if (!/[a-z'-]/.test(ch)) {
          if (buf === 'n') { output += 'ん'; buf = ''; }
          else if (buf.length > 0) { output += buf; buf = ''; }
          output += ch;
          continue;
        }
        buf += ch;
        if (buf.length === 2 && buf[0] === buf[1] && !VOWELS.has(buf[0]) && buf[0] !== 'n' && buf[0] !== "'" && buf[0] !== '-') {
          output += 'っ';
          buf = buf[1];
          continue;
        }
        if (buf.length === 2 && buf[0] === 'n' && !VOWELS.has(buf[1]) && buf[1] !== 'y' && buf[1] !== 'n' && buf[1] !== "'") {
          output += 'ん';
          buf = buf[1];
          if (ROMAJI_MAP[buf]) { output += ROMAJI_MAP[buf]; buf = ''; }
          continue;
        }
        if (ROMAJI_MAP[buf]) {
          output += ROMAJI_MAP[buf];
          buf = '';
          continue;
        }
        if (buf.length > 4) {
          output += buf[0];
          buf = buf.slice(1);
          if (ROMAJI_MAP[buf]) { output += ROMAJI_MAP[buf]; buf = ''; }
        }
      }
      return { kana: output, buffer: buf };
    }

    function tokenizeKanaWord(kanaStr) {
      const small = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
      const tokens = [];
      for (let i = 0; i < kanaStr.length; i++) {
        const cur = kanaStr[i];
        const nxt = kanaStr[i + 1];
        if (nxt && small.has(nxt)) { tokens.push(cur + nxt); i++; }
        else tokens.push(cur);
      }
      return tokens;
    }

    function normalizeKana(str) {
      return String(str || '').trim().replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
    }

    function kanaToApproxRomaji(kana) {
      const rev = {};
      Object.entries(ROMAJI_MAP).forEach(([r, k]) => { if (!rev[k]) rev[k] = r; });
      const toks = tokenizeKanaWord(normalizeKana(kana));
      let out = '';
      for (let i = 0; i < toks.length; i++) {
        if (toks[i] === 'っ' && toks[i + 1]) {
          const nextR = rev[toks[i + 1]] || '';
          if (nextR) out += nextR[0];
        } else {
          out += rev[toks[i]] || toks[i];
        }
      }
      return out;
    }

    function normalizeKanaWithTrailingN(str) {
      const n = normalizeKana(str);
      return n.endsWith('n') ? n.slice(0, -1) + 'ん' : n;
    }

    function matchesJapaneseAnswer(rawVal, entry) {
      const cleaned = String(rawVal || '').trim();
      if (!cleaned) return false;
      const targetKana = normalizeKana(entry.kana);
      if (normalizeKana(cleaned) === targetKana) return true;
      if (cleaned.endsWith('n') && normalizeKanaWithTrailingN(cleaned) === targetKana) return true;
      if (entry.kanji && cleaned === entry.kanji.trim()) return true;
      return false;
    }

    function matchesJapanesePrefix(rawVal, entry) {
      const cleaned = String(rawVal || '').trim();
      if (!cleaned) return false;
      const targetKana = normalizeKana(entry.kana);
      const normClean = normalizeKana(cleaned);
      if (targetKana.startsWith(normClean)) return true;
      const m = normClean.match(/^([^a-z'-]*)([a-z'-]+)$/);
      if (m) {
        const kanaPrefix = m[1];
        const tail = m[2];
        if (tail === 'n' && targetKana.startsWith(kanaPrefix + 'ん')) return true;
        if (targetKana.startsWith(kanaPrefix)) {
          const rem = targetKana.slice(kanaPrefix.length);
          const remRomaji = kanaToApproxRomaji(rem);
          if (remRomaji.startsWith(tail)) return true;
          if (
            (tail === 's' && rem.startsWith('し')) ||
            (tail === 't' && (rem.startsWith('ち') || rem.startsWith('つ'))) ||
            (tail === 'c' && rem.startsWith('ち')) ||
            (tail === 'f' && rem.startsWith('ふ')) ||
            (tail === 'h' && rem.startsWith('ふ')) ||
            (tail === 'j' && rem.startsWith('じ')) ||
            (tail === 'z' && rem.startsWith('じ')) ||
            (tail === 'n' && rem.startsWith('ん'))
          ) return true;
        }
      }
      if (entry.kanji && entry.kanji.startsWith(cleaned)) return true;
      return false;
    }

    /**
     * ============================================================================
     * 3. STANDARD-DATEN AUS /Applications/Japanese.app (JLPT N5 • 47 × 15er-SETS)
     * ============================================================================
     */
        const DEFAULT_LISTS = ["JLPT N5 • Set 01", "JLPT N5 • Set 02", "JLPT N5 • Set 03", "JLPT N5 • Set 04", "JLPT N5 • Set 05", "JLPT N5 • Set 06", "JLPT N5 • Set 07", "JLPT N5 • Set 08", "JLPT N5 • Set 09", "JLPT N5 • Set 10", "JLPT N5 • Set 11", "JLPT N5 • Set 12", "JLPT N5 • Set 13", "JLPT N5 • Set 14", "JLPT N5 • Set 15", "JLPT N5 • Set 16", "JLPT N5 • Set 17", "JLPT N5 • Set 18", "JLPT N5 • Set 19", "JLPT N5 • Set 20", "JLPT N5 • Set 21", "JLPT N5 • Set 22", "JLPT N5 • Set 23", "JLPT N5 • Set 24", "JLPT N5 • Set 25", "JLPT N5 • Set 26", "JLPT N5 • Set 27", "JLPT N5 • Set 28", "JLPT N5 • Set 29", "JLPT N5 • Set 30", "JLPT N5 • Set 31", "JLPT N5 • Set 32", "JLPT N5 • Set 33", "JLPT N5 • Set 34", "JLPT N5 • Set 35", "JLPT N5 • Set 36", "JLPT N5 • Set 37", "JLPT N5 • Set 38", "JLPT N5 • Set 39", "JLPT N5 • Set 40", "JLPT N5 • Set 41", "JLPT N5 • Set 42", "JLPT N5 • Set 43", "JLPT N5 • Set 44", "JLPT N5 • Set 45", "JLPT N5 • Set 46", "JLPT N5 • Set 47"];
    const BUILTIN_ENTRIES_RAW = [["わたし","私","ich (Standard)","I, me (standard)","🙋","Wer da? Ich bin's!","わたし / わたくし / シ"],["いう","言う","sagen","to say","🗣️","I-u, was willst du damit sagen?","いう / こと / ゲン"],["ひと","人","Mensch, Person (neutral)","person, human","🧍","Ein Hit-Typ, ein echter Mensch!","ひと / 〜り / 〜と"],["よい","良い","gut (Standard, i-Adj.)","good (standard, i-adj.)","👍✨","Jo, i find das richtig gut!","よい / リョウ"],["いく","行く","gehen","to go","🚶","Ich geh mal los!","いく / ゆく / コウ"],["みる","見る","sehen, schauen","to see, look","👀","Mir ruhigen Blicks was ansehen!","みる / ケン"],["もの","物","Ding, Sache","thing, object","📦","Ein einzelnes Ding in Mono-Optik!","もの / ブツ / モツ"],["くる","来る","kommen","to come","🏃💨","Kuck ruhig her, ich komm schon!","くる / きたる / ライ"],["とき","時","Zeitpunkt, als / während","time (point), when","⏰","Tick-tack macht die Uhr der Zeit!","とき / 〜どき / ジ"],["じぶん","自分","ich selbst (eigen)","myself, oneself","🪞","Ich bin's, mein eigenes Ich-Bündel!","自: みずから / ジ • 分: わける / ブン"],["いえ","家","Haus, Zuhause","house, home","🏠","I-e, mein trautes Heim, mein Haus!","いえ / や / うち"],["なか","中","innen, Mitte","inside, middle","📥","Ganz nackig steckt's mittendrin!","なか / うち / あたる"],["しごと","仕事","Arbeit, Job","work, job","💼","Schick Otto endlich zur Arbeit!","仕: つかえる / シ • 事: こと / ジ"],["たち","達","Plural-Suffix (z. B. 私たち)","plural suffix (e.g. we/friends)","👥","Tatsächlich kommen wir alle zusammen!","〜たち / タツ"],["もつ","持つ","halten, haben","to hold, carry","🤲","Mit Muckis hält man das fest!","もつ / ジ"],["より","","als, von","than, from","⚖️","Jo, riecht besser als vorher!",""],["ほん","本","Buch","book","📖","Honig klebt auf meinem dicken Buch!","ホン / もと"],["くるま","車","Auto (Alltag)","car (everyday)","🚗","Kurv ma mit dem Auto rum!","くるま / シャ"],["まえ","前","vor, vorne","in front, before","⬆️","Mäh den Rasen vorn vor der Tür!","まえ / ゼン"],["いま","今","jetzt","now","👇⌚","Immer nur genau jetzt in diesem Moment!","いま / コン / キン"],["すき","好き","mögen, beliebt","liked, favorite","❤️","Süßes Kichern, weil ich dich mag!","このむ / すく / コウ"],["あたらしい","新しい","neu","new, fresh","🆕✨","Ah, tara, schick und brandneu!","あたらしい / あらた / シン"],["もんだい","問題","Problem, Prüfungsaufgabe","problem, test question","❓","Am Montag gibt's direkt ein Problem!","問: とう / モン • 題: ダイ"],["こども","子供","Kind","child","🧒","Komm doch mal her, kleines Kind!","子: こ / シ • 供: そなえる / キョウ"],["ところ","所","Ort, Platz","place","📍","Top Korridor, ein super Ort!","ところ / ショ"],["とる","取る","nehmen","to take","🤏","Tor auf und einfach nehmen!","とる / シュ"],["しる","知る","wissen, kennen","to know","💡","Schier unglaublich, was der alles weiß!","しる / チ"],["ちち","父","(mein) Vater (bescheiden)","my father (humble)","👨","Schick, schick macht sich der Vater!","ちち / フ"],["かう","買う","kaufen","to buy","🛒","Kauf es schnell, bevor's weg ist!","かう / バイ"],["おとこ","男","Mann, männlich","man, male","🧔","Otto kocht heute als echter Mann!","おとこ / お / ダン"],["へや","部屋","Zimmer","room","🛋️","Hey ja, mein eigenes Zimmer!","部: ブ • 屋: や / オク"],["みな","皆","alle (neutral)","all, everyone (plain)","👥","Mit-einander sind wir alle da!","みな / カイ"],["きく","聞く","hören, fragen","to hear, ask","👂","Kiek uff und hör gut zu!","きく / ブン"],["なに","何","was","what","❔","Na nie gehört: Was denn?","なに / なん / カ"],["じかん","時間","Zeit (Dauer), Stunde","time (duration), hour","⏳","Tick-an, die Stunde Zeit läuft!","時: とき / ジ • 間: あいだ / カン"],["でる","出る","hinausgehen","to leave, exit","🚪🚶","Der ruft schon, ich geh raus!","でる / だす / シュツ"],["あう","会う","treffen","to meet","🤝","Au ja, lass uns treffen!","あう / カイ"],["きょう","今日","heute","today","📅","Kühler Morgen genau heute!","今: いま / コン • 日: ひ / ニチ"],["かいしゃ","会社","Firma","company","🏢","Kein Schatten in der großen Firma!","会: あう / カイ • 社: やしろ / シャ"],["とし","年","Jahr","year","🗓️","Torten-Schicht für jedes neue Jahr!","とし / ネン"],["もう","","schon, bald","already, soon","⏱️","Morgen? Nein, schon jetzt!",""],["かた","方","Person (höflich), Richtung","person (polite), direction","🧭","Auf der Karte die richtige Richtung!","かた / 〜がた / ホウ"],["つくる","作る","herstellen, bauen","to make, create","🔨","Zuck-ruck selbst gemacht!","つくる / サク"],["おく","置く","stellen, legen","to put, place","📥","Ok, uff den Tisch gestellt!","おく / チ"],["つかう","使う","benutzen","to use","🛠️","Zu kaufen und gleich benutzen!","つかう / シ"],["はなし","話","Gespräch, Story","talk, story","💬","Ha, na sicher hör ich deine Geschichte!","はなし / はなす / ワ"],["かく","書く","schreiben","to write","✍️","Krakel, krakel, ich schreib mal!","かく / ショ"],["えいご","英語","Englisch","English","🇬🇧","Ein Ego spricht fließend Englisch!","英: エイ • 語: かたる / ゴ"],["いぬ","犬","Hund","dog","🐶","I nu bellt der Hund!","いぬ / ケン"],["みず","水","Wasser","water","💧","Mit Zucker schmeckt das Wasser süß!","みず / スイ"],["うえ","上","oben, über","above, up","⬆️","Uh, eh ganz weit oben!","うえ / うわ〜 / かみ"],["せんせい","先生","Lehrer","teacher","👩‍🏫","Sehn Se, der Lehrer erklärt's!","先: さき / セン • 生: いきる / セイ"],["よむ","読む","lesen","to read","📚","Jo, muss ich noch lesen!","よむ / ドク"],["がっこう","学校","Schule","school","🏫","Gackern auf dem Schulhof in der Schule!","学: まなぶ / ガク • 校: コウ"],["たべる","食べる","essen (Verb)","to eat (verb)","🍽️","An der Tafel wird gegessen!","くう / たべる / ショク"],["でも","","aber (gesprochen)","but (spoken)","🤔","Der Motor läuft, aber nur langsam!",""],["まち","町","Stadt","town","🏘️","Mach ich einen Bummel durch die Stadt!","まち / チョウ"],["おおきな","大きな","groß (+ Nomen)","big (pre-noun)","🐘","Oh, Kinder, ist das riesengroß!","おおきい / ダイ"],["あと","後","danach, später (Zeit)","after, later","🔙","Atemlos hinterher, immer danach!","あと / のち / うしろ"],["はは","母","(meine) Mutter (bescheiden)","my mother (humble)","👩","Haha lacht die liebe Mutter!","はは / も / ボ"],["ことば","言葉","Wort, Sprache","word, language","🗨️","Koffer voller Worte und Sprache!","言: いう / ゲン • 葉: は / ヨウ"],["くに","国","Land","country","🗺️","Kunde aus einem fernen Land!","くに / コク"],["はなす","話す","sprechen","to speak","🗣️","Ha, na supi, lass uns sprechen!","はなす / はなし / ワ"],["おおい","多い","zahlreich, viel (i-Adj.)","many, numerous (i-adj.)","🔢","Oje, das sind aber viele!","おおい / タ"],["おかね","お金","Geld","money","💰","Oh, keine Knete, kein Geld mehr!","かね / かな〜 / キン"],["たいへん","大変","sehr anstrengend, hart","very tough, exhausting","😰","Total heiße Nummer, echt hart!","大: おおきい / ダイ • 変: かわる / ヘン"],["あげる","上げる","heben, geben","to raise, give","🙌","Arme hoch, alles heben!","うえ / うわ〜 / ジョウ"],["すむ","住む","wohnen","to live, reside","🏡","Summend im eigenen Heim wohnen!","すむ / ジュウ"],["あめ","雨","Regen","rain","🌧️","Am Ende braucht man beim Regen einen Schirm!","あめ / あま〜 / 〜さめ"],["きのう","昨日","gestern","yesterday","⏮️","Im Kino war ich doch gestern!","昨: サク • 日: ひ / ニチ"],["あるく","歩く","zu Fuß gehen","to walk","🥾","Auf ruhigen Wegen zu Fuß gehen!","あるく / あゆむ / ホ"],["てがみ","手紙","Brief","letter","✉️","Tee-Garnitur und ein Brief dazu!","手: て / シュ • 紙: かみ / シ"],["ふね","船","Schiff, Boot","ship, boat","⛵","Full speed voraus auf dem Schiff!","ふね / ふな〜 / セン"],["あした","明日","morgen (nächster Tag)","tomorrow","🌅","Ach, Schiet, das mach ich erst morgen!","明: あかるい / メイ • 日: ひ / ニチ"],["はたらく","働く","arbeiten (allg., Verb)","to work (general)","👷","Hart rackern beim Arbeiten!","はたらく / ドウ"],["のむ","飲む","trinken","to drink","🥤","Noch 'n Schluck trinken, mmmh!","のむ / イン"],["バス","","Bus","bus","🚌","Passt genau: Ich nehm den Bus!",""],["たかい","高い","hoch, teuer","high, expensive","🏔️","Totaler Kai-Preis, ganz schön hoch und teuer!","たかい / 〜だか / コウ"],["ひ","日","Tag, Sonne","day, sun","☀️","Hi Sonne, was für ein schöner Tag!","ひ / 〜び / 〜か"],["すこし","少し","ein wenig (neutral)","a little (neutral)","🤏","Ein Stückchen Schoki, nur ein wenig!","すくない / すこし / ショウ"],["おわる","終わる","enden","to finish, end","🏁","Oh wahrhaftig, schon zu Ende!","おわる / つい / シュウ"],["しぬ","死ぬ","sterben","to die","💀","Schier aus, am Ende sterben!","シ"],["て","手","Hand","hand","✋","Tee hält man warm in der Hand!","て / た〜 / シュ"],["でんわ","電話","Telefon","phone","📞","Denn wa? Ruf an per Telefon!","電: デン • 話: はなす / ワ"],["だす","出す","herausholen","to take out","📤","Das sucht man und holt es raus!","でる / だす / シュツ"],["め","目","Auge","eye","👁️","Mecker nicht, schau mit dem Auge!","め / ま〜 / モク"],["がくせい","学生","Student","student","🎓","Ganz ausgeschlafen ist der Student!","学: まなぶ / ガク • 生: いきる / セイ"],["べんきょう","勉強","Lernen, Studium (Nomen)","study (noun)","📝","Ben büffelt am Bank-Tisch fürs Lernen!","勉: つとめる / ベン • 強: つよい / キョウ"],["かわ","川","Fluss (Standard)","river (standard)","🏞️","Kajak fahren auf dem Fluss!","かわ / セン"],["いちばん","一番","Nummer eins","number one","🥇","Ich bin die Nummer eins!","一: ひと〜 / イチ • 番: バン"],["かお","顔","Gesicht","face","😊","Kakao klebt im ganzen Gesicht!","かお / ガン"],["いれる","入れる","hineintun","to put in","📥","Irre rein damit, einfach hineintun!","いる / はいる / ニュウ"],["いしゃ","医者","Arzt","doctor","🩺","I-scha, ab zum Arzt!","医: イ • 者: もの / シャ"],["みち","道","Weg, Straße","road, street","🛣️","Mit Chi findet man den rechten Weg!","みち / ドウ / トウ"],["ひこうき","飛行機","Flugzeug","airplane","✈️","High im Cockpit fliegt das Flugzeug!","飛: とぶ / ヒ • 行: いく / コウ • 機: はた / キ"],["き","木","Baum, Holz","tree, wood","🌳","Kiefer ist ein hoher Baum!","き / こ〜 / ボク"],["もっと","","mehr","more","➕","Mein Motto lautet: immer mehr!",""],["わるい","悪い","schlecht (allg.)","bad (general)","👎","War ruhig mal besser, echt schlecht!","わるい / あし / アク"],["だいがく","大学","Universität","university","🏛️🎓","Da gibt's kluge Köpfe an der Uni!","大: おおきい / ダイ • 学: まなぶ / ガク"],["おしえる","教える","lehren, erklären","to teach, explain","🧑‍🏫","Oh schier endlos lehren und erklären!","おしえる / おそわる / キョウ"],["わかい","若い","jung","young","🌱","Wach und kaiserstark, weil noch jung!","わかい / ジャク"],["ほしい","欲しい","gewünscht","wanted, desired","🤩","Ho, schick, das will ich haben!","ほっする / ほしい / ヨク"],["のる","乗る","einsteigen","to get on","🚉","Nur ruhig einsteigen und mitfahren!","のる / ジョウ"],["きる","着る","anziehen","to wear","👕","Kitzel-weichen Pulli anziehen!","きる / つく / チャク"],["ながい","長い","lang","long","📏","Na geil, die Schlange ist ja ewig lang!","ながい / おさ / チョウ"],["みせ","店","Laden, Geschäft","shop, store","🏪","Miese Preise gibt's in diesem Laden nicht!","みせ / たな / テン"],["どんな","","was für ein","what kind of","🧐","Donnerwetter, was für ein Ding ist das?",""],["びょうき","病気","Krankheit","illness","🤒","Bio-Tee hilft gegen jede Krankheit!","病: やむ / ビョウ • 気: キ"],["けっこん","結婚","Heirat, Ehe","marriage","💍","Keck vor den Altar zur Heirat!","結: むすぶ / ケツ • 婚: コン"],["せいと","生徒","Schüler","pupil, student","🎒","Seit Oktober sitzt der Schüler hier!","生: いきる / セイ • 徒: ト"],["あたま","頭","Kopf","head","🧠","Atme mal tief durch im klugen Kopf!","あたま / かしら / トウ"],["はしる","走る","laufen, rennen","to run","🏃","Hastig und schnell rennen!","はしる / ソウ"],["わすれる","忘れる","vergessen","to forget","🫥","Was war das noch? Total vergessen!","わすれる / ボウ"],["たつ","立つ","stehen","to stand","🧍","Tat-kräftig aufstehen und stehen!","たつ / たて〜 / リツ"],["ひとつ","一つ","ein Stück (Zählung)","one (object counter)","1️⃣","Hier tut's genau ein Stück!","ひと〜 / イチ"],["むずかしい","難しい","schwierig","difficult","🧩","Muss zu kauen geben, echt schwierig!","かたい / むずかしい / ナン"],["つぎ","次","nächster","next","⏭️","Zügig weiter zum nächsten Punkt!","つぎ / つぐ / ジ"],["パーティー","","Party","party","🎉","Party-Stimmung bis spät in die Nacht!",""],["おなじ","同じ","gleich, identisch","same, identical","👯","Oh na klar, sieht genau gleich aus!","おなじ / ドウ"],["すわる","座る","sitzen","to sit","🪑","Super war Ruhe beim Sitzen!","すわる / ザ"],["ふるい","古い","alt","old","🏺","Früh und verstaubt, ziemlich alt!","ふるい / コ"],["テレビ","","Fernseher","TV","📺","Tele-Bild flimmert auf dem Fernseher!",""],["ドア","","Tür (westlich, Katakana)","door (Western, Katakana)","🚪","Da offen, geh durch die Tür!",""],["なまえ","名前","Name","name","🏷️","Na, mein Name steht doch drauf!","名: な / メイ • 前: まえ / ゼン"],["ねこ","猫","Katze","cat","🐱","Neckisch schnurrt die Katze!","ねこ / ビョウ"],["ほか","他","andere","other","👉","Hockt da noch eine andere Person?","タ / ほか"],["えき","駅","Bahnhof","station","🚉","An der Ecke wartet der Bahnhof!","エキ"],["ふん","分","Minute, Teil","minute, part","⏱️","Fünf Minuten sind im Nu vorbei!","フン / ブン / わける"],["はな","花","Blume","flower","🌸","Hannah pflückt eine bunte Blume!","はな / カ / ケ"],["かぜ","風","Wind","wind","💨","Kalt zieht der starke Wind!","かぜ / かざ〜 / フウ"],["ちいさな","小さな","klein (+ Nomen)","small (pre-noun)","🐭","Zierlich und winzig klein!","ちいさい / こ〜 / ショウ"],["ホテル","","Hotel","hotel","🏨","Hoch hinaus im schicken Hotel!",""],["ころ","頃","ungefähre Zeit, gegen","around (time), about","🕰️","Im Korridor war es ungefähr diese Zeit!","ころ / ごろ / ケイ"],["えいが","映画","Kinofilm","movie, film","🎬","Ein gigantischer Film im Kino!","映: うつる / エイ • 画: えがく / ガ"],["かぞく","家族","Familie (Personen)","family (members)","👨‍👩‍👧‍👦","Kaffee zu Kuchen mit der ganzen Familie!","家: いえ / カ • 族: ゾク"],["ゆうめい","有名","berühmt","famous","🌟","You may know him, er ist weltberühmt!","有: ある / ユウ • 名: な / メイ"],["とり","鳥","Vogel","bird","🐦","Trällert hoch oben als kleiner Vogel!","とり / チョウ"],["からだ","体","Körper","body","🧍‍♂️","Karate trainiert den ganzen Körper!","からだ / タイ / テイ"],["まつ","待つ","warten","to wait","⌛","Mach zu, ich muss hier warten!","まつ / タイ"],["しんぶん","新聞","Zeitung","newspaper","📰","„Schön bunt“ gedruckt ist die neue Zeitung!","新: あたらしい / シン • 聞: きく / ブン"],["つま","妻","(meine) Ehefrau (bescheiden)","my wife (humble)","👰‍♀️💍","„Zu ma(iner)“ Ehefrau geh ich heim!","つま / サイ"],["でかける","出かける","ausgehen (rausgehen)","to go out","🚪🚶","Decke weglegen und endlich ausgehen!","でる / だす / シュツ"],["よる","夜","Nacht (allg.)","night (general)","🌙✨","„Yo, ruh“ dich aus, es ist tiefe Nacht!","よる / よ / ヤ"],["かえる","帰る","heimkehren","to return home","🏠🚶","„Kehr“ um und komm schnell heim!","かえる / キ"],["おんなのこ","女の子","Mädchen","girl, daughter","👧🎀","„Oh na, no komm“ her, kleines Mädchen!","女: おんな / ジョ • 子: こ / シ"],["やま","山","Berg","mountain","⛰️🏔️","„Ja mal“ rauf auf den hohen Berg!","やま / サン / セン"],["どうぶつ","動物","Tier","animal","🐾🦊","„Du putzt“ heute das niedliche Tier!","動: うごく / ドウ • 物: もの / ブツ"],["ねる","寝る","schlafen","to sleep","🛌💤","„Ne Ruh“ will ich jetzt zum Schlafen!","ねる / シン"],["ひとり","一人","allein","one person","🧍☝️","Hier tobt nur eine Person ganz allein!","一: ひと〜 / イチ • 人: ひと / ジン"],["りょこう","旅行","Reise","travel, trip","✈️🧳","„Rio, komm“ mit auf die große Reise!","旅: たび / リョ • 行: いく / コウ"],["ぜんぶ","全部","alles","all, entire","💯🌐","Zehn Buden leer gekauft, einfach alles!","全: まったく / ゼン • 部: ブ"],["おんがく","音楽","Musik","music","🎵🎶","Geht der Ton „on“, beginnt die Musik!","音: おと / オン • 楽: たのしい / ガク"],["りょうしん","両親","Eltern","parents","👨‍👩‍👧","„Rio schien“ auch den beiden Eltern toll!","両: リョウ • 親: おや / シン"],["あし","足","Fuß, Bein","leg, foot","🦶🦵","„Atschi!“, voll auf den Fuß getreten!","あし / たりる / ソク"],["はじまる","始まる","beginnen","to begin","🎬▶️","„Ha, schieb mal“ an, jetzt beginnt es!","はじめる / シ"],["たのしい","楽しい","spaßig","fun, enjoyable","🎉😄","„Tante schrie“ vor Freude, so spaßig war's!","たのしい / ガク"],["ふたり","二人","zu zweit","two people","🧑‍🤝‍🧑✌️","Das Futter teilen wir heute zu zweit!","二: ふた / ニ • 人: ひと / ジン"],["つよい","強い","stark","strong","💪⚡","„Zwei“ Tonnen hebt er, so stark ist er!","つよい / しいる / キョウ"],["した","下","unten","below, down","⬇️👇","„Schieb da“ die Kiste nach unten!","した / しも / もと"],["こえ","声","Stimme","voice","🗣️🎤","Wie eine „Kuh, eh“ mit lauter Stimme!","こえ / こわ〜 / セイ"],["え","絵","Bild","picture, drawing","🖼️🎨","„Eh!“, schau dir dieses schöne Bild an!","エ / カイ"],["くすり","薬","Medizin","medicine","💊🩺","„Kur“ mit Sirup ist die beste Medizin!","くすり / ヤク"],["ふく","服","Kleidung","clothing","👕👗","Fesch und kurz sitzt die neue Kleidung!","フク"],["ことし","今年","dieses Jahr","this year","📅✨","„Komm, Toshi“, dieses Jahr wird großartig!","今: いま / コン • 年: とし / ネン"],["みせる","見せる","zeigen (etw. herzeigen)","to show sth.","👀👉","„Mir sehr“ genau musst du das zeigen!","みる / ケン"],["はやい","早い","früh, schnell","fast, early","⚡⏰","„Ha, eilig!“, heute bist du früh und schnell!","はやい / ソウ"],["そら","空","Himmel, leer","sky, empty","☁️🌌","„So randlos“ blau spannt sich der Himmel!","そら / あく / から"],["けいかん","警官","Polizist (sachlich)","police officer (formal)","👮🚨","„Keiner kann“ fliehen, wenn der Polizist kommt!","警: いましめる / ケイ • 官: カン"],["いみ","意味","Bedeutung","meaning","💡📖","„Immanent“ wichtig ist die genaue Bedeutung!","意: イ • 味: あじ / ミ"],["はいる","入る","eintreten","to enter","🚪🚶","„Hi, ruf“ ich fröhlich und trete ein!","いる / はいる / ニュウ"],["ちかく","近く","Nähe","near, vicinity","📍🏠","„Schick, Kuckuck!“, der wohnt in der Nähe!","ちかい / キン"],["とぶ","飛ぶ","fliegen","to fly","🕊️✈️","„Tobe“ durch die Wolken und flieg los!","とぶ / ヒ"],["ともだち","友達","Freund","friend","🤝😊","„Tom, oh da chillst“ du mit deinem Freund!","友: とも / ユウ • 達: 〜たち / タツ"],["おもしろい","面白い","interessant","interesting, funny","🤔😄","„Oma schrie oi!“, so interessant und lustig!","面: おも / メン • 白: しろ / ハク"],["うみ","海","Meer","sea, ocean","🌊🐚","„Um mich“ herum glitzert das weite Meer!","うみ / カイ"],["いそがしい","忙しい","beschäftigt","busy","🏃📋","„Ich so gar nie“ frei, weil immer beschäftigt!","いそがしい / ボウ"],["あに","兄","(mein) älterer Bruder","my older brother (humble)","👦💪","„An ihm“ schaut man auf, dem älteren Bruder!","あに / ケイ / キョウ"],["クラス","","Klasse","class","🏫👩‍🏫","Klingt fast genau wie „Klasse“!",""],["なつ","夏","Sommer","summer","☀️🏖️","„Nass zu“ baden macht im Sommer Spaß!","なつ / カ / ゲ"],["よぶ","呼ぶ","rufen (Person)","to call (a person)","📣🗣️","„Jo, Bub!“, man muss ihn laut rufen!","よぶ / コ"],["くつ","靴","Schuhe","shoes","👟👞","„Kurz zu“-binden und rein in die Schuhe!","くつ / カ"],["くらい","位","ungefähr (Menge), Rang","approximately (amount), rank","🏆📏","„Kurz reihen“ nach Rang – oder ungefähr so!","くらい / イ"],["ゆき","雪","Schnee","snow","❄️⛄","„Juchhu, Ski!“ fahren im frischen Schnee!","ゆき / セツ"],["まいにち","毎日","jeden Tag","every day","📅🔄","„Mein ich“ mache das wirklich jeden Tag!","毎: ごと / マイ • 日: ひ / ニチ"],["コーヒー","","Kaffee","coffee","☕🤎","Klingt genau wie „Coffee“ für Kaffee!",""],["テーブル","","Tisch","table","🪑🍽️","Direkt vom englischen „table“ für Tisch!",""],["ときどき","時々","manchmal","sometimes","⏳🤔","„Tick-tack“, manchmal schlägt die Uhr eben so!","とき / 〜どき / ジ"],["にわ","庭","Garten","garden, yard","🌻🌿","„Nie war“ der ganze Garten schöner gemäht!","にわ / テイ"],["おきる","起きる","aufstehen","to get up","⏰🛌","„Okay, runter“ aus dem Bett und aufstehen!","おきる / おこす / キ"],["さむい","寒い","kalt (Wetter)","cold (weather)","🥶❄️","„Saumäßig“ kalt ist es heute draußen!","さむい / カン"],["ほんとう","本当","Wahrheit, echt","truth, real","💯✅","„Hohn? Toll!“, nein, das ist echt wahr!","本: もと / ホン • 当: あたる / トウ"],["りょうり","料理","Kochen, Gericht","cooking, cuisine","🍳🍲","„Rio-Reis“ wird jetzt fein gekocht!","料: リョウ • 理: ことわり / リ"],["うる","売る","verkaufen","to sell","🏷️💰","„Uhr, uralt“ – die will ich heute verkaufen!","うる / バイ"],["こんな","","solch ein","such, like this","👉✨","„Konnte na“ so was: genau solch ein Teil!",""],["ごご","午後","Nachmittag","afternoon, p.m.","🌤️🕒","Nach dem Mittag heißt es „go-go!“ am Nachmittag!","午: うま / ゴ • 後: のち / ゴ"],["あさ","朝","Morgen (Tageszeit)","morning","🌅☕","„Ah, sanft“ erwacht die Welt am Morgen!","あさ / チョウ"],["さかな","魚","Fisch","fish","🐟🐠","„Sack voll nasser“ Fisch vom Markt!","さかな / うお / 〜ざかな"],["たてもの","建物","Gebäude","building","🏢🏛️","„Tante Moni“ steht vor dem hohen Gebäude!","建: たてる / ケン • 物: もの / ブツ"],["はじめて","初めて","zum ersten Mal","for the first time","🌟1️⃣","„Ha, schimmerte“ zum ersten Mal vor mir!","はじめ / はつ / ショ"],["うたう","歌う","singen","to sing","🎤🎶","„Uta, und“ du fängst gleich an zu singen!","うた / カ"],["に","二","zwei","two","2️⃣✌️","Nie allein, immer schön zu zweit!","ニ / ふた"],["じてんしゃ","自転車","Fahrrad","bicycle","🚲💨","„Zieht denn da“ einer am Fahrrad?!","自: みずから / ジ • 転: ころがる / テン • 車: くるま / シャ"],["つき","月","Mond, Monat","moon, month","🌙🗓️","„Zucki“ leuchtet der Mond jeden Monat!","つき / ゲツ / ガツ"],["たのむ","頼む","bitten","to request, ask","🙏💬","„Tante, o muss“ ich dich herzlich bitten!","たのむ / たよる / ライ"],["じしょ","辞書","Wörterbuch (modern)","dictionary (modern)","📖🔍","„Die Show“ der Wörter steht im Wörterbuch!","辞: やめる / ジ • 書: かく / ショ"],["とけい","時計","Uhr","clock, watch","⌚🕰️","„Tick-ei“, schau schnell auf die Uhr!","時: とき / ジ • 計: はかる / ケイ"],["おりる","降りる","aussteigen","to get off","🚌⬇️","„Oh, riesel!“ – hier müssen wir aussteigen!","おりる / ふる / コウ"],["ぎんこう","銀行","Bank","bank","🏦💰","„Ging kaufen“, vorher Geld holen bei der Bank!","銀: ギン • 行: いく / コウ"],["でんしゃ","電車","Zug, S-Bahn","train","🚆⚡","„Denn schau“, wie schnell der Zug fährt!","電: デン • 車: くるま / シャ"],["はし","橋","Brücke","bridge","🌉🚶","„Ha, schief!“ führt der Weg über die Brücke!","はし / キョウ"],["てんき","天気","Wetter","weather","☀️🌧️","„Denk ich“ an Sonne oder Regen beim Wetter?","天: あめ / テン • 気: キ"],["おおきい","大きい","groß (i-Adjektiv)","big, large (i-adj.)","🐘📏","„Oh, kiek“ mal, wie riesig groß das ist!","おおきい / ダイ"],["わたる","渡る","überqueren","to cross over","🚶🌉","„Wate ruhig“ durch, um ihn zu überqueren!","わたる / ト"],["くち","口","Mund","mouth","👄😮","„Kuss-chi“ gibt's direkt auf den Mund!","くち / コウ / ク"],["ニュース","","Nachrichten","news","📺📰","Klingt direkt wie die englischen „News“!",""],["こうえん","公園","Park","park","🌳🏞️","„Kuh-Enten“ watscheln gemütlich durch den Park!","公: おおやけ / コウ • 園: その / エン"],["あつい","暑い","heiß (Wetter)","hot (weather)","🥵☀️","„Ah, zu intensiv“ brennt die Sonne, mir ist heiß!","あつい / ショ"],["そと","外","draußen","outside","🚪🌳","„So toll“ spielt es sich heute draußen!","そと / ほか / はずす"],["あね","姉","(meine) ältere Schwester","my older sister (humble)","👧💐","„Anne“ heißt meine liebe ältere Schwester!","あね / シ"],["こまる","困る","in Not sein","to be troubled","😰💦","„Komm mal runter!“, ich bin völlig in Not!","こまる / コン"],["いもうと","妹","jüngere Schwester","younger sister","👧🧸","„Im Auto“ sitzt meine kleine jüngere Schwester!","いもうと / マイ"],["しゃしん","写真","Foto","photo, picture","📷🖼️","„Schau schick“, lächeln fürs schöne Foto!","写: うつす / シャ • 真: ま / シン"],["らいしゅう","来週","nächste Woche","next week","📅➡️","„Reise-Schuh“ schnür ich erst nächste Woche!","来: くる / ライ • 週: シュウ"],["まど","窓","Fenster","window","🪟☀️","„Mach doch“ mal das Fenster weit auf!","まど / ソウ"],["じゅぎょう","授業","Unterricht","lesson, class","🧑‍🏫📚","„Juhu, jo!“ gleich startet der Unterricht!","授: さずける / ジュ • 業: わざ / ギョウ"],["どうぞ","","bitte sehr","please, go ahead","🤲😊","„Da so“, bedien dich, bitte sehr!",""],["ふゆ","冬","Winter","winter","⛄🧣","„Pfui, ungemütlich“, schon wieder kalter Winter!","ふゆ / トウ"],["おや","親","Elternteil","parent","👨‍👧👩‍👦","„Oh ja!“, das sagt mein Elternteil ständig!","おや / したしい / シン"],["じょうず","上手","geschickt, gut in etw.","skilled, good at","🌟👏","„Jo, super!“, das machst du richtig geschickt!","上: うえ / ジョウ • 手: て / シュ"],["およぐ","泳ぐ","schwimmen","to swim","🏊‍♂️💦","„Oh, joggen“ im Wasser heißt schwimmen!","およぐ / エイ"],["びょういん","病院","Krankenhaus","hospital","🏥🚑","„Bei Aua“ fährt man schnell ins Krankenhaus!","病: やむ / ビョウ • 院: イン"],["たまご","卵","Ei","egg","🥚🍳","Das „Tamagotchi“ schlüpft aus einem Ei!","たまご / ラン"],["つく","着く","ankommen","to arrive","🏁🚉","„Zug, und“ schon sind wir angekommen!","きる / つく / チャク"],["おぼえる","覚える","sich merken","to memorize","🧠📝","„Oh, Bohrer!“ ins Hirn, um sich's zu merken!","おぼえる / さます / カク"],["ひろい","広い","breit, geräumig (Raum)","wide, spacious","🏞️↔️","„Hier räumig“ und unendlich weit!","ひろい / コウ"],["おそい","遅い","spät, langsam (i-Adj.)","late, slow (i-adj.)","🐢⏰","„Oh, so eine“ Trödelei, viel zu langsam und spät!","おくれる / おそい / チ"],["つくえ","机","Schreibtisch","desk, table","🪑💻","„Zu kühl“ ist die Platte am Schreibtisch!","つくえ / キ"],["おんな","女","Frau","woman, female","👩✨","„Oma, na“ klar, jede Frau wird mal weise!","おんな / め / ジョ"],["じどうしゃ","自動車","Automobil (formell)","automobile (formal)","🚗💨","„Zieh doch scharf“ das Lenkrad im Auto!","自: みずから / ジ • 動: うごく / ドウ • 車: くるま / シャ"],["しつもん","質問","Frage (die man stellt)","question (to ask)","❓🙋","„Schieß mal“ los mit deiner Frage!","質: シツ • 問: とう / モン"],["むら","村","Dorf","village","🏡🌾","„Muh!“ ruft die Kuh mitten im kleinen Dorf!","むら / ソン"],["きる","切る","schneiden","to cut","✂️🔪","Klingt fast wie „kill“, einmal sauber schneiden!","きる / セツ"],["とまる","止まる","anhalten","to stop","🛑✋","„Tom, mal ruhig“ stehen bleiben und anhalten!","とまる / やめる / シ"],["かりる","借りる","ausleihen","to borrow","🤝📚","„Kann ich ruhig“ mir dein Buch kurz ausleihen?","かりる / シャク"],["けさ","今朝","heute Morgen","this morning","🌅☕","„Käse“ lag schon heute Morgen auf dem Brot!","今: いま / コン • 朝: あさ / チョウ"],["うた","歌","Lied","song","🎵🎤","„Uta“ singt ihr allerliebstes Lied!","うた / カ"],["おもい","重い","schwer","heavy","🏋️🪨","„Oh moi!“, ist dieser Koffer aber schwer!","え / おもい / ジュウ"],["あかい","赤い","rot (i-Adj.)","red (i-adj.)","🔴❤️","„Acker-Ei“ oder Tomate, leuchtend rot!","あか / セキ"],["すくない","少ない","wenig","few, little","🤏💧","„Such, und nein!“, es ist kaum noch wenig da!","すくない / すこし / ショウ"],["いたい","痛い","schmerzhaft","painful, sore","🤕💥","„Ih, das tut aich“ weh, wie schmerzhaft!","いたい / ツウ"],["ゆっくり","","langsam, gemächlich (Adv.)","slowly, leisurely (adv.)","🐢☕","„Juckt kurz? Nie!“, mach ganz langsam und ruhig!",""],["にく","肉","Fleisch","meat","🥩🍖","Nie Kuh auf dem Grill ohne saftiges Fleisch!","ニク"],["おとうと","弟","jüngerer Bruder","younger brother","👦🎈","„Oh, Toto!“ spielt mein jüngerer Bruder!","おとうと / テイ / ダイ"],["おとこのこ","男の子","Junge","boy","👦⚽","„Oh, tobt komisch“ rum, der kleine Junge!","男: おとこ / ダン • 子: こ / シ"],["いろ","色","Farbe","color","🎨🌈","„Irgendwo“ leuchtet bestimmt eine bunte Farbe!","いろ / ショク / シキ"],["いちにち","一日","ein Tag","one day","☀️📅","„Ich nicht“ länger als einen einzigen Tag!","一: ひと〜 / イチ • 日: ひ / ニチ"],["はこ","箱","Kiste, Schachtel","box","📦🎁","„Ha, komm!“ und pack alles in die Kiste!","はこ"],["ぼうし","帽子","Hut, Mütze","hat, cap","🎩🧢","„Boah, schick!“ sitzt dein neuer Hut!","帽: ボウ • 子: こ / シ"],["さんぽ","散歩","Spaziergang","walk, stroll","🚶🌳","„Sanft pocht“ das Herz beim Spaziergang!","散: ちる / サン • 歩: あるく / ホ"],["うまれる","生まれる","geboren werden","to be born","👶🍼","„Uroma ruft“, das Baby ist geboren!","いきる / うまれる / セイ"],["にちようび","日曜日","Sonntag","Sunday","☀️🛋️","„Nicht jobbi“ heute, denn es ist Sonntag!","日: ひ / ニチ • 曜: ヨウ"],["こたえる","答える","antworten","to answer","💬💡","„Konterruf!“ – schnell und klug antworten!","こたえる / トウ"],["おとうさん","お父さん","Vater, Papa (höflich)","father, dad (polite)","👨🏠","„Oh, tausend“ Witze kennt mein Vater!","ちち / フ"],["ちいさい","小さい","klein (i-Adjektiv)","small, little (i-adj.)","🐜🔍","„Zieh's ein!“, sonst ist das Hemd zu klein!","ちいさい / こ〜 / ショウ"],["ふく","吹く","blasen, wehen","to blow","🌬️🍃","„Puh, kuhl!“ spürt man den Wind heftig wehen!","ふく / スイ"],["がわ","側","Seite (links/rechts)","side (left/right)","↔️👉","Gar warm ist es auf dieser Seite!","がわ / かわ / ソク"],["たべもの","食べ物","Essen, Speise (Nomen)","food (noun)","🍱🍜","„Tablett, Mono!“ – da kommt das gute Essen!","食: くう / ショク • 物: もの / ブツ"],["あたたかい","暖かい","warm","warm, mild","☀️🧣","„Ah, tat allgemein“ gut, schön warm!","あたたかい / ダン"],["あそぶ","遊ぶ","spielen","to play","🎮⚽","„Ach so, Bub!“, lass uns zusammen spielen!","あそぶ / ユウ"],["ざっし","雑誌","Zeitschrift","magazine","📰📖","„Saß ich“ gemütlich da mit meiner Zeitschrift!","雑: ザツ • 誌: シ"],["たいせつ","大切","wichtig","important","💎❗","„Teils schätzt“ man's erst spät, wie wichtig es ist!","大: おおきい / ダイ • 切: きる / セツ"],["ふたつ","二つ","zwei Stück","two (things)","2️⃣🍎","„Futter zu“ zweit, das sind zwei Stück!","ふた / ニ"],["りっぱ","立派","prächtig","splendid, fine","👑✨","„Ritter-Palast“ sieht wirklich prächtig aus!","立: たつ / リツ • 派: ハ"],["ちかい","近い","nah","near, close","📍🤏","„Schick, hei!“ – das Ziel ist schon ganz nah!","ちかい / キン"],["いす","椅子","Stuhl","chair","🪑💺","„Ich such“ mir schnell einen freien Stuhl!","椅: イ • 子: こ / シ"],["かみ","紙","Papier","paper","📄✏️","„Kaum mies“ gefaltet, schon ein Kranich aus Papier!","かみ / シ"],["がいこく","外国","Ausland","foreign country","🌍✈️","„Geil, guck“ mal die Reise ins ferne Ausland!","外: そと / ガイ • 国: くに / コク"],["だれ","誰","wer","who","❓👤","„Da rennt“ jemand vorbei, aber wer ist das?!","だれ / たれ / た"],["パン","","Brot, Gebäck","bread, pastries","🥐🍞","Kommt aus der Backpfanne als duftendes Brot!",""],["かげつ","ヶ月","Monate","months","🗓️🌙","Im Kalender geht's Monat für Monat zu!","つき / ゲツ"],["おかあさん","お母さん","Mutter, Mama (höflich)","mother, mom (polite)","👩💐","Oh, klar, Mama hat immer recht!","はは / も / ボ"],["さき","先","vorher, voraus","before, ahead","⏩🧭","Sag ich's zuerst, geh ich einfach voraus!","さき / まず / セン"],["やすい","安い","billig, günstig","cheap, inexpensive","🏷️💸","Ja super, so billig nehm ich's sofort!","やすい / アン"],["しろい","白い","weiß (i-Adj.)","white (i-adj.)","⬜🕊️","Schier weiß wie frisch gefallener Schnee!","しろ / しら〜 / ハク"],["はる","春","Frühling","spring","🌸🌱","Hallo Frühling, die Blüten wachen auf!","はる / シュン"],["つかれる","疲れる","müde werden","to get tired","🥱💤","Zu karg geschlafen, schon wird man müde!","つかれる / ヒ"],["だいすき","大好き","sehr mögen","love very much","❤️😍","Dein süßer Blick macht, dass ich dich sehr mag!","大: おおきい / ダイ • 好: このむ / コウ"],["レストラン","","Restaurant","restaurant","🍽️🍷","Fast wie Restaurant, nur mit japanischem Akzent!",""],["あき","秋","Herbst","autumn","🍂🍁","Ach wie bunt fällt das Laub im Herbst!","あき / シュウ"],["でんき","電気","Strom, Licht","electricity, light","⚡💡","Denk an den Schalter, sonst geht kein Licht!","電: デン • 気: キ"],["けす","消す","ausmachen, löschen","to erase, turn off","🧹🔌","Klick aus der Kiste, Licht aus und weg!","きえる / けす / ショウ"],["しずか","静か","still, ruhig (na-Adj.)","quiet, peaceful (na-adj.)","🤫🍃","Schhh, zu kalt zum Reden, alles ganz still!","しずか / セイ"],["あらう","洗う","waschen","to wash","🧼🚿","Ab ins klare Wasser, alles sauber waschen!","あらう / セン"],["きらい","嫌い","unbeliebt, verhasst","disliked, hated","😒🚫","Krieg ich die Krise, das mag ich gar nicht!","きらう / いや / ケン"],["みみ","耳","Ohr","ear","👂🎶","Mit dem Ohr hört die Katze Mimi jedes Rascheln!","みみ / ジ"],["ちがう","違う","anders sein","to differ","🔀❌","Tschüss genau, das stimmt nicht und ist anders!","ちがう / イ"],["ばんごう","番号","Nummer (Telefon/Code)","number (phone/code)","🔢☎️","Beim Bingo ruft jeder laut seine Nummer!","番: バン • 号: ゴウ"],["かぜ","風邪","Erkältung","common cold","🤧🤒","Kalter Wind bringt schnell eine Erkältung!","風: かぜ / フウ • 邪: よこしま / ジャ"],["ベッド","","Bett","bed","🛏️😴","Klingt genau wie Bett, ab unter die Decke!",""],["ひく","引く","ziehen","to pull","🪢⬅️","Hau ruck und zieh kräftig am Seil!","ひく / イン"],["いけ","池","Teich","pond","🪷🦆","In der Ecke glitzert ein kleiner Teich!","いけ"],["じゅう","十","zehn","ten","🔟✋","Juhu, alle zehn Finger sind voll!","ジュウ / とお"],["かい","回","Mal (Zählwort)","times (counter)","🔄🔢","Kein einziges Mal ausgelassen!","カイ / まわる"],["コート","","Mantel (Katakana)","coat (Katakana)","🧥❄️","Wie Coat im Englischen, hält dich warm!",""],["セーター","","Pullover","sweater","🧶🧥","Ein kuscheliger Sweater für kalte Tage!",""],["れんしゅう","練習","Übung, Training","practice","🏋️📝","Renn in die Turnschuh und übe fleißig!","練: ねる / レン • 習: ならう / シュウ"],["すぎ","過ぎ","vorbei, nach","past, after","⏰➡️","Schon ist die Zeit zügig vorbei!","すぎる / あやまつ / カ"],["かす","貸す","verleihen","to lend","🤝📦","Kannst du's mir kurz aus der Kasse leihen?","かす / かし〜 / タイ"],["にもつ","荷物","Gepäck","luggage","🧳🎒","Nimm bloß dein schweres Gepäck mit!","荷: に / カ • 物: もの / ブツ"],["きょねん","去年","letztes Jahr","last year","📅⏪","Könnt ihr euch noch ans letzte Jahr erinnern?","去: さる / キョ • 年: とし / ネン"],["うわぎ","上着","Jacke, Oberbekleidung","jacket, outerwear","🧥👔","Über alles drüber trägt man die Jacke!","上: うえ / ジョウ • 着: きる / チャク"],["まがる","曲がる","abbiegen, biegen","to bend, turn","↪️🛣️","Mach gar keine Umwege, bieg einfach ab!","まがる / キョク"],["つとめる","勤める","angestellt sein (Firma)","to be employed at","💼🏢","Zu toben im Büro lohnt nicht, einfach arbeiten!","つとめる / キン"],["さん","三","drei","three","3️⃣🔺","Sandburgen bauen gleich alle drei!","サン / み"],["くらい","暗い","dunkel, düster","dark, gloomy","🌑🕯️","Kein Licht, krass dunkel hier drin!","くらい / アン"],["カメラ","","Kamera","camera","📷📸","Fast genau wie Kamera, bitte lächeln!",""],["せんしゅう","先週","letzte Woche","last week","📆⬅️","Seh schon die letzte Woche davonsausen!","先: さき / セン • 週: シュウ"],["スポーツ","","Sport","sports","⚽🏃","Klingt genau wie Sport, ab aufs Feld!",""],["げんき","元気","fit, munter","healthy, lively","💪😄","Geh nie schlapp, bleib immer munter und fit!","元: もと / ゲン • 気: キ"],["かいもの","買い物","Einkauf","shopping","🛍️🛒","Kauf ich mir beim Bummeln lauter Sachen!","買: かう / バイ • 物: もの / ブツ"],["どうも","","vielen Dank (kurz)","thanks (short)","🙇✨","Dankbar nickend sagt man höflich Danke!",""],["せんげつ","先月","letzten Monat","last month","🗓️⬅️","Schon vergangen, der letzte Monat!","先: さき / セン • 月: つき / ゲツ"],["まいとし","毎年","jedes Jahr","every year","🎉📅","Mein Tisch füllt sich jedes Jahr aufs Neue!","毎: ごと / マイ • 年: とし / ネン"],["ゆうびんきょく","郵便局","Postamt","post office","📮✉️","Juchee, bin kurz beim Postamt Briefe einwerfen!","郵: ユウ • 便: たより / ベン • 局: つぼね / キョク"],["さとう","砂糖","Zucker","sugar","🍬🥄","Süßer als ein Stück Zucker geht es nicht!","砂: すな / サ • 糖: トウ"],["あかるい","明るい","hell, fröhlich","bright, cheerful","☀️😊","Ach, klar und hell strahlt die Sonne!","あかるい / あきらか / メイ"],["もういちど","もう一度","noch einmal","once more","🔁☝️","Noch ein Mal bitte von vorn!","一: ひと〜 / イチ • 度: たび / ド"],["らいげつ","来月","nächsten Monat","next month","🗓️➡️","Reiht sich der nächste Monat schon an!","来: くる / ライ • 月: つき / ゲツ"],["としょかん","図書館","Bibliothek","library","📚🏛️","Tosend still im Büchersaal der Bibliothek!","図: はかる / ズ • 書: かく / ショ • 館: たて / カン"],["うしろ","後ろ","hinten, hinter (Ort)","behind, back (place)","🔙👀","Umdrehen, Schiri steht genau hinter dir!","のち / うしろ / ゴ"],["しゅうかん","週間","Woche","week","📅7️⃣","Schuh an, sieben Tage lang durch die Woche!","週: シュウ • 間: あいだ / カン"],["しゅくだい","宿題","Hausaufgabe","homework","📓✏️","Schluck die Pille und mach deine Hausaufgaben!","宿: やど / シュク • 題: ダイ"],["さつ","冊","Band, Buchzähler","volume, book counter","📖🔢","Ein ganzer Satz Bücher im Regal!","サツ / サク"],["となり","隣","Nachbar, neben","next door","🏘️👉","Der Ton vom Nachbarn dringt durch die Wand!","となり / となる / リン"],["きえる","消える","erlöschen, verschwinden","to vanish, go out (light)","💨🕯️","Klammheimlich geht das Licht aus und verschwindet!","きえる / けす / ショウ"],["やすむ","休む","ausruhen, fehlen","to rest, absent","🛋️😌","Ja zum Ausruhen und Füße hochlegen!","やすむ / キュウ"],["ナイフ","","Messer","knife","🔪🍞","Wie englisches Knife, scharf auf dem Tisch!",""],["よわい","弱い","schwach","weak, frail","🥀😮‍💨","Oh weh, so schwach auf den Beinen!","よわい / ジャク"],["はく","履く","anziehen (unten)","to wear (shoes)","👖👟","Hackt nicht beim Hosen- und Schuheanziehen!","はく / リ"],["あおい","青い","blau (i-Adj.)","blue (i-adj.)","🔵🌊","Ahoi auf dem tiefblauen Meer!","あお / セイ"],["こんばん","今晩","heute Abend","tonight","🌆🌙","Komm bald vorbei, heute Abend wird's schön!","今: いま / コン • 晩: バン"],["きっぷ","切符","Fahrkarte, Ticket","ticket","🎫🚆","Kipp die Fahrkarte schnell in den Schlitz!","切: きる / セツ • 符: フ"],["あつい","熱い","heiß (Berührung/Getränk)","hot (to touch / drink)","🔥☕","Autsch, zu heiß die Teetasse!","あつい / ネツ"],["いや","嫌","unangenehm, mag ich nicht","disagreeable, dislike","😠👎","Igitt, ja nein, das mag ich gar nicht!","いや / きらう / ケン"],["ど","度","Grad, Mal","degrees, time","🌡️🔁","Donnerwetter, schon 30 Grad warm!","ド / たび"],["ポケット","","Hosentasche (Katakana)","pocket (Katakana)","👖🪙","Genau wie Pocket in der Hose!",""],["ラジオ","","Radio","radio","📻🎶","Klingt wie Radio, dreh die Musik laut!",""],["かぎ","鍵","Schlüssel","key","🔑🔒","Klack geht das Schloss mit dem kleinen Schlüssel!","かぎ / ケン"],["みじかい","短い","kurz","short","📏✂️","Mini-klein und gar nicht lang, sondern kurz!","みじかい / タン"],["けっこう","結構","prima, genug","nice, sufficient","👌✨","Keck und cool: alles prima oder danke, genug!","結: むすぶ / ケツ • 構: かまえる / コウ"],["あか","赤","Rot (Nomen)","red (noun)","🔴🍓","Ach klar, rot leuchtet wie eine Erdbeere!","あか / セキ / シャク"],["タクシー","","Taxi","taxi","🚕💨","Steig ins Taxi und düs durch die Stadt!",""],["やすみ","休み","Pause, Urlaub","rest, holiday","🏖️☕","Ja super, heute ist Pause und Urlaub!","やすむ / キュウ"],["おちゃ","お茶","Tee","tea","🍵🌿","Oh charmanter Duft aus der Teetasse!","チャ"],["まいあさ","毎朝","jeden Morgen","every morning","🌅☕","Mein Wecker klingelt jeden Morgen aufs Neue!","毎: ごと / マイ • 朝: あさ / チョウ"],["えんぴつ","鉛筆","Bleistift","pencil","✏️📝","Ein spitzer Bleistift schreibt am besten!","鉛: なまり / エン • 筆: ふで / ヒツ"],["シャツ","","Hemd, Shirt (Katakana)","shirt (Katakana)","👔👕","Klingt genau wie Shirt im Kleiderschrank!",""],["かさ","傘","Regenschirm","umbrella","☂️🌧️","Kein Wasser kommt durch meinen Schirm!","かさ / サン"],["しお","塩","Salz","salt","🧂🌊","Schütt ordentlich Salz aus dem Meer darüber!","しお / エン"],["おとな","大人","Erwachsener","adult","🧑💼","Oh, der Ton wird ernst, wenn man erwachsen ist!","大: おおきい / ダイ • 人: ひと / ジン"],["ならぶ","並ぶ","sich anstellen (intrans.)","to line up (intrans.)","🚶🚶","Na ran da, alle stellen sich brav in eine Reihe!","なみ / ならべる / ヘイ"],["いち","一","eins (Zahl 1)","one (number 1)","1️⃣☝️","Ich bin die Nummer eins!","イチ / ひと〜"],["ご","五","fünf","five","5️⃣🖐️","Go, high five – fünf Finger hoch!","ゴ / いつ"],["だいどころ","台所","Küche","kitchen","🍳🔪","Da kocht der Koch in der Küche!","台: ダイ • 所: ところ / ショ"],["ぎゅうにゅう","牛乳","Milch","milk","🥛🐄","Muh macht die Kuh und gibt frische Milch!","牛: うし / ギュウ • 乳: ちち / ニュウ"],["ならう","習う","lernen (Unterricht nehmen)","to learn (from a teacher)","🎓📖","Na schau, beim Lehrer lernt man schnell!","ならう / シュウ"],["アパート","","Apartmenthaus","apartment","🏢🔑","Direkt vom englischen Apartment!",""],["あける","開ける","etw. öffnen (trans.)","to open sth. (trans.)","🚪🔓","Ach guck, der Riegel geht auf und öffnet die Tür!","ひらく / あく / カイ"],["がいこくじん","外国人","Ausländer","foreigner","🌍🧳","Gast aus einem ganz fernen Land!","外: そと / ガイ • 国: くに / コク • 人: ひと / ジン"],["ふる","降る","fallen (Regen)","to fall (rain)","🌧️❄️","Flugs fallen Regen und Schnee vom Himmel!","おりる / ふる / コウ"],["やさい","野菜","Gemüse","vegetable","🥕🥦","Ja sei gesund und iss mehr Gemüse!","野: の / ヤ • 菜: な / サイ"],["きょうだい","兄弟","Geschwister","siblings","👦👧","Die ganze Bande Geschwister teilt das Zimmer!","兄: あに / ケイ • 弟: おとうと / テイ"],["ちず","地図","Landkarte","map","🗺️📍","Zieh zu, sonst findest du auf der Karte nichts!","地: チ • 図: はかる / ズ"],["さいふ","財布","Geldbörse","wallet, purse","👛💴","Safe ist das Geld nur in der Geldbörse!","財: ザイ • 布: ぬの / フ"],["ばん","晩","Abend (ab Dämmerung)","evening (nightfall)","🌙🌆","Bange wird mir am dunklen Abend nicht!","バン"],["みぎ","右","rechts","right","➡️👉","Mit Migi geht's immer rechts herum!","みぎ / ウ / ユウ"],["ひだり","左","links","left","⬅️👈","Hier da links entlang geht der Weg!","ひだり / サ"],["まん","万","zehntausend","ten thousand","🔟💰","Mann oh Mann, zehntausend auf einen Schlag!","マン / バン"],["ひま","暇","Freizeit","spare time","🛋️🕰️","Himmlische Ruhe in der freien Zeit!","ひま / カ"],["さあ","","los, nun","come now","👉🚀","Sag 'los geht's', und alle starten!",""],["かてい","家庭","Haushalt, Zuhause","household, home","🏡👨‍👩‍👧","Gemütlicher Kaffeetisch zu Hause bei der Familie!","家: いえ / カ • 庭: にわ / テイ"],["しめる","閉める","etw. schließen (Tür, trans.)","to close sth. (door, trans.)","🚪🔒","Schließ mehr Türen fest zu!","とじる / しめる / ヘイ"],["らいねん","来年","nächstes Jahr","next year","🎆📅","Rein ins nächste Jahr mit Schwung!","来: くる / ライ • 年: とし / ネン"],["いっしょ","一緒","zusammen","together","🤝👯","Ich schon wieder zusammen mit dir!","一: ひと〜 / イチ • 緒: お / ショ"],["おす","押す","drücken, schieben","to push, press","👇🚪","Oh, schieb und drück kräftig gegen die Tür!","おす / オウ"],["きって","切手","Briefmarke","postage stamp","📮🏷️","Klebt mit Spucke wie Kitt auf dem Brief!","切: きる / セツ • 手: て / シュ"],["とおい","遠い","weit entfernt, fern","far, distant","🏔️🔭","Total weit weg am Horizont!","とおい / エン"],["たぶん","多分","vielleicht","perhaps, probably","🤔🎲","Tja, bunt gemischt, vielleicht klappt's ja!","多: おおい / タ • 分: わける / ブン"],["くろい","黒い","schwarz (i-Adj.)","black (i-adj.)","⚫🐈‍⬛","Kohlrabenschwarz wie eine Krähe!","くろ / コク"],["ばん","番","Reihe / Nr. (Zählwort)","turn / No. (counter)","🔢🎫","Bahn frei, jetzt ist deine Nummer an der Reihe!","バン"],["と","戸","Schiebetür (japanisch)","sliding door (Japanese)","🚪🏠","Tock-tock, wer klopft an der Tür?","と / コ"],["キロ","","Kilo (Kurzform)","kilo (short)","⚖️🛣️","Klingt genau wie Kilo im Supermarkt!",""],["テスト","","Test, Prüfung","test, quiz","📝💯","Fast wie Test, schnell den Stift zücken!",""],["はな","鼻","Nase","nose","👃🌸","Halt die Nase dicht an die duftende Blume!","はな / ビ"],["はんぶん","半分","die Hälfte (Nomen)","half (noun)","🌓🍕","Halb und halb, jeder kriegt ein halbes Brötchen!","半: なかば / ハン • 分: わける / ブン"],["きょうしつ","教室","Klassenzimmer","classroom","🏫🪑","Keine Show, sitzt alle brav im Klassenzimmer!","教: おしえる / キョウ • 室: むろ / シツ"],["あつい","厚い","dick (Buch/flach)","thick (flat object)","📕🧱","Ach du Schreck, ist dieses Buch dick!","あつい / コウ"],["そうじ","掃除","Putzen, Reinigung (Nomen)","cleaning (noun)","🧹🧽","Sauber und ordentlich, so wird geputzt!","掃: はく / ソウ • 除: のぞく / ジョ"],["ひゃく","百","hundert","hundred","💯🔢","Hier ackert man bis hundert Prozent!","ヒャク / ビャク"],["あまい","甘い","süß (Geschmack)","sweet (taste)","🍭🍰","Ah, mein Eis schmeckt herrlich süß!","あまい / カン"],["しめる","締める","festziehen, zubinden (Gürtel)","to tighten, fasten","👔🎀","Schnür mehr fest, bis die Krawatte sitzt!","しまる / テイ"],["ネクタイ","","Krawatte","necktie","👔💼","Genau wie englisches Necktie!",""],["ノート","","Notizheft","notebook","📓✍️","Für Notizen aller Art ins Heft!",""],["かびん","花瓶","Blumenvase","vase","🏺🌷","Kipp Wasser rein, damit die Blumen in der Vase blühen!","花: はな / カ • 瓶: かめ / ビン"],["つめたい","冷たい","kalt (Berührung/Getränk)","cold (to touch / drink)","🧊❄️","Zu metallisch und eiskalt zum Anfassen!","つめたい / ひえる / レイ"],["なつやすみ","夏休み","Sommerferien","summer vacation","☀️🏖️","Nass im Pool, endlich Sommerferien!","夏: なつ / カ • 休: やすむ / キュウ"],["こんしゅう","今週","diese Woche","this week","📅👇","Komm schon, diese Woche packen wir's!","今: いま / コン • 週: シュウ"],["せん","千","tausend","thousand","💵🔢","Tausend Cent klimpern in der Spardose!","セン / ち"],["かるい","軽い","leicht (Gewicht)","light (weight)","🪶🎈","Kaum spürbar, so federleicht!","かるい / かろやか / ケイ"],["ひくい","低い","niedrig, tief","low","⬇️📏","Hier ducken, die Decke hängt niedrig!","ひくい / テイ"],["しろ","白","Weiß (Nomen)","white (noun)","⚪🐇","Schimmernd weiß wie frische Kreide!","しろ / しら〜 / ハク"],["げつようび","月曜日","Montag","Monday","🌙📅","Geht's schon los am Mond-Tag Montag!","月: つき / ゲツ • 曜: ヨウ • 日: ひ / ニチ"],["かど","角","Ecke (Straße)","corner","📐🏠","Kurz abbiegen an der nächsten Ecke!","かど / つの / カク"],["は","歯","Zahn","tooth","🦷😁","Haha, zeig beim Lachen deine weißen Zähne!","は / シ"],["みなさん","皆さん","alle zusammen (höflich)","everyone (polite)","👥🙌","Mit Nachdruck begrüßt man alle zusammen!","みな / カイ"],["さくぶん","作文","Schulaufsatz","school essay","✍️📄","Sag bunt deine Meinung im Aufsatz!","作: つくる / サク • 文: ふみ / ブン"],["あびる","浴びる","duschen, abbekommen","to shower, bathe","🚿💦","Ab unter die Dusche, Wasser marsch!","あびる / ヨク"],["もん","門","Tor","gate","⛩️","Monstergroß steht da das alte Tor!","モン / かど"],["きんようび","金曜日","Freitag","Friday","📅✨","Am Kin-yōbi (きんようび) geht's ins Kino – endlich Freitag!","金: かね / キン • 曜: ヨウ • 日: ひ / ニチ"],["かい","階","Stockwerk","floor, storey","🏢🪜","Kein Aufzug bis ins höchste Stockwerk!","カイ"],["みどり","緑","Grün","green","🌿💚","Mit Doris durch die grüne Wiese!","みどり / リョク / ロク"],["こんげつ","今月","dieser Monat","this month","🗓️👇","Jetzt geht's rund – in diesem Monat!","今: いま / コン • 月: つき / ゲツ"],["おおぜい","大勢","Menschenmenge","crowd","👥👥","Oh je, was für eine riesige Menschenmenge!","大: おおきい / ダイ • 勢: いきおい / セイ"],["しゅじん","主人","Ehemann, Hausherr","husband, master","🤵🏠","Schuhe hin – der Hausherr kommt nach Hause!","主: ぬし / シュ • 人: ひと / ジン"],["だいじょうぶ","大丈夫","alles okay","all right, OK","👌😊","Bei Joe B. ist immer alles okay!","大: おおきい / ダイ • 丈: たけ / ジョウ • 夫: おっと / フ"],["ろく","六","sechs","six","6️⃣🎲","Rockt die Band um sechs Uhr los!","ロク / む"],["くだもの","果物","Obst","fruit","🍎🍇","Die Kuh da frisst am liebsten frisches Obst!","果: はたす / カ • 物: もの / ブツ"],["だい","台","Zählwort (Maschinen), Podest","counter (machines), stand","🏛️🚗","Dein Auto steht stolz auf dem Podest!","ダイ / タイ"],["ひき","匹","Zählwort: Kleintier","small animal counter","🐈🐇","Kleine Tiere machen Hicks beim Hüpfen!","ひき / ヒツ"],["せまい","狭い","eng, schmal (Raum)","narrow, cramped (space)","🤏🚪","Sei mal leise, hier ist es ganz schön eng!","せまい / せばめる / キョウ"],["プール","","Pool, Schwimmbad","swimming pool","🏊‍♂️💦","Klingt fast genau wie Pool – ab ins kühle Nass!",""],["ペン","","Stift","pen","🖊️📝","Wie englisch Pen – ein Stift zum Schreiben!",""],["たんじょうび","誕生日","Geburtstag","birthday","🎂🎉","Tanz, Jobby – heute ist dein Geburtstag!","誕: タン • 生: いきる / セイ • 日: ひ / ニチ"],["はい","","ja (höflich)","yes (polite)","🙋‍♂️✅","Sag laut Hai, wenn du Ja meinst!",""],["ごぜん","午前","Vormittag","morning, a.m.","🌅☕","Vor zehn (go-zen) Uhr ist noch Vormittag!","午: うま / ゴ • 前: まえ / ゼン"],["えいがかん","映画館","Kino (Gebäude)","movie theater, cinema","🎬🍿","Ein Gang ins Eigakan führt direkt ins Kino!","映: うつる / エイ • 画: えがく / ガ • 館: たて / カン"],["にし","西","Westen","west","🧭⬅️","Nie schläft die Sonne, sie sinkt im Westen!","にし / セイ / サイ"],["くつした","靴下","Socken","socks","🧦👟","Gut geschützt unterm Schuh sitzen die Socken!","靴: くつ / カ • 下: した / カ"],["おにいさん","お兄さん","älterer Bruder (höflich)","older brother (polite)","🧑👦","Oh nie zankt der große Bruder – na ja, fast nie!","あに / ケイ"],["コップ","","Trinkglas","drinking glass","🥛🥃","Aus dem Koppu-Glas trinkt man wie aus dem Cup!",""],["スカート","","Rock","skirt","👗✨","Klingt wie Skirt – ein schicker Rock!",""],["バター","","Butter","butter","🧈🍞","Butter (Batā) aufs frische Brot geschmiert!",""],["フォーク","","Gabel","fork","🍴🥗","Klingt genau wie englisch Fork – die Gabel!",""],["レコード","","Schallplatte, Rekord","record","💿🏆","Auf dieser Rekord-Schallplatte dreht sich die Musik!",""],["おくさん","奥さん","Ehefrau (höflich, andere)","someone’s wife (polite)","👰💐","Oh, guck mal, da kommt die Ehefrau!","おくまる / オウ"],["まいしゅう","毎週","jede Woche","every week","📆🔁","Mein Schuh läuft jede Woche denselben Weg!","毎: ごと / マイ • 週: シュウ"],["なな","七","sieben","seven","7️⃣🍀","Na na, sieben Glückszahlen auf einmal!","シチ / なな / なの"],["きた","北","Norden","north","🧭⬆️","Die Kita liegt ganz hoch im kalten Norden!","きた / ホク"],["むこう","向こう","gegenüber, drüben","opposite side","👉🏞️","Die Muh-Kuh steht genau gegenüber auf der Weide!","むく / むこ / コウ"],["あお","青","Blau (Nomen)","blue (noun)","🔵🌊","Ahoooi auf dem tiefblauen Meer!","あお / セイ / ショウ"],["みなみ","南","Süden","south","🧭⬇️","In Miami (Minami) ist es warm wie im Süden!","みなみ / ナン / ナ"],["かえす","返す","zurückgeben","to return","🔄📦","Gib den Käse (Kaesu) sofort zurück!","かえす / ヘン"],["ええ","","ja (weich/gesprochen)","yes (casual/soft)","👍😌","Eeeh klar, stimmt genau!",""],["ズボン","","Hose","trousers, pants","👖✨","Zu bunt ist diese neue Hose!",""],["よこ","横","nebenan, quer / seitlich","beside, sideways","↔️📐","Yoko schaut immer seitlich zur Seite!","よこ / オウ"],["かばん","鞄","Tasche, Koffer","bag, briefcase","👜💼","In die Kabine passt meine Tasche perfekt!","かばん / ハク"],["はれる","晴れる","aufklaren","to clear up","☀️🌤️","Halleluja, der Himmel klart endlich auf!","はれる / セイ"],["げんかん","玄関","Hauseingang (Genkan)","front entranceway (Genkan)","🚪👟","Gehn kann man nur durch den Eingang!","玄: ゲン • 関: せき / カン"],["かいだん","階段","Treppe","stairs","🪜🏢","Kai tanzt fröhlich die Treppe hoch!","階: カイ • 段: ダン"],["へた","下手","ungeschickt","unskillful, poor","😅🎨","Hätt er mal geübt, wär er nicht so ungeschickt!","下: した / カ • 手: て / シュ"],["はん","半","halb (Zusatz, z. B. 3時半)","half (suffix, e.g. 3:30)","🌗🍕","Hand aufs Herz, genau die Hälfte!","ハン / なかば"],["デパート","","Kaufhaus","department store","🏬🛍️","Wie Department Store – ab ins Kaufhaus!",""],["ハンカチ","","Taschentuch","handkerchief","🤧🧻","Hatschi! Schnell das Handkerchief-Taschentuch zücken!",""],["さく","咲く","blühen","to bloom","🌸🌷","Zack – über Nacht blühen die Kirschblüten!","さく / ショウ"],["どようび","土曜日","Samstag","Saturday","📅🛋️","Do you be free am Samstag? Klar!","土: つち / ド • 曜: ヨウ • 日: ひ / ニチ"],["あく","開く","sich öffnen, aufgehen (intrans.)","to open (intrans.)","🚪🔓","Achtung, die Tür geht gleich auf!","ひらく / あく / カイ"],["あたり","辺","Umgebung, Gegend","vicinity, area","🗺️📍","In dieser Gegend haben wir einen Atari gefunden!","ヘン / あたり / 〜べ"],["ちかてつ","地下鉄","U-Bahn","subway","🚇🏙️","Tschika-tschu fährt die U-Bahn unter der Erde!","地: チ • 下: した / カ • 鉄: テツ"],["ぶんしょう","文章","Text, Satzgefüge","text, passage","📝📖","Bunte Show im Text – ein toller Aufsatz!","文: ふみ / ブン • 章: ショウ"],["まいつき","毎月","jeden Monat","every month","🗓️🔄","Im Mai zuckt es wieder – jeden Monat das Gleiche!","毎: ごと / マイ • 月: つき / ゲツ"],["よん","四","vier","four","4️⃣🍀","Jonglieren gleich mit vier Bällen!","ヨン / シ / よ"],["はち","八","acht","eight","8️⃣🎱","Hatschi! Gleich achtmal geniest!","ハチ / や"],["すう","吸う","rauchen, einatmen","to inhale, smoke","🚬💨","Sssuuuh – tief saugen und einatmen!","すう / キュウ"],["わたす","渡す","übergeben, rübergeben","to hand over","🤝📦","Wat has du da? Gib es mir rüber!","わたる / ト"],["こうちゃ","紅茶","schwarzer Tee","black tea","☕🫖","Koch ja das Wasser heiß für den schwarzen Tee!","紅: べに / コウ • 茶: チャ"],["かようび","火曜日","Dienstag","Tuesday","📅🔥","Im Kajak geht's am Dienstag feurig voran!","火: ひ / カ • 曜: ヨウ • 日: ひ / ニチ"],["エレベーター","","Aufzug","elevator","🛗⬆️","Klingt wie Elevator – bequem mit dem Aufzug hoch!",""],["ひく","弾く","spielen (Instrument)","to play (instrument)","🎸🎹","Hie und da zupf ich die Saiten und spiel Musik!","ひく / はずむ / ダン"],["すずしい","涼しい","kühl, erfrischend","cool, refreshing","🍃❄️","So süß und angenehm kühl weht der Wind!","すずしい / リョウ"],["ゆうがた","夕方","früher Abend, Dämmerung","late afternoon, dusk","🌆🌇","Juchee, du hast es geschafft – schon Abend!","夕: ゆう / セキ • 方: かた / ホウ"],["きゅう","九","neun","nine","9️⃣🐈","Cool wie ein Cue – neun Punkte!","キュウ / ク / ここの"],["れいぞうこ","冷蔵庫","Kühlschrank","refrigerator","🧊🥛","Eis-Zone (Rei-zōko) ist mein Kühlschrank!","冷: つめたい / レイ • 蔵: くら / ゾウ • 庫: くら / コ"],["せんたく","洗濯","Wäsche","laundry","🧺🫧","Sendet Akkus – die Maschine wäscht die Wäsche!","洗: あらう / セン • 濯: タク"],["きたない","汚い","schmutzig","dirty, messy","🤢🗑️","Igitt, in der Kita ist alles schmutzig!","けがす / よごす / オ"],["ようふく","洋服","westliche Kleidung","Western clothes","👔👗","Yo, schicker Fummel – westliche Kleidung!","洋: ヨウ • 服: フク"],["こうさてん","交差点","Kreuzung","intersection","🚦🛣️","Krawall an allen Kanten – eine große Kreuzung!","交: まじわる / コウ • 差: さす / サ • 点: テン"],["ひがし","東","Osten","east","🧭➡️","Im Osten geht die Sonne hell wie Gaslicht auf!","ひがし / トウ"],["はる","張る","kleben, spannen","to stick, stretch","🩹📌","Ha, ruckzuck an die Wand geklebt!","はる / チョウ"],["あぶない","危ない","gefährlich","dangerous","⚠️🔥","Ab und nein – das ist viel zu gefährlich!","あぶない / あやうい / キ"],["はれ","晴れ","Sonnenschein","clear weather","☀️😎","Herrlich heiter – purer Sonnenschein!","はれる / セイ"],["はい","杯","Becher/Glas (Zählwort)","cup/glass (counter)","🍶🥂","Hi, noch ein volles Glas bitte!","ハイ / さかずき"],["まいばん","毎晩","jeden Abend","every night","🌙🔄","Auf meiner Bahn fahr ich jeden Abend heim!","毎: ごと / マイ • 晩: バン"],["うすい","薄い","dünn (flach), blass","thin (flat), pale","📄💧","Uh, so dünn und wässrig ist diese Suppe!","うすい / ハク"],["のみもの","飲み物","Getränk","drink, beverage","🥤🧃","Noch ein Mono-Getränk zum Trinken!","飲: のむ / イン • 物: もの / ブツ"],["とる","撮る","fotografieren","to take (photo)","📸✨","Ein Tor! Schnell ein Foto knipsen!","とる / サツ"],["くろ","黒","Schwarz (Nomen)","black (noun)","⬛🐈‍⬛","Die Krähe im Korb ist pechschwarz!","くろ / コク"],["ふろ","風呂","Bad (neutral)","bath (plain)","🛁🫧","Froh springt man ins warme Bad!","風: かぜ / フウ • 呂: せぼね / ロ"],["おねえさん","お姉さん","ältere Schwester (höflich)","older sister (polite)","👩👧","Oh nee, schon wieder nervt die große Schwester!","あね / シ"],["からい","辛い","scharf","spicy, hot","🌶️🔥","Karacho! Das Curry ist höllisch scharf!","からい / つらい / シン"],["ひる","昼","Mittag, tagsüber","noon, daytime","🌞🕛","Hier ruht man sich mittags kurz aus!","ひる / チュウ"],["ペット","","Haustier","pet","🐶🐱","Klingt wie englisch Pet – mein süßes Haustier!",""],["みっつ","三つ","drei (Dinge)","three","3️⃣🍎","Mit zu dritt – genau drei Stück!","み / サン"],["べんり","便利","praktisch, bequem","convenient, handy","🛠️✨","Mit Ben's Trick ist alles super praktisch!","便: たより / ベン • 利: きく / リ"],["ぎゅうにく","牛肉","Rindfleisch","beef","🥩🐄","Muh macht das Rind – Gyū-Niku ist Rindfleisch!","牛: うし / ギュウ • 肉: ニク"],["でぐち","出口","Ausgang","exit","🚪➡️","Der Gucci-Laden liegt gleich beim Ausgang!","出: でる / シュツ • 口: くち / コウ"],["しょくどう","食堂","Kantine, Speisesaal","cafeteria, dining hall","🍽️🏫","Schoko-Dessert gibt's heute in der Kantine!","食: くう / ショク • 堂: ドウ"],["せっけん","石鹸","Seife","soap","🧼🫧","Sechs Sekunden schrubben – mit viel Seife!","石: いし / セキ • 鹸: あく / ケン"],["きっさてん","喫茶店","Café","coffee shop, cafe","☕🥐","Ein Küsschen im Café – wie romantisch!","喫: キツ • 茶: チャ • 店: みせ / テン"],["きいろ","黄色","Gelb (Nomen)","yellow (noun)","💛🍋","Quietschgelb wie ein Kiwi-Kikeriki!","黄: き / コウ • 色: いろ / ショク"],["ちゃいろ","茶色","Braun","brown","🟤🐻","Chai-Tee hat genau diese warme braune Farbe!","茶: チャ • 色: いろ / ショク"],["じょうぶ","丈夫","robust, gesund","healthy, sturdy","💪🛡️","Joe baut Muskeln auf – total robust!","丈: たけ / ジョウ • 夫: おっと / フ"],["まるい","丸い","rund","round, circular","⭕⚽","Der Mond von Marui ist kugelrund!","まる / ガン"],["ぬぐ","脱ぐ","ausziehen","to take off","🧥⬇️","Nu guck, die Schuhe zieht man hier aus!","ぬぐ / ダツ"],["くもり","曇り","bewölkt","cloudy","☁️🌥️","Kummervolle graue Wolken – heute ist es bewölkt!","くもる / ドン"],["おなか","お腹","Bauch","belly, stomach","🤰🍽️","Oh, nackig knurrt der leere Bauch!","はら / フク"],["カレー","","Curry","curry","🍛🔥","Klingt genau wie Curry – lecker!",""],["スーパー","","Supermarkt","supermarket","🛒🏪","Super einfach: Sūpā steht für Supermarkt!",""],["トイレ","","Toilette (Katakana)","toilet (Katakana)","🚽🧻","Klingt fast genau wie Toilette!",""],["せ","背","Rücken, Körpergröße","back, height/stature","📏🧍","Seh ich groß aus mit geradem Rücken?","せ / せい / ハイ"],["ほんだな","本棚","Bücherregal","bookshelf","📚🗄️","Hundert Bücher (hon) stehen im Bücherregal!","本: もと / ホン • 棚: たな"],["おととい","一昨日","vorgestern","day before yesterday","⏪📅","Otto tollte vorgestern schon hier herum!","一: ひと〜 / イチ • 昨: サク • 日: ひ / ニチ"],["きいろい","黄色い","gelb (i-Adj.)","yellow (i-adj.)","🟡🌻","Quietschgelb leuchtet die Sonnenblume!","黄: き / コウ • 色: いろ / ショク"],["しまる","閉まる","sich schließen (intrans.)","to close (intrans.)","🚪🔒","Schieß mal ruhig ab – die Tür schließt sich!","とじる / しめる / ヘイ"],["ごはん","ご飯","Reis, Mahlzeit","cooked rice, meal","🍚🥢","Go, Hans – es gibt gekochten Reis!","めし / ハン"],["おかし","お菓子","Süßigkeiten","sweets, candy","🍬🍪","Oh, Kasse leer – alles für Süßigkeiten ausgegeben!","菓: カ • 子: こ / シ"],["では","","nun, dann","well, then","👉💬","Der war gut – nun denn, weiter geht's!",""],["もしもし","","hallo (Telefon)","hello (on phone)","📞👋","Moin, moin am Telefon sagt man Moshimoshi!",""],["ギター","","Gitarre","guitar","🎸🎶","Klingt fast genau wie Gitarre!",""],["コピー","","Kopie","copy","📄🖨️","Klingt wie englisch Copy – schnell eine Kopie drucken!",""],["ポスト","","Briefkasten","postbox","📮✉️","Wie Post – der Brief kommt in den Briefkasten!",""],["にぎやか","賑やか","lebhaft, belebt","lively, bustling","🎉🏙️","Nie gähnen im Nigiyaka – hier ist es richtig lebhaft!","にぎわい / にぎやか / シン"],["ならべる","並べる","etw. aufreihen (trans.)","to line sth. up (trans.)","📏🧱","Na, rabbel nicht, stell alles schön in eine Reihe!","なみ / ならべる / ヘイ"],["みがく","磨く","putzen, polieren (Zähne/Schuhe)","to brush, polish","🪥✨","Mit Gefühl putzt und poliert man bis es glänzt!","みがく / マ"],["もくようび","木曜日","Donnerstag","Thursday","📅🌳","Mokka gibt's am Donnerstag gegen die Müdigkeit!","木: き / ボク • 曜: ヨウ • 日: ひ / ニチ"],["あさって","明後日","übermorgen","day after tomorrow","⏩📅","Ach, satt erst übermorgen – heute wird gefastet!","明: あかるい / メイ • 後: のち / ゴ • 日: ひ / ニチ"],["おさけ","お酒","Alkohol, Sake","alcohol, sake","🍶🍻","Oh, Sake – das berühmte Reisgetränk mit Alkohol!","さけ / さか〜 / シュ"],["おふろ","お風呂","Bad (höflich mit お)","bath (polite with o-)","🛀♨️","Oh, froh tauch ich ab ins heiße Bad!","風: かぜ / フウ • 呂: せぼね / ロ"],["せびろ","背広","Anzug","business suit","🤵💼","Im Büro trägt man einen schicken Anzug!","背: せ / ハイ • 広: ひろい / コウ"],["シャワー","","Dusche","shower","🚿💧","Klingt wie englisch Shower – ab unter die Dusche!",""],["マッチ","","Streichholz","match","🔥🪵","Wie englisch Match – das Streichholz macht zisch!",""],["みっか","三日","3. Tag, 3 Tage","3rd day, 3 days","3️⃣📆","Mika bleibt genau drei Tage lang!","三: み / サン • 日: ひ / ニチ"],["ふうとう","封筒","Briefumschlag","envelope","✉️📬","Fütter den Briefumschlag schnell mit dem Brief!","封: フウ • 筒: つつ / トウ"],["フィルム","","Film (Foto/Rolle, Katakana)","camera film (Katakana)","🎞️📷","Klingt genau wie Film für die Kamera!",""],["カップ","","Tasse / Becher (Katakana)","cup / mug (Katakana)","☕🥤","Wie englisch Cup – eine Tasse Kaffee bitte!",""],["テープ","","Klebeband, Tape","tape","📼🩹","Klingt genau wie Tape – hält alles zusammen!",""],["すいようび","水曜日","Mittwoch","Wednesday","📅💧","Sowie es regnet, ist Mittwoch Wassertag!","水: みず / スイ • 曜: ヨウ • 日: ひ / ニチ"],["おさら","お皿","Teller","plate, dish","🍽️🥗","Oh Sarah, reich mir bitte den Teller!","さら"],["ストーブ","","Heizung, Ofen","heater, stove","🔥🌡️","In der Stube wärmt uns der Ofen!",""],["ふつか","二日","2. Tag, 2 Tage","2nd day, 2 days","2️⃣📆","Fuchsteufelswild nach zwei Tagen Warten!","二: ふた / ニ • 日: ひ / ニチ"],["とりにく","鶏肉","Hühnerfleisch","chicken meat","🍗🐔","Der Tori-Vogel gibt leckeres Hühnerfleisch!","鶏: にわとり / ケイ • 肉: ニク"],["かんじ","漢字","Kanji-Zeichen","kanji","🈯🖌️","Kann ich diese Kanji-Zeichen endlich alle lesen?","漢: カン • 字: あざ / ジ"],["テープレコーダー","","Tonbandgerät","tape recorder","📼🎙️","Klingt genau wie Tape Recorder!",""],["なく","鳴く","zwitschern, Tierlaut","to chirp, cry (animal)","🐦🎶","Na guck, der kleine Vogel zwitschert fröhlich!","なく / メイ"],["しんかんせん","新幹線","Shinkansen-Zug","bullet train","🚄💨","Sausen auf Schienen – das ist der Shinkansen!","新: あたらしい / シン • 幹: みき / カン • 線: セン"],["ゆうはん","夕飯","Abendessen (Alltag)","dinner (casual)","🍲🌙","Juhuu, Hans – das Abendessen ist fertig!","夕: ゆう / セキ • 飯: めし / ハン"],["ボールペン","","Kugelschreiber","ballpoint pen","🖊️🔵","Wie Ballpoint Pen – ein klassischer Kugelschreiber!",""],["いつつ","五つ","fünf (Dinge)","five","5️⃣✋","I-zuz-u, fünf Finger zählen dazu!","いつ / ゴ"],["ろうか","廊下","Flur, Korridor","hallway, corridor","🚪🚶","Durch den langen Korridor spaziert ein Rocker!","廊: ロウ • 下: した / カ"],["ほそい","細い","dünn, schmal (länglich)","thin, slender (long)","🧵📏","Diese Hose ist aber extrem dünn und schmal!","ほそい / こまか / サイ"],["そば","","Buchweizen, Soba","buckwheat, soba","🍜🌾","So bald gibt es leckere Buchweizen-Nudeln!",""],["まんねんひつ","万年筆","Füllfederhalter","fountain pen","🖋️✒️","Ein Mann schreibt spitz mit dem Füller!","万: よろず / マン • 年: とし / ネン • 筆: ふで / ヒツ"],["ちゃわん","茶碗","Reisschale, Teeschale","rice bowl, teacup","🍚🍵","In der Schale gibt's Tee (Cha) oder Reis!","茶: チャ • 碗: こばち / ワン"],["スプーン","","Löffel","spoon","🥄🥣","Klingt fast genau wie das englische Spoon!",""],["あさごはん","朝ご飯","Frühstück","breakfast","🍳☕","Am Morgen (Asa) gibt's das erste Essen!","朝: あさ / チョウ • 飯: めし / ハン"],["たいしかん","大使館","Botschaft","embassy","🏛️🇺🇳","Der Botschafter trägt seine Tasche ins Haus!","大: おおきい / ダイ • 使: つかう / シ • 館: たて / カン"],["よっつ","四つ","vier (Dinge)","four","4️⃣🍀","Jo, zu viert macht es richtig Spaß!","よ / よん / シ"],["はたち","二十歳","20 Jahre alt","20 years old","🎂🥂","Mit zwanzig hat man schon einiges erreicht!","二: ふた / ニ • 十: とお / ジュウ • 歳: とし / サイ"],["こうばん","交番","Polizeiwache","police box","🚓👮","Die Polizei hält am Kiosk Wache an der Bahn!","交: まじわる / コウ • 番: バン"],["はいざら","灰皿","Aschenbecher","ashtray","🚬🥣","Heiße Asche (Hai) gehört auf den Teller!","灰: はい / カイ • 皿: さら"],["カレンダー","","Kalender","calendar","📅🗓️","Klingt fast genauso wie Kalender!",""],["いつか","五日","5. Tag, 5 Tage","5th day, 5 days","📅5️⃣","Ist's schon der fünfte Tag des Monats?","五: いつ / ゴ • 日: ひ / ニチ"],["たて","縦","vertikal, Länge","vertical, length","↕️📏","Senkrecht stehen große Taten von oben nach unten!","たて / ジュウ"],["めがね","","Brille","glasses","👓🤓","Mit Brille sehen meine Augen (Me) mega scharf!",""],["ぶたにく","豚肉","Schweinefleisch","pork","🐷🥩","Ein Schwein (Buta) liefert saftiges Fleisch!","豚: ぶた / トン • 肉: ニク"],["ふとい","太い","dick, kräftig (rund/breit)","thick, fat (cylindrical)","🐘🪵","Vom vielen Futter wird man ganz schön dick!","ふとい / タイ"],["おてあらい","お手洗い","Toilette (höflich)","restroom (polite)","🚻🧼","Auf dem WC wäscht man sich die Hände!","手: て / シュ • 洗: あらう / セン"],["おべんとう","お弁当","Bento, Lunchbox","bento box lunch","🍱🥢","Obendrein passt alles perfekt in die Lunchbox!","弁: ベン • 当: あたる / トウ"],["ばんごはん","晩御飯","Abendessen (höflich)","dinner (polite)","🍽️🌙","Abends (Ban) kommt das Essen (Gohan) auf den Tisch!","晩: バン • 御: おん〜 / ギョ • 飯: めし / ハン"],["りゅうがくせい","留学生","Austauschstudent","exchange student","🎓✈️","Ein Student (Gakusei) reist rüber ins Ausland!","留: とめる / リュウ • 学: まなぶ / ガク • 生: いきる / セイ"],["かたかな","","Katakana","katakana","🈂️📝","Zackige Kanten wie ein Katana-Schwert!",""],["なる","","werden","to become","🌱🦋","Na, ruh dich nicht aus, aus dir soll was werden!",""],["ひらがな","","Hiragana","hiragana","あ📝","Hier ganz rund und weich geschrieben!",""],["くもる","曇る","bewölkt werden","to get cloudy","☁️🌥️","Kumuluswolken ziehen auf und trüben den Himmel!","くもる / ドン"],["キロメートル","","Kilometer (ausgeschrieben)","kilometer (full)","🛣️📏","Klingt genau wie Kilometer!",""],["ぼたん","","Knopf","button","🔘🧥","Wie ein englischer Button am Hemd!",""],["や","屋","-laden (Endung, z. B. 本屋)","-shop (suffix, e.g. bookstore)","🏠🏪","Ja, unterm Dach befindet sich der kleine Laden!","や / オク"],["はし","箸","Essstäbchen","chopsticks","🥢🍜","Hasch dir das Essen schnell mit den Stäbchen!","はし / チョ"],["ひるごはん","昼ご飯","Mittagessen","lunch","☀️🍱","Mittags (Hiru) gibt's ein leckeres Essen!","昼: ひる / チュウ • 飯: めし / ハン"],["いりぐち","入口","Eingang (allgemein)","entrance (general)","🚪➡️","Irren ausgeschlossen, hier geht's rein!","入: いる / ニュウ • 口: くち / コウ"],["いいえ","","nein","no","🙅‍♂️❌","Iih, bloß nicht, auf gar keinen Fall!",""],["あまり","","Rest, (nicht) sehr","remainder, not very","🍰📉","Am Ende bleibt nur noch ein kleiner Rest!",""],["さす","差す","scheinen (Sonne), aufspannen","to shine, hold up (umbrella)","☀️✨","Die Sonne scheint so hell, dass es fast sticht!","さす / サ"],["ある","","sein, existieren","to be, to exist","📦✅","Alles da, es ist alles rundum vorhanden!",""],["エスカレーター","","Rolltreppe","escalator","🏬🪜","Klingt genau wie Escalator!",""],["やおや","八百屋","Gemüsehändler","greengrocer","🥕🍎","Ja, oh ja, frisches Gemüse im Laden!","八: や / ハチ • 百: もも / ヒャク • 屋: や / オク"],["おととし","一昨年","vorletztes Jahr","year before last","📆⏪","Oh, das ist schon zwei Jahre (Toshi) her!","一: ひと〜 / イチ • 昨: サク • 年: とし / ネン"],["あちら","","dort drüben (höflich)","over there (polite)","👉⛰️","Ach, schau mal dort drüben hin!",""],["いつ","","wann","when","⏰❓","Ist's denn bald so weit? Wann geht's los?",""],["いくら","","wie viel?","how much?","💴❓","Ich kauf's, aber wie viel kostet es?",""],["あそこ","","dort drüben (normal)","over there (plain)","📍👉","Ach so, da hinten ganz weit weg!",""],["あれ","","das dort","that over there","👆📦","Ach, reiche mir doch bitte das dort drüben!",""],["いつも","","immer","always","♾️🔁","Ist's so wie immer? Ja, jedes Mal!",""],["あなた","","du, Sie","you","🫵😊","Ah, na da bist du ja endlich!",""],["うるさい","","laut, nervig","noisy, annoying","🔊🙉","Diese Uhr tickt so laut und nervig!",""],["はつか","二十日","20. Tag, 20 Tage","20th day, 20 days","📅2️⃣0️⃣","Am zwanzigsten Tag hat's kaum noch Geduld!","二: ふた / ニ • 十: とお / ジュウ • 日: ひ / ニチ"],["いる","","brauchen, nötig sein","to need","🙋‍♂️❗","Irr ich mich oder brauchst du das wirklich?",""],["あの","","jenes (dort)","that (over there)","👉👀","Ah, noch jenes Ding dort drüben!",""],["さらいねん","再来年","übernächstes Jahr","year after next","📅⏩","Nach dem nächsten Jahr (Rainen) kommt's übernächste!","再: ふたたび / サイ • 来: くる / ライ • 年: とし / ネン"],["しょうゆ","醤油","Sojasauce","soy sauce","🍶🍣","Schon wieder Sojasauce, die zeig ich (show you) dir!","醤: ひしお / ショウ • 油: あぶら / ユ"],["ななつ","七つ","sieben (Dinge)","seven","7️⃣🎲","Na, na, zu siebt wird's gemütlich!","なな / なの / シチ"],["できる","","können, fertig sein","to be able, ready","💪✅","Der Krieger kann das und kriegt es fertig!",""],["いくつ","","wie viele?, wie alt?","how many?, how old?","🔢❓","Wie viele sind es?",""],["のぼる","上る","hinaufsteigen","to climb, ascend","🧗‍♂️⛰️","Nach oben geht's, nur Mut beim Klettern!","うえ / うわ〜 / ジョウ"],["はじめ","始め","Anfang, Beginn","beginning, start","🏁🚀","Ha, schieb mal den Startschuss an!","はじめる / シ"],["また","","wieder, erneut","again, also","🔁👋","Mach's doch einfach noch mal!",""],["かける","","aufhängen, anrufen","to hang, to call","🧥📞","Jacke aufhängen oder kurz anrufen, klack!",""],["ここのつ","九つ","neun (Dinge)","nine","9️⃣🥥","Neun Kokosnüsse zählen wir dazu!","ここの / キュウ"],["ゆうべ","夕べ","gestern Abend","last night","🌆🌙","Jubelnd feiern wir den schönen Abend!","ゆう / セキ"],["スリッパ","","Hausschuhe","slippers","🩴🏠","Klingt genau wie englisch Slippers!",""],["よっか","四日","4. Tag, 4 Tage","4th day, 4 days","📅4️⃣","Jo, vier Tage lang machen wir Yoga!","四: よ / シ • 日: ひ / ニチ"],["とおか","十日","10. Tag, 10 Tage","10th day, 10 days","📅🔟","Zehn Tage lang feiern wir im Toga-Gewand!","十: とお / ジュウ • 日: ひ / ニチ"],["なのか","七日","7. Tag, 7 Tage","7th day, 7 days","📅7️⃣","Na, noch sieben Tage bis zum Ziel!","七: なな / シチ • 日: ひ / ニチ"],["どの","","welcher, welche","which","🤔❓","Doch noch unentschlossen, welches von allen?",""],["ください","","bitte geben Sie","please give me","🙏🎁","Guck da, sei so nett und gib es mir!",""],["かわ","河","großer Strom / Fluss","large river / stream","🏞️🌊","Am Fluss fährt ein Kajak auf klarem Wasser!","かわ / カ"],["さい","歳","Jahre alt (Alter)","years old (age)","🎂⏳","Seid ihr schon zwanzig Jahre alt?","サイ / セイ"],["コンビニ","","Minimarkt (Kurzform)","convenience store (short)","🏪🍙","Kurz für Convenience Store, immer offen!",""],["コンビニエンスストア","","Minimarkt (Langform)","convenience store (full)","🏪🌙","Klingt wie Convenience Store!",""],["ひとつき","一月","ein Monat","one month","🗓️1️⃣","Ein (Hito) ganzer Mond (Tsuki) ist ein Monat!","一: ひと〜 / イチ • 月: つき / ゲツ"],["なぜ","","warum (formell/schriftl.)","why (formal/written)","🤷‍♂️❓","Na, zeig mal, warum das so ist!",""],["かわいい","","niedlich, süß (Aussehen)","cute, lovely","🐱💖","Oh wie niedlich, da ruft jeder kawaii!",""],["だんだん","","allmählich","gradually","📈🐢","Dann, dann wird es Schritt für Schritt mehr!",""],["やさしい","","einfach (Aufgabe), sanft","easy, gentle","👌😌","Ja, sachte, das ist ganz leicht!",""],["わかる","","verstehen","to understand","💡🧠","War klar, jetzt hab ich's verstanden!",""],["おまわりさん","","Polizist (freundl. Alltag)","police officer (friendly)","👮‍♂️🚨","Der Polizist dreht immer seine Runden!",""],["れい","零","Null","zero","0️⃣⭕","Rein gar nichts bleibt übrig, genau Null!","レイ"],["たくさん","","jede Menge, viel (Adv.)","a lot, plenty (adv.)","📚🏔️","Da stapeln sich tausend Sachen zu einer Menge!",""],["いろいろ","","verschiedene","various","🎨🌈","Viele bunte Farben (Iro) aller Art!",""],["かぶる","","aufsetzen (Hut)","to put on (head)","🧢👒","Eine Kappe über den Kopf ziehen!",""],["かかる","","dauern, kosten","to take (time/money)","⏱️💸","Das kostet Zeit und Geld, verflixte Karre!",""],["どこ","","wo","where","🗺️❓","Doch wo steckt es nur?",""],["おじいさん","","Großvater, Opa","grandfather","👴🎩","Oh je, Opa schläft schon wieder im Sessel!",""],["おばあさん","","Großmutter, Oma","grandmother","👵🧶","Oma backt uns den besten Kuchen!",""],["こちら","","hierher, diese Richtung","this way, here","👈😊","Komm hierher in meine Richtung!",""],["じゃあ","","na dann, also (locker)","well then (casual)","👋💬","Tja, dann machen wir's eben so!",""],["そして","","und dann (Reihung)","and then (sequence)","➡️🔗","So schritt es weiter, und dann!",""],["そちら","","dorthin, bei dir","that way, there","👉🙂","So ziemlich dort bei dir drüben!",""],["それ","","das (bei dir)","that, it","👉📦","So recht, genau das dort bei dir!",""],["それから","","danach, außerdem","after that, moreover","⏭️📖","Von da (Sore) an geht es klar weiter!",""],["つまらない","","langweilig","boring, dull","🥱💤","Zum Einschlafen öde, gar nicht spannend!",""],["とても","","sehr (Steigerung)","very (intensifier)","🤩🔥","Total und extrem viel!",""],["どう","","wie (Fragewort)","how","🤔💬","Doch wie genau soll das gehen?",""],["どれ","","welches","which one","🤷‍♀️❓","Welches von allen nehm ich?",""],["キログラム","","Kilogramm","kilogram","⚖️🏋️","Klingt fast genauso wie Kilogramm!",""],["グラム","","Gramm","gram","⚖️🪶","Klingt fast genauso wie Gramm!",""],["ページ","","Seite (Buch)","page","📄📖","Klingt genau wie das englische Page!",""],["メートル","","Meter","meter, metre","📏📐","Klingt genau wie Meter!",""],["ワイシャツ","","Business-Hemd (Katakana)","dress shirt (Katakana)","👔💼","Vom weißen Hemd (white shirt) abgeleitet!",""],["する","","tun, machen (Verb)","to do","🛠️🙌","Super, das tun und machen wir sofort!",""],["ぬるい","","lauwarm","lukewarm, tepid","☕😐","Nur ruhig, der Tee ist schon lauwarm!",""],["どちら","","welcher von beiden","which way, which one","↔️❓","Doch irren? Welcher von beiden Wegen?",""],["どなた","","wer? (höflich)","who? (polite)","🕵️❓","Wer ist denn da? Bitte höflich fragen!",""],["ここのか","九日","9. Tag, 9 Tage","9th day, 9 days","📅9️⃣","Neun Tage lang kocht man Kokos!","九: ここの / キュウ • 日: ひ / ニチ"],["ここ","","hier","here","📍⬇️","Komm doch genau hierher!",""],["じびき","字引","Wörterbuch (altmodisch)","dictionary (old-fashioned)","📖🔍","Die Zeichen (Ji) blitzschnell nachschlagen!","字: あざ / ジ • 引: ひく / イン"],["それでは","","nun denn, also (höflich)","well then (polite)","👉🎬","So reden wir also weiter, nun denn!",""],["ちょうど","","genau, exakt","exactly, just right","🎯👌","Schon doch, das passt haargenau!",""],["どうして","","warum (Alltag)","why (everyday)","🤨❓","Du stehst da und fragst: Warum bloß?",""],["ようか","八日","8. Tag, 8 Tage","8th day, 8 days","📅8️⃣","Jo, am achten Tag machen wir acht Yoga-Übungen!","八: や / ハチ • 日: ひ / ニチ"],["おいしい","","lecker, köstlich","delicious, tasty","😋🍰","Oh, ist das aber köstlich!",""],["まずい","","ungenießbar (Geschmack)","bad-tasting","🤢😖","Mach's zu, das schmeckt ja scheußlich!",""],["しかし","","jedoch (formell/schriftl.)","however (formal)","✋🔄","Schick war's, jedoch kam es anders!",""],["まだ","","noch (nicht)","still, (not) yet","⏳🐢","Mach da weiter, ich bin noch nicht fertig!",""],["なくす","","verlieren","to lose","🔑😥","Na, guckst du? Jetzt hab ich's verloren!",""],["はがき","","Postkarte","postcard","✉️🏖️","Ha, ganz fix eine Postkarte geschickt!",""],["むいか","六日","6. Tag, 6 Tage","6th day, 6 days","📅6️⃣","Muh, sechs Kühe am sechsten Tag!","六: む / ロク • 日: ひ / ニチ"],["まっすぐ","","geradeaus","straight ahead","⬆️🛣️","Marschier suchend immer geradeaus!",""],["この","","dieser, diese","this","👇📦","Komm, nimm genau dieses hier!",""],["やっつ","八つ","acht (Dinge)","eight","8️⃣🐙","Ja, zu acht Dingen sage ich nicht nein!","や / ハチ"],["むっつ","六つ","sechs (Dinge)","six","6️⃣🎲","Mutig zu sechst alles schaffen!","む / むい / ロク"],["きれい","","schön, sauber","pretty, clean","✨🌸","Kirschblütenschön und blitzblank sauber!",""],["つける","","einschalten, anmachen","to turn on","💡🔘","Zuck, und schon geht das Licht an!",""],["そうして","","und so, daraufhin","and so, consequently","➡️✨","So geschah es, und dann ging's weiter!",""],["これ","","dies, das hier","this one","👇✨","Komm, reiche mir das hier!",""],["ついたち","一日","1. Tag des Monats","1st day of month","📅1️⃣","Zu Beginn des Monats steht Tag eins!","一: ひと〜 / イチ • 日: ひ / ニチ"],["あめ","飴","Bonbon, Süßigkeit","candy","🍬🍭","Ah, mehr von den leckeren Bonbons!","あめ / やしなう / イ"],["そこ","","dort (bei dir)","there","👉📍","So komm doch dorthin zu dir!",""],["その","","jener, der (bei dir)","that, the","👉📘","So noch eins, genau das bei dir!",""],["ラジオカセット","","Kassettenradio","radio cassette","📻📼","Klingt genau wie Radio-Kassette!",""],["ちょっと","","ein bisschen, kurz (locker)","a bit, briefly (casual)","🤏⏱️","Schau doch nur kurz ein bisschen hin!",""],["すぐに","","sofort, gleich (zeitlich)","immediately, right away","⚡🏃","Super schnell, im Nu bin ich sofort da!",""],["など","","usw., und so weiter","etc., and so on","➕📝","Na, doch noch vieles mehr und so weiter!",""],["よく","","oft, gut (Adv.)","often, well (adv.)","👍🔁","Jo, gut gemacht und ganz oft geübt!",""],["おばさん","","Tante","aunt","👩👜","Das ist die Tante, nicht die Oma!",""],["ラジカセ","","Radio-Kassette (Ghettoblaster)","boombox / radio cassette","📻🎶","Kurz für Radio-Kassette, volle Musik!",""]];

    function createDefaultMasterEntries() {
      return BUILTIN_ENTRIES_RAW.map((r, i) => {
        const setIdx = Math.floor(i / 15) + 1;
        const setName = `JLPT N5 • Set ${String(setIdx).padStart(2, '0')}`;
        const kana = r[0];
        const kanji = r[1] || kana;
        return {
          id: `n5_${i}`,
          kana,
          kanji,
          de: r[2],
          en: r[3],
          scene: r[4] || '🇯🇵',
          bridge: r[5] || `${kana} = ${r[2]}`,
          readings: r[6] || '',
          romaji: kanaToApproxRomaji(kana),
          list: setName
        };
      });
    }

    /**
     * ============================================================================
     * 4. EINHEITLICHE ÄHNLICHKEITS-ENGINE (LEICHT / MITTEL / SCHWER)
     * ============================================================================
     */
    const KANJI_SIMILAR_GROUPS = [
      '日白百目月明', '人入八大太天夫犬', '木本休体来米東未末', '右左古友名石',
      '語話読言書誌誰計', '聞間門問開閉関', '土上干十下士出山', '千午年半分',
      '小少水子字', '万方力九七', '見貝買売目真', '金今会食飲飯飴館', '前後行待持時寺',
      '四西田国円口中回図園', '男女母毎安好妹姉妻婚', '電雨雲空雪天零', '新親立位章',
      '高京校社店病疲痛広座庫庭廊席', '車東軽転', '川三二一', '長張', '多外名夕',
      '近返辺週道過遠遅達違', '泳洗海池河洋消涼渡浴汚混測', '休体住位低仕他何作使供便借側働',
      '晴暗晩暖暑昨明早映曇', '紙細終結絵緑緒線締練縦紅', '茶花若英荷菓菜葉蔵薄薬苦落',
      '鉄鉛銀鍵鍋金', '押持掃授撮探手', '忘忙悪意心感思考'
    ];

    // Eingebettete Baustein-/Radikal-Zerlegung für Stufe 5 (Kanji just-in-time, keine extra Radikal-Liste!)
    const KANJI_COMPONENTS = {"一": ["eins", "一 ein Strich"], "七": ["sieben", "一 eins + 乚 Haken"], "万": ["zehntausend", "一 eins + 勹 umschließen"], "丈": ["Länge / robust", "十 zehn + 又 Hand"], "三": ["drei", "一 drei Striche"], "上": ["oben", "卜 darüber + 一 Linie"], "下": ["unten", "一 Linie + 卜 darunter"], "両": ["beide", "一 eins + 冂 Rahmen + 山 zwei Teile"], "並": ["aufreihen", "丷 zwei + 业 Basis"], "中": ["Mitte / innen", "口 Rahmen + 丨 Mitte"], "丸": ["rund / Kugel", "九 neun + 丶 Punkt"], "主": ["Herr / Haupt-", "丶 Flamme + 王 König"], "乗": ["einsteigen / fahren", "禾 Korn + 北 zwei Seiten"], "九": ["neun", "丿 Strich + 乙 Bogen"], "乳": ["Milch", "爫 Kralle + 子 Kind + 乚 Brust"], "事": ["Sache / Angelegenheit", "口 Mund + 彐 Hand + 亅 Stab"], "二": ["zwei", "一 zwei Striche"], "五": ["fünf", "一 oben + 乂 kreuzen + 一 unten"], "交": ["kreuzen / Austausch", "亠 Deckel + 父 kreuzen"], "京": ["Hauptstadt", "亠 Dach + 口 Turm + 小 klein"], "人": ["Mensch", "人 zwei Beine"], "今": ["jetzt", "𠆢 Dach + 乛 sammeln"], "仕": ["dienen / Arbeit", "亻 Mensch + 士 Krieger"], "他": ["andere", "亻 Mensch + 也 auch"], "休": ["ausruhen", "亻 Mensch + 木 Baum"], "会": ["treffen", "𠆢 Dach + 云 Wolke/sprechen"], "位": ["Rang / Position", "亻 Mensch + 立 stehen"], "低": ["niedrig", "亻 Mensch + 氐 tief"], "住": ["wohnen", "亻 Mensch + 主 Hausherr"], "体": ["Körper", "亻 Mensch + 本 Wurzel"], "何": ["was", "亻 Mensch + 可 möglich"], "作": ["machen / herstellen", "亻 Mensch + 乍 plötzlich"], "使": ["benutzen / Bote", "亻 Mensch + 吏 Beamter"], "供": ["begleiten / Kind", "亻 Mensch + 共 gemeinsam"], "便": ["bequem / Post", "亻 Mensch + 更 wechseln"], "借": ["leihen", "亻 Mensch + 昔 früher"], "側": ["Seite", "亻 Mensch + 則 Regel"], "傘": ["Regenschirm", "𠆢 Schirmdach + 人 vier Menschen + 十 Griff"], "働": ["arbeiten", "亻 Mensch + 動 bewegen"], "元": ["Ursprung / gesund", "二 zwei + 儿 Mensch"], "兄": ["älterer Bruder", "口 Mund + 儿 Beine"], "先": ["vorher / Lehrer", "牛 Fuß + 儿 Mensch"], "入": ["hineingehen", "入 Eingang"], "全": ["ganz / alle", "𠆢 Dach + 王 König"], "八": ["acht", "八 teilen"], "公": ["öffentlich", "八 teilen + 厶 privat"], "六": ["sechs", "亠 Deckel + 八 acht"], "円": ["Yen / rund", "冂 Rahmen + ┴ innen"], "冊": ["Band / Zählwort Bücher", "冂 Rahmen + 丨 gebundene Streifen"], "再": ["wieder / erneut", "一 eins + 冉 Gestell"], "写": ["kopieren / Foto", "冖 Dach + 与 geben"], "冬": ["Winter", "夂 gehen + 冫 Eis"], "冷": ["kalt / kühl", "冫 Eis + 令 Befehl"], "出": ["hinausgehen", "山 zwei Berge / Schritt hinaus"], "分": ["teilen / Minute", "八 teilen + 刀 Messer"], "切": ["schneiden", "七 sieben + 刀 Messer"], "初": ["Anfang / erst", "衤 Kleidung + 刀 Messer"], "利": ["Nutzen / Vorteil", "禾 Getreide + 刂 Messer"], "前": ["vor / vorne", "丷 oben + 月 Mond + 刂 Messer"], "力": ["Kraft", "力 Muskelarm"], "勉": ["sich anstrengen", "免 entkommen + 力 Kraft"], "動": ["bewegen", "重 schwer + 力 Kraft"], "勢": ["Schwung / Kraft", "埶 setzen + 力 Kraft"], "勤": ["arbeiten / Dienst", "菫 Lehm + 力 Kraft"], "北": ["Norden", "北 zwei Rücken an Rücken"], "匹": ["Zählwort Kleintiere", "匚 Kiste + 儿 Beine"], "医": ["Arzt / Medizin", "匚 Kiste + 矢 Pfeil"], "十": ["zehn", "十 Kreuz"], "千": ["tausend", "丿 Strich + 十 zehn"], "午": ["Mittag", "𠂉 oben + 十 zehn"], "半": ["halb", "丷 zwei + 干 teilen"], "南": ["Süden", "十 oben + 冂 Rahmen + 干 innen"], "危": ["gefährlich", "⺈ Mensch + 厂 Klippe + 厄 knien"], "卵": ["Ei", "卯 zwei Hälften + 丶 Dotter"], "厚": ["dick / tief", "厂 Klippe + 日 Sonne + 子 Kind"], "去": ["weggehen / vergangen", "土 Erde + 厶 weg"], "友": ["Freund", "𠂇 Hand + 又 Hand"], "取": ["nehmen", "耳 Ohr + 又 Hand"], "口": ["Mund", "口 Öffnung"], "古": ["alt", "十 zehn + 口 Mund"], "台": ["Podest / Zählwort Geräte", "厶 privat + 口 Mund"], "右": ["rechts", "𠂇 Hand + 口 Mund"], "号": ["Nummer / Ruf", "口 Mund + 丂 Klang"], "同": ["gleich / selbe", "冂 Rahmen + 一 eins + 口 Mund"], "名": ["Name", "夕 Abend + 口 Mund"], "向": ["Richtung / zuwenden", "丿 oben + 冂 Haus + 口 Fenster"], "吸": ["einatmen / saugen", "口 Mund + 及 erreichen"], "吹": ["blasen / wehen", "口 Mund + 欠 gähnen"], "呂": ["Wirbel / Bad", "口 zwei verbundene Öffnungen"], "味": ["Geschmack", "口 Mund + 未 noch nicht"], "呼": ["rufen", "口 Mund + 乎 Atem"], "咲": ["blühen", "口 Mund + 关 lachen"], "問": ["fragen", "門 Tor + 口 Mund"], "喫": ["genießen / Tee trinken", "口 Mund + 契 Vertrag"], "四": ["vier", "囗 Rahmen + 儿 innen"], "回": ["Mal / drehen", "囗 außen + 口 innen"], "困": ["in Not sein", "囗 Rahmen + 木 Baum"], "図": ["Plan / Zeichnung", "囗 Rahmen + ⺍ Inhalt"], "国": ["Land", "囗 Grenze + 玉 Juwel"], "園": ["Park / Garten", "囗 Mauer + 袁 Gewand"], "土": ["Erde / Boden", "土 Kreuz auf Boden"], "地": ["Boden / Ort", "土 Erde + 也 auch"], "堂": ["Halle / Saal", "尚 hoch + 土 Erde"], "塩": ["Salz", "土 Erde + 監 Becken + 皿 Schale"], "士": ["Gelehrter / Krieger", "十 zehn + 一 Basis"], "声": ["Stimme", "士 oben + 尸 Körper"], "売": ["verkaufen", "士 oben + 冖 Dach + 儿 Beine"], "変": ["verändern / seltsam", "亦 auch + 攵 schlagen"], "夏": ["Sommer", "頁 Kopf + 夂 gehen"], "夕": ["Abend", "夕 Halbmond"], "外": ["außen", "夕 Abend + 卜 Orakel"], "多": ["viel", "夕 zweimal Abend"], "夜": ["Nacht", "亠 Dach + 亻 Mensch + 夕 Abend"], "大": ["groß", "大 Mensch mit offenen Armen"], "天": ["Himmel", "一 über + 大 groß"], "太": ["dick / fett", "大 groß + 丶 Punkt"], "夫": ["Ehemann", "二 zwei + 人 Mensch"], "奥": ["Innen / Ehefrau", "宀 Dach + 米 Reis + 大 groß"], "女": ["Frau", "女 kniende Gestalt"], "好": ["mögen / gut", "女 Frau + 子 Kind"], "妹": ["jüngere Schwester", "女 Frau + 未 noch nicht"], "妻": ["Ehefrau", "十 + 彐 Hand + 女 Frau"], "姉": ["ältere Schwester", "女 Frau + 市 Stadt"], "始": ["beginnen", "女 Frau + 台 Podest"], "婚": ["Heirat", "女 Frau + 昏 Dämmerung"], "嫌": ["nicht mögen", "女 Frau + 兼 doppelt"], "子": ["Kind", "子 Kind mit Armen"], "字": ["Schriftzeichen", "宀 Dach + 子 Kind"], "学": ["lernen / Schule", "⺍ Funken + 冖 Dach + 子 Kind"], "安": ["billig / sicher", "宀 Dach + 女 Frau"], "官": ["Beamter / Amt", "宀 Dach + 㠯 Gebäude"], "室": ["Zimmer / Raum", "宀 Dach + 至 ankommen"], "家": ["Haus / Familie", "宀 Dach + 豕 Schwein"], "宿": ["Herberge / Hausaufgabe", "宀 Dach + 亻 Mensch + 百 hundert"], "寒": ["kalt (Wetter)", "宀 Dach + 井 Stroh + 冫 Eis"], "寝": ["schlafen", "宀 Dach + 丬 Bett + 彐 Hand + 又"], "封": ["versiegeln / Umschlag", "圭 Erde + 寸 Hand"], "小": ["klein", "小 drei kleine Teile"], "少": ["wenig", "小 klein + 丿 Abstrich"], "局": ["Amt / Büro", "尸 Dach + 句 Satz"], "屋": ["Laden / Dach", "尸 Dach + 至 ankommen"], "履": ["Schuhe anziehen", "尸 Körper + 復 Schritt"], "山": ["Berg", "山 drei Gipfel"], "川": ["Fluss", "川 drei Strömungen"], "左": ["links", "𠂇 Hand + 工 Arbeit"], "差": ["Unterschied", "羊 Schaf + 工 Arbeit"], "布": ["Stoff / Tuch", "𠂇 Hand + 巾 Tuch"], "帰": ["heimkehren", "刂 + 彐 Hand + 冖 + 巾 Tuch"], "帽": ["Hut / Mütze", "巾 Tuch + 冒 bedecken"], "干": ["trocknen", "干 Gestell"], "年": ["Jahr", "𠂉 oben + 干 Gestell"], "幹": ["Stamm / Hauptlinie", "十 + 早 + 干 Stamm"], "広": ["weit / breit", "广 Dach + 厶 offen"], "店": ["Laden / Geschäft", "广 Dach + 占 Platz"], "度": ["Mal / Grad", "广 Dach + 廿 + 又 Hand"], "座": ["sitzen / Platz", "广 Dach + 坐 zwei Menschen auf Erde"], "庫": ["Lager / Garage", "广 Dach + 車 Wagen"], "庭": ["Garten / Hof", "广 Dach + 廷 Hof"], "廊": ["Flur / Korridor", "广 Dach + 郎 Raum"], "建": ["bauen", "廴 Weg + 聿 Pinsel"], "弁": ["Box / sprechen", "厶 + 廾 zwei Hände"], "引": ["ziehen", "弓 Bogen + 丨 Sehne"], "弟": ["jüngerer Bruder", "丷 + 弓 Bogen + 丨"], "弱": ["schwach", "弓 zwei Bögen + 冫 Federn"], "張": ["spannen / strecken", "弓 Bogen + 長 lang"], "強": ["stark", "弓 Bogen + 厶 + 虫 Insekt"], "弾": ["spielen (Instrument)", "弓 Bogen + 単 einzeln"], "当": ["treffen / wirklich", "⺍ oben + 彐 Hand"], "待": ["warten", "彳 Schritt + 寺 Tempel"], "後": ["nach / hinten", "彳 Schritt + 幺 Faden + 夂 Fuß"], "徒": ["zu Fuß / Schüler", "彳 Schritt + 走 laufen"], "御": ["höflich / lenken", "彳 Schritt + 卸 steuern"], "忘": ["vergessen", "亡 weg + 心 Herz"], "忙": ["beschäftigt", "忄 Herz + 亡 weg"], "悪": ["schlecht / böse", "亜 unter + 心 Herz"], "意": ["Sinn / Bedeutung", "音 Klang + 心 Herz"], "戸": ["Tür", "戸 Flügeltür"], "所": ["Ort / Stelle", "戸 Tür + 斤 Axt"], "手": ["Hand", "手 Finger"], "押": ["drücken", "扌 Hand + 甲 Panzer"], "持": ["halten / haben", "扌 Hand + 寺 Tempel"], "掃": ["fegen / putzen", "扌 Hand + 彐 + 巾 Besen"], "授": ["lehren / verleihen", "扌 Hand + 受 empfangen"], "撮": ["fotografieren", "扌 Hand + 最 am meisten"], "教": ["lehren / unterrichten", "孝 Kind+alt + 攵 Stock"], "散": ["spazieren / verstreuen", "昔 + 月 + 攵 schlagen"], "文": ["Text / Satz", "文 Muster"], "料": ["Zutat / Gebühr", "米 Reis + 斗 Schöpfmaß"], "新": ["neu", "立 stehen + 木 Baum + 斤 Axt"], "方": ["Richtung / Person", "方 Kompass"], "旅": ["Reise", "方 Fahne + 𠂉 + 氏 Menschen"], "族": ["Familie / Stamm", "方 Fahne + 矢 Pfeil"], "日": ["Tag / Sonne", "日 Sonne"], "早": ["früh", "日 Sonne + 十 Baum"], "明": ["hell / klar", "日 Sonne + 月 Mond"], "映": ["spiegeln / Film", "日 Sonne + 央 Mitte"], "春": ["Frühling", "三 drei + 人 Mensch + 日 Sonne"], "昨": ["gestern", "日 Sonne + 乍 kurz"], "昼": ["Mittag / Tag", "尺 Maß + 旦 Sonnenaufgang"], "時": ["Zeit / Stunde", "日 Sonne + 寺 Tempel"], "晩": ["Abend", "日 Sonne + 免 später"], "晴": ["sonnig / klar", "日 Sonne + 青 blau"], "暇": ["freie Zeit", "日 Sonne + 叚 frei"], "暑": ["heiß (Wetter)", "日 Sonne + 者 Person"], "暖": ["warm", "日 Sonne + 爰 Hand"], "暗": ["dunkel", "日 Sonne + 音 Klang"], "曇": ["bewölkt", "日 Sonne + 雲 Wolke"], "曜": ["Wochentag", "日 Sonne + 羽 Flügel + 隹 Vogel"], "曲": ["Melodie / biegen", "曲 gebogene Form"], "書": ["schreiben", "聿 Pinsel + 日 Blatt"], "月": ["Monat / Mond", "月 Mondsichel"], "有": ["vorhanden / berühmt", "𠂇 Hand + 月 Fleisch"], "服": ["Kleidung", "月 Körper + 卩 + 又 Hand"], "朝": ["Morgen", "十 zehn + 日 Sonne + 十 zehn + 月 Mond"], "木": ["Baum / Holz", "木 Stamm und Äste"], "本": ["Buch / Ursprung", "木 Baum + 一 Wurzel"], "机": ["Schreibtisch", "木 Holz + 几 Tischchen"], "村": ["Dorf", "木 Baum + 寸 Maß"], "来": ["kommen", "木 Baum + 丷 Ähren"], "杯": ["Tasse / Glas", "木 Holz + 不 nicht"], "東": ["Osten", "木 Baum + 日 Sonne dahinter"], "果": ["Frucht / Ergebnis", "田 Frucht + 木 Baum"], "校": ["Schule", "木 Holz + 交 Austausch"], "棚": ["Regal", "木 Holz + 朋 zwei Bretter"], "椅": ["Stuhl", "木 Holz + 奇 seltsam"], "業": ["Arbeit / Beruf", "业 oben + 木 Gestell"], "楽": ["Spaß / Musik", "白 + 幺 + 木 Instrument"], "構": ["Bau / kein Problem", "木 Holz + 冓 Balken"], "横": ["seitlich / quer", "木 Holz + 黄 gelb"], "橋": ["Brücke", "木 Holz + 喬 hoch"], "機": ["Maschine / Flugzeug", "木 Holz + 幾 fein"], "次": ["nächste", "冫 Eis + 欠 gähnen"], "欲": ["wollen / Begierde", "谷 Tal + 欠 verlangen"], "歌": ["Lied / singen", "哥 zweimal Stimme + 欠 Atem"], "止": ["anhalten / stoppen", "止 Fußabdruck"], "歩": ["gehen / Schritt", "止 Fuß + 少 Schritt"], "歯": ["Zahn", "止 oben + 米 Zähne + 凵 Kiefer"], "歳": ["Jahre alt", "止 + 戈 + 少 Zeit"], "死": ["sterben", "歹 Knochen + 匕 Mensch"], "段": ["Stufe / Treppe", "𠂆 Klippe + 殳 Werkzeug"], "母": ["Mutter", "母 Frau mit Punkten"], "毎": ["jeder / täglich", "𠂉 oben + 母 Mutter"], "気": ["Geist / Energie / Luft", "气 Dampf + メ Kreuz"], "水": ["Wasser", "水 Fluss mit Tropfen"], "汚": ["schmutzig", "氵 Wasser + 亏 krumm"], "池": ["Teich", "氵 Wasser + 也 auch"], "河": ["Fluss", "氵 Wasser + 可 möglich"], "油": ["Öl", "氵 Wasser + 由 Ursache"], "泳": ["schwimmen", "氵 Wasser + 永 ewig"], "洋": ["Ozean / westlich", "氵 Wasser + 羊 Schaf"], "洗": ["waschen", "氵 Wasser + 先 vorher"], "派": ["Stil / schick", "氵 Wasser + 𠂆 Zweig"], "浴": ["baden / duschen", "氵 Wasser + 谷 Tal"], "海": ["Meer", "氵 Wasser + 毎 täglich"], "消": ["löschen / ausmachen", "氵 Wasser + 肖 klein"], "涼": ["kühl / frisch", "氵 Wasser + 京 Hauptstadt"], "渡": ["überqueren / geben", "氵 Wasser + 度 Maß"], "漢": ["China / Kanji", "氵 Wasser + 艹 + 夫"], "濯": ["Wäsche waschen", "氵 Wasser + 羽 Flügel + 隹 Vogel"], "火": ["Feuer", "火 Flammen"], "灰": ["Asche / grau", "厂 Dach + 火 Feuer"], "点": ["Punkt / einschalten", "占 oben + 灬 Feuer"], "熱": ["heiß / Fieber", "埶 + 灬 Feuer"], "父": ["Vater", "父 gekreuzte Äxte"], "牛": ["Kuh / Rind", "牛 Hörner"], "物": ["Ding / Sache", "牛 Rind + 勿 Teil"], "犬": ["Hund", "大 groß + 丶 Punkt"], "狭": ["eng / schmal", "犭 Tier + 夹 klemmen"], "猫": ["Katze", "犭 Tier + 苗 Spross"], "玄": ["Eingang / tief", "亠 + 幺 Faden"], "理": ["Grund / ordnen", "王 Edelstein + 里 Dorf"], "瓶": ["Flasche", "并 + 瓦 Tongefäß"], "甘": ["süß", "廿 + 一 etwas im Mund"], "生": ["Leben / Schüler", "生 sprießende Pflanze"], "田": ["Reisfeld", "田 vier Parzellen"], "男": ["Mann", "田 Feld + 力 Kraft"], "町": ["Stadtteil / Städtchen", "田 Feld + 丁 Straße"], "画": ["Bild / Plan", "一 + 田 Feld + 凵 Rahmen"], "留": ["bleiben / Studium", "卯 + 田 Feld"], "番": ["Nummer / Reihe", "釆 + 田 Feld"], "疲": ["müde", "疒 Krankheit + 皮 Haut"], "病": ["Krankheit", "疒 Krankheit + 丙 Kern"], "痛": ["Schmerz", "疒 Krankheit + 甬 durch"], "白": ["weiß", "丶 Strahl + 日 Sonne"], "百": ["hundert", "一 eins + 白 weiß"], "皆": ["alle", "比 Vergleich + 白 weiß"], "皿": ["Teller", "皿 flache Schale"], "目": ["Auge", "目 Auge mit Pupille"], "真": ["wahr / echt / Foto", "十 + 目 Auge + ハ"], "着": ["ankommen / tragen", "羊 Schaf + 目 Auge"], "知": ["wissen / kennen", "矢 Pfeil + 口 Mund"], "短": ["kurz", "矢 Pfeil + 豆 Bohne"], "石": ["Stein", "厂 Klippe + 口 Fels"], "砂": ["Sand / Zucker", "石 Stein + 少 wenig"], "碗": ["Schale / Schüssel", "石 Stein + 宛 rund"], "磨": ["putzen / polieren", "麻 Hanf + 石 Stein"], "社": ["Firma / Schrein", "礻 Altar + 土 Erde"], "私": ["ich / privat", "禾 Getreide + 厶 privat"], "秋": ["Herbst", "禾 Getreide + 火 Feuer"], "空": ["Himmel / leer", "穴 Höhle + 工 Arbeit"], "窓": ["Fenster", "穴 Öffnung + 厶 + 心 Herz"], "立": ["stehen", "立 Mensch auf Boden"], "章": ["Kapitel / Abzeichen", "立 stehen + 早 früh / Abschnitt"], "符": ["Ticket / Zeichen", "⺮ Bambus + 付 anfügen"], "筆": ["Pinsel / Stift", "⺮ Bambus + 聿 schreiben"], "筒": ["Rohr / Hülle", "⺮ Bambus + 同 gleich"], "答": ["Antwort", "⺮ Bambus + 合 passen"], "箱": ["Kiste / Schachtel", "⺮ Bambus + 相 gegenseitig"], "箸": ["Essstäbchen", "⺮ Bambus + 者 Person"], "米": ["Reis", "米 Körner"], "糖": ["Zucker", "米 Reis + 唐 fein"], "紅": ["rot / schwarzer Tee", "糸 Faden + 工 Arbeit"], "紙": ["Papier", "糸 Faden + 氏 Familie"], "細": ["dünn / fein", "糸 Faden + 田 Feld"], "終": ["enden / Schluss", "糸 Faden + 冬 Winter"], "結": ["binden / heiraten", "糸 Faden + 吉 Glück"], "絵": ["Bild / Zeichnung", "糸 Faden + 会 treffen"], "緑": ["grün", "糸 Faden + 录 Wasser"], "緒": ["zusammen / Schnur", "糸 Faden + 者 Person"], "線": ["Linie / Bahnlinie", "糸 Faden + 泉 Quelle"], "締": ["zubinden / schließen", "糸 Faden + 帝 Kaiser"], "練": ["üben / trainieren", "糸 Faden + 東 Osten"], "縦": ["senkrecht / längs", "糸 Faden + 従 folgen"], "置": ["hinstellen / legen", "罒 Netz + 直 gerade"], "習": ["lernen / üben", "羽 Flügel + 白 weiß"], "者": ["Person", "耂 alt + 日 Sonne"], "耳": ["Ohr", "耳 Ohrmuschel"], "聞": ["hören / fragen", "門 Tor + 耳 Ohr"], "肉": ["Fleisch", "冂 Stück + 人 zwei Fasern"], "背": ["Rücken / Größe", "北 Rücken + 月 Körper"], "脱": ["ausziehen", "月 Körper + 兑 lösen"], "腹": ["Bauch", "月 Körper + 复 voll"], "自": ["selbst", "自 Nase"], "船": ["Schiff / Boot", "舟 Boot + 八 + 口"], "良": ["gut", "丶 + 艮 solide"], "色": ["Farbe", "⺈ oben + 巴 Gestalt"], "花": ["Blume", "艹 Gras + 化 wandeln"], "若": ["jung", "艹 Gras + 右 rechts"], "英": ["Englisch / Blüte", "艹 Gras + 央 Mitte"], "茶": ["Tee", "艹 Gras + 人 Mensch + 木 Baum"], "荷": ["Gepäck", "艹 Gras + 何 was"], "菓": ["Süßigkeit", "艹 Gras + 果 Frucht"], "菜": ["Gemüse", "艹 Gras + 采 pflücken"], "葉": ["Blatt / Wort", "艹 Gras + 世 Welt + 木 Baum"], "蔵": ["Lager / Kühlschrank", "艹 Gras + 臣 + 戈"], "薄": ["dünn / blass", "艹 Gras + 氵 Wasser + 専"], "薬": ["Medizin", "艹 Gras + 楽 Heilung"], "行": ["gehen", "彳 Schritt + 亍 Kreuzung"], "西": ["Westen", "西 Vogelnest"], "見": ["sehen", "目 Auge + 儿 Beine"], "覚": ["merken / aufwachen", "⺍ + 冖 + 見 sehen"], "親": ["Eltern / freundlich", "立 stehen + 木 Baum + 見 sehen"], "角": ["Ecke / Horn", "⺈ + 用 Horn"], "言": ["sagen / Wort", "言 Schallwellen aus Mund"], "計": ["messen / Uhr", "言 Wort + 十 zehn"], "話": ["sprechen / Geschichte", "言 Wort + 舌 Zunge"], "誌": ["Zeitschrift", "言 Wort + 志 Wille"], "誕": ["Geburt", "言 Wort + 延 lang"], "語": ["Sprache", "言 Wort + 五 fünf + 口 Mund"], "読": ["lesen", "言 Wort + 売 verkaufen"], "誰": ["wer", "言 Wort + 隹 Vogel"], "警": ["warnen / Polizei", "敬 achten + 言 Wort"], "豚": ["Schwein", "月 Fleisch + 豕 Schwein"], "貝": ["Muschel / Geld", "目 + ハ Muschel"], "財": ["Vermögen / Geldbeutel", "貝 Geld + 才 Talent"], "買": ["kaufen", "罒 Netz + 貝 Geld"], "貸": ["verleihen", "代 ersetzen + 貝 Geld"], "賑": ["lebhaft / belebt", "貝 Geld + 辰 viel"], "質": ["Qualität / Frage", "斤 zwei Äxte + 貝 Wert"], "赤": ["rot", "土 Erde + 火 Glut"], "走": ["rennen / laufen", "土 Erde + 止 Fuß"], "起": ["aufstehen / aufwachen", "走 laufen + 己 selbst"], "足": ["Fuß / genügen", "口 Knie + 止 Fuß"], "車": ["Auto / Wagen", "車 Achse und Räder"], "転": ["rollen / Fahrrad", "車 Wagen + 云 drehen"], "軽": ["leicht (Gewicht)", "車 Wagen + 圣 leicht"], "辛": ["scharf / hart", "立 + 十 Nadel"], "辞": ["Wort / Wörterbuch", "舌 Zunge + 辛 scharf"], "辺": ["Gegend / Nähe", "辶 Weg + 刀 Seite"], "近": ["nah", "辶 Weg + 斤 Axt"], "返": ["zurückgeben", "辶 Weg + 反 zurück"], "週": ["Woche", "辶 Weg + 周 Runde"], "遅": ["spät / langsam", "辶 Weg + 犀 Nashorn"], "遊": ["spielen", "辶 Weg + 方 + 子 Kind"], "過": ["vorbeigehen / zu sehr", "辶 Weg + 咼 Wirbel"], "道": ["Weg / Straße", "辶 Weg + 首 Kopf"], "達": ["erreichen / Plural", "辶 Weg + 幸 Glück"], "違": ["anders / falsch", "辶 Weg + 韋 herum"], "遠": ["weit / fern", "辶 Weg + 袁 weit"], "邪": ["Erkältung / böse", "牙 Zahn + 阝 Ort"], "部": ["Teil / Zimmer", "立 + 口 + 阝 Ort"], "郵": ["Post", "垂 hängen + 阝 Ort"], "酒": ["Alkohol / Sake", "氵 Wasser + 酉 Krug"], "醤": ["Sojasauce", "将 + 酉 Krug"], "重": ["schwer / wichtig", "千 + 里 Dorf"], "野": ["Feld / Gemüse", "里 Dorf + 予 offen"], "金": ["Gold / Geld / Freitag", "𠆢 Dach + 王 + 丷 Nuggets"], "鉄": ["Eisen / Bahn", "金 Metall + 失"], "鉛": ["Blei / Bleistift", "金 Metall + 㕣 Tal"], "銀": ["Silber / Bank", "金 Metall + 艮 fest"], "鍵": ["Schlüssel", "金 Metall + 建 bauen"], "長": ["lang / Chef", "長 langes Haar"], "門": ["Tor", "門 Doppeltür"], "閉": ["schließen", "門 Tor + 才 Riegel"], "開": ["öffnen", "門 Tor + 开 öffnen"], "間": ["Zwischenraum / Zeit", "門 Tor + 日 Sonne"], "関": ["Grenze / betreffen", "門 Tor + 关 Riegel"], "降": ["herunterkommen / regnen", "阝 Hügel + 夂 + 㐄"], "院": ["Institut / Krankenhaus", "阝 Hügel + 完 fertig"], "除": ["entfernen / aufräumen", "阝 Hügel + 余 Rest"], "階": ["Stockwerk / Treppe", "阝 Hügel + 皆 alle"], "隣": ["Nachbar / nebenan", "阝 Hügel + 米 + 舛"], "雑": ["gemischt / Zeitschrift", "九 + 木 + 隹 Vogel"], "難": ["schwierig", "𦰩 + 隹 Vogel"], "雨": ["Regen", "雨 Wolke mit Tropfen"], "雪": ["Schnee", "雨 Regen + 彐 fegen"], "雲": ["Wolke", "雨 Regen + 云 Wolke"], "零": ["Null", "雨 Regen + 令 Tropfen"], "電": ["Strom / Elektrizität", "雨 Regen + 申 Blitz"], "青": ["blau / grün", "生 sprießen + 月"], "静": ["ruhig / leise", "青 blau + 争 Streit"], "面": ["Gesicht / Fläche", "面 Maske"], "靴": ["Schuh", "革 Leder + 化 formen"], "鞄": ["Tasche", "革 Leder + 包 einpacken"], "音": ["Klang / Geräusch", "立 stehen + 日 Mund"], "頃": ["ungefähr (Zeit)", "匕 + 頁 Kopf"], "頭": ["Kopf", "豆 Bohne + 頁 Kopf"], "頼": ["bitten / verlassen", "束 Bündel + 頁 Kopf"], "題": ["Thema / Aufgabe", "是 richtig + 頁 Kopf"], "顔": ["Gesicht", "彦 + 頁 Kopf"], "風": ["Wind / Stil", "几 Segel + 虫 Insekt"], "飛": ["fliegen", "飛 Flügel"], "食": ["essen / Nahrung", "𠆢 Dach + 良 gut"], "飯": ["Reis / Mahlzeit", "飠 Essen + 反 zurück"], "飲": ["trinken", "飠 Essen + 欠 gähnen"], "飴": ["Bonbon", "飠 Essen + 台 Podest"], "館": ["Gebäude / Halle", "飠 Essen + 官 Amt"], "駅": ["Bahnhof", "馬 Pferd + 尺 Station"], "高": ["hoch / teuer", "高 hoher Turm"], "魚": ["Fisch", "魚 Kopf, Körper, Flosse"], "鳥": ["Vogel", "鳥 Vogel mit Federn"], "鳴": ["zwitschern / klingeln", "口 Mund + 鳥 Vogel"], "鶏": ["Huhn", "奚 + 鳥 Vogel"], "鹸": ["Seife", "鹵 Salz + 僉 alle"], "黄": ["gelb", "艹 + 田 Feld + ハ"], "黒": ["schwarz", "里 + 灬 Feuer/Ruß"], "鼻": ["Nase", "自 Nase + 田 + 廾"], "離": ["trennen / weg", "离 + 隹 Vogel"], "込": ["hineingehen / voll", "辶 Weg + 入 hinein"], "鍋": ["Topf", "金 Metall + 咼 rund"], "混": ["mischen", "氵 Wasser + 昆 zusammen"], "身": ["Körper / selbst", "身 gewölbter Bauch"], "測": ["messen", "氵 Wasser + 則 Regel"], "吊": ["aufhängen", "口 + 巾 Tuch"], "革": ["Leder", "革 Tierhaut"], "看": ["anschauen / Schild", "手 Hand über + 目 Auge"], "板": ["Brett / Tafel", "木 Holz + 反 flach"], "産": ["hervorbringen / Produkt", "立 + 厂 + 生 Leben"], "無": ["ohne / nichts", "無 + 灬 Feuer"], "察": ["untersuchen / Polizei", "宀 Dach + 祭 prüfen"], "落": ["fallen / verlieren", "艹 Gras + 氵 Wasser + 各"], "席": ["Sitzplatz", "广 Dach + 廿 + 巾 Tuch"], "苦": ["bitter / schwer", "艹 Gras + 古 alt"], "探": ["suchen", "扌 Hand + 罙 tief"], "参": ["teilnehmen", "厶 + 大 + 彡"], "加": ["hinzufügen", "力 Kraft + 口 Mund"], "未": ["noch nicht", "木 Baum + kurzer Strich oben"], "末": ["Ende / Spitze", "木 Baum + langer Strich oben"], "寺": ["Tempel", "土 Erde + 寸 Maß"], "送": ["senden / bringen", "辶 Weg + 关"], "届": ["liefern", "尸 + 由"], "研": ["forschen / schleifen", "石 Stein + 开"], "究": ["erforschen", "穴 Höhle + 九 neun"], "世": ["Welt", "世 drei Jahrzehnte"], "界": ["Welt / Grenze", "田 Feld + 介 dazwischen"], "都": ["Metropole", "者 Person + 阝 Stadt"], "市": ["Stadt / Markt", "亠 + 巾 Marktstand"], "県": ["Präfektur", "目 + 𠃋 + 小"], "区": ["Bezirk", "匚 Rahmen + 乂"], "通": ["passieren / pendeln", "辶 Weg + 甬 durch"], "運": ["transportieren / Glück", "辶 Weg + 軍 Truppe"], "急": ["eilen / dringend", "⺈ + 彐 + 心 Herz"], "思": ["denken", "田 Kopf + 心 Herz"], "考": ["überlegen", "耂 alt + 丂"], "感": ["fühlen", "咸 + 心 Herz"], "心": ["Herz / Geist", "心 Herz"], "愛": ["Liebe", "爪 Kralle + 冖 Dach + 心 Herz + 夂 Schritt"], "悲": ["traurig", "非 nicht + 心 Herz"], "嬉": ["froh / glücklich", "女 Frau + 喜 Freude"], "喜": ["Freude", "吉 + 口 lächeln"], "怒": ["wütend", "奴 + 心 Herz"], "笑": ["lachen", "⺮ Bambus + 夭 beugen"], "泣": ["weinen", "氵 Wasser + 立 stehen"], "倍": ["doppelt / -fach", "亻 Mensch + 咅 spalten/verdoppeln"], "傷": ["Wunde / Verletzung", "亻 Mensch + 𠂉 + 昜 verletzen"], "免": ["befreien / Lizenz", "𠂊 Kopf + 口 + 儿 Beine"], "告": ["melden / verkünden", "牛 Rind + 口 Mund"], "喉": ["Hals / Kehle", "口 Mund + 侯 Fürst/Kehle"], "場": ["Ort / Platz", "土 Erde + 昜 Sonne/Fläche"], "宅": ["Wohnhaus / Zuhause", "宀 Dach + 乇 niederlassen"], "担": ["tragen / zuständig", "扌 Hand + 旦 Morgen/auflegen"], "捨": ["wegwerfen / aufgeben", "扌 Hand + 舎 Hütte/abgeben"], "更": ["erneuern / weiter", "一 + 日 + 乂 ändern"], "束": ["Bündel / binden", "木 Baum + 口 Band"], "泉": ["Quelle", "白 weiß (klar) + 水 Wasser"], "温": ["warm", "氵 Wasser + 昷 Schale/wärmen"], "湯": ["heißes Wasser", "氵 Wasser + 昜 Sonne/Hitze"], "濃": ["dickflüssig / stark", "氵 Wasser + 農 reichhaltig"], "焼": ["brennen / grillen", "火 Feuer + 尭 hoch lodern"], "約": ["Versprechen / ungefähr", "糸 Faden + 勺 schöpfen/binden"], "紫": ["Lila / Violett", "此 dieses + 糸 Seidenfaden"], "編": ["flechten / stricken", "糸 Faden + 扁 flach/weben"], "華": ["Pracht / Blüte / China", "艹 Gras/Blume + 化 Pracht/Wandel"], "許": ["erlauben / genehmigen", "言 Wort + 午 Mittag/öffnen"], "証": ["Beweis / Ausweis", "言 Wort + 正 richtig"], "詳": ["ausführlich / genau", "言 Wort + 羊 Schaf/fein"], "調": ["prüfen / Zustand / Ton", "言 Wort + 周 rundum"], "農": ["Landwirtschaft / Bauer", "曲 Feld + 辰 Muschel-Pflug"], "途": ["Weg / unterwegs", "辶 Weg + 余 übrig/Strecke"], "配": ["verteilen / liefern", "酉 Krug + 己 selbst"], "飾": ["schmücken / Deko", "飠 Essen/Glanz + 巾 Tuch"], "馬": ["Pferd", "馬 Mähne + 灬 vier Hufe"], "髪": ["Haar", "髟 langes Haar + 友 Freund"], "連": ["verbinden / mitnehmen", "辶 Weg + 車 Wagen"], "絡": ["verknüpfen / Kontakt", "糸 Faden + 各 jeder"], "予": ["vorher / planen", "マ + 了 voraus"], "選": ["wählen / aussuchen", "辶 Weg + 巽 auswählen"], "決": ["entscheiden", "氵 Wasser + 夬 durchbrechen"], "報": ["berichten / Meldung", "幸 + 卩 + 又 melden"], "議": ["beraten / Konferenz", "言 Wort + 義 Sinn"], "観": ["betrachten / sehen", "雚 + 見 sehen"], "光": ["Licht / Glanz", "⺌ Strahlen + 儿 Mensch"], "泊": ["übernachten", "氵 Wasser + 白 weiß/ruhen"], "払": ["bezahlen / wegwischen", "扌 Hand + 厶 weg"], "戻": ["zurückkehren", "戸 Tür + 大 groß"], "残": ["übrig bleiben / Rest", "歹 Knochen + 戋 wenig"], "増": ["zunehmen / wachsen", "土 Erde + 曽 stapeln"], "減": ["abnehmen / reduzieren", "氵 Wasser + 咸 weniger"], "続": ["fortsetzen / dauern", "糸 Faden + 売 weitergeben"], "慣": ["sich gewöhnen", "忄 Herz + 貫 durchziehen"], "驚": ["erschrecken / staunen", "敬 + 馬 Pferd scheut"], "助": ["helfen / retten", "且 + 力 Kraft"], "守": ["schützen / einhalten", "宀 Dach + 寸 Hand"], "祈": ["beten", "礻 Altar + 斤 Axt"], "願": ["wünschen / bitten", "原 Ursprung + 頁 Kopf"], "望": ["hoffen / blicken", "亡 + 月 Mond + 王"], "夢": ["Traum", "艹 + 罒 Auge + 夕 Abend"], "恋": ["Liebe / verliebt", "亦 + 心 Herz"], "育": ["aufziehen / erziehen", "亠 + 厶 + 月 Körper"], "卒": ["abschließen / fertig", "亠 + 人 + 十 Ende"], "職": ["Beruf / Stelle", "耳 Ohr + 音 Ton + 戈"], "給": ["versorgen / Gehalt", "糸 Faden + 合 passen"], "税": ["Steuer", "禾 Getreide + 兑 abgeben"], "費": ["Kosten / ausgeben", "弗 + 貝 Muschel/Geld"], "貯": ["sparen / lagern", "貝 Geld + 宀 Dach + 丁"], "預": ["anvertrauen / einzahlen", "予 vorher + 頁 Kopf"], "険": ["steil / Gefahr", "阝 Hügel + 僉 alle"], "騒": ["Lärm / unruhig", "馬 Pferd + 叉 + 虫"], "珍": ["selten / ungewöhnlich", "王 Edelstein + 㐱"], "普": ["gewöhnlich / normal", "並 nebeneinander + 日 Tag"], "特": ["besonders / speziell", "牛 Rind + 寺 Tempel"], "簡": ["einfach / schlicht", "竹 Bambus + 間 Raum"], "単": ["einzeln / einfach", "ツ + 甲 eins"], "複": ["mehrfach / komplex", "衤 Kleid + 复 doppelt"], "易": ["leicht / einfach", "日 Sonne + 勿 Wechsel"], "酸": ["sauer", "酉 Krug + 夋 Gärung"], "脂": ["Fett / Öl", "月 Fleisch + 旨 lecker"], "粉": ["Mehl / Pulver", "米 Reis + 分 teilen"], "豆": ["Bohne", "豆 Schale auf Fuß"], "氷": ["Eis", "水 Wasser + 丶 Kristall"], "沸": ["kochen (Wasser)", "氵 Wasser + 弗 sprudeln"], "煮": ["kochen / schmoren", "者 + 灬 Feuer"], "炒": ["anbraten / braten", "火 Feuer + 少 wenig"], "揚": ["frittieren / heben", "扌 Hand + 昜 hoch"], "蒸": ["dämpfen", "艹 + 丞 + 灬 Feuer"], "漬": ["einlegen / tränken", "氵 Wasser + 責 drücken"], "腐": ["verderben / Tofu", "府 + 肉 Fleisch"], "袋": ["Beutel / Tasche", "代 + 衣 Stoff"], "鏡": ["Spiegel", "金 Metall + 竟 glänzen"], "帯": ["Gürtel / Zone", "丗 + 冖 + 巾 Tuch"], "肌": ["Haut", "月 Körper + 几 glatt"], "首": ["Hals / Kopf", "丷 + 一 + 自 Gesicht"], "肩": ["Schulter", "戸 + 月 Körper"], "腕": ["Arm", "月 Körper + 宛 biegen"], "膝": ["Knie", "月 Körper + 桼 Gelenk"], "腰": ["Hüfte / Taille", "月 Körper + 要 Mitte"], "胸": ["Brust", "月 Körper + 匈 Herzraum"], "骨": ["Knochen", "冎 Gelenk + 月 Körper"], "血": ["Blut", "丿 Tropfen + 皿 Schale"], "汗": ["Schweiß", "氵 Wasser + 干 trocken"], "涙": ["Träne", "氵 Wasser + 戻 fließen"], "息": ["Atem / Sohn", "自 Nase + 心 Herz"], "咳": ["Husten", "口 Mund + 亥"], "治": ["heilen / regieren", "氵 Wasser + 台"], "診": ["untersuchen (Arzt)", "言 Wort + 㐱 prüfen"], "療": ["heilen / Therapie", "疒 Krankheit + 尞"], "術": ["Technik / Kunst", "行 Weg + 朮"], "検": ["prüfen / testen", "木 + 僉 prüfen"], "査": ["untersuchen", "木 + 且 prüfen"], "健": ["gesund / kräftig", "亻 Mensch + 建 aufbauen"], "康": ["Gesundheit / Ruhe", "广 Dach + 隶 + 氺"], "試": ["probieren / Prüfung", "言 Wort + 式 Form"], "験": ["testen / Erfahrung", "馬 Pferd + 僉 prüfen"], "受": ["empfangen / ablegen", "爫 Hand + 冖 + 又 Hand"], "合": ["passen / zusammen", "人 + 一 + 口 zusammen"], "格": ["Rang / Standard", "木 + 各 Form"], "数": ["Zahl / zählen", "娄 + 攵 zählen"], "順": ["Reihenfolge", "川 Fluss + 頁 Kopf"], "序": ["Ordnung / Anfang", "广 Dach + 予"], "例": ["Beispiel", "亻 Mensch + 列 Reihe"], "説": ["erklären", "言 Wort + 兑 klar"], "表": ["zeigen / Oberfläche", "表 außen"], "現": ["erscheinen / jetzt", "王 + 見 sichtbar"], "情": ["Gefühl / Lage", "忄 Herz + 青 klar"], "想": ["denken / vorstellen", "相 + 心 Herz"], "信": ["glauben / Vertrauen", "亻 Mensch + 言 Wort"], "認": ["anerkennen / erkennen", "言 Wort + 忍"], "賛": ["zustimmen", "夫 + 夫 + 貝"], "成": ["werden / gelingen", "戊 + 丁 vollenden"], "功": ["Erfolg / Leistung", "工 Werk + 力 Kraft"], "失": ["verlieren / Fehler", "失 entgleiten"], "敗": ["scheitern / Niederlage", "貝 + 攵 zerbrechen"], "勝": ["gewinnen", "月 + 券 + 力 Kraft"], "負": ["verlieren / tragen", "⺈ + 貝 tragen"], "戦": ["kämpfen / Match", "単 + 戈 Waffe"], "競": ["wetteifern", "立 stehen + 兄 Bruder + 立 stehen + 兄 Bruder"], "技": ["Technik / Kunst", "扌 Hand + 支 Zweig"], "能": ["Fähigkeit", "ム Kopf + 月 Körper + ヒ Löffel + ヒ Löffel"]};

    function levenshtein(a, b) {
      const m = a.length, n = b.length;
      if (m === 0) return n;
      if (n === 0) return m;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      return dp[m][n];
    }

    function entrySimilarityScore(a, b) {
      if (a.id === b.id) return -1;
      let score = 0;
      const ka = normalizeKana(a.kana);
      const kb = normalizeKana(b.kana);
      const maxLen = Math.max(ka.length, kb.length, 1);
      score += ((maxLen - levenshtein(ka, kb)) / maxLen) * 50;

      if (ka[0] && ka[0] === kb[0]) score += 16;
      if (ka.slice(-2) === kb.slice(-2) && ka.length >= 2) score += 14;
      if (Math.abs(ka.length - kb.length) <= 1) score += 8;

      const kA = String(a.kanji || '');
      const kB = String(b.kanji || '');
      for (const ch of kA) {
        if (/[\u4e00-\u9faf]/.test(ch)) {
          if (kB.includes(ch)) score += 34;
          else {
            for (const grp of KANJI_SIMILAR_GROUPS) {
              if (grp.includes(ch)) {
                for (const chB of kB) {
                  if (chB !== ch && grp.includes(chB)) { score += 26; break; }
                }
              }
            }
          }
        }
      }
      if (a.list === b.list) score += 10;
      return score;
    }

    function getGlobalKnownEntries() {
      const all = getAllEntries();
      return all.filter(e => isEntryIntroduced(e) || Boolean(store.srs && store.srs[e.id]));
    }

    function recordConfusionPair(targetEntry, wrongEntry) {
      if (!targetEntry || !wrongEntry || !targetEntry.id || !wrongEntry.id || targetEntry.id === wrongEntry.id) return 0;
      if (!store.confusions || typeof store.confusions !== 'object') store.confusions = {};
      if (!store.confusions[targetEntry.id] || typeof store.confusions[targetEntry.id] !== 'object') {
        store.confusions[targetEntry.id] = {};
      }
      store.confusions[targetEntry.id][wrongEntry.id] = (store.confusions[targetEntry.id][wrongEntry.id] || 0) + 1;
      persist();
      return store.confusions[targetEntry.id][wrongEntry.id];
    }

    function getConfusionCount(entryA, entryB) {
      if (!entryA || !entryB || !store.confusions) return 0;
      const aToB = (store.confusions[entryA.id] && store.confusions[entryA.id][entryB.id]) || 0;
      const bToA = (store.confusions[entryB.id] && store.confusions[entryB.id][entryA.id]) || 0;
      return aToB + bToA;
    }

    function getTopConfusionPartnerIds(entryId) {
      if (!entryId || !store.confusions) return [];
      const counts = {};
      const direct = store.confusions[entryId] || {};
      Object.entries(direct).forEach(([k, v]) => { counts[k] = (counts[k] || 0) + (Number(v) || 0); });
      Object.entries(store.confusions).forEach(([k, map]) => {
        if (k !== entryId && map && map[entryId]) {
          counts[k] = (counts[k] || 0) + (Number(map[entryId]) || 0);
        }
      });
      return Object.entries(counts)
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([k]) => k);
    }

    function pickDistractors(target, pool, count, difficulty) {
      if (!target || count <= 0) return [];
      const localPool = (pool || []).filter(e => e && e.id !== target.id);
      // Bekannte Wörter aus allen Listen sind IMMER als 50/50-Ablenkung aktiv!
      const globalKnown = getGlobalKnownEntries().filter(e => e && e.id !== target.id);
      const localIdSet = new Set(localPool.map(e => e.id));
      const externalKnown = globalKnown.filter(e => !localIdSet.has(e.id));

      const scoreAndSort = (arr) => {
        const scored = arr.map(e => ({ e, s: entrySimilarityScore(target, e) + Math.random() * 6 }));
        if (difficulty === 'easy') scored.sort((a, b) => a.s - b.s);
        else scored.sort((a, b) => b.s - a.s);
        return scored.map(x => x.e);
      };

      const picked = [];
      const seenIds = new Set([target.id]);
      const seenDe = new Set([String(target.de || '').trim().toLowerCase()]);
      const tryAdd = (cand) => {
        if (!cand || seenIds.has(cand.id) || picked.length >= count) return false;
        const dKey = String(cand.de || '').trim().toLowerCase();
        if (dKey && seenDe.has(dKey)) return false;
        seenIds.add(cand.id);
        if (dKey) seenDe.add(dKey);
        picked.push(cand);
        return true;
      };

      // 1) Bekannte Verwechslungspartner (Erzfeind-Paare) gezielt mit einstreuen (max 1 pro Runde bei medium, bis 2 bei hard)
      const confIds = getTopConfusionPartnerIds(target.id);
      if (confIds.length > 0 && difficulty !== 'easy') {
        const allKnownMap = new Map([...localPool, ...externalKnown].map(e => [e.id, e]));
        const maxConf = difficulty === 'hard' ? Math.min(2, Math.max(1, count - 1)) : 1;
        let addedConf = 0;
        for (const cid of confIds) {
          if (addedConf >= maxConf) break;
          const ce = allKnownMap.get(cid);
          if (ce && tryAdd(ce)) addedConf++;
        }
      }

      // 2) 50 % aus aktuellem Block/Liste + 50 % aus globalem Bekannt-Pool (ähnliche Kanji/Kana zuerst!)
      const localRanked = scoreAndSort(localPool);
      const globalRanked = scoreAndSort(externalKnown);
      const wantGlobal = externalKnown.length > 0 ? Math.floor((count - picked.length) / 2) : 0;
      const wantLocal = (count - picked.length) - wantGlobal;

      // Lokal auffüllen
      let addedLocal = 0;
      const localSrc = difficulty === 'medium'
        ? [...localRanked.slice(0, 1), ...localRanked.slice(1).sort(() => Math.random() - 0.5)]
        : localRanked;
      for (const c of localSrc) {
        if (addedLocal >= wantLocal) break;
        if (tryAdd(c)) addedLocal++;
      }

      // Global bekannt auffüllen (bevorzugt ähnliche Wörter aus den Top-Kandidaten)
      let addedGlobal = 0;
      const globalSrc = difficulty === 'medium'
        ? [...globalRanked.slice(0, 4).sort(() => Math.random() - 0.5), ...globalRanked.slice(4).sort(() => Math.random() - 0.5)]
        : globalRanked;
      for (const c of globalSrc) {
        if (addedGlobal >= wantGlobal) break;
        if (tryAdd(c)) addedGlobal++;
      }

      // Rest auffüllen, falls einer der Pools zu klein war
      for (const c of [...localSrc, ...globalSrc]) {
        if (picked.length >= count) break;
        tryAdd(c);
      }
      return picked.slice(0, count);
    }

    function pickClusteredSet(pool, count, difficulty) {
      if (pool.length <= count) return [...pool];
      if (difficulty === 'medium') return [...pool].sort(() => Math.random() - 0.5).slice(0, count);

      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      const chosen = [shuffled.shift()];
      while (chosen.length < count && shuffled.length > 0) {
        let bestIdx = 0;
        let bestScore = difficulty === 'hard' ? -Infinity : Infinity;
        for (let i = 0; i < shuffled.length; i++) {
          const cand = shuffled[i];
          const avgSim = chosen.reduce((acc, c) => acc + entrySimilarityScore(c, cand), 0) / chosen.length;
          const jitter = Math.random() * 6;
          if (difficulty === 'hard') {
            if (avgSim + jitter > bestScore) { bestScore = avgSim + jitter; bestIdx = i; }
          } else {
            if (avgSim - jitter < bestScore) { bestScore = avgSim - jitter; bestIdx = i; }
          }
        }
        chosen.push(shuffled.splice(bestIdx, 1)[0]);
      }
      return chosen;
    }

    /**
     * ============================================================================
     * 5. EINHEITLICHE MASTER-DATENBANK, SETTINGS & MIGRATION (v8)
     * ============================================================================
     */
    const STORE_KEY = 'n5_arcade_unified_v8';
    const AUTO_BACKUP_KEY = 'n5_arcade_autobackups_v1';
    const PREV_KEYS = ['n5_arcade_tutor_v7', 'n5_arcade_tutor_v6', 'n5_arcade_tutor_v5', 'n5_arcade_tutor_v4'];

    const OLD_DEFAULT_LISTS = new Set([
      "Begrüßung & Grundlagen", "Alltags-Verben", "Menschen & Familie", "Essen & Trinken", "Zeit & Orte", "Adjektive & Dinge",
      "Basics & Begrüßung", "Zahlen & Zählwörter", "Zeit & Kalender", "Körper & Gesundheit", "Unterwegs & Orte", "Farben, Natur & Tiere", "Adjektive & Alltag"
    ]);

    const TUTOR_STAGES = [
      { id: 1, icon: '👂', short: 'Hören',  title: 'Stufe 1: Hören + Bedeutung', desc: 'Ohr vor Auge – keine Schrift, nur Klang & Bild' },
      { id: 2, icon: '🔊', short: 'Klang',  title: 'Stufe 2: Klang ↔ Kana',      desc: 'Gehörtes in Kana erkennen & umgekehrt' },
      { id: 3, icon: '📖', short: 'Lesen',  title: 'Stufe 3: Stilles Lesen',     desc: 'Kana verstehen ohne Audio (Audio erst danach)' },
      { id: 4, icon: '⌨️', short: 'Abruf',  title: 'Stufe 4: Aktiver Abruf',     desc: 'Von der Bedeutung zum japanischen Wort' },
      { id: 5, icon: '漢', short: 'Kanji',  title: 'Stufe 5: Kanji & Bausteine', desc: 'Kanji über Bausteine & bekannte Wörter' },
      { id: 6, icon: '⚡', short: 'Tempo',  title: 'Stufe 6: Tempo (< 2,4 s)',   desc: 'Kana & Kanji gemischt auf einen Blick' }
    ];

    function uid(prefix = 'e') {
      return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    }

    function defaultGameErrorExplain() {
      return { kanji: true, memory: true, bingo: true, snap: true, meteor: true, bamboo: true, sumo: true, koi: true, shinkansen: true };
    }

    function defaultSettings() {
      return {
        lang: 'de',
        theme: 'light',
        fontSize: 'normal',
        soundEffects: true,
        speechEnabled: true,
        speechRate: 0.92,
        ttsEngine: 'system', // 'system' (iPhone/System-Stimme 0ms offline) | 'hd' (Google HD + Cache + Fallback)
        jaVoiceUri: '',
        globalKnownDistractors: true,
        errorExplainPolicy: 'smart',
        correctionMode: 'manual',
        correctionSeconds: 4,
        inputMode: 'romaji',
        appKbdMigrated: true,
        jpDisplay: 'both',
        promptDisplay: 'visual_text',
        difficulty: 'medium',
        shinBtnSide: 'left',
        izakayaShowTrans: true,
        gameErrorExplain: defaultGameErrorExplain(),
        geminiApiKey: '',
        geminiModel: 'gemini-helium',
        autoBackupMode: 'daily',
        lastFileBackupAt: 0,
        lastAutoSnapAt: 0,
        backupSnoozeUntil: 0
      };
    }

    const MAX_SRS_INTERVAL_MIN = 180 * 24 * 60; // Max. 180 Tage (verhindert Jahrtausend-Explosion!)

    function healSrsIntervals(srsMap) {
      if (!srsMap || typeof srsMap !== 'object') return {};
      const now = Date.now();
      const maxHealedMin = 30 * 24 * 60; // Reparierte Altwörter spätestens nach 30 Tagen wieder ins Onsen holen
      Object.values(srsMap).forEach(rec => {
        if (!rec || typeof rec !== 'object') return;
        if (typeof rec.intervalMin !== 'number' || !Number.isFinite(rec.intervalMin) || rec.intervalMin < 0) {
          rec.intervalMin = 1;
        }
        if (rec.intervalMin > MAX_SRS_INTERVAL_MIN) {
          rec.intervalMin = maxHealedMin;
          rec.dueAt = Math.min(rec.dueAt || (now + maxHealedMin * 60000), now + maxHealedMin * 60000);
        }
        if (rec.dueAt && rec.dueAt > now + MAX_SRS_INTERVAL_MIN * 60000) {
          rec.dueAt = now + maxHealedMin * 60000;
        }
      });
      return srsMap;
    }

    function getErrorExplainPolicy() {
      const p = store.settings && store.settings.errorExplainPolicy;
      return (p === 'always' || p === 'never' || p === 'smart') ? p : 'smart';
    }

    function shouldExplainErrors(game = runtime.activeGame, entry = null, opts = {}) {
      const policy = getErrorExplainPolicy();
      if (policy === 'never') return false;
      if (policy === 'always') return true;
      if (opts && opts.forceExplain) return true;

      // Ohne konkreten Eintrag (z. B. UI-Check): im Smart-Modus aktiv
      if (!entry || !entry.id) return true;

      // Smart-Modus: Nur erklären, wenn Nachvollziehen wirklich hilft — sonst nur kurzes rotes Flash-Licht!
      const prevRoundMistakes = (runtime.roundMistakeCountById && runtime.roundMistakeCountById[entry.id]) || 0;
      const ws = (store.wordStages && store.wordStages[entry.id]) || null;
      const srs = (store.srs && store.srs[entry.id]) || null;
      const wrongTotal = (ws && ws.wrongCount) || 0;
      const stage = (ws && ws.stage) || 0;
      const isDueOnsen = Boolean(srs && isItemDue(srs));
      const isShaky = Boolean(wrongTotal >= 2 || isDueOnsen || (srs && srs.reps > 0 && srs.streak === 0));
      const isFreshOrUnsure = Boolean(!ws || stage <= 2 || !srs || srs.streak === 0);

      // 1) 2.+ Fehler beim selben Wort in derselben Runde → immer erklären!
      if (prevRoundMistakes >= 1) return true;

      // 2) Memory: Nur bei verpasstem bekanntem Paar (nie bei blindem Aufdecken)
      if (game === 'memory') return Boolean(opts && opts.isMissedKnownPair);

      // 3) Timeout (Teller vorbeigefahren, Dach verpasst, Shinkansen Tür zu):
      //    Beim 1. Mal war man meist nur zu langsam → nur rotes Licht; außer das Wort ist bekannt wackelig
      if (opts && opts.isTimeout) return isShaky;

      // 4) Aktive Verwechslung oder Tippfehler:
      //    Bei neuem/unsicherem oder wackeligem Wort erklären; bei sicherem Wort (Flüchtigkeitsfehler) nur rotes Licht!
      return isShaky || isFreshOrUnsure;
    }

    const LEGACY_BAD_STD_KANA = {"n5_13":"たち","n5_16":"もと","n5_126":"エキ","n5_127":"わける","n5_160":"エ","n5_162":"フク","n5_200":"ふた","n5_251":"ニク","n5_265":"かわ","n5_301":"とお","n5_302":"まわる","n5_313":"み","n5_332":"サツ","n5_343":"きらう","n5_344":"たび","n5_361":"ひと","n5_362":"いつ","n5_374":"バン","n5_377":"よろず","n5_389":"バン","n5_398":"もも","n5_407":"ち","n5_412":"つの","n5_417":"かど","n5_419":"カイ","n5_425":"む","n5_427":"ダイ","n5_460":"なかば","n5_470":"よ","n5_471":"や","n5_480":"ここの","n5_490":"さかずき","n5_518":"そむく","n5_625":"とし","n5_635":"レイ"};
    const LEGACY_AMBIGUOUS_DE = {"n5_8":"Zeit","n5_34":"Zeit, Stunde","n5_132":"Zeit, ungefähr","n5_181":"Rang, ungefähr","n5_27":"Vater","n5_262":"Vater","n5_59":"Mutter","n5_280":"Mutter, Mama","n5_176":"älterer Bruder","n5_438":"älterer Bruder","n5_218":"ältere Schwester","n5_497":"ältere Schwester","n5_140":"Ehefrau","n5_444":"Ehefrau","n5_134":"Familie","n5_380":"Familie, Haushalt","n5_57":"groß","n5_211":"groß","n5_130":"klein","n5_263":"klein","n5_216":"heiß","n5_342":"heiß","n5_396":"dick, herzlich","n5_574":"dick, fett","n5_189":"kalt","n5_404":"kalt, eiskalt","n5_492":"dünn, blass","n5_558":"dünn, schmal","n5_429":"eng, schmal","n5_399":"süß","n5_630":"süß, niedlich","n5_408":"leicht","n5_632":"einfach, leicht","n5_234":"breit, weit","n5_386":"weit, fern","n5_235":"spät, langsam","n5_250":"langsam, ruhig","n5_291":"ruhig, still","n5_247":"rot","n5_350":"rot","n5_283":"weiß","n5_410":"weiß","n5_339":"blau","n5_449":"Blau","n5_388":"schwarz","n5_495":"Schwarz","n5_521":"gelb","n5_508":"Gelb","n5_367":"öffnen","n5_465":"aufgehen, öffnen","n5_381":"schließen","n5_522":"sich schließen","n5_400":"binden, zuziehen","n5_360":"anstehen, aufreihen","n5_531":"aufreihen","n5_74":"arbeiten","n5_312":"arbeiten, dienen","n5_42":"machen, bauen","n5_658":"tun, machen","n5_99":"lehren, zeigen","n5_164":"zeigen","n5_591":"scheinen, zeigen","n5_141":"ausgehen","n5_334":"ausgehen, schwinden","n5_87":"Lernen","n5_365":"lernen, üben","n5_397":"Putzen, Reinigung","n5_532":"putzen, polieren","n5_179":"rufen","n5_552":"zwitschern, rufen","n5_54":"essen","n5_266":"Essen","n5_0":"ich","n5_9":"selbst, ich","n5_2":"Mensch, Person","n5_41":"Richtung, Person","n5_31":"alle","n5_414":"alle, jeder","n5_17":"Auto","n5_238":"Auto","n5_22":"Frage, Problem","n5_239":"Frage","n5_55":"aber, jedoch","n5_671":"jedoch, aber","n5_58":"hinten, danach","n5_329":"hinten, hinter","n5_73":"morgen","n5_195":"Morgen","n5_79":"ein wenig","n5_689":"ein wenig, kurz","n5_114":"eins, ein Stück","n5_361":"eins","n5_122":"Tür","n5_390":"Tür","n5_133":"Film, Kino","n5_435":"Kino","n5_542":"Film","n5_167":"Polizist","n5_634":"Polizist","n5_204":"Wörterbuch","n5_664":"Wörterbuch","n5_303":"Mantel","n5_310":"Jacke, Mantel","n5_345":"Tasche","n5_455":"Tasche, Koffer","n5_356":"Hemd","n5_657":"Hemd, Oberhemd","n5_394":"Hälfte","n5_460":"Hälfte, halb","n5_433":"ja","n5_452":"ja, genau","n5_457":"Eingang, Flur","n5_588":"Eingang","n5_557":"Flur, Korridor","n5_496":"Bad, Badewanne","n5_536":"Bad","n5_517":"Toilette","n5_575":"Toilette, WC","n5_554":"Abendessen","n5_577":"Abendessen","n5_596":"dort drüben","n5_599":"dort drüben","n5_626":"Minimarkt","n5_627":"Minimarkt","n5_629":"warum","n5_667":"warum, wie","n5_651":"wie","n5_644":"na dann, also","n5_665":"nun denn, also","n5_88":"Fluss","n5_624":"Fluss","n5_105":"Laden, Geschäft","n5_585":"Dach, Laden","n5_63":"viel, zahlreich","n5_636":"viel, jede Menge","n5_65":"sehr, hart","n5_650":"sehr, äußerst","n5_320":"danke, sehr","n5_142":"Nacht","n5_374":"Abend, Nacht","n5_479":"Abend, Dämmerung","n5_617":"Abend, gestern Abend","n5_265":"Seite","n5_454":"Seite, seitlich","n5_296":"Nummer","n5_389":"Reihe, Nummer","n5_415":"Aufsatz","n5_468":"Text, Aufsatz","n5_551":"Kassettenrekorder","n5_694":"Kassettenrekorder","n5_614":"wieder, noch","n5_672":"noch, noch nicht","n5_3":"gut","n5_228":"geschickt, gut","n5_692":"gut, oft","n5_97":"schlecht","n5_670":"ungenießbar, schlecht","n5_118":"gleich","n5_690":"sofort, gleich","n5_499":"Mittag, Tag","n5_391":"Kilo, Kilometer","n5_583":"Kilometer","n5_490":"Becher, Glas (Zählwort)","n5_543":"Tasse, Becher","n5_645":"und dann","n5_648":"danach, und dann","n5_682":"und so, danach","n5_666":"genau, punktgenau"};

    function syncBuiltinStandardReadings(entries, defEntries) {
      if (!Array.isArray(entries) || !Array.isArray(defEntries)) return entries;
      const defById = new Map(defEntries.map(d => [d.id, d]));
      entries.forEach(e => {
        if (!e || !e.id) return;
        const d = defById.get(e.id);
        if (!d) return;
        // Korrigiert automatisch die 35 falschen Einzel-Kanji-Lesungen (z.B. 本 もと->ほん, 二 ふた->に, 背 そむく->せ) in gespeicherten Standard-Einträgen!
        const legacyBad = LEGACY_BAD_STD_KANA[e.id];
        if (legacyBad && e.kana === legacyBad && (e.id !== 'n5_13' || e.de === 'erreichen')) {
          e.kana = d.kana;
          e.romaji = d.romaji;
          e.de = d.de;
          e.en = d.en;
          e.bridge = d.bridge;
          e.readings = d.readings;
        }
        // Präzisiert automatisch mehrdeutige Standard-Bedeutungen (z.B. 時=Zeitpunkt/während vs 時間=Zeitdauer, 父=(mein) Vater vs お父さん=Vater höflich)
        const legacyAmb = LEGACY_AMBIGUOUS_DE[e.id];
        if (legacyAmb && e.de === legacyAmb) {
          e.de = d.de;
          e.en = d.en;
        }
        if (d.readings && (!e.readings || !String(e.readings).trim())) {
          e.readings = d.readings;
        }
        // Verkürzt automatisch alte Standard-Eselsbrücken mit doppeltem "Romaji – ..." Prefix (eigene Notizen bleiben unberührt!)
        if (d.bridge && e.bridge && (/^[A-Za-zĀĪŪĒŌāīūēō\s/\'-]{1,28}\s*(?:\([^\)]{1,24}\))?\s*[–—-]\s+/.test(e.bridge) || /^[A-Za-zĀĪŪĒŌāīūēō\s/\'-]{1,24}\s*\([\u3040-\u30ffー]+\)\s*:\s+/.test(e.bridge))) {
          e.bridge = d.bridge;
        }
      });
      return entries;
    }

    function loadState() {
      const defEntries = createDefaultMasterEntries();
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          const lists = Array.isArray(p.lists) && p.lists.length > 0 ? p.lists : [...DEFAULT_LISTS];
          const settings = {
            ...defaultSettings(),
            ...(p.settings || {}),
            errorExplainPolicy: (p.settings && ['smart', 'always', 'never'].includes(p.settings.errorExplainPolicy)) ? p.settings.errorExplainPolicy : 'smart',
            gameErrorExplain: { ...defaultGameErrorExplain(), ...((p.settings && p.settings.gameErrorExplain) || {}) }
          };
          if (!p.settings || !p.settings.appKbdMigrated) {
            settings.inputMode = 'romaji';
            settings.appKbdMigrated = true;
          }
          const loadedEntries = Array.isArray(p.entries) && p.entries.length > 0
            ? syncBuiltinStandardReadings(p.entries, defEntries)
            : defEntries;
          return {
            lists,
            entries: loadedEntries,
            activeLists: Array.isArray(p.activeLists) ? p.activeLists.filter(l => lists.includes(l)) : [lists[0]],
            srs: healSrsIntervals(p.srs || {}),
            wordStages: p.wordStages || {},
            tutorDone: p.tutorDone || {},
            tutorProgress: p.tutorProgress || {},
            tutorStepsCompleted: Number(p.tutorStepsCompleted) || 0,
            tutorWeakWords: p.tutorWeakWords || {},
            confusions: (p.confusions && typeof p.confusions === 'object') ? p.confusions : {},
            archivedLists: Array.isArray(p.archivedLists) ? p.archivedLists.filter(l => lists.includes(l)) : [],
            sealedListsEver: Array.isArray(p.sealedListsEver) ? p.sealedListsEver : [],
            brokenSealLists: Array.isArray(p.brokenSealLists) ? p.brokenSealLists : [],
            sealStorySeen: (p.sealStorySeen && typeof p.sealStorySeen === 'object') ? { first: Boolean(p.sealStorySeen.first), broken: Boolean(p.sealStorySeen.broken), restored: Boolean(p.sealStorySeen.restored) } : { first: false, broken: false, restored: false },
            restPasses: typeof p.restPasses === 'number' ? Math.max(0, Math.min(3, p.restPasses)) : 0,
            restPassUsedDates: Array.isArray(p.restPassUsedDates) ? p.restPassUsedDates : [],
            restPassMeta: (p.restPassMeta && typeof p.restPassMeta === 'object') ? p.restPassMeta : { lastRecordWeek: '', streakRewardedAt: 0, onsenCleanDays: 0, lastOnsenCleanDate: '' },
            achievements: (p.achievements && typeof p.achievements === 'object') ? p.achievements : {},
            introDone: Boolean(p.introDone),
            goshuinDates: (p.goshuinDates && typeof p.goshuinDates === 'object') ? p.goshuinDates : {},
            dojoMeta: (p.dojoMeta && typeof p.dojoMeta === 'object') ? p.dojoMeta : {},
            kanjiMeta: (p.kanjiMeta && typeof p.kanjiMeta === 'object') ? p.kanjiMeta : {},
            totalXp: p.totalXp || 0,
            dailyStreak: p.dailyStreak || 0,
            lastPlayDate: p.lastPlayDate || '',
            listRecords: p.listRecords || {},
            srsStats: p.srsStats || { bestRating: 0, clearedTotal: 0, clearedRounds: 0, xp: 0 },
            lastTutorList: p.lastTutorList && lists.includes(p.lastTutorList) ? p.lastTutorList : lists[0],
            settings,
            bestKanji: p.bestKanji || 0,
            bestMemory: p.bestMemory || 0,
            bestBingo: p.bestBingo || 0,
            bestBingoBlitz: p.bestBingoBlitz || 0,
            bestSnap: p.bestSnap || 0,
            bestMeteor: p.bestMeteor || 0,
            bestBamboo: p.bestBamboo || 0,
            bestSumo: p.bestSumo || 0,
            bestKoi: p.bestKoi || 0,
            bestShinkansen: p.bestShinkansen || 0,
            bestForge: p.bestForge || 0,
            bestIzakaya: p.bestIzakaya || 0
          };
        }

        // Migration von v7/v6/v5/v4: Eigene Benutzerlisten & -einträge übernehmen, alte Standard-Listen durch Japanese.app JLPT N5 ersetzen
        const legacyRaw = PREV_KEYS.map(k => localStorage.getItem(k)).find(Boolean);
        if (legacyRaw) {
          const p = JSON.parse(legacyRaw);
          const prevLists = Array.isArray(p.lists) ? p.lists : (Array.isArray(p.customLists) ? p.customLists : []);
          const userCustomLists = prevLists.filter(l => !OLD_DEFAULT_LISTS.has(l) && !DEFAULT_LISTS.includes(l));
          const lists = [...userCustomLists, ...DEFAULT_LISTS];

          const customEntries = [];
          const prevWords = Array.isArray(p.words) ? p.words : (Array.isArray(p.customWords) ? p.customWords : []);
          prevWords.forEach(w => {
            if (userCustomLists.includes(w.list) || String(w.id || '').startsWith('w_') || String(w.id || '').startsWith('cw_')) {
              const targetList = userCustomLists.includes(w.list) ? w.list : (userCustomLists[0] || DEFAULT_LISTS[0]);
              customEntries.push({
                id: w.id || uid('u'),
                kana: w.kana,
                kanji: w.kanji || w.kana,
                de: w.de || w.en || '',
                en: w.en || w.de || '',
                scene: w.scene || '🇯🇵',
                bridge: w.bridge || `${w.kana} = ${w.de}`,
                readings: '',
                romaji: w.romaji || kanaToApproxRomaji(w.kana),
                list: targetList
              });
            }
          });

          const settings = {
            ...defaultSettings(),
            ...(p.settings || {}),
            errorExplainPolicy: (p.settings && ['smart', 'always', 'never'].includes(p.settings.errorExplainPolicy)) ? p.settings.errorExplainPolicy : 'smart',
            gameErrorExplain: { ...defaultGameErrorExplain(), ...((p.settings && p.settings.gameErrorExplain) || {}) }
          };

          return {
            lists,
            entries: [...customEntries, ...defEntries],
            activeLists: userCustomLists.length > 0 ? [...userCustomLists, DEFAULT_LISTS[0]] : [DEFAULT_LISTS[0]],
            srs: {},
            wordStages: {},
            tutorDone: {},
            tutorProgress: {},
            goshuinDates: {},
            dojoMeta: {},
            totalXp: 0,
            dailyStreak: 0,
            lastPlayDate: '',
            listRecords: {},
            srsStats: { bestRating: 0, clearedTotal: 0, clearedRounds: 0, xp: 0 },
            lastTutorList: lists[0],
            settings,
            bestKanji: p.bestKanji || 0,
            bestMemory: p.bestMemory || 0,
            bestBingo: p.bestBingo || 0,
            bestBingoBlitz: p.bestBingoBlitz || 0,
            bestSnap: p.bestSnap || 0,
            bestMeteor: p.bestMeteor || 0
          };
        }
      } catch (e) {}

      return {
        lists: [...DEFAULT_LISTS],
        entries: defEntries,
        activeLists: [DEFAULT_LISTS[0]],
        srs: {},
        wordStages: {},
        tutorDone: {},
        tutorProgress: {},
        confusions: {},
        archivedLists: [],
        sealedListsEver: [],
        brokenSealLists: [],
        sealStorySeen: { first: false, broken: false, restored: false },
        restPasses: 0,
        restPassUsedDates: [],
        restPassMeta: { lastRecordWeek: '', streakRewardedAt: 0, onsenCleanDays: 0, lastOnsenCleanDate: '' },
        achievements: {},
        goshuinDates: {},
        dojoMeta: {},
        totalXp: 0,
        dailyStreak: 0,
        lastPlayDate: '',
        listRecords: {},
        srsStats: { bestRating: 0, clearedTotal: 0, clearedRounds: 0, xp: 0 },
        lastTutorList: DEFAULT_LISTS[0],
        settings: defaultSettings(),
        bestKanji: 0,
        bestMemory: 0,
        bestBingo: 0,
        bestBingoBlitz: 0,
        bestSnap: 0,
        bestMeteor: 0,
        bestForge: 0,
        bestIzakaya: 0
      };
    }

    const store = loadState();
    function persist() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
    }

    function getAllEntries() { return store.entries; }
    function getAllListNames() { return store.lists; }
    function getEntriesForList(listName) { return store.entries.filter(e => e.list === listName); }
    function getEntriesForLists(listNames) {
      const set = new Set(Array.isArray(listNames) ? listNames : [listNames]);
      return store.entries.filter(e => set.has(e.list));
    }
    function getActiveListNames() {
      return store.lists.filter(l => store.activeLists.includes(l));
    }
    function getEntrySrs(e) { return store.srs[e.id]; }

    /**
     * ============================================================================
     * 6. DISPLAY HELPERS (UNIVERSELL FÜR ALLE SPIELE)
     * ============================================================================
     */
    function getMeaningForPrompt(e, mode = store.settings.promptDisplay) {
      if (mode === 'en') return e.en || e.de;
      if (mode === 'de') return e.de || e.en;
      if (mode === 'visual') return e.scene || '🇯🇵';
      return store.settings.lang === 'en' ? (e.en || e.de) : (e.de || e.en);
    }

    function renderJpCardHtml(e, jpMode = store.settings.jpDisplay, mainSizeClass = 'text-sm sm:text-base') {
      const hasDistinctKanji = e.kanji && e.kanji !== e.kana;
      if (jpMode === 'kana') {
        return `<span class="jp font-black ${mainSizeClass} leading-tight">${escapeHtml(e.kana)}</span>`;
      }
      if (jpMode === 'kanji') {
        return `<span class="jp font-black ${mainSizeClass} leading-tight">${escapeHtml(e.kanji || e.kana)}</span>`;
      }
      return `
        <span class="jp font-black ${mainSizeClass} leading-tight">${escapeHtml(hasDistinctKanji ? e.kanji : e.kana)}</span>
        ${hasDistinctKanji ? `<span class="jp text-[10px] opacity-80 leading-tight mt-0.5">${escapeHtml(e.kana)}</span>` : ''}
      `;
    }

    function renderPromptCardHtml(e, pMode = store.settings.promptDisplay, compact = false) {
      if (pMode === 'visual') {
        return `<span class="${compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'} leading-none">${escapeHtml(e.scene || '🇯🇵')}</span>`;
      }
      if (pMode === 'de') {
        return `<span class="${compact ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'} font-black leading-tight line-clamp-2">${escapeHtml(e.de || e.en)}</span>`;
      }
      if (pMode === 'en') {
        return `<span class="${compact ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'} font-black leading-tight line-clamp-2">${escapeHtml(e.en || e.de)}</span>`;
      }
      const txt = store.settings.lang === 'en' ? (e.en || e.de) : (e.de || e.en);
      return `
        <span class="${compact ? 'text-sm sm:text-base' : 'text-lg'} leading-none">${escapeHtml(e.scene || '🇯🇵')}</span>
        <span class="${compact ? 'text-[9px] sm:text-[11px]' : 'text-[11px]'} font-black leading-tight mt-0.5 line-clamp-2">${escapeHtml(txt)}</span>
      `;
    }

    /**
     * ============================================================================
     * 7. AUDIO- & SPRACHAUSGABE-ENGINE
     * ============================================================================
     */
    class SoundEngine {
      constructor() {
        this.ctx = null;
        this.unlocked = false;
        this.ctxUnlocked = false;
        this.audioElUnlocked = false;
        this.sfxFallbackUnlocked = false;
        this.speechUnlocked = false;
        this.lastSynthCancelAt = 0;
        this.speechSafetyTimer = null;
        this.jaVoice = null;
        this.deVoice = null;
        this.enVoice = null;
        this.activeUtterance = null;
        this.speakTimer = null;
        this.startGuardTimer = null;
        this.pendingDoneTimer = null;
        this.speakSeq = 0;
        this.prefetched = new Set();
        this.prefetchTimers = [];
        this.sampleBuffers = new Map();
        this.sampleLoading = new Map();
        this.sampleRetryAfter = new Map();
        this.ambienceKind = null;
        this.desiredAmbienceKind = null;
        this.ambienceNodes = null;
        this.ambienceSeq = 0;
        this.ambienceBaseVol = 0.25;
        this.ambienceEl = new Audio();
        this.ambienceEl.loop = true;
        this.ambienceEl.preload = 'auto';
        this.ambienceEl.setAttribute('playsinline', '');
        this.ambienceEl.setAttribute('webkit-playsinline', '');
        this.ambienceElActive = false;
        this.activeSfx = [];
        this.pendingSfxTimers = [];
        this.isSpeaking = false;
        this.currentSpokenText = '';
        this.currentSpokenLang = '';
        this.currentSpeakMaxEndAt = 0;
        this.speechDoneCallbacks = [];
        this.turnAdvanceTimer = null;
        this.speakDuckGuard = null;
        this.bentoToggle = 0;
        this.isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        this.audioEl = new Audio();
        this.audioEl.preload = 'auto';
        this.audioEl.setAttribute('playsinline', '');
        this.audioEl.setAttribute('webkit-playsinline', '');
        this.sfxPool = [0, 1, 2, 3].map(() => {
          const a = new Audio();
          a.preload = 'auto';
          a.setAttribute('playsinline', '');
          a.setAttribute('webkit-playsinline', '');
          a._unlocked = false;
          a._stopTimer = null;
          return a;
        });
        this.sfxPoolIdx = 0;
        this.sfxFallbackEl = this.sfxPool[0];
        this.sfxFallbackEl2 = this.sfxPool[1];
        this.sfxFallbackIdx = 0;
        this.sfxFallbackStopTimer = null;
        this.lastSfxAt = 0;
        this.iosResumeTimer = null;
        this.silentWav = this.buildSilentLoopWavUrl(0.05);
        this.iosUnmuteEl = null;
        this.iosUnmuteUrl = null;
        this.hasNativeAudioSession = ('audioSession' in navigator);
        if (this.isIOS && !this.hasNativeAudioSession) this.initIosUnmuteBridge();
        this.jaVoices = [];
        this.ttsBlobCache = new Map();
        this.lastEngineUsed = (store.settings && store.settings.ttsEngine === 'hd') ? 'HD-Audio' : 'System-TTS';
        try {
          if ('audioSession' in navigator) navigator.audioSession.type = 'playback';
        } catch (e) {}
        this.refreshVoices();
        if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) {
          window.speechSynthesis.addEventListener('voiceschanged', () => this.refreshVoices());
        }
      }
      buildSilentLoopWavUrl(durSec = 1.0) {
        try {
          const sampleRate = 8000;
          const numSamples = Math.max(200, Math.round(sampleRate * durSec)); // mathematische Null-Stille (8-bit PCM = 0x80)
          const buf = new ArrayBuffer(44 + numSamples);
          const view = new DataView(buf);
          const wStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
          wStr(0, 'RIFF');
          view.setUint32(4, 36 + numSamples, true);
          wStr(8, 'WAVE');
          wStr(12, 'fmt ');
          view.setUint32(16, 16, true);
          view.setUint16(20, 1, true);
          view.setUint16(22, 1, true);
          view.setUint32(24, sampleRate, true);
          view.setUint32(28, sampleRate, true);
          view.setUint16(32, 1, true);
          view.setUint16(34, 8, true);
          wStr(36, 'data');
          view.setUint32(40, numSamples, true);
          new Uint8Array(buf, 44).fill(0x80);
          return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
        } catch (e) {
          return this.silentWav;
        }
      }
      initIosUnmuteBridge() {
        try {
          this.iosUnmuteUrl = this.buildSilentLoopWavUrl();
          const el = new Audio();
          el.src = this.iosUnmuteUrl;
          el.loop = true;
          el.preload = 'auto';
          el.setAttribute('playsinline', '');
          el.setAttribute('webkit-playsinline', '');
          el.setAttribute('x-webkit-airplay', 'deny');
          if ('disableRemotePlayback' in el) el.disableRemotePlayback = true;
          this.iosUnmuteEl = el;
        } catch (e) {}
      }
      ensureIosPlaybackSession() {
        if (!this.isIOS || !this.iosUnmuteEl) return;
        if (document.hidden || !store.settings.soundEffects) {
          this.pauseIosPlaybackSession();
          return;
        }
        try {
          if ('audioSession' in navigator) navigator.audioSession.type = 'playback';
          if (this.iosUnmuteEl.paused) {
            const p = this.iosUnmuteEl.play();
            if (p && p.catch) p.catch(() => {});
          }
        } catch (e) {}
      }
      pauseIosPlaybackSession() {
        if (!this.iosUnmuteEl) return;
        try {
          if (!this.iosUnmuteEl.paused) this.iosUnmuteEl.pause();
        } catch (e) {}
      }
      scoreJaVoice(v) {
        if (!v) return -1;
        const n = `${v.name || ''} ${v.voiceURI || ''}`.toLowerCase();
        let sc = 0;
        if (n.includes('premium')) sc += 120;
        if (n.includes('enhanced') || n.includes('erweitert')) sc += 100;
        if (n.includes('o-ren') || n.includes('oren')) sc += 65;
        if (n.includes('kyoko')) sc += 60;
        if (n.includes('hattori')) sc += 50;
        if (n.includes('siri')) sc += 45;
        if (n.includes('google')) sc += 30;
        if (v.localService) sc += 15;
        if (v.default) sc += 5;
        return sc;
      }
      refreshVoices() {
        const statusEl = $('audioVoiceStatus');
        if ('speechSynthesis' in window) {
          try {
            const voices = window.speechSynthesis.getVoices() || [];
            const jaMatches = voices
              .filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith('ja'))
              .sort((a, b) => this.scoreJaVoice(b) - this.scoreJaVoice(a));
            this.jaVoices = jaMatches;
            const pickVoice = (prefix, preferredNames = []) => {
              const matches = voices.filter(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(prefix));
              for (const name of preferredNames) {
                const found = matches.find(v => v.name && v.name.toLowerCase().includes(name));
                if (found) return found;
              }
              return matches.find(v => v.default) || matches.find(v => v.localService) || matches[0] || null;
            };
            this.jaVoice = jaMatches[0] || null;
            this.deVoice = pickVoice('de', ['anna', 'helena', 'martin', 'google', 'siri']);
            this.enVoice = pickVoice('en', ['samantha', 'daniel', 'karen', 'google', 'siri']);
          } catch (e) {}
        }
        if (statusEl) {
          const engine = (store && store.settings && store.settings.ttsEngine === 'hd') ? 'HD-Audio' : 'System';
          const isEn = Boolean(store && store.settings && store.settings.lang === 'en');
          const vLabel = this.isIOS
            ? (isEn ? 'iPhone Voice (iOS System)' : 'iPhone-Stimme (iOS-System)')
            : (this.jaVoice ? this.jaVoice.name : 'System');
          statusEl.textContent = engine === 'System' ? `⚡ ${vLabel}` : '🌐 Google HD-Audio';
        }
      }
      attachCtxMonitor(ctx) {
        if (!ctx || ctx._ganbaMonitored) return;
        ctx._ganbaMonitored = true;
        try {
          ctx.addEventListener('statechange', () => {
            if (ctx.state !== 'running') {
              this.ctxUnlocked = false;
            } else {
              this.ensureDesiredAmbience();
            }
          });
        } catch (e) {}
      }
      unlock(fromUserGesture = true) {
        try {
          if ('audioSession' in navigator) navigator.audioSession.type = 'playback';
        } catch (e) {}
        // 0) iOS Silent-Mode-Bridge aktiv halten (verhindert, dass iOS 🔕 WebAudio stumm schaltet!)
        this.ensureIosPlaybackSession();
        // 1) WebAudio entsperren & nach iOS-Pause/Interruption ('suspended' ODER 'interrupted') IMMER wieder aufwecken!
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) {
            if (this.ctx && this.ctx.state === 'closed') {
              this.ctx = null;
              this.ctxUnlocked = false;
              this.sampleBuffers.clear();
            }
            if (!this.ctx) {
              this.ctx = new AC();
              this.attachCtxMonitor(this.ctx);
            }
            const playSilentBuffer = () => {
              if (!this.ctx || this.ctxUnlocked || this.ctx.state !== 'running') return;
              try {
                const buf = this.ctx.createBuffer(1, 1, 22050);
                const src = this.ctx.createBufferSource();
                src.buffer = buf;
                src.connect(this.ctx.destination);
                src.start(0);
                this.ctxUnlocked = true;
                this.unlocked = true;
              } catch (e) {}
            };
            if (this.ctx.state === 'running') {
              playSilentBuffer();
              this.ensureDesiredAmbience();
            } else {
              const p = this.ctx.resume();
              if (p && p.then) p.then(() => { playSilentBuffer(); this.ensureDesiredAmbience(); }).catch(() => {});
            }
          }
        } catch (e) {}
        // 2) Wiederverwendbare HTML5-<audio>-Elemente für TTS & SFX-Fallback NUR als entsperrt markieren, wenn .play() WIRKLICH klappt!
        if (fromUserGesture) {
          const unlockEl = (el, flagKey) => {
            if (!el || this[flagKey]) return;
            try {
              if (!el.src || el.paused) {
                el.src = this.silentWav;
                el.volume = 0.01;
                const p = el.play();
                if (p && p.then) {
                  p.then(() => {
                    el.volume = 1.0;
                    this[flagKey] = true;
                    this.unlocked = true;
                  }).catch(() => { el.volume = 1.0; });
                } else {
                  el.volume = 1.0;
                  this[flagKey] = true;
                }
              }
            } catch (e) {}
          };
          unlockEl(this.audioEl, 'audioElUnlocked');
          if (Array.isArray(this.sfxPool)) {
            this.sfxPool.forEach(el => {
              if (!el || el._unlocked || (el.src && !el.paused && !el.ended)) return;
              try {
                el.src = this.silentWav;
                el.volume = 0.01;
                const p = el.play();
                if (p && p.then) {
                  p.then(() => {
                    try { el.pause(); el.currentTime = 0; } catch (e) {}
                    el.volume = 1.0;
                    el._unlocked = true;
                    this.unlocked = true;
                  }).catch(() => { el.volume = 1.0; });
                } else {
                  el.volume = 1.0;
                  el._unlocked = true;
                }
              } catch (e) {}
            });
          }
        }
        // 3) iOS Safari SpeechSynthesis 1× innerhalb einer echten User-Geste (click/touchend) aufwecken!
        try {
          if ('speechSynthesis' in window) {
            const synth = window.speechSynthesis;
            if (synth.paused) synth.resume();
            if (fromUserGesture && !this.speechUnlocked && !synth.speaking && !synth.pending) {
              this.speechUnlocked = true;
              if (this.isIOS) {
                const silentU = new SpeechSynthesisUtterance('');
                silentU.volume = 0;
                synth.speak(silentU);
              }
            }
          }
        } catch (e) {}
      }
      resumeIfNeeded() {
        this.ensureIosPlaybackSession();
        try {
          if (this.ctx && this.ctx.state === 'closed') {
            this.ctx = null;
            this.ctxUnlocked = false;
            this.sampleBuffers.clear();
          }
          if (this.ctx && this.ctx.state !== 'running') {
            const p = this.ctx.resume();
            if (p && p.then) p.then(() => this.ensureDesiredAmbience()).catch(() => {});
          } else {
            this.ensureDesiredAmbience();
          }
        } catch (e) {}
      }
      ensureCtx() {
        try {
          if ('audioSession' in navigator) navigator.audioSession.type = 'playback';
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          if (this.ctx && this.ctx.state === 'closed') {
            this.ctx = null;
            this.ctxUnlocked = false;
            this.sampleBuffers.clear();
          }
          if (!this.ctx) {
            this.ctx = new AC();
            this.attachCtxMonitor(this.ctx);
          }
          if (this.ctx.state !== 'running') {
            const p = this.ctx.resume();
            if (p && p.catch) p.catch(() => {});
          }
          return this.ctx;
        } catch (e) { return null; }
      }
      sampleFileUrl(name) {
        const m4aSamples = new Set([
          'forge_strike', 'forge_complete', 'izakaya_noren', 'izakaya_ok',
          'amb_forge', 'amb_shinkansen', 'amb_sumo'
        ]);
        const ext = m4aSamples.has(name) ? 'm4a' : 'mp3';
        return `sounds/${name}.${ext}?v=95`;
      }
      playSampleHtmlFallback(name, opts = {}, fallbackFn = null) {
        if (!store.settings.soundEffects || !name) return;
        const { vol = 0.25, rate = 1.0, maxDur = 0, skipIfSpeaking = false } = opts;
        if (skipIfSpeaking && this.isSpeaking) return;
        try {
          const pool = Array.isArray(this.sfxPool) && this.sfxPool.length ? this.sfxPool : [this.sfxFallbackEl];
          // Bevorzuge ein entsperrtes, gerade freies <audio>-Element aus dem Pool
          let el = pool.find(a => a && a._unlocked && (a.paused || a.ended))
            || pool.find(a => a && (a.paused || a.ended));
          if (!el) {
            this.sfxPoolIdx = (this.sfxPoolIdx + 1) % pool.length;
            el = pool[this.sfxPoolIdx];
          }
          if (!el) { if (typeof fallbackFn === 'function') fallbackFn(); return; }
          clearTimeout(el._stopTimer);
          const url = this.sampleFileUrl(name);
          const sameSrc = Boolean(el.src && el.src.endsWith(url));
          if (sameSrc) {
            try { el.pause(); el.currentTime = 0; } catch (e) {}
          } else {
            try { el.pause(); } catch (e) {}
            el.src = url;
          }
          const boosted = Math.min(1.0, vol * 1.35);
          el.volume = Math.max(0.18, Math.min(1.0, this.isSpeaking ? boosted * 0.72 : boosted));
          el.playbackRate = Math.max(0.5, Math.min(2.0, rate));
          if (name !== 'ui_key') this.lastSfxAt = Date.now();
          const p = el.play();
          if (p && p.then) {
            p.then(() => { el._unlocked = true; }).catch(() => {
              if (typeof fallbackFn === 'function') fallbackFn();
            });
          }
          if (maxDur > 0) {
            el._stopTimer = setTimeout(() => {
              try { el.pause(); el.currentTime = 0; } catch (e) {}
            }, Math.round(maxDur * 1000));
          }
        } catch (e) {
          if (typeof fallbackFn === 'function') fallbackFn();
        }
      }
      beep(f1, f2, dur = 0.12, type = 'triangle', vol = 0.18, delay = 0) {
        if (!store.settings.soundEffects) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        try {
          const now = ctx.currentTime + delay;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(Math.max(30, f1), now);
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + dur);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.2));
          gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.03);
        } catch (e) {}
      }
      noiseBurst(dur = 0.18, filterFreq = 1200, filterEndFreq = 1200, vol = 0.12, filterType = 'bandpass', q = 2.2, delay = 0) {
        if (!store.settings.soundEffects) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        try {
          const now = ctx.currentTime + delay;
          const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const flt = ctx.createBiquadFilter();
          flt.type = filterType;
          flt.Q.setValueAtTime(q, now);
          flt.frequency.setValueAtTime(Math.max(60, filterFreq), now);
          flt.frequency.exponentialRampToValueAtTime(Math.max(60, filterEndFreq), now + dur);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.02, dur * 0.25));
          gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
          src.connect(flt);
          flt.connect(gain);
          gain.connect(ctx.destination);
          src.start(now);
          src.stop(now + dur + 0.03);
        } catch (e) {}
      }
      // ==================== ECHTE MP3-/M4A-SOUNDS (KLAR HÖRBAR, STIMME HAT PRIORITÄT!) ====================
      setSpeaking(flag, maxGuardMs = 6500) {
        const prev = this.isSpeaking;
        this.isSpeaking = Boolean(flag);
        clearTimeout(this.speakDuckGuard);
        if (this.isSpeaking) {
          const safeGuard = Math.max(2800, Math.min(15000, maxGuardMs || 6500));
          this.currentSpeakMaxEndAt = Date.now() + safeGuard;
          this.speakDuckGuard = setTimeout(() => this.setSpeaking(false), safeGuard);
        } else {
          this.currentSpokenText = '';
          this.currentSpokenLang = '';
          this.currentSpeakMaxEndAt = 0;
        }
        // Ambience sanft ducken beim Sprechen & nach dem Sprechen sauber wieder anheben (inkl. iOS AudioContext-Recovery!)
        try {
          clearTimeout(this.iosResumeTimer);
          if (!this.isSpeaking) {
            this.ensureIosPlaybackSession();
            const recoverAudio = () => {
              try {
                if ('audioSession' in navigator) navigator.audioSession.type = 'playback';
                if (this.ctx && this.ctx.state !== 'running') {
                  const rp = this.ctx.resume();
                  if (rp && rp.then) rp.then(() => this.ensureDesiredAmbience()).catch(() => {});
                } else {
                  this.ensureDesiredAmbience();
                }
              } catch (e) {}
            };
            recoverAudio();
            if (this.isIOS) {
              // iOS gibt die SpeechSynthesis-Audiosession oft erst ~120ms nach onend frei
              this.iosResumeTimer = setTimeout(recoverAudio, 160);
            }
          }
          if (this.ctx && this.ambienceNodes && this.ambienceNodes.master) {
            const now = this.ctx.currentTime;
            const target = this.isSpeaking ? Math.max(0.015, this.ambienceBaseVol * 0.30) : this.ambienceBaseVol;
            this.ambienceNodes.master.gain.cancelScheduledValues(now);
            this.ambienceNodes.master.gain.setValueAtTime(Math.max(0.0001, this.ambienceNodes.master.gain.value), now);
            this.ambienceNodes.master.gain.linearRampToValueAtTime(target, now + (this.isSpeaking ? 0.08 : 0.35));
          }
          if (this.ambienceElActive && this.ambienceEl) {
            const baseHtmlVol = Math.min(0.45, Math.max(0.08, this.ambienceBaseVol * 0.55));
            this.ambienceEl.volume = this.isSpeaking ? Math.max(0.03, baseHtmlVol * 0.32) : baseHtmlVol;
          }
          // Laufende SFX beim Einsetzen der Stimme nur leicht dämpfen, damit sie hörbar bleiben
          if (this.isSpeaking && this.ctx && this.activeSfx.length > 0) {
            const now = this.ctx.currentTime;
            this.activeSfx.forEach(item => {
              try {
                if (item.gain) {
                  item.gain.gain.cancelScheduledValues(now);
                  item.gain.gain.setValueAtTime(Math.max(0.0001, item.gain.gain.value), now);
                  item.gain.exponentialRampToValueAtTime(Math.max(0.001, item.vol * 0.72), now + 0.06);
                }
              } catch (e) {}
            });
          }
        } catch (e) {}
        if (prev && !this.isSpeaking && this.speechDoneCallbacks.length > 0) {
          const cbs = this.speechDoneCallbacks.splice(0);
          cbs.forEach(fn => { try { fn(); } catch (e) {} });
        }
      }
      stopAllSfx() {
        this.pendingSfxTimers.forEach(t => clearTimeout(t));
        this.pendingSfxTimers = [];
        const items = this.activeSfx.splice(0);
        const ctx = this.ctx;
        items.forEach(item => {
          try {
            if (ctx && item.gain) {
              const now = ctx.currentTime;
              item.gain.gain.cancelScheduledValues(now);
              item.gain.gain.setValueAtTime(Math.max(0.0001, item.gain.gain.value), now);
              item.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);
            }
            setTimeout(() => { try { item.src.stop(); } catch (e) {} }, 45);
          } catch (e) {}
        });
      }
      loadSample(name) {
        if (!name) return Promise.resolve(null);
        if (this.sampleBuffers.has(name)) return Promise.resolve(this.sampleBuffers.get(name));
        const retryUntil = this.sampleRetryAfter.get(name) || 0;
        if (retryUntil > Date.now()) return Promise.resolve(null);
        if (this.sampleLoading.has(name)) return this.sampleLoading.get(name);
        const ctx = this.ensureCtx();
        if (!ctx) return Promise.resolve(null);
        const p = fetch(this.sampleFileUrl(name))
          .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.arrayBuffer();
          })
          .then(ab => new Promise((resolve, reject) => {
            const ret = ctx.decodeAudioData(ab, resolve, reject);
            if (ret && typeof ret.then === 'function') ret.then(resolve, reject);
          }))
          .then(buf => {
            this.sampleBuffers.set(name, buf);
            this.sampleRetryAfter.delete(name);
            this.sampleLoading.delete(name);
            return buf;
          })
          .catch(() => {
            // Kein dauerhaftes Blacklisting: nach 4 s automatisch erneut versuchen!
            this.sampleRetryAfter.set(name, Date.now() + 4000);
            this.sampleLoading.delete(name);
            return null;
          });
        this.sampleLoading.set(name, p);
        return p;
      }
      preloadSamples(names = []) {
        if (!store.settings.soundEffects) return;
        names.forEach(n => { this.loadSample(n); });
      }
      preloadGameSamples(viewId) {
        const map = {
          gameKanji: ['amb_sushi', 'sushi_plate', 'sushi_welcome', 'sushi_shout1', 'sushi_shout2', 'sushi_shout3', 'ui_miss'],
          gameShinkansen: ['amb_shinkansen', 'jr_door_open', 'jr_door_close', 'jr_chime', 'ui_miss'],
          gameBingo: ['amb_ninja', 'vending_coin', 'vending_can', 'ui_hit', 'ui_miss'],
          gameSnap: ['amb_sushi', 'bento_open', 'bento_eat', 'bento_munch', 'ui_key', 'ui_miss'],
          gameBamboo: ['amb_bamboo', 'bamboo_clack', 'bamboo_water', 'ui_miss'],
          gameSumo: ['amb_sumo', 'sumo_hyoshigi', 'sumo_slap', 'sumo_drum', 'sumo_cheer', 'ui_miss'],
          gameKoi: ['amb_koi', 'koi_splash', 'ui_miss'],
          gameMeteor: ['amb_ninja', 'ninja_whoosh', 'ui_key', 'ui_miss'],
          gameMemory: ['amb_bamboo', 'hanafuda_flip', 'hanafuda_match', 'ui_miss'],
          gameForge: ['amb_forge', 'forge_strike', 'forge_complete', 'ui_miss'],
          gameIzakaya: ['amb_sushi', 'izakaya_noren', 'izakaya_ok', 'sushi_shout1', 'sushi_shout2', 'sushi_shout3', 'ui_miss']
        };
        if (map[viewId]) this.preloadSamples(map[viewId]);
      }
      playSample(name, opts = {}, fallbackFn = null) {
        if (!store.settings.soundEffects) return;
        const { vol = 0.25, rate = 1.0, delay = 0, maxDur = 0, layer = false, skipIfSpeaking = false } = opts;
        if (skipIfSpeaking && this.isSpeaking) return;
        this.ensureIosPlaybackSession();

        // Auf iOS Safari schaltet speechSynthesis den WebAudio AudioContext oft stumm (auch bei state==='running').
        // HTML5-<audio> aus dem entsperrten Pool spielt dagegen zuverlässig & synchron neben der Stimme!
        if (this.isIOS) {
          const playIos = () => {
            if (!store.settings.soundEffects) return;
            if (skipIfSpeaking && this.isSpeaking) return;
            this.playSampleHtmlFallback(name, opts, fallbackFn);
          };
          if (delay > 0) {
            const tid = setTimeout(() => {
              this.pendingSfxTimers = this.pendingSfxTimers.filter(t => t !== tid);
              playIos();
            }, Math.round(delay * 1000));
            this.pendingSfxTimers.push(tid);
          } else {
            playIos();
          }
          return;
        }

        const ctx = this.ensureCtx();
        if (!ctx) {
          this.playSampleHtmlFallback(name, opts, fallbackFn);
          return;
        }

        const runNow = () => {
          if (!store.settings.soundEffects) return;
          if (skipIfSpeaking && this.isSpeaking) return;
          const trigger = (buf) => {
            if (!buf || !store.settings.soundEffects) {
              if (typeof fallbackFn === 'function') fallbackFn();
              return;
            }
            if (skipIfSpeaking && this.isSpeaking) return;
            const startNow = () => {
              if (!store.settings.soundEffects) return;
              if (skipIfSpeaking && this.isSpeaking) return;
              try {
                if (!layer) this.stopAllSfx();
                const now = ctx.currentTime;
                const boosted = Math.min(1.0, vol * 1.35);
                const effVol = this.isSpeaking ? boosted * 0.72 : boosted;
                if (name !== 'ui_key') this.lastSfxAt = Date.now();
                const src = ctx.createBufferSource();
                src.buffer = buf;
                src.playbackRate.setValueAtTime(Math.max(0.5, Math.min(2.0, rate)), now);
                const gain = ctx.createGain();
                gain.gain.setValueAtTime(effVol, now);
                src.connect(gain);
                gain.connect(ctx.destination);
                const entry = { src, gain, vol: effVol };
                this.activeSfx.push(entry);
                src.onended = () => {
                  const idx = this.activeSfx.indexOf(entry);
                  if (idx >= 0) this.activeSfx.splice(idx, 1);
                };
                src.start(now);
                if (maxDur > 0 && buf.duration > maxDur) {
                  const fadeStart = now + Math.max(0.05, maxDur - 0.14);
                  gain.gain.setValueAtTime(effVol, fadeStart);
                  gain.gain.exponentialRampToValueAtTime(0.0008, now + maxDur);
                  src.stop(now + maxDur + 0.03);
                }
              } catch (e) {
                if (typeof fallbackFn === 'function') fallbackFn();
              }
            };
            if (ctx.state !== 'running') {
              let settled = false;
              const fallbackNow = () => {
                if (settled) return;
                settled = true;
                this.playSampleHtmlFallback(name, opts, fallbackFn);
              };
              const guard = setTimeout(fallbackNow, 80);
              try {
                const rp = ctx.resume();
                if (rp && typeof rp.then === 'function') {
                  rp.then(() => {
                    if (settled) return;
                    clearTimeout(guard);
                    settled = true;
                    if (ctx.state === 'running') startNow();
                    else this.playSampleHtmlFallback(name, opts, fallbackFn);
                  }).catch(() => {
                    clearTimeout(guard);
                    fallbackNow();
                  });
                  return;
                }
              } catch (e) {
                clearTimeout(guard);
                fallbackNow();
                return;
              }
            }
            startNow();
          };
          if (this.sampleBuffers.has(name)) {
            trigger(this.sampleBuffers.get(name));
          } else {
            this.loadSample(name).then(buf => {
              if (buf) trigger(buf);
              else this.playSampleHtmlFallback(name, opts, fallbackFn);
            });
          }
        };

        if (delay > 0) {
          const tid = setTimeout(() => {
            this.pendingSfxTimers = this.pendingSfxTimers.filter(t => t !== tid);
            runNow();
          }, Math.round(delay * 1000));
          this.pendingSfxTimers.push(tid);
        } else {
          runNow();
        }
      }

      // 1) Bento Box: 1× Holzdeckel beim Start; beim Treffer sanftes "Paku!" / Knuspern
      bentoOpen() {
        this.playSample('bento_open', { vol: 0.42, maxDur: 0.52, layer: true });
      }
      bentoEat() {
        this.bentoToggle = (this.bentoToggle + 1) % 2;
        if (this.bentoToggle === 1) {
          this.playSample('bento_eat', { vol: 0.34, maxDur: 0.55 }, () => this.beep(520, 680, 0.09, 'sine', 0.06));
        } else {
          this.playSample('bento_munch', { vol: 0.52, maxDur: 0.52 }, () => this.beep(520, 680, 0.09, 'sine', 0.06));
        }
      }
      slurp() { this.bentoEat(); }

      // 2) Getränkeautomat (Jihanki): Münzeinwurf beim Start & knackiges Dosen-Klack!
      vendingCoin() {
        this.playSample('vending_coin', { vol: 0.42, maxDur: 0.55, layer: true });
      }
      vendingDispense() {
        this.playSample('vending_can', { vol: 0.46, maxDur: 0.60 }, () => this.beep(260, 180, 0.10, 'triangle', 0.08));
      }

      // 3) Bambuswald: klares Shishi-odoshi & fließendes Wasser
      bambooClack(step = 0) {
        const rates = [0.94, 1.0, 1.06, 1.12, 1.18, 1.24, 1.30];
        this.playSample('bamboo_clack', { vol: 0.36, rate: rates[step % rates.length], maxDur: 0.36 }, () => this.beep(480, 420, 0.07, 'triangle', 0.06));
      }
      bambooWaterFlow() {
        this.playSample('bamboo_water', { vol: 0.62, maxDur: 0.95 });
        this.playSample('bamboo_clack', { vol: 0.32, delay: 0.22, maxDur: 0.45, layer: true });
      }

      // 4) Koi-Teich: klares Wasser-Blubb (ポチャン)
      koiSplash() {
        this.playSample('koi_splash', { vol: 0.46, maxDur: 0.68 }, () => this.beep(420, 680, 0.09, 'sine', 0.06));
      }

      // 5) Sushi-Band: Keramik-Klackern; "いらっしゃいませ！" beim Start
      sushiWelcome() {
        this.playSample('sushi_welcome', { vol: 0.34, layer: true });
      }
      sushiOrderPing() {
        // Bewusst stumm gelassen, damit die gesprochene Bestellung 100% klar bleibt!
      }
      sushiGrab(streak = 1) {
        const rate = 1.0 + Math.min(streak, 6) * 0.02;
        this.playSample('sushi_plate', { vol: 0.40, rate, maxDur: 0.45 }, () => this.beep(660, 880, 0.08, 'sine', 0.06));
        if (streak > 0 && streak % 5 === 0) {
          const shouts = ['sushi_shout1', 'sushi_shout3', 'sushi_shout2'];
          const pick = shouts[Math.floor(streak / 5 - 1) % shouts.length];
          this.playSample(pick, { vol: 0.30, delay: 0.22, layer: true, skipIfSpeaking: true });
        }
      }

      // 6) Hanafuda: zartes Karten-Blättern & sanfte Koto-Harfe
      cardFlip() {
        this.playSample('hanafuda_flip', { vol: 0.38, maxDur: 0.30, layer: true });
      }
      kotoMatch() {
        this.playSample('hanafuda_match', { vol: 0.34, maxDur: 1.0 }, () => this.beep(523, 784, 0.14, 'triangle', 0.07));
      }

      // 7) Ninja über Dächer: leichter Wind-Sprung beim Wort-Treffer!
      ninjaRoofStep() {
        // Bewusst stumm pro einzelnem Buchstaben, damit Tippen ruhig bleibt
      }
      shurikenThrow() {
        this.playSample('ninja_whoosh', { vol: 0.32, maxDur: 0.55 });
      }

      // 8) Sumo-Kampf: Hyoshigi 1× am Start; beim Stoß Slap + Taiko-Trommel
      sumoHyoshigi() {
        this.playSample('sumo_hyoshigi', { vol: 0.36, maxDur: 0.65, layer: true }, () => {
          this.beep(1150, 820, 0.06, 'triangle', 0.08, 0);
          this.beep(1150, 820, 0.06, 'triangle', 0.08, 0.16);
        });
      }
      sumoDrum(isWin = false) {
        this.playSample('sumo_slap', { vol: 0.34, maxDur: 0.35 }, () => {
          this.noiseBurst(0.09, 1400, 620, 0.14, 'bandpass', 1.4, 0);
        });
        this.playSample('sumo_drum', { vol: isWin ? 0.42 : 0.34, delay: 0.06, maxDur: isWin ? 1.25 : 0.80, layer: true }, () => {
          this.beep(145, 58, isWin ? 0.36 : 0.22, 'sine', isWin ? 0.18 : 0.14, 0.05);
        });
      }

      // 9) JR Shinkansen Tür: dezenter Yamanote-Gong + Zugtür-Öffnen / Schließen!
      jrBellNote(freq, delay, dur = 0.13, vol = 0.058) {
        const eff = this.isSpeaking ? vol * 0.45 : vol;
        this.beep(freq, freq, dur, 'sine', eff, delay);
        this.beep(freq * 2, freq * 2, dur * 0.45, 'sine', eff * 0.18, delay);
      }
      trainDoorOpen() {
        if (!store.settings.soundEffects) return;
        const beats = [0, 0.22];
        beats.forEach(t0 => {
          this.jrBellNote(783.99, t0, 0.09, 0.058);
          this.jrBellNote(659.25, t0 + 0.09, 0.11, 0.052);
        });
        this.playSample('jr_door_open', { vol: 0.30, delay: 0.10, maxDur: 0.85, layer: true });
      }
      trainDoorClose() {
        if (!store.settings.soundEffects) return;
        const beats = [0, 0.19];
        beats.forEach(t0 => {
          this.jrBellNote(880.00, t0, 0.08, 0.058);
          this.jrBellNote(659.25, t0 + 0.08, 0.10, 0.052);
        });
        this.playSample('jr_door_close', { vol: 0.28, delay: 0.20, maxDur: 0.78, layer: true });
      }
      shinkansenChime() {
        this.playSample('jr_chime', { vol: 0.32, maxDur: 0.68 }, () => this.beep(659, 987, 0.12, 'sine', 0.07));
      }
      forgeStrike() {
        this.playSample('forge_strike', { vol: 0.44, maxDur: 0.52 }, () => this.beep(980, 1540, 0.14, 'triangle', 0.14));
      }
      forgeComplete() {
        this.playSample('forge_complete', { vol: 0.48, maxDur: 1.05 }, () => {
          this.beep(880, 1320, 0.18, 'triangle', 0.12, 0);
          this.beep(1320, 1760, 0.22, 'sine', 0.10, 0.08);
        });
      }
      izakayaNoren() {
        this.playSample('izakaya_noren', { vol: 0.32, maxDur: 0.62, layer: true }, () => this.beep(1568, 2349, 0.12, 'sine', 0.09));
      }
      izakayaOk(streak = 1) {
        this.playSample('izakaya_ok', { vol: 0.42, maxDur: 0.78 }, () => this.beep(1046, 1568, 0.14, 'triangle', 0.11));
        if (streak > 0 && streak % 2 === 0) {
          const shouts = ['sushi_shout1', 'sushi_shout2', 'sushi_shout3'];
          this.playSample(shouts[streak % 3], { vol: 0.28, delay: 0.18, layer: true, skipIfSpeaking: true });
        }
      }
      gameHit(game, streak = 1) {
        if (game === 'snap') { this.bentoEat(); return; }
        if (game === 'bingo') { this.vendingDispense(); return; }
        if (game === 'bamboo') { this.bambooWaterFlow(); return; }
        if (game === 'koi') { this.koiSplash(); return; }
        if (game === 'kanji') { this.sushiGrab(streak); return; }
        if (game === 'memory') { this.kotoMatch(); return; }
        if (game === 'meteor') { this.shurikenThrow(); return; }
        if (game === 'sumo') { this.sumoDrum(false); return; }
        if (game === 'shinkansen') { this.shinkansenChime(); return; }
        if (game === 'forge') { this.forgeComplete(); return; }
        if (game === 'izakaya') { this.izakayaOk(streak); return; }
        this.hit(streak);
      }

      // Angenehm hörbare, warme Atmosphäre für ALLE 11 Spiele (kalibrierte Pegel + HTML5-Fallback + automatische iOS-Wiederherstellung!)
      ambienceKindForView(viewId) {
        const viewMap = {
          gameBamboo: 'bamboo',
          gameKoi: 'koi',
          gameMeteor: 'ninja',
          gameKanji: 'sushi',
          gameIzakaya: 'izakaya',
          gameForge: 'forge',
          gameShinkansen: 'shinkansen',
          gameSumo: 'sumo',
          gameMemory: 'memory',
          gameSnap: 'bento',
          gameBingo: 'bingo'
        };
        return viewMap[viewId] || null;
      }
      syncAmbienceForView(viewId) {
        const kind = this.ambienceKindForView(viewId);
        if (kind) this.startAmbience(kind);
        else this.stopAmbience(true);
      }
      ensureDesiredAmbience() {
        if (!store.settings.soundEffects || !this.desiredAmbienceKind) return;
        const hasWebRunning = Boolean(this.ambienceNodes && this.ctx && this.ctx.state === 'running');
        const hasHtmlRunning = Boolean(this.ambienceElActive && this.ambienceEl && !this.ambienceEl.paused);
        if (!hasWebRunning && !hasHtmlRunning) {
          this.startAmbience(this.desiredAmbienceKind, true);
        } else if (hasWebRunning && this.ambienceNodes.master) {
          try {
            const now = this.ctx.currentTime;
            const target = this.isSpeaking ? Math.max(0.015, this.ambienceBaseVol * 0.30) : this.ambienceBaseVol;
            this.ambienceNodes.master.gain.cancelScheduledValues(now);
            this.ambienceNodes.master.gain.setTargetAtTime(target, now, 0.18);
          } catch (e) {}
        }
      }
      startAmbienceHtmlFallback(sampleName, targetVol, mySeq, kind) {
        if (!store.settings.soundEffects || mySeq !== this.ambienceSeq || this.desiredAmbienceKind !== kind) return;
        try {
          const el = this.ambienceEl;
          if (!el) return;
          const url = this.sampleFileUrl(sampleName);
          if (!el.src || !el.src.endsWith(url)) el.src = url;
          el.loop = true;
          const htmlBase = Math.min(0.45, Math.max(0.08, targetVol * 0.55));
          el.volume = this.isSpeaking ? Math.max(0.03, htmlBase * 0.32) : htmlBase;
          const p = el.play();
          this.ambienceElActive = true;
          if (p && p.catch) p.catch(() => { this.ambienceElActive = false; });
        } catch (e) {
          this.ambienceElActive = false;
        }
      }
      startAmbience(kind, forceRestart = false) {
        const fileMap = {
          bamboo: 'amb_bamboo',
          koi: 'amb_koi',
          ninja: 'amb_ninja',
          sushi: 'amb_sushi',
          izakaya: 'amb_sushi',
          forge: 'amb_forge',
          shinkansen: 'amb_shinkansen',
          sumo: 'amb_sumo',
          memory: 'amb_bamboo',
          bento: 'amb_sushi',
          bingo: 'amb_ninja'
        };
        // Kalibriert auf die echte RMS-Lautstärke der Dateien (amb_bamboo liegt bei -44 dB RMS, daher Faktor ~2.8 nötig!)
        const volMap = {
          bamboo: 2.8,
          koi: 0.36,
          ninja: 0.34,
          sushi: 0.26,
          izakaya: 0.28,
          forge: 0.42,
          shinkansen: 0.32,
          sumo: 0.34,
          memory: 2.2,
          bento: 0.18,
          bingo: 0.24
        };
        const sampleName = fileMap[kind];
        if (!sampleName) { this.stopAmbience(true); return; }
        this.desiredAmbienceKind = kind;
        if (!store.settings.soundEffects) { this.stopAmbience(false); return; }
        if (!forceRestart && this.ambienceKind === kind && ((this.ambienceNodes && this.ctx && this.ctx.state === 'running') || (this.ambienceElActive && this.ambienceEl && !this.ambienceEl.paused))) {
          return;
        }
        this.stopAmbience(false);
        const mySeq = ++this.ambienceSeq;
        this.ambienceKind = kind;
        this.ambienceBaseVol = volMap[kind] || 0.28;
        this.ensureIosPlaybackSession();

        this.loadSample(sampleName).then(buf => {
          if (mySeq !== this.ambienceSeq || this.desiredAmbienceKind !== kind || !store.settings.soundEffects) return;
          if (!buf) {
            // Fallback auf HTML5-<audio loop> (funktioniert z. B. auch bei lokalem file://!)
            this.startAmbienceHtmlFallback(sampleName, this.ambienceBaseVol, mySeq, kind);
            return;
          }
          const ctx = this.ensureCtx();
          if (!ctx) {
            this.startAmbienceHtmlFallback(sampleName, this.ambienceBaseVol, mySeq, kind);
            return;
          }
          const launchNode = () => {
            if (mySeq !== this.ambienceSeq || this.desiredAmbienceKind !== kind || !store.settings.soundEffects) return;
            try {
              if (this.ambienceElActive && this.ambienceEl) {
                try { this.ambienceEl.pause(); } catch (e) {}
                this.ambienceElActive = false;
              }
              const now = ctx.currentTime;
              const src = ctx.createBufferSource();
              src.buffer = buf;
              src.loop = true;
              const master = ctx.createGain();
              const targetVol = this.isSpeaking ? Math.max(0.015, this.ambienceBaseVol * 0.30) : this.ambienceBaseVol;
              master.gain.setValueAtTime(0.0001, now);
              master.gain.linearRampToValueAtTime(targetVol, now + 0.65);
              src.connect(master);
              master.connect(ctx.destination);
              src.start(now);
              this.ambienceNodes = { src, master };
            } catch (e) {
              this.startAmbienceHtmlFallback(sampleName, this.ambienceBaseVol, mySeq, kind);
            }
          };
          if (ctx.state === 'running') {
            launchNode();
          } else {
            let started = false;
            const p = ctx.resume();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                if (!started && ctx.state === 'running') { started = true; launchNode(); }
              }).catch(() => {});
            }
            setTimeout(() => {
              if (started || mySeq !== this.ambienceSeq || this.desiredAmbienceKind !== kind) return;
              started = true;
              if (ctx.state === 'running') launchNode();
              else if (!this.isIOS) this.startAmbienceHtmlFallback(sampleName, this.ambienceBaseVol, mySeq, kind);
              // Auf iOS: nicht in suspended/interrupted starten — ensureDesiredAmbience() startet sauber beim nächsten running-State!
            }, 220);
          }
        });
      }
      stopAmbience(clearDesired = true) {
        this.ambienceSeq++;
        if (clearDesired) this.desiredAmbienceKind = null;
        if (this.ambienceElActive && this.ambienceEl) {
          try { this.ambienceEl.pause(); } catch (e) {}
          this.ambienceElActive = false;
        }
        if (!this.ambienceNodes) { this.ambienceKind = null; return; }
        const { src, master } = this.ambienceNodes;
        this.ambienceNodes = null;
        this.ambienceKind = null;
        try {
          if (this.ctx && master) {
            const now = this.ctx.currentTime;
            master.gain.cancelScheduledValues(now);
            master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
            master.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          }
        } catch (e) {}
        setTimeout(() => { try { src.stop(); } catch (e) {} }, 250);
      }

      // 10) Sumo-Publikum: subtiler, warmer Arena-Jubel (mit Fallback)
      crowdApplause() {
        this.playSample('sumo_cheer', { vol: 0.28, maxDur: 1.55, layer: true }, () => {
          this.noiseBurst(0.45, 1100, 750, 0.08, 'bandpass', 1.1, 0);
          this.beep(523, 784, 0.16, 'triangle', 0.06, 0.05);
        });
      }
      // 11) Dach-Ninja: sanfter Fall-Ton
      ninjaFall() {
        this.playSample('ui_miss', { vol: 0.22, rate: 0.88, maxDur: 0.45 }, () => this.beep(280, 140, 0.16, 'sine', 0.06));
      }
      // 12) Flüsterleiser Tastenklick (unterbricht nie aktive Effekte oder Stimme!)
      keyTick() {
        if (this.isSpeaking || this.activeSfx.length > 0) return;
        this.playSample('ui_key', { vol: 0.075, maxDur: 0.12, layer: true, skipIfSpeaking: true });
      }
      hit(streak = 1) {
        const rate = 1.0 + Math.min(streak, 8) * 0.02;
        this.playSample('ui_hit', { vol: 0.24, rate, maxDur: 0.55 }, () => this.beep(520, 780, 0.09, 'sine', 0.06));
      }
      bingo() {
        this.playSample('jr_chime', { vol: 0.45, maxDur: 0.75 }, () => this.beep(523, 784, 0.12, 'sine', 0.12));
      }
      miss() {
        this.playSample('ui_miss', { vol: 0.22, maxDur: 0.45 }, () => this.beep(220, 150, 0.12, 'sine', 0.06));
      }
      cleanTtsText(text) {
        return String(text || '')
          .replace(/[（(][^）)]*[）)]/g, '')
          .replace(/[“”„‟「」『』【】]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim() || String(text || '').trim();
      }
      buildTtsUrl(cleanText, langCode = 'ja-JP') {
        const low = String(langCode || 'ja-JP').toLowerCase();
        const tl = low.startsWith('de') ? 'de' : low.startsWith('en') ? 'en' : 'ja';
        return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(cleanText.slice(0, 140))}`;
      }
      cancelPendingAdvance() {
        clearTimeout(this.pendingDoneTimer);
        clearTimeout(this.turnAdvanceTimer);
        this.pendingDoneTimer = null;
        this.turnAdvanceTimer = null;
        this.speechDoneCallbacks = [];
      }
      estimateSpeakDurationMs(cleanText, langCode = 'ja-JP', rate = 0.92) {
        const low = String(langCode || 'ja-JP').toLowerCase();
        const effRate = Math.max(0.55, Number(rate) || 0.92);
        const perChar = low.startsWith('ja') ? 430 : 145;
        return Math.max(3200, Math.min(14000, Math.round((String(cleanText || '').length * perChar + 2000) / effRate)));
      }
      stop() {
        this.speakSeq++;
        this.cancelPendingAdvance();
        this.setSpeaking(false);
        clearTimeout(this.speakTimer);
        clearTimeout(this.startGuardTimer);
        clearTimeout(this.speechSafetyTimer);
        try {
          const el = this.audioEl;
          el.onended = null;
          el.onerror = null;
          el.onplaying = null;
          el.pause();
          try { el.currentTime = 0; } catch (e) {}
        } catch (e) {}
        try {
          if ('speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
            window.speechSynthesis.cancel();
            this.lastSynthCancelAt = Date.now();
          }
        } catch (e) {}
        this.activeUtterance = null;
      }
      prefetchUrl(url) {
        if (!url || navigator.onLine === false || this.prefetched.has(url)) return;
        if (this.prefetched.size > 100) this.prefetched.clear();
        this.prefetched.add(url);
        try {
          const a = new Audio();
          a.referrerPolicy = 'no-referrer';
          a.preload = 'auto';
          a.src = url;
          a.load();
        } catch (e) {}
      }
      prefetchEntries(entries, includePromptLang = false) {
        this.prefetchTimers.forEach(t => clearTimeout(t));
        this.prefetchTimers = [];
        if (!Array.isArray(entries) || !store.settings.speechEnabled || navigator.onLine === false) return;
        const slice = entries.slice(0, 16);
        const pDisp = activePromptDisplay();
        const useEn = pDisp === 'en' || (pDisp !== 'de' && store.settings.lang === 'en');
        const pLang = useEn ? 'en-US' : 'de-DE';
        slice.forEach((e, idx) => {
          if (!e) return;
          const tid = setTimeout(() => {
            const jp = this.cleanTtsText(e.kana);
            if (jp) this.prefetchUrl(this.buildTtsUrl(jp, 'ja-JP'));
            if (includePromptLang) {
              const pr = this.cleanTtsText(useEn ? (e.en || e.de) : (e.de || e.en));
              if (pr) this.prefetchUrl(this.buildTtsUrl(pr, pLang));
            }
          }, idx * 80);
          this.prefetchTimers.push(tid);
        });
      }
      speakFallbackTts(cleanText, langCode, rate, seq, onDone) {
        if (!('speechSynthesis' in window)) {
          if (typeof onDone === 'function') onDone();
          return;
        }
        try {
          const synth = window.speechSynthesis;
          clearTimeout(this.speakTimer);
          clearTimeout(this.speechSafetyTimer);
          this.ensureIosPlaybackSession();
          const run = () => {
            if (seq !== this.speakSeq) return;
            try {
              if (!this.jaVoice) this.refreshVoices();
              if (synth.paused) synth.resume();
              const u = new SpeechSynthesisUtterance(cleanText);
              const low = String(langCode || 'ja-JP').toLowerCase();
              u.lang = langCode || 'ja-JP';
              u.rate = rate;
              u.volume = 1.0;
              // Auf iOS u.voice NICHT überschreiben, damit iOS exakt die in Einstellungen → Bedienungshilfen → Stimmen aktivierte Stimme (z. B. O-ren Enhanced!) nimmt!
              if (!this.isIOS) {
                const chosen = low.startsWith('de') ? this.deVoice : low.startsWith('en') ? this.enVoice : this.jaVoice;
                if (chosen) u.voice = chosen;
              }
              this.activeUtterance = u;
              this.lastEngineUsed = this.isIOS ? '⚡ iPhone-Stimme' : (u.voice ? `⚡ ${u.voice.name}` : 'System-TTS');
              let finished = false;
              const finish = () => {
                if (finished) return;
                finished = true;
                clearTimeout(this.speechSafetyTimer);
                if (this.activeUtterance === u) this.activeUtterance = null;
                if (seq === this.speakSeq && typeof onDone === 'function') onDone();
              };
              u.onend = finish;
              u.onerror = finish;
              // Dynamischer Sicherheits-Timer: Lange Wörter & ganze Sätze werden NIEMALS mittendrin gekappt!
              const estMs = this.estimateSpeakDurationMs(cleanText, langCode, rate);
              this.speechSafetyTimer = setTimeout(finish, estMs);
              synth.speak(u);
            } catch (e) {
              if (seq === this.speakSeq && typeof onDone === 'function') onDone();
            }
          };
          if (synth.speaking || synth.pending) {
            synth.cancel();
            this.lastSynthCancelAt = Date.now();
          }
          // Auf iOS Safari verschluckt WebKit .speak() still, wenn es 0 ms nach .cancel() aufgerufen wird,
          // und unterbricht gerade gestartete SFX sofort — daher kurzen Vorsprung für laufende SFX lassen!
          const sinceCancel = Date.now() - (this.lastSynthCancelAt || 0);
          const minGap = this.isIOS ? 85 : 25;
          const sfxWait = this.isIOS ? Math.max(0, 220 - (Date.now() - (this.lastSfxAt || 0))) : 0;
          const waitMs = Math.max(sinceCancel < minGap ? (minGap - sinceCancel) : 0, sfxWait);
          if (waitMs > 0) {
            this.speakTimer = setTimeout(run, waitMs);
          } else {
            run();
          }
        } catch (e) {
          if (seq === this.speakSeq && typeof onDone === 'function') onDone();
        }
      }
      speak(text, force = false, langCode = 'ja-JP', rateOverride = null, opts = {}) {
        const { maxStartDelayMs = 0, onDone = null } = opts || {};
        if ((!store.settings.speechEnabled && !force) || !text) {
          if (typeof onDone === 'function') onDone();
          return;
        }
        const cleanText = this.cleanTtsText(text);
        if (!cleanText) {
          if (typeof onDone === 'function') onDone();
          return;
        }
        const seq = ++this.speakSeq;
        clearTimeout(this.speakTimer);
        clearTimeout(this.startGuardTimer);
        const low = String(langCode || 'ja-JP').toLowerCase();
        const tl = low.startsWith('de') ? 'de' : low.startsWith('en') ? 'en' : 'ja';
        const rate = rateOverride || (tl === 'ja' ? (store.settings.speechRate || 0.92) : 1.0);
        const estGuardMs = this.estimateSpeakDurationMs(cleanText, langCode, rate) + 1200;
        this.currentSpokenText = cleanText;
        this.currentSpokenLang = tl;
        this.setSpeaking(true, estGuardMs);

        let doneCalled = false;
        const finish = () => {
          if (doneCalled) return;
          doneCalled = true;
          clearTimeout(this.startGuardTimer);
          if (seq === this.speakSeq) {
            this.setSpeaking(false);
            if (typeof onDone === 'function') onDone();
          }
        };

        try {
          if ('audioSession' in navigator) navigator.audioSession.type = 'playback';
        } catch (e) {}

        // Primär im Sofort-Modus: iPhone-/System-Stimme (0 ms Verzögerung, offline, nutzt iOS O-ren Enhanced!)
        const useSystemPrimary = !(store.settings && store.settings.ttsEngine === 'hd');
        if (useSystemPrimary && ('speechSynthesis' in window)) {
          try { this.audioEl.pause(); } catch (e) {}
          this.speakFallbackTts(cleanText, langCode, rate, seq, finish);
          return;
        }

        // Laufende System-TTS stoppen bevor Google HD-Audio startet
        try {
          if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
          }
        } catch (e) {}

        // HD-Audio-Modus: Google TTS MP3 mit fairem 2,2 s Timeout-Fallback auf iPhone-Stimme!
        if (navigator.onLine !== false) {
          try {
            const url = this.buildTtsUrl(cleanText, langCode);
            const cachedSrc = this.ttsBlobCache && this.ttsBlobCache.get(url);
            const el = this.audioEl;
            let started = false;
            el.onended = null;
            el.onerror = null;
            el.onplaying = null;
            el.pause();

            const guardMs = maxStartDelayMs > 0 ? Math.max(maxStartDelayMs, 1400) : 2200;
            this.startGuardTimer = setTimeout(() => {
              if (seq === this.speakSeq && !started) {
                try { el.onended = null; el.onerror = null; el.onplaying = null; el.pause(); } catch (e) {}
                // Netz zu langsam → nahtlos auf iPhone-/System-Stimme umschalten, nie still verschlucken!
                this.speakFallbackTts(cleanText, langCode, rate, seq, finish);
              }
            }, guardMs);

            el.onended = () => {
              if (seq !== this.speakSeq) return;
              finish();
            };
            el.onerror = () => {
              if (seq !== this.speakSeq) return;
              clearTimeout(this.startGuardTimer);
              this.speakFallbackTts(cleanText, langCode, rate, seq, finish);
            };
            el.onplaying = () => {
              if (seq !== this.speakSeq) {
                try { el.pause(); } catch (e) {}
                return;
              }
              started = true;
              clearTimeout(this.startGuardTimer);
              this.lastEngineUsed = 'HD-Audio';
              const statusEl = $('audioVoiceStatus');
              if (statusEl) statusEl.textContent = '✓ HD-Audio aktiv';
            };
            el.volume = 1.0;
            el.src = cachedSrc || url;
            el.playbackRate = Math.max(0.55, Math.min(1.5, rate));
            const playPromise = el.play();
            if (playPromise && typeof playPromise.then === 'function') {
              playPromise.then(() => {
                if (seq !== this.speakSeq) {
                  try { el.pause(); } catch (e) {}
                }
              }).catch(() => {
                if (seq !== this.speakSeq) return;
                clearTimeout(this.startGuardTimer);
                this.speakFallbackTts(cleanText, langCode, rate, seq, finish);
              });
            }
            return;
          } catch (e) {}
        }

        // Offline-Fallback: System-TTS
        this.speakFallbackTts(cleanText, langCode, rate, seq, finish);
      }
      // Allgemeine Regel bei allen Spielen: Laufende Sprache am Zugende NIEMALS abbrechen,
      // sondern sauber fertig sprechen lassen, bevor der nächste Begriff geladen wird!
      waitForSpeechThen(onNext, { minDelayMs = 340, afterEndMs = 200 } = {}) {
        this.cancelPendingAdvance();
        const startTs = Date.now();
        let done = false;
        const fire = () => {
          if (done) return;
          done = true;
          clearTimeout(this.turnAdvanceTimer);
          this.turnAdvanceTimer = null;
          if (typeof onNext === 'function') onNext();
        };

        if (!this.isSpeaking) {
          this.turnAdvanceTimer = setTimeout(fire, Math.max(0, minDelayMs));
          return;
        }

        const onSpeechDone = () => {
          if (done) return;
          clearTimeout(this.turnAdvanceTimer);
          const elapsed = Date.now() - startTs;
          const waitMore = Math.max(afterEndMs, minDelayMs - elapsed);
          this.turnAdvanceTimer = setTimeout(fire, waitMore);
        };
        this.speechDoneCallbacks.push(onSpeechDone);

        const remainingGuard = Math.max(2500, (this.currentSpeakMaxEndAt ? this.currentSpeakMaxEndAt - Date.now() : 6500) + 500);
        this.turnAdvanceTimer = setTimeout(fire, remainingGuard);
      }
      speakThen(text, onNext, { minDelayMs = 380, maxWaitMs = 0, afterEndMs = 200, maxStartDelayMs = 1400, langCode = 'ja-JP' } = {}) {
        this.cancelPendingAdvance();
        const startTs = Date.now();
        const cleanText = this.cleanTtsText(text);
        let proceeded = false;
        const proceed = () => {
          if (proceeded) return;
          proceeded = true;
          clearTimeout(this.pendingDoneTimer);
          this.pendingDoneTimer = null;
          if (typeof onNext === 'function') onNext();
        };

        if (!store.settings.speechEnabled || !cleanText) {
          this.waitForSpeechThen(proceed, { minDelayMs, afterEndMs });
          return;
        }

        // 1) Wird exakt dieses Wort gerade noch ausgesprochen? Dann NICHT abbrechen oder doppeln — einfach aussprechen lassen!
        if (this.isSpeaking && this.currentSpokenText === cleanText) {
          this.waitForSpeechThen(proceed, { minDelayMs, afterEndMs });
          return;
        }

        const speakNowAndWait = () => {
          if (proceeded) return;
          const rate = String(langCode).toLowerCase().startsWith('ja') ? (store.settings.speechRate || 0.92) : 1.0;
          const dynamicMax = this.estimateSpeakDurationMs(cleanText, langCode, rate) + 1200;
          const finalMaxWait = Math.max(maxWaitMs || 0, dynamicMax);
          const seqBefore = this.speakSeq + 1;
          this.pendingDoneTimer = setTimeout(() => {
            if (this.speakSeq === seqBefore) proceed();
          }, finalMaxWait);

          this.speak(cleanText, false, langCode, null, {
            maxStartDelayMs,
            onDone: () => {
              if (proceeded) return;
              const elapsed = Date.now() - startTs;
              const waitMore = Math.max(afterEndMs, minDelayMs - elapsed);
              clearTimeout(this.pendingDoneTimer);
              this.pendingDoneTimer = setTimeout(proceed, waitMore);
            }
          });
        };

        // 2) Läuft am Zugende noch ein anderer (z. B. längerer) Begriff? Erst fertig sprechen lassen, dann neues Wort sprechen & abwarten!
        if (this.isSpeaking) {
          this.waitForSpeechThen(speakNowAndWait, { minDelayMs: 60, afterEndMs: 120 });
          return;
        }
        speakNowAndWait();
      }
      speakPrompt(entry, force = false) {
        if (!entry) return;
        const pDisp = activePromptDisplay();
        const useEn = pDisp === 'en' || (pDisp !== 'de' && store.settings.lang === 'en');
        const txt = useEn ? (entry.en || entry.de) : (entry.de || entry.en);
        if (txt) this.speak(txt, force, useEn ? 'en-US' : 'de-DE');
      }
    }
    const sfx = new SoundEngine();
    // Echte iOS-User-Gesten (touchend & click in Capture-Phase, NICHT pointerdown!) entsperren WebAudio, <audio> & SpeechSynthesis zuverlässig!
    document.addEventListener('touchend', () => sfx.unlock(true), { capture: true, passive: true });
    document.addEventListener('click', () => sfx.unlock(true), { capture: true, passive: true });
    document.addEventListener('touchstart', () => sfx.resumeIfNeeded(), { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) sfx.pauseIosPlaybackSession();
      else sfx.resumeIfNeeded();
    });
    window.addEventListener('pagehide', () => sfx.pauseIosPlaybackSession());

    function syncAudioButtons() {
      const anyOn = store.settings.soundEffects || store.settings.speechEnabled;
      $('muteToggleBtn').innerHTML = anyOn
        ? '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
        : '<svg class="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    }

    let flashTimer = null;
    let feedbackToastTimer = null;
    function triggerFeedback(isCorrect, label = '') {
      const el = $('feedbackFlash');
      el.classList.remove('flash-ok', 'flash-err');
      void el.offsetWidth;
      el.classList.add(isCorrect ? 'flash-ok' : 'flash-err');
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => el.classList.remove('flash-ok', 'flash-err'), 260);

      if (label) {
        const toast = $('feedbackToast');
        toast.textContent = label;
        toast.className = `px-3.5 py-1 rounded-full text-xs font-black shadow-xl border show ${
          isCorrect ? 'bg-emerald-500/95 border-emerald-300 text-slate-950' : 'bg-rose-500/95 border-rose-300 text-white'
        }`;
        clearTimeout(feedbackToastTimer);
        feedbackToastTimer = setTimeout(() => toast.classList.remove('show'), 850);
      }
    }

    /**
     * ============================================================================
     * 8. EINHEITLICHES SRS
     * ============================================================================
     */
    function recordSrsReview(entryId, isCorrect, responseMs = 3000, fastThresholdMs = 2600) {
      const now = Date.now();
      const rec = store.srs[entryId] || { ease: 2.2, intervalMin: 0, streak: 0, reps: 0, wrongCount: 0, avgMs: responseMs, dueAt: now, lastReviewedAt: 0 };
      const clampedMs = Math.max(300, Math.min(responseMs, 20000));
      rec.avgMs = rec.reps === 0 ? clampedMs : Math.round(rec.avgMs * 0.7 + clampedMs * 0.3);
      const wasDue = (rec.dueAt || 0) <= now;
      const sinceLastMs = rec.lastReviewedAt ? (now - rec.lastReviewedAt) : Infinity;

      if (!isCorrect) {
        rec.streak = 0;
        rec.wrongCount = (rec.wrongCount || 0) + 1;
        rec.ease = Math.max(1.3, +(rec.ease - 0.25).toFixed(2));
        rec.intervalMin = 1;
        rec.dueAt = now;
        rec.lastReviewedAt = now;
      } else {
        rec.reps += 1;
        rec.streak += 1;
        const speedRatio = fastThresholdMs / clampedMs;
        // BUGFIX: Exponentielles SRS-Wachstum NUR, wenn das Wort wirklich fällig war oder mind. 35% seines Intervalls vergangen sind!
        // Verhindert, dass 12 Tutor-Runden in derselben Stunde das Intervall auf tausende Jahre aufblähen!
        const minElapsedForGrowth = Math.max(5 * 60 * 1000, (rec.intervalMin || 0) * 60 * 1000 * 0.35);
        const allowFullGrowth = rec.reps <= 2 || wasDue || sinceLastMs >= minElapsedForGrowth;

        if (!allowFullGrowth) {
          // Sanftes In-Session-Wachstum (max. 24 Std. innerhalb eines frischen Tutor-Durchlaufs)
          rec.intervalMin = Math.min(1440, Math.max(rec.intervalMin || 15, Math.round((rec.intervalMin || 15) * 1.15)));
        } else if (speedRatio >= 1.15) {
          rec.ease = Math.min(3.2, +(rec.ease + 0.14).toFixed(2));
          if (rec.streak === 1) rec.intervalMin = 20;
          else if (rec.streak === 2) rec.intervalMin = 180;
          else rec.intervalMin = Math.round(rec.intervalMin * rec.ease * 1.12);
        } else if (speedRatio >= 0.75) {
          rec.ease = Math.min(3.0, +(rec.ease + 0.05).toFixed(2));
          if (rec.streak === 1) rec.intervalMin = 10;
          else if (rec.streak === 2) rec.intervalMin = 90;
          else rec.intervalMin = Math.round(rec.intervalMin * rec.ease);
        } else {
          rec.ease = Math.max(1.4, +(rec.ease - 0.05).toFixed(2));
          if (rec.streak === 1) rec.intervalMin = 4;
          else rec.intervalMin = Math.max(6, Math.round(rec.intervalMin * 1.35));
        }
        rec.intervalMin = Math.max(1, Math.min(MAX_SRS_INTERVAL_MIN, rec.intervalMin));
        rec.dueAt = now + rec.intervalMin * 60 * 1000;
        rec.lastReviewedAt = now;
      }

      store.srs[entryId] = rec;
      if (!isCorrect && typeof checkArchivedListSealBreak === 'function') {
        checkArchivedListSealBreak(entryId);
      }
      persist();
      updateRepeatBadges();
      return rec;
    }

    function isItemDue(rec, now = Date.now()) { return rec ? rec.dueAt <= now : false; }

    function formatIntervalDe(minutes) {
      if (!minutes || minutes <= 1) return 'Jetzt';
      if (minutes < 60) return `${minutes} Min.`;
      const hrs = Math.round(minutes / 60);
      if (hrs < 24) return `${hrs} Std.`;
      return `${Math.round(hrs / 24)} Tage`;
    }

    function getDueEntries() {
      const now = Date.now();
      return getAllEntries()
        .filter(e => isItemDue(getEntrySrs(e), now))
        .sort((a, b) => (getEntrySrs(a)?.dueAt || 0) - (getEntrySrs(b)?.dueAt || 0));
    }

    /**
     * ============================================================================
     * 9. RUNTIME STATE & NAVIGATION
     * ============================================================================
     */
    const runtime = {
      tab: 'tutor',
      prevTab: 'tutor',
      activeGame: null,
      setupGame: 'kanji',
      tutorContext: null, // { lists, key, label, stage, mode, poolEntries, introducedEntries, overrides }
      tutorSelectedLists: [],
      gameSelectedLists: [],
      tutorStageRotation: {},
      onsenQueue: [],
      onsenGameRot: { kana: 0, kanji: 0, speed: 0 },
      tutorLeveledUp: [],
      tutorIntroQueue: [],
      tutorIntroIdx: 0,
      tutorIntroStage: 1,
      tutorIntroAfter: null,
      tutorBriefCallback: null,
      isComposing: false,

      cfg: {
        source: 'srs_mix', // 'srs_mix' | 'due_only' | 'all'
        kanjiSpeed: 1,
        memoryPairs: 8,
        bingoRule: 'classic',
        bingoMode: 'both',
        bingoSize: 3,
        snapMode: 'visual',
        snapTimerEnabled: false,
        meteorSpeed: 1.0,
        meteorProgression: 'accelerating',
        meteorLength: 'all',
        shinTimerEnabled: false
      },

      memResetTimer: null,
      memPendingResetFn: null,
      tutorRoundWeakIds: [],
      meteorLastSpawnX: null,
      koiRaf: null,
      koiOn: false,
      shinTimer: null,

      sessionPool: [],
      recentIds: [],
      score: 0,
      streak: 0,
      maxStreak: 0,
      solved: 0,
      lives: 3,
      sessionGoalTotal: 0,
      poolBag: [],
      lastPickedId: null,
      responseTimes: [],
      promptShownAt: 0,
      sessionMistakes: [],
      roundMistakeCountById: {},
      memPairBothSeenTurn: {},
      memFlaggedOnsenIds: new Set(),

      correctionOpen: false,
      correctionTimer: null,
      correctionTick: null,
      correctionCallback: null,

      learnFilter: '__ACTIVE__',
      learnIndex: 0,
      inspectedList: null,
      editingEntryId: null,
      learnView: 'card',

      // Kanji Catch
      kcOn: false, kcTarget: null, kcTiles: [], kcLastTs: 0, kcRaf: null,

      // Memory
      memCards: [], memFlipped: [], memMatched: 0, memTotalPairs: 8, memMoves: 0, memLock: false,

      // Bingo
      bingoCells: [], bingoQueue: [], bingoTarget: null, bingoSize: 3, bingoLines: 0,
      bingoBlitzSec: 60, bingoBlitzInterval: null, bingoBlitzBingos: 0, bingoForcedList: null,

      // Snap
      snapTarget: null, snapTimer: null, snapTime: 100, snapLock: false, snapHintsUsed: 0, snapQueue: [],
      snapTokens: [], snapOrigTokens: [], snapLockedCount: 0,

      // Meteor
      meteorOn: false, meteors: [], meteorWave: 1, meteorBlasted: 0, meteorLastTs: 0, meteorSpawnTs: 0, meteorRaf: null,

      // Dubletten-Queue & KI-Vorschau
      dupQueue: [],
      dupIdx: 0,
      dupStats: { added: 0, updated: 0, skipped: 0 },
      dupOnFinish: null,
      aiPreviewItems: [],
      aiBusy: false,
      aiTargetMode: 'new',
      confirmCallback: null
    };

    const t = (de, en) => (store.settings.lang === 'en' ? en : de);

    const IMPORT_PROMPTS = {
      de: `Erstelle aus meinen Japanisch-Lektionsnotizen eine Import-Liste für 頑張RUN.

Gib ausschließlich den fertigen Textblock aus – ohne Einleitung, Überschrift, Erklärung oder Markdown-Codeblock.

Format: genau ein Eintrag pro Zeile, sieben Felder mit Semikolon getrennt:
kana;kanji;deutsch;englisch;eselsbrücke;emoji;lesung

Regeln:
- Keine Kopfzeile, kein JSON, kein Listenname (die Ziel-Liste wird beim Import in der App gewählt).
- Übernimm einzelne Wörter und wichtige kurze Ausdrücke (keine langen Beispiel- oder Grammatiksätze).
- Trenne unterschiedliche Wörter in eigene Zeilen (z. B. いす und せき jeweils als eigene Zeile).
- Verb-Konsistenz & Eindeutigkeit: Verwende für Verben die Grundform (Wörterbuchform) KONSISTENT in kana UND kanji (z. B. すてる;捨てる – NICHT すてる;捨てます), außer die Notizen betonen ausdrücklich eine andere Form (dann markiere die Form in deutsch/englisch, z. B. „essen (ます-Form)“). Präzisiere bei verwechselbaren Wörtern kurz in Klammern, was genau gesucht wird (z. B. „(mein) Vater (bescheiden)“, „heiß (Wetter)“, „etw. öffnen (trans.)“, „locker / höflich“).
- Fülle kana, deutsch (auf Deutsch!) und englisch (wirklich auf Englisch!) immer sauber aus.
- Kanji & Lesung: Wenn ein Kanji angegeben ist, MUSS das letzte Feld „lesung“ ausgefüllt sein (wichtigste Kun-/On-Lesungen, z. B. すてる / シャ oder しんちょう). Gibt es kein Kanji, bleiben kanji UND lesung leer: ねこ;;Katze;cat;Eselsbrücke;🐱;
- Schreibe in „eselsbrücke“ eine knackige, kurze KLANG-Eselsbrücke (gerne Deutsch & Englisch gemischt!), die direkt mit dem Merksatz startet – OHNE das japanische Wort/Romaji voranzustellen oder in Klammern zu wiederholen! Beispiele: „Schick Otto endlich zur Arbeit!“ (für しごと), „You may know him – weltberühmt!“ (für ゆうめい), „Im Kino war ich doch gestern!“ (für きのう), „Oh, keine Knete mehr – kein Geld!“ (für おかね). VERBOTEN: „Romaji – …“-Vorsatz, „X bedeutet Y“ oder „Merke dir…“.
- Setze in „emoji“ 1–2 passende Emojis.
- Prüfe vor der Ausgabe jede Zeile: genau 6 Semikolons (= 7 Felder), leere Felder behalten ihre Trennzeichen.

Lektionsnotizen:
[NOTIZEN HIER EINFÜGEN]`,
      en: `Create an import list for 頑張RUN from my Japanese lesson notes.

Output ONLY the final plain-text block — no intro, heading, explanation, or markdown code block.

Format: exactly one entry per line, seven semicolon-separated fields:
kana;kanji;deutsch;englisch;eselsbrücke;emoji;lesung

Rules:
- No header row, no JSON, no list name (the target list is chosen inside the app).
- Extract single vocabulary words and key short expressions (skip long example or grammar sentences).
- Split separate vocabulary items onto their own lines (e.g. いす and せき on separate lines).
- Verb consistency & precision: Use the dictionary/base form CONSISTENTLY in BOTH kana AND kanji (e.g. すてる;捨てる — NEVER すてる;捨てます), unless the notes explicitly teach another form (in that case note the form in brackets, e.g. "(ます-form)"). Disambiguate overlapping meanings in parentheses whenever needed (e.g. "(my) father (humble)", "hot (weather)", "to open sth. (trans.)", "(polite / casual)").
- Always fill kana, deutsch (in German!), and englisch (in English!).
- Kanji & reading: Whenever kanji is present, the last field "lesung" (reading) is MANDATORY (main Kun/On readings, e.g. すてる / シャ or しんちょう). If there is no kanji, leave BOTH kanji and lesung empty: ねこ;;Katze;cat;Mnemonic;🐱;
- Write a punchy, short phonetic sound-alike mnemonic in "eselsbrücke" (mixing German & English freely!) that starts DIRECTLY with the hook — NEVER repeat the Japanese word or Romaji at the start or in parentheses! Examples: "Schick Otto endlich zur Arbeit!" (for しごと), "You may know him – weltberühmt!" (for ゆうめい), "Im Kino war ich doch gestern!" (for きのう), "Oh, keine Knete mehr – kein Geld!" (for おかね). FORBIDDEN: leading "Romaji – …" prefix, boring definitions like "X means Y", or "Remember that...".
- Put 1–2 fitting emojis in "emoji".
- Verify every line before output: exactly 6 semicolons (= 7 fields); empty fields keep their semicolons.

Lesson notes:
[PASTE NOTES HERE]`
    };

    const GUIDE_HTML = {
      de: {
        sys: `
          <p><b>3-Phasen-Tutor (5–10er Blöcke):</b> Jede Liste wird automatisch in ausgewogene Blöcke ohne winzige Reste geteilt (strikte Pool-Isolation — niemals unbekannte Wörter aus späteren Blöcken!). Die Live-Leiste oben zeigt dir jederzeit <b>Block, Schritt & Gesamt-%</b>.</p>
          <p><b>Wann kommst du weiter? (Wackel-Wort-System):</b> Jedes Wort, das du ohne Fehler & ohne Tipp löst, gilt als <b>✅ sicher</b>. Passiert ein Fehler oder brauchst du <b>💡/👁️</b>, merkt sich der Tutor das Wort als <b>⚠️ Wackel-Wort</b>. Löst du es in einer späteren Runde sauber, ist es wieder sicher. Bleiben am Ende von <b>Phase 1</b> (vor den Kanji) oder am Ende des <b>Blocks</b> noch Wackel-Wörter übrig, schiebt der Tutor automatisch einen kurzen, ruhigen <b>🎯 Wackel-Wörter-Check</b> genau für diese Begriffe ein — danach geht es weiter! Am Ende aller Blöcke folgt das <b>🏆 Gesamt-Finale</b> (alle Blöcke gemischt).</p>
          <p><b>Phase 1 (7 Kana-Schritte, 0 Kanji) → Phase 2 (Kanji + Bausteine) → Phase 3 (Tempo-Mix):</b> Erst wenn Kana sicher sitzen, kommen <b>Kanji + Bausteine</b> und danach der <b>Tempo-Mix</b>. Der <b>🔁 Repeat-Stapel</b> sammelt fällige Wörter aus allen Listen mit <b>⚡ 2× XP</b>.</p>
          <p><b>Listen, Editor & ✨ KI-Import:</b> Unter <b>📚 Listen</b> aktivierst du Sets per <b>☑</b> und öffnest sie per Tipp auf den Namen (<b>›</b>) zum Bearbeiten. Mit deinem kostenlosen <b>Gemini API Key</b> (lokal in <b>⚙️ Einstellungen</b>) wandelst du Unterrichtsnotizen direkt in der App um — mit DE/EN-Wortspiel-Eselsbrücken & <b>🎲</b>-Generator.</p>
        `,
        games: `
          <p><b>🔍 Große Schrift (Lesbarkeit):</b> Unter <b>⚙️ Einstellungen → Sprache, Schrift & Audio</b> kannst du zwischen <b>A Normal</b>, <b>A+ Groß</b> und <b>A++ Extra</b> wechseln — ideal für bessere Lesbarkeit auf dem Handy.</p>
          <p><b>✍️ Schreiben mit grünen Kana-Kästchen:</b> Richtige Kana loggen sich live <b>grün</b> ein und sind vor versehentlichem Löschen mit <b>⌫</b> geschützt; falsche Kana leuchten rot. <b>💡 +1 Kana</b> (−0,5 ❤️, −10 Pkt) hilft exakt an der Stelle, wo du hängst; <b>👁️ Lösung</b> (−1 ❤️, −15 Pkt) zeigt den farbcodierten <b>Eingabe-vs.-Lösung-Vergleich</b>.</p>
          <p><b>🎮 Alle 5 Spiele & faireres Meteor-Tempo:</b> <b>Kanji Catch</b>, <b>Memory</b> (bis 6×6, angenehm langsames Zurückdrehen + Tipp zum sofortigen Weiterdrehen), <b>Wort-Bingo</b> (Klassisch & 1-Min-Blitz), <b>Visual/Reverse Snap</b> (ohne Zeitdruck) und <b>Meteor Defense</b> (längere Wörter fallen automatisch langsamer, größerer Abstand, optional <b>⚡ Nur kurze Wörter</b> im Setup).</p>
          <p><b>💾 Backup & Datenschutz:</b> Alle Listen, Fortschritte, Rekorde und dein Gemini API Key bleiben ausschließlich <b>lokal auf deinem Gerät</b>. Unter <b>💾 Backup & Daten</b> kannst du jederzeit eine <b>.json</b>-Sicherung laden/speichern und das <b>automatische Backup</b> steuern.</p>
        `
      },
      en: {
        sys: `
          <p><b>3-Phase Tutor (5–10 word blocks):</b> Every list is split automatically into balanced blocks with strict pool isolation — future blocks never leak in. The live bar under the header always shows your <b>block, step & total %</b>.</p>
          <p><b>How progression works (Shaky-Word Check):</b> Every word solved cleanly without mistakes or hints counts as <b>✅ solid</b>. Any mistake or <b>💡/👁️</b> hint marks it as <b>⚠️ shaky</b> until you solve it cleanly in a later round. If any shaky words remain at the end of <b>Phase 1</b> (before Kanji) or at the end of a <b>block</b>, the Tutor automatically inserts a short untimed <b>🎯 Shaky-Words Review</b> for just those words before unlocking the next section! After the last block, a combined <b>🏆 Grand Finale</b> mixes all blocks together.</p>
          <p><b>Phase 1 (7 Kana steps, zero Kanji) → Phase 2 (Kanji + components) → Phase 3 (Speed Mix):</b> Kanji enter only once Kana writing is solid. The <b>🔁 Repeat Stack</b> collects due words from every list for <b>⚡ 2× XP</b>.</p>
          <p><b>Lists, Editor & ✨ AI Import:</b> In <b>📚 Lists</b>, check <b>☑</b> to activate sets and tap any list name (<b>›</b>) to edit words manually. Add your free <b>Gemini API key</b> locally in <b>⚙️ Settings</b> to convert lesson notes directly inside the app.</p>
        `,
        games: `
          <p><b>🔍 Large Font Mode:</b> In <b>⚙️ Settings → Language, Font & Audio</b> you can switch between <b>A Normal</b>, <b>A+ Large</b>, and <b>A++ Extra</b> for effortless readability.</p>
          <p><b>✍️ Writing with locking green Kana slots:</b> Correct Kana lock in <b>green</b> (protected from accidental <b>⌫</b>); wrong Kana glow red. <b>💡 +1 Kana</b> (−0.5 ❤️, −10 pts) reveals the exact stuck Kana; <b>👁️ Solution</b> (−1 ❤️, −15 pts) shows a color-coded <b>Input-vs.-Solution comparison</b>.</p>
          <p><b>🎮 All 5 Games & calmer Meteor pacing:</b> <b>Kanji Catch</b>, <b>Memory</b> (comfortable flip-back delay + tap any card to continue immediately), <b>Word Bingo</b> (Classic & 1-Min Blitz), <b>Visual/Reverse Snap</b> (untimed by default), and <b>Meteor Defense</b> (longer words fall proportionally slower, wider vertical spacing, plus <b>⚡ Short words only</b> toggle in Setup).</p>
          <p><b>💾 Backup & Privacy:</b> All lists, progress, records, and your Gemini API key stay strictly <b>local on your device</b>. In <b>💾 Backup & Data</b> you can export/import a full <b>.json</b> backup and manage <b>Automatic Backups</b>.</p>
        `
      }
    };

    const I18N = {
      de: {
        brandTagline: 'Ninja-Dojo • Japanisch', navTheme: 'Hell / Dunkel',
        navTutor: 'Mission', navLearn: 'Bento', navPlay: 'Spiele',
        navLists: 'Listen', navSound: 'Ton', navSettings: 'Menü',
        btnListsIcon: '📜 Listen', btnListsArrow: '📜 Listen →', btnAll: 'Alle', btnNone: 'Keine',
        btnBack: '← Zurück', btnAllLists: '← Alle Listen', btnAddWord: '+ Wort', btnAddList: '+ Liste',
        btnSave: 'Speichern', btnCancel: 'Abbrechen', btnDelete: 'Löschen', btnDeleteIcon: '🗑️ Löschen',
        btnEdit: '✏️ Bearbeiten', btnNextArrow: 'Weiter →', btnGoArrow: 'Los →', btnGoPlay: 'Los! ▶',
        btnListen: 'Anhören', btnSlow: 'Langsam', btnContinueTutor: 'Weiter in Mission →',
        btnCardView: '🍱 Bento', btnListView: 'Liste', btnDueNow: 'In Onsen',
        btnStartGame: 'Spiel starten ▶', btnReplay: 'Nochmal', btnMenu: 'Menü',
        btnSample: 'Beispiel', btnImport: 'Importieren', btnKanaChart: 'あ Kana-Tabelle',
        btnTestTone: '🔔 Ton', btnTestVoice: '🗣️ Stimme', btnRestore: 'Wiederherstellen',
        btnCopyPrompt: '📋 Prompt kopieren', btnExpand: 'Aufklappen ▾',
        btnPlusKana: '💡 +1 Kana', btnSolution: '👁️ Lösung',
        repeatStackTitle: 'Onsen-Wiederholung', repeatDueBonus: 'fällig • Warm auffrischen',
        recordsTitle: '🏆 Dojo-Rekorde & Rangliste',
        lblGermanFlag: '🇩🇪 Deutsch', lblEnglishFlag: '🇬🇧 Englisch',
        lblComponents: '🧩 Bausteine', lblKnownFrom: '🔗 Verwandt',
        lblMnemonic: '🐴 Eselsbrücke', lblMnemonicNote: '🐴 Eselsbrücke',
        lblMnemonicNotePlain: 'Eselsbrücke', lblList: 'Liste',
        lblGermanReq: 'Deutsch *', lblEnglish: 'Englisch', lblEntriesWord: 'Einträge',
        hubKanjiTitle: 'Sushi-Band', hubKanjiSub: 'Teller vom Band fangen',
        hubMemoryTitle: 'Hanafuda', hubMemorySub: 'Wortpaare aufdecken',
        hubBingoTitle: 'Automat', hubBingoSub: 'Wort-Bingo im Automat',
        hubSnapTitle: 'Bento-Tippen', hubSnapSub: 'Wörter eintippen',
        hubBambooTitle: 'Bambuswald', hubBambooSub: 'Silben verbinden',
        hubSumoTitle: 'Sumo-Kampf', hubSumoSub: 'Richtig wählen & siegen',
        hubKoiTitle: 'Koi-Teich', hubKoiSub: 'Richtigen Koi fangen',
        hubShinkansenTitle: 'Shinkansen', hubShinkansenSub: 'Aussteigen oder Tür zu',
        hubForgeTitle: 'Kanji-Schmiede', hubForgeSub: 'Kanji aus Teilen bauen',
        hubIzakayaTitle: 'Izakaya-Satz', hubIzakayaSub: 'Wort im Satz ergänzen',
        hubMeteorTitle: 'Ninja-Springen', hubMeteorSub: 'Kana tippen & springen',
        hubMasteredLabel: 'Gemeistert',
        setupDiffTitle: 'Schwierigkeit', diffEasy: '🟢 Leicht', diffMedium: '🟡 Mittel', diffHard: '🔴 Schwer',
        setupErrTitle: 'Fehler-Hilfe', errExplainOn: '📖 Immer', errExplainOff: '🔴 Aus',
        setupJpDispTitle: 'Japanisch', jpDispBoth: '漢+あ Beides',
        setupPromptDispTitle: 'Hinweis', setupKeyboardTitle: 'Tastatur',
        inpAppShort: '⌨️ App', inpPhoneShort: '📱 Handy',
        inpAppLong: '⌨️ App', inpPhoneLong: '📱 Handy',
        setupSourceTitle: 'Quelle', srcDue: '🔁 Fällige',
        setupFallSpeed: 'Tempo', speedCalm: 'Ruhig', speedSlow: 'Langsam', speedNormal: 'Normal', speedFast: 'Schnell',
        setupMemoryPairs: 'Paare', setupBingoMode: 'Modus',
        bingoClassic: '🎯 Klassisch', bingoBlitz: '⏱️ 1-Min-Blitz', setupBingoCall: 'Ansage',
        bingoHintAudio: 'Hinweis + 🔊', bingoNoAudio: 'Ohne 🔊', bingoAudioOnly: 'Nur 🔊', setupBoard: 'Spielfeld',
        setupSnapMode: 'Modus', snapActiveType: '⌨️ Tippen', snapReverseChoice: '🔄 Auswahl',
        setupTimerTitle: 'Timer', snapNoTimer: '🕊️ Ohne', snapWithTimer: '⏱️ Mit Timer',
        setupStartSpeed: 'Tempo', setupSpeedCurve: 'Verlauf',
        speedConstant: '📏 Gleich', speedAccel: '🚀 Schneller',
        setupMeteorLen: 'Wortlänge', meteorLenAll: '📚 Alle', meteorLenShort: '⚡ Kurz (≤ 5)',
        setupShinPace: 'Tempo', shinTimed: '⚡ Express (5s)',
        setupShinSide: 'Tür-Knopf', settingsShinSide: '🚅 Shinkansen',
        shinSideLeft: '🔴 Links · 🎫 Rechts', shinSideRight: '🎫 Links · 🔴 Rechts',
        bamBuildLbl: '🎍 Bambus', koiPromptLbl: '',
        shinQuestionLbl: '', btnFalse: 'Tür zu', btnTrue: '🚪 Aussteigen',
        setupPickLists: 'Listen',
        decksHeaderTitle: '📚 Listen', decksHeaderSub: '',
        decksActiveLabel: 'Aktive Listen', decksRowHint: '',
        decksAddTitle: '➕ Manuell anlegen', decksAddSub: '',
        bulkTitle: '📥 Massen-Import / Export', bulkTargetLabel: 'Ziel-Liste:',
        bulkFormatPrefix: 'Format:', bulkFormatSuffix: '(oder JSON)',
        settingsTitle: '⚙️ Einstellungen', settingsSub: '',
        settingsDisplayTitle: '🎨 Anzeige & Sprache',
        settingsAudioOnly: '🔊 Audio & Stimme',
        settingsIntroTitle: 'Sensei-Intro & Tour',
        settingsIntroSub: '',
        btnReplayIntro: '🎬 Intro & Tour', btnReplayTour: '🧭 App-Tour',
        lblUiLang: 'Sprache',
        settingsInputCorrTitle: '🎮 Steuerung & Korrektur',
        settingsBackupTitle: '💾 Backup & Daten',
        backupFileHeading: 'Backup (.json)',
        backupFileSub: '',
        btnDownloadBackup: '📥 Export (.json)', btnUploadBackup: '📤 Import (.json)',
        autoBackupHeading: '🔄 Auto-Backup',
        autoBackupSub: '',
        autoOff: 'Aus', autoDaily: 'Täglich', autoWeekly: 'Wöchentlich',
        autoSnapsTitle: 'Snapshots', btnCreateSnap: '📸 Sichern',
        autoBackupDueTitle: '💾 Backup fällig',
        autoBackupDueSub: '',
        settingsKbdTitle: '⌨️ Tastatur', settingsCorrTitle: '🔍 Fehler-Hilfe',
        settingsCorrSub: '',
        corrPolicySmart: '🧠 Smart', corrPolicyAlways: '📖 Immer', corrPolicyNever: '🔴 Aus',
        errExplainSmart: '🧠 Smart',
        corrManual: '👆 Tippen', corrTimed: '⏱️ Timer', corrTimerDuration: 'Timer:',
        settingsLangAudio: '🔊 Audio & Stimme',
        lblThemeMode: 'Farbschema', themeLight: '☀️ Hell', themeDark: '🌙 Dunkel',
        lblFontSize: 'Schriftgröße',
        fontNormal: 'A', fontLarge: 'A+', fontXLarge: 'A++',
        lblSfx: '🔔 Effekte', lblTts: '🗣️ Stimme',
        lblSpeechSpeed: 'Tempo', guideTitle: '🧭 Tour & Hilfe',
        guideSysTitle: '🧭 Lern-System', guideGamesTitle: '🎮 Spiele & Backup',
        guidePromptTitle: '📋 Import-Prompt',
        guidePromptIntro: '',
        restoreTitle: 'JLPT-N5 Standardsets',
        restoreSub: '',
        kanjiCatchLine: '', memPairsLbl: 'Paare', memMovesLbl: 'Züge',
        memNotPair: '❌ Kein Paar', memAllFound: '🎉 Alle Paare gefunden!',
        bingoTargetWord: '',
        statPoints: 'Punkte', statSolved: 'Gelöst', statAvgSpeed: 'Ø Tempo',
        overMissedTitle: '🔍 Fehler', overRepeatDuePrefix: '🔁 Fällige wiederholen',
        corrYourChoice: 'Deine Wahl', corrCorrect: 'Richtig', corrWhyMnemonic: '💡 Eselsbrücke',
        corrTapOutside: '',
        dupExisting: 'Bestehend', dupIncoming: 'Neu',
        dupReplace: '✏️ Überschreiben', dupAddNew: '➕ Neu anlegen', dupSkip: '⏭️ Überspringen',
        aiImportTitle: '✨ KI-Import',
        aiImportSub: '',
        aiTargetNew: '➕ Neue Liste', aiTargetExisting: '📂 Bestehende Liste', badgeManual: 'Manuell',
        btnAiConvert: '✨ Umwandeln', btnDiscard: '✕ Verwerfen', btnGenBridge: '🎲 KI-Brücke',
        settingsAiTitle: '✨ KI-Import',
        settingsAiSub: '',
        settingsAiGetKey: 'Key holen ↗', btnSaveKey: 'Speichern', btnTestKey: 'Testen',
        phAiNewList: 'Oder neuer Listenname (z.B. 15.12.2026)...',
        phAiNotes: 'Unterrichtsnotizen hier einfügen (z.B. りにゅうしょく baby food, しんちょう height...)...',
        phCustomNote: 'Eigene Eselsbrücke oder Notiz...', phSearchLists: 'Listen durchsuchen...',
        phNewListName: 'Neuer Listenname...', phKana: 'Kana * (たべる)', phKanji: 'Kanji (食べる)',
        phKanjiReadingReq: 'Kanji-Lesung (Pflicht bei Kanji, z.B. たべる / ショク)',
        phGerman: 'Deutsch *', phEnglish: 'Englisch', phMnemonic: 'Eselsbrücke / Notiz...', phEmoji: 'Emoji (🍜)',
        phSearchWords: 'Wörter in dieser Liste suchen...', phEnterMnemonic: 'Merkhilfe eingeben...'
      },
      en: {
        brandTagline: 'Ninja Dojo • Japanese', navTheme: 'Light / Dark',
        navTutor: 'Mission', navLearn: 'Bento', navPlay: 'Games',
        navLists: 'Lists', navSound: 'Audio', navSettings: 'Menu',
        btnListsIcon: '📜 Lists', btnListsArrow: '📜 Lists →', btnAll: 'All', btnNone: 'None',
        btnBack: '← Back', btnAllLists: '← All Lists', btnAddWord: '+ Word', btnAddList: '+ List',
        btnSave: 'Save', btnCancel: 'Cancel', btnDelete: 'Delete', btnDeleteIcon: '🗑️ Delete',
        btnEdit: '✏️ Edit', btnNextArrow: 'Next →', btnGoArrow: 'Go →', btnGoPlay: 'Go! ▶',
        btnListen: 'Listen', btnSlow: 'Slow', btnContinueTutor: 'Continue Mission →',
        btnCardView: '🍱 Bento', btnListView: 'List', btnDueNow: 'Add to Onsen',
        btnStartGame: 'Start Game ▶', btnReplay: 'Play Again', btnMenu: 'Menu',
        btnSample: 'Sample', btnImport: 'Import', btnKanaChart: 'あ Kana Chart',
        btnTestTone: '🔔 Tone', btnTestVoice: '🗣️ Voice', btnRestore: 'Restore',
        btnCopyPrompt: '📋 Copy Prompt', btnExpand: 'Expand ▾',
        btnPlusKana: '💡 +1 Kana', btnSolution: '👁️ Solution',
        repeatStackTitle: 'Onsen Review', repeatDueBonus: 'due • warm refresh',
        recordsTitle: '🏆 Dojo Records & Rankings',
        lblGermanFlag: '🇩🇪 German', lblEnglishFlag: '🇬🇧 English',
        lblComponents: '🧩 Parts', lblKnownFrom: '🔗 Related',
        lblMnemonic: '🐴 Mnemonic', lblMnemonicNote: '🐴 Mnemonic',
        lblMnemonicNotePlain: 'Mnemonic', lblList: 'List',
        lblGermanReq: 'German *', lblEnglish: 'English', lblEntriesWord: 'entries',
        hubKanjiTitle: 'Sushi Belt', hubKanjiSub: 'Catch plates off belt',
        hubMemoryTitle: 'Hanafuda', hubMemorySub: 'Match word pairs',
        hubBingoTitle: 'Jihanki', hubBingoSub: 'Vending word bingo',
        hubSnapTitle: 'Bento Typing', hubSnapSub: 'Type words',
        hubBambooTitle: 'Bamboo Grove', hubBambooSub: 'Connect syllables',
        hubSumoTitle: 'Sumo Match', hubSumoSub: 'Pick right & push',
        hubKoiTitle: 'Koi Pond', hubKoiSub: 'Catch matching Koi',
        hubShinkansenTitle: 'Shinkansen', hubShinkansenSub: 'Exit or close door',
        hubForgeTitle: 'Kanji Forge', hubForgeSub: 'Build Kanji parts',
        hubIzakayaTitle: 'Izakaya Sentence', hubIzakayaSub: 'Fill sentence gap',
        hubMeteorTitle: 'Ninja Jump', hubMeteorSub: 'Type Kana & jump',
        hubMasteredLabel: 'Mastered',
        setupDiffTitle: 'Difficulty', diffEasy: '🟢 Easy', diffMedium: '🟡 Medium', diffHard: '🔴 Hard',
        setupErrTitle: 'Error Help', errExplainOn: '📖 Always', errExplainOff: '🔴 Off',
        setupJpDispTitle: 'Japanese', jpDispBoth: '漢+あ Both',
        setupPromptDispTitle: 'Prompt', setupKeyboardTitle: 'Keyboard',
        inpAppShort: '⌨️ App', inpPhoneShort: '📱 Phone',
        inpAppLong: '⌨️ App', inpPhoneLong: '📱 Phone',
        setupSourceTitle: 'Source', srcDue: '🔁 Due',
        setupFallSpeed: 'Speed', speedCalm: 'Calm', speedSlow: 'Slow', speedNormal: 'Normal', speedFast: 'Fast',
        setupMemoryPairs: 'Pairs', setupBingoMode: 'Mode',
        bingoClassic: '🎯 Classic', bingoBlitz: '⏱️ 1-Min Blitz', setupBingoCall: 'Prompt',
        bingoHintAudio: 'Prompt + 🔊', bingoNoAudio: 'No 🔊', bingoAudioOnly: '🔊 Only', setupBoard: 'Board',
        setupSnapMode: 'Mode', snapActiveType: '⌨️ Typing', snapReverseChoice: '🔄 Choice',
        setupTimerTitle: 'Timer', snapNoTimer: '🕊️ Off', snapWithTimer: '⏱️ Timed',
        setupStartSpeed: 'Speed', setupSpeedCurve: 'Curve',
        speedConstant: '📏 Steady', speedAccel: '🚀 Faster',
        setupMeteorLen: 'Length', meteorLenAll: '📚 All', meteorLenShort: '⚡ Short (≤ 5)',
        setupShinPace: 'Pace', shinTimed: '⚡ Express (5s)',
        setupShinSide: 'Door Button', settingsShinSide: '🚅 Shinkansen',
        shinSideLeft: '🔴 Left · 🎫 Right', shinSideRight: '🎫 Left · 🔴 Right',
        bamBuildLbl: '🎍 Bamboo', koiPromptLbl: '',
        shinQuestionLbl: '', btnFalse: 'Close', btnTrue: '🚪 Exit',
        setupPickLists: 'Lists',
        decksHeaderTitle: '📚 Lists', decksHeaderSub: '',
        decksActiveLabel: 'Active Lists', decksRowHint: '',
        decksAddTitle: '➕ Add Manually', decksAddSub: '',
        bulkTitle: '📥 Bulk Import / Export', bulkTargetLabel: 'Target List:',
        bulkFormatPrefix: 'Format:', bulkFormatSuffix: '(or JSON)',
        settingsTitle: '⚙️ Settings', settingsSub: '',
        settingsDisplayTitle: '🎨 Display & Language',
        settingsAudioOnly: '🔊 Audio & Voice',
        settingsIntroTitle: 'Sensei Intro & Tour',
        settingsIntroSub: '',
        btnReplayIntro: '🎬 Intro & Tour', btnReplayTour: '🧭 App Tour',
        lblUiLang: 'Language',
        settingsInputCorrTitle: '🎮 Controls & Corrections',
        settingsBackupTitle: '💾 Backup & Data',
        backupFileHeading: 'Backup (.json)',
        backupFileSub: '',
        btnDownloadBackup: '📥 Export (.json)', btnUploadBackup: '📤 Import (.json)',
        autoBackupHeading: '🔄 Auto-Backup',
        autoBackupSub: '',
        autoOff: 'Off', autoDaily: 'Daily', autoWeekly: 'Weekly',
        autoSnapsTitle: 'Snapshots', btnCreateSnap: '📸 Save',
        autoBackupDueTitle: '💾 Backup Due',
        autoBackupDueSub: '',
        settingsKbdTitle: '⌨️ Keyboard', settingsCorrTitle: '🔍 Error Help',
        settingsCorrSub: '',
        corrPolicySmart: '🧠 Smart', corrPolicyAlways: '📖 Always', corrPolicyNever: '🔴 Off',
        errExplainSmart: '🧠 Smart',
        corrManual: '👆 Tap', corrTimed: '⏱️ Timer', corrTimerDuration: 'Timer:',
        settingsLangAudio: '🔊 Audio & Voice',
        lblThemeMode: 'Theme', themeLight: '☀️ Light', themeDark: '🌙 Dark',
        lblFontSize: 'Font Size',
        fontNormal: 'A', fontLarge: 'A+', fontXLarge: 'A++',
        lblSfx: '🔔 Effects', lblTts: '🗣️ Voice',
        lblSpeechSpeed: 'Speed', guideTitle: '🧭 Tour & Help',
        guideSysTitle: '🧭 Learning System', guideGamesTitle: '🎮 Games & Backup',
        guidePromptTitle: '📋 Import Prompt',
        guidePromptIntro: '',
        restoreTitle: 'JLPT N5 Default Sets',
        restoreSub: '',
        kanjiCatchLine: '', memPairsLbl: 'Pairs', memMovesLbl: 'Moves',
        memNotPair: '❌ Not a pair', memAllFound: '🎉 All pairs found!',
        bingoTargetWord: '',
        statPoints: 'Points', statSolved: 'Solved', statAvgSpeed: 'Avg Speed',
        overMissedTitle: '🔍 Mistakes', overRepeatDuePrefix: '🔁 Review Due',
        corrYourChoice: 'Your Choice', corrCorrect: 'Correct', corrWhyMnemonic: '💡 Mnemonic',
        corrTapOutside: '',
        dupExisting: 'Existing', dupIncoming: 'New',
        dupReplace: '✏️ Overwrite', dupAddNew: '➕ Save New', dupSkip: '⏭️ Skip',
        aiImportTitle: '✨ AI Import',
        aiImportSub: '',
        aiTargetNew: '➕ New List', aiTargetExisting: '📂 Existing List', badgeManual: 'Manual',
        btnAiConvert: '✨ Convert', btnDiscard: '✕ Discard', btnGenBridge: '🎲 AI Hint',
        settingsAiTitle: '✨ AI Import',
        settingsAiSub: '',
        settingsAiGetKey: 'Get key ↗', btnSaveKey: 'Save', btnTestKey: 'Test',
        phAiNewList: 'Or new list name (e.g. Lesson 12)...',
        phAiNotes: 'Paste your lesson notes here (e.g. りにゅうしょく baby food, しんちょう height...)...',
        phCustomNote: 'Your own mnemonic or note...', phSearchLists: 'Search lists...',
        phNewListName: 'New list name...', phKana: 'Kana * (たべる)', phKanji: 'Kanji (食べる)',
        phKanjiReadingReq: 'Kanji reading (mandatory with Kanji, e.g. たべる / ショク)',
        phGerman: 'German *', phEnglish: 'English', phMnemonic: 'Mnemonic / Note...', phEmoji: 'Emoji (🍜)',
        phSearchWords: 'Search words in this list...', phEnterMnemonic: 'Enter mnemonic or note...'
      }
    };

    function syncEditReadingRequired() {
      const kanjiEl = $('editEntryKanji');
      const readEl = $('editEntryReading');
      const lblEl = $('editEntryReadingLabel');
      if (!kanjiEl || !readEl || !lblEl) return;
      const hasKanji = kanjiEl.value.trim().length > 0;
      readEl.required = hasKanji;
      lblEl.textContent = hasKanji
        ? t('Kanji-Lesung * (Pflicht)', 'Kanji Reading * (required)')
        : t('Kanji-Lesung (bei Kanji Pflicht)', 'Kanji Reading (required with Kanji)');
      lblEl.className = `text-[10px] font-black uppercase tracking-wider ${hasKanji ? 'text-amber-300' : 'text-slate-400'}`;
      readEl.classList.toggle('border-amber-400/70', hasKanji && !readEl.value.trim());
    }

    function syncAddReadingRequired() {
      const kanjiEl = $('uniKanji');
      const readEl = $('uniReadings');
      if (!kanjiEl || !readEl) return;
      const hasKanji = kanjiEl.value.trim().length > 0;
      readEl.required = hasKanji;
      readEl.classList.toggle('border-amber-400/70', hasKanji && !readEl.value.trim());
    }

    function applyThemeUi() {
      const dark = (store.settings && store.settings.theme) === 'dark';
      document.documentElement.classList.toggle('theme-dark', dark);
      const meta = $('metaThemeColor');
      if (meta) meta.setAttribute('content', dark ? '#131f24' : '#faf7f0');
      const btn = $('themeToggleBtn');
      if (btn) {
        btn.innerHTML = dark
          ? '<svg class="w-5 h-5 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
          : '<svg class="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
        btn.title = dark ? t('Auf Hell (Washi) wechseln', 'Switch to Light (Washi)') : t('Auf Dunkel wechseln', 'Switch to Dark');
      }
    }

    function applyFontSizeUi() {
      const sz = (store.settings && store.settings.fontSize) || 'normal';
      const root = document.documentElement;
      root.classList.toggle('font-large', sz === 'large');
      root.classList.toggle('font-xlarge', sz === 'xlarge');
    }

    function applyLanguageUi() {
      applyThemeUi();
      applyFontSizeUi();
      const lang = store.settings.lang === 'en' ? 'en' : 'de';
      document.documentElement.lang = lang;
      const dict = I18N[lang] || I18N.de;
      document.querySelectorAll('[data-i18n]').forEach(el => {
        if (dict[el.dataset.i18n] !== undefined) el.textContent = dict[el.dataset.i18n];
      });
      document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        if (dict[el.dataset.i18nPh] !== undefined) el.placeholder = dict[el.dataset.i18nPh];
      });
      document.querySelectorAll('[data-i18n-title]').forEach(el => {
        if (dict[el.dataset.i18nTitle] !== undefined) el.title = dict[el.dataset.i18nTitle];
      });
      const guide = GUIDE_HTML[lang] || GUIDE_HTML.de;
      if ($('guideSysBody')) $('guideSysBody').innerHTML = guide.sys;
      if ($('guideGamesBody')) $('guideGamesBody').innerHTML = guide.games;
      if ($('settingsImportPromptText')) $('settingsImportPromptText').value = IMPORT_PROMPTS[lang] || IMPORT_PROMPTS.de;
      syncInputModeUi();
      syncEditReadingRequired();
      syncAddReadingRequired();
    }

    function syncInputModeUi() {
      const isJp = store.settings.inputMode === 'jp';
      $('snapModeToggleBtn').textContent = isJp ? t('📱 Handy', '📱 Phone') : '⌨️ App';
      $('meteorModeToggleBtn').textContent = isJp ? '📱 JP' : '⌨️ App';
      $('snapInput').placeholder = isJp ? t('Kana oder Kanji tippen...', 'Type Kana or Kanji...') : t('Unten tippen…', 'Tap below…');
      $('meteorInput').placeholder = isJp ? t('Kana oder Kanji tippen...', 'Type Kana or Kanji...') : t('Unten tippen…', 'Tap below…');
      $('snapBuffer').textContent = isJp ? 'JP' : '—';
      $('meteorBuffer').classList.toggle('hidden', isJp);

      [$('snapInput'), $('meteorInput')].forEach(inp => {
        if (!inp) return;
        inp.readOnly = !isJp;
        inp.setAttribute('inputmode', isJp ? 'text' : 'none');
        if (!isJp && document.activeElement === inp) inp.blur();
      });

      const snapKbd = $('snapRomajiKbd');
      const metKbd = $('meteorRomajiKbd');
      if (snapKbd) snapKbd.classList.toggle('hidden', isJp);
      if (metKbd) metKbd.classList.toggle('hidden', isJp);
    }

    const ROMAJI_QWERTZ_ROWS = [
      ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'],
      ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
      ['-', 'y', 'x', 'c', 'v', 'b', 'n', 'm', '⌫']
    ];

    function handleVirtualRomajiKey(targetGame, key) {
      if (runtime.correctionOpen) return;
      if (targetGame === 'snap') {
        if (runtime.activeGame !== 'snap' || runtime.snapLock || $('snapInputDock').classList.contains('hidden')) return;
        const inp = $('snapInput');
        if (key === '⌫') {
          const lockedPrefix = getSnapLockedPrefix();
          if (inp.value.startsWith(lockedPrefix) && inp.value.length <= lockedPrefix.length) return;
          inp.value = inp.value.slice(0, -1);
        } else {
          inp.value += key;
        }
        checkSnapAnswerNow(false);
      } else if (targetGame === 'meteor') {
        if (runtime.activeGame !== 'meteor' || !runtime.meteorOn) return;
        sfx.stop();
        const inp = $('meteorInput');
        if (key === '⌫') inp.value = inp.value.slice(0, -1);
        else inp.value += key;
        checkMeteorAnswerNow(false);
      } else if (targetGame === 'intro') {
        if (runtime.activeViewId !== 'tutorIntroView') return;
        const inp = $('tIntroPracticeInput');
        if (!inp) return;
        if (key === '⌫') inp.value = inp.value.slice(0, -1);
        else inp.value += key;
        checkIntroPracticeInput(false);
      }
    }

    function mountRomajiKeyboard(containerId, targetGame) {
      const wrap = $(containerId);
      if (!wrap) return;
      wrap.innerHTML = '';

      let popup = $('rkbdKeyPopup');
      if (!popup) {
        popup = document.createElement('div');
        popup.id = 'rkbdKeyPopup';
        popup.className = 'rkbd-popup hidden';
        document.body.appendChild(popup);
      }

      const showPopup = (hitEl, key) => {
        if (!hitEl || key === '⌫') { popup.classList.add('hidden'); return; }
        const r = hitEl.getBoundingClientRect();
        popup.textContent = key === '-' ? 'ー' : key.toUpperCase();
        popup.style.left = `${Math.max(30, Math.min(window.innerWidth - 30, r.left + r.width / 2))}px`;
        popup.style.top = `${Math.max(66, r.top - 8)}px`;
        popup.classList.remove('hidden');
      };
      const hidePopup = () => popup.classList.add('hidden');

      ROMAJI_QWERTZ_ROWS.forEach((rowKeys, rIdx) => {
        const row = document.createElement('div');
        row.className = `rkbd-row${rIdx === 1 ? ' rkbd-row-mid' : ''}`;
        rowKeys.forEach(k => {
          const hit = document.createElement('div');
          hit.dataset.rkey = k;
          hit.setAttribute('role', 'button');
          hit.setAttribute('aria-label', k === '⌫' ? 'Löschen' : (k === '-' ? 'Langer Vokal' : k));
          hit.className = 'rkbd-hit' + (k === '⌫' ? ' rkbd-hit-fn' : (k === '-' ? ' rkbd-hit-dash' : ''));
          const cap = document.createElement('span');
          cap.className = 'rkbd-key' + (k === '⌫' ? ' rkbd-key-fn' : (k === '-' ? ' rkbd-key-dash' : ''));
          cap.textContent = k === '-' ? 'ー' : k;
          hit.appendChild(cap);
          row.appendChild(hit);
        });
        wrap.appendChild(row);
      });

      // iOS Safari Double-Tap-Zoom-Blocker auf der Tastatur (verhindert Zoomen bei schnellem ⌫-Tippen!)
      wrap.addEventListener('touchend', e => {
        if (e.target && e.target.closest('.rkbd-hit')) e.preventDefault();
      }, { passive: false });
      wrap.addEventListener('dblclick', e => e.preventDefault());

      // iOS-Style Daumen-Slide-Tracking + direktes, verzögerungsfreies ⌫-Löschen!
      let activeHit = null;
      let activePid = null;
      let backspaceTimer = null;

      const clearBs = () => { if (backspaceTimer) { clearInterval(backspaceTimer); clearTimeout(backspaceTimer); backspaceTimer = null; } };
      const setHighlight = (el) => {
        if (activeHit && activeHit !== el) activeHit.classList.remove('is-pressed');
        activeHit = el;
        if (activeHit) {
          activeHit.classList.add('is-pressed');
          showPopup(activeHit, activeHit.dataset.rkey);
        } else {
          hidePopup();
        }
      };
      const hitAtPoint = (x, y) => {
        const el = document.elementFromPoint(x, y);
        return el ? el.closest(`#${containerId} .rkbd-hit`) : null;
      };

      wrap.addEventListener('pointerdown', e => {
        const h = e.target.closest('.rkbd-hit');
        if (!h) return;
        e.preventDefault();
        sfx.unlock();
        activePid = e.pointerId;
        try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
        setHighlight(h);
        clearBs();
        if (h.dataset.rkey === '⌫') {
          // ⌫ löscht sofort beim Antippen (kein Doppel-Tap-Lag & kein Zoom!) + schnelles Gedrückthalten
          sfx.keyTick();
          handleVirtualRomajiKey(targetGame, '⌫');
          backspaceTimer = setTimeout(() => {
            backspaceTimer = setInterval(() => {
              if (!activeHit || activeHit.dataset.rkey !== '⌫') { clearBs(); return; }
              handleVirtualRomajiKey(targetGame, '⌫');
              sfx.keyTick();
            }, 95);
          }, 340);
        }
      });

      wrap.addEventListener('pointermove', e => {
        if (activePid === null || e.pointerId !== activePid) return;
        e.preventDefault();
        const h = hitAtPoint(e.clientX, e.clientY);
        if (h !== activeHit) {
          clearBs();
          setHighlight(h);
        }
      });

      const commitPointer = (e, cancelled = false) => {
        if (activePid === null || e.pointerId !== activePid) return;
        e.preventDefault();
        clearBs();
        const chosen = activeHit;
        setHighlight(null);
        activePid = null;
        if (!cancelled && chosen && chosen.dataset.rkey !== '⌫') {
          sfx.keyTick();
          handleVirtualRomajiKey(targetGame, chosen.dataset.rkey);
        }
      };

      wrap.addEventListener('pointerup', e => commitPointer(e, false));
      wrap.addEventListener('pointercancel', e => commitPointer(e, true));
    }

    const viewIds = [
      'tabTutor', 'tutorIntroView', 'tutorGameBriefView', 'tabLearn', 'tabPlay', 'setupScreen', 'tabRepeat', 'tabDecks', 'tabSettings',
      'gameKanji', 'gameMemory', 'gameBingo', 'gameSnap', 'gameMeteor', 'gameBamboo', 'gameSumo', 'gameKoi', 'gameShinkansen', 'gameForge', 'gameIzakaya', 'gameOverScreen'
    ];

    function activeJpDisplay() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.jpDisplay) || store.settings.jpDisplay;
    }
    function activePromptDisplay() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.promptDisplay) || store.settings.promptDisplay;
    }
    function activeDifficulty() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.difficulty) || store.settings.difficulty;
    }
    function activeSnapMode() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.snapMode) || runtime.cfg.snapMode;
    }
    function activeBingoRule() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.bingoRule) || runtime.cfg.bingoRule;
    }
    function activeBingoMode() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.bingoMode) || runtime.cfg.bingoMode;
    }
    function activeBingoSize() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.bingoSize) || runtime.cfg.bingoSize;
    }
    function activeMemoryPairs() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.memoryPairs) || runtime.cfg.memoryPairs;
    }
    function activeKanjiSpeed() {
      const ov = runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.kanjiSpeed;
      return typeof ov === 'number' ? ov : runtime.cfg.kanjiSpeed;
    }
    function activeMeteorSpeed() {
      const ov = runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.meteorSpeed;
      return typeof ov === 'number' ? ov : runtime.cfg.meteorSpeed;
    }
    function activeMeteorProgression() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.meteorProgression) || runtime.cfg.meteorProgression;
    }
    function activeMeteorLength() {
      return (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.meteorLength) || runtime.cfg.meteorLength || 'all';
    }
    function isTutorSilentPrompt() {
      return Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.silentPrompt);
    }
    function isTutorQuietAudio() {
      return Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.quietAudio);
    }

    function showOnlyView(viewId) {
      viewIds.forEach(id => $(id).classList.toggle('hidden', id !== viewId));
      const inGame = viewId.startsWith('game') && viewId !== 'gameOverScreen';
      const hideBottom = inGame || viewId === 'tutorIntroView' || viewId === 'tutorGameBriefView' || viewId === 'gameOverScreen' || viewId === 'setupScreen';
      $('topNavTabs').classList.toggle('hidden', inGame);
      $('gameHud').classList.toggle('hidden', !inGame);
      $('gameHud').classList.toggle('flex', inGame);
      if ($('bottomNav')) {
        $('bottomNav').classList.toggle('hidden', hideBottom);
        $('bottomNav').classList.toggle('flex', !hideBottom);
      }
      document.body.classList.toggle('meteor-compact', viewId === 'gameMeteor');
      runtime.activeViewId = viewId;
      sfx.stopAllSfx();
      sfx.preloadGameSamples(viewId);
      sfx.syncAmbienceForView(viewId);
      updateTutorProgressStrip();
    }

    function switchTab(tabName) {
      closeCorrection(true);
      stopAllTimers();
      runtime.activeGame = null;
      if (tabName !== 'settings' && tabName !== 'decks') runtime.prevTab = tabName;
      runtime.tab = tabName;
      if (tabName !== 'learn') runtime.tutorContext = null;
      if (tabName !== 'decks') runtime.inspectedList = null;

      const activeTabCls = 'flex-1 min-w-0 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition cursor-pointer bg-emerald-500/15 border-2 border-emerald-400/60 text-emerald-300';
      const idleTabCls = 'flex-1 min-w-0 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition cursor-pointer border-2 border-transparent text-slate-400 hover:text-white';

      document.querySelectorAll('.nav-tab').forEach(btn => {
        const active = btn.dataset.tab === tabName;
        btn.className = `nav-tab ${active ? activeTabCls : idleTabCls}`;
      });
      $('decksIconBtn').className = tabName === 'decks' ? activeTabCls : idleTabCls;
      $('settingsBtn').className = tabName === 'settings' ? activeTabCls : idleTabCls;

      if (tabName === 'tutor') { renderTutorTab(); showOnlyView('tabTutor'); }
      else if (tabName === 'learn') { renderLearnTab(); showOnlyView('tabLearn'); }
      else if (tabName === 'play') { renderPlayHub(); showOnlyView('tabPlay'); }
      else if (tabName === 'repeat') { renderRepeatTab(); showOnlyView('tabRepeat'); }
      else if (tabName === 'decks') { renderDecksTab(); showOnlyView('tabDecks'); }
      else if (tabName === 'settings') { renderSettingsTab(); showOnlyView('tabSettings'); }
    }

    function updateRepeatBadges() {
      const totalDue = getDueEntries().length;
      const badge = $('navRepeatBadge');
      badge.textContent = totalDue;
      badge.classList.toggle('hidden', totalDue === 0);
      $('tutorDueCount').textContent = totalDue;
      const rBtn = $('tutorRepeatQuickBtn');
      if (rBtn) {
        rBtn.classList.remove('hidden');
        rBtn.classList.toggle('opacity-55', totalDue === 0);
      }
      if ($('tutorOnsen2xPill')) $('tutorOnsen2xPill').classList.toggle('hidden', totalDue === 0);
    }

    // Dynamische Schriftgröße für alle Anzeigetafeln, damit lange Begriffe die Tafel nie sprengen!
    function setFittedBoardText(el, text, isJp = false) {
      if (!el) return;
      const str = String(text || '');
      el.textContent = str;
      const len = [...str].length;
      const sizeClasses = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl', 'text-5xl',
        'sm:text-sm', 'sm:text-base', 'sm:text-lg', 'sm:text-xl', 'sm:text-2xl', 'sm:text-3xl', 'sm:text-4xl', 'sm:text-5xl'];
      el.classList.remove(...sizeClasses);
      if (isJp) {
        if (len <= 3) el.classList.add('text-3xl', 'sm:text-4xl');
        else if (len <= 6) el.classList.add('text-2xl', 'sm:text-3xl');
        else if (len <= 10) el.classList.add('text-xl', 'sm:text-2xl');
        else el.classList.add('text-base', 'sm:text-lg');
      } else {
        if (len <= 10) el.classList.add('text-2xl', 'sm:text-3xl');
        else if (len <= 18) el.classList.add('text-xl', 'sm:text-2xl');
        else if (len <= 28) el.classList.add('text-base', 'sm:text-lg');
        else el.classList.add('text-sm', 'sm:text-base');
      }
    }

    function updateHud() {
      const inTutor = Boolean(runtime.tutorContext);
      $('hudScore').textContent = runtime.score;
      $('hudStreak').textContent = `${runtime.streak}x`;
      $('hudScore').classList.toggle('hidden', inTutor);
      $('hudStreak').classList.toggle('hidden', inTutor || runtime.streak < 2);

      let pct = 8;
      if (runtime.activeGame === 'memory') {
        $('hudHearts').textContent = `🎴 ${runtime.memMatched}/${runtime.memTotalPairs}`;
        pct = runtime.memTotalPairs > 0 ? Math.max(8, Math.round((runtime.memMatched / runtime.memTotalPairs) * 100)) : 8;
      } else if (runtime.activeGame === 'bingo' && activeBingoRule() === 'timed60') {
        $('hudHearts').textContent = `⏱️ ${runtime.bingoBlitzSec}s`;
        pct = Math.max(4, Math.round((runtime.bingoBlitzSec / 60) * 100));
      } else {
        const alive = Math.max(0, Math.min(3, Math.round(runtime.lives * 2) / 2));
        const full = Math.floor(alive);
        const half = (alive - full) >= 0.5 ? 1 : 0;
        const empty = Math.max(0, 3 - full - half);
        $('hudHearts').textContent = '❤️'.repeat(full) + '💔'.repeat(half) + '🖤'.repeat(empty);
      }

      const progEl = $('hudProgress');
      if (progEl) {
        let progText = '';
        if (runtime.activeGame === 'memory' || (runtime.activeGame === 'bingo' && activeBingoRule() === 'timed60')) {
          progText = '';
        } else if (runtime.activeGame === 'bingo') {
          const marked = runtime.bingoCells.filter(c => c.marked).length;
          const total = runtime.bingoCells.length || 9;
          progText = `${marked}/${total}`;
          pct = Math.max(8, Math.round((marked / total) * 100));
        } else if (runtime.activeGame === 'snap') {
          const useExactQueue = Boolean(runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.exactQueue);
          if (useExactQueue && runtime.sessionGoalTotal > 0) {
            const remaining = runtime.snapQueue.length + (runtime.snapTarget && !runtime.snapLock ? 1 : 0);
            const done = Math.max(0, Math.min(runtime.sessionGoalTotal, runtime.sessionGoalTotal - remaining));
            progText = `${done}/${runtime.sessionGoalTotal}`;
            pct = Math.max(8, Math.round((done / runtime.sessionGoalTotal) * 100));
          } else if (runtime.sessionGoalTotal > 0) {
            const done = Math.min(runtime.solved, runtime.sessionGoalTotal);
            progText = `${done}/${runtime.sessionGoalTotal}`;
            pct = Math.max(8, Math.round((done / runtime.sessionGoalTotal) * 100));
          } else {
            const poolLen = runtime.sessionPool.length;
            progText = poolLen > 0
              ? (runtime.solved <= poolLen ? `${runtime.solved}/${poolLen}` : `${runtime.solved} ✓`)
              : `${runtime.solved} ✓`;
            pct = poolLen > 0 ? Math.min(100, Math.max(8, Math.round((runtime.solved / poolLen) * 100))) : 50;
          }
        } else if (runtime.activeGame === 'meteor') {
          if (runtime.sessionGoalTotal > 0) {
            const done = Math.min(runtime.meteorBlasted, runtime.sessionGoalTotal);
            progText = `${done}/${runtime.sessionGoalTotal}`;
            pct = Math.max(8, Math.round((done / runtime.sessionGoalTotal) * 100));
          } else {
            const poolLen = runtime.sessionPool.length;
            progText = poolLen > 0
              ? (runtime.meteorBlasted <= poolLen ? `${runtime.meteorBlasted}/${poolLen}` : `${runtime.meteorBlasted} ✓`)
              : `${runtime.meteorBlasted} ✓`;
            pct = poolLen > 0 ? Math.min(100, Math.max(8, Math.round((runtime.meteorBlasted / poolLen) * 100))) : 50;
          }
        } else if (runtime.activeGame === 'kanji' || runtime.activeGame === 'bamboo' || runtime.activeGame === 'sumo' || runtime.activeGame === 'koi' || runtime.activeGame === 'shinkansen' || runtime.activeGame === 'forge' || runtime.activeGame === 'izakaya') {
          if (runtime.sessionGoalTotal > 0) {
            const done = Math.min(runtime.solved, runtime.sessionGoalTotal);
            progText = `${done}/${runtime.sessionGoalTotal}`;
            pct = Math.max(8, Math.round((done / runtime.sessionGoalTotal) * 100));
          } else {
            const poolLen = runtime.sessionPool.length;
            progText = poolLen > 0
              ? (runtime.solved <= poolLen ? `${runtime.solved}/${poolLen}` : `${runtime.solved} ✓`)
              : `${runtime.solved} ✓`;
            pct = poolLen > 0 ? Math.min(100, Math.max(8, Math.round((runtime.solved / poolLen) * 100))) : 50;
          }
        }
        progEl.textContent = progText;
        progEl.classList.toggle('hidden', !progText);
      }
      if ($('hudProgressBarFill')) $('hudProgressBarFill').style.width = `${pct}%`;
      updateTutorProgressStrip();
    }

    function stopAllTimers() {
      sfx.stop();
      sfx.stopAmbience();
      runtime.roundMistakeCountById = {};
      if (runtime.snapTimer) { clearInterval(runtime.snapTimer); runtime.snapTimer = null; }
      if (runtime.shinTimer) { clearInterval(runtime.shinTimer); runtime.shinTimer = null; }
      if (runtime.shinDoorTimer) { clearTimeout(runtime.shinDoorTimer); runtime.shinDoorTimer = null; }
      if (runtime.memResetTimer) { clearTimeout(runtime.memResetTimer); runtime.memResetTimer = null; }
      runtime.memPendingResetFn = null;
      if (runtime.bingoBlitzInterval) { clearInterval(runtime.bingoBlitzInterval); runtime.bingoBlitzInterval = null; }
      runtime.meteorOn = false;
      if (runtime.meteorRaf) { cancelAnimationFrame(runtime.meteorRaf); runtime.meteorRaf = null; }
      runtime.kcOn = false;
      if (runtime.kcRaf) { cancelAnimationFrame(runtime.kcRaf); runtime.kcRaf = null; }
      if (runtime.kcNextOrderTimer) { clearTimeout(runtime.kcNextOrderTimer); runtime.kcNextOrderTimer = null; }
      if (runtime.kcCalloutTimer) { clearTimeout(runtime.kcCalloutTimer); runtime.kcCalloutTimer = null; }
      if ($('kcOrderCallout')) $('kcOrderCallout').classList.add('hidden');
      runtime.koiOn = false;
      if (runtime.koiRaf) { cancelAnimationFrame(runtime.koiRaf); runtime.koiRaf = null; }
      clearTimeout(runtime.correctionTimer);
      clearInterval(runtime.correctionTick);
      runtime.correctionOpen = false;
      $('correctionOverlay').classList.add('hidden');
      $('memoryCorrectionBar').classList.add('hidden');
      $('memoryDoneBar').classList.add('hidden');
    }

    /**
     * ============================================================================
     * 10. LERN-KORREKTUR SYSTEM
     * ============================================================================
     */
    function buildKanaComparisonHtml(userRaw, targetEntry, kanaOnlyMode = false) {
      const cleaned = String(userRaw || '').trim();
      const targetNormTokens = tokenizeKanaWord(normalizeKana(targetEntry.kana));
      const targetOrigTokens = tokenizeKanaWord(String(targetEntry.kana || '').trim());

      // Wenn Nutzer nichts getippt hat
      if (!cleaned) {
        const userHtml = `<span class="text-rose-200/80 italic font-sans">${escapeHtml(t('Keine Eingabe', 'No input'))}</span>`;
        const targetPills = targetOrigTokens.map(tok =>
          `<span class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/60 text-amber-200 font-black">${escapeHtml(tok)}</span>`
        ).join('');
        const kanjiSuffix = (!kanaOnlyMode && targetEntry.kanji && targetEntry.kanji !== targetEntry.kana)
          ? `<span class="ml-1.5 text-white font-black">${escapeHtml(targetEntry.kanji)}</span>` : '';
        return {
          userHtml,
          correctHtml: `<div class="flex flex-wrap items-center gap-1">${targetPills}${kanjiSuffix}</div>`
        };
      }

      // Tokenisiere Nutzereingabe (evtl. Romaji-Rest sauber erhalten)
      const normUser = normalizeKanaWithTrailingN(cleaned);
      const userNormTokens = tokenizeKanaWord(normUser);
      const userOrigTokens = tokenizeKanaWord(cleaned);

      // LCS-Alignment zwischen userNormTokens und targetNormTokens
      const m = userNormTokens.length;
      const n = targetNormTokens.length;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          if (userNormTokens[i] === targetNormTokens[j]) dp[i][j] = 1 + dp[i + 1][j + 1];
          else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
      const userMatch = new Array(m).fill(false);
      const targetMatch = new Array(n).fill(false);
      let i = 0, j = 0;
      while (i < m && j < n) {
        if (userNormTokens[i] === targetNormTokens[j]) {
          userMatch[i] = true;
          targetMatch[j] = true;
          i++; j++;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
          i++;
        } else {
          j++;
        }
      }

      const missingCount = targetMatch.filter(ok => !ok).length;
      const userPills = userNormTokens.map((tok, idx) => {
        const disp = userOrigTokens[idx] || tok;
        return userMatch[idx]
          ? `<span class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-black">${escapeHtml(disp)}</span>`
          : `<span class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-lg bg-rose-500/30 border border-rose-400 text-rose-100 font-black">${escapeHtml(disp)}</span>`;
      }).join('');
      const missingNote = missingCount > 0 && m < n
        ? `<span class="text-[11px] text-rose-300/80 font-sans ml-1">(${t(`${n - m} fehlend`, `${n - m} missing`)})</span>` : '';

      const targetPills = targetOrigTokens.map((tok, idx) => (
        targetMatch[idx]
          ? `<span class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 font-black">${escapeHtml(tok)}</span>`
          : `<span class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-lg bg-amber-400/25 border border-amber-400 text-amber-200 font-black">${escapeHtml(tok)}</span>`
      )).join('');
      const kanjiSuffix = (!kanaOnlyMode && targetEntry.kanji && targetEntry.kanji !== targetEntry.kana)
        ? `<span class="ml-1.5 text-white font-black">${escapeHtml(targetEntry.kanji)}</span>` : '';

      return {
        userHtml: `<div class="flex flex-wrap items-center gap-1">${userPills}${missingNote}</div>`,
        correctHtml: `<div class="flex flex-wrap items-center gap-1">${targetPills}${kanjiSuffix}</div>`
      };
    }

    function buildKanjiContrastHtml(targetEntry, wrongEntry, confCount = 1) {
      if (!targetEntry || !wrongEntry) return '';
      const langEn = store.settings && store.settings.lang === 'en';
      const renderSide = (entry, isTarget) => {
        const chars = extractKanjiChars(entry.kanji || '');
        const partsHtml = chars.length > 0
          ? chars.map(ch => {
              const info = getKanjiMetaInfo(ch, entry);
              const rawParts = String(info[1] || '').split('+').map(s => s.trim()).filter(Boolean);
              const chips = rawParts.map(p => `<span class="inline-block px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-700 text-[10px] font-bold ${isTarget ? 'text-emerald-200' : 'text-rose-200'} jp">${escapeHtml(p)}</span>`).join('<span class="text-[10px] opacity-60">+</span>');
              return `<div class="mt-1 space-y-0.5"><div class="text-[10px] font-extrabold ${isTarget ? 'text-emerald-300' : 'text-rose-300'}"><span class="jp text-xs font-black">${escapeHtml(ch)}</span> · ${escapeHtml(info[0])}</div><div class="flex flex-wrap items-center gap-0.5">${chips}</div></div>`;
            }).join('')
          : `<div class="text-[10px] text-slate-400 mt-1">${escapeHtml(entry.kana)} (${escapeHtml(entry.romaji || '')})</div>`;
        const hintLine = isTarget && (entry.kanjiHint || entry.notes)
          ? `<div class="mt-1.5 pt-1 border-t border-emerald-500/25 text-[10px] font-bold text-amber-200 leading-snug">📌 ${escapeHtml(entry.kanjiHint || entry.notes)}</div>`
          : '';
        return `
          <div class="rounded-xl p-2 border ${isTarget ? 'bg-emerald-500/10 border-emerald-400/40' : 'bg-rose-500/10 border-rose-400/35'}">
            <div class="flex items-center justify-between gap-1">
              <span class="jp text-lg font-black ${isTarget ? 'text-white' : 'text-rose-100'} leading-none">${escapeHtml(entry.kanji || entry.kana)}</span>
              <span class="text-[10px] font-bold ${isTarget ? 'text-emerald-300' : 'text-rose-300'} jp">${escapeHtml(entry.kana)}</span>
            </div>
            <div class="text-[10px] font-bold text-slate-300 truncate mt-0.5">${escapeHtml(langEn ? (entry.en || entry.de) : entry.de)}</div>
            ${partsHtml}
            ${hintLine}
          </div>
        `;
      };
      const badge = confCount >= 2
        ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-[10px] font-black text-amber-300">🔥 ${t(`Stolper-Paar ×${confCount}`, `Tricky Pair ×${confCount}`)}</span>`
        : `<span class="text-[10px] font-black uppercase tracking-wider text-indigo-300">🔍 ${t('Kanji-Unterschied', 'Kanji Contrast')}</span>`;
      return `
        <div class="flex items-center justify-between gap-1 mb-1.5">
          ${badge}
          <div class="flex items-center gap-1">
            <button id="corrQuickNoteBtn" type="button" class="px-2 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-[10px] font-black text-amber-200 cursor-pointer">✏️ ${t('Notiz', 'Note')}</button>
            <button id="corrAiContrastBtn" type="button" class="px-2 py-0.5 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-[10px] font-black text-indigo-200 cursor-pointer">✨ ${t('KI-Hilfe', 'AI Tip')}</button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">${renderSide(wrongEntry, false)}${renderSide(targetEntry, true)}</div>
        <div id="corrQuickNoteWrap" class="hidden mt-2 flex items-center gap-1.5">
          <input id="corrQuickNoteInput" type="text" placeholder="${escapeHtml(t('Eigene Merkhilfe zum Auseinanderhalten…', 'Your own tip to tell them apart…'))}" value="${escapeHtml(targetEntry.kanjiHint || targetEntry.notes || '')}" class="flex-1 min-w-0 bg-slate-950 border border-amber-400/50 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none" />
          <button id="corrQuickNoteSaveBtn" type="button" class="px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black shrink-0 cursor-pointer">✓</button>
        </div>
      `;
    }

    function showCorrectionModal({ title, userChoice, userChoiceHtml, correctMain, correctMainHtml, correctSub, reason, speak, targetEntry = null, wrongEntry = null, onContinue }) {
      clearTimeout(runtime.correctionTimer);
      clearInterval(runtime.correctionTick);
      runtime.correctionOpen = true;
      runtime.correctionCallback = onContinue;

      $('corrTitle').textContent = title || '❌ Nicht ganz richtig';
      if (userChoiceHtml) $('corrUserChoice').innerHTML = userChoiceHtml;
      else $('corrUserChoice').textContent = userChoice || '—';
      if (correctMainHtml) $('corrCorrectMain').innerHTML = correctMainHtml;
      else $('corrCorrectMain').textContent = correctMain || '—';
      $('corrCorrectSub').textContent = correctSub || '';
      const combinedReason = [
        reason || '',
        (targetEntry && targetEntry.notes && !String(reason || '').includes(targetEntry.notes)) ? `📝 ${targetEntry.notes}` : ''
      ].filter(Boolean).join(' • ');
      $('corrReason').textContent = combinedReason;
      $('corrReasonBox').classList.toggle('hidden', !combinedReason);

      // Kanji-Verwechslungs-Coach: Bausteine nebeneinander vergleichen + direkt Notiz / KI-Hilfe!
      const contrastBox = $('corrContrastBox');
      if (contrastBox) {
        if (targetEntry && wrongEntry && targetEntry.id !== wrongEntry.id && (hasDistinctKanji(targetEntry) || hasDistinctKanji(wrongEntry))) {
          const cnt = recordConfusionPair(targetEntry, wrongEntry);
          contrastBox.innerHTML = buildKanjiContrastHtml(targetEntry, wrongEntry, cnt);
          contrastBox.classList.remove('hidden');

          const noteBtn = $('corrQuickNoteBtn');
          const noteWrap = $('corrQuickNoteWrap');
          const noteInp = $('corrQuickNoteInput');
          const noteSave = $('corrQuickNoteSaveBtn');
          if (noteBtn && noteWrap) {
            noteBtn.onclick = () => {
              clearTimeout(runtime.correctionTimer);
              clearInterval(runtime.correctionTick);
              noteWrap.classList.toggle('hidden');
              if (!noteWrap.classList.contains('hidden') && noteInp) noteInp.focus();
            };
          }
          if (noteSave && noteInp) {
            noteSave.onclick = () => {
              const val = noteInp.value.trim();
              targetEntry.kanjiHint = val;
              targetEntry.notes = val;
              persist();
              if ($('corrReason')) $('corrReason').textContent = val || combinedReason;
              $('corrReasonBox').classList.remove('hidden');
              noteWrap.classList.add('hidden');
              triggerFeedback(true, t('📌 Merkhilfe gespeichert ✓', '📌 Note saved ✓'));
            };
          }
          const aiBtn = $('corrAiContrastBtn');
          if (aiBtn) {
            aiBtn.onclick = async () => {
              if (!store.settings.geminiApiKey) {
                triggerFeedback(false, t('Bitte erst Gemini API-Key in Menü → KI-Import hinterlegen', 'Set Gemini API key in Settings → AI Import first'));
                return;
              }
              clearTimeout(runtime.correctionTimer);
              clearInterval(runtime.correctionTick);
              aiBtn.disabled = true;
              aiBtn.textContent = '⏳…';
              try {
                if (typeof generateContrastHintWithAi === 'function') {
                  const tip = await generateContrastHintWithAi(targetEntry, wrongEntry);
                  if (tip) {
                    targetEntry.kanjiHint = tip;
                    persist();
                    if (noteInp) noteInp.value = tip;
                    $('corrReason').textContent = `✨ ${tip}`;
                    $('corrReasonBox').classList.remove('hidden');
                    triggerFeedback(true, t('✨ Kanji-Unterschied gespeichert ✓', '✨ Contrast tip saved ✓'));
                  }
                }
              } catch (e) {
                triggerFeedback(false, t('KI gerade nicht erreichbar', 'AI unavailable right now'));
              } finally {
                aiBtn.disabled = false;
                aiBtn.textContent = `✨ ${t('KI-Hilfe', 'AI Tip')}`;
              }
            };
          }
        } else {
          contrastBox.classList.add('hidden');
          contrastBox.innerHTML = '';
        }
      }

      const speakBtn = $('corrSpeakBtn');
      speakBtn.classList.toggle('hidden', !speak);
      speakBtn.onclick = () => { sfx.unlock(); if (speak) sfx.speak(speak, true, 'ja-JP'); };
      if (speak && !isTutorQuietAudio()) sfx.speak(speak, false, 'ja-JP');

      const isTimed = store.settings.correctionMode === 'timed';
      const totalMs = (store.settings.correctionSeconds || 4) * 1000;
      $('corrTimerWrap').classList.toggle('hidden', !isTimed);

      if (isTimed) {
        const start = Date.now();
        $('corrTimerBar').style.width = '100%';
        $('corrContinueBtn').textContent = `Weiter (${Math.ceil(totalMs / 1000)}s) →`;
        runtime.correctionTick = setInterval(() => {
          const left = Math.max(0, totalMs - (Date.now() - start));
          $('corrTimerBar').style.width = `${(left / totalMs) * 100}%`;
          $('corrContinueBtn').textContent = `Weiter (${Math.ceil(left / 1000)}s) →`;
        }, 100);
        runtime.correctionTimer = setTimeout(() => closeCorrection(false), totalMs);
      } else {
        $('corrContinueBtn').textContent = t('Verstanden – Weiter →', 'Got it – Continue →');
      }

      $('correctionOverlay').classList.remove('hidden');
    }

    function showMemoryCorrection(cardA, cardB, onContinue) {
      clearTimeout(runtime.correctionTimer);
      clearInterval(runtime.correctionTick);
      runtime.correctionOpen = true;
      runtime.correctionCallback = onContinue;

      const wrap = $('memCorrCardsWrap');
      wrap.innerHTML = [cardA, cardB].map(c => {
        const e = c.entry;
        const romaji = e.romaji || kanaToApproxRomaji(e.kana);
        const meaning = getMeaningForPrompt(e, store.settings.promptDisplay === 'visual' ? 'visual_text' : store.settings.promptDisplay);
        return `
          <div class="bg-slate-950 border border-slate-800 rounded-xl p-2 space-y-0.5 text-left">
            <div class="flex items-center justify-between gap-1">
              <span class="jp font-black text-xs text-cyan-300 truncate">${escapeHtml(e.kana)}</span>
              <button type="button" data-speak="${escapeHtml(e.kana)}" class="mem-corr-speak text-[11px] px-1.5 py-0.5 rounded bg-slate-800 cursor-pointer">🔊</button>
            </div>
            <div class="text-[11px] font-extrabold text-white truncate">${escapeHtml(e.scene || '')} ${escapeHtml(meaning)}</div>
            <div class="text-[10px] text-slate-400 truncate">${escapeHtml(e.kanji && e.kanji !== e.kana ? e.kanji + ' • ' : '')}${escapeHtml(romaji)}</div>
            <div class="text-[10px] text-amber-200/90 leading-snug line-clamp-2">🐴 ${escapeHtml(e.bridge || meaning)}</div>
          </div>
        `;
      }).join('');

      wrap.querySelectorAll('.mem-corr-speak').forEach(btn => {
        btn.addEventListener('click', () => { sfx.unlock(); sfx.speak(btn.dataset.speak, true, 'ja-JP'); });
      });

      const isTimed = store.settings.correctionMode === 'timed';
      const totalMs = (store.settings.correctionSeconds || 4) * 1000;
      if (isTimed) {
        const start = Date.now();
        $('memCorrTimerTag').textContent = `${Math.ceil(totalMs / 1000)}s`;
        $('memCorrContinueBtn').textContent = `Weiter (${Math.ceil(totalMs / 1000)}s) →`;
        runtime.correctionTick = setInterval(() => {
          const left = Math.max(0, totalMs - (Date.now() - start));
          const sec = Math.ceil(left / 1000);
          $('memCorrTimerTag').textContent = `${sec}s`;
          $('memCorrContinueBtn').textContent = `Weiter (${sec}s) →`;
        }, 120);
        runtime.correctionTimer = setTimeout(() => closeCorrection(false), totalMs);
      } else {
        $('memCorrTimerTag').textContent = t('Manuell', 'Manual');
        $('memCorrContinueBtn').textContent = t('Verstanden – Weiter →', 'Got it – Continue →');
      }

      $('memoryCorrectionBar').classList.remove('hidden');
    }

    function closeCorrection(silent = false) {
      sfx.stop();
      clearTimeout(runtime.correctionTimer);
      clearInterval(runtime.correctionTick);
      runtime.correctionOpen = false;
      $('correctionOverlay').classList.add('hidden');
      $('memoryCorrectionBar').classList.add('hidden');
      const cb = runtime.correctionCallback;
      runtime.correctionCallback = null;
      if (!silent && typeof cb === 'function') cb();
    }

    /**
     * ============================================================================
     * 11. AKTIVE LISTEN-SYNC & EINHEITLICHER SESSION-POOL
     * ============================================================================
     */
    function syncSelectedListsWithActive(newlyActivated = null) {
      const active = getActiveListNames();
      const activeSet = new Set(active);

      if (newlyActivated && activeSet.has(newlyActivated)) {
        if (!runtime.tutorSelectedLists.includes(newlyActivated)) runtime.tutorSelectedLists.push(newlyActivated);
        if (!runtime.gameSelectedLists.includes(newlyActivated)) runtime.gameSelectedLists.push(newlyActivated);
      }

      runtime.tutorSelectedLists = active.filter(l => runtime.tutorSelectedLists.includes(l));
      runtime.gameSelectedLists = active.filter(l => runtime.gameSelectedLists.includes(l));

      if (runtime.tutorSelectedLists.length === 0 && active.length > 0 && !runtime.tutorSelectionCleared) runtime.tutorSelectedLists = [...active];
      if (runtime.gameSelectedLists.length === 0 && active.length > 0) runtime.gameSelectedLists = [...active];
    }

    function tutorKeyForLists(listNames) {
      const arr = Array.isArray(listNames) ? listNames : [listNames];
      return [...new Set(arr)].sort().join('||');
    }

    function formatListsLabel(listNames) {
      const arr = Array.isArray(listNames) ? listNames : [listNames];
      if (arr.length === 0) return 'Keine Liste';
      if (arr.length === 1) return arr[0];
      if (arr.length === 2) return `${arr[0]} + ${arr[1]}`;
      return `${arr[0]} + ${arr.length - 1} weitere`;
    }

    function buildSessionPool(forcedLists = null) {
      // IM TUTOR: Strikt NUR die fokussierten Einträge der gewählten Tutor-Liste(n) – niemals fremde Einträge!
      if (runtime.tutorContext && Array.isArray(runtime.tutorContext.poolEntries) && runtime.tutorContext.poolEntries.length > 0) {
        return [...runtime.tutorContext.poolEntries].sort(() => Math.random() - 0.5);
      }
      if (forcedLists) {
        const strict = getEntriesForLists(forcedLists);
        return [...strict].sort(() => Math.random() - 0.5);
      }

      syncSelectedListsWithActive();
      const selectedLists = runtime.gameSelectedLists;
      const selectedEntries = getEntriesForLists(selectedLists);
      const dueAll = getDueEntries();

      if (runtime.cfg.source === 'due_only') {
        // Repeat-Stapel (SRS) ist von der Listenauswahl komplett ausgenommen: IMMER alle fälligen Einträge aus allen Listen!
        return [...dueAll];
      }

      if (selectedEntries.length === 0) return [];

      if (runtime.cfg.source === 'srs_mix') {
        const selectedSet = new Set(selectedLists);
        const activeDue = dueAll.filter(e => selectedSet.has(e.list));
        const unseen = selectedEntries.filter(e => !getEntrySrs(e)).sort(() => Math.random() - 0.5);
        const rest = selectedEntries.filter(e => getEntrySrs(e) && !isItemDue(getEntrySrs(e))).sort(() => Math.random() - 0.5);
        return [...activeDue, ...unseen, ...rest];
      }
      return [...selectedEntries].sort(() => Math.random() - 0.5);
    }

    function getDistractorPool() {
      // IM TUTOR: Strikt NUR bereits eingeführte Wörter aus den gewählten Listen – niemals unbekannte Wörter!
      if (runtime.tutorContext && Array.isArray(runtime.tutorContext.introducedEntries) && runtime.tutorContext.introducedEntries.length > 0) {
        return runtime.tutorContext.introducedEntries;
      }
      if (!runtime.tutorContext && runtime.cfg.source === 'due_only' && runtime.sessionPool.length < 4) {
        return getAllEntries();
      }
      return runtime.sessionPool;
    }

    function shuffleCopy(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function refillPoolBag() {
      const pool = runtime.sessionPool || [];
      if (pool.length === 0) { runtime.poolBag = []; return; }

      let bag;
      if (!runtime.tutorContext && runtime.cfg.source === 'srs_mix' && pool.length > 12) {
        const split = Math.min(12, Math.ceil(pool.length * 0.5));
        bag = [...shuffleCopy(pool.slice(0, split)), ...shuffleCopy(pool.slice(split))];
      } else {
        bag = shuffleCopy(pool);
      }

      if (bag.length > 1 && runtime.lastPickedId && bag[0].id === runtime.lastPickedId) {
        const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
        [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
      }
      runtime.poolBag = bag;
    }

    function nextEntryFromPool(excludeIds = new Set()) {
      const pool = runtime.sessionPool;
      if (!pool || pool.length === 0) return getAllEntries()[0];

      const poolIds = new Set(pool.map(e => e.id));
      runtime.poolBag = (runtime.poolBag || []).filter(e => poolIds.has(e.id));

      if (runtime.poolBag.length === 0) refillPoolBag();

      let pickIdx = runtime.poolBag.findIndex(e => !excludeIds.has(e.id));
      if (pickIdx === -1) {
        refillPoolBag();
        pickIdx = runtime.poolBag.findIndex(e => !excludeIds.has(e.id));
        if (pickIdx === -1) pickIdx = 0;
      }

      if (runtime.activeGame === 'meteor' && activeDifficulty() === 'hard' && runtime.meteors.length > 0 && runtime.poolBag.length > 1) {
        const ref = runtime.meteors[0].entry;
        let bestIdx = pickIdx;
        let bestScore = -1;
        const limit = Math.min(runtime.poolBag.length, pickIdx + 4);
        for (let i = pickIdx; i < limit; i++) {
          const cand = runtime.poolBag[i];
          if (excludeIds.has(cand.id)) continue;
          const sc = entrySimilarityScore(ref, cand);
          if (sc > bestScore) { bestScore = sc; bestIdx = i; }
        }
        pickIdx = bestIdx;
      }

      const [pick] = runtime.poolBag.splice(pickIdx, 1);
      runtime.lastPickedId = pick.id;
      return pick;
    }

    function handleEntrySuccess(entry, pts = 20, fastThresholdMs = 2800, toastText = '', usedHints = false, skipGameHitSfx = false) {
      const elapsed = Math.max(350, Date.now() - runtime.promptShownAt);
      runtime.responseTimes.push(elapsed);
      runtime.streak++;
      runtime.maxStreak = Math.max(runtime.maxStreak, runtime.streak);
      runtime.solved++;
      runtime.score += pts + Math.min(runtime.streak * 3, 30);

      recordSrsReview(entry.id, true, elapsed, fastThresholdMs);
      if (runtime.tutorContext) {
        recordTutorStageOutcome(entry, true, elapsed, usedHints);
      }
      if (!runtime.tutorContext && runtime.cfg.source === 'due_only') {
        if (!store.srsStats) store.srsStats = { bestRating: 0, clearedTotal: 0, clearedRounds: 0, xp: 0 };
        store.srsStats.clearedTotal = (store.srsStats.clearedTotal || 0) + 1;
        runtime.sessionPool = runtime.sessionPool.filter(e => e.id !== entry.id);
        runtime.poolBag = (runtime.poolBag || []).filter(e => e.id !== entry.id);
      }
      if (runtime.activeGame === 'kanji') store.bestKanji = Math.max(store.bestKanji, runtime.score);
      if (runtime.activeGame === 'memory') store.bestMemory = Math.max(store.bestMemory, runtime.score);
      if (runtime.activeGame === 'bingo') {
        if (activeBingoRule() === 'timed60') store.bestBingoBlitz = Math.max(store.bestBingoBlitz, runtime.solved);
        store.bestBingo = Math.max(store.bestBingo, runtime.score);
      }
      if (runtime.activeGame === 'snap') store.bestSnap = Math.max(store.bestSnap, runtime.score);
      if (runtime.activeGame === 'meteor') store.bestMeteor = Math.max(store.bestMeteor, runtime.score);
      if (runtime.activeGame === 'bamboo') store.bestBamboo = Math.max(store.bestBamboo || 0, runtime.score);
      if (runtime.activeGame === 'sumo') store.bestSumo = Math.max(store.bestSumo || 0, runtime.score);
      if (runtime.activeGame === 'koi') store.bestKoi = Math.max(store.bestKoi || 0, runtime.score);
      if (runtime.activeGame === 'shinkansen') store.bestShinkansen = Math.max(store.bestShinkansen || 0, runtime.score);
      if (runtime.activeGame === 'forge') store.bestForge = Math.max(store.bestForge || 0, runtime.score);
      if (runtime.activeGame === 'izakaya') store.bestIzakaya = Math.max(store.bestIzakaya || 0, runtime.score);

      persist();
      if (!skipGameHitSfx) sfx.gameHit(runtime.activeGame, runtime.streak);
      const streakToast = runtime.streak >= 3 && runtime.streak % 3 === 0 ? `🔥 ${runtime.streak}x Serie!` : '';
      const finalToast = streakToast || toastText || (runtime.tutorContext && runtime.tutorContext.stage === 1 ? `${entry.de} ✓` : `${entry.kana} ✓`);
      triggerFeedback(true, finalToast);
      updateHud();
    }

    function showHintToast(text) {
      const toast = $('feedbackToast');
      if (!toast || !text) return;
      toast.textContent = text;
      toast.className = 'px-3.5 py-1 rounded-full text-xs font-black shadow-xl border bg-amber-400 text-slate-950 border-amber-200 show';
      clearTimeout(feedbackToastTimer);
      feedbackToastTimer = setTimeout(() => toast.classList.remove('show'), 950);
    }

    function computeNextKanaHint(currentVal, entry, minLockedCount = 0) {
      const tokens = tokenizeKanaWord(normalizeKana(entry.kana));
      const clean = normalizeKana(currentVal || '');
      let matchedCount = 0;
      let built = '';
      for (let i = 0; i < tokens.length; i++) {
        if (clean.startsWith(built + tokens[i])) {
          built += tokens[i];
          matchedCount = i + 1;
        } else {
          break;
        }
      }
      const baseCount = Math.max(matchedCount, Math.min(minLockedCount || 0, tokens.length));
      const nextIdx = Math.min(baseCount, Math.max(0, tokens.length - 1));
      const revealed = tokens.slice(0, nextIdx + 1).join('');
      const addedToken = tokens[nextIdx] || '';
      const isComplete = nextIdx + 1 >= tokens.length;
      return { revealed, addedToken, isComplete, totalTokens: tokens.length, newLockedCount: nextIdx + 1 };
    }

    function getSnapLockedPrefix() {
      return (runtime.snapTokens || []).slice(0, runtime.snapLockedCount || 0).join('');
    }

    function updateSnapKanaSlots(rawInput = '', forceAllGreen = false) {
      const wrap = $('snapKanaSlots');
      if (!wrap) return;
      if (!runtime.snapTarget || activeSnapMode() === 'reverse') {
        wrap.classList.add('hidden');
        return;
      }

      const tokens = runtime.snapTokens || [];
      const origTokens = runtime.snapOrigTokens || tokens;
      if (tokens.length === 0) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');

      const normInput = normalizeKana(rawInput || '');
      let matched = 0;
      let built = '';
      for (let i = 0; i < tokens.length; i++) {
        if (normInput.startsWith(built + tokens[i])) {
          built += tokens[i];
          matched = i + 1;
        } else {
          break;
        }
      }

      const prevLocked = runtime.snapLockedCount || 0;
      let newlyLockedIdx = -1;
      if (forceAllGreen) {
        runtime.snapLockedCount = tokens.length;
      } else if (store.settings.inputMode === 'jp') {
        if (matched > prevLocked && matched < tokens.length) {
          newlyLockedIdx = matched - 1;
          sfx.beep(700, 920, 0.04, 'sine', 0.05);
        }
        runtime.snapLockedCount = matched;
      } else {
        if (matched > prevLocked) {
          runtime.snapLockedCount = matched;
          if (matched < tokens.length) {
            newlyLockedIdx = matched - 1;
            sfx.beep(700, 920, 0.04, 'sine', 0.05);
          }
        }
      }

      const lockedCount = runtime.snapLockedCount || 0;
      const lockedPrefix = tokens.slice(0, lockedCount).join('');
      let tailStr = '';
      if (!forceAllGreen) {
        if (normInput.startsWith(lockedPrefix)) tailStr = normInput.slice(lockedPrefix.length);
        else tailStr = normInput;
      }

      // Trenne im nicht-eingeloggten Rest: fertige falsche Kana vs. laufenden Romaji-Puffer
      const romajiMatch = tailStr.match(/^([^a-z'-]*)([a-z'-]*)$/i);
      const wrongKanaPart = romajiMatch ? romajiMatch[1] : tailStr;
      const pendingRomaji = romajiMatch ? romajiMatch[2] : '';
      const wrongTokens = wrongKanaPart ? tokenizeKanaWord(wrongKanaPart) : [];

      const compact = tokens.length >= 7;
      const slotCls = compact
        ? 'min-w-[26px] h-8 px-1.5 text-sm'
        : 'min-w-[34px] h-9 px-2 text-lg';

      const parts = [];
      for (let i = 0; i < tokens.length; i++) {
        if (i < lockedCount) {
          const pop = i === newlyLockedIdx ? ' anim-pop' : '';
          parts.push(`<span class="inline-flex items-center justify-center rounded-xl border-2 bg-emerald-500/20 border-emerald-400 text-emerald-200 jp font-black shadow-sm ${slotCls}${pop}">${escapeHtml(origTokens[i] || tokens[i])}</span>`);
        } else {
          const tailIdx = i - lockedCount;
          if (tailIdx < wrongTokens.length) {
            parts.push(`<span class="inline-flex items-center justify-center rounded-xl border-2 bg-rose-500/20 border-rose-400 text-rose-200 jp font-black ${slotCls}">${escapeHtml(wrongTokens[tailIdx])}</span>`);
          } else if (tailIdx === wrongTokens.length && pendingRomaji) {
            parts.push(`<span class="inline-flex items-center justify-center rounded-xl border-2 bg-cyan-500/15 border-cyan-400 text-amber-300 font-mono font-black ${compact ? 'min-w-[26px] h-8 px-1.5 text-xs' : 'min-w-[34px] h-9 px-2 text-sm'}">${escapeHtml(pendingRomaji)}</span>`);
          } else if (tailIdx === wrongTokens.length) {
            parts.push(`<span class="inline-flex items-center justify-center rounded-xl border-2 border-dashed bg-slate-950/90 border-cyan-400/70 text-cyan-400/60 font-black ${slotCls}">·</span>`);
          } else {
            parts.push(`<span class="inline-flex items-center justify-center rounded-xl border bg-slate-950/60 border-slate-700/80 text-slate-600 font-black ${slotCls}">·</span>`);
          }
        }
      }
      // Falls mehr falsche Kana getippt wurden als Slots übrig sind
      const extraStart = Math.max(0, tokens.length - lockedCount);
      for (let k = extraStart; k < wrongTokens.length; k++) {
        parts.push(`<span class="inline-flex items-center justify-center rounded-xl border-2 bg-rose-500/20 border-rose-400 text-rose-200 jp font-black ${slotCls}">${escapeHtml(wrongTokens[k])}</span>`);
      }

      wrap.innerHTML = parts.join('');
    }

    function handleEntryFailure(entry, mistakeDetail = null, toastText = '', lifeCost = 1) {
      runtime.streak = 0;
      const losesLife = runtime.activeGame !== 'memory' && !(runtime.activeGame === 'bingo' && activeBingoRule() === 'timed60');
      if (losesLife && lifeCost > 0) runtime.lives = Math.max(0, Math.round((runtime.lives - lifeCost) * 2) / 2);
      if (entry) {
        if (entry.id) {
          if (!runtime.roundMistakeCountById) runtime.roundMistakeCountById = {};
          runtime.roundMistakeCountById[entry.id] = (runtime.roundMistakeCountById[entry.id] || 0) + 1;
        }
        recordSrsReview(entry.id, false, 10000);
        if (runtime.tutorContext) recordTutorStageOutcome(entry, false, 10000);
        if (runtime.activeGame !== 'memory') {
          runtime.sessionMistakes.push(mistakeDetail || {
            icon: entry.scene || '📝',
            userChoice: 'Falsch / Zeit abgelaufen',
            correctMain: `${entry.kana}${entry.kanji && entry.kanji !== entry.kana ? ` (${entry.kanji})` : ''}`,
            correctSub: `${entry.de} • ${entry.en} • ${entry.romaji || kanaToApproxRomaji(entry.kana)}`,
            reason: entry.bridge || `${entry.kana} = ${entry.de}`,
            speak: entry.kana
          });
        }
      }
      sfx.miss();
      triggerFeedback(false, toastText);
      updateHud();
    }

    function getTrophyForPct(pct) {
      if (pct >= 100) return { icon: '👑', name: 'Shogun',  cls: 'text-amber-200 bg-amber-400/20 border-amber-400/60' };
      if (pct >= 80)  return { icon: '🏯', name: 'Sensei',  cls: 'text-amber-300 bg-amber-400/15 border-amber-400/45' };
      if (pct >= 50)  return { icon: '⚔️', name: 'Chunin',  cls: 'text-slate-200 bg-slate-400/15 border-slate-400/40' };
      if (pct >= 25)  return { icon: '🥷', name: 'Genin',   cls: 'text-orange-300 bg-orange-400/15 border-orange-400/40' };
      return { icon: '🌱', name: t('Schüler', 'Novice'), cls: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30' };
    }

    function countEarnedTrophies() {
      let count = 0;
      getAllListNames().forEach(l => {
        const items = getEntriesForList(l);
        if (items.length > 0 && computeMasteryPct(items) >= 25) count++;
      });
      return count;
    }

    function countMasteredLists() {
      let count = 0;
      getAllListNames().forEach(l => {
        const items = getEntriesForList(l);
        if (items.length > 0 && computeMasteryPct(items) >= 100) count++;
      });
      return count;
    }

    // Dojo-Garten, Shinobi-Ränge & Goshuin-Stempelbuch liegen separat in dojo.js
    // (eigenständig erweiterbar, ohne Spiele oder Vokabellisten zu beeinflussen).

    function getIsoWeekKey(d = new Date()) {
      const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
      return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
    }

    function grantRestPass(reasonText = '') {
      const cur = typeof store.restPasses === 'number' ? store.restPasses : 0;
      if (cur >= 3) return false;
      store.restPasses = Math.min(3, cur + 1);
      persist();
      if (typeof triggerFeedback === 'function') {
        triggerFeedback(true, `🍵 +1 ${t('Onsen-Ruhetag', 'Onsen Rest Pass')} (${store.restPasses}/3)${reasonText ? ` · ${reasonText}` : ''}`);
      }
      return true;
    }

    function updateDailyStreakNow() {
      const today = new Date().toISOString().slice(0, 10);
      if (store.lastPlayDate === today) return;
      if (!store.restPassMeta || typeof store.restPassMeta !== 'object') {
        store.restPassMeta = { lastRecordWeek: '', streakRewardedAt: 0, onsenCleanDays: 0, lastOnsenCleanDate: '' };
      }
      if (!Array.isArray(store.restPassUsedDates)) store.restPassUsedDates = [];

      if (store.lastPlayDate) {
        const lastTs = Date.parse(`${store.lastPlayDate}T00:00:00Z`);
        const todayTs = Date.parse(`${today}T00:00:00Z`);
        const gapDays = Number.isFinite(lastTs) && Number.isFinite(todayTs) ? Math.round((todayTs - lastTs) / 86400000) : 99;
        if (gapDays === 1) {
          store.dailyStreak = (store.dailyStreak || 0) + 1;
        } else if (gapDays > 1) {
          const missedDays = gapDays - 1;
          const avail = typeof store.restPasses === 'number' ? store.restPasses : 0;
          if (avail >= missedDays && (store.dailyStreak || 0) > 0) {
            // Automatischer Urlaubs-/Pausenschutz durch 🍵 Onsen-Ruhetag(e)!
            store.restPasses = avail - missedDays;
            store.restPassUsedDates.push(today);
            store.dailyStreak = (store.dailyStreak || 0) + 1;
            setTimeout(() => {
              if (typeof triggerFeedback === 'function') {
                triggerFeedback(true, t(`🍵 ${missedDays} Onsen-Ruhetag(e) genutzt – dein 🔥 ${store.dailyStreak}-Tage-Streak bleibt heil!`, `🍵 Used ${missedDays} Rest Pass(es) — your 🔥 ${store.dailyStreak}-day streak survived!`));
              }
            }, 600);
          } else {
            store.dailyStreak = 1;
          }
        }
      } else {
        store.dailyStreak = 1;
      }
      store.lastPlayDate = today;

      // Alle 7 Tage Streak am Stück → +1 🍵 Onsen-Ruhetag!
      const curS = store.dailyStreak || 0;
      if (curS >= 7 && curS % 7 === 0 && (store.restPassMeta.streakRewardedAt || 0) !== curS) {
        store.restPassMeta.streakRewardedAt = curS;
        grantRestPass(t(`🔥 ${curS} Tage Streak!`, `🔥 ${curS}-day streak!`));
      }
    }

    // ==================== SCHRIFTROLLEN-ARCHIV, SIEGELBRUCH & SENSEI-STORY ====================
    const SEAL_STORIES = {
      first: {
        icon: '🏮',
        badgeDe: 'Sensei · Erstes Wachssiegel', badgeEn: 'Sensei · First Wax Seal',
        titleDe: 'Schriftrolle versiegelt! (+100 🪙)', titleEn: 'Scroll Sealed! (+100 🪙)',
        audioDe: 'sounds/intro/seal_first_de.m4a', audioEn: 'sounds/intro/seal_first_en.m4a',
        de: 'ふむ……見事だ！(Fumu… migoto da!) Ausgezeichnet, junger Ninja! Du hast deine erste Schriftrolle vollständig gemeistert. Ich drücke nun das rote Wachssiegel des Dojos darauf und verwahre sie sicher in unserem Archiv. Doch vergiss niemals: Wissen ist wie ein Katana — pflege es im Onsen, sonst setzt es Rost an!',
        en: 'Fumu… migoto da! Splendid work, young ninja! You have mastered your very first scroll completely. I now press the dojo’s crimson wax seal upon it and place it safely in our archive. Yet never forget: knowledge is like a katana — temper it in the Onsen, or it will gather rust!'
      },
      broken: {
        icon: '💔',
        badgeDe: 'Sensei · Siegelbruch (−50 🪙)', badgeEn: 'Sensei · Broken Seal (−50 🪙)',
        titleDe: 'Das rote Wachssiegel ist gesprungen!', titleEn: 'The Crimson Wax Seal Cracked!',
        audioDe: 'sounds/intro/seal_broken_de.m4a', audioEn: 'sounds/intro/seal_broken_en.m4a',
        de: 'おっと……Oh weh, junger Ninja! Im Dampf des Onsen hat der Nebel des Vergessens an einer deiner versiegelten Schriftrollen genagt — das rote Wachssiegel ist gesprungen! Ich habe sie dir zurück auf den Übungstisch gelegt. Ein neues Siegel kostet 50 Koban. Schärfe die wackeligen Wörter kurz nach, dann kehrt sie voller Ehre ins Archiv zurück!',
        en: 'Otto… Alas, young ninja! In the steam of the Onsen, the mist of forgetting has worn away one of your sealed scrolls — its crimson wax seal has cracked! I have placed it back upon your training table. Forging a new seal costs 50 Koban. Sharpen those shaky words once more, and it shall return to the archive with honor!'
      },
      restored: {
        icon: '⚔️',
        badgeDe: 'Sensei · Siegel erneuert', badgeEn: 'Sensei · Seal Restored',
        titleDe: 'Die Klinge glänzt wieder!', titleEn: 'Your Blade Gleams Once More!',
        audioDe: 'sounds/intro/seal_restored_de.m4a', audioEn: 'sounds/intro/seal_restored_en.m4a',
        de: '素晴らしい！(Subarashii!) Die Klinge glänzt wieder! Dein Wissen sitzt fester als zuvor — das rote Siegel hält nun doppelt so stark. Zurück ins Archiv mit dieser Schriftrolle!',
        en: 'Subarashii! Your blade gleams once more! Your memory stands sharper than before — this crimson seal now holds twice as strong. Back into the archive goes your scroll!'
      }
    };

    let sealStoryAudioEl = null;
    function playSealStoryAudio(type) {
      const s = SEAL_STORIES[type];
      if (!s || !store.settings.speechEnabled) return;
      const isEn = store.settings && store.settings.lang === 'en';
      const src = isEn ? s.audioEn : s.audioDe;
      try {
        if (sealStoryAudioEl) { sealStoryAudioEl.pause(); sealStoryAudioEl.currentTime = 0; }
        sealStoryAudioEl = new Audio(`${src}?v=87`);
        sealStoryAudioEl.volume = 1.0;
        const p = sealStoryAudioEl.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
    }

    function showSealStoryModal(type, listName = '') {
      const s = SEAL_STORIES[type];
      const modal = $('sealStoryModal');
      if (!s || !modal) return;
      const isEn = store.settings && store.settings.lang === 'en';
      if ($('sealStoryIcon')) $('sealStoryIcon').textContent = s.icon;
      if ($('sealStoryBadge')) $('sealStoryBadge').textContent = isEn ? s.badgeEn : s.badgeDe;
      if ($('sealStoryTitle')) $('sealStoryTitle').textContent = isEn ? s.titleEn : s.titleDe;
      if ($('sealStoryText')) $('sealStoryText').textContent = isEn ? s.en : s.de;
      const pill = $('sealStoryListPill');
      if (pill) {
        pill.textContent = listName ? `📜 ${listName}` : '';
        pill.classList.toggle('hidden', !listName);
      }
      if ($('sealStoryReplayAudioBtn')) $('sealStoryReplayAudioBtn').onclick = () => playSealStoryAudio(type);
      modal.classList.remove('hidden');
      playSealStoryAudio(type);
    }

    function archiveListNow(listName, { showStoryIfFirst = true, isRestore = false } = {}) {
      if (!listName || !store.lists.includes(listName)) return;
      if (!Array.isArray(store.archivedLists)) store.archivedLists = [];
      if (!Array.isArray(store.sealedListsEver)) store.sealedListsEver = [];
      if (!Array.isArray(store.brokenSealLists)) store.brokenSealLists = [];
      if (!store.sealStorySeen) store.sealStorySeen = { first: false, broken: false, restored: false };

      if (!store.archivedLists.includes(listName)) store.archivedLists.push(listName);
      store.brokenSealLists = store.brokenSealLists.filter(x => x !== listName);
      // Aus aktiven Listen entfernen, damit der Arbeitstisch sauber bleibt (Onsen läuft weiter!)
      store.activeLists = store.activeLists.filter(x => x !== listName);
      syncSelectedListsWithActive();

      if (isRestore) {
        if (!store.sealStorySeen.restored) {
          store.sealStorySeen.restored = true;
          setTimeout(() => showSealStoryModal('restored', listName), 450);
        } else {
          triggerFeedback(true, `🏮 ${listName} ${t('wieder versiegelt ✓', 're-sealed ✓')}`);
        }
      } else {
        // Erstmalige 100%-Prämie (+100 Koban, kein Exploit bei erneutem Versiegeln!)
        if (!store.sealedListsEver.includes(listName)) {
          store.sealedListsEver.push(listName);
          store.totalXp = (store.totalXp || 0) + 100;
        }
        if (showStoryIfFirst && !store.sealStorySeen.first) {
          store.sealStorySeen.first = true;
          setTimeout(() => showSealStoryModal('first', listName), 450);
        } else {
          triggerFeedback(true, `📦 ${listName} ${t('versiegelt & archiviert (+100 🪙)!', 'sealed & archived (+100 🪙)!')}`);
        }
      }
      persist();
      checkAchievements();
    }

    function checkArchivedListSealBreak(entryId) {
      if (!entryId || !Array.isArray(store.archivedLists) || store.archivedLists.length === 0) return;
      const entry = store.entries.find(e => e.id === entryId);
      if (!entry || !entry.list || !store.archivedLists.includes(entry.list)) return;

      const listEntries = getEntriesForList(entry.list);
      const lapsedCount = listEntries.filter(e => {
        const s = store.srs && store.srs[e.id];
        return s && s.streak === 0 && (s.wrongCount || 0) >= 1;
      }).length;
      const threshold = Math.max(2, Math.ceil(listEntries.length * 0.15));
      if (lapsedCount < threshold) return;

      // SIEGELBRUCH! Liste ploppt aus dem Archiv + kostet 50 Koban Reparatur!
      store.archivedLists = store.archivedLists.filter(x => x !== entry.list);
      if (!Array.isArray(store.brokenSealLists)) store.brokenSealLists = [];
      if (!store.brokenSealLists.includes(entry.list)) store.brokenSealLists.push(entry.list);
      if (!store.activeLists.includes(entry.list)) store.activeLists.unshift(entry.list);

      const bal = typeof getKobanBalance === 'function' ? getKobanBalance() : (store.totalXp || 0);
      const penalty = Math.min(50, Math.max(0, bal));
      if (penalty > 0 && typeof ensureDojoMeta === 'function') {
        const meta = ensureDojoMeta();
        meta.spentKoban = (meta.spentKoban || 0) + penalty;
      }

      if (!store.sealStorySeen) store.sealStorySeen = { first: false, broken: false, restored: false };
      if (!store.sealStorySeen.broken) {
        store.sealStorySeen.broken = true;
        setTimeout(() => showSealStoryModal('broken', entry.list), 550);
      } else {
        triggerFeedback(false, t(`💔 Siegel gebrochen: „${entry.list}“ (−${penalty} 🪙) zurück auf dem Übungstisch!`, `💔 Seal cracked: “${entry.list}” (−${penalty} 🪙) back on your training table!`));
      }
      persist();
    }

    // ==================== ECHTE NINJA-ACHIEVEMENTS ====================
    const NINJA_ACHIEVEMENTS = [
      {
        id: 'ach_bento_chef', icon: '🍱', rewardKoban: 60,
        de: 'Bento-Koch', en: 'Bento Chef',
        descDe: '5 eigene Eselsbrücken oder Notizen gespeichert', descEn: 'Saved 5 personal mnemonics or notes',
        check: () => (store.entries || []).filter(e => Boolean((e.notes && e.notes.trim()) || (e.kanjiHint && e.kanjiHint.trim()))).length >= 5
      },
      {
        id: 'ach_archivist', icon: '📦', rewardKoban: 100,
        de: 'Schriftrollen-Hüter', en: 'Scroll Keeper',
        descDe: '3 Schriftrollen versiegelt im Archiv', descEn: '3 scrolls sealed in the archive',
        check: () => (store.archivedLists || []).length >= 3
      },
      {
        id: 'ach_kanji_smith', icon: '⛩️', rewardKoban: 80,
        de: 'Kanji-Schmied', en: 'Kanji Smith',
        descDe: 'Kanji-Schmiede erfolgreich gemeistert', descEn: 'Mastered a Kanji Forge round',
        check: () => (store.bestForge || 0) >= 100
      },
      {
        id: 'ach_izakaya', icon: '🏮', rewardKoban: 80,
        de: 'Izakaya-Stammgast', en: 'Izakaya Regular',
        descDe: 'Izakaya-Mini-Satz erfolgreich gemeistert', descEn: 'Completed an Izakaya Sentence round',
        check: () => (store.bestIzakaya || 0) >= 100
      },
      {
        id: 'ach_onsen_devoted', icon: '♨️', rewardKoban: 100,
        de: 'Onsen-Treue', en: 'Onsen Devotee',
        descDe: '50 Wörter im Onsen gepflegt', descEn: '50 words sharpened in the Onsen',
        check: () => ((store.srsStats && store.srsStats.clearedTotal) || 0) >= 50
      },
      {
        id: 'ach_flame_14', icon: '🔥', rewardKoban: 150,
        de: 'Eiserne Flamme', en: 'Iron Flame',
        descDe: '14 Tage Lern-Streak erreicht', descEn: 'Reached a 14-day learning streak',
        check: () => Math.max(store.dailyStreak || 0, (store.dojoMeta && store.dojoMeta.maxStreak) || 0) >= 14
      },
      {
        id: 'ach_flawless_kanji', icon: '⚡', rewardKoban: 90,
        de: 'Makelloses Kanji', en: 'Flawless Kanji',
        descDe: 'Eine anspruchsvolle Runde ≥ 920 ★ abgeschlossen', descEn: 'Finished a tough round at ≥ 920 ★',
        check: () => Object.values(store.listRecords || {}).some(r => r && (r.bestRating || 0) >= 920) || ((store.srsStats && store.srsStats.bestRating) || 0) >= 920
      },
      {
        id: 'ach_nemesis_slayer', icon: '🎯', rewardKoban: 120,
        de: 'Stolperstein besiegt', en: 'Nemesis Slayer',
        descDe: 'Ein Verwechslungs-Wort im Onsen auf Serie ≥ 4 gebracht', descEn: 'Brought a confused word to SRS streak ≥ 4',
        check: () => Object.keys(store.confusions || {}).some(id => store.srs && store.srs[id] && (store.srs[id].streak || 0) >= 4)
      }
    ];

    function checkAchievements() {
      if (!store.achievements || typeof store.achievements !== 'object') store.achievements = {};
      const today = new Date().toISOString().slice(0, 10);
      const unlockedNow = [];
      NINJA_ACHIEVEMENTS.forEach(a => {
        if (store.achievements[a.id]) return;
        try {
          if (a.check()) {
            store.achievements[a.id] = today;
            store.totalXp = (store.totalXp || 0) + (a.rewardKoban || 50);
            unlockedNow.push(a);
          }
        } catch (e) {}
      });
      if (unlockedNow.length > 0) {
        persist();
        const first = unlockedNow[0];
        triggerFeedback(true, `🏅 ${t('Achievement', 'Achievement')}: ${first.icon} ${store.settings.lang === 'en' ? first.en : first.de} (+${first.rewardKoban} 🪙)`);
      }
      return unlockedNow;
    }

    // Faire, qualitätsorientierte Runden-Wertung (0–1000 ★): 600 ★ Genauigkeit + 250 ★ Modus-Tiefe + 150 ★ Fluss!
    function computeRoundRating(isMemory = false) {
      const solved = runtime.solved || 0;
      if (solved <= 0) return 0;
      const mistakes = isMemory ? Math.max(0, (runtime.memMoves || 0) - (runtime.memMatched || 0)) : (runtime.sessionMistakes ? runtime.sessionMistakes.length : 0);
      const acc = solved / Math.max(1, solved + mistakes);
      const accPts = Math.round(acc * 600);

      // Modus-Tiefe (max. 250 ★): Kanji, freies Schreiben, Schmiede, Izakaya, Shinkansen & Mix geben volle Tiefe; einfache Kana-Auswahl etwas weniger
      const g = runtime.activeGame || runtime.setupGame || '';
      const jp = activeJpDisplay();
      let depthFactor = 0.72;
      if (['forge', 'izakaya', 'meteor', 'shinkansen'].includes(g)) depthFactor = 1.0;
      else if (g === 'sumo' || g === 'kanji' || (g === 'snap' && activeSnapMode() !== 'reverse')) depthFactor = jp === 'kana' ? 0.84 : 0.96;
      else if (isMemory) depthFactor = (runtime.tutorContext && runtime.tutorContext.overrides && runtime.tutorContext.overrides.memoryVariant === 'kana_kanji') ? 0.92 : 0.78;
      else depthFactor = jp === 'kanji' ? 0.90 : 0.76;
      const depthPts = Math.round(250 * depthFactor * (0.4 + 0.6 * acc));

      // Ruhiger Lernfluss / Konstanz (max. 150 ★ — kein hektischer Klickzwang!)
      let flowPts = 0;
      if (isMemory) {
        const eff = Math.min(1, (runtime.memTotalPairs || 1) / Math.max(1, runtime.memMoves || 1));
        flowPts = Math.round(eff * 150);
      } else {
        const avgMs = runtime.responseTimes.length > 0
          ? runtime.responseTimes.reduce((a, b) => a + b, 0) / runtime.responseTimes.length
          : 4000;
        const paceScore = avgMs <= 2600 ? 90 : (avgMs >= 8500 ? 20 : Math.round(20 + ((8500 - avgMs) / 5900) * 70));
        const streakBonus = Math.min(60, (runtime.maxStreak || 0) * 12);
        flowPts = Math.min(150, paceScore + streakBonus);
      }
      return Math.min(1000, accPts + depthPts + flowPts);
    }

    function awardRoundGamification(isMemory = false) {
      const rating = computeRoundRating(isMemory);
      if (runtime.solved <= 0) return { rating: 0, xpEarned: 0, isNewRecord: false, isSrs: false, clearedSrs: false, label: '', earnedRestPass: false };

      updateDailyStreakNow();
      const today = new Date().toISOString().slice(0, 10);
      if (!store.restPassMeta || typeof store.restPassMeta !== 'object') {
        store.restPassMeta = { lastRecordWeek: '', streakRewardedAt: 0, onsenCleanDays: 0, lastOnsenCleanDate: '' };
      }

      const isOnsenAuto = Boolean(runtime.tutorContext && runtime.tutorContext.isOnsenAuto);
      const isTutor = Boolean(runtime.tutorContext) && !isOnsenAuto;
      const isSrs = isOnsenAuto || (!isTutor && runtime.cfg.source === 'due_only');
      // Neu kalkulierte, ausgewogene Koban-Ökonomie:
      // Tutor: ~25–32 Koban/Runde | Onsen: 1,25× (+25 Bonus max. 1×/Tag) | Freies Spiel: ~30%
      const baseXp = runtime.solved * 3 + Math.round(rating / 100);
      let xpEarned = isSrs
        ? Math.round(baseXp * 1.25)
        : (isTutor ? baseXp : Math.max(4, Math.round(baseXp * 0.30)));
      let clearedSrs = false;
      let isNewRecord = false;
      let earnedRestPass = false;
      let label = '';

      if (isSrs) {
        if (!store.srsStats) store.srsStats = { bestRating: 0, clearedTotal: 0, clearedRounds: 0, xp: 0 };
        if (getDueEntries().length === 0) {
          clearedSrs = true;
          if (store.restPassMeta.lastOnsenCleanDate !== today) {
            xpEarned += 25;
            store.restPassMeta.lastOnsenCleanDate = today;
            store.restPassMeta.onsenCleanDays = (store.restPassMeta.onsenCleanDays || 0) + 1;
            if (store.restPassMeta.onsenCleanDays % 3 === 0) {
              if (grantRestPass(t('3× Onsen geleert!', '3× Onsen cleared!'))) earnedRestPass = true;
            }
          }
          store.srsStats.clearedRounds = (store.srsStats.clearedRounds || 0) + 1;
        }
        if (rating > (store.srsStats.bestRating || 0)) {
          store.srsStats.bestRating = rating;
          isNewRecord = true;
        }
        store.srsStats.xp = (store.srsStats.xp || 0) + xpEarned;
        label = '♨️ Onsen';
      } else {
        const lists = runtime.tutorContext ? runtime.tutorContext.lists : runtime.gameSelectedLists;
        const recKey = lists && lists.length === 1 ? lists[0] : formatListsLabel(lists || []);
        if (recKey && recKey !== 'Keine Liste') {
          if (!store.listRecords) store.listRecords = {};
          const prev = store.listRecords[recKey] || { bestRating: 0, bestSpeedMs: 0, plays: 0, xp: 0 };
          const avgMs = runtime.responseTimes.length > 0
            ? Math.round(runtime.responseTimes.reduce((a, b) => a + b, 0) / runtime.responseTimes.length)
            : 0;
          if (rating > (prev.bestRating || 0)) {
            prev.bestRating = rating;
            isNewRecord = true;
          }
          if (avgMs > 0 && (!prev.bestSpeedMs || avgMs < prev.bestSpeedMs)) prev.bestSpeedMs = avgMs;
          prev.plays = (prev.plays || 0) + 1;
          prev.xp = (prev.xp || 0) + xpEarned;
          store.listRecords[recKey] = prev;
          label = recKey;
        }
      }

      // Echte Belohnung beim Rekordbrechen (≥ 850 ★, max. 1× pro Woche): +1 🍵 Onsen-Ruhetag!
      const weekKey = getIsoWeekKey();
      if (isNewRecord && rating >= 850 && store.restPassMeta.lastRecordWeek !== weekKey) {
        store.restPassMeta.lastRecordWeek = weekKey;
        if (grantRestPass(t(`Neuer Rekord ${rating} ★!`, `New Record ${rating} ★!`))) earnedRestPass = true;
      }

      store.totalXp = (store.totalXp || 0) + xpEarned;
      persist();
      checkAchievements();
      const goshuin = typeof syncGoshuinProgress === 'function' ? syncGoshuinProgress() : { newlyUnlocked: [] };
      return { rating, xpEarned, isNewRecord, isSrs, clearedSrs, earnedRestPass, label, newStamps: goshuin.newlyUnlocked };
    }

    function endSession(completedGoal = false) {
      const finishedGame = runtime.activeGame || runtime.setupGame;
      if (finishedGame === 'memory') {
        stopAllTimers();
        runtime.activeGame = null;
        switchTab(runtime.tutorContext ? 'tutor' : 'play');
        return;
      }

      const wasBlitz = finishedGame === 'bingo' && activeBingoRule() === 'timed60';
      stopAllTimers();
      runtime.activeGame = null;

      if (runtime.tutorContext) {
        if (runtime.tutorContext.lists.length > 0) store.lastTutorList = runtime.tutorContext.lists[0];
        if (completedGoal) completeCurrentTutorStep(runtime.tutorContext);
      }
      const reward = awardRoundGamification(false);

      showOnlyView('gameOverScreen');
      const masteryLine = runtime.tutorContext ? buildTutorMasteryStatusLine(runtime.tutorContext, completedGoal) : '';
      const stampLine = reward.newStamps && reward.newStamps.length > 0
        ? reward.newStamps.map(st => `⛩️ ${t('Neuer Stempel', 'New Stamp')}: ${st.kanji} ${store.settings.lang === 'en' ? st.cityEn : st.cityDe}!`).join(' • ')
        : '';
      const combinedLine = [stampLine, masteryLine].filter(Boolean).join('  ');
      const showReward = reward.xpEarned > 0 || Boolean(combinedLine);
      $('overTutorBanner').classList.toggle('hidden', !showReward);
      if (showReward) {
        const headlineParts = reward.xpEarned > 0 ? [`🪙 +${reward.xpEarned} Koban`] : [completedGoal ? t('✓ Runde abgeschlossen', '✓ Round completed') : t('Runde beendet', 'Round finished')];
        if (reward.isSrs) headlineParts.push('1,25× Onsen-Bonus');
        if (reward.earnedRestPass) headlineParts.push('🍵 +1 Ruhetag!');
        if (reward.isNewRecord) headlineParts.unshift('🏆 NEUER REKORD!');
        $('overTutorMsg').textContent = headlineParts.join(' • ');
        $('overRewardSub').textContent = reward.xpEarned > 0
          ? (reward.clearedSrs
            ? `✨ Onsen komplett auf 0! (+25 Bonus-Koban) • Wertung: ${reward.rating} ★`
            : `Runden-Wertung: ${reward.rating} / 1000 ★${reward.label ? ` (${reward.label})` : ''}`)
          : '';
        const mEl = $('overMasteryLine');
        if (mEl) {
          mEl.textContent = combinedLine;
          mEl.classList.toggle('hidden', !combinedLine);
        }
      }
      $('overTutorNextBtn').classList.toggle('hidden', !runtime.tutorContext);

      $('overBlitzBanner').classList.toggle('hidden', !wasBlitz);
      if (wasBlitz) {
        $('overBlitzMsg').textContent = `⏱️ 1-Min-Blitz: ${runtime.solved} Wörter & ${runtime.bingoBlitzBingos} Bingos geschafft! (Rekord: ${store.bestBingoBlitz})`;
        $('overStat3Label').textContent = 'Bingos';
        $('overAvgSpeed').textContent = String(runtime.bingoBlitzBingos);
      } else {
        $('overStat3Label').textContent = 'Ø Tempo';
        const avg = runtime.responseTimes.length > 0
          ? (runtime.responseTimes.reduce((a, b) => a + b, 0) / runtime.responseTimes.length / 1000).toFixed(1) + 's'
          : '—';
        $('overAvgSpeed').textContent = avg;
      }

      $('overScore').textContent = runtime.score;
      $('overSolved').textContent = runtime.solved;

      const mistakes = runtime.sessionMistakes;
      $('overMissedCount').textContent = mistakes.length;
      const listEl = $('overMissedList');
      listEl.innerHTML = '';
      $('overMissedWrap').classList.toggle('hidden', mistakes.length === 0);

      mistakes.forEach(item => {
        const row = document.createElement('div');
        row.className = 'bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-1.5 text-xs';
        row.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-lg shrink-0">${escapeHtml(item.icon || '📝')}</span>
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-rose-300">❌ Deine Wahl: <span class="text-rose-100 jp">${escapeHtml(item.userChoice)}</span></div>
                <div class="text-xs font-black text-emerald-300 jp mt-0.5">✅ Richtig: <span class="text-white">${escapeHtml(item.correctMain)}</span></div>
                ${item.correctSub ? `<div class="text-[11px] text-slate-300">${escapeHtml(item.correctSub)}</div>` : ''}
              </div>
            </div>
            ${item.speak ? `<button type="button" class="px-2 py-1 rounded-lg bg-slate-800 text-xs shrink-0 cursor-pointer">🔊</button>` : ''}
          </div>
          ${item.reason ? `<div class="text-[11px] bg-amber-500/10 border border-amber-500/25 text-amber-200 rounded-xl px-2.5 py-1.5 font-semibold leading-snug">💡 ${escapeHtml(item.reason)}</div>` : ''}
        `;
        const btn = row.querySelector('button');
        if (btn && item.speak) btn.addEventListener('click', () => { sfx.unlock(); sfx.speak(item.speak, true, 'ja-JP'); });
        listEl.appendChild(row);
      });

      const dueCount = getDueEntries().length;
      const inOnsen = Boolean(runtime.tutorContext && runtime.tutorContext.isOnsenAuto);
      $('overRepeatDueBtn').classList.toggle('hidden', dueCount === 0 || inOnsen);
      $('overRepeatNum').textContent = dueCount;
      if ($('overTutorNextBtn')) {
        $('overTutorNextBtn').textContent = inOnsen
          ? (dueCount === 0 ? t('✨ Zurück zum Dojo', '✨ Back to Dojo') : t('Weiter im Onsen →', 'Next in Onsen →'))
          : t('Weiter im Tutor →', 'Continue Tutor →');
      }
    }

    /**
     * ============================================================================
     * 12. 3-PHASEN-TUTOR IN AUSGEWOGENEN 5–10er BLÖCKEN (STRIKTE POOL-ISOLATION)
     * ============================================================================
     */
    function hasDistinctKanji(entry) {
      return Boolean(entry && entry.kanji && /[\u4e00-\u9faf]/.test(entry.kanji) && entry.kanji !== entry.kana);
    }

    function extractKanjiChars(str) {
      return [...new Set(String(str || '').match(/[\u4e00-\u9faf]/g) || [])];
    }

    function getWordStageRec(entry) {
      if (!store.wordStages) store.wordStages = {};
      return store.wordStages[entry.id] || { stage: 0, hits: 0, seenStage1: false, seenStage5: false };
    }

    function ensureWordStageRec(entry) {
      if (!store.wordStages) store.wordStages = {};
      if (!store.wordStages[entry.id]) {
        store.wordStages[entry.id] = { stage: 0, hits: 0, seenStage1: false, seenStage5: false };
      }
      return store.wordStages[entry.id];
    }

    function getTutorWeakIds(key) {
      if (!store.tutorWeakWords) store.tutorWeakWords = {};
      if (!Array.isArray(store.tutorWeakWords[key])) store.tutorWeakWords[key] = [];
      return store.tutorWeakWords[key];
    }

    function markTutorWeakWord(entry) {
      if (!entry || !runtime.tutorContext || !runtime.tutorContext.key) return;
      const arr = getTutorWeakIds(runtime.tutorContext.key);
      if (!arr.includes(entry.id)) arr.push(entry.id);
      if (!runtime.tutorRoundWeakIds.includes(entry.id)) runtime.tutorRoundWeakIds.push(entry.id);
      persist();
    }

    function clearTutorWeakWord(entry) {
      if (!entry || !runtime.tutorContext || !runtime.tutorContext.key) return;
      const arr = getTutorWeakIds(runtime.tutorContext.key);
      const idx = arr.indexOf(entry.id);
      if (idx !== -1) {
        arr.splice(idx, 1);
        persist();
      }
    }

    function getTutorWeakEntriesForBlock(key, blockEntries) {
      const ids = new Set(getTutorWeakIds(key));
      return (blockEntries || []).filter(e => ids.has(e.id));
    }

    function buildTutorMasteryStatusLine(ctx, completedGoal = true) {
      if (!ctx || !ctx.key) return '';
      if (ctx.isOnsenAuto) {
        if (!completedGoal) {
          return t('♨️ Runde pausiert — bereits gelöste Wörter wurden im Onsen gutgeschrieben.', '♨️ Round paused — solved words were already saved in Onsen.');
        }
        const remainingDue = getDueEntries().length;
        const hasMorePlanned = Array.isArray(runtime.onsenQueue) && (ctx.stepIdx + 1) < runtime.onsenQueue.length;
        if (remainingDue === 0) {
          return t('✨ Onsen komplett auf 0! Alle Wörter sitzen wieder warm & sicher.', '✨ Onsen completely cleared! Every word is warm & solid again.');
        }
        if (hasMorePlanned) {
          return t(
            `♨️ Etappe ${ctx.stepIdx + 1}/${ctx.totalSteps} geschafft! Weiter für die nächste Onsen-Etappe (${remainingDue} fällig).`,
            `♨️ Stage ${ctx.stepIdx + 1}/${ctx.totalSteps} done! Tap Next for the next Onsen stage (${remainingDue} due).`
          );
        }
        return t(
          `♨️ Weiter für die restlichen ${remainingDue} fälligen Wörter im Onsen!`,
          `♨️ Tap Next for the remaining ${remainingDue} due words in Onsen!`
        );
      }
      const prog = getTutorProgressRec(ctx.key);
      const weakInBlock = getTutorWeakEntriesForBlock(ctx.key, ctx.blockEntries || []);
      const formatNames = list => list.slice(0, 3).map(e => (ctx.phase >= 2 && e.kanji ? e.kanji : e.kana)).join(', ') + (list.length > 3 ? ` +${list.length - 3}` : '');

      if (!completedGoal) {
        return t('⚠️ Runde abgebrochen – Fortschritt bleibt gespeichert, du kannst den Schritt einfach wiederholen.', '⚠️ Round ended early — progress saved, retry this step anytime.');
      }
      if (ctx.stepId === 'p_weak_review') {
        return t('✅ Wackel-Wörter sitzen jetzt! → Weiter zum nächsten Abschnitt.', '✅ Shaky words are solid now! → Moving to the next section.');
      }
      if (prog.pendingWeakCheck && weakInBlock.length > 0) {
        return t(
          `🎯 Als Nächstes: Kurz-Check für ${weakInBlock.length} Wackel-Wort${weakInBlock.length === 1 ? '' : 'e'} (${formatNames(weakInBlock)}) – danach geht’s weiter!`,
          `🎯 Up next: quick check for ${weakInBlock.length} shaky word${weakInBlock.length === 1 ? '' : 's'} (${formatNames(weakInBlock)}) before advancing!`
        );
      }
      if (weakInBlock.length > 0) {
        return t(
          `⚠️ Noch unsicher im Block: ${formatNames(weakInBlock)} (wird sauber gelöst automatisch grün, sonst am Phasenende kurz gefestigt).`,
          `⚠️ Still shaky in block: ${formatNames(weakInBlock)} (clears once solved cleanly, or reviewed at phase end).`
        );
      }
      if (ctx.isGrandFinale) {
        return t('🏆 Gesamt-Finale abgeschlossen! Alle Blöcke sitzen.', '🏆 Grand Finale complete! All blocks solid.');
      }
      if (ctx.stepIdx + 1 >= (ctx.totalSteps || 1)) {
        return ctx.blockIdx + 1 < (ctx.totalBlocks || 1)
          ? t(`✅ Alle ${(ctx.blockEntries || []).length} Wörter sicher → Block ${ctx.blockIdx + 2}/${ctx.totalBlocks} freigeschaltet!`, `✅ All ${(ctx.blockEntries || []).length} words solid → Block ${ctx.blockIdx + 2}/${ctx.totalBlocks} unlocked!`)
          : t(`✅ Alle ${(ctx.blockEntries || []).length} Wörter sicher → 🏆 Gesamt-Finale freigeschaltet!`, `✅ All ${(ctx.blockEntries || []).length} words solid → 🏆 Grand Finale unlocked!`);
      }
      return t(
        `✅ Alle ${(ctx.blockEntries || []).length} Wörter im Block auf Kurs → Weiter zu Schritt ${Math.min(ctx.totalSteps, ctx.stepIdx + 2)}/${ctx.totalSteps}.`,
        `✅ All ${(ctx.blockEntries || []).length} block words on track → Next: Step ${Math.min(ctx.totalSteps, ctx.stepIdx + 2)}/${ctx.totalSteps}.`
      );
    }

    function recordTutorStageOutcome(entry, isCorrect, elapsedMs = 3000, usedHints = false) {
      if (!entry || !runtime.tutorContext) return '';
      const rec = ensureWordStageRec(entry);
      if (rec.stage === 0) rec.stage = 1;
      // Im Onsen-Auto-Modus stärken wir das Wort auf seinem echten Lernstand,
      // springen aber NICHT heimlich auf Kanji-Stufe, bevor der Tutor das Kanji vorgestellt hat!
      if (runtime.tutorContext.isOnsenAuto) {
        if (isCorrect && !usedHints) {
          rec.hits = (rec.hits || 0) + 1;
          persist();
        }
        return '';
      }
      if (isCorrect && !usedHints) {
        rec.hits = (rec.hits || 0) + 1;
        const targetStage = runtime.tutorContext.phase === 3 ? 7 : (runtime.tutorContext.phase === 2 ? 5 : 3);
        if (rec.stage < targetStage) rec.stage = targetStage;
        clearTutorWeakWord(entry);
        persist();
      } else if (!isCorrect || usedHints) {
        markTutorWeakWord(entry);
      }
      return '';
    }

    // Automatische, ausgewogene Blöcke zwischen 5 und 10 Wörtern (keine winzigen Rest-Blöcke!)
    function splitIntoBalancedBlocks(entries) {
      const n = entries.length;
      if (n === 0) return [];
      if (n <= 10) return [entries];
      const minK = Math.ceil(n / 10);
      const maxK = Math.max(minK, Math.floor(n / 5));
      let bestK = minK;
      let bestDiff = Infinity;
      for (let k = minK; k <= maxK; k++) {
        const diff = Math.abs((n / k) - 6.8);
        if (diff < bestDiff) { bestDiff = diff; bestK = k; }
      }
      const base = Math.floor(n / bestK);
      const rem = n % bestK;
      const blocks = [];
      let offset = 0;
      for (let i = 0; i < bestK; i++) {
        const size = base + (i < rem ? 1 : 0);
        blocks.push(entries.slice(offset, offset + size));
        offset += size;
      }
      return blocks;
    }

    // Prüft ob ein Wort sinnvoll geschmiedet werden kann:
    // Modus A: 2–3 Kanji-Komposit (z. B. 自分 -> 自+分, 時間 -> 時+間)
    // Modus B: 1 Kanji mit 2–3 klaren, lesbaren Bausteinen (keine kryptischen Sonderzeichen!)
    function isCleanRadicalLabel(str) {
      const s = String(str || '').trim();
      if (!s) return false;
      // Filtert kryptische CJK-Extension/Sonder-Radikale, die kein Lernender kennt
      if (/[\u{20000}-\u{2FA1F}\u2E80-\u2EFF\u31C0-\u31EF彐攵彳叚咼夆啇辟耂爫昷桼僉尞雚冎匃𠂇]/u.test(s)) return false;
      // Muss Symbol + deutsche Erklärung haben (z. B. "耳 Ohr" oder "木 Baum")
      return s.split(/\s+/).length >= 2;
    }

    function hasForgeableKanji(entry) {
      if (!hasDistinctKanji(entry)) return false;
      const chars = extractKanjiChars(entry.kanji);
      // Komposit aus 2 bis 4 Kanji (z. B. 自分, 時間, 飛行機, 自動販売機) -> IMMER super schmiedbar!
      if (chars.length >= 2 && chars.length <= 4) return true;
      // Einzel-Kanji: NUR wenn alle 2–4 Bausteine klar & lesbar sind!
      if (chars.length === 1) {
        const info = getKanjiMetaInfo(chars[0], entry);
        const parts = String((info && info[1]) || '').split('+').map(s => s.trim()).filter(Boolean);
        return parts.length >= 2 && parts.length <= 4 && parts.every(isCleanRadicalLabel);
      }
      return false;
    }

    function getStepsForTutorBlock(blockEntries, blockIdx = 0) {
      const kanjiWords = blockEntries.filter(hasDistinctKanji);
      const forgeWords = kanjiWords.filter(hasForgeableKanji);
      // Phase 1 (gestrafft ~40% schneller!): Intro -> Erkennen -> Bauen/Schreiben -> Memory (NACH Koi & Bambus!)
      const steps = [
        { id: 'p1_intro', phase: 1 },
        { id: (blockIdx % 2 === 0 ? 'p1_koi' : 'p1_bingo'), phase: 1 },
        { id: (blockIdx % 2 === 0 ? 'p1_bamboo' : 'p1_write_2'), phase: 1 },
        { id: 'p1_match', phase: 1 }
      ];
      // Phase 2 (Kanji): Erst kennenlernen -> Sumo (aktives Wiedererkennen!) -> Kanji-Schmiede (Bausteine!) -> Memory (Festigung zuletzt!)
      if (kanjiWords.length > 0) {
        steps.push({ id: 'p2_intro', phase: 2 });
        steps.push({ id: 'p2_sumo', phase: 2 });
        if (forgeWords.length >= 2) steps.push({ id: 'p2_forge', phase: 2 });
        steps.push({ id: 'p2_kana_kanji', phase: 2 });
      }
      // Phase 3 (Tempo-Mix): 2 rotierende Action-Spiele je Block (alle 3 im Abschluss-Finale!)
      const p3Pool = ['p3_shinkansen', 'p3_kanji_catch', 'p3_meteor'];
      const p3A = p3Pool[blockIdx % 3];
      const p3B = p3Pool[(blockIdx + 1) % 3];
      steps.push({ id: p3A, phase: 3 });
      steps.push({ id: p3B, phase: 3 });
      return steps;
    }

    function getTutorProgressRec(key) {
      if (!store.tutorProgress) store.tutorProgress = {};
      if (!store.tutorProgress[key]) {
        store.tutorProgress[key] = { blockIdx: 0, stepIdx: 0, completedBlocks: 0 };
      }
      return store.tutorProgress[key];
    }

    function computeMasteryPct(entries, listKey = null) {
      if (!entries || !entries.length) return 0;
      const blocks = splitIntoBalancedBlocks(entries);
      if (!blocks.length) return 0;
      const key = listKey || (entries[0] ? entries[0].list : '');
      const prog = store.tutorProgress && key ? store.tutorProgress[key] : null;
      if (prog) {
        let totalSteps = 0;
        let doneSteps = 0;
        blocks.forEach((b, idx) => {
          const steps = getStepsForTutorBlock(b, idx);
          totalSteps += steps.length;
          if (idx < (prog.completedBlocks || 0)) doneSteps += steps.length;
          else if (idx === (prog.blockIdx || 0) && (prog.completedBlocks || 0) < blocks.length) {
            doneSteps += Math.min(steps.length, prog.stepIdx || 0);
          }
        });
        if (totalSteps > 0) {
          const rawPct = Math.min(100, Math.round((doneSteps / totalSteps) * 100));
          // Falls das Siegel einer vormals 100%-Liste gebrochen ist, ehrlich unter 100% anzeigen!
          if (key && Array.isArray(store.brokenSealLists) && store.brokenSealLists.includes(key) && rawPct >= 100) {
            return 85;
          }
          return rawPct;
        }
      }
      // Fallback für ältere gespeicherte wordStages
      const total = entries.reduce((sum, e) => sum + Math.min(7, getWordStageRec(e).stage || 0), 0);
      return Math.round((total / (entries.length * 7)) * 100);
    }

    function isEntryIntroduced(entry) {
      const r = getWordStageRec(entry);
      return (r.stage || 0) >= 1 || Boolean(r.seenStage1);
    }

    const TUTOR_GAME_BRIEFS = {
      p1_match:         { icon: '🎴', de: ['Hanafuda: Kana ↔ Bedeutung', 'Verknüpfe jedes Kana-Wort (+ Klang) mit seiner Bedeutung.'],           en: ['Hanafuda: Kana ↔ Meaning', 'Match each Kana word (+ sound) with its meaning.'] },
      p1_koi:           { icon: '🎏', de: ['Koi-Teich: Kana fangen',     'Fange den richtigen schwimmenden Koi-Karpfen – ganz ohne Zeitdruck!'],  en: ['Koi Pond: Catch Kana',     'Catch the matching swimming Koi — completely untimed!'] },
      p1_bamboo:        { icon: '🎍', de: ['Bambuswald: Silben bauen',   'Stecke die richtigen Kana-Segmente an deinen Bambushalm – ohne Druck!'], en: ['Bamboo Grove: Build Kana', 'Assemble each word from Kana bamboo tiles — untimed!'] },
      p1_read:          { icon: '🍱', de: ['Bento: Kana lesen',          'Lies jedes Kana-Wort und wähle die passende Bedeutung – ohne Zeitdruck.'], en: ['Bento: Read Kana',         'Read each Kana word and pick its meaning — untimed.'] },
      p1_write_1:       { icon: '🍱', de: ['Bento: Kana schreiben (1)',  'Tippe jedes Wort mit Bild-Hilfe in Kana – ganz ohne Zeitdruck.'],        en: ['Bento: Write Kana (1)',    'Type each word in Kana with visual cue — untimed.'] },
      p1_bingo:         { icon: '🥤', de: ['Getränkeautomat: Kana',      'Wähle alle Wörter des Blocks am Automaten – ganz ohne Zeitdruck.'],      en: ['Jihanki: Kana Bingo',      'Pick every block word on the vending machine — untimed.'] },
      p1_write_2:       { icon: '✍️', de: ['Bento: Frei schreiben',      'Nur nach Bedeutung – ohne Bild-Hilfe. Wörter mit Tipp kommen nochmal!'], en: ['Bento: Free Recall',       'From meaning alone — words needing hints repeat until clean!'] },
      p1_meteor_kana:   { icon: '🥷', de: ['Ninja-Springen (Ruhig)',      'Springe von Dach zu Dach – kurze Wörter zuerst, noch ohne Kanji!'],      en: ['Roof Jump (Calm)',         'Leap from roof to roof — shorter words first, no Kanji yet!'] },
      p_weak_review:    { icon: '♨️', de: ['Onsen: Wackel-Wörter',        'Nur die Wörter, die eben noch gewackelt haben – ruhig & ohne Zeitdruck!'], en: ['Onsen: Shaky Words',       'Only the words that wobbled — calm & untimed!'] },
      p2_kana_kanji:    { icon: '🎴', de: ['Hanafuda: Kana ↔ Kanji',      'Festige deine neuen Kanji: verbinde jedes Kanji mit seiner Lesung!'],  en: ['Hanafuda: Kana ↔ Kanji',   'Lock in your new Kanji: match each Kanji with its reading!'] },
      p2_sumo:          { icon: '🤼', de: ['Sumo-Kampf: Kanji-Duell',     'Schiebe deinen Gegner im Dohyo mit jeder richtigen Kanji-Bedeutung raus!'], en: ['Sumo Match: Kanji Duel',   'Push your rival out of the Dohyo with every right Kanji!'] },
      p2_forge:         { icon: '⛩️', de: ['Kanji-Schmiede: Bausteine',   'Schmiede jedes Kanji aus seinen echten Radikal-Bausteinen zusammen!'],    en: ['Kanji Forge: Radicals',    'Forge each Kanji from its real radical building blocks!'] },
      p2_kanji_meaning: { icon: '🀄', de: ['Kanji ↔ Bedeutung',           'Erkenne die Kanji ohne Kana-Hilfe – ohne Zeitdruck.'],                   en: ['Kanji ↔ Meaning',          'Recognize each Kanji without Kana — untimed.'] },
      p3_shinkansen:    { icon: '🚅', de: ['Shinkansen: Ausstiegstür',    'Unten ist dein Ticket – bis zu 5 Halte, manchmal fährt der Zug sogar durch!'], en: ['Shinkansen: Sliding Doors', 'Check your ticket below — up to 5 stops, and sometimes the train passes right through!'] },
      p3_kanji_catch:   { icon: '🍣', de: ['Sushi-Band: Rush-Hour',       'Schnapp dir den richtigen Teller – in der 2. Hälfte startet die Rush-Hour!'], en: ['Sushi Belt: Rush Hour',    'Grab the right plate — Rush Hour kicks in during the second half!'] },
      p3_meteor:        { icon: '🥷', de: ['Ninja-Springen: Kanji & Wort','Bedeutung oder Kanji – niemals bloßes Kana-Abtippen! Springe rechtzeitig!'], en: ['Roof Jump: Kanji & Meaning','Meaning or Kanji — never bare Kana copying! Leap in time!'] },
      onsen_izakaya:    { icon: '🏮', de: ['Izakaya: Mini-Satz-Lücke',    'Wähle das passende Wort oder Kanji für den echten japanischen Alltagssatz!'], en: ['Izakaya: Sentence Gap',    'Pick the right word or Kanji to complete the real Japanese sentence!'] }
    };

    function getTutorProgressSnapshot(ctx) {
      if (!ctx) return null;
      if (ctx.isOnsenAuto) {
        const totalSteps = Math.max(1, ctx.totalSteps || 1);
        const stepIdx = Math.min(totalSteps - 1, ctx.stepIdx || 0);
        const totalPct = Math.min(100, Math.round(((stepIdx + (ctx.stepCompleted ? 1 : 0.35)) / totalSteps) * 100));
        return {
          totalBlocks: 1,
          blockIdx: 0,
          stepIdx,
          totalSteps,
          totalPct,
          stepLabel: `♨️ Onsen ${stepIdx + 1}/${totalSteps}`
        };
      }
      if (!ctx.lists || ctx.lists.length === 0) return null;
      const allEntries = getEntriesForLists(ctx.lists);
      const blocks = splitIntoBalancedBlocks(allEntries);
      if (!blocks.length) return null;

      const totalBlocks = blocks.length;
      const blockIdx = Math.min(totalBlocks - 1, ctx.blockIdx || 0);
      const stepIdx = ctx.stepIdx || 0;
      const stepsInCurBlock = getStepsForTutorBlock(blocks[blockIdx], blockIdx);
      const totalSteps = ctx.totalSteps || stepsInCurBlock.length;

      let totalAllSteps = 0;
      let doneBeforeCur = 0;
      blocks.forEach((b, idx) => {
        const len = getStepsForTutorBlock(b, idx).length;
        totalAllSteps += len;
        if (idx < blockIdx) doneBeforeCur += len;
        else if (idx === blockIdx) doneBeforeCur += Math.min(len, stepIdx);
      });

      let inStepFrac = 0;
      if (ctx.stepCompleted) {
        inStepFrac = 1;
      } else if (runtime.activeViewId === 'tutorIntroView' && runtime.tutorIntroQueue.length > 0) {
        inStepFrac = Math.min(1, runtime.tutorIntroIdx / runtime.tutorIntroQueue.length);
      } else if (runtime.activeGame === 'memory' && runtime.memTotalPairs > 0) {
        inStepFrac = Math.min(1, runtime.memMatched / runtime.memTotalPairs);
      } else if (runtime.activeGame === 'bingo' && runtime.bingoCells.length > 0) {
        inStepFrac = Math.min(1, runtime.bingoCells.filter(c => c.marked).length / runtime.bingoCells.length);
      } else if (runtime.activeGame === 'snap' && runtime.sessionGoalTotal > 0) {
        const useExactQueue = Boolean(ctx.overrides && ctx.overrides.exactQueue);
        if (useExactQueue) {
          const remaining = runtime.snapQueue.length + (runtime.snapTarget && !runtime.snapLock ? 1 : 0);
          inStepFrac = Math.min(1, Math.max(0, runtime.sessionGoalTotal - remaining) / runtime.sessionGoalTotal);
        } else {
          inStepFrac = Math.min(1, runtime.solved / runtime.sessionGoalTotal);
        }
      } else if (runtime.activeGame === 'meteor' && runtime.sessionGoalTotal > 0) {
        inStepFrac = Math.min(1, runtime.meteorBlasted / runtime.sessionGoalTotal);
      } else if (runtime.sessionGoalTotal > 0) {
        inStepFrac = Math.min(1, runtime.solved / runtime.sessionGoalTotal);
      }

      const effectiveFrac = (ctx.isGrandFinale || ctx.stepId === 'p_weak_review') ? 0 : inStepFrac;
      const totalPct = ctx.isGrandFinale
        ? 100
        : (totalAllSteps > 0 ? Math.min(100, Math.round(((doneBeforeCur + effectiveFrac) / totalAllSteps) * 100)) : 0);

      let stepLabel = '';
      if (ctx.isGrandFinale) {
        stepLabel = `🏆 ${t('Gesamt-Finale', 'Grand Finale')}`;
      } else if (ctx.stepId === 'p_weak_review') {
        stepLabel = `♨️ ${t('Wackel-Check', 'Shaky Check')}`;
      } else if (totalBlocks > 1) {
        stepLabel = `🧭 ${t('Block', 'Block')} ${blockIdx + 1}/${totalBlocks} · ${Math.min(totalSteps, stepIdx + 1)}/${totalSteps}`;
      } else {
        stepLabel = `🧭 ${t('Schritt', 'Step')} ${Math.min(totalSteps, stepIdx + 1)}/${totalSteps}`;
      }

      return { totalBlocks, blockIdx, stepIdx, totalSteps, totalPct, stepLabel };
    }

    function updateTutorProgressStrip() {
      const strip = $('tutorProgressStrip');
      if (!strip) return;
      const v = runtime.activeViewId || '';
      const activeTutorView = Boolean(runtime.tutorContext) && (
        v === 'tutorIntroView' ||
        v === 'tutorGameBriefView' ||
        v === 'gameOverScreen' ||
        (v.startsWith('game') && v !== 'gameOverScreen')
      );
      if (!activeTutorView) {
        strip.classList.add('hidden');
        return;
      }
      const snap = getTutorProgressSnapshot(runtime.tutorContext);
      if (!snap) {
        strip.classList.add('hidden');
        return;
      }
      strip.classList.remove('hidden');
      if ($('tutorStripStep')) $('tutorStripStep').textContent = snap.stepLabel;
      if ($('tutorStripBar')) $('tutorStripBar').style.width = `${Math.max(4, snap.totalPct)}%`;
      if ($('tutorStripTotal')) $('tutorStripTotal').textContent = `${t('Gesamt', 'Total')} ${snap.totalPct}%`;
    }

    function showTutorGameBrief(stepId, blockLabel, onStart) {
      const info = TUTOR_GAME_BRIEFS[stepId];
      if (!info) {
        if (typeof onStart === 'function') onStart();
        return;
      }
      const pair = store.settings.lang === 'en' ? info.en : info.de;
      const pill = $('tBriefProgressPill');
      if (pill) {
        const snap = getTutorProgressSnapshot(runtime.tutorContext);
        const text = snap ? `${snap.stepLabel}${blockLabel ? ` • ${blockLabel}` : ''}` : (blockLabel || '');
        pill.textContent = text;
        pill.classList.toggle('hidden', !text);
      }
      if ($('tBriefIcon')) $('tBriefIcon').textContent = info.icon || '🥷';
      if ($('tBriefTitle')) $('tBriefTitle').textContent = pair[0] || 'Mission';
      if ($('tBriefDesc')) $('tBriefDesc').textContent = pair[1] || '';
      runtime.tutorBriefCallback = onStart;
      showOnlyView('tutorGameBriefView');
    }

    function completeCurrentTutorStep(ctx) {
      if (!ctx || !ctx.key) return;
      ctx.stepCompleted = true;
      if (ctx.isOnsenAuto) {
        persist();
        return;
      }
      store.tutorStepsCompleted = (store.tutorStepsCompleted || 0) + 1;
      const prog = getTutorProgressRec(ctx.key);

      if (ctx.isGrandFinale) {
        prog.finaleStepIdx = ((prog.finaleStepIdx || 0) + 1) % 3;
        persist();
        return;
      }

      const curBlockIdx = prog.blockIdx || 0;
      const curStepIdx = prog.stepIdx || 0;
      if (ctx.blockIdx !== curBlockIdx || ctx.stepIdx !== curStepIdx) {
        persist();
        return;
      }

      const steps = getStepsForTutorBlock(ctx.blockEntries || [], ctx.blockIdx || 0);
      const totalSteps = ctx.totalSteps || steps.length || 1;
      const totalBlocks = ctx.totalBlocks || 1;
      const nextStep = steps[ctx.stepIdx + 1] || null;
      const isPhaseEnd = !nextStep || nextStep.phase !== ctx.phase;
      const weakInBlock = getTutorWeakEntriesForBlock(ctx.key, ctx.blockEntries || []);

      if (ctx.stepId !== 'p_weak_review' && isPhaseEnd && weakInBlock.length > 0) {
        prog.pendingWeakCheck = true;
        prog.pendingWeakPhase = ctx.phase;
        persist();
        return;
      }

      prog.pendingWeakCheck = false;
      prog.pendingWeakPhase = null;
      if (ctx.stepId === 'p_weak_review' && ctx.lists && ctx.lists.length === 1 && Array.isArray(store.brokenSealLists) && store.brokenSealLists.includes(ctx.lists[0])) {
        archiveListNow(ctx.lists[0], { isRestore: true });
        return;
      }

      if (ctx.stepIdx + 1 < totalSteps) {
        prog.stepIdx = ctx.stepIdx + 1;
      } else {
        prog.completedBlocks = Math.max(prog.completedBlocks || 0, ctx.blockIdx + 1);
        if (ctx.blockIdx + 1 < totalBlocks) {
          prog.blockIdx = ctx.blockIdx + 1;
          prog.stepIdx = 0;
        } else {
          prog.blockIdx = Math.max(0, totalBlocks - 1);
          prog.stepIdx = totalSteps;
          // Liste hat gerade 100% erreicht → feierlich versiegeln & ins Schriftrollen-Archiv!
          if (ctx.lists && ctx.lists.length === 1) {
            archiveListNow(ctx.lists[0], { showStoryIfFirst: true, isRestore: false });
          }
        }
      }
      persist();
    }

    function startTutorSession(listNames, forcedStep = null) {
      const lists = (Array.isArray(listNames) ? listNames : [listNames]).filter(Boolean);
      const allEntries = getEntriesForLists(lists);
      if (allEntries.length === 0) {
        triggerFeedback(false, t('Keine Einträge in der gewählten Liste', 'No entries in selected list'));
        switchTab('decks');
        return;
      }

      const blocks = splitIntoBalancedBlocks(allEntries);
      if (!blocks.length) return;
      const key = tutorKeyForLists(lists);
      const prog = getTutorProgressRec(key);
      if (lists.length > 0) {
        store.lastTutorList = lists[0];
        persist();
      }

      const hasForced = Boolean(forcedStep && typeof forcedStep === 'object' && typeof forcedStep.blockIdx === 'number');
      const allBlocksDone = !hasForced && (prog.completedBlocks || 0) >= blocks.length;
      const isGrandFinale = allBlocksDone;

      let blockIdx = hasForced
        ? Math.max(0, Math.min(blocks.length - 1, forcedStep.blockIdx))
        : Math.max(0, Math.min(blocks.length - 1, prog.blockIdx || 0));
      let blockEntries = blocks[blockIdx];
      let steps = getStepsForTutorBlock(blockEntries, blockIdx);
      let stepIdx = hasForced
        ? Math.max(0, Math.min(steps.length - 1, forcedStep.stepIdx || 0))
        : Math.max(0, Math.min(steps.length - 1, prog.stepIdx || 0));

      let step = steps[stepIdx] || steps[0];
      let weakReviewEntries = [];

      // Falls diese Liste ein gebrochenes Wachssiegel hat: gezielt die wackeligen Wörter nachschärfen, um das Siegel zu reparieren!
      const isBrokenSealList = lists.length === 1 && Array.isArray(store.brokenSealLists) && store.brokenSealLists.includes(lists[0]);
      if (isBrokenSealList && !hasForced) {
        const shakyEntries = allEntries.filter(e => {
          const s = getEntrySrs(e);
          return s && (s.streak === 0 || isItemDue(s));
        });
        weakReviewEntries = shakyEntries.length > 0 ? shakyEntries.slice(0, 8) : allEntries.slice(0, 6);
        step = { id: 'p_weak_review', phase: weakReviewEntries.some(hasDistinctKanji) ? 2 : 1 };
      } else if (isGrandFinale) {
        const finaleSteps = [
          { id: 'p3_shinkansen', phase: 3 },
          { id: 'p3_kanji_catch', phase: 3 },
          { id: 'p3_meteor', phase: 3 }
        ];
        step = finaleSteps[(prog.finaleStepIdx || 0) % finaleSteps.length];
      } else if (!hasForced && prog.pendingWeakCheck) {
        weakReviewEntries = getTutorWeakEntriesForBlock(key, blockEntries);
        if (weakReviewEntries.length > 0) {
          step = { id: 'p_weak_review', phase: prog.pendingWeakPhase || step.phase };
        } else {
          prog.pendingWeakCheck = false;
          prog.pendingWeakPhase = null;
          if (stepIdx + 1 < steps.length) {
            prog.stepIdx = stepIdx + 1;
            stepIdx = prog.stepIdx;
            step = steps[stepIdx];
          } else {
            prog.completedBlocks = Math.max(prog.completedBlocks || 0, blockIdx + 1);
            if (blockIdx + 1 < blocks.length) {
              prog.blockIdx = blockIdx + 1;
              prog.stepIdx = 0;
              blockIdx = prog.blockIdx;
              blockEntries = blocks[blockIdx];
              steps = getStepsForTutorBlock(blockEntries, blockIdx);
              stepIdx = 0;
              step = steps[0];
            }
          }
          persist();
        }
      }

      const unlockedEntries = blocks.slice(0, blockIdx + 1).flat();
      const kanjiInBlock = blockEntries.filter(hasDistinctKanji);
      const blockLabel = blocks.length > 1
        ? `${t('Block', 'Block')} ${blockIdx + 1}/${blocks.length}`
        : formatListsLabel(lists);
      const langPrompt = store.settings.lang === 'en' ? 'en' : 'de';

      const baseCtx = {
        lists,
        key,
        label: formatListsLabel(lists),
        blockIdx,
        totalBlocks: blocks.length,
        stepIdx,
        totalSteps: steps.length,
        stepId: step.id,
        phase: step.phase,
        stage: step.phase === 3 ? 7 : (step.phase === 2 ? 5 : 1),
        isGrandFinale,
        blockEntries,
        poolEntries: blockEntries,
        introducedEntries: unlockedEntries,
        stepCompleted: false,
        overrides: {}
      };

      runtime.tutorRoundWeakIds = [];

      if (step.id === 'p1_intro') {
        runtime.tutorContext = baseCtx;
        showTutorIntro(1, blockEntries, () => {
          completeCurrentTutorStep(baseCtx);
          startTutorSession(lists, null);
        });
        return;
      }

      if (step.id === 'p2_intro') {
        if (kanjiInBlock.length === 0) {
          completeCurrentTutorStep(baseCtx);
          startTutorSession(lists, null);
          return;
        }
        runtime.tutorContext = baseCtx;
        showTutorIntro(2, kanjiInBlock, () => {
          completeCurrentTutorStep(baseCtx);
          startTutorSession(lists, null);
        });
        return;
      }

      const startNow = () => {
        if (step.id === 'p_weak_review') {
          const weakPool = weakReviewEntries.length > 0 ? weakReviewEntries : getTutorWeakEntriesForBlock(key, blockEntries);
          const targetPool = weakPool.length > 0 ? weakPool : blockEntries;
          const useKanjiCheck = step.phase >= 2 && targetPool.some(hasDistinctKanji);
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: targetPool,
            introducedEntries: unlockedEntries,
            overrides: useKanjiCheck
              ? {
                  snapMode: 'reverse',
                  jpDisplay: 'kanji',
                  promptDisplay: langPrompt,
                  noTimer: true,
                  exactQueue: true
                }
              : {
                  snapMode: 'visual',
                  jpDisplay: 'kana',
                  promptDisplay: langPrompt,
                  noTimer: true,
                  exactQueue: true,
                  requireCleanWrite: true
                }
          };
          launchSnap(lists);
        } else if (step.id === 'p1_match') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              memoryVariant: 'standard',
              memoryPairs: blockEntries.length,
              jpDisplay: 'kana',
              promptDisplay: langPrompt
            }
          };
          launchMemory(lists);
        } else if (step.id === 'p1_koi') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              jpDisplay: 'kana',
              promptDisplay: langPrompt,
              difficulty: 'easy'
            }
          };
          launchKoi(lists);
        } else if (step.id === 'p1_bamboo') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              jpDisplay: 'kana',
              promptDisplay: langPrompt,
              difficulty: 'easy'
            }
          };
          launchBamboo(lists);
        } else if (step.id === 'p1_read') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              snapMode: 'reverse',
              jpDisplay: 'kana',
              promptDisplay: langPrompt,
              noTimer: true,
              exactQueue: true
            }
          };
          launchSnap(lists);
        } else if (step.id === 'p1_write_1') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              snapMode: 'visual',
              jpDisplay: 'kana',
              promptDisplay: 'both',
              noTimer: true,
              exactQueue: true
            }
          };
          launchSnap(lists);
        } else if (step.id === 'p1_bingo') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              bingoFullBoard: true,
              bingoRule: 'classic',
              bingoMode: 'both',
              jpDisplay: 'kana',
              promptDisplay: langPrompt
            }
          };
          launchBingo(lists);
        } else if (step.id === 'p1_write_2') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: blockEntries,
            introducedEntries: unlockedEntries,
            overrides: {
              snapMode: 'visual',
              jpDisplay: 'kana',
              promptDisplay: langPrompt,
              noTimer: true,
              exactQueue: true,
              requireCleanWrite: true
            }
          };
          launchSnap(lists);
        } else if (step.id === 'p1_meteor_kana') {
          const orderedKana = [...blockEntries].sort((a, b) =>
            tokenizeKanaWord(normalizeKana(a.kana)).length - tokenizeKanaWord(normalizeKana(b.kana)).length
          );
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: orderedKana,
            introducedEntries: unlockedEntries,
            overrides: {
              jpDisplay: 'kana',
              promptDisplay: langPrompt,
              meteorSpeed: 0.72,
              meteorProgression: 'constant',
              difficulty: 'easy',
              goalCount: Math.min(7, blockEntries.length)
            }
          };
          launchMeteor(lists);
        } else if (step.id === 'p2_kana_kanji') {
          if (kanjiInBlock.length >= 3) {
            runtime.tutorContext = {
              ...baseCtx,
              poolEntries: kanjiInBlock,
              introducedEntries: unlockedEntries,
              overrides: {
                memoryVariant: 'kana_kanji',
                memoryPairs: kanjiInBlock.length,
                jpDisplay: 'both',
                silentPrompt: true
              }
            };
            launchMemory(lists);
          } else {
            runtime.tutorContext = {
              ...baseCtx,
              poolEntries: kanjiInBlock,
              introducedEntries: unlockedEntries,
              overrides: {
                kanjiCatchKanaPrompt: true,
                jpDisplay: 'kanji',
                kanjiSpeed: 0.75
              }
            };
            launchKanjiCatch(lists);
          }
        } else if (step.id === 'p2_sumo') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: kanjiInBlock,
            introducedEntries: unlockedEntries,
            overrides: {
              jpDisplay: 'kanji',
              promptDisplay: store.settings.lang === 'en' ? 'en' : 'de'
            }
          };
          launchSumo(lists);
        } else if (step.id === 'p2_forge') {
          const forgePool = kanjiInBlock.filter(hasForgeableKanji);
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: forgePool.length > 0 ? forgePool : kanjiInBlock,
            introducedEntries: unlockedEntries,
            overrides: {
              jpDisplay: 'kanji',
              promptDisplay: store.settings.lang === 'en' ? 'en' : 'de'
            }
          };
          if (typeof launchKanjiForge === 'function') launchKanjiForge(lists);
          else launchSumo(lists);
        } else if (step.id === 'p2_kanji_meaning') {
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: kanjiInBlock,
            introducedEntries: unlockedEntries,
            overrides: {
              snapMode: 'reverse',
              jpDisplay: 'kanji',
              promptDisplay: store.settings.lang === 'en' ? 'en' : 'de',
              noTimer: true,
              exactQueue: true
            }
          };
          launchSnap(lists);
        } else if (step.id === 'p3_shinkansen') {
          const mixPool = isGrandFinale
            ? shuffleCopy(allEntries).slice(0, Math.min(12, allEntries.length))
            : (unlockedEntries.length <= 10 ? unlockedEntries : [...blockEntries, ...unlockedEntries.filter(e => !blockEntries.includes(e)).sort(() => Math.random() - 0.5).slice(0, 4)]);
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: mixPool,
            introducedEntries: isGrandFinale ? allEntries : unlockedEntries,
            overrides: {
              jpDisplay: 'kanji',
              shinkansenMix: true,
              promptDisplay: store.settings.lang === 'en' ? 'en' : 'de',
              shinTimer: true,
              difficulty: 'medium'
            }
          };
          launchShinkansen(lists);
        } else if (step.id === 'p3_kanji_catch') {
          const mixPool = isGrandFinale
            ? shuffleCopy(allEntries).slice(0, Math.min(12, allEntries.length))
            : (unlockedEntries.length <= 10 ? unlockedEntries : [...blockEntries, ...unlockedEntries.filter(e => !blockEntries.includes(e)).sort(() => Math.random() - 0.5).slice(0, 4)]);
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: mixPool,
            introducedEntries: isGrandFinale ? allEntries : unlockedEntries,
            overrides: {
              jpDisplay: 'both',
              promptDisplay: store.settings.lang === 'en' ? 'en' : 'de',
              kanjiSpeed: 0,
              difficulty: 'medium',
              goalCount: Math.min(8, mixPool.length)
            }
          };
          launchKanjiCatch(lists);
        } else {
          // p3_meteor (Ninja-Springen Mix)
          const mixPool = isGrandFinale
            ? shuffleCopy(allEntries).slice(0, Math.min(12, allEntries.length))
            : (unlockedEntries.length <= 10 ? unlockedEntries : [...blockEntries, ...unlockedEntries.filter(e => !blockEntries.includes(e)).sort(() => Math.random() - 0.5).slice(0, 4)]);
          runtime.tutorContext = {
            ...baseCtx,
            poolEntries: mixPool,
            introducedEntries: isGrandFinale ? allEntries : unlockedEntries,
            overrides: {
              jpDisplay: 'both',
              promptDisplay: store.settings.lang === 'en' ? 'en' : 'de',
              meteorMixed: true,
              meteorSpeed: 0.95,
              meteorProgression: 'accelerating',
              difficulty: 'medium',
              goalCount: Math.min(8, mixPool.length)
            }
          };
          launchMeteor(lists);
        }
      };

      runtime.tutorContext = baseCtx;
      showTutorGameBrief(step.id, blockLabel, startNow);
    }

    function showTutorIntro(phaseNum, entries, onDone) {
      runtime.tutorIntroStage = phaseNum;
      runtime.tutorIntroQueue = [...entries];
      runtime.tutorIntroIdx = 0;
      runtime.tutorIntroAfter = onDone;
      showOnlyView('tutorIntroView');
      renderTutorIntroCard();
    }

    function getKanjiMetaInfo(ch, entry) {
      if (store.kanjiMeta && store.kanjiMeta[ch]) return store.kanjiMeta[ch];
      if (KANJI_COMPONENTS[ch]) return KANJI_COMPONENTS[ch];
      const singleMatch = getAllEntries().find(item => item.kanji === ch);
      if (singleMatch) {
        return [
          store.settings.lang === 'en' ? (singleMatch.en || singleMatch.de) : singleMatch.de,
          `${singleMatch.kana}${singleMatch.readings ? ' • ' + singleMatch.readings : ''}`
        ];
      }
      const shared = getAllEntries().find(item => (!entry || item.id !== entry.id) && item.kanji && item.kanji.includes(ch));
      return [
        shared ? `${t('z.B. in', 'e.g. in')} ${shared.kanji}` : (entry ? (store.settings.lang === 'en' ? (entry.en || entry.de) : entry.de) : ch),
        shared ? `${shared.kana} • ${store.settings.lang === 'en' ? (shared.en || shared.de) : shared.de}` : (entry ? `${entry.readings || entry.kana}` : '')
      ];
    }

    function renderKanjiBreakdownBoxes(e, compWrap, relWrap, relList, onlyIntroduced = false) {
      if (!e || !compWrap || !relWrap || !relList) return;
      const chars = extractKanjiChars(e.kanji);
      compWrap.innerHTML = '';

      chars.forEach(ch => {
        const info = getKanjiMetaInfo(ch, e);
        const rawParts = String(info[1] || '').split('+').map(s => s.trim()).filter(Boolean);
        const chipsHtml = rawParts.length > 1
          ? rawParts.map(p => `<span class="inline-flex items-center px-2 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-400/35 text-[11px] font-bold text-indigo-200 jp">${escapeHtml(p)}</span>`).join('<span class="text-xs font-black text-slate-400">+</span>')
          : `<span class="inline-flex items-center px-2 py-0.5 rounded-lg bg-indigo-500/15 border border-indigo-400/35 text-[11px] font-bold text-indigo-200 jp">${escapeHtml(info[1] || '')}</span>`;

        const row = document.createElement('div');
        row.className = 'bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 space-y-1.5';
        row.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="jp text-2xl font-black text-indigo-300 shrink-0 leading-none">${escapeHtml(ch)}</span>
            <div class="min-w-0 flex-1">
              <div class="text-sm font-black text-white leading-tight">${escapeHtml(info[0])}</div>
              <div class="flex flex-wrap items-center gap-1 mt-1">${chipsHtml}</div>
            </div>
          </div>
        `;
        compWrap.appendChild(row);
      });

      const allPool = getAllEntries();
      const related = allPool.filter(other => {
        if (other.id === e.id || !other.kanji) return false;
        if (onlyIntroduced && !isEntryIntroduced(other)) return false;
        return chars.some(ch => other.kanji.includes(ch));
      });
      // Bevorzuge Wörter aus aktiven Listen, dann alle anderen
      const activeSet = new Set(getActiveListNames());
      related.sort((a, b) => (activeSet.has(b.list) ? 1 : 0) - (activeSet.has(a.list) ? 1 : 0));
      const topRelated = related.slice(0, 5);

      relList.innerHTML = '';
      relWrap.classList.toggle('hidden', topRelated.length === 0);
      topRelated.forEach(r => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'px-2.5 py-1 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs jp font-bold text-emerald-200 hover:border-emerald-400 cursor-pointer flex items-center gap-1';
        pill.innerHTML = `<span>${escapeHtml(r.kanji)}</span><span class="opacity-80">(${escapeHtml(r.kana)} • ${escapeHtml(store.settings.lang === 'en' ? (r.en || r.de) : r.de)})</span><span class="text-[10px]">🔊</span>`;
        pill.addEventListener('click', () => { sfx.unlock(); sfx.speak(r.kana, true, 'ja-JP'); });
        relList.appendChild(pill);
      });
    }

    // Nur bei bekannten Homophonen (z. B. はし, あめ, かき) oder explizit hinterlegtem Pitch ein dezentes Fähnchen anzeigen!
    const RELEVANT_PITCH_KANA = new Set(['はし', 'あめ', 'かき', 'さけ', 'かみ', 'くも', 'いる', 'きる', 'ふる', 'あつい', 'はやい', 'かえる', 'きく', 'とる', 'みる', 'あう', 'つく', 'なく', 'はな', 'いし', 'いま', 'かぜ', 'しろ', 'よる']);

    function syncIntroNextState() {
      const nextBtn = $('tIntroNextBtn');
      const total = runtime.tutorIntroQueue.length;
      if (!nextBtn) return;
      const phase = runtime.tutorIntroStage;
      const isWriteStep = phase === 1 && runtime.introSubStep === 'write';
      const isStudyStep = phase === 1 && runtime.introSubStep !== 'write';

      if (isStudyStep) {
        nextBtn.disabled = false;
        nextBtn.classList.remove('opacity-45', 'pointer-events-none');
        nextBtn.textContent = t('🍱 Deckel drauf & schreiben →', '🍱 Close lid & write →');
        return;
      }

      const done = Boolean(runtime.introStepReady);
      if (isWriteStep) {
        nextBtn.disabled = !done;
        nextBtn.classList.toggle('opacity-45', !done);
        nextBtn.classList.toggle('pointer-events-none', !done);
        nextBtn.textContent = runtime.tutorIntroIdx + 1 >= total
          ? (done ? t('Los geht’s ▶', 'Let’s go ▶') : t('✍️ Erst schreiben…', '✍️ Type word first…'))
          : (done ? t('Weiter →', 'Next →') : t('✍️ Erst schreiben…', '✍️ Type word first…'));
        return;
      }

      nextBtn.disabled = false;
      nextBtn.classList.remove('pointer-events-none');
      nextBtn.classList.toggle('opacity-55', !done);
      nextBtn.textContent = runtime.tutorIntroIdx + 1 >= total
        ? (done ? t('Los geht’s ▶', 'Let’s go ▶') : t('Bausteine aufdecken →', 'Unveil parts first →'))
        : (done ? t('Weiter →', 'Next →') : t('Weiter →', 'Next →'));
    }

    function openIntroWriteStep() {
      const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
      if (!e) return;
      runtime.introSubStep = 'write';
      runtime.introStepReady = false;
      if ($('tIntroCard')) $('tIntroCard').classList.add('hidden');
      if ($('tIntroWriteView')) $('tIntroWriteView').classList.remove('hidden');
      if ($('tIntroStageBadge')) $('tIntroStageBadge').textContent = t('✍️ Aus dem Kopf schreiben', '✍️ Write from memory');
      if ($('tIntroWriteEmoji')) $('tIntroWriteEmoji').textContent = e.scene || '🇯🇵';
      if ($('tIntroWriteDe')) $('tIntroWriteDe').textContent = e.de;
      if ($('tIntroWriteEn')) $('tIntroWriteEn').textContent = e.en;
      if ($('tIntroWriteSolved')) $('tIntroWriteSolved').classList.add('hidden');
      if ($('tIntroWriteSolvedKana')) $('tIntroWriteSolvedKana').textContent = e.kana;
      if ($('tIntroPeekBox')) $('tIntroPeekBox').classList.add('hidden');
      if ($('tIntroPeekKana')) $('tIntroPeekKana').textContent = e.kana;
      if ($('tIntroPeekBridge')) $('tIntroPeekBridge').textContent = e.bridge || '';
      if ($('tIntroPeekBtn')) $('tIntroPeekBtn').textContent = t('👀 Spicken', '👀 Peek');

      const inp = $('tIntroPracticeInput');
      if (inp) {
        inp.value = '';
        inp.classList.remove('border-emerald-400', 'text-emerald-200');
        const isJp = store.settings.inputMode === 'jp';
        inp.readOnly = !isJp;
        inp.setAttribute('inputmode', isJp ? 'text' : 'none');
        inp.placeholder = isJp ? t('Kana eintippen…', 'Type Kana…') : t('Unten tippen…', 'Tap below…');
      }
      const kbd = $('tIntroRomajiKbd');
      if (kbd) {
        kbd.classList.toggle('hidden', store.settings.inputMode === 'jp');
        if (!kbd.dataset.mounted) {
          mountRomajiKeyboard('tIntroRomajiKbd', 'intro');
          kbd.dataset.mounted = '1';
        }
      }
      checkIntroPracticeInput(false);
      syncIntroNextState();
      if (store.settings.inputMode === 'jp' && inp) setTimeout(() => inp.focus(), 60);
    }

    function checkIntroPracticeInput(fromSubmit = false) {
      const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
      const inp = $('tIntroPracticeInput');
      const slots = $('tIntroPracticeSlots');
      if (!e || !inp) return;
      const isJpMode = store.settings.inputMode === 'jp';
      if (!isJpMode && !runtime.isComposing) {
        const { kana, buffer } = convertRomajiStream(inp.value);
        if (fromSubmit && buffer === 'n') inp.value = kana + 'ん';
        else inp.value = kana + buffer;
      }
      const raw = inp.value.trim();
      const targetToks = tokenizeKanaWord(normalizeKana(e.kana));
      const typedToks = tokenizeKanaWord(normalizeKana(raw));
      if (slots) {
        slots.innerHTML = targetToks.map((tok, i) => {
          const got = typedToks[i];
          const ok = got === tok;
          return `<span class="px-1.5 py-0.5 rounded-lg text-xs font-black jp border ${
            ok ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
              : (got ? 'bg-rose-500/20 border-rose-400 text-rose-200' : 'bg-slate-900 border-slate-700 text-slate-500')
          }">${escapeHtml(ok ? tok : (got || '・'))}</span>`;
        }).join('');
      }
      if (!runtime.introStepReady && matchesJapaneseAnswer(raw, e)) {
        runtime.introStepReady = true;
        inp.classList.add('border-emerald-400', 'text-emerald-200');
        if ($('tIntroWriteSolved')) $('tIntroWriteSolved').classList.remove('hidden');
        if ($('tIntroPeekBox')) $('tIntroPeekBox').classList.add('hidden');
        sfx.hit(1);
        sfx.speak(e.kana, false, 'ja-JP');
        syncIntroNextState();
      }
    }

    function renderTutorIntroCard() {
      const e = runtime.tutorIntroQueue[runtime.tutorIntroIdx];
      if (!e) {
        const doneCb = runtime.tutorIntroAfter;
        runtime.tutorIntroAfter = null;
        if (typeof doneCb === 'function') doneCb();
        else switchTab('tutor');
        return;
      }

      const phase = runtime.tutorIntroStage;
      const total = runtime.tutorIntroQueue.length;
      const rec = ensureWordStageRec(e);
      if (phase === 1) {
        if (rec.stage === 0) rec.stage = 1;
        rec.seenStage1 = true;
      } else {
        rec.seenStage5 = true;
      }
      persist();

      runtime.introSubStep = 'study';
      runtime.introStepReady = false;
      if ($('tIntroCard')) $('tIntroCard').classList.remove('hidden');
      if ($('tIntroWriteView')) $('tIntroWriteView').classList.add('hidden');
      $('tIntroCounter').textContent = `${runtime.tutorIntroIdx + 1} / ${total}`;
      $('tIntroEmoji').textContent = e.scene || '🇯🇵';
      $('tIntroDe').textContent = e.de;
      $('tIntroEn').textContent = e.en;
      const shownBridge = (phase === 2 && e.kanjiHint) ? e.kanjiHint : (e.bridge || `${e.kana} = ${e.de}`);
      $('tIntroBridge').textContent = shownBridge;

      // Persönliche Notiz nur anzeigen, wenn wirklich eine existiert (Minimalismus!)
      const notePill = $('tIntroNoteBadge');
      if (notePill) {
        const hasNote = Boolean(e.notes && e.notes.trim() && e.notes.trim() !== shownBridge.trim());
        notePill.textContent = hasNote ? `📝 ${e.notes.trim()}` : '';
        notePill.classList.toggle('hidden', !hasNote);
      }

      // Pitch-Accent NUR anzeigen, wenn explizit gesetzt ODER bei relevantem Homophon (z. B. はし)!
      const pitchBadge = $('tIntroPitchBadge');
      if (pitchBadge) {
        const showPitch = Boolean(e.pitch && e.pitch.trim()) || RELEVANT_PITCH_KANA.has(normalizeKana(e.kana));
        if (showPitch && e.pitch) {
          pitchBadge.textContent = `🎵 ${e.pitch}`;
          pitchBadge.classList.remove('hidden');
        } else if (showPitch) {
          pitchBadge.textContent = `🎵 ${t('Achtung Tonhöhe!', 'Watch pitch!')}`;
          pitchBadge.classList.remove('hidden');
        } else {
          pitchBadge.classList.add('hidden');
        }
      }

      // Inline-Edit-Drawer zunächst geschlossen halten & Felder vorbelegen
      const editDrawer = $('tIntroEditDrawer');
      if (editDrawer) editDrawer.classList.add('hidden');
      if ($('tIntroEditBridge')) $('tIntroEditBridge').value = e.bridge || '';
      if ($('tIntroEditKanjiHint')) $('tIntroEditKanjiHint').value = e.kanjiHint || '';
      if ($('tIntroEditNotes')) $('tIntroEditNotes').value = e.notes || '';
      if ($('tIntroEditPitch')) $('tIntroEditPitch').value = e.pitch || '';
      if ($('tIntroEditExampleJp')) $('tIntroEditExampleJp').value = e.exampleJp || '';
      if ($('tIntroEditExampleDe')) $('tIntroEditExampleDe').value = e.exampleDe || '';

      const bridgeBox = $('tIntroBridgeBox');

      if (phase === 1) {
        // Phase 1, Schritt 1: Ruhiges Kana-Bento (offen) -> Schritt 2 klappt Deckel zu zum Schreiben!
        $('tIntroStageBadge').textContent = t('🍱 Neues Wort', '🍱 New Word');
        $('tIntroScriptWrap').classList.remove('hidden');
        $('tIntroKanji').textContent = e.kana;
        $('tIntroKana').textContent = e.romaji || kanaToApproxRomaji(e.kana);
        $('tIntroKanjiBox').classList.add('hidden');
        if (bridgeBox) bridgeBox.classList.remove('hidden');
        sfx.speak(e.kana, false, 'ja-JP');
      } else {
        // Phase 2: 2-Schritt Kanji-Teishoku — Wort direkt vorlesen & Bausteine aufdecken!
        sfx.speak(e.kana, false, 'ja-JP');
        $('tIntroStageBadge').textContent = t('漢 Kanji-Teishoku', '漢 Kanji Teishoku');
        $('tIntroScriptWrap').classList.remove('hidden');
        $('tIntroKanji').textContent = e.kanji || e.kana;
        const readLine = e.readings && e.readings !== e.kana ? `${e.kana} • ${e.readings}` : e.kana;
        $('tIntroKana').textContent = readLine;
        $('tIntroKanjiBox').classList.remove('hidden');

        // Bausteine interaktiv zum schrittweisen Aufdecken rendern!
        const compWrap = $('tIntroComponentsList');
        renderKanjiBreakdownBoxes(e, compWrap, $('tIntroRelatedWrap'), $('tIntroRelatedList'), true);
        const rows = compWrap ? [...compWrap.children] : [];
        if (rows.length > 0) {
          let revealedCount = 0;
          if (bridgeBox) bridgeBox.classList.add('opacity-40');
          rows.forEach((rowEl, idx) => {
            const innerHtml = rowEl.innerHTML;
            const ch = extractKanjiChars(e.kanji)[idx] || '漢';
            rowEl.dataset.revealed = '0';
            rowEl.className = 'bg-indigo-500/15 border-2 border-dashed border-indigo-400/55 rounded-xl px-3 py-2.5 cursor-pointer transition hover:border-indigo-300 active:scale-[0.98]';
            rowEl.innerHTML = `<div class="flex items-center justify-between gap-2"><span class="jp text-2xl font-black text-indigo-200">${escapeHtml(ch)}</span><span class="text-xs font-black text-indigo-300">👆 ${t('Baustein aufdecken', 'Tap to unveil')}</span></div>`;
            rowEl.addEventListener('click', () => {
              if (rowEl.dataset.revealed === '1') return;
              rowEl.dataset.revealed = '1';
              rowEl.className = 'bg-slate-950/85 border border-emerald-400/50 rounded-xl px-3 py-2 space-y-1.5 anim-pop';
              rowEl.innerHTML = innerHtml;
              sfx.keyTick();
              revealedCount++;
              if (revealedCount >= rows.length) {
                runtime.introStepReady = true;
                if (bridgeBox) bridgeBox.classList.remove('opacity-40');
                syncIntroNextState();
              }
            });
          });
        } else {
          runtime.introStepReady = true;
          if (bridgeBox) bridgeBox.classList.remove('opacity-40');
        }
      }

      $('tIntroPrevBtn').classList.toggle('opacity-40', runtime.tutorIntroIdx === 0);
      syncIntroNextState();
      if ($('tIntroCard')) $('tIntroCard').scrollTop = 0;
      updateTutorProgressStrip();
    }

    // ==================== ADAPTIVE ONSEN-AUTOMATIK (BÜNDELT NACH STAND & MIXT SPIELE) ====================
    function classifyOnsenBucket(entry) {
      const st = getWordStageRec(entry);
      const srs = getEntrySrs(entry) || { streak: 0, wrongCount: 0, avgMs: 0 };
      const stage = st.stage || 0;
      const hasKanji = hasDistinctKanji(entry);
      const kanjiIntroduced = Boolean(st.seenStage5) || stage >= 5;

      if (hasKanji) {
        // 1) Kanji noch nie im Tutor vorgestellt -> strikt NUR Kana!
        if (!kanjiIntroduced) return 'kana';
        // 2) Kanji bereits gelernt, aber noch in Phase 2 (stage < 7) oder gerade im Kanji gewackelt -> Kanji-Festigung!
        if (stage < 7 || (srs.streak === 0 && (srs.wrongCount || 0) >= 1)) return 'kanji';
        // 3) Phase 3 erreicht & im Kern sicher -> Mix (Kanji + Kana + Bedeutung auf Tempo)!
        return 'speed';
      }

      // Wörter OHNE eigenes Kanji (reine Kana-Wörter):
      // Solange noch frisch/unsicher -> ruhiges Kana-Training; ab Phase 2/3 oder Serie >= 2 -> Mix!
      if (stage < 5 && (srs.streak || 0) < 2) return 'kana';
      return 'speed';
    }

    function getOnsenBucketMeta(bucket) {
      if (bucket === 'kana') return { icon: '🌱', de: 'Kana', en: 'Kana', cls: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300' };
      if (bucket === 'kanji') return { icon: '漢', de: 'Kanji', en: 'Kanji', cls: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300' };
      return { icon: '⚡', de: 'Mix', en: 'Mix', cls: 'bg-amber-500/15 border-amber-400/40 text-amber-300' };
    }

    function buildOnsenAutoQueue(dueEntries) {
      const grouped = { kana: [], kanji: [], speed: [] };
      const ranked = [...(dueEntries || [])].sort((a, b) => {
        const sa = getEntrySrs(a) || { streak: 0, wrongCount: 0, dueAt: 0 };
        const sb = getEntrySrs(b) || { streak: 0, wrongCount: 0, dueAt: 0 };
        const confA = getTopConfusionPartnerIds(a.id).length > 0 ? 25 : 0;
        const confB = getTopConfusionPartnerIds(b.id).length > 0 ? 25 : 0;
        const scoreA = (sa.streak === 0 ? 100 : 0) + (sa.wrongCount || 0) * 15 + confA;
        const scoreB = (sb.streak === 0 ? 100 : 0) + (sb.wrongCount || 0) * 15 + confB;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (sa.dueAt || 0) - (sb.dueAt || 0);
      });
      ranked.forEach(e => grouped[classifyOnsenBucket(e)].push(e));

      // Erzfeind-Paare gezielt zusammen in den Kanji/Speed-Batch ziehen, damit man sie direkt gegeneinander übt!
      const allMap = new Map(getAllEntries().map(e => [e.id, e]));
      const enrichWithNemesis = (list, maxLen = 8) => {
        const out = [];
        const seen = new Set();
        for (const e of list) {
          if (out.length >= maxLen) break;
          if (seen.has(e.id)) continue;
          seen.add(e.id);
          out.push(e);
          const partners = getTopConfusionPartnerIds(e.id);
          if (partners.length > 0 && out.length < maxLen) {
            const pEntry = allMap.get(partners[0]);
            if (pEntry && !seen.has(pEntry.id) && isEntryIntroduced(pEntry)) {
              seen.add(pEntry.id);
              out.push(pEntry);
            }
          }
        }
        return out;
      };

      const queue = [];
      const order = ['kana', 'kanji', 'speed'];
      order.forEach(bucket => {
        const list = grouped[bucket];
        if (!list.length) return;
        const batch = bucket === 'kana' ? list.slice(0, 8) : enrichWithNemesis(list, 8);
        const rot = runtime.onsenGameRot[bucket] || 0;
        let choices;
        if (bucket === 'kana') {
          choices = batch.length >= 3
            ? ['p1_koi', 'p1_bamboo', 'p1_match', 'p1_bingo', 'p1_write_2']
            : ['p1_bamboo', 'p1_write_2'];
        } else if (bucket === 'kanji') {
          const hasForge = batch.filter(hasForgeableKanji).length >= 2;
          choices = batch.length >= 3
            ? (hasForge ? ['p2_sumo', 'p2_forge', 'p2_kana_kanji', 'onsen_izakaya'] : ['p2_sumo', 'p2_kana_kanji', 'onsen_izakaya'])
            : ['p2_sumo', 'p2_kanji_meaning'];
        } else {
          choices = batch.length >= 3
            ? ['p3_shinkansen', 'onsen_izakaya', 'p3_kanji_catch', 'p3_meteor']
            : ['p3_meteor', 'p3_shinkansen'];
        }
        const stepId = choices[rot % choices.length];
        runtime.onsenGameRot[bucket] = rot + 1;
        const phase = bucket === 'kana' ? 1 : (bucket === 'kanji' ? 2 : 3);
        queue.push({ bucket, stepId, phase, entries: batch });
      });
      return queue;
    }

    function launchOnsenAutoStep(stepIdx) {
      const queue = runtime.onsenQueue || [];
      if (!queue.length || stepIdx >= queue.length) {
        const rest = getDueEntries();
        if (rest.length > 0) {
          startOnsenAutoSession();
          return;
        }
        runtime.tutorContext = null;
        switchTab('tutor');
        triggerFeedback(true, t('✨ Onsen komplett geleert!', '✨ Onsen completely cleared!'));
        return;
      }

      const item = queue[stepIdx];
      // Filtere Wörter heraus, die evtl. gerade schon abgehakt wurden, falls man eine Runde wiederholt
      const dueIds = new Set(getDueEntries().map(e => e.id));
      const freshEntries = item.entries.filter(e => dueIds.has(e.id));
      const pool = freshEntries.length > 0 ? freshEntries : item.entries;
      const allIntro = getAllEntries();
      const langPrompt = store.settings.lang === 'en' ? 'en' : 'de';
      const meta = getOnsenBucketMeta(item.bucket);
      const lists = [...new Set(pool.map(e => e.list).filter(Boolean))];
      runtime.cfg.source = 'due_only';

      const baseCtx = {
        isOnsenAuto: true,
        lists,
        key: '__ONSEN__',
        label: `♨️ Onsen (${meta.icon} ${store.settings.lang === 'en' ? meta.en : meta.de})`,
        blockIdx: 0,
        totalBlocks: 1,
        stepIdx,
        totalSteps: queue.length,
        stepId: item.stepId,
        phase: item.phase,
        stage: item.phase === 3 ? 7 : (item.phase === 2 ? 5 : 1),
        isGrandFinale: false,
        blockEntries: pool,
        poolEntries: pool,
        introducedEntries: allIntro,
        stepCompleted: false,
        overrides: {}
      };

      const startNow = () => {
        const sid = item.stepId;
        if (sid === 'p1_match') {
          runtime.tutorContext = { ...baseCtx, overrides: { memoryVariant: 'kana_meaning', memoryPairs: Math.min(8, pool.length), jpDisplay: 'kana', promptDisplay: langPrompt } };
          launchMemory(lists);
        } else if (sid === 'p1_koi') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'kana', promptDisplay: langPrompt, difficulty: 'easy' } };
          launchKoi(lists);
        } else if (sid === 'p1_bamboo') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'kana', promptDisplay: langPrompt, difficulty: 'easy' } };
          launchBamboo(lists);
        } else if (sid === 'p1_bingo') {
          runtime.tutorContext = { ...baseCtx, overrides: { bingoFullBoard: true, bingoRule: 'classic', bingoMode: 'both', jpDisplay: 'kana', promptDisplay: langPrompt } };
          launchBingo(lists);
        } else if (sid === 'p1_write_2') {
          runtime.tutorContext = { ...baseCtx, overrides: { snapMode: 'visual', jpDisplay: 'kana', promptDisplay: langPrompt, noTimer: true, exactQueue: true, requireCleanWrite: true } };
          launchSnap(lists);
        } else if (sid === 'p1_meteor_kana') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'kana', promptDisplay: langPrompt, meteorSpeed: 0.78, meteorProgression: 'constant', difficulty: 'easy', goalCount: Math.min(8, pool.length) } };
          launchMeteor(lists);
        } else if (sid === 'p2_kana_kanji') {
          runtime.tutorContext = { ...baseCtx, overrides: { memoryVariant: 'kana_kanji', memoryPairs: Math.min(8, pool.length), jpDisplay: 'both', silentPrompt: true } };
          launchMemory(lists);
        } else if (sid === 'p2_sumo') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'kanji', promptDisplay: langPrompt } };
          launchSumo(lists);
        } else if (sid === 'p2_forge') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'kanji', promptDisplay: langPrompt } };
          if (typeof launchKanjiForge === 'function') launchKanjiForge(lists);
          else launchSumo(lists);
        } else if (sid === 'onsen_izakaya') {
          const izJp = item.bucket === 'kana' ? 'kana' : 'kanji';
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: izJp, promptDisplay: langPrompt } };
          if (typeof launchIzakaya === 'function') launchIzakaya(lists);
          else launchSumo(lists);
        } else if (sid === 'p2_kanji_meaning') {
          runtime.tutorContext = { ...baseCtx, overrides: { snapMode: 'reverse', jpDisplay: 'kanji', promptDisplay: langPrompt, noTimer: true, exactQueue: true } };
          launchSnap(lists);
        } else if (sid === 'p3_shinkansen') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'kanji', shinkansenMix: true, promptDisplay: langPrompt, shinTimer: true, difficulty: 'medium' } };
          launchShinkansen(lists);
        } else if (sid === 'p3_kanji_catch') {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'both', promptDisplay: langPrompt, kanjiSpeed: 0, difficulty: 'medium', goalCount: Math.min(8, pool.length) } };
          launchKanjiCatch(lists);
        } else {
          runtime.tutorContext = { ...baseCtx, overrides: { jpDisplay: 'both', promptDisplay: langPrompt, meteorMixed: true, meteorSpeed: 0.92, meteorProgression: 'accelerating', difficulty: 'medium', goalCount: Math.min(8, pool.length) } };
          launchMeteor(lists);
        }
      };

      runtime.tutorContext = baseCtx;
      const briefSub = `${meta.icon} ${pool.length} ${t(pool.length === 1 ? 'Wort' : 'Wörter', pool.length === 1 ? 'word' : 'words')} · 1,25× Koban`;
      showTutorGameBrief(item.stepId, briefSub, startNow);
    }

    function startOnsenAutoSession() {
      const due = getDueEntries();
      if (due.length === 0) {
        triggerFeedback(true, t('✨ Keine Wörter im Onsen fällig!', '✨ No words due in Onsen!'));
        return;
      }
      runtime.onsenQueue = buildOnsenAutoQueue(due);
      launchOnsenAutoStep(0);
    }

    function advanceCurrentTutorSession() {
      if (runtime.tutorContext && runtime.tutorContext.isOnsenAuto) {
        launchOnsenAutoStep((runtime.tutorContext.stepIdx || 0) + 1);
        return;
      }
      if (!runtime.tutorContext || !runtime.tutorContext.lists || runtime.tutorContext.lists.length === 0) {
        switchTab('tutor');
        return;
      }
      startTutorSession(runtime.tutorContext.lists, null);
    }

    function renderTutorRankings() {
      const box = $('tutorRankingList');
      if (!box) return;
      box.innerHTML = '';

      const rows = [];
      const recs = store.listRecords || {};
      Object.entries(recs).forEach(([name, r]) => {
        if (!r || !r.bestRating) return;
        const listExists = store.lists.includes(name);
        const pct = listExists ? computeMasteryPct(getEntriesForList(name)) : 0;
        const trophy = listExists ? getTrophyForPct(pct).icon : '🏆';
        rows.push({
          key: name,
          label: name,
          rating: r.bestRating,
          speed: r.bestSpeedMs ? `${(r.bestSpeedMs / 1000).toFixed(1)}s` : '',
          trophy,
          isSrs: false,
          playable: listExists
        });
      });

      const srs = store.srsStats || {};
      if (srs.bestRating > 0) {
        rows.push({
          key: '__SRS__',
          label: t('♨️ Onsen-Stapel (1,25× 🪙)', '♨️ Onsen Stack (1.25× 🪙)'),
          rating: srs.bestRating || 0,
          speed: srs.clearedTotal ? `${srs.clearedTotal} ✓` : '',
          trophy: '⚡',
          isSrs: true,
          playable: true
        });
      }

      rows.sort((a, b) => b.rating - a.rating);
      if ($('rankingModalTitle')) $('rankingModalTitle').textContent = t('Bestleistungen & Erfolge', 'Records & Achievements');
      if ($('rankingModalSub')) $('rankingModalSub').textContent = t('Qualität, Ruhetage & echte Ninja-Meilensteine', 'Quality, Rest Passes & real Ninja milestones');
      if ($('rankingModalStreak')) $('rankingModalStreak').textContent = `🔥 ${store.dailyStreak || 0}`;
      if ($('rankingModalKoban')) $('rankingModalKoban').textContent = `🪙 ${typeof getKobanBalance === 'function' ? getKobanBalance() : (store.totalXp || 0)}`;
      if ($('rankingModalTrophies')) $('rankingModalTrophies').textContent = `👹 ${countMasteredLists()}`;
      if ($('rankingModalTrophiesLbl')) $('rankingModalTrophiesLbl').textContent = t('Gemeistert', 'Mastered');
      if ($('rankingModalSoon')) $('rankingModalSoon').textContent = t('👥 Mitglieder-Rangliste folgt bald!', '👥 Member leaderboard coming soon!');

      // 🍵 Onsen-Ruhetage anzeigen
      if ($('rankingRestPassCount')) $('rankingRestPassCount').textContent = `${store.restPasses || 0} / 3 🍵`;

      // 🏅 Echte Ninja-Achievements rendern
      const achWrap = $('rankingAchievementsWrap');
      if (achWrap) {
        const isEn = store.settings && store.settings.lang === 'en';
        achWrap.innerHTML = NINJA_ACHIEVEMENTS.map(a => {
          const got = Boolean(store.achievements && store.achievements[a.id]);
          return `
            <div class="rounded-xl p-2.5 border ${got ? 'bg-amber-500/15 border-amber-400/50' : 'bg-slate-950/70 border-slate-800 opacity-65'}">
              <div class="flex items-center justify-between gap-1">
                <span class="text-base leading-none">${a.icon}</span>
                <span class="text-[9px] font-black ${got ? 'text-emerald-300' : 'text-amber-300/80'}">${got ? '✓' : `+${a.rewardKoban}🪙`}</span>
              </div>
              <div class="text-[11px] font-black ${got ? 'text-white' : 'text-slate-300'} mt-1 leading-tight">${escapeHtml(isEn ? a.en : a.de)}</div>
              <div class="text-[9px] font-semibold text-slate-400 mt-0.5 leading-snug">${escapeHtml(isEn ? a.descEn : a.descDe)}</div>
            </div>
          `;
        }).join('');
      }

      if (rows.length === 0) {
        box.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">${t('Spiele eine Runde, um Rekorde zu sammeln 🏆', 'Play a round to start setting records 🏆')}</div>`;
        return;
      }

      const medals = ['🥇', '🥈', '🥉'];
      rows.slice(0, 12).forEach((r, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `w-full rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
          r.isSrs
            ? 'bg-amber-500/10 border-amber-400/35 hover:border-amber-300'
            : 'bg-slate-950/80 border-slate-800 hover:border-cyan-400/50'
        }`;
        const rankBadge = idx < 3 && r.rating > 0 ? medals[idx] : `#${idx + 1}`;
        btn.innerHTML = `
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-xs font-black w-5 text-center shrink-0">${rankBadge}</span>
            <span class="text-sm shrink-0">${r.trophy}</span>
            <span class="text-xs font-bold ${r.isSrs ? 'text-amber-200' : 'text-white'} truncate">${escapeHtml(r.label)}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0 text-xs font-black tabular-nums">
            ${r.speed ? `<span class="text-[10px] font-bold text-slate-400">${escapeHtml(r.speed)}</span>` : ''}
            <span class="${r.isSrs ? 'text-amber-300' : 'text-cyan-300'}">${r.rating > 0 ? `${r.rating} ★` : t('Spielen →', 'Play →')}</span>
          </div>
        `;
        btn.addEventListener('click', () => {
          if ($('rankingModal')) $('rankingModal').classList.add('hidden');
          if (r.isSrs) switchTab('repeat');
          else if (r.playable) startTutorSession([r.key], null);
        });
        box.appendChild(btn);
      });
    }

    function renderTutorTab() {
      updateRepeatBadges();
      runAutoBackupCheck();
      syncSelectedListsWithActive();
      const activeLists = getActiveListNames();
      const selected = runtime.tutorSelectedLists;
      const container = $('tutorLessonsList');
      container.innerHTML = '';

      if ($('tutorStreakBadge')) $('tutorStreakBadge').textContent = `🔥 ${store.dailyStreak || 0}`;
      if ($('tutorXpBadge')) $('tutorXpBadge').textContent = `🪙 ${typeof getKobanBalance === 'function' ? getKobanBalance() : (store.totalXp || 0)}`;
      if ($('tutorTrophiesBadge')) $('tutorTrophiesBadge').textContent = `👹 ${countMasteredLists()}`;

      const multiRow = $('tutorMultiListRow');
      const selectAllBtn = $('tutorSelectAllActiveBtn');
      const selectNoneBtn = $('tutorSelectNoneActiveBtn');
      const hasMultiple = activeLists.length > 1;
      multiRow.classList.toggle('hidden', !hasMultiple);

      const allSelected = activeLists.length > 0 && selected.length === activeLists.length;
      const noneSelected = selected.length === 0;
      if ($('tutorListCountTag')) $('tutorListCountTag').textContent = `${selected.length}/${activeLists.length}`;
      if (selectAllBtn) {
        selectAllBtn.textContent = allSelected ? t('✓ Alle', '✓ All') : t('Alle', 'All');
        selectAllBtn.className = `px-2.5 py-1 rounded-xl border text-[11px] font-black cursor-pointer ${
          allSelected ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-300'
        }`;
      }
      if (selectNoneBtn) {
        selectNoneBtn.textContent = noneSelected ? t('✓ Keine', '✓ None') : t('Keine', 'None');
        selectNoneBtn.className = `px-2.5 py-1 rounded-xl border text-[11px] font-black cursor-pointer ${
          noneSelected ? 'bg-rose-500/20 border-rose-400/50 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-300'
        }`;
      }

      if (typeof renderDojoSanctuary === 'function') renderDojoSanctuary();
      if (activeLists.length === 0) {
        $('tutorOverallProgress').textContent = '0%';
        $('tutorHeroProgressBar').style.width = '0%';
        $('tutorHeroTrophyPill').textContent = '📚';
        $('tutorHeroTrophyPill').className = 'px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900 text-slate-300 text-[11px] font-black';
        $('tutorHeroTitle').textContent = t('Keine Liste aktiv', 'No active list');
        $('tutorHeroSub').textContent = '0/0';
        $('tutorHeroActionBtn').textContent = '📜 ▶';
        $('tutorHeroActionBtn').onclick = () => switchTab('decks');
        renderTutorRankings();
        return;
      }

      if (selected.length === 0) {
        $('tutorOverallProgress').textContent = '0%';
        $('tutorHeroProgressBar').style.width = '0%';
        $('tutorHeroTrophyPill').textContent = '📜';
        $('tutorHeroTrophyPill').className = 'px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900 text-slate-300 text-xs font-black shrink-0';
        $('tutorHeroTitle').textContent = t('Liste wählen', 'Pick a list');
        $('tutorHeroSub').textContent = `0/${activeLists.length}`;
        $('tutorHeroActionBtn').textContent = '🥷 ▶';
        $('tutorHeroActionBtn').onclick = () => triggerFeedback(false, t('Bitte mindestens 1 Liste wählen', 'Pick at least 1 list'));
      } else {
        const selEntries = getEntriesForLists(selected);
        const tKey = tutorKeyForLists(selected);
        const blocks = splitIntoBalancedBlocks(selEntries);
        const prog = store.tutorProgress && store.tutorProgress[tKey] ? store.tutorProgress[tKey] : null;
        const curBlockIdx = prog ? Math.min(blocks.length - 1, prog.blockIdx || 0) : 0;
        const curBlockSteps = blocks[curBlockIdx] ? getStepsForTutorBlock(blocks[curBlockIdx], curBlockIdx).length : 1;
        const curStepNum = prog ? Math.min(curBlockSteps, (prog.stepIdx || 0) + 1) : 1;
        const pct = computeMasteryPct(selEntries, tKey);
        const trophy = getTrophyForPct(pct);
        const selLabel = formatListsLabel(selected);

        $('tutorOverallProgress').textContent = `${pct}%`;
        $('tutorHeroProgressBar').style.width = `${pct}%`;
        $('tutorHeroTrophyPill').textContent = trophy.icon;
        $('tutorHeroTrophyPill').className = `px-2 py-0.5 rounded-full border text-xs font-black shrink-0 ${trophy.cls}`;
        $('tutorHeroTitle').textContent = selLabel;
        $('tutorHeroSub').textContent = blocks.length > 1
          ? `${curBlockIdx + 1}/${blocks.length} · ${curStepNum}/${curBlockSteps}`
          : `${curStepNum}/${curBlockSteps}`;
        $('tutorHeroActionBtn').textContent = '🥷 ▶';
        $('tutorHeroActionBtn').onclick = () => startTutorSession(selected, null);
      }

      // Kompakte Listen-Pills NUR wenn 2+ Listen aktiv sind (sonst keine Dopplung!)
      if (hasMultiple) {
        activeLists.forEach(listName => {
          const items = getEntriesForList(listName);
          const listTrophy = getTrophyForPct(computeMasteryPct(items));
          const isChecked = selected.includes(listName);

          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = `px-2.5 py-1 rounded-xl border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition ${
            isChecked
              ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
          }`;
          pill.innerHTML = `<span>${isChecked ? '☑' : '☐'}</span><span>${listTrophy.icon}</span><span class="truncate max-w-[140px]">${escapeHtml(listName)}</span>`;
          pill.addEventListener('click', () => {
            if (runtime.tutorSelectedLists.includes(listName)) {
              runtime.tutorSelectedLists = runtime.tutorSelectedLists.filter(x => x !== listName);
              runtime.tutorSelectionCleared = runtime.tutorSelectedLists.length === 0;
            } else {
              runtime.tutorSelectionCleared = false;
              runtime.tutorSelectedLists.push(listName);
            }
            renderTutorTab();
          });
          container.appendChild(pill);
        });
      }

      renderTutorRankings();
    }

