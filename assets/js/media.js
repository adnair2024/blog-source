// Skeleton placeholders for post images only: a soft placeholder until the image has loaded,
// then it fades in. Text never gets one. Without JS nothing is hidden.
// Same as adnr.me (adnair2024.github.io: src/scripts/media.ts). Keep in sync.
(function () {
  document.querySelectorAll('.media-frame').forEach(function (frame) {
    var img = frame.querySelector('img');
    if (!img || img.complete) return;
    function ready() { frame.classList.add('is-ready'); }
    img.addEventListener('load', ready, { once: true });
    img.addEventListener('error', ready, { once: true });
    setTimeout(ready, 4000);
    frame.classList.add('is-loading');
  });
})();
