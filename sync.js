/**
 * Real-time Leaderboard Sync Layer
 * ------------------------------------------------------------------
 * 1. If real Firebase keys are pasted in firebase-config.js, lazily
 *    loads Firebase Realtime Database v10 from CDN and streams live.
 * 2. Otherwise (or if offline/weak campus Wi-Fi blocks Firebase), runs
 *    seamlessly on localStorage + BroadcastChannel across tabs.
 */
(function () {
  const ROOM_ID = (window.APP_ROOM_ID || "icc-article21-session-1").replace(/[^a-zA-Z0-9_-]/g, "");
  const STORAGE_KEY = `digital_arrest_lb_${ROOM_ID}_v1`;
  const ACTIVE_KEY = `digital_arrest_active_${ROOM_ID}_v1`;
  const EVENTS_KEY = `digital_arrest_events_${ROOM_ID}_v1`;
  const CHANNEL_NAME = `digital_arrest_channel_${ROOM_ID}`;

  const listeners = new Set();
  const liveListeners = new Set();
  let mode = "local"; // "local" | "firebase"
  let entries = readJson(STORAGE_KEY, []);
  let activePlayers = readJson(ACTIVE_KEY, {});
  let liveEvents = readJson(EVENTS_KEY, []);
  let fbApp = null;
  let fbDb = null;
  let fbRefs = null; // { ref, set, push, remove, onValue }
  let broadcastChannel = null;
  let initPromise = null;

  function isFirebaseConfigured() {
    const cfg = window.APP_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== "object") return false;
    const apiKey = String(cfg.apiKey || "").trim();
    const dbUrl = String(cfg.databaseURL || "").trim();
    const projectId = String(cfg.projectId || "").trim();
    if (!apiKey || !dbUrl || !projectId) return false;
    if (
      apiKey.includes("YOUR_FIREBASE") ||
      dbUrl.includes("YOUR_PROJECT_ID") ||
      projectId.includes("YOUR_PROJECT_ID")
    ) {
      return false;
    }
    return true;
  }

  function sanitizeKey(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "_")
      .slice(0, 64) || `anon_${Date.now()}`;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Storage quota or private mode
    }
  }

  function readLocalEntries() {
    const parsed = readJson(STORAGE_KEY, []);
    return Array.isArray(parsed) ? parsed : [];
  }

  function writeLocalEntries(list) {
    writeJson(STORAGE_KEY, list);
  }

  function getActiveSnapshot() {
    const now = Date.now();
    const list = Object.values(activePlayers || {}).filter(
      (p) => p && now - (Number(p.updatedAt) || 0) < 12 * 60 * 1000
    );
    return list;
  }

  function getRecentEvents() {
    const arr = Array.isArray(liveEvents) ? liveEvents : Object.values(liveEvents || {});
    return [...arr]
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .slice(0, 8);
  }

  function notifyLive() {
    const payload = {
      active: getActiveSnapshot(),
      events: getRecentEvents(),
      mode
    };
    liveListeners.forEach((cb) => {
      try {
        cb(payload);
      } catch (err) {
        console.error("Live listener error:", err);
      }
    });
  }

  function sortEntries(list) {
    return [...list].sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      if ((b.balance || 0) !== (a.balance || 0)) return (b.balance || 0) - (a.balance || 0);
      if ((b.correctCount || 0) !== (a.correctCount || 0)) return (b.correctCount || 0) - (a.correctCount || 0);
      return (a.timestamp || 0) - (b.timestamp || 0);
    });
  }

  function notify() {
    const sorted = sortEntries(entries);
    listeners.forEach((cb) => {
      try {
        cb({ entries: sorted, mode, roomId: ROOM_ID });
      } catch (err) {
        console.error("Leaderboard listener error:", err);
      }
    });
  }

  function setupLocalCrossTabSync() {
    if (typeof BroadcastChannel !== "undefined") {
      try {
        broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
        broadcastChannel.onmessage = () => {
          if (mode === "local") {
            entries = readLocalEntries();
            activePlayers = readJson(ACTIVE_KEY, {});
            liveEvents = readJson(EVENTS_KEY, []);
            notify();
            notifyLive();
          }
        };
      } catch {
        broadcastChannel = null;
      }
    }

    window.addEventListener("storage", (evt) => {
      if (mode !== "local") return;
      if (evt.key === STORAGE_KEY) {
        entries = readLocalEntries();
        notify();
      }
      if (evt.key === ACTIVE_KEY || evt.key === EVENTS_KEY) {
        activePlayers = readJson(ACTIVE_KEY, {});
        liveEvents = readJson(EVENTS_KEY, []);
        notifyLive();
      }
    });
  }

  async function init() {
    if (initPromise) return initPromise;

    initPromise = (async () => {
      setupLocalCrossTabSync();

      if (!isFirebaseConfigured()) {
        mode = "local";
        entries = readLocalEntries();
        notify();
        return { mode, roomId: ROOM_ID };
      }

      try {
        // Dynamically load Firebase modular SDK v10 only when configured
        const [{ initializeApp }, dbMod] = await Promise.all([
          import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
          import("https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js")
        ]);

        fbApp = initializeApp(window.APP_FIREBASE_CONFIG);
        fbDb = dbMod.getDatabase(fbApp);
        fbRefs = {
          ref: dbMod.ref,
          set: dbMod.set,
          push: dbMod.push,
          remove: dbMod.remove,
          onValue: dbMod.onValue
        };

        const sessionRef = fbRefs.ref(fbDb, `sessions/${ROOM_ID}/entries`);
        fbRefs.onValue(
          sessionRef,
          (snapshot) => {
            const val = snapshot.val();
            entries = val ? Object.values(val) : [];
            mode = "firebase";
            notify();
            notifyLive();
          },
          (err) => {
            console.warn("Firebase listen failed, falling back to localStorage:", err);
            mode = "local";
            entries = readLocalEntries();
            notify();
            notifyLive();
          }
        );

        fbRefs.onValue(fbRefs.ref(fbDb, `sessions/${ROOM_ID}/active`), (snapshot) => {
          activePlayers = snapshot.val() || {};
          notifyLive();
        });

        fbRefs.onValue(fbRefs.ref(fbDb, `sessions/${ROOM_ID}/events`), (snapshot) => {
          const val = snapshot.val();
          liveEvents = val ? Object.values(val) : [];
          notifyLive();
        });

        mode = "firebase";
        notify();
        notifyLive();
      } catch (err) {
        console.warn("Firebase unavailable, running in localStorage mode:", err);
        mode = "local";
        entries = readLocalEntries();
        notify();
      }

      return { mode, roomId: ROOM_ID };
    })();

    return initPromise;
  }

  async function saveScore(record) {
    const key = sanitizeKey(record.rollNo || `${record.name}_${Date.now()}`);
    const payload = {
      key,
      name: String(record.name || "Student").trim().slice(0, 48),
      rollNo: String(record.rollNo || "N/A").trim().slice(0, 24),
      score: Math.round(Number(record.score) || 0),
      balance: Number(record.balance) || 0,
      composure: Math.round(Number(record.composure) || 0),
      correctCount: Number(record.correctCount) || 0,
      maxStreak: Number(record.maxStreak) || 0,
      paidInRound5: Boolean(record.paidInRound5),
      badge: String(record.badge || "High-Risk Target"),
      badgeKey: String(record.badgeKey || "risk"),
      missedRounds: Array.isArray(record.missedRounds) ? record.missedRounds : [],
      timestamp: Date.now()
    };

    if (mode === "firebase" && fbDb && fbRefs) {
      try {
        const entryRef = fbRefs.ref(fbDb, `sessions/${ROOM_ID}/entries/${key}`);
        await fbRefs.set(entryRef, payload);
        return { ok: true, mode: "firebase", entry: payload };
      } catch (err) {
        console.warn("Firebase write failed, saving locally:", err);
      }
    }

    // Local fallback (always upsert by normalized roll number)
    const current = readLocalEntries();
    const idx = current.findIndex((item) => item.key === key);
    if (idx >= 0) {
      current[idx] = payload;
    } else {
      current.push(payload);
    }
    writeLocalEntries(current);
    entries = current;
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: "update" });
      } catch {
        // ignore
      }
    }
    notify();
    return { ok: true, mode: "local", entry: payload };
  }

  async function clearAll() {
    if (mode === "firebase" && fbDb && fbRefs) {
      try {
        await fbRefs.remove(fbRefs.ref(fbDb, `sessions/${ROOM_ID}`));
      } catch (err) {
        console.warn("Firebase clear failed:", err);
      }
    }

    writeLocalEntries([]);
    writeJson(ACTIVE_KEY, {});
    writeJson(EVENTS_KEY, []);
    entries = [];
    activePlayers = {};
    liveEvents = [];
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: "clear" });
      } catch {
        // ignore
      }
    }
    notify();
    notifyLive();
  }

  async function reportProgress({ name, rollNo, round, lostMoney, done }) {
    const key = sanitizeKey(rollNo || name);
    if (mode === "firebase" && fbDb && fbRefs) {
      try {
        const activeRef = fbRefs.ref(fbDb, `sessions/${ROOM_ID}/active/${key}`);
        if (done) {
          await fbRefs.remove(activeRef);
        } else {
          await fbRefs.set(activeRef, {
            key,
            name: String(name || "Student").trim().slice(0, 48),
            rollNo: String(rollNo || "").trim().slice(0, 24),
            round: Number(round) || 1,
            lostMoney: Boolean(lostMoney),
            updatedAt: Date.now()
          });
        }
        return;
      } catch {
        // Fall through to local
      }
    }

    const current = readJson(ACTIVE_KEY, {});
    if (done) {
      delete current[key];
    } else {
      current[key] = {
        key,
        name: String(name || "Student").trim().slice(0, 48),
        rollNo: String(rollNo || "").trim().slice(0, 24),
        round: Number(round) || 1,
        lostMoney: Boolean(lostMoney),
        updatedAt: Date.now()
      };
    }
    writeJson(ACTIVE_KEY, current);
    activePlayers = current;
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: "active" });
      } catch {
        // ignore
      }
    }
    notifyLive();
  }

  async function pushEvent({ type, rollNo, name, text }) {
    const item = {
      type: String(type || "info"),
      rollNo: String(rollNo || "").slice(0, 24),
      name: String(name || "").slice(0, 48),
      text: String(text || "").slice(0, 120),
      ts: Date.now()
    };

    if (mode === "firebase" && fbDb && fbRefs) {
      try {
        await fbRefs.push(fbRefs.ref(fbDb, `sessions/${ROOM_ID}/events`), item);
        return;
      } catch {
        // Fall through to local
      }
    }

    const current = readJson(EVENTS_KEY, []);
    const next = [item, ...(Array.isArray(current) ? current : [])].slice(0, 12);
    writeJson(EVENTS_KEY, next);
    liveEvents = next;
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: "event" });
      } catch {
        // ignore
      }
    }
    notifyLive();
  }

  function subscribeLive(callback) {
    liveListeners.add(callback);
    callback({ active: getActiveSnapshot(), events: getRecentEvents(), mode });
    return () => liveListeners.delete(callback);
  }

  function subscribe(callback) {
    listeners.add(callback);
    callback({ entries: sortEntries(entries), mode, roomId: ROOM_ID });
    return () => listeners.delete(callback);
  }

  function computeAnalytics(list) {
    const total = list.length;
    if (!total) {
      return {
        total: 0,
        avgScore: 0,
        lostCount: 0,
        lostPct: 0,
        scamProofCount: 0,
        topMissed: []
      };
    }

    let scoreSum = 0;
    let lostCount = 0;
    let scamProofCount = 0;
    const missCounts = {};

    list.forEach((p) => {
      scoreSum += Number(p.score) || 0;
      if (p.paidInRound5 || Number(p.balance) === 0) lostCount += 1;
      if (p.badgeKey === "safe") scamProofCount += 1;
      if (Array.isArray(p.missedRounds)) {
        p.missedRounds.forEach((roundId) => {
          missCounts[roundId] = (missCounts[roundId] || 0) + 1;
        });
      }
    });

    const topMissed = Object.entries(missCounts)
      .map(([roundId, count]) => ({
        roundId: Number(roundId),
        count,
        pct: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count || a.roundId - b.roundId)
      .slice(0, 2);

    return {
      total,
      avgScore: Math.round(scoreSum / total),
      lostCount,
      lostPct: Math.round((lostCount / total) * 100),
      scamProofCount,
      topMissed
    };
  }

  window.LeaderboardSync = {
    init,
    saveScore,
    clearAll,
    reportProgress,
    pushEvent,
    subscribe,
    subscribeLive,
    computeAnalytics,
    getRoomId: () => ROOM_ID,
    getMode: () => mode
  };
})();
