(() => {
  const settings = window.mosskinSettings;
  const saveKey = "faemoss.mosskin.v1";
  const max = settings.maxFullness;
  const speech = document.querySelector("#speech");
  const meter = document.querySelector("#fullness");
  const readout = document.querySelector("#fullness-value");
  const feed = document.querySelector("#feed");
  const talk = document.querySelector("#talk");
  const canvas = document.querySelector("#woodland");
  const ctx = canvas.getContext("2d");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function load() {
    let data;
    try {
      data = JSON.parse(localStorage.getItem(saveKey));
    } catch {
      // Storage can be blocked, or the saved JSON can be invalid.
    }
    const fullness = Number.isFinite(data?.fullness)
      ? data.fullness
      : settings.startingFullness;
    return {
      fullness: Math.max(0, Math.min(max, fullness)),
      visits: Number.isSafeInteger(data?.visits) && data.visits >= 0 ? data.visits : 0
    };
  }

  function save() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(state));
    } catch {
      // The widget remains playable for this visit.
    }
  }

  function say(lines) {
    const choices = lines.filter(line => line !== speech.textContent);
    const pool = choices.length ? choices : lines;
    speech.textContent = pool[Math.floor(Math.random() * pool.length)] ?? "";
  }

  function updateMeter() {
    meter.max = max;
    meter.value = state.fullness;
    readout.textContent = Math.round(100 * state.fullness / max) + "%";
  }

  function rect(color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function mushroom(x, y, cap) {
    rect("#ded0a7", x + 3, y + 4, 2, 5);
    rect(cap, x + 1, y + 1, 6, 4);
    rect(cap, x, y + 3, 8, 2);
    rect("#f2d9ac", x + 2, y + 2, 1, 1);
    rect("#f2d9ac", x + 5, y + 3, 1, 1);
  }

  function woodland() {
    rect("#304940", 0, 0, 160, 100);
    rect("#3d5747", 0, 29, 160, 47);
    for (const x of [13, 35, 52, 106, 123, 148]) {
      rect("#294139", x, 0, 3, 78);
      rect("#294139", x - 4, 33, 5, 2);
      rect("#526752", x + 3, 17, 1, 56);
    }
    rect("#21372e", 0, 57, 23, 23);
    rect("#21372e", 137, 53, 23, 28);
    rect("#21372e", 0, 0, 9, 82);
    rect("#21372e", 151, 0, 9, 82);
    rect("#4a6343", 0, 76, 160, 24);
    rect("#344c35", 0, 88, 160, 12);
    rect("#58734a", 27, 81, 105, 10);
    rect("#60794e", 45, 79, 66, 13);
    rect("#536c44", 41, 91, 79, 3);
    for (const [x, y] of [[13, 80], [23, 93], [46, 85], [58, 95], [105, 91], [117, 82], [140, 94], [150, 86]]) {
      rect("#88a25e", x, y, 1, 3);
      rect("#88a25e", x + 1, y + 1, 2, 1);
    }
    for (const [x, y] of [[18, 31], [28, 47], [42, 36], [50, 57], [111, 52], [134, 39], [145, 28]]) {
      rect("#a9b67b", x, y, 1, 1);
    }
    mushroom(17, 77, "#ca826b");
    mushroom(27, 84, "#a96360");
    mushroom(126, 76, "#d28b70");
    mushroom(137, 82, "#a96360");
  }

  function goblin() {
    rect("#344a34", 65, 85, 30, 4);
    rect("#40573a", 62, 86, 36, 2);

    ctx.save();
    ctx.translate(80, happy ? 48 : 52);
    const ink = "#263c2b";
    const green = "#8eb253";
    const light = "#adc973";
    rect(ink, -9, 22, 18, 12);
    rect("#765648", -7, 23, 14, 8);
    rect("#b08a62", -2, 23, 4, 5);
    rect(ink, -10, 30, 8, 4);
    rect(ink, 2, 30, 8, 4);
    rect(green, -12, happy ? 19 : 24, 4, 5);
    rect(green, 8, happy ? 19 : 24, 4, 5);

    rect(ink, -18, 6, 36, 9);
    rect(ink, -16, 15, 32, 3);
    rect("#6b9247", -16, 8, 32, 6);
    rect("#d28c78", -14, 10, 28, 3);
    rect(ink, -11, 3, 22, 20);
    rect(ink, -8, 0, 16, 24);
    rect(green, -9, 5, 18, 16);
    rect(green, -7, 2, 14, 20);
    rect(light, -7, 4, 14, 4);
    rect("#496f3f", -4, 1, 8, 3);
    rect("#496f3f", 0, -2, 5, 3);
    rect("#719b48", -3, 14, 6, 4);
    rect("#c99074", -8, 16, 3, 2);
    rect("#c99074", 5, 16, 3, 2);

    rect(ink, -6, 10, 2, blinking || happy ? 1 : 4);
    rect(ink, 4, 10, 2, blinking || happy ? 1 : 4);
    rect(ink, -2, 19, 4, happy ? 2 : 1);
    ctx.restore();

    if (happy) {
      rect("#ead088", 99, 50, 1, 5);
      rect("#ead088", 97, 52, 5, 1);
      rect("#d98a93", 57, 57, 2, 1);
      rect("#d98a93", 56, 58, 4, 2);
      rect("#d98a93", 57, 60, 2, 1);
    }
  }

  function render() {
    if (!ctx) return;
    woodland();
    goblin();
  }

  function blinkLater() {
    window.setTimeout(() => {
      if (!motion.matches && !document.hidden) {
        blinking = true;
        render();
        window.setTimeout(() => {
          blinking = false;
          render();
        }, 140);
      }
      blinkLater();
    }, 2300 + Math.random() * 2800);
  }

  const state = load();
  const greeting = state.visits ? settings.returnGreetings : settings.firstGreetings;
  state.visits = Math.min(Number.MAX_SAFE_INTEGER, state.visits + 1);
  save();

  let blinking = false;
  let happy = false;
  let reactionTimer;
  feed.addEventListener("click", () => {
    if (state.fullness >= max) {
      say(settings.full);
      return;
    }
    state.fullness = Math.min(max, state.fullness + settings.berryFullness);
    say(settings.fed);
    updateMeter();
    save();

    if (!motion.matches) {
      happy = true;
      render();
      window.clearTimeout(reactionTimer);
      reactionTimer = window.setTimeout(() => {
        happy = false;
        render();
      }, 420);
    }
  });

  talk.addEventListener("click", () => say(settings.dialogue));
  say(greeting);
  updateMeter();
  render();
  blinkLater();
  feed.disabled = false;
  talk.disabled = false;
})();
