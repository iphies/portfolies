/*
 * Lightweight, non-interactive splash preview for the sCAPE game promo on
 * the home page. Just renders the same splash art + blinking prompt as
 * the real game's splash screen -- no physics, no audio, no input
 * handling. The whole card is a plain <a> link to the full playable demo,
 * so clicking (or tabbing to it and pressing Enter) just navigates there.
 */
(function () {
  var canvas = document.getElementById('scape-promo-canvas');
  if (!canvas) return;

  var W = 288;
  var H = 162;
  var RENDER_SCALE = 3;
  canvas.width = W * RENDER_SCALE;
  canvas.height = H * RENDER_SCALE;
  var ctx = canvas.getContext('2d');
  ctx.scale(RENDER_SCALE, RENDER_SCALE);

  var splash = new Image();
  splash.src = 'img/scape-splash-solid.png';

  function drawContain(img, w, h) {
    if (!(img.complete && img.naturalWidth > 0)) return;
    var scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    var dw = img.naturalWidth * scale;
    var dh = img.naturalHeight * scale;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function draw(t) {
    ctx.fillStyle = '#000033';
    ctx.fillRect(0, 0, W, H);
    drawContain(splash, W, H - 16);

    if (Math.floor(t / 500) % 2 === 0) {
      ctx.fillStyle = '#f2f2f2';
      ctx.textAlign = 'center';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('PRESS ANY KEY TO START', W / 2, H - 10);
      ctx.textAlign = 'left';
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();
