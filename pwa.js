(function () {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  var badge = document.createElement('div');
  badge.id = 'pwa-badge';
  badge.setAttribute('aria-live', 'polite');
  badge.style.cssText = 'position:fixed;bottom:64px;left:10px;z-index:998;pointer-events:none;' +
    'font:12px/1.5 "Microsoft YaHei",sans-serif;color:#d8d8d8;background:rgba(20,20,20,.82);' +
    'border:1px solid #6a3030;border-radius:14px;padding:4px 10px;opacity:.9;';
  badge.textContent = '⏳ 正在准备离线内容…';
  document.body.appendChild(badge);

  function set(text, color) {
    badge.textContent = text;
    if (color) badge.style.color = color;
  }
  function showOffline() { set('✈ 离线浏览中', '#ffb3b3'); }
  function showReady() { set('✓ 已缓存 · 断网可看', '#a8d8a8'); }

  window.addEventListener('offline', showOffline);
  window.addEventListener('online', showReady);
  if (!navigator.onLine) showOffline();

  navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'CACHE_PROGRESS') {
      set('⏳ 离线缓存 ' + d.done + '/' + d.total);
    } else if (d.type === 'CACHE_DONE') {
      if (navigator.onLine) showReady();
      badge.title = '已缓存 ' + d.done + ' 个文件，失败 ' + d.failed + ' 个';
    }
  });

  navigator.serviceWorker.register('sw.js').then(function (reg) {
    // 暴露全局「更新到最新版」函数，供「🔄 更新」按钮调用
    window.__updateSite = function (btn) {
      if (!reg) {
        // 没有 SW（http 本地或浏览器不支持），直接强制刷新
        location.reload(true);
        return;
      }
      var done = function () { location.reload(true); };
      // 触发 SW 更新检查；updatefound 时等待其激活后接管并刷新
      reg.update().then(function () {
        var waiting = reg.waiting;
        if (!waiting && reg.installing) {
          reg.installing.addEventListener('statechange', function () {
            if (this.state === 'installed') done();
          });
        } else if (waiting) {
          // 已有等待中的新 SW，直接让其接管并刷新
          waiting.postMessage({ type: 'SKIP_WAITING' });
          navigator.serviceWorker.addEventListener('controllerchange', done, { once: true });
        } else {
          // 已是最新，无新 SW
          done();
        }
      }).catch(function () {
        // 网络失败等，直接强制刷新
        done();
      });
    };

    // 监听 SW 的 SKIP_WAITING 请求（新版本自动接管）
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.type === 'SKIP_WAITING_ACK' || d.type === 'SKIP_WAITING') {
        reg.waiting && reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    });
  }).catch(function () {
    set('离线缓存未启用', '#999');
  });
})();
