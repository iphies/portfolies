/*
 * A tiny original mini-game, playable on the sCAPE case study page.
 * Not part of the actual sCAPE project -- a small playable tribute built
 * for fun: a little dungeon room platformer using sCAPE's own level-art
 * sprites. Vanilla canvas, no dependencies.
 *
 * Room layout (5 sprites from the "Level elements" sheet):
 *   1. platform1 -- jumpable ledge
 *   2. window    -- background only
 *   3. torch     -- background only, flame animates left/right
 *   4. wall      -- background only
 *   5. platform2 -- jumpable ledge
 */
(function () {
  var canvas = document.getElementById('scape-game-canvas');
  if (!canvas) return;

  var startBtn = document.getElementById('scape-start-btn');
  var shootBtn = document.getElementById('scape-shoot-btn');
  var muteBtn = document.getElementById('scape-mute-btn');
  var volumeSelect = document.getElementById('scape-volume-select');
  var dpadBtns = document.querySelectorAll('.scape-dpad-btn');

  // Logical drawing space stays 288x162 -- all geometry below is written
  // against these coordinates. The canvas itself renders at RENDER_SCALE
  // times that (set below) for a crisp, high-DPI-quality image instead of
  // a blocky low-res one, without having to rescale every constant.
  var W = 288;
  var H = 162;
  var RENDER_SCALE = 3;
  canvas.width = W * RENDER_SCALE;
  canvas.height = H * RENDER_SCALE;
  var ctx = canvas.getContext('2d');
  ctx.scale(RENDER_SCALE, RENDER_SCALE);

  // -- room geometry (in the 288x162 logical space) ---------------------
  var FLOOR = { x: 0, y: 144, w: 288, h: 18 };
  var PLATFORM_1 = { x: 19, y: 107, w: 67, h: 20 };
  var PLATFORM_2 = { x: 202, y: 79, w: 67, h: 20 };
  var WINDOW = { x: 140, y: 66, w: 26, h: 20 };

  // Two torch sconces mounted at the same height on opposite sides of the
  // room -- TORCH_LEFT mirrors TORCH's y so they read as a matching pair.
  var TORCH = { x: 225, y: 100, w: 26, h: 28 };
  var TORCH_LEFT = { x: 92, y: TORCH.y, w: 26, h: 28 };
  var TORCHES = [TORCH, TORCH_LEFT];

  // Small decorative wall patches. WALL_LEFT/WALL_RIGHT are always shown,
  // anchored to the far edges of the room; two more are picked at random
  // (but overlap-safe) spots each time the page loads, for extra variety.
  var WALL_W = 24;
  var WALL_H = 14;
  var WALL_LEFT = { x: 2, y: 70, w: WALL_W, h: WALL_H };
  var WALL_RIGHT = { x: 260, y: 36, w: WALL_W, h: WALL_H };
  var WALL_SPOTS = [
    { x: 6, y: 18 },
    { x: 95, y: 60 },
    { x: 170, y: 30 },
    { x: 96, y: 128 },
    { x: 130, y: 14 }
  ];

  function pickWalls() {
    var pool = WALL_SPOTS.slice();
    var picks = [];
    for (var i = 0; i < 2 && pool.length; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      var spot = pool.splice(idx, 1)[0];
      picks.push({ x: spot.x, y: spot.y, w: WALL_W, h: WALL_H });
    }
    return picks;
  }

  var WALLS = [WALL_LEFT, WALL_RIGHT].concat(pickWalls());

  var SURFACES = [FLOOR, PLATFORM_1, PLATFORM_2];

  // -- sprite images -----------------------------------------------------
  function loadImg(src) {
    var img = new Image();
    img.src = src;
    return img;
  }

  var sprites = {
    floor: loadImg('img/scape-sprite-floor.png'),
    platform1: loadImg('img/scape-sprite-platform1.png'),
    platform2: loadImg('img/scape-sprite-platform2.png'),
    window: loadImg('img/scape-sprite-window.png'),
    torch: loadImg('img/scape-torch-base.svg'),
    wall: loadImg('img/scape-sprite-wall.png'),
    splash: loadImg('img/scape-splash-solid.png'),
    flame: loadImg('img/scape-torch-full.svg'),
    hero: loadImg('img/scape-char-full.svg'),
    enemy: loadImg('img/scape-enemy-full.svg')
  };

  var HERO_SPRITE_W = 17;
  var HERO_SPRITE_H = HERO_SPRITE_W * (196 / 149);

  var ENEMY_SPRITE_W = 42;
  var ENEMY_SPRITE_H = ENEMY_SPRITE_W * (176 / 211);

  // scape-torch-base.svg and scape-torch-full.svg share the same 94x98
  // source coordinate space (the flame was cut out of the base by removing
  // its two fill colors), so the same scale maps both onto TORCH -- the
  // animated flame lines up exactly with the gap left in the static brick.
  var TORCH_SRC_W = 94;
  var TORCH_SRC_H = 98;
  var FLAME_SRC = { x: 40, y: 24, w: 20, h: 36 };

  function drawContain(img, w, h) {
    if (!(img.complete && img.naturalWidth > 0)) return;
    var scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    var dw = img.naturalWidth * scale;
    var dh = img.naturalHeight * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function drawSprite(img, rect) {
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
    }
  }

  // -- audio (tiny synthesized blips, no audio files needed) -------------
  var audioCtx = null;
  var soundOn = false;
  // Everything below scales off this -- the volume dropdown just changes
  // this number, no separate mute logic needed per sound.
  var masterVolume = volumeSelect ? parseFloat(volumeSelect.value) : 0.5;

  function playJumpSound() {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var now = audioCtx.currentTime;

      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);

      gain.gain.setValueAtTime(0.16 * masterVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch (err) {
      /* Web Audio unsupported or blocked -- fail silently */
    }
  }

  // One-shot jingle used for the win/lose screens -- a short run of notes
  // played back to back on a single oscillator (no looping).
  function playJingle(notes, noteSeconds, waveform, peak) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      var start = audioCtx.currentTime;
      notes.forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        var noteStart = start + i * noteSeconds;

        osc.type = waveform;
        osc.frequency.setValueAtTime(freq, noteStart);

        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(peak * masterVolume, noteStart + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + noteSeconds * 0.95);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(noteStart);
        osc.stop(noteStart + noteSeconds);
      });
    } catch (err) {
      /* Web Audio unsupported or blocked -- fail silently */
    }
  }

  function playWinSound() {
    // A quick rising triumphant arpeggio.
    playJingle([392.00, 523.25, 659.25, 783.99, 1046.50], 0.11, 'square', 0.14);
  }

  function playLoseSound() {
    // A short descending, slightly dissonant fall.
    playJingle([392.00, 349.23, 293.66, 220.00], 0.16, 'sawtooth', 0.12);
  }

  // -- background music: a tiny looping 8-bit arpeggio, synthesized the
  // same way as the jump sound (no audio files) and kept quiet so it sits
  // behind the game rather than over it. Starts/stops with the mute
  // toggle, same as everything else audio-related here.
  var BG_MUSIC_NOTES = [
    220.00, 261.63, 329.63, 440.00, 329.63, 261.63, 220.00, 261.63,
    196.00, 246.94, 293.66, 392.00, 293.66, 246.94, 196.00, 246.94
  ];
  var BG_NOTE_SECONDS = 0.18;
  var BG_MUSIC_PEAK = 0.045;
  var bgMusicTimerId = null;
  var bgMusicStep = 0;

  function playBgNote(freq) {
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    var now = audioCtx.currentTime;

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(BG_MUSIC_PEAK * masterVolume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + BG_NOTE_SECONDS * 0.9);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + BG_NOTE_SECONDS);
  }

  function scheduleBgMusic() {
    if (!soundOn) return;
    try {
      playBgNote(BG_MUSIC_NOTES[bgMusicStep % BG_MUSIC_NOTES.length]);
    } catch (err) {
      /* Web Audio unsupported or blocked -- fail silently */
    }
    bgMusicStep += 1;
    bgMusicTimerId = setTimeout(scheduleBgMusic, BG_NOTE_SECONDS * 1000);
  }

  function startBgMusic() {
    if (bgMusicTimerId !== null) return;
    bgMusicStep = 0;
    scheduleBgMusic();
  }

  function stopBgMusic() {
    if (bgMusicTimerId !== null) {
      clearTimeout(bgMusicTimerId);
      bgMusicTimerId = null;
    }
  }

  // -- hero + physics ------------------------------------------------
  var GRAVITY = 0.3;
  var JUMP_VELOCITY = -5.2;
  var DOUBLE_JUMP_VELOCITY = -6;
  var MOVE_SPEED = 1.7;

  var HERO_MAX_HP = 5;

  var hero = { x: 132, y: FLOOR.y - 16, w: 12, h: 16, vx: 0, vy: 0, grounded: true, facing: 1, jumpsLeft: 2, hp: HERO_MAX_HP, hitFlash: 0 };

  var state = {
    phase: 'splash',
    running: false,
    everStarted: false,
    gameEnded: null, // null | 'lose' | 'win'
    gameEndedAt: 0,
    keys: {},
    jumpQueued: false,
    shootQueued: false,
    lastShotTime: -9999
  };

  // -- blue flame projectiles -----------------------------------------
  var SHOOT_COOLDOWN = 260;
  var PROJECTILE_SPEED = 3.4;
  var projectiles = [];

  function spawnProjectile() {
    projectiles.push({
      x: hero.facing > 0 ? hero.x + hero.w : hero.x,
      y: hero.y + hero.h * 0.4,
      vx: PROJECTILE_SPEED * hero.facing
    });
  }

  function updateProjectiles() {
    for (var i = projectiles.length - 1; i >= 0; i--) {
      var p = projectiles[i];
      p.x += p.vx;

      var edx = p.x - (enemy.x + enemy.w / 2);
      var edy = p.y - (enemy.y + enemy.h / 2);
      if (Math.sqrt(edx * edx + edy * edy) < enemy.w / 2) {
        projectiles.splice(i, 1);
        enemy.hitFlash = 10;
        if (enemy.hp > 0) {
          enemy.hp -= 1;
          if (enemy.hp <= 0) endGame('win');
        }
        continue;
      }
      if (p.x < -10 || p.x > W + 10) projectiles.splice(i, 1);
    }
  }

  function drawProjectiles(t) {
    projectiles.forEach(function (p) {
      var flicker = 0.85 + Math.sin(t * 0.03 + p.x) * 0.15;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(flicker, flicker);

      ctx.fillStyle = '#2f7de0';
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.quadraticCurveTo(3, -1.5, 2, 2.5);
      ctx.quadraticCurveTo(0, 4, -2, 2.5);
      ctx.quadraticCurveTo(-3, -1.5, 0, -5);
      ctx.fill();

      ctx.fillStyle = '#a8d8ff';
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.quadraticCurveTo(1.6, -0.8, 1, 1.6);
      ctx.quadraticCurveTo(0, 2.6, -1, 1.6);
      ctx.quadraticCurveTo(-1.6, -0.8, 0, -3);
      ctx.fill();

      ctx.restore();
    });
  }

  // -- enemy: floating sun creature that drifts between a few spots in the
  // room over time (pausing at each, then gliding to the next) and shoots
  // light balls at the hero -----------------------------------------
  var ENEMY_WAYPOINTS = [
    { x: 230, y: 50 },  // near the torch, over platform 2's side
    { x: 40, y: 76 },   // hovering above platform 1
    { x: 140, y: 112 }  // sweeping low through the open middle
  ];
  var ENEMY_PAUSE_TIME = 2400;
  var ENEMY_TRAVEL_TIME = 1700;
  var ENEMY_PATROL_RANGE_X = 8;
  var ENEMY_PATROL_RANGE_Y = 5;

  var ENEMY_MAX_HP = 5;

  var enemyNav = { index: 0, nextIndex: 1, mode: 'pause', segmentStart: 0 };
  var enemy = {
    x: ENEMY_WAYPOINTS[0].x, y: ENEMY_WAYPOINTS[0].y, baseX: ENEMY_WAYPOINTS[0].x, baseY: ENEMY_WAYPOINTS[0].y,
    w: ENEMY_SPRITE_W, h: ENEMY_SPRITE_H, hitFlash: 0, lastShotTime: -9999, facing: 1, hp: ENEMY_MAX_HP
  };
  var ENEMY_SHOOT_INTERVAL = 1800;
  var LIGHT_BALL_SPEED = 2.1;
  var lightBalls = [];

  function easeInOut(p) {
    return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  }

  function updateEnemyNav(t) {
    if (enemyNav.segmentStart === 0) enemyNav.segmentStart = t;
    var elapsed = t - enemyNav.segmentStart;

    if (enemyNav.mode === 'pause') {
      var here = ENEMY_WAYPOINTS[enemyNav.index];
      enemy.baseX = here.x;
      enemy.baseY = here.y;
      if (elapsed > ENEMY_PAUSE_TIME) {
        enemyNav.mode = 'travel';
        enemyNav.segmentStart = t;
        enemyNav.nextIndex = (enemyNav.index + 1) % ENEMY_WAYPOINTS.length;
      }
    } else {
      var from = ENEMY_WAYPOINTS[enemyNav.index];
      var to = ENEMY_WAYPOINTS[enemyNav.nextIndex];
      var progress = Math.min(1, elapsed / ENEMY_TRAVEL_TIME);
      var eased = easeInOut(progress);
      enemy.baseX = from.x + (to.x - from.x) * eased;
      enemy.baseY = from.y + (to.y - from.y) * eased;
      if (progress >= 1) {
        enemyNav.index = enemyNav.nextIndex;
        enemyNav.mode = 'pause';
        enemyNav.segmentStart = t;
      }
    }
  }

  function spawnLightBall() {
    var cx = enemy.x + enemy.w / 2;
    var cy = enemy.y + enemy.h / 2;
    var dx = (hero.x + hero.w / 2) - cx;
    var dy = (hero.y + hero.h / 2) - cy;
    var dist = Math.sqrt(dx * dx + dy * dy) || 1;
    lightBalls.push({
      x: cx,
      y: cy,
      vx: (dx / dist) * LIGHT_BALL_SPEED,
      vy: (dy / dist) * LIGHT_BALL_SPEED
    });
  }

  // Once the win/lose screen shows, ignore restart input for a moment --
  // otherwise the very key/press that caused the hit (still being held,
  // or landing a split-second later) instantly restarts the game before
  // the player even sees the result.
  var RESTART_GRACE_MS = 1200;

  function endGame(result) {
    state.running = false;
    state.gameEnded = result;
    state.gameEndedAt = performance.now();
    stopBgMusic();
    if (result === 'win') playWinSound();
    else if (result === 'lose') playLoseSound();
  }

  function canRestart() {
    return performance.now() - state.gameEndedAt > RESTART_GRACE_MS;
  }

  function hitHero() {
    if (hero.hp > 0) {
      hero.hp -= 1;
      if (hero.hp <= 0) {
        endGame('lose');
        return;
      }
    }
    // Stay put -- just flash to show the hit landed, instead of yanking
    // the hero back to the middle of the room.
    hero.hitFlash = 10;
  }

  function updateEnemy(t) {
    if (enemy.hitFlash > 0) enemy.hitFlash -= 1;

    updateEnemyNav(t);
    enemy.x = enemy.baseX + Math.sin(t * 0.0011) * ENEMY_PATROL_RANGE_X;
    enemy.y = enemy.baseY + Math.sin(t * 0.0021) * ENEMY_PATROL_RANGE_Y;

    // Always keep an eye on the hero -- mirror to face whichever side of
    // the room they're currently on.
    enemy.facing = (hero.x + hero.w / 2) < (enemy.x + enemy.w / 2) ? -1 : 1;

    if (t - enemy.lastShotTime > ENEMY_SHOOT_INTERVAL) {
      spawnLightBall();
      enemy.lastShotTime = t;
    }
  }

  function updateLightBalls() {
    for (var i = lightBalls.length - 1; i >= 0; i--) {
      var b = lightBalls[i];
      b.x += b.vx;
      b.y += b.vy;

      var hdx = b.x - (hero.x + hero.w / 2);
      var hdy = b.y - (hero.y + hero.h / 2);
      if (Math.sqrt(hdx * hdx + hdy * hdy) < 7) {
        lightBalls.splice(i, 1);
        hitHero();
        continue;
      }
      if (b.x < -10 || b.x > W + 10 || b.y < -10 || b.y > H + 10) {
        lightBalls.splice(i, 1);
      }
    }
  }

  function drawEnemy() {
    var img = sprites.enemy;
    var cx = enemy.x + enemy.w / 2;
    var cy = enemy.y + enemy.h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    if (enemy.facing < 0) ctx.scale(-1, 1);
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h);
    }
    if (enemy.hitFlash > 0) {
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, enemy.w / 2 + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawLightBalls() {
    lightBalls.forEach(function (b) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = 'rgba(255, 240, 150, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff2a8';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // -- HUD: pixel health bars styled after the provided reference art --
  // a notched-corner white frame, red fill draining from the left, gray
  // for the drained portion, plus a faint white glow standing in for the
  // reference's drop-shadow filter. One bar for the hero (top-left), one
  // for the enemy (top-right).
  var HEALTH_BAR_W = 58;
  var HEALTH_BAR_H = 9;

  function drawHealthBar(x, y, w, h, frac) {
    ctx.save();
    ctx.shadowColor = 'rgba(242, 242, 242, 0.4)';
    ctx.shadowBlur = 2;
    ctx.fillStyle = '#f2f2f2';
    // White frame with the corner pixels left out, matching the
    // reference bar's notched-corner pixel-rounded shape.
    ctx.fillRect(x + 1, y, w - 2, h);
    ctx.fillRect(x, y + 1, w, h - 2);
    ctx.restore();

    var ix = x + 1;
    var iy = y + 1;
    var iw = w - 2;
    var ih = h - 2;

    ctx.fillStyle = '#696a6a';
    ctx.fillRect(ix, iy, iw, ih);

    var fillW = Math.round(iw * Math.max(0, Math.min(1, frac)));
    if (fillW > 0) {
      ctx.fillStyle = '#d95763';
      ctx.fillRect(ix, iy, fillW, ih);
    }

    // A single white pixel seam marks the fill/empty boundary, same as
    // the divider column in the reference bar art.
    if (fillW > 0 && fillW < iw) {
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(ix + fillW - 1, iy, 1, ih);
    }
  }

  function drawHealthBars() {
    drawHealthBar(6, 5, HEALTH_BAR_W, HEALTH_BAR_H, hero.hp / HERO_MAX_HP);
    drawHealthBar(W - 6 - HEALTH_BAR_W, 5, HEALTH_BAR_W, HEALTH_BAR_H, enemy.hp / ENEMY_MAX_HP);
  }

  function resetGame() {
    hero.x = 132;
    hero.y = FLOOR.y - hero.h;
    hero.vx = 0;
    hero.vy = 0;
    hero.grounded = true;
    hero.jumpsLeft = 2;
    hero.hp = HERO_MAX_HP;
    hero.hitFlash = 0;

    enemy.hp = ENEMY_MAX_HP;
    enemy.hitFlash = 0;
    enemy.lastShotTime = -9999;
    enemyNav.index = 0;
    enemyNav.nextIndex = 1;
    enemyNav.mode = 'pause';
    enemyNav.segmentStart = 0;
    enemy.baseX = ENEMY_WAYPOINTS[0].x;
    enemy.baseY = ENEMY_WAYPOINTS[0].y;
    enemy.x = enemy.baseX;
    enemy.y = enemy.baseY;

    lightBalls.length = 0;
    projectiles.length = 0;
    state.gameEnded = null;
    state.running = true;
    state.everStarted = true;

    if (soundOn) startBgMusic();
  }

  function dismissSplash() {
    if (state.phase !== 'splash') return;
    state.phase = 'room';
  }

  function findLanding() {
    var nextBottom = hero.y + hero.h + Math.max(hero.vy, 0);
    var best = null;
    SURFACES.forEach(function (s) {
      var overlapsX = hero.x + hero.w > s.x + 2 && hero.x < s.x + s.w - 2;
      var wasAbove = hero.y + hero.h <= s.y + 1;
      if (overlapsX && hero.vy >= 0 && nextBottom >= s.y && wasAbove) {
        if (!best || s.y < best.y) best = s;
      }
    });
    return best;
  }

  function update(t) {
    if (!state.running) return;

    if (hero.hitFlash > 0) hero.hitFlash -= 1;

    hero.vx = 0;
    if (state.keys.left) { hero.vx = -MOVE_SPEED; hero.facing = -1; }
    if (state.keys.right) { hero.vx = MOVE_SPEED; hero.facing = 1; }
    hero.x += hero.vx;
    hero.x = Math.max(0, Math.min(W - hero.w, hero.x));

    if (state.jumpQueued && hero.jumpsLeft > 0) {
      hero.vy = hero.jumpsLeft === 2 ? JUMP_VELOCITY : DOUBLE_JUMP_VELOCITY;
      hero.jumpsLeft -= 1;
      hero.grounded = false;
      playJumpSound();
    }
    state.jumpQueued = false;

    if (state.shootQueued && t - state.lastShotTime > SHOOT_COOLDOWN) {
      spawnProjectile();
      state.lastShotTime = t;
    }
    state.shootQueued = false;

    updateProjectiles();
    updateEnemy(t);
    updateLightBalls();

    hero.vy += GRAVITY;

    var landing = findLanding();
    if (landing) {
      hero.y = landing.y - hero.h;
      hero.vy = 0;
      hero.grounded = true;
      hero.jumpsLeft = 2;
    } else {
      hero.y += hero.vy;
      hero.grounded = false;
    }

    if (hero.y + hero.h > H) {
      hero.y = H - hero.h;
      hero.vy = 0;
      hero.grounded = true;
      hero.jumpsLeft = 2;
    }
  }

  // -- flame: real pixel-art flame cropped from scape-torch-full.svg,
  // redrawn each frame with a sway + flicker so only the fire itself
  // moves -- the static brick/holder sprite underneath (with the flame's
  // own pixels cut out of it) never changes, so the two line up exactly.
  function drawFlame(t, torchRect) {
    var img = sprites.flame;
    if (!(img.complete && img.naturalWidth > 0)) return;

    var scaleX = torchRect.w / TORCH_SRC_W;
    var scaleY = torchRect.h / TORCH_SRC_H;
    var restX = torchRect.x + FLAME_SRC.x * scaleX;
    var restY = torchRect.y + FLAME_SRC.y * scaleY;
    var restW = FLAME_SRC.w * scaleX;
    var restH = FLAME_SRC.h * scaleY;

    // Offset each torch's sway/flicker cycle by its own x so the two
    // flames don't animate in perfect lockstep.
    var sway = Math.sin(t * 0.005 + torchRect.x) * 1.6;
    var flicker = 0.92 + Math.sin(t * 0.021 + torchRect.x) * 0.08;

    var dh = restH * flicker;
    var dx = restX + sway;
    var dy = restY + (restH - dh);

    ctx.drawImage(
      img,
      FLAME_SRC.x, FLAME_SRC.y, FLAME_SRC.w, FLAME_SRC.h,
      dx, dy, restW, dh
    );
  }

  // Hero has one static pose (no walk-cycle frames), so "walking" comes
  // from a procedural bob + lean, jumping from squash-and-stretch, and
  // standing still from a slow idle sway -- all just transforms on the
  // one sprite, redrawn fresh each frame.
  function drawHero(t) {
    var img = sprites.hero;
    var ducking = state.keys.down && hero.grounded;
    var moving = hero.grounded && (state.keys.left || state.keys.right);

    var scaleX = 1;
    var scaleY = 1;
    var bobY = 0;

    if (ducking) {
      scaleY = 0.6;
      scaleX = 1.1;
    } else if (!hero.grounded) {
      if (hero.vy < 0) {
        var rise = Math.min(1, -hero.vy / -JUMP_VELOCITY);
        scaleY = 1 + rise * 0.16;
        scaleX = 1 - rise * 0.09;
      } else {
        var fall = Math.min(1, hero.vy / 8);
        scaleY = 1 - fall * 0.1;
        scaleX = 1 + fall * 0.07;
      }
    } else if (moving) {
      bobY = -Math.abs(Math.sin(t * 0.018)) * 1.6;
      scaleX = 1 + Math.sin(t * 0.018) * 0.025;
    } else {
      bobY = Math.sin(t * 0.0035) * 0.5;
    }

    var cx = hero.x + hero.w / 2;
    var footY = hero.y + hero.h;
    var dw = HERO_SPRITE_W * scaleX;
    var dh = HERO_SPRITE_H * scaleY;

    ctx.save();
    ctx.translate(cx, footY + bobY);
    if (hero.facing < 0) ctx.scale(-1, 1);

    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    } else {
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(-dw / 2, -dh, dw, dh);
    }

    if (hero.hitFlash > 0) {
      // Tint just the hero's own drawn pixels white, so getting hit reads
      // clearly without moving the hero from where they are.
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-dw / 2, -dh, dw, dh);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.restore();
  }

  function drawSplash(t) {
    ctx.fillStyle = '#000033';
    ctx.fillRect(0, 0, W, H);
    drawContain(sprites.splash, W, H - 16);

    if (Math.floor(t / 500) % 2 === 0) {
      ctx.fillStyle = '#f2f2f2';
      ctx.textAlign = 'center';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('PRESS ANY KEY TO START', W / 2, H - 10);
      ctx.textAlign = 'left';
    }
  }

  function draw(t) {
    if (state.phase === 'splash') {
      drawSplash(t);
      return;
    }

    ctx.fillStyle = '#000033';
    ctx.fillRect(0, 0, W, H);

    drawSprite(sprites.window, WINDOW);
    WALLS.forEach(function (w) { drawSprite(sprites.wall, w); });
    TORCHES.forEach(function (tr) { drawSprite(sprites.torch, tr); });
    TORCHES.forEach(function (tr) { drawFlame(t, tr); });
    drawSprite(sprites.platform1, PLATFORM_1);
    drawSprite(sprites.platform2, PLATFORM_2);
    drawSprite(sprites.floor, FLOOR);

    drawEnemy();
    drawHero(t);
    drawProjectiles(t);
    drawLightBalls();
    drawHealthBars();

    if (!state.running) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#f2f2f2';
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px monospace';
      var title = state.gameEnded === 'lose' ? 'GAME OVER' : state.gameEnded === 'win' ? 'YOU WIN' : 'sCAPE';
      ctx.fillText(title, W / 2, H / 2 - 6);
      ctx.font = '9px monospace';
      ctx.fillText(state.gameEnded ? 'press any key to restart' : 'press start', W / 2, H / 2 + 10);
      ctx.textAlign = 'left';
    }
  }

  function loop(t) {
    update(t);
    draw(t);
    requestAnimationFrame(loop);
  }

  window.addEventListener('keydown', function (e) {
    if (state.phase === 'splash') { dismissSplash(); return; }
    if (state.gameEnded) { if (canRestart()) resetGame(); return; }
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === 'ArrowLeft' || key === 'a') { state.keys.left = true; e.preventDefault(); }
    if (key === 'ArrowRight' || key === 'd') { state.keys.right = true; e.preventDefault(); }
    if (key === 'ArrowDown' || key === 's') { state.keys.down = true; e.preventDefault(); }
    if (key === 'ArrowUp' || key === 'w' || key === ' ') { state.jumpQueued = true; e.preventDefault(); }
    if (key === 'f') { state.shootQueued = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) {
    var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === 'ArrowLeft' || key === 'a') state.keys.left = false;
    if (key === 'ArrowRight' || key === 'd') state.keys.right = false;
    if (key === 'ArrowDown' || key === 's') state.keys.down = false;
  });

  dpadBtns.forEach(function (btn) {
    var dir = btn.getAttribute('data-dir');
    if (dir === 'up') {
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (state.phase === 'splash') { dismissSplash(); return; }
        if (state.gameEnded) { if (canRestart()) resetGame(); return; }
        state.jumpQueued = true;
      });
      return;
    }
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (state.phase === 'splash') { dismissSplash(); return; }
      if (state.gameEnded) { if (canRestart()) resetGame(); return; }
      state.keys[dir] = true;
    });
    btn.addEventListener('pointerup', function (e) { e.preventDefault(); state.keys[dir] = false; });
    btn.addEventListener('pointerleave', function () { state.keys[dir] = false; });
  });

  if (startBtn) {
    startBtn.addEventListener('click', function () {
      dismissSplash();
      resetGame();
    });
  }

  // Shoot button -- mirrors the "f" keydown/held-repeat behavior above:
  // a tap queues one shot attempt, and holding it down keeps re-queuing
  // on an interval so it auto-fires at the same real-world rate as
  // holding the F key, still gated by SHOOT_COOLDOWN in the game loop.
  if (shootBtn) {
    var shootHoldInterval = null;
    var queueShot = function () {
      if (state.phase === 'splash') { dismissSplash(); return; }
      if (state.gameEnded) { if (canRestart()) resetGame(); return; }
      state.shootQueued = true;
    };
    shootBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      queueShot();
      clearInterval(shootHoldInterval);
      shootHoldInterval = setInterval(queueShot, 80);
    });
    var stopShootHold = function () { clearInterval(shootHoldInterval); };
    shootBtn.addEventListener('pointerup', stopShootHold);
    shootBtn.addEventListener('pointerleave', stopShootHold);
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      muteBtn.setAttribute('aria-pressed', String(soundOn));
      if (soundOn) {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        startBgMusic();
      } else {
        stopBgMusic();
      }
    });
  }

  if (volumeSelect) {
    volumeSelect.addEventListener('change', function () {
      masterVolume = parseFloat(volumeSelect.value) || 0;
    });
  }

  requestAnimationFrame(loop);
})();
