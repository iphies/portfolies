// Light/dark switch: change every colour in one step (no fading), so tiles
// and the page background don't flicker out of sync. Runs in the capture
// phase, i.e. before each page's own theme-toggle click handler.
(function () {
  var root = document.documentElement;

  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#theme-toggle')) return;
    root.classList.add('theme-switching');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.remove('theme-switching');
      });
    });
  }, true);
})();
