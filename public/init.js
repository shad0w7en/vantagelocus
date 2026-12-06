/* Runs before first paint, from an external file so the CSP needs no inline scripts.
   Keep in step with src/lib/theme.ts (tests/unit/init-script.test.ts checks they agree). */
(function () {
  var root = document.documentElement;
  var theme = 'dark';
  try {
    var saved = window.localStorage.getItem('vl-theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) {}
  root.setAttribute('data-theme', theme);
  try {
    if (!window.sessionStorage.getItem('vl-intro')) {
      window.sessionStorage.setItem('vl-intro', '1');
      root.setAttribute('data-intro', '');
    }
  } catch (e) {}
})();
