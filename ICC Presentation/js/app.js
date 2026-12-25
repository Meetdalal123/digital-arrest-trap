/**
 * 48 Hours: The Digital Arrest Trap — Cyber-Incident Interactive Engine
 * Silent by design (no sound effects), haptics via navigator.vibrate() on Android.
 */
(function () {
  const ROUNDS = window.GAME_ROUNDS || [];
  const SYNC = window.LeaderboardSync;
  const OPTION_LETTERS = ["A", "B", "C", "D"];
  const STARTING_BALANCE = 50000;
  const DEBRIEF_MS = 6000;
  const CORRECT_ADVANCE_MS = 2000;

  const INTERCEPT_LOGS = [
    "VoIP header spoofed → Mumbai Cyber Crime (+91 22-4091-XXXX)",
    "SMS gateway flagged: VK-TRAIIN (sender ID spoof)",
    "Mule chain detected: IMPS → Escrow → Cash withdrawal",
    "Forged PDF hash: SC_ARREST_WARRANT_FINAL.pdf (WhatsApp)",
    "Constitutional shield active: Article 21 · State Duty",
    "Golden-hour trace ready: Helpline 1930 (CFCFRMS)"
  ];

  // ==================== DOM HELPERS ====================
  const $ = (id) => document.getElementById(id);

  const els = {
    app: $("app"),
    stressVignette: $("stressVignette"),
    flashLayer: $("flashLayer"),
    mainContent: $("mainContent"),
    brandHomeBtn: $("brandHomeBtn"),
    presenterToggleBtn: $("presenterToggleBtn"),
    recBadge: $("recBadge"),
    recTimer: $("recTimer"),
    scorePop: $("scorePop"),
    interceptText: $("interceptText"),
    interceptGate: $("interceptGate"),
    interceptGateInner: $("interceptGateInner"),

    viewEntry: $("viewEntry"),
    viewGame: $("viewGame"),
    viewEnd: $("viewEnd"),
    viewPresenter: $("viewPresenter"),

    entryForm: $("entryForm"),
    playerName: $("playerName"),
    playerRoll: $("playerRoll"),
    entryError: $("entryError"),
    syncStatusEntry: $("syncStatusEntry"),

    hudRound: $("hudRound"),
    hudBalance: $("hudBalance"),
    hudScore: $("hudScore"),
    hudComposureText: $("hudComposureText"),
    hudComposureBar: $("hudComposureBar"),
    composureTrack: $("composureTrack"),
    timerPill: $("timerPill"),
    timerText: $("timerText"),
    roundProgressStrip: $("roundProgressStrip"),

    stageTag: $("stageTag"),
    streakTag: $("streakTag"),
    penaltyNotice: $("penaltyNotice"),
    scenarioArtifact: $("scenarioArtifact"),
    questionPrompt: $("questionPrompt"),
    optionsContainer: $("optionsContainer"),

    correctToast: $("correctToast"),
    correctPts: $("correctPts"),
    correctConfirm: $("correctConfirm"),
    correctProgressBar: $("correctProgressBar"),
    correctNextBtn: $("correctNextBtn"),

    debriefCard: $("debriefCard"),
    debriefStatus: $("debriefStatus"),
    debriefPenaltyTag: $("debriefPenaltyTag"),
    debriefTrick: $("debriefTrick"),
    debriefLegal: $("debriefLegal"),
    debriefAction: $("debriefAction"),
    debriefCountdown: $("debriefCountdown"),
    debriefProgressBar: $("debriefProgressBar"),
    debriefContinueBtn: $("debriefContinueBtn"),

    endPlayerIdentity: $("endPlayerIdentity"),
    endBadgePill: $("endBadgePill"),
    endBadgeTitle: $("endBadgeTitle"),
    endBadgeSubtitle: $("endBadgeSubtitle"),
    endBalance: $("endBalance"),
    endComposure: $("endComposure"),
    endAccuracy: $("endAccuracy"),
    endStreak: $("endStreak"),
    recoveryCard1930: $("recoveryCard1930"),
    slipAckId: $("slipAckId"),
    slipName: $("slipName"),
    slipRoll: $("slipRoll"),
    slipTime: $("slipTime"),
    reviewToggleBtn: $("reviewToggleBtn"),
    reviewCountTag: $("reviewCountTag"),
    reviewList: $("reviewList"),
    endNextPlayerBtn: $("endNextPlayerBtn"),
    endSyncNote: $("endSyncNote"),

    roomLossBanner: $("roomLossBanner"),
    roomLossAmount: $("roomLossAmount"),
    roomLossSub: $("roomLossSub"),
    kpiPlayingNow: $("kpiPlayingNow"),
    liveFeedBox: $("liveFeedBox"),
    clearLeaderboardBtn: $("clearLeaderboardBtn"),
    kpiPlayers: $("kpiPlayers"),
    kpiAvgScore: $("kpiAvgScore"),
    kpiLostMoney: $("kpiLostMoney"),
    kpiScamProof: $("kpiScamProof"),
    mostMissedContainer: $("mostMissedContainer"),
    tableRoomLabel: $("tableRoomLabel"),
    leaderboardEmpty: $("leaderboardEmpty"),
    leaderboardTableWrap: $("leaderboardTableWrap"),
    leaderboardBody: $("leaderboardBody"),

    takeoverR1: $("takeoverR1"),
    r1ToastTitle: $("r1ToastTitle"),
    r1SignalStatus: $("r1SignalStatus"),
    takeoverR2: $("takeoverR2"),
    r2HijackLog: $("r2HijackLog"),
    takeoverR3: $("takeoverR3"),
    takeoverR4: $("takeoverR4"),
    takeoverR5: $("takeoverR5"),
    r5DrainAmount: $("r5DrainAmount"),
    r5DrainFill: $("r5DrainFill"),
    r5TxLog: $("r5TxLog"),
    takeoverR6: $("takeoverR6"),
    takeoverR7: $("takeoverR7"),
    r7PhaseWait: $("r7PhaseWait"),
    r7PulseNum: $("r7PulseNum"),
    r7PhaseReveal: $("r7PhaseReveal"),

    pinModal: $("pinModal"),
    pinForm: $("pinForm"),
    pinInput: $("pinInput"),
    pinError: $("pinError"),
    pinCancelBtn: $("pinCancelBtn"),

    confirmModal: $("confirmModal"),
    confirmCancelBtn: $("confirmCancelBtn"),
    confirmOkBtn: $("confirmOkBtn"),
    systemToast: $("systemToast")
  };

  // ==================== STATE ====================
  let currentView = "entry";
  let returnViewFromPresenter = "entry";

  let roundTimerInterval = null;
  let roundDeadlineMs = 0;
  let autoAdvanceTimer = null;
  let autoProgressInterval = null;
  let takeoverTimers = [];
  let artifactTimers = [];
  let recInterval = null;
  let recSeconds = 0;
  let drainInterval = null;
  let toastTimeout = null;
  let interceptIdx = 0;
  let lastTotalRoomLoss = 0;

  let game = createFreshGame();

  function createFreshGame() {
    return {
      name: "",
      rollNo: "",
      roundIndex: 0,
      balance: STARTING_BALANCE,
      composure: 100,
      score: 0,
      streak: 0,
      maxStreak: 0,
      round3Penalty: false,
      paidInRound5: false,
      locked: false,
      roundTimeRemaining: 60,
      roundDuration: 60,
      pausedForPresenter: false,
      gateOpen: false,
      history: [],
      currentOptions: []
    };
  }

  // ==================== UTILITIES ====================
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function formatMMSS(totalSeconds) {
    const sec = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function formatRecMMSS(totalSeconds) {
    const sec = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `REC ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch {
      // Unsupported device
    }
  }

  function flash(kind = "red") {
    els.flashLayer.className = "flash-layer";
    void els.flashLayer.offsetWidth;
    els.flashLayer.classList.add(kind === "white" ? "flash-white" : "flash-red");
    const t = setTimeout(() => {
      els.flashLayer.className = "flash-layer";
    }, 380);
    takeoverTimers.push(t);
  }

  function triggerShake(hard = false) {
    els.app.classList.remove("shake", "shake-hard");
    void els.app.offsetWidth;
    els.app.classList.add(hard ? "shake-hard" : "shake");
    const t = setTimeout(() => els.app.classList.remove("shake", "shake-hard"), 680);
    takeoverTimers.push(t);
  }

  function showScorePop(text) {
    els.scorePop.textContent = text;
    els.scorePop.classList.remove("hidden");
    els.scorePop.style.animation = "none";
    void els.scorePop.offsetWidth;
    els.scorePop.style.animation = "";
    const t = setTimeout(() => els.scorePop.classList.add("hidden"), 1150);
    takeoverTimers.push(t);
  }

  function showSystemToast(msg, duration = 2200) {
    clearTimeout(toastTimeout);
    els.systemToast.textContent = msg;
    els.systemToast.classList.remove("hidden");
    toastTimeout = setTimeout(() => els.systemToast.classList.add("hidden"), duration);
  }

  function clearArtifactTimers() {
    artifactTimers.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    artifactTimers = [];
  }

  function clearAllTakeovers() {
    takeoverTimers.forEach((id) => clearTimeout(id));
    takeoverTimers = [];
    if (drainInterval) {
      clearInterval(drainInterval);
      drainInterval = null;
    }
    game.gateOpen = false;
    els.interceptGate.classList.add("hidden");
    els.stressVignette.classList.remove("is-danger-flash");
    [
      els.takeoverR1,
      els.takeoverR2,
      els.takeoverR3,
      els.takeoverR4,
      els.takeoverR5,
      els.takeoverR6,
      els.takeoverR7
    ].forEach((el) => el.classList.add("hidden"));
  }

  function clearAdvanceTimers() {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    if (autoProgressInterval) {
      clearInterval(autoProgressInterval);
      autoProgressInterval = null;
    }
  }

  function stopRoundTimer() {
    if (roundTimerInterval) {
      clearInterval(roundTimerInterval);
      roundTimerInterval = null;
    }
  }

  function startRecMode() {
    document.body.classList.add("dark-interrogation");
    els.recBadge.classList.remove("hidden");
    if (recInterval) clearInterval(recInterval);
    recSeconds = 1;
    els.recTimer.textContent = formatRecMMSS(recSeconds);
    recInterval = setInterval(() => {
      recSeconds += 1;
      els.recTimer.textContent = formatRecMMSS(recSeconds);
    }, 1000);
  }

  function stopRecMode() {
    document.body.classList.remove("dark-interrogation");
    els.recBadge.classList.add("hidden");
    if (recInterval) {
      clearInterval(recInterval);
      recInterval = null;
    }
    recSeconds = 0;
  }

  function typeText(el, fullText, speedMs = 15) {
    if (!el) return;
    let idx = 0;
    el.textContent = "";
    const id = setInterval(() => {
      idx += 2;
      if (idx >= fullText.length) {
        el.textContent = fullText;
        clearInterval(id);
      } else {
        el.textContent = fullText.slice(0, idx);
      }
    }, speedMs);
    artifactTimers.push(id);
  }

  function startInterceptTicker() {
    if (!els.interceptText) return;
    els.interceptText.textContent = INTERCEPT_LOGS[0];
    setInterval(() => {
      if (currentView !== "entry") return;
      interceptIdx = (interceptIdx + 1) % INTERCEPT_LOGS.length;
      els.interceptText.textContent = INTERCEPT_LOGS[interceptIdx];
    }, 2600);
  }

  // ==================== VIEW SWITCHING ====================
  function setView(nextView) {
    currentView = nextView;
    els.viewEntry.classList.toggle("active", nextView === "entry");
    els.viewGame.classList.toggle("active", nextView === "game");
    els.viewEnd.classList.toggle("active", nextView === "end");
    els.viewPresenter.classList.toggle("active", nextView === "presenter");

    const isPresenter = nextView === "presenter";
    els.mainContent.classList.toggle("presenter-wide", isPresenter);
    els.presenterToggleBtn.classList.toggle("active", isPresenter);
    els.presenterToggleBtn.textContent = isPresenter
      ? returnViewFromPresenter === "game"
        ? "← Back to Game"
        : "← Player View"
      : "Presenter View";

    if (nextView !== "game") {
      els.stressVignette.classList.remove("is-urgent", "is-danger-flash");
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const PRESENTER_UNLOCK_KEY = "digital_arrest_presenter_unlocked";

  function isPresenterUnlocked() {
    try {
      return sessionStorage.getItem(PRESENTER_UNLOCK_KEY) === "1";
    } catch {
      return false;
    }
  }

  function unlockPresenter() {
    try {
      sessionStorage.setItem(PRESENTER_UNLOCK_KEY, "1");
    } catch {
      // ignore
    }
  }

  function openPresenterNow() {
    returnViewFromPresenter = currentView;
    if (currentView === "game" && !game.locked) {
      stopRoundTimer();
      game.pausedForPresenter = true;
    }
    setView("presenter");
  }

  function togglePresenterView() {
    if (currentView !== "presenter") {
      if (isPresenterUnlocked()) {
        openPresenterNow();
      } else {
        els.pinError.classList.add("hidden");
        els.pinInput.value = "";
        els.pinModal.classList.remove("hidden");
        setTimeout(() => els.pinInput.focus(), 60);
      }
    } else {
      const target = returnViewFromPresenter || "entry";
      setView(target);
      if (target === "game" && game.pausedForPresenter && !game.locked && !game.gateOpen) {
        game.pausedForPresenter = false;
        resumeRoundTimer();
      }
    }
  }

  function resetToNextPlayer() {
    clearArtifactTimers();
    clearAllTakeovers();
    clearAdvanceTimers();
    stopRoundTimer();
    stopRecMode();
    els.stressVignette.classList.remove("is-urgent", "is-danger-flash");
    game = createFreshGame();
    els.entryForm.reset();
    els.entryError.classList.add("hidden");
    els.entryError.textContent = "";
    setView("entry");
    setTimeout(() => els.playerName.focus(), 60);
  }

  // ==================== LIVE ARTIFACT RENDERING ====================
  function renderArtifact(round) {
    const a = round.artifact;
    if (round.artifactType === "sms") {
      return `
        <div class="artifact-sms">
          <div class="sms-phone-bar">
            <span>SMS_INTERCEPT // INBOX</span>
            <span class="sms-unread">1 ALERT</span>
          </div>
          <div class="artifact-sms-head">
            <span class="artifact-sms-sender">${escapeHtml(a.sender)}</span>
            <span class="mono">${escapeHtml(a.time)} · UNVERIFIED</span>
          </div>
          <div class="artifact-sms-body" id="liveSmsBody"></div>
          <div class="sms-countdown-bar">
            <span>⚠ AUTO-DISCONNECT TIMER</span>
            <span id="smsLiveClock">01:59:59</span>
          </div>
        </div>`;
    }

    if (round.artifactType === "call") {
      return `
        <div class="artifact-call">
          <div class="call-top-badge">
            <span class="live-dot" aria-hidden="true"></span>
            <span>INCOMING · VOIP_SPOOF</span>
          </div>
          <div class="call-center">
            <div class="call-pulse-ring" aria-hidden="true">☎</div>
            <div class="call-title">${escapeHtml(a.caller)}</div>
            <div class="call-sub">${escapeHtml(a.number)}</div>
          </div>
          <div class="call-wave" aria-hidden="true">
            <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
          </div>
        </div>`;
    }

    if (round.artifactType === "video") {
      return `
        <div class="artifact-video">
          <div class="artifact-video-top">
            <span class="video-live-tag"><span class="rec-dot"></span> LIVE INTERROGATION</span>
            <span id="videoCallClock">04:12</span>
          </div>
          <div class="video-frame-body">
            <div class="officer-avatar" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="17" r="8" fill="#64748b"/>
                <path d="M10 42c0-8 6-13 14-13s14 5 14 13" fill="#475569"/>
                <path d="M16 12h16l-2-5H18l-2 5z" fill="#94a3b8"/>
              </svg>
            </div>
            <p class="video-quote" id="liveVideoQuote"></p>
          </div>
          <div class="video-footer">
            <span>${escapeHtml(a.speaker)}</span>
            <span>FEED_ACTIVE</span>
          </div>
        </div>`;
    }

    if (round.artifactType === "warrant") {
      return `
        <div class="artifact-warrant-wrap">
          <div class="wa-forward-bar">
            <span>↪ Forwarded many times · WhatsApp</span>
            <span>14:22 ✓✓</span>
          </div>
          <div class="wa-pdf-strip">
            <span>SC_ARREST_WARRANT_FINAL.pdf</span>
            <span>184 KB · 1 Page</span>
          </div>
          <div class="warrant-paper">
            <div class="warrant-header">
              <div class="warrant-emblem" aria-hidden="true">SC</div>
              <div class="warrant-court">${escapeHtml(a.court)}</div>
              <div class="warrant-title">${escapeHtml(a.title)}</div>
            </div>
            <div class="warrant-meta">
              <span>${escapeHtml(a.ref)}</span>
              <span>${escapeHtml(a.date)}</span>
            </div>
            <p class="warrant-body">${escapeHtml(a.body)}</p>
            <div class="warrant-foot">
              <span><strong>Signatory:</strong> Duty Registrar / IO<br/>Verification Mode: UPI / IMPS</span>
              <div class="warrant-seal">${escapeHtml(a.sealText)}</div>
            </div>
          </div>
        </div>`;
    }

    if (round.artifactType === "transfer") {
      return `
        <div class="artifact-transfer">
          <div class="transfer-top-strip">
            <span>● ESCROW_DEMAND // URGENT</span>
            <span id="transferCountdown">14:59</span>
          </div>
          <div class="transfer-body">
            <div class="transfer-amount">${escapeHtml(a.amount)}</div>
            <div class="transfer-detail">DEST: ${escapeHtml(a.account)}</div>
            <p class="transfer-note">${escapeHtml(a.note)}</p>
          </div>
        </div>`;
    }

    if (round.id === 7) {
      return `
        <div class="artifact-hop">
          <div class="hop-head">
            <span>● LIVE FUND LAYERING TRACE</span>
            <span>GOLDEN_HOUR</span>
          </div>
          <div class="hop-nodes" aria-hidden="true">
            <div class="hop-node">MULE #1</div>
            <span class="hop-arrow">→</span>
            <div class="hop-node">MULE #2</div>
            <span class="hop-arrow">→</span>
            <div class="hop-node">ATM/CASH</div>
          </div>
          <p class="hop-text">${escapeHtml(a.text)}</p>
        </div>`;
    }

    return `
      <div class="artifact-brief">
        <span class="artifact-brief-tag">// ${escapeHtml(a.label)}</span>
        ${escapeHtml(a.text)}
      </div>`;
  }

  function startArtifactLiveEffects(round) {
    clearArtifactTimers();

    if (round.id === 1) {
      vibrate([80]);
      typeText($("liveSmsBody"), round.artifact.body, 14);
      let secs = 7199;
      const clockId = setInterval(() => {
        secs = Math.max(0, secs - 1);
        const h = String(Math.floor(secs / 3600)).padStart(2, "0");
        const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
        const s = String(secs % 60).padStart(2, "0");
        const el = $("smsLiveClock");
        if (el) el.textContent = `${h}:${m}:${s}`;
      }, 1000);
      artifactTimers.push(clockId);
    }

    if (round.id === 2) {
      vibrate([180, 120, 180]);
    }

    if (round.id === 3) {
      typeText($("liveVideoQuote"), `“${round.artifact.quote}”`, 16);
      let callSec = 252;
      const vidId = setInterval(() => {
        callSec += 1;
        const m = String(Math.floor(callSec / 60)).padStart(2, "0");
        const s = String(callSec % 60).padStart(2, "0");
        const el = $("videoCallClock");
        if (el) el.textContent = `${m}:${s}`;
      }, 1000);
      artifactTimers.push(vidId);
    }

    if (round.id === 5) {
      let left = 899;
      const tId = setInterval(() => {
        left = Math.max(0, left - 1);
        const el = $("transferCountdown");
        if (el) el.textContent = formatMMSS(left);
      }, 1000);
      artifactTimers.push(tId);
    }
  }

  // ==================== HUD & TIMERS ====================
  function updateHUD() {
    els.hudRound.textContent = `${game.roundIndex + 1} / ${ROUNDS.length}`;
    els.hudBalance.textContent = formatCurrency(game.balance);
    els.hudBalance.classList.toggle("balance-zero", game.balance === 0);
    els.hudBalance.classList.toggle("hud-bal-ok", game.balance > 0);
    els.hudScore.textContent = game.score.toLocaleString("en-IN");

    els.hudComposureText.textContent = `${game.composure}%`;
    els.hudComposureBar.style.width = `${game.composure}%`;
    els.composureTrack.setAttribute("aria-valuenow", String(game.composure));
    els.hudComposureBar.classList.toggle("warn", game.composure <= 60 && game.composure > 30);
    els.hudComposureBar.classList.toggle("crit", game.composure <= 30);

    if (game.streak >= 3) {
      els.streakTag.textContent = `${game.streak} streak · 1.5×`;
      els.streakTag.classList.remove("hidden");
    } else if (game.streak === 2) {
      els.streakTag.textContent = `2 streak · 1.2×`;
      els.streakTag.classList.remove("hidden");
    } else {
      els.streakTag.classList.add("hidden");
    }

    els.roundProgressStrip.innerHTML = ROUNDS.map((r, idx) => {
      const h = game.history.find((item) => item.roundId === r.id);
      let cls = "rp-dot";
      if (h) cls += h.correct ? " correct" : " wrong";
      else if (idx === game.roundIndex) cls += " active";
      return `<span class="${cls}"></span>`;
    }).join("");
  }

  function renderTimerDisplay() {
    const sec = Math.max(0, game.roundTimeRemaining);
    els.timerText.textContent = formatMMSS(sec);
    const urgent = sec < 15 && !game.locked;
    els.timerPill.classList.toggle("urgent", urgent);
    els.stressVignette.classList.toggle("is-urgent", urgent);
  }

  function startRoundTimer(durationSeconds) {
    stopRoundTimer();
    game.roundDuration = durationSeconds;
    game.roundTimeRemaining = durationSeconds;
    roundDeadlineMs = Date.now() + durationSeconds * 1000;
    renderTimerDisplay();

    roundTimerInterval = setInterval(() => {
      const remaining = (roundDeadlineMs - Date.now()) / 1000;
      game.roundTimeRemaining = Math.max(0, remaining);
      renderTimerDisplay();

      if (remaining <= 0) {
        stopRoundTimer();
        handleAnswer(null, true);
      }
    }, 100);
  }

  function resumeRoundTimer() {
    stopRoundTimer();
    roundDeadlineMs = Date.now() + game.roundTimeRemaining * 1000;
    roundTimerInterval = setInterval(() => {
      const remaining = (roundDeadlineMs - Date.now()) / 1000;
      game.roundTimeRemaining = Math.max(0, remaining);
      renderTimerDisplay();

      if (remaining <= 0) {
        stopRoundTimer();
        handleAnswer(null, true);
      }
    }, 100);
  }

  // ==================== ROUND FLOW ====================
  function startGame(name, rollNo) {
    clearArtifactTimers();
    clearAllTakeovers();
    clearAdvanceTimers();
    stopRoundTimer();
    stopRecMode();

    game = createFreshGame();
    game.name = name;
    game.rollNo = rollNo;

    SYNC.reportProgress({ name, rollNo, round: 1, lostMoney: false, done: false });
    SYNC.pushEvent({ type: "join", rollNo, name, text: `${rollNo} entered the trap` });

    setView("game");
    loadRound(0);
  }

  function buildGateMarkup(round, applyR4Penalty) {
    if (round.id === 1) {
      return `
        <div class="gate-card gate-sms">
          <div class="gate-sys-bar">
            <span>SIM_STATUS: FLAGGED</span>
            <span class="sys-alert">● DISCONNECTING</span>
          </div>
          <div class="gate-urgency-track"><div class="gate-urgency-fill"></div></div>
          <div class="gate-pill"><span class="live-dot"></span> PRIORITY SMS · 1 UNREAD</div>
          <h2 class="gate-title mono">VK-TRAIIN</h2>
          <p class="gate-sub">Carrier alert pushed to your Aadhaar-linked mobile number.</p>
          <div class="gate-meta-box mono" style="border-color:rgba(239,68,68,0.45);color:#fecaca;">
            “URGENT: Parcel seized with contraband. SIM suspension queued in 02:00:00…”
          </div>
          <div class="gate-actions">
            <button type="button" class="gate-btn-answer btn-red" data-gate-open>
              OPEN MESSAGE →
            </button>
          </div>
          <div class="gate-lock-note">Dismiss blocked · Action required immediately</div>
        </div>`;
    }

    if (round.id === 2) {
      return `
        <div class="gate-card gate-call">
          <div class="gate-sys-bar">
            <span>VOIP_TRACE: ACTIVE</span>
            <span class="sys-alert">● LOCKED</span>
          </div>
          <div class="gate-pill"><span class="live-dot"></span> INCOMING CALL · SPOOFED ID</div>
          <div class="gate-avatar is-buzzing" aria-hidden="true">☎</div>
          <h2 class="gate-title">Mumbai Cyber Crime</h2>
          <p class="gate-sub mono">+91 22-4091-XXXX · INTERROGATION LINE</p>
          <div class="gate-meta-box mono" style="font-size:11px;color:#fca5a5;border-color:rgba(239,68,68,0.45);">
            &gt; LOCATION_PING: ACTIVE &nbsp;|&nbsp; RECORDING: STANDBY
          </div>
          <div class="gate-actions two-col">
            <button type="button" class="gate-btn-blocked" data-gate-blocked="Cannot decline — official inquiry call locked.">
              ✕ Decline
            </button>
            <button type="button" class="gate-btn-answer" data-gate-open>
              ☎ Answer
            </button>
          </div>
          <div class="gate-lock-note" id="gateBlockedNote">Refusal logged as non-cooperation · Answer to proceed</div>
        </div>`;
    }

    if (round.id === 3) {
      return `
        <div class="gate-card gate-call">
          <div class="gate-sys-bar">
            <span>CAM: REQUIRED · MIC: ON</span>
            <span class="sys-alert">● REC STANDBY</span>
          </div>
          <div class="gate-pill"><span class="live-dot"></span> ENCRYPTED VIDEO CALL</div>
          <div class="gate-avatar video-cam is-buzzing" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="44" height="44" fill="none">
              <circle cx="24" cy="17" r="8" fill="#cbd5e1"/>
              <path d="M10 42c0-8 6-13 14-13s14 5 14 13" fill="#64748b"/>
              <path d="M16 12h16l-2-5H18l-2 5z" fill="#e2e8f0"/>
            </svg>
          </div>
          <h2 class="gate-title">Inspector R. Verma</h2>
          <p class="gate-sub mono">CYBER CELL · DIGITAL ARREST ORDER</p>
          <div class="gate-meta-box mono" style="font-size:11px;color:#fca5a5;border-color:rgba(239,68,68,0.45);">
            &gt; “Lock your door before joining. Do not call family.”
          </div>
          <div class="gate-actions two-col">
            <button type="button" class="gate-btn-blocked" data-gate-blocked="Disconnect blocked — video interrogation mandated.">
              ✕ Decline
            </button>
            <button type="button" class="gate-btn-answer" data-gate-open>
              ▶ Join Video
            </button>
          </div>
          <div class="gate-lock-note" id="gateBlockedNote">You must join the video call to continue</div>
        </div>`;
    }

    if (round.id === 4) {
      const penaltyLine = applyR4Penalty
        ? `<div class="gate-meta-box mono" style="border-color:#ef4444;color:#fca5a5;"><strong>⚠ −15s PENALTY ACTIVE:</strong> Timer cut to 0:45 · Recording live.</div>`
        : "";
      return `
        <div class="gate-card gate-wa">
          <div class="gate-sys-bar">
            <span>ENC_CHAT // WHATSAPP</span>
            <span class="sys-alert">● NEW PDF</span>
          </div>
          <div class="gate-urgency-track"><div class="gate-urgency-fill"></div></div>
          <span class="gate-tag-stamp">NON-BAILABLE WARRANT</span>
          <h2 class="gate-title mono" style="font-size:17px;">SC_ARREST_WARRANT_FINAL.pdf</h2>
          <p class="gate-sub mono">From: Unknown (+91 98XXX-41209) · 184 KB · Forwarded many times</p>
          ${penaltyLine}
          <div class="gate-actions">
            <button type="button" class="gate-btn-answer" data-gate-open>
              OPEN PDF WARRANT →
            </button>
          </div>
          <div class="gate-lock-note">Inspect the attached court order before responding</div>
        </div>`;
    }

    if (round.id === 5) {
      return `
        <div class="gate-card gate-bank">
          <div class="gate-sys-bar">
            <span>IMPS_ESCROW // DEMAND</span>
            <span class="sys-alert">● EXPIRING</span>
          </div>
          <div class="gate-urgency-track"><div class="gate-urgency-fill"></div></div>
          <div class="gate-pill"><span class="live-dot"></span> UNAUTHORIZED COLLECT REQUEST</div>
          <div class="gate-sub mono" style="margin-bottom:4px;">FROM: RBI_VERIFICATION_ESCROW</div>
          <div class="gate-amount">₹50,000.00</div>
          <p class="gate-sub">Caller demands immediate verification deposit to avoid arrest.</p>
          <div class="gate-actions two-col">
            <button type="button" class="gate-btn-blocked" data-gate-blocked="Alert cannot be dismissed while call is active.">
              ✕ Ignore
            </button>
            <button type="button" class="gate-btn-answer btn-red" data-gate-open>
              VIEW DEMAND
            </button>
          </div>
          <div class="gate-lock-note" id="gateBlockedNote">Window expires in 15:00 · Review the demand</div>
        </div>`;
    }

    if (round.id === 6) {
      return `
        <div class="gate-card gate-amber">
          <div class="gate-sys-bar">
            <span>SYS_OVERRIDE // CHECK</span>
            <span style="color:#fbbf24;">● LIGHTNING</span>
          </div>
          <div class="gate-pill amber">// CONSTITUTIONAL SHIELD</div>
          <h2 class="gate-title">Know Your Right</h2>
          <p class="gate-sub">Before the next escalation hits, identify the Article protecting life, liberty, and privacy.</p>
          <div class="gate-actions">
            <button type="button" class="gate-btn-answer btn-amber" data-gate-open>
              RUN CHECK →
            </button>
          </div>
          <div class="gate-lock-note">Round 6 of 7 · Fast answer bonus active</div>
        </div>`;
    }

    return `
      <div class="gate-card gate-bank">
        <div class="gate-sys-bar">
          <span>CFCFRMS_TRACE // FINAL</span>
          <span class="sys-alert">● FUNDS MOVING</span>
        </div>
        <div class="gate-urgency-track"><div class="gate-urgency-fill"></div></div>
        <div class="gate-pill"><span class="live-dot"></span> GOLDEN HOUR ESCAPE</div>
        <h2 class="gate-title">Funds In Transit</h2>
        <div class="gate-meta-box mono" style="color:#fca5a5;border-color:rgba(239,68,68,0.5);">
          MULE #1 → MULE #2 → ATM / CRYPTO
        </div>
        <p class="gate-sub">Seconds separate a frozen account from permanent loss. Choose the fastest helpline.</p>
        <div class="gate-actions">
          <button type="button" class="gate-btn-answer btn-red" data-gate-open>
            OPEN EMERGENCY TRACE →
          </button>
        </div>
        <div class="gate-lock-note">Final round · Every second matters</div>
      </div>`;
  }

  function showPreRoundGate(round, applyR4Penalty, onOpen) {
    stopRoundTimer();
    game.gateOpen = true;
    els.interceptGateInner.innerHTML = buildGateMarkup(round, applyR4Penalty);
    els.interceptGate.classList.remove("hidden");

    const openBtn = els.interceptGateInner.querySelector("[data-gate-open]");
    const blockedBtn = els.interceptGateInner.querySelector("[data-gate-blocked]");
    const noteEl = els.interceptGateInner.querySelector("#gateBlockedNote");

    if (round.id === 2 || round.id === 3) {
      vibrate([160, 100, 160]);
    } else if (round.id === 5 || round.id === 7) {
      vibrate([120, 60, 120]);
    }

    if (blockedBtn) {
      let blockCount = 0;
      blockedBtn.addEventListener("click", () => {
        blockCount += 1;
        flash("red");
        vibrate([120, 40, 120]);
        const card = els.interceptGateInner.querySelector(".gate-card");
        if (card) {
          card.classList.remove("shake-hard");
          void card.offsetWidth;
          card.classList.add("shake-hard");
        }
        if (noteEl) {
          noteEl.textContent = `⚠ BLOCKED (${blockCount}) — ${blockedBtn.getAttribute("data-gate-blocked")}`;
          noteEl.style.color = "#f87171";
        }
      });
    }

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        game.gateOpen = false;
        els.interceptGate.classList.add("hidden");
        onOpen();
      });
    }
  }

  function loadRound(index) {
    clearArtifactTimers();
    clearAllTakeovers();
    clearAdvanceTimers();
    els.stressVignette.classList.remove("is-urgent", "is-danger-flash");

    const round = ROUNDS[index];
    if (!round) {
      finishGame();
      return;
    }

    const applyR4Penalty = round.id === 4 && game.round3Penalty;
    if (applyR4Penalty) {
      els.penaltyNotice.classList.remove("hidden");
    } else {
      els.penaltyNotice.classList.add("hidden");
      if (round.id !== 4) stopRecMode();
    }

    game.roundIndex = index;
    game.locked = false;
    game.pausedForPresenter = false;
    game.currentOptions = shuffle(round.options);

    if (index > 0) {
      SYNC.reportProgress({
        name: game.name,
        rollNo: game.rollNo,
        round: round.id,
        lostMoney: game.paidInRound5,
        done: false
      });
    }

    els.stageTag.textContent = round.tag.toUpperCase();
    els.scenarioArtifact.innerHTML = renderArtifact(round);
    els.questionPrompt.textContent = round.prompt;

    els.correctToast.classList.add("hidden");
    els.debriefCard.classList.add("hidden");

    // Strictly uniform, zero-spoiler option buttons
    els.optionsContainer.innerHTML = game.currentOptions
      .map(
        (opt, i) => `
        <button
          type="button"
          class="option-btn"
          data-opt-id="${escapeHtml(opt.id)}"
        >
          <span class="option-key" aria-hidden="true">${OPTION_LETTERS[i]}</span>
          <span class="option-text">${escapeHtml(opt.text)}</span>
        </button>`
      )
      .join("");

    els.optionsContainer.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (game.locked) return;
        handleAnswer(btn.getAttribute("data-opt-id"), false);
      });
    });

    updateHUD();

    const duration = applyR4Penalty ? 45 : round.duration;
    // Show full duration on HUD before user answers/opens the intercept gate
    game.roundDuration = duration;
    game.roundTimeRemaining = duration;
    renderTimerDisplay();

    showPreRoundGate(round, applyR4Penalty, () => {
      startArtifactLiveEffects(round);
      startRoundTimer(duration);
      if (applyR4Penalty) {
        els.timerPill.classList.add("penalty-drop");
        setTimeout(() => els.timerPill.classList.remove("penalty-drop"), 600);
      }
    });
  }

  function handleAnswer(optionId, timedOut) {
    if (game.locked) return;
    game.locked = true;
    stopRoundTimer();
    clearArtifactTimers();
    els.stressVignette.classList.remove("is-urgent");

    const round = ROUNDS[game.roundIndex];
    const timeRemaining = timedOut ? 0 : Math.max(0, game.roundTimeRemaining);
    const chosen = optionId ? game.currentOptions.find((o) => o.id === optionId) : null;
    const correctOpt = round.options.find((o) => o.correct);
    const isCorrect = Boolean(chosen && chosen.correct);

    // Reveal button states ONLY after lock
    els.optionsContainer.querySelectorAll(".option-btn").forEach((btn) => {
      btn.disabled = true;
      const id = btn.getAttribute("data-opt-id");
      const isBtnCorrect = id === correctOpt.id;
      const isBtnChosen = id === optionId;

      if (isBtnChosen && isCorrect) btn.classList.add("is-selected-correct");
      else if (isBtnChosen && !isCorrect) btn.classList.add("is-selected-wrong");
      else if (!isCorrect && isBtnCorrect) btn.classList.add("is-correct-reveal");
      else btn.classList.add("is-dimmed");
    });

    if (isCorrect) {
      game.streak += 1;
      if (game.streak > game.maxStreak) game.maxStreak = game.streak;

      const multiplier = game.streak >= 3 ? 1.5 : game.streak === 2 ? 1.2 : 1.0;
      const basePoints = 500 + (500 * timeRemaining) / 60;
      const earned = Math.round(basePoints * multiplier);
      game.score += earned;

      game.history.push({
        roundId: round.id,
        title: round.shortTitle,
        correct: true,
        timedOut: false,
        chosenText: chosen.text,
        correctText: correctOpt.text,
        legalRule: round.debrief.legal,
        points: earned
      });

      showScorePop(`+${earned.toLocaleString("en-IN")}${multiplier > 1 ? ` · ${multiplier.toFixed(1)}×` : ""}`);
      updateHUD();
      showCorrectFeedback(round, earned, multiplier);
      return;
    }

    game.streak = 0;
    game.composure = Math.max(0, game.composure - round.composureLoss);

    if (round.id === 3) game.round3Penalty = true;
    if (round.id === 5) {
      game.paidInRound5 = true;
      game.balance = 0;
      SYNC.reportProgress({
        name: game.name,
        rollNo: game.rollNo,
        round: 5,
        lostMoney: true,
        done: false
      });
      SYNC.pushEvent({
        type: "loss",
        rollNo: game.rollNo,
        name: game.name,
        text: `${game.rollNo} LOST ₹50,000 in Round 5!`
      });
    }

    game.history.push({
      roundId: round.id,
      title: round.shortTitle,
      correct: false,
      timedOut,
      chosenText: timedOut ? "Time ran out (no choice)" : chosen.text,
      correctText: correctOpt.text,
      legalRule: round.debrief.legal,
      points: 0
    });

    updateHUD();
    runWrongTakeover(round, timedOut);
  }

  function showCorrectFeedback(round, earned, multiplier) {
    const multText = multiplier > 1 ? ` · ${multiplier.toFixed(1)}×` : "";
    els.correctPts.textContent = `+${earned.toLocaleString("en-IN")} pts${multText}`;
    els.correctConfirm.textContent = round.correctConfirm;
    els.correctToast.classList.remove("hidden");

    const start = Date.now();
    els.correctProgressBar.style.transform = "scaleX(1)";
    autoProgressInterval = setInterval(() => {
      const ratio = Math.max(0, 1 - (Date.now() - start) / CORRECT_ADVANCE_MS);
      els.correctProgressBar.style.transform = `scaleX(${ratio})`;
    }, 40);

    autoAdvanceTimer = setTimeout(advanceNextRound, CORRECT_ADVANCE_MS);
  }

  function runBalanceDrainAnimation() {
    let displayBal = STARTING_BALANCE;
    els.r5DrainAmount.textContent = formatCurrency(displayBal);
    els.r5DrainFill.style.transition = "none";
    els.r5DrainFill.style.width = "100%";
    void els.r5DrainFill.offsetWidth;
    els.r5DrainFill.style.transition = "width 1.15s cubic-bezier(0.22, 1, 0.36, 1)";
    els.r5DrainFill.style.width = "0%";

    const steps = 20;
    let step = 0;
    drainInterval = setInterval(() => {
      step += 1;
      const t = step / steps;
      displayBal = Math.round(STARTING_BALANCE * Math.pow(1 - t, 1.8));
      if (step >= steps) {
        displayBal = 0;
        clearInterval(drainInterval);
        drainInterval = null;
      }
      els.r5DrainAmount.textContent = formatCurrency(displayBal);
    }, 55);
  }

  function runWrongTakeover(round, timedOut) {
    flash("red");
    els.stressVignette.classList.add("is-danger-flash");

    if (round.id === 1) {
      triggerShake(true);
      vibrate([180, 70, 180, 70, 220]);
      els.r1ToastTitle.textContent = "SIM BLOCKED IN 1:59";
      if (els.r1SignalStatus) els.r1SignalStatus.textContent = "|||| 4G";
      els.takeoverR1.classList.remove("hidden");
      takeoverTimers.push(setTimeout(() => {
        els.r1ToastTitle.textContent = "SIM BLOCKED IN 1:58";
        if (els.r1SignalStatus) els.r1SignalStatus.textContent = "|| 2G";
      }, 650));
      takeoverTimers.push(setTimeout(() => {
        if (els.r1SignalStatus) els.r1SignalStatus.textContent = "| SOS";
      }, 1250));
      takeoverTimers.push(setTimeout(() => {
        els.r1ToastTitle.textContent = "SIM BLOCKED IN 1:57";
        if (els.r1SignalStatus) els.r1SignalStatus.textContent = "✕ NO SERVICE";
      }, 1850));
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR1.classList.add("hidden");
          els.stressVignette.classList.remove("is-danger-flash");
        }, 2750)
      );
      showDebriefCard(round, timedOut, "");
      return;
    }

    if (round.id === 2) {
      triggerShake(true);
      vibrate([90, 40, 90, 40, 180, 50, 200]);
      if (els.r2HijackLog) {
        els.r2HijackLog.innerHTML = "";
        const lines = [
          "> CALL_AUDIO: RECORDING_STARTED",
          "> SPOOFED_HEADER: MUMBAI_CYBER_HQ",
          "> LOCATION_PIN: CAPTURED"
        ];
        lines.forEach((line, idx) => {
          takeoverTimers.push(
            setTimeout(() => {
              const row = document.createElement("div");
              row.textContent = line;
              els.r2HijackLog.appendChild(row);
            }, 220 + idx * 420)
          );
        });
      }
      els.takeoverR2.classList.remove("hidden");
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR2.classList.add("hidden");
          els.stressVignette.classList.remove("is-danger-flash");
          showDebriefCard(round, timedOut, "");
        }, 2250)
      );
      return;
    }

    if (round.id === 3) {
      triggerShake(true);
      vibrate([220, 80, 260]);
      startRecMode();
      els.takeoverR3.classList.remove("hidden");
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR3.classList.add("hidden");
          els.stressVignette.classList.remove("is-danger-flash");
          showDebriefCard(round, timedOut, "Round 4 timer cut to 0:45");
        }, 2200)
      );
      return;
    }

    if (round.id === 4) {
      flash("white");
      triggerShake(true);
      vibrate([220, 60, 160]);
      els.takeoverR4.classList.remove("hidden");
      takeoverTimers.push(setTimeout(() => flash("white"), 190));
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR4.classList.add("hidden");
          els.stressVignette.classList.remove("is-danger-flash");
          showDebriefCard(round, timedOut, "");
        }, 1900)
      );
      return;
    }

    if (round.id === 5) {
      triggerShake(true);
      vibrate([450, 100, 450, 100, 350]);
      if (els.r5TxLog) {
        els.r5TxLog.innerHTML = "";
        const txLines = [
          "> IMPS #99201448 DEBITED -₹50,000",
          "> ROUTE: ESCROW → MULE_09 → MULE_21",
          "> REVERSAL_WINDOW: EXPIRING"
        ];
        txLines.forEach((line, idx) => {
          takeoverTimers.push(
            setTimeout(() => {
              const row = document.createElement("div");
              row.textContent = line;
              els.r5TxLog.appendChild(row);
            }, 300 + idx * 520)
          );
        });
      }
      els.takeoverR5.classList.remove("hidden");
      runBalanceDrainAnimation();
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR5.classList.add("hidden");
          els.stressVignette.classList.remove("is-danger-flash");
          showDebriefCard(round, timedOut, "Balance wiped to ₹0");
        }, 3100)
      );
      return;
    }

    if (round.id === 6) {
      triggerShake(false);
      vibrate([160]);
      els.stressVignette.classList.remove("is-danger-flash");
      els.takeoverR6.classList.remove("hidden");
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR6.classList.add("hidden");
          showDebriefCard(round, timedOut, "");
        }, 2100)
      );
      return;
    }

    if (round.id === 7) {
      triggerShake(true);
      vibrate([200, 80, 200]);
      els.r7PhaseWait.classList.remove("hidden");
      els.r7PhaseReveal.classList.add("hidden");
      els.r7PulseNum.textContent = "3";
      els.takeoverR7.classList.remove("hidden");

      takeoverTimers.push(setTimeout(() => (els.r7PulseNum.textContent = "2"), 480));
      takeoverTimers.push(setTimeout(() => (els.r7PulseNum.textContent = "1"), 960));
      takeoverTimers.push(
        setTimeout(() => {
          flash("white");
          els.r7PhaseWait.classList.add("hidden");
          els.r7PhaseReveal.classList.remove("hidden");
          els.stressVignette.classList.remove("is-danger-flash");
        }, 1440)
      );
      takeoverTimers.push(
        setTimeout(() => {
          els.takeoverR7.classList.add("hidden");
          showDebriefCard(round, timedOut, "Emergency Helpline: 1930");
        }, 2950)
      );
    }
  }

  function showDebriefCard(round, timedOut, extraTag) {
    els.debriefStatus.textContent = timedOut
      ? "✕ TIME EXPIRED · 0 PTS"
      : "✕ COMPROMISED · 0 PTS";
    els.debriefPenaltyTag.textContent = extraTag;

    els.debriefTrick.textContent = round.debrief.trick;
    els.debriefLegal.textContent = round.debrief.legal;
    els.debriefAction.textContent = round.debrief.action;

    els.debriefCard.classList.remove("hidden");
    els.debriefCard.scrollIntoView({ behavior: "smooth", block: "nearest" });

    const start = Date.now();
    els.debriefProgressBar.style.transform = "scaleX(1)";
    els.debriefCountdown.textContent = "Advancing in 6s";

    clearAdvanceTimers();
    autoProgressInterval = setInterval(() => {
      const leftMs = Math.max(0, DEBRIEF_MS - (Date.now() - start));
      els.debriefProgressBar.style.transform = `scaleX(${leftMs / DEBRIEF_MS})`;
      els.debriefCountdown.textContent = `Advancing in ${Math.max(1, Math.ceil(leftMs / 1000))}s`;
    }, 60);

    autoAdvanceTimer = setTimeout(advanceNextRound, DEBRIEF_MS);
  }

  function advanceNextRound() {
    clearArtifactTimers();
    clearAllTakeovers();
    clearAdvanceTimers();
    const nextIndex = game.roundIndex + 1;
    if (nextIndex >= ROUNDS.length) finishGame();
    else loadRound(nextIndex);
  }

  // ==================== END SCREEN ====================
  function computeBadge() {
    const correctCount = game.history.filter((h) => h.correct).length;
    if (game.paidInRound5 || game.balance === 0) {
      return {
        label: "Digitally Arrested — ₹50,000 Lost",
        key: "lost",
        subtitle: "You transferred funds under pressure. Review the 1930 golden-hour recovery steps below."
      };
    }
    if (game.balance === STARTING_BALANCE && correctCount >= 5 && game.score >= 4200) {
      return {
        label: "Scam-Proof Citizen",
        key: "safe",
        subtitle: "You resisted coercion, protected your savings, and spotted the core legal safeguards."
      };
    }
    return {
      label: "High-Risk Target",
      key: "risk",
      subtitle: "You refused to pay ₹50,000, but hesitation or missed red flags left you vulnerable."
    };
  }

  async function finishGame() {
    clearArtifactTimers();
    stopRoundTimer();
    stopRecMode();
    clearAllTakeovers();
    clearAdvanceTimers();
    els.stressVignette.classList.remove("is-urgent", "is-danger-flash");

    const correctCount = game.history.filter((h) => h.correct).length;
    const missedRounds = game.history.filter((h) => !h.correct).map((h) => h.roundId);
    const badge = computeBadge();

    els.endPlayerIdentity.textContent = `${game.name} · ${game.rollNo}`;
    els.endBadgePill.textContent = badge.label;
    els.endBadgePill.className = `status-badge badge-${badge.key}`;
    els.endBadgeTitle.textContent = `${game.score.toLocaleString("en-IN")} pts`;
    els.endBadgeSubtitle.textContent = badge.subtitle;

    els.endBalance.textContent = formatCurrency(game.balance);
    els.endBalance.classList.toggle("bal-zero", game.balance === 0);
    els.endComposure.textContent = `${game.composure}%`;
    els.endAccuracy.textContent = `${correctCount} / ${ROUNDS.length}`;
    els.endStreak.textContent = String(game.maxStreak);

    els.recoveryCard1930.classList.toggle("hidden", badge.key !== "lost");
    if (badge.key === "lost") {
      const codeSuffix = String(Math.abs(game.rollNo.split("").reduce((acc, c) => acc * 31 + c.charCodeAt(0), 7)) % 9000 + 1000);
      els.slipAckId.textContent = `CFCFRMS-2026-${codeSuffix}`;
      els.slipName.textContent = game.name;
      els.slipRoll.textContent = game.rollNo;
      const now = new Date();
      els.slipTime.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }

    const missedCount = missedRounds.length;
    els.reviewCountTag.textContent = missedCount === 0 ? "(0 missed)" : `(${missedCount} missed)`;
    els.reviewToggleBtn.setAttribute("aria-expanded", "false");
    els.reviewList.classList.add("hidden");

    els.reviewList.innerHTML = game.history
      .map(
        (h) => `
        <div class="review-item">
          <div class="review-item-head">
            <span class="review-item-title">R${h.roundId}: ${escapeHtml(h.title)}</span>
            <span class="review-chip ${h.correct ? "ok" : "miss"}">
              ${h.correct ? `+${h.points}` : h.timedOut ? "TIMEOUT" : "MISSED"}
            </span>
          </div>
          <p><strong>Your choice:</strong> ${escapeHtml(h.chosenText)}</p>
          <p><strong>Legal rule:</strong> ${escapeHtml(h.legalRule)}</p>
        </div>`
      )
      .join("");

    els.endSyncNote.textContent = "LOG://SAVING_SCORE…";
    setView("end");

    const res = await SYNC.saveScore({
      name: game.name,
      rollNo: game.rollNo,
      score: game.score,
      balance: game.balance,
      composure: game.composure,
      correctCount,
      maxStreak: game.maxStreak,
      paidInRound5: game.paidInRound5,
      badge: badge.label,
      badgeKey: badge.key,
      missedRounds
    });

    SYNC.reportProgress({ name: game.name, rollNo: game.rollNo, round: 7, lostMoney: game.paidInRound5, done: true });
    SYNC.pushEvent({
      type: "done",
      rollNo: game.rollNo,
      name: game.name,
      text: `${game.rollNo} finished · ${game.score.toLocaleString("en-IN")} pts`
    });

    els.endSyncNote.textContent =
      res.mode === "firebase"
        ? "LOG://STREAMED_LIVE_TO_PROJECTOR"
        : "LOG://SAVED_LOCAL_DEMO_MODE";
  }

  // ==================== PRESENTER / LEADERBOARD ====================
  function renderLeaderboard({ entries, mode, roomId }) {
    const isLive = mode === "firebase";
    const label = isLive ? "LIVE_FIREBASE" : "LOCAL_DEMO";

    if (els.syncStatusEntry) {
      els.syncStatusEntry.textContent = label;
      els.syncStatusEntry.classList.toggle("live", isLive);
    }

    els.tableRoomLabel.textContent = `Room: ${roomId}`;

    const stats = SYNC.computeAnalytics(entries);
    const totalRoomLoss = stats.lostCount * STARTING_BALANCE;
    els.roomLossAmount.textContent = formatCurrency(totalRoomLoss);
    els.roomLossSub.textContent =
      stats.lostCount === 0
        ? "No student has fallen for Round 5 yet."
        : `${stats.lostCount} of ${stats.total} finished students (${stats.lostPct}%) transferred ₹50,000.`;

    if (totalRoomLoss > lastTotalRoomLoss && els.roomLossBanner) {
      els.roomLossBanner.classList.remove("loss-bump");
      void els.roomLossBanner.offsetWidth;
      els.roomLossBanner.classList.add("loss-bump");
    }
    lastTotalRoomLoss = totalRoomLoss;

    els.kpiPlayers.textContent = String(stats.total);
    els.kpiAvgScore.textContent = stats.avgScore.toLocaleString("en-IN");
    els.kpiLostMoney.textContent = stats.total ? `${stats.lostPct}% (${stats.lostCount})` : "0%";
    els.kpiScamProof.textContent = String(stats.scamProofCount);

    if (!stats.topMissed.length) {
      els.mostMissedContainer.innerHTML =
        `<p class="panel-sub" style="margin:0;">Once students finish, the 1–2 most missed rounds appear here as live talking points.</p>`;
    } else {
      els.mostMissedContainer.innerHTML = stats.topMissed
        .map((m) => {
          const round = ROUNDS.find((r) => r.id === m.roundId);
          if (!round) return "";
          return `
            <div class="missed-card">
              <div class="missed-card-top">
                <span class="missed-card-title">R${round.id}: ${escapeHtml(round.shortTitle)}</span>
                <span class="missed-pct">${m.pct}% missed</span>
              </div>
              <div class="missed-bar">
                <div class="missed-bar-fill" style="width:${m.pct}%"></div>
              </div>
              <p class="missed-talk">${escapeHtml(round.talkingPoint)}</p>
            </div>`;
        })
        .join("");
    }

    const hasEntries = entries.length > 0;
    els.leaderboardEmpty.classList.toggle("hidden", hasEntries);
    els.leaderboardTableWrap.classList.toggle("hidden", !hasEntries);

    els.leaderboardBody.innerHTML = entries
      .map((p, idx) => {
        const badgeClass = p.badgeKey === "safe" ? "safe" : p.badgeKey === "lost" ? "lost" : "risk";
        const shortBadge =
          p.badgeKey === "safe" ? "Scam-Proof" : p.badgeKey === "lost" ? "Lost ₹50k" : "High-Risk";
        return `
          <tr class="${idx === 0 ? "rank-1" : ""}">
            <td class="rank-num">#${idx + 1}</td>
            <td>
              <span class="student-name">${escapeHtml(p.name)}</span>
              <span class="student-roll">${escapeHtml(p.rollNo)}</span>
            </td>
            <td><span class="tbl-badge ${badgeClass}">${shortBadge}</span></td>
            <td class="num ${p.balance === 0 ? "bal-zero" : ""}">${formatCurrency(p.balance)}</td>
            <td class="num">${p.correctCount}/${ROUNDS.length}</td>
            <td class="num"><strong>${Number(p.score || 0).toLocaleString("en-IN")}</strong></td>
          </tr>`;
      })
      .join("");
  }

  // ==================== EVENT BINDINGS ====================
  const ROLL_PATTERN = /^2\dBEE\d{3}$/;

  els.playerRoll.addEventListener("input", () => {
    const pos = els.playerRoll.selectionStart;
    const cleaned = els.playerRoll.value.toUpperCase().replace(/\s+/g, "");
    if (cleaned !== els.playerRoll.value) {
      els.playerRoll.value = cleaned;
      if (pos !== null) {
        els.playerRoll.setSelectionRange(Math.min(pos, cleaned.length), Math.min(pos, cleaned.length));
      }
    }
  });

  els.entryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = els.playerName.value.trim();
    const rollNo = els.playerRoll.value.trim().toUpperCase();
    if (!name || !rollNo) {
      els.entryError.textContent = "Enter both Name and Roll No. to begin.";
      els.entryError.classList.remove("hidden");
      return;
    }
    if (!ROLL_PATTERN.test(rollNo)) {
      els.entryError.textContent = "Invalid Roll No. Use the format 2_BEE___ (e.g. 24BEE042).";
      els.entryError.classList.remove("hidden");
      els.playerRoll.focus();
      return;
    }
    els.playerRoll.value = rollNo;
    els.entryError.classList.add("hidden");
    startGame(name, rollNo);
  });

  els.presenterToggleBtn.addEventListener("click", togglePresenterView);

  els.pinCancelBtn.addEventListener("click", () => els.pinModal.classList.add("hidden"));
  els.pinModal.addEventListener("click", (e) => {
    if (e.target === els.pinModal) els.pinModal.classList.add("hidden");
  });
  els.pinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const expected = String(window.APP_PRESENTER_PIN ?? "1930").trim();
    const entered = els.pinInput.value.trim();
    if (entered && entered === expected) {
      unlockPresenter();
      els.pinModal.classList.add("hidden");
      openPresenterNow();
    } else {
      els.pinError.classList.remove("hidden");
      const card = els.pinForm;
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      els.pinInput.select();
    }
  });

  els.brandHomeBtn.addEventListener("click", () => {
    if (currentView === "presenter") {
      setView(returnViewFromPresenter || "entry");
      if (returnViewFromPresenter === "game" && game.pausedForPresenter && !game.locked && !game.gateOpen) {
        game.pausedForPresenter = false;
        resumeRoundTimer();
      }
      return;
    }
    resetToNextPlayer();
  });

  els.correctNextBtn.addEventListener("click", advanceNextRound);
  els.debriefContinueBtn.addEventListener("click", advanceNextRound);

  els.reviewToggleBtn.addEventListener("click", () => {
    const expanded = els.reviewToggleBtn.getAttribute("aria-expanded") === "true";
    els.reviewToggleBtn.setAttribute("aria-expanded", String(!expanded));
    els.reviewList.classList.toggle("hidden", expanded);
  });

  els.endNextPlayerBtn.addEventListener("click", resetToNextPlayer);

  els.clearLeaderboardBtn.addEventListener("click", () => els.confirmModal.classList.remove("hidden"));
  els.confirmCancelBtn.addEventListener("click", () => els.confirmModal.classList.add("hidden"));
  els.confirmModal.addEventListener("click", (e) => {
    if (e.target === els.confirmModal) els.confirmModal.classList.add("hidden");
  });
  els.confirmOkBtn.addEventListener("click", async () => {
    els.confirmModal.classList.add("hidden");
    await SYNC.clearAll();
    showSystemToast("LEADERBOARD CLEARED");
  });

  function renderLiveFeed({ active, events }) {
    els.kpiPlayingNow.textContent = String(active.length);
    if (!events.length) {
      els.liveFeedBox.innerHTML = `<div class="rlb-feed-empty">&gt; Waiting for live classroom activity…</div>`;
      return;
    }
    els.liveFeedBox.innerHTML = events
      .slice(0, 4)
      .map((ev) => {
        const cls = ev.type === "loss" ? "ev-loss" : ev.type === "done" ? "ev-done" : "ev-join";
        const prefix = ev.type === "loss" ? "ALERT" : ev.type === "done" ? "DONE" : "JOIN";
        return `<div class="rlb-feed-item ${cls}">[${prefix}] ${escapeHtml(ev.text)}</div>`;
      })
      .join("");
  }

  startInterceptTicker();
  SYNC.subscribe(renderLeaderboard);
  SYNC.subscribeLive(renderLiveFeed);
  SYNC.init();
})();
