/* PWA: register service worker; show an "Install app" button when the browser offers it. */
(function(){
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); });
  }
  var deferred = null;
  var standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  function btn(){
    if (document.getElementById('marlumInstallBtn') || standalone) return;
    var b = document.createElement('button');
    b.id = 'marlumInstallBtn'; b.type = 'button'; b.textContent = 'Install app';
    b.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:9999;padding:10px 16px;border:0;border-radius:999px;background:#2f7a5a;color:#fff;font:600 14px Inter,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer';
    b.onclick = function(){ if (!deferred) return; deferred.prompt(); deferred.userChoice.finally(function(){ deferred = null; b.remove(); }); };
    document.body.appendChild(b);
  }
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; btn(); });
  window.addEventListener('appinstalled', function(){ var b = document.getElementById('marlumInstallBtn'); if (b) b.remove(); });
})();
