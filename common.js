// ===== 背景音乐控制 =====
(function () {
    var bgm = document.getElementById("bgm");
    if (!bgm) return;
    bgm.volume = 0.3;
    bgm.play().catch(function () {
        function startBGM() {
            bgm.play();
            document.removeEventListener("click", startBGM);
            document.removeEventListener("touchstart", startBGM);
        }
        document.addEventListener("click", startBGM);
        document.addEventListener("touchstart", startBGM);
    });
    var btn = document.getElementById("bgm-btn");
    if (btn) btn.addEventListener("click", function () {
        if (bgm.paused) { bgm.play(); btn.textContent = "🔇 暂停"; }
        else { bgm.pause(); btn.textContent = "🔊 音乐"; }
    });
})();

// ===== 顶部按钮 =====
(function () {
    var topBtn = document.getElementById("top-btn");
    if (!topBtn) return;
    window.addEventListener("scroll", function () {
        topBtn.style.display = window.scrollY > 300 ? "block" : "none";
    });
    topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
})();

// ===== 更新按钮 =====
(function () {
    var updateBtn = document.getElementById("update-btn");
    if (!updateBtn) return;
    updateBtn.addEventListener("click", function () {
        updateBtn.classList.add("loading");
        updateBtn.textContent = "🔄 更新中…";
        if (window.__updateSite) { window.__updateSite(updateBtn); }
        else { location.reload(true); }
    });
})();

// ===== 站内检索 =====
(function () {
    var btn = document.getElementById('search-btn'),
        panel = document.getElementById('search-panel'),
        inp = document.getElementById('search-input'),
        res = document.getElementById('search-results');
    if (!btn || !panel) return;
    var items = [];
    [].forEach.call(document.querySelectorAll('section.page'), function (sec) {
        var h = sec.querySelector('h1,h2,h3');
        items.push({ id: sec.id, title: (h ? h.textContent : sec.id).replace(/\s+/g, ' ').trim(), text: sec.textContent });
    });
    function render() {
        var q = inp.value.trim().toLowerCase(); res.innerHTML = '';
        if (!q) { res.innerHTML = '<div id="search-hint">共 ' + items.length + ' 个章节。输入关键词可检索本章节标题与正文，点击结果直接跳转。</div>'; return; }
        var hits = [];
        items.forEach(function (it) {
            if (it.title.toLowerCase().indexOf(q) >= 0) hits.push(it);
            else if (it.text.toLowerCase().indexOf(q) >= 0) hits.push(it);
        });
        if (!hits.length) { res.innerHTML = '<div id="search-hint">没有匹配的章节。</div>'; return; }
        hits.slice(0, 60).forEach(function (it) {
            var link = document.createElement('a'); link.href = '#' + it.id; link.textContent = it.title;
            link.addEventListener('click', function () { panel.style.display = 'none'; });
            res.appendChild(link);
        });
        if (hits.length > 60) {
            var more = document.createElement('div'); more.id = 'search-hint'; more.style.marginTop = '8px';
            more.textContent = '另有 ' + (hits.length - 60) + ' 个结果，请细化关键词。'; res.appendChild(more);
        }
    }
    btn.addEventListener('click', function () {
        var show = panel.style.display !== 'block';
        panel.style.display = show ? 'block' : 'none';
        if (show) { inp.focus(); render(); }
    });
    inp.addEventListener('input', render);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') panel.style.display = 'none'; });
    document.addEventListener('click', function (e) {
        if (panel.style.display === 'block' && !panel.contains(e.target) && e.target !== btn) panel.style.display = 'none';
    });
})();
