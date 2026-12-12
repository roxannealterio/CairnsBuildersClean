/* Cairns Builders Clean */
var BBC_CONFIG = {
  formsubmit: "https://formsubmit.co/ajax/info@brisbanebuildersclean.com.au", // enquiries to the main inbox
  cc: "info@cairnsbuildersclean.com.au",
  email: "info@cairnsbuildersclean.com.au"
};

/* mobile nav */
(function () {
  var t = document.getElementById('navToggle'), n = document.getElementById('nav');
  if (!t || !n) return;
  t.addEventListener('click', function () {
    var open = n.classList.toggle('open');
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();

/* forms -> FormSubmit */
(function () {
  function wire(formId, errId) {
    var f = document.getElementById(formId);
    if (!f) return;
    var err = errId ? document.getElementById(errId) : null;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var req = f.querySelectorAll('[required]'), ok = true;
      for (var i = 0; i < req.length; i++) { if (!req[i].value.trim()) { ok = false; } }
      if (!ok) { if (err) err.style.display = 'block'; return; }
      if (err) err.style.display = 'none';

      var data = {}, fd = new FormData(f);
      fd.forEach(function (v, k) { data[k] = v; });
      data._subject = 'New Cairns enquiry - ' + (data.name || '');
      data.site = 'Cairns Builders Clean';
      var btn = f.querySelector('button[type=submit]');
      var label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = 'Sending...'; }

      var payload = {};
      for (var key in data) payload[key] = data[key];
      payload._subject = 'CAIRNS ' + (formId === 'quoteForm' ? 'quote request' : 'enquiry') + (data.name ? ' from ' + data.name : '') + (data.service ? ' (' + data.service + ')' : '');
      payload._template = 'table';
      payload._captcha = 'false';
      payload._cc = BBC_CONFIG.cc;
      if (data.email) payload._replyto = data.email;

      var body = new URLSearchParams();
      for (var k2 in payload) body.append(k2, payload[k2]);
      var gone = false;
      function go() { if (gone) return; gone = true; window.location.href = 'thanks.html'; }
      try {
        fetch(BBC_CONFIG.formsubmit, { method: 'POST', headers: { 'Accept': 'application/json' }, body: body })
          .then(go, go);
      } catch (x) { go(); }
      setTimeout(go, 6000);
    });
  }
  wire('contactForm', 'cErr');
  wire('quoteForm', 'qErr');
})();

/* swipeable reviews: arrows + click-drag (touch swipe is native) */
(function () {
  var track = document.getElementById('revTrack');
  if (!track) return;
  var prev = document.getElementById('revPrev');
  var next = document.getElementById('revNext');
  function step() {
    var card = track.querySelector('.rev-card');
    return card ? card.getBoundingClientRect().width + 20 : 340;
  }
  if (next) next.addEventListener('click', function () { track.scrollLeft += step(); });
  if (prev) prev.addEventListener('click', function () { track.scrollLeft -= step(); });

  /* click-and-drag on desktop */
  var down = false, startX = 0, startLeft = 0;
  track.addEventListener('mousedown', function (e) {
    down = true; startX = e.pageX; startLeft = track.scrollLeft;
    track.style.cursor = 'grabbing';
  });
  ['mouseup', 'mouseleave'].forEach(function (ev) {
    track.addEventListener(ev, function () { down = false; track.style.cursor = 'grab'; });
  });
  track.addEventListener('mousemove', function (e) {
    if (!down) return;
    e.preventDefault();
    track.scrollLeft = startLeft - (e.pageX - startX);
  });
  track.style.cursor = 'grab';
})();
