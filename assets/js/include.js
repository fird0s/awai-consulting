/* Include header/footer dari file HTML terpisah.
   Pemakaian: <div data-include="header" data-base=""></div>
   data-base diisi "../" untuk halaman di subfolder. */
(function () {
  'use strict';

  var placeholders = Array.prototype.slice.call(document.querySelectorAll('[data-include]'));
  if (!placeholders.length) return;

  var jobs = placeholders.map(function (el) {
    var name = el.getAttribute('data-include');
    var base = el.getAttribute('data-base') || '';
    return fetch(base + 'partials/' + name + '.html', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('Gagal memuat ' + name + ' (' + res.status + ')');
        return res.text();
      })
      .then(function (html) {
        el.outerHTML = html.split('{{base}}').join(base);
      });
  });

  Promise.all(jobs)
    .catch(function (err) { console.error(err); })
    .then(function () {
      document.dispatchEvent(new CustomEvent('includes:ready'));
    });
})();
