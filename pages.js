// Сторінки під пошук: форма «Залиште номер» і лічильник. Збирає seo_pages.py, правити тут (pages_src.js), не в publish_flat.
(function () {
  var URL_ = "https://script.google.com/macros/s/AKfycbzQG6vvlZkTyrWypkcyCw8iadEyNXz86AJHWbtvimT2QjGwAdrJDZLXtB30KxNDFfPJ/exec", SPECIAL = {"2026-12-25": 15, "2026-12-31": 15, "2027-01-01": 0}, RU = document.documentElement.lang === 'ru';
  var T = RU ? { bad: 'Проверьте номер, например 066 123 45 67', wait: 'Отправляем…', go: '✓ Жду звонка', btn: 'Перезвоните мне', on: 'Работаем сейчас, перезвоним в ближайшее время. ', off: 'Сейчас закрыто, перезвоним, как только откроемся. ',
    ok: 'Готово, номер у нас!', okOn: 'Менеджер перезвонит в ближайшее время, сам всё расспросит и скажет цену.', our: 'Наш номер, чтобы не пропустить звонок: ', fail: 'Не удалось отправить. Позвоните: ' }
    : { bad: 'Перевірте номер, наприклад 066 123 45 67', wait: 'Надсилаємо…', go: '✓ Чекаю на дзвінок', btn: 'Передзвоніть мені', on: 'Працюємо зараз, зателефонуємо найближчим часом. ', off: 'Зараз зачинено, зателефонуємо, щойно відкриємось. ',
    ok: 'Готово, номер у нас!', okOn: 'Менеджер зателефонує найближчим часом, сам усе розпитає та скаже ціну.', our: 'Наш номер, щоб не пропустити дзвінок: ', fail: 'Не вдалося надіслати. Зателефонуйте: ' };
  var FB = /[?&]utm_source=(facebook|instagram|meta)\b/.test(location.search), SRC = FB ? 'fb' : 'site';

  function count(ev) {
    if (!URL_ || navigator.webdriver) return;
    try { if (sessionStorage.getItem('cnt_' + ev)) return; sessionStorage.setItem('cnt_' + ev, '1'); } catch (e) { /* приватний режим */ }
    var body = JSON.stringify({ ev: ev, src: SRC });
    if (!/(^|\.)avto-bus\.com\.ua$/.test(location.hostname)) { console.info('count', body); return; }
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(URL_, body))) fetch(URL_, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function () {}); } catch (e) { /* не заважаємо сторінці */ }
  }
  count('visit');
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'), h = a ? a.getAttribute('href') : '';
    if (h.indexOf('tel:') === 0) count('call'); else if (h.indexOf('viber:') === 0) count('viber'); else if (h.indexOf('https://t.me/') === 0) count('bot');
  }, true);

  function isOpen() {
    var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var key = p.year + '-' + p.month + '-' + p.day, wd = new Date(key + 'T12:00:00Z').getUTCDay(), m = p.hour * 60 + +p.minute;
    var close = key in SPECIAL ? SPECIAL[key] : wd === 0 ? 0 : wd === 6 ? 15 : 17;
    return m >= (wd === 6 ? 540 : 510) && m < close * 60;
  }
  var f = document.getElementById('pf'); if (!f || !URL_) return;
  var i = f.elements.phone, b = f.querySelector('button'), err = f.querySelector('.err'), when = f.querySelector('.when');
  function digits() { return i.value.replace(/\D/g, ''); }
  function ready() { return /^(0\d{9}|380\d{9})$/.test(digits()); }
  function draw() { var r = ready(); i.className = r ? 'good' : ''; b.className = r ? 'go' : ''; b.textContent = r ? T.go : T.btn; }
  function telLink() { var a = document.createElement('a'); a.href = 'tel:+380661737648'; a.textContent = '+380 66 173 76 48'; return a; }
  when.textContent = isOpen() ? T.on : T.off;
  i.addEventListener('input', function () {
    if (/^0[\d ]*$/.test(i.value) && i.selectionStart === i.value.length) { var g = digits().slice(0, 10).match(/^(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})$/); i.value = g.slice(1).filter(Boolean).join(' '); }
    draw();
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var n = digits();
    if (n.length < 9 || n.length > 15 || /[^\d\s()+.\-]/.test(i.value)) { err.textContent = T.bad; i.focus(); return; }
    err.textContent = ''; b.disabled = true; b.textContent = T.wait;
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 20000);
    fetch(URL_, { method: 'POST', signal: stop.signal, body: JSON.stringify({ phone: i.value, web: f.elements.website.value, src: SRC, need: f.dataset.need || undefined }) })
      .then(function (r) { return r.json(); }).then(function (r) {
        if (!r.ok) throw new Error('not saved');
        var d = document.createElement('div'), h = document.createElement('b'), s = document.createElement('span'), o = document.createElement('small');
        d.className = 'pf done'; d.setAttribute('role', 'status'); h.textContent = '✓ ' + T.ok; s.textContent = isOpen() ? T.okOn : T.off; o.textContent = T.our; o.appendChild(telLink()); d.append(h, s, o); f.replaceWith(d);
      }).catch(function () { b.disabled = false; draw(); err.textContent = T.fail; err.appendChild(telLink()); }).then(function () { clearTimeout(t); });
  });
  var to = document.getElementById('tonum');
  if (to) to.addEventListener('click', function (e) { e.preventDefault(); if (f.isConnected) i.focus({ preventScroll: true }); (f.isConnected ? f : document.querySelector('.pf')).scrollIntoView({ block: 'center' }); });
  b.disabled = false; draw();
})();