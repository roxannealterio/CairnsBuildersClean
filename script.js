/* Cairns Builders Clean */
var BBC_CONFIG = {
  formsubmit: "https://formsubmit.co/ajax/info@brisbanebuildersclean.com.au", // enquiries to the main inbox
  cc: "info@cairnsbuildersclean.com.au",
  formspree: "https://formspree.io/f/xnjkvdoo",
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
      var done = false;
      function sent() { if (done) return; done = true; window.location.href = 'thanks.html'; }
      function fail() {
        if (done) return; done = true;
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
        var lines = [];
        for (var k3 in data) if (data[k3]) lines.push(k3 + ': ' + data[k3]);
        var mail = 'mailto:' + BBC_CONFIG.email + '?subject=' + encodeURIComponent(payload._subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        var box = document.getElementById(formId + 'Fail');
        if (!box) {
          box = document.createElement('div'); box.id = formId + 'Fail'; box.setAttribute('role', 'alert');
          box.style.cssText = 'margin-top:16px;padding:18px;border:2px solid #E8B44A;background:#FFF8E8;color:#111;font-size:15px;line-height:1.5';
          f.appendChild(box);
        }
        box.innerHTML = '<strong>Sorry, our form didn\u2019t send.</strong> Your details are still filled in. Please tap below to send them by email, or call us.' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px">' +
          '<a href="' + mail + '" style="background:#111;color:#fff;padding:12px 18px;text-decoration:none;font-weight:600">Send by email</a>' +
          '<a href="tel:0419382733" style="border:2px solid #111;color:#111;padding:10px 18px;text-decoration:none;font-weight:600">Call 0419 382 733</a></div>';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      var site = 'Cairns Builders Clean';
      var pending = 2;
      var auto = 'Hi ' + (data.name ? data.name.split(' ')[0] : 'there') + ',\n\nThanks for getting in touch with Cairns Builders Clean. We have received your ' + (isQuote ? 'quote request' : 'message') + ' and will come back to you with a fixed, itemised quote within one business day.\n\nIf you have photos or plans of the property, just reply to this email and attach them. It helps us quote accurately.\n\nNeed us sooner? Call or text Roxanne on 0419 382 733.\n\nKind regards,\nRoxanne Alterio\nCairns Builders Clean\ncairnsbuildersclean.com.au';
      function post(url, isOk) {
        var b2 = new URLSearchParams();
        for (var k4 in payload) b2.append(k4, payload[k4]);
        if (url === BBC_CONFIG.formsubmit && data.email) b2.append('_autoresponse', auto);
        b2.append('website', site);
        var finished = false;
        function lost() { if (finished) return; finished = true; pending--; if (pending === 0) fail(); }
        setTimeout(lost, 30000);
        try {
          fetch(url, { method: 'POST', headers: { 'Accept': 'application/json' }, body: b2, keepalive: true })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
              if (r.ok && isOk(j)) { finished = true; sent(); } else lost();
            }); }, lost);
        } catch (x) { lost(); }
      }
      post(BBC_CONFIG.formsubmit, function (j) { return j.success === true || j.success === 'true'; });
      post(BBC_CONFIG.formspree, function (j) { return j.ok === true; });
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
