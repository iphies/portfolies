// Full-screen image viewer for case study images.
// Click an image to open it; click anywhere, press Esc, or the close button to dismiss.
(function () {
  var images = document.querySelectorAll('.case-hero, .case-inline-img, .archive-item img');
  if (!images.length) return;

  var overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.hidden = true;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Image viewer');

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'lightbox-close';
  closeBtn.setAttribute('aria-label', 'Close image');
  closeBtn.innerHTML = '&times;';

  var full = document.createElement('img');
  full.className = 'lightbox-img';

  overlay.appendChild(closeBtn);
  overlay.appendChild(full);
  document.body.appendChild(overlay);

  var lastFocused = null;

  function open(img) {
    lastFocused = img;
    full.src = img.currentSrc || img.src;
    full.alt = img.alt;
    // Keep pixel art crisp when scaled up.
    full.style.imageRendering = getComputedStyle(img).imageRendering;
    overlay.hidden = false;
    document.documentElement.classList.add('lightbox-open');
    closeBtn.focus();
  }

  function close() {
    overlay.hidden = true;
    document.documentElement.classList.remove('lightbox-open');
    full.removeAttribute('src');
    if (lastFocused && lastFocused.tabIndex >= 0) lastFocused.focus({ preventScroll: true });
  }

  images.forEach(function (img) {
    img.addEventListener('click', function () { open(img); });
    // Decorative duplicates (e.g. the archive marquee loop) stay mouse-only.
    if (img.closest('[aria-hidden="true"]')) return;
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'View full screen: ' + img.alt);
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(img);
      }
    });
  });

  overlay.addEventListener('click', close);

  document.addEventListener('keydown', function (e) {
    if (overlay.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
  });
})();
