// ===== SPACE CLICKER v2 - FIXED FINAL VERSION =====

console.log("TG OBJECT:", window.Telegram?.WebApp);
console.log("INIT DATA:", window.Telegram?.WebApp?.initData);
console.log("INIT DATA UNSAFE:", window.Telegram?.WebApp?.initDataUnsafe);

(function () {
  const SAVE_KEY = "space_clicker_v2_save";

  // =========================
  // TELEGRAM SAFE INIT (FIXED)
  // =========================

  function getTelegramUser() {
    const tg = window.Telegram?.WebApp;

    if (!tg) {
      return {
        isTelegram: false,
        user: { id: "guest", first_name: "Guest", username: "guest" }
      };
    }

    try {
      tg.ready();
      tg.expand?.();
    } catch (e) {}

    const user = tg.initDataUnsafe?.user;

    return {
      isTelegram: !!user,
      user: user || { id: "guest", first_name: "Guest", username: "guest" }
    };
  }

  // ⚠️ ВАЖНО: теперь не фиксируем guest слишком рано
  const TG = getTelegramUser();

  window.IS_TELEGRAM = TG.isTelegram;
  window.USER = TG.user;

  // =========================
  // GLOBAL STATE
  // =========================

  window.state = window.state || {
    coins: 0,
    energy: 100
  };

  // =========================
  // SAVE SYSTEM
  // =========================

  function load() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function save(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {}
  }

  let data = load();

  data.coins = data.coins || 0;
  data.energy = data.energy || 100;
  data.lastLogin = data.lastLogin || Date.now();
  data.lastDaily = data.lastDaily || 0;
  data.streak = data.streak || 1;

  function syncToGame() {
    window.state.coins = data.coins;
    window.state.energy = data.energy;
  }

  function syncFromGame() {
    data.coins = window.state.coins;
    data.energy = window.state.energy;
  }

  // =========================
  // OFFLINE REWARD
  // =========================

  const diff = Math.min(Date.now() - data.lastLogin, 12 * 60 * 60 * 1000);
  const offlineGain = Math.floor(diff / 1000 / 10);

  data.coins += offlineGain;

  // =========================
  // DAILY REWARD
  // =========================

  function checkDaily() {
    const day = 24 * 60 * 60 * 1000;

    if (Date.now() - data.lastDaily > day) {
      data.streak = (data.streak % 7) + 1;
      data.lastDaily = Date.now();

      const reward = 500 * data.streak;
      data.coins += reward;
    }
  }

  checkDaily();

  // =========================
  // CLICK SYSTEM
  // =========================

  document.addEventListener("click", function () {
    window.state.coins += 1;
    data.coins = window.state.coins;
  });

  // critical tap
  document.addEventListener("click", function () {
    if (Math.random() < 0.05) {
      window.state.coins += 10;
      data.coins = window.state.coins;
    }
  });

  // =========================
  // RANDOM EVENTS
  // =========================

  setInterval(() => {
    if (Math.random() < 0.15) {
      const reward = Math.floor(Math.random() * 500) + 50;
      window.state.coins += reward;
      data.coins = window.state.coins;
    }
  }, 15000);

  // =========================
  // AUTO SAVE
  // =========================

  setInterval(() => {
    syncFromGame();
    save(data);
  }, 5000);

  // =========================
  // START GAME
  // =========================

  window.addEventListener("load", () => {
    syncToGame();

    console.log("SPACE CLICKER LOADED");
    console.log("TELEGRAM MODE:", window.IS_TELEGRAM);
    console.log("USER:", window.USER);
  });

})();
