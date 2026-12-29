(function (global) {
  'use strict';

  const SCORE_CORRECT = 10;
  const SCORE_WRONG = -5;
  const SCORE_MIN = 0;
  const FEEDBACK_DELAY_MS = 680;

  // ====== 零外部依賴離線音效合成器（Web Audio API） ======
  const SoundFX = (function () {
    let ctx = null;
    let enabled = true;

    function ensureCtx() {
      if (!enabled) return null;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function tone(freq, duration, type, volume, startOffset) {
      const c = ensureCtx();
      if (!c) return;
      const now = c.currentTime + (startOffset || 0);
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume || 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    return {
      isEnabled: function () { return enabled; },
      toggle: function () { enabled = !enabled; return enabled; },
      playCorrect: function () {
        tone(587.33, 0.09, 'triangle', 0.14, 0);
        tone(880, 0.16, 'triangle', 0.15, 0.07);
      },
      playWrong: function () {
        tone(210, 0.14, 'sawtooth', 0.12, 0);
        tone(155, 0.18, 'sawtooth', 0.11, 0.09);
      },
      playTimeout: function () {
        tone(330, 0.1, 'square', 0.08, 0);
        tone(262, 0.16, 'square', 0.08, 0.1);
      },
      playTick: function () {
        tone(760, 0.05, 'sine', 0.08, 0);
      },
      playFinish: function () {
        tone(523.25, 0.12, 'triangle', 0.15, 0);
        tone(659.25, 0.12, 'triangle', 0.15, 0.11);
        tone(783.99, 0.14, 'triangle', 0.16, 0.22);
        tone(1046.5, 0.32, 'triangle', 0.18, 0.34);
      }
    };
  })();

  // ====== 遊戲設定與狀態 ======
  const STORAGE_MODE_KEY = 'periodic_battle_display_mode';
  const STORAGE_TABLET_LAYOUT_KEY = 'periodic_battle_tablet_layout';

  function detectInitialDisplayMode() {
    try {
      const params = new URLSearchParams(global.location && global.location.search || '');
      const urlMode = params.get('mode');
      if (urlMode === 'bigscreen' || urlMode === 'tablet') return urlMode;
    } catch (e) {}
    try {
      const saved = global.localStorage && global.localStorage.getItem(STORAGE_MODE_KEY);
      if (saved === 'bigscreen' || saved === 'tablet') return saved;
    } catch (e) {}
    return (global.innerWidth && global.innerWidth <= 1180) ? 'tablet' : 'bigscreen';
  }

  function detectInitialTabletLayout() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(STORAGE_TABLET_LAYOUT_KEY);
      if (saved === 'side-by-side' || saved === 'face-to-face') return saved;
    } catch (e) {}
    return 'side-by-side';
  }

  const config = {
    displayMode: detectInitialDisplayMode(), // 'bigscreen' | 'tablet'
    tabletLayout: detectInitialTabletLayout(), // 'side-by-side' | 'face-to-face'
    difficulty: 'easy', // 'easy' | 'medium' | 'hard'
    duration: 90,
    questionLimit: 8,
    leftName: '元素藍隊',
    rightName: '元素橘隊'
  };

  function createEmptyTeamState(side) {
    return {
      side: side,
      score: 0,
      combo: 0,
      maxCombo: 0,
      correct: 0,
      wrong: 0,
      timeout: 0,
      deck: [],
      deckIndex: 0,
      currentQuestion: null,
      locked: true,
      qRemainingMs: config.questionLimit * 1000,
      nextTimerId: null
    };
  }

  const state = {
    running: false,
    paused: false,
    mainRemainingMs: config.duration * 1000,
    lastTickTime: 0,
    lastWholeSecond: config.duration,
    rafId: null,
    mistakes: [],
    wrongElementSummaries: [],
    activeReviewTab: 'elements',
    activeElementFilter: 'all',
    teams: {
      left: createEmptyTeamState('left'),
      right: createEmptyTeamState('right')
    }
  };

  // ====== DOM 參照 ======
  const $ = function (id) { return document.getElementById(id); };
  const dom = {
    setupModal: $('setup-modal'),
    pauseModal: $('pause-modal'),
    resultModal: $('result-modal'),
    resultModalTitle: $('result-modal-title'),
    difficultyHudPill: $('difficulty-hud-pill'),
    rulesSummary: $('rules-summary'),
    mainTimerBox: $('main-timer-box'),
    mainTimerValue: $('main-timer-value'),
    btnModeToggle: $('btn-mode-toggle'),
    btnTabletLayout: $('btn-tablet-layout'),
    tabletLayoutSubpanel: $('tablet-layout-subpanel'),
    btnPause: $('btn-pause'),
    btnSound: $('btn-sound'),
    btnFullscreen: $('btn-fullscreen'),
    btnSetup: $('btn-setup'),
    btnStartMatch: $('btn-start-match'),
    btnResume: $('btn-resume'),
    btnPauseToSetup: $('btn-pause-to-setup'),
    btnRematch: $('btn-rematch'),
    btnResultSetup: $('btn-result-setup'),
    inputLeftName: $('input-left-name'),
    inputRightName: $('input-right-name'),
    winnerBanner: $('winner-banner'),
    tabElements: $('tab-elements'),
    tabDetails: $('tab-details'),
    elementFilterBar: $('element-filter-bar'),
    filterLeftBtn: $('filter-left-btn'),
    filterRightBtn: $('filter-right-btn'),
    wrongElementsPanel: $('wrong-elements-panel'),
    wrongElementsGrid: $('wrong-elements-grid'),
    mistakeList: $('mistake-list'),
    teams: {
      left: {
        name: $('left-team-name'),
        score: $('left-score'),
        combo: $('left-combo'),
        qCounter: $('left-q-counter'),
        tierBadge: $('left-tier-badge'),
        qTimerText: $('left-q-timer-text'),
        qTimerFill: $('left-q-timer-fill'),
        cardBody: $('left-card-body'),
        promptType: $('left-prompt-type'),
        promptMain: $('left-prompt-main'),
        promptTraits: $('left-prompt-traits'),
        promptSub: $('left-prompt-sub'),
        feedback: $('left-feedback'),
        options: $('left-options'),
        resName: $('res-left-name'),
        resScore: $('res-left-score'),
        resCorrect: $('res-left-correct'),
        resWrong: $('res-left-wrong'),
        resTimeout: $('res-left-timeout'),
        resAcc: $('res-left-acc')
      },
      right: {
        name: $('right-team-name'),
        score: $('right-score'),
        combo: $('right-combo'),
        qCounter: $('right-q-counter'),
        tierBadge: $('right-tier-badge'),
        qTimerText: $('right-q-timer-text'),
        qTimerFill: $('right-q-timer-fill'),
        cardBody: $('right-card-body'),
        promptType: $('right-prompt-type'),
        promptMain: $('right-prompt-main'),
        promptTraits: $('right-prompt-traits'),
        promptSub: $('right-prompt-sub'),
        feedback: $('right-feedback'),
        options: $('right-options'),
        resName: $('res-right-name'),
        resScore: $('res-right-score'),
        resCorrect: $('res-right-correct'),
        resWrong: $('res-right-wrong'),
        resTimeout: $('res-right-timeout'),
        resAcc: $('res-right-acc')
      }
    }
  };

  function applyDisplayMode() {
    document.body.dataset.mode = config.displayMode;
    document.body.dataset.tabletLayout = config.tabletLayout;

    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_MODE_KEY, config.displayMode);
        global.localStorage.setItem(STORAGE_TABLET_LAYOUT_KEY, config.tabletLayout);
      }
    } catch (e) {}

    const isTablet = config.displayMode === 'tablet';
    if (dom.btnModeToggle) {
      dom.btnModeToggle.textContent = isTablet ? '📱 平板版' : '🖥️ 大屏版';
      dom.btnModeToggle.title = isTablet ? '目前為平板使用版（點擊切換大屏版）' : '目前為大屏使用版（點擊切換平板版）';
    }
    if (dom.btnTabletLayout) {
      dom.btnTabletLayout.classList.toggle('is-hidden', !isTablet);
      dom.btnTabletLayout.textContent = config.tabletLayout === 'face-to-face' ? '🔄 面對面' : '👥 並排';
    }
    if (dom.tabletLayoutSubpanel) {
      dom.tabletLayoutSubpanel.classList.toggle('is-hidden', !isTablet);
    }

    document.querySelectorAll('.mode-grid .mode-card-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.value === config.displayMode);
    });
    document.querySelectorAll('[data-setting="tabletLayout"] .seg-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.value === config.tabletLayout);
    });

    updateRulesPreview();
  }

  function updateRulesPreview() {
    const meta = global.PeriodicData.DIFFICULTY_META[config.difficulty] || global.PeriodicData.DIFFICULTY_META.easy;
    const modeDesc = config.displayMode === 'tablet'
      ? ('📱 平板使用版（' + (config.tabletLayout === 'face-to-face' ? '面對面 180° 對坐' : '左右並排 2×2 觸控格') + '）')
      : '🖥️ 大屏使用版（左右四欄對稱大螢幕觸控）';
    dom.rulesSummary.innerHTML =
      '<strong>使用版本：</strong>' + modeDesc + '<br>' +
      '<strong>目前難度（' + meta.badge + '）：</strong>' + meta.summary + '<br>' +
      '<strong>計分與規則：</strong>兩隊題庫相同但各自獨立洗牌；答對 <strong>+10 分</strong>、答錯 <strong>-5 分</strong>（最低維持 <strong>0 分</strong>），單題逾時記 <strong>0 分</strong>並強制換題。';
  }

  // ====== 清除所有排程與動畫幀 ======
  function clearAllTimers() {
    if (state.rafId !== null) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    ['left', 'right'].forEach(function (side) {
      const t = state.teams[side];
      if (t.nextTimerId !== null) {
        clearTimeout(t.nextTimerId);
        t.nextTimerId = null;
      }
    });
  }

  // ====== HUD 更新 ======
  function updateTeamHUD(side) {
    const t = state.teams[side];
    const d = dom.teams[side];
    d.score.textContent = String(t.score);
    if (t.combo >= 2) {
      d.combo.textContent = '🔥 ' + t.combo + ' 連擊';
      d.combo.classList.add('is-visible');
    } else {
      d.combo.classList.remove('is-visible');
    }
  }

  function updateMainTimerUI() {
    const sec = Math.max(0, Math.ceil(state.mainRemainingMs / 1000));
    dom.mainTimerValue.textContent = String(sec);
    if (sec <= 10 && state.running) {
      dom.mainTimerBox.classList.add('is-danger');
    } else {
      dom.mainTimerBox.classList.remove('is-danger');
    }
    if (state.running && sec <= 5 && sec > 0 && sec !== state.lastWholeSecond) {
      SoundFX.playTick();
    }
    state.lastWholeSecond = sec;
  }

  function updateQuestionTimerUI(side) {
    const t = state.teams[side];
    const d = dom.teams[side];
    const limitMs = config.questionLimit * 1000;
    const clamped = Math.max(0, t.qRemainingMs);
    const pct = Math.max(0, Math.min(100, (clamped / limitMs) * 100));
    d.qTimerText.textContent = (clamped / 1000).toFixed(1) + 's';
    d.qTimerFill.style.width = pct.toFixed(1) + '%';
    if (clamped <= 2500) {
      d.qTimerFill.classList.add('is-urgent');
    } else {
      d.qTimerFill.classList.remove('is-urgent');
    }
  }

  // ====== 載入各隊下一題 ======
  function loadNextQuestion(side) {
    const t = state.teams[side];
    const d = dom.teams[side];

    if (t.deckIndex >= t.deck.length) {
      const reshuffled = t.deck.slice();
      for (let i = reshuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = reshuffled[i];
        reshuffled[i] = reshuffled[j];
        reshuffled[j] = tmp;
      }
      t.deck = reshuffled.map(global.PeriodicData.cloneQuestionWithShuffledOptions);
      t.deckIndex = 0;
    }

    const q = t.deck[t.deckIndex];
    t.deckIndex += 1;
    t.currentQuestion = q;
    t.locked = false;
    t.qRemainingMs = config.questionLimit * 1000;

    const totalDone = t.correct + t.wrong + t.timeout + 1;
    d.qCounter.textContent = '第 ' + totalDone + ' 題';

    d.tierBadge.classList.remove('is-uncommon', 'is-group');
    if (q.tier === 'group') {
      d.tierBadge.textContent = q.isOddOut ? '找不同族' : '族共同特性';
      d.tierBadge.classList.add('is-group');
    } else if (q.tier === 'uncommon') {
      d.tierBadge.textContent = '進階元素';
      d.tierBadge.classList.add('is-uncommon');
    } else {
      d.tierBadge.textContent = '常見元素';
    }

    // 題卡視覺模式（一般大字 / 中階精簡大字特性 / 困難版條列族特性 / 找不同族警示框）
    d.cardBody.classList.toggle('is-odd-card', Boolean(q.isOddOut));
    d.promptType.textContent = q.promptTypeLabel;
    d.promptType.classList.toggle('is-odd-out', Boolean(q.isOddOut));

    d.promptMain.classList.remove('is-prop', 'is-group-title', 'is-hidden');
    if (q.promptMain) {
      d.promptMain.textContent = q.promptMain;
      if (q.isPropPrompt) {
        d.promptMain.classList.add('is-prop');
      } else if (q.isOddOut || q.qType === 'group_to_group_prop') {
        d.promptMain.classList.add('is-group-title');
      }
    } else {
      d.promptMain.textContent = '';
      d.promptMain.classList.add('is-hidden');
    }

    // 困難版條列族共同特性
    d.promptTraits.innerHTML = '';
    if (Array.isArray(q.promptTraits) && q.promptTraits.length > 0) {
      q.promptTraits.forEach(function (line) {
        const li = document.createElement('li');
        li.textContent = line;
        d.promptTraits.appendChild(li);
      });
      d.promptTraits.classList.remove('is-hidden');
    } else {
      d.promptTraits.classList.add('is-hidden');
    }

    d.promptSub.textContent = q.promptSub;
    d.promptSub.classList.toggle('is-odd-hint', Boolean(q.isOddOut));

    d.feedback.className = 'feedback-banner';
    d.feedback.textContent = q.isOddOut ? '選出唯一「不同族」的元素' : '請選出正確答案';

    d.options.innerHTML = '';
    q.options.forEach(function (opt, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'opt-btn';
      btn.dataset.index = String(idx);

      const lbl = document.createElement('span');
      lbl.className = 'opt-label' + (opt.isLongText ? ' is-long' : '');
      lbl.textContent = opt.label;
      btn.appendChild(lbl);

      if (opt.subLabel) {
        const sub = document.createElement('span');
        sub.className = 'opt-sub';
        sub.textContent = opt.subLabel;
        btn.appendChild(sub);
      }

      btn.addEventListener('pointerdown', function (ev) {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        ev.preventDefault();
        handleAnswer(side, idx);
      });

      d.options.appendChild(btn);
    });

    updateQuestionTimerUI(side);
  }

  // ====== 錯題／逾時紀錄 ======
  function recordMistake(side, q, reason) {
    const promptDisplay = q.promptMain
      ? q.promptMain
      : (Array.isArray(q.promptTraits) ? q.promptTraits.join('／') : '');

    state.mistakes.push({
      side: side,
      teamName: side === 'left' ? config.leftName : config.rightName,
      reason: reason,
      summaryKind: q.summaryKind || 'element',
      summaryKey: q.summaryKey || q.elementSymbol,
      elementSymbol: q.elementSymbol,
      elementZh: q.elementZh,
      elementEn: q.elementEn,
      elementAtomicNumber: q.elementAtomicNumber,
      elementAtomicMass: q.elementAtomicMass,
      elementGroup: q.elementGroup,
      tier: q.tier,
      qType: q.qType,
      promptType: q.promptTypeLabel,
      promptMain: promptDisplay,
      answerDisplay: q.answerDisplay,
      elementSummary: q.elementSummary,
      elementProperties: q.elementProperties
    });
  }

  // ====== 彙整兩隊所有錯誤元素（與困難版族別）總結 ======
  function buildWrongElementsSummary() {
    const map = {};

    state.mistakes.forEach(function (m) {
      const key = m.summaryKey || m.elementSymbol;
      if (!map[key]) {
        map[key] = {
          summaryKind: m.summaryKind || 'element',
          symbol: m.elementSymbol,
          zhName: m.elementZh,
          enName: m.elementEn,
          atomicNumber: m.elementAtomicNumber,
          atomicMass: m.elementAtomicMass,
          group: m.elementGroup,
          tier: m.tier,
          properties: m.elementProperties,
          leftWrong: 0,
          leftTimeout: 0,
          rightWrong: 0,
          rightTimeout: 0,
          totalCount: 0,
          weakTypes: []
        };
      }
      const entry = map[key];
      entry.totalCount += 1;
      if (m.side === 'left') {
        if (m.reason === 'timeout') entry.leftTimeout += 1;
        else entry.leftWrong += 1;
      } else {
        if (m.reason === 'timeout') entry.rightTimeout += 1;
        else entry.rightWrong += 1;
      }
      if (entry.weakTypes.indexOf(m.promptType) === -1) {
        entry.weakTypes.push(m.promptType);
      }
    });

    const list = Object.keys(map).map(function (k) {
      const item = map[k];
      item.leftTotal = item.leftWrong + item.leftTimeout;
      item.rightTotal = item.rightWrong + item.rightTimeout;
      item.bothWrong = item.leftTotal > 0 && item.rightTotal > 0;
      return item;
    });

    list.sort(function (a, b) {
      if (a.bothWrong !== b.bothWrong) return a.bothWrong ? -1 : 1;
      if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
      return (a.atomicNumber || 0) - (b.atomicNumber || 0);
    });

    return list;
  }

  // ====== 渲染兩隊錯誤元素總結卡片 ======
  function renderWrongElementsSummary() {
    const grid = dom.wrongElementsGrid;
    grid.innerHTML = '';

    const allItems = state.wrongElementSummaries;
    const filter = state.activeElementFilter;

    const filtered = allItems.filter(function (item) {
      if (filter === 'both') return item.bothWrong;
      if (filter === 'left') return item.leftTotal > 0;
      if (filter === 'right') return item.rightTotal > 0;
      return true;
    });

    if (allItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state-box';
      empty.textContent = '🎉 太厲害了！本場兩隊完全零錯誤、零逾時！';
      grid.appendChild(empty);
      return;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state-box';
      empty.style.color = '#cbd5e1';
      empty.textContent = '此篩選條件下沒有錯誤項目。';
      grid.appendChild(empty);
      return;
    }

    filtered.forEach(function (item) {
      const isGroupCard = item.summaryKind === 'group';
      const card = document.createElement('article');
      card.className = 'elem-summary-card' + (item.bothWrong ? ' is-both-wrong' : '');

      const top = document.createElement('div');
      top.className = 'elem-card-top';

      const identity = document.createElement('div');
      identity.className = 'elem-identity';

      const symBox = document.createElement('div');
      symBox.className = 'elem-symbol-box' + (isGroupCard ? ' is-group-box' : '');
      const symTxt = document.createElement('span');
      symTxt.className = 'elem-symbol-text';
      symTxt.textContent = item.symbol;
      symBox.appendChild(symTxt);

      if (!isGroupCard && item.tier === 'common') {
        const numMini = document.createElement('span');
        numMini.className = 'elem-num-mini';
        numMini.textContent = '#' + item.atomicNumber;
        symBox.appendChild(numMini);
      }

      const nameBlock = document.createElement('div');
      nameBlock.className = 'elem-name-block';
      const zhTitle = document.createElement('span');
      zhTitle.className = 'elem-zh-title';
      zhTitle.textContent = item.zhName;
      const enSub = document.createElement('span');
      enSub.className = 'elem-en-sub';
      enSub.textContent = isGroupCard ? item.enName : (item.symbol + ' / ' + item.enName);
      nameBlock.appendChild(zhTitle);
      nameBlock.appendChild(enSub);

      identity.appendChild(symBox);
      identity.appendChild(nameBlock);

      const badges = document.createElement('div');
      badges.className = 'elem-count-badges';

      if (item.bothWrong) {
        const bothTag = document.createElement('span');
        bothTag.className = 'm-tag both';
        bothTag.textContent = '⚠️ 雙方皆錯';
        badges.appendChild(bothTag);
      }

      if (item.leftTotal > 0) {
        const lTag = document.createElement('span');
        lTag.className = 'm-tag left';
        lTag.textContent = config.leftName + ' ×' + item.leftTotal;
        badges.appendChild(lTag);
      }

      if (item.rightTotal > 0) {
        const rTag = document.createElement('span');
        rTag.className = 'm-tag right';
        rTag.textContent = config.rightName + ' ×' + item.rightTotal;
        badges.appendChild(rTag);
      }

      if (isGroupCard) {
        const gTag = document.createElement('span');
        gTag.className = 'm-tag tier-group';
        gTag.textContent = '族共同特性';
        badges.appendChild(gTag);
      } else if (item.tier === 'uncommon') {
        const uTag = document.createElement('span');
        uTag.className = 'm-tag tier-uncommon';
        uTag.textContent = '進階';
        badges.appendChild(uTag);
      }

      top.appendChild(identity);
      top.appendChild(badges);
      card.appendChild(top);

      const factsRow = document.createElement('div');
      factsRow.className = 'elem-facts-row';

      if (isGroupCard) {
        const chipMembers = document.createElement('span');
        chipMembers.className = 'fact-chip';
        chipMembers.textContent = item.group;
        factsRow.appendChild(chipMembers);
      } else {
        if (config.difficulty !== 'easy' && item.tier === 'common') {
          const chipNum = document.createElement('span');
          chipNum.className = 'fact-chip';
          chipNum.textContent = '原子序 ' + item.atomicNumber;
          factsRow.appendChild(chipNum);

          const chipMass = document.createElement('span');
          chipMass.className = 'fact-chip';
          chipMass.textContent = '原子量 ' + item.atomicMass;
          factsRow.appendChild(chipMass);
        }
        const chipGroup = document.createElement('span');
        chipGroup.className = 'fact-chip';
        chipGroup.textContent = '族別：' + item.group;
        factsRow.appendChild(chipGroup);
      }

      card.appendChild(factsRow);

      const propText = document.createElement('div');
      propText.className = 'elem-prop-text';
      propText.textContent = (isGroupCard ? '共同特性：' : '核心特性：') + item.properties;
      card.appendChild(propText);

      const weakRow = document.createElement('div');
      weakRow.className = 'elem-weak-types';
      weakRow.textContent = '失誤題型：' + item.weakTypes.join('、');
      card.appendChild(weakRow);

      grid.appendChild(card);
    });
  }

  function switchReviewTab(tabName) {
    state.activeReviewTab = tabName;
    const isElements = tabName === 'elements';
    dom.tabElements.classList.toggle('is-active', isElements);
    dom.tabDetails.classList.toggle('is-active', !isElements);
    dom.wrongElementsPanel.classList.toggle('is-hidden', !isElements);
    dom.elementFilterBar.classList.toggle('is-hidden', !isElements);
    dom.mistakeList.classList.toggle('is-hidden', isElements);
  }

  // ====== 單隊作答處理 ======
  function handleAnswer(side, optionIndex) {
    if (!state.running || state.paused) return;
    const t = state.teams[side];
    if (t.locked || !t.currentQuestion) return;

    t.locked = true;
    const q = t.currentQuestion;
    const chosen = q.options[optionIndex];
    const d = dom.teams[side];
    const buttons = d.options.querySelectorAll('.opt-btn');

    buttons.forEach(function (btn, i) {
      btn.classList.add('is-locked');
      if (q.options[i].isCorrect) {
        btn.classList.add(i === optionIndex ? 'is-correct' : 'is-reveal');
      } else if (i === optionIndex) {
        btn.classList.add('is-wrong');
      }
    });

    if (chosen.isCorrect) {
      t.score += SCORE_CORRECT;
      t.combo += 1;
      if (t.combo > t.maxCombo) t.maxCombo = t.combo;
      t.correct += 1;
      d.feedback.className = 'feedback-banner is-correct';
      d.feedback.textContent = '✅ 答對！+' + SCORE_CORRECT + ' 分';
      SoundFX.playCorrect();
    } else {
      t.score = Math.max(SCORE_MIN, t.score + SCORE_WRONG);
      t.combo = 0;
      t.wrong += 1;
      d.feedback.className = 'feedback-banner is-wrong';
      d.feedback.textContent = '❌ 答錯 ' + SCORE_WRONG + ' 分｜正解：' + q.answerDisplay;
      recordMistake(side, q, 'wrong');
      SoundFX.playWrong();
    }

    updateTeamHUD(side);
    scheduleTeamNextQuestion(side);
  }

  function handleQuestionTimeout(side) {
    if (!state.running || state.paused) return;
    const t = state.teams[side];
    if (t.locked || !t.currentQuestion) return;

    t.locked = true;
    t.combo = 0;
    t.timeout += 1;
    const q = t.currentQuestion;
    const d = dom.teams[side];
    const buttons = d.options.querySelectorAll('.opt-btn');

    buttons.forEach(function (btn, i) {
      btn.classList.add('is-locked');
      if (q.options[i].isCorrect) {
        btn.classList.add('is-reveal');
      }
    });

    d.feedback.className = 'feedback-banner is-timeout';
    d.feedback.textContent = '⏱ 逾時 0 分換題｜正解：' + q.answerDisplay;
    recordMistake(side, q, 'timeout');
    updateTeamHUD(side);
    SoundFX.playTimeout();

    scheduleTeamNextQuestion(side);
  }

  function scheduleTeamNextQuestion(side) {
    const t = state.teams[side];
    if (t.nextTimerId !== null) clearTimeout(t.nextTimerId);
    t.nextTimerId = setTimeout(function () {
      t.nextTimerId = null;
      if (state.running && !state.paused) {
        loadNextQuestion(side);
      }
    }, FEEDBACK_DELAY_MS);
  }

  function gameLoop() {
    if (!state.running || state.paused) return;

    const now = Date.now();
    const delta = Math.min(200, now - state.lastTickTime);
    state.lastTickTime = now;

    state.mainRemainingMs -= delta;
    updateMainTimerUI();

    if (state.mainRemainingMs <= 0) {
      finishMatch();
      return;
    }

    ['left', 'right'].forEach(function (side) {
      const t = state.teams[side];
      if (!t.locked) {
        t.qRemainingMs -= delta;
        updateQuestionTimerUI(side);
        if (t.qRemainingMs <= 0) {
          handleQuestionTimeout(side);
        }
      }
    });

    state.rafId = requestAnimationFrame(gameLoop);
  }

  function startMatch() {
    clearAllTimers();

    config.leftName = (dom.inputLeftName.value || '').trim() || '元素藍隊';
    config.rightName = (dom.inputRightName.value || '').trim() || '元素橘隊';

    dom.teams.left.name.textContent = config.leftName;
    dom.teams.right.name.textContent = config.rightName;

    const meta = global.PeriodicData.DIFFICULTY_META[config.difficulty] || global.PeriodicData.DIFFICULTY_META.easy;
    dom.difficultyHudPill.textContent = meta.badge;

    const decks = global.PeriodicData.buildMatchDecks(config.difficulty, 70);

    state.running = true;
    state.paused = false;
    state.mainRemainingMs = config.duration * 1000;
    state.lastWholeSecond = config.duration;
    state.mistakes = [];
    state.wrongElementSummaries = [];
    state.activeReviewTab = 'elements';
    state.activeElementFilter = 'all';

    state.teams.left = createEmptyTeamState('left');
    state.teams.right = createEmptyTeamState('right');
    state.teams.left.deck = decks.leftDeck;
    state.teams.right.deck = decks.rightDeck;

    dom.setupModal.classList.add('is-hidden');
    dom.pauseModal.classList.add('is-hidden');
    dom.resultModal.classList.add('is-hidden');

    updateTeamHUD('left');
    updateTeamHUD('right');
    updateMainTimerUI();

    loadNextQuestion('left');
    loadNextQuestion('right');

    state.lastTickTime = Date.now();
    state.rafId = requestAnimationFrame(gameLoop);
  }

  function pauseMatch() {
    if (!state.running || state.paused) return;
    state.paused = true;
    clearAllTimers();
    dom.pauseModal.classList.remove('is-hidden');
  }

  function resumeMatch() {
    if (!state.running || !state.paused) return;
    state.paused = false;
    dom.pauseModal.classList.add('is-hidden');

    ['left', 'right'].forEach(function (side) {
      if (state.teams[side].locked) {
        loadNextQuestion(side);
      }
    });

    state.lastTickTime = Date.now();
    state.rafId = requestAnimationFrame(gameLoop);
  }

  function finishMatch() {
    state.running = false;
    state.paused = false;
    clearAllTimers();
    SoundFX.playFinish();

    ['left', 'right'].forEach(function (side) {
      state.teams[side].locked = true;
      dom.teams[side].options.querySelectorAll('.opt-btn').forEach(function (b) {
        b.classList.add('is-locked');
      });
    });

    const meta = global.PeriodicData.DIFFICULTY_META[config.difficulty] || global.PeriodicData.DIFFICULTY_META.easy;
    dom.resultModalTitle.textContent = '🏁 對戰結束！成績結算（' + meta.badge + '）';

    const L = state.teams.left;
    const R = state.teams.right;

    if (L.score > R.score) {
      dom.winnerBanner.textContent = '🏆 ' + config.leftName + ' 獲勝！（' + L.score + ' : ' + R.score + '）';
    } else if (R.score > L.score) {
      dom.winnerBanner.textContent = '🏆 ' + config.rightName + ' 獲勝！（' + L.score + ' : ' + R.score + '）';
    } else {
      dom.winnerBanner.textContent = '🤝 勢均力敵！雙方平手（' + L.score + ' : ' + R.score + '）';
    }

    ['left', 'right'].forEach(function (side) {
      const t = state.teams[side];
      const d = dom.teams[side];
      const answered = t.correct + t.wrong + t.timeout;
      const acc = answered > 0 ? Math.round((t.correct / answered) * 100) : 0;
      d.resName.textContent = side === 'left' ? config.leftName : config.rightName;
      d.resScore.textContent = t.score + ' 分';
      d.resCorrect.textContent = String(t.correct);
      d.resWrong.textContent = String(t.wrong);
      d.resTimeout.textContent = String(t.timeout);
      d.resAcc.textContent = acc + '%';
    });

    state.wrongElementSummaries = buildWrongElementsSummary();
    state.activeElementFilter = 'all';

    dom.filterLeftBtn.textContent = config.leftName + '錯誤';
    dom.filterRightBtn.textContent = config.rightName + '錯誤';
    dom.elementFilterBar.querySelectorAll('.filter-pill-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.filter === 'all');
    });

    const unitLabel = config.difficulty === 'hard' ? ' 項' : ' 種';
    dom.tabElements.textContent = '🧪 兩隊錯誤元素總結（' + state.wrongElementSummaries.length + unitLabel + '）';
    dom.tabDetails.textContent = '📝 逐題錯題明細（' + state.mistakes.length + ' 題）';

    renderWrongElementsSummary();
    switchReviewTab('elements');

    dom.mistakeList.innerHTML = '';
    if (state.mistakes.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'mistake-row';
      empty.style.textAlign = 'center';
      empty.style.color = '#86efac';
      empty.textContent = '🎉 太厲害了！本場雙方零失誤且零逾時！';
      dom.mistakeList.appendChild(empty);
    } else {
      state.mistakes.forEach(function (m) {
        const row = document.createElement('div');
        row.className = 'mistake-row';

        const tags = document.createElement('span');
        tags.className = 'mistake-tags';

        const teamTag = document.createElement('span');
        teamTag.className = 'm-tag ' + m.side;
        teamTag.textContent = m.teamName;
        tags.appendChild(teamTag);

        if (m.reason === 'timeout') {
          const toTag = document.createElement('span');
          toTag.className = 'm-tag timeout';
          toTag.textContent = '逾時';
          tags.appendChild(toTag);
        }

        const headline = document.createElement('div');
        headline.appendChild(tags);
        const strong = document.createElement('strong');
        strong.textContent = '【' + m.promptType + '】' + m.promptMain + '  ➔  正解：' + m.answerDisplay;
        headline.appendChild(strong);

        const detail = document.createElement('div');
        detail.style.color = '#94a3b8';
        detail.style.marginTop = '3px';
        detail.textContent = m.elementSummary + '｜特性：' + m.elementProperties;

        row.appendChild(headline);
        row.appendChild(detail);
        dom.mistakeList.appendChild(row);
      });
    }

    dom.resultModal.classList.remove('is-hidden');
  }

  function initControls() {
    document.querySelectorAll('.mode-grid').forEach(function (group) {
      group.querySelectorAll('.mode-card-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          config.displayMode = btn.dataset.value;
          applyDisplayMode();
        });
      });
    });

    if (dom.btnModeToggle) {
      dom.btnModeToggle.addEventListener('click', function () {
        config.displayMode = config.displayMode === 'bigscreen' ? 'tablet' : 'bigscreen';
        applyDisplayMode();
      });
    }

    if (dom.btnTabletLayout) {
      dom.btnTabletLayout.addEventListener('click', function () {
        config.tabletLayout = config.tabletLayout === 'side-by-side' ? 'face-to-face' : 'side-by-side';
        applyDisplayMode();
      });
    }

    document.querySelectorAll('.difficulty-grid').forEach(function (group) {
      group.querySelectorAll('.diff-card-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          group.querySelectorAll('.diff-card-btn').forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          config.difficulty = btn.dataset.value;
          updateRulesPreview();
        });
      });
    });

    document.querySelectorAll('.segmented-row').forEach(function (group) {
      const key = group.dataset.setting;
      group.querySelectorAll('.seg-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          group.querySelectorAll('.seg-btn').forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          if (key === 'tabletLayout') {
            config.tabletLayout = btn.dataset.value;
            applyDisplayMode();
          } else {
            config[key] = Number(btn.dataset.value);
          }
        });
      });
    });

    dom.tabElements.addEventListener('click', function () { switchReviewTab('elements'); });
    dom.tabDetails.addEventListener('click', function () { switchReviewTab('details'); });

    dom.elementFilterBar.querySelectorAll('.filter-pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        dom.elementFilterBar.querySelectorAll('.filter-pill-btn').forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');
        state.activeElementFilter = btn.dataset.filter;
        renderWrongElementsSummary();
      });
    });

    dom.btnStartMatch.addEventListener('click', startMatch);
    dom.btnRematch.addEventListener('click', startMatch);

    dom.btnPause.addEventListener('click', function () {
      if (state.running && !state.paused) pauseMatch();
    });

    dom.btnResume.addEventListener('click', resumeMatch);

    function openSetup() {
      state.running = false;
      state.paused = false;
      clearAllTimers();
      dom.pauseModal.classList.add('is-hidden');
      dom.resultModal.classList.add('is-hidden');
      dom.setupModal.classList.remove('is-hidden');
      updateRulesPreview();
    }

    dom.btnSetup.addEventListener('click', openSetup);
    dom.btnPauseToSetup.addEventListener('click', openSetup);
    dom.btnResultSetup.addEventListener('click', openSetup);

    dom.btnSound.addEventListener('click', function () {
      const on = SoundFX.toggle();
      dom.btnSound.innerHTML = on ? '🔊 <span class="btn-label">音效</span>' : '🔇 <span class="btn-label">靜音</span>';
    });

    dom.btnFullscreen.addEventListener('click', function () {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
        if (req) {
          const res = req.call(document.documentElement);
          if (res && typeof res.catch === 'function') res.catch(function () {});
        }
      } else {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) {
          const res = exit.call(document);
          if (res && typeof res.catch === 'function') res.catch(function () {});
        }
      }
    });

    applyDisplayMode();
  }

  initControls();
})(window);
