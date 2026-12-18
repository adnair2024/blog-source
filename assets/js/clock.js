// Live HH:MM in the bar, like adnr.me (visitor's local time, 24h). Hidden without JS.
(function () {
  var el = document.getElementById('clock');
  if (!el) return;
  function tick() {
    var d = new Date();
    el.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    el.dateTime = d.toISOString();
  }
  tick();
  el.hidden = false;
  setInterval(tick, 15000);
})();
