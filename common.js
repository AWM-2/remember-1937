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

// ===== 克制光晕圆点（鼠标特效） =====
(function () {
    // 触屏设备直接跳过，避免残留死光标
    if (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    var dot = document.createElement('div');
    dot.className = 'lw-dot';
    var ring = document.createElement('div');
    ring.className = 'lw-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var x = 0, y = 0, rx = 0, ry = 0;

    window.addEventListener('mousemove', function (e) {
        x = e.clientX; y = e.clientY;
        dot.style.left = x + 'px';
        dot.style.top  = y + 'px';
    });

    (function loop() {
        rx += (x - rx) * 0.18;   // 惯性系数，改小更飘、改大更贴
        ry += (y - ry) * 0.18;
        ring.style.left = rx + 'px';
        ring.style.top  = ry + 'px';
        requestAnimationFrame(loop);
    })();

    // 悬停在可点击元素上时，光环放大并泛红
    document.addEventListener('mouseover', function (e) {
        var hit = e.target.closest('a, button, [role="button"], .tl-node, .toc-card');
        ring.classList.toggle('hover', !!hit);
    });
})();

// ===== 松花江上 歌曲播放器 =====
(function () {
    var btn = document.getElementById('songhuajiang-btn');
    var audio = document.getElementById('songhuajiang');
    if (!btn || !audio) return;

    function updateLabel(playing) {
        btn.textContent = playing ? '⏸ 暂停《松花江上》' : '▶ 播放《松花江上》';
        btn.classList.toggle('playing', playing);
    }

    btn.addEventListener('click', function () {
        if (audio.paused) {
            audio.play().then(function () { updateLabel(true); }).catch(function () {
                // 自动播放被拦截时，静默失败，等待用户再次点击
                updateLabel(false);
            });
        } else {
            audio.pause();
            updateLabel(false);
        }
    });

    audio.addEventListener('ended', function () { updateLabel(false); });
    audio.addEventListener('play', function () { updateLabel(true); });
    audio.addEventListener('pause', function () { updateLabel(false); });
})();

// ===== 和平宣言 领诵播放器 =====
(function () {
    var btn = document.getElementById('peace-declaration-btn');
    var audio = document.getElementById('peace-declaration');
    if (!btn || !audio) return;

    function updateLabel(playing) {
        btn.textContent = playing ? '⏸ 暂停领诵' : '▶ 播放《和平宣言》领诵';
        btn.classList.toggle('playing', playing);
    }

    btn.addEventListener('click', function () {
        if (audio.paused) {
            audio.play().then(function () { updateLabel(true); }).catch(function () {
                updateLabel(false);
            });
        } else {
            audio.pause();
            updateLabel(false);
        }
    });

    audio.addEventListener('ended', function () { updateLabel(false); });
    audio.addEventListener('play', function () { updateLabel(true); });
    audio.addEventListener('pause', function () { updateLabel(false); });

    // 音频文件尚未就绪时，点击提示等待素材
    audio.addEventListener('error', function () {
        btn.textContent = '🎧 领诵音频待补充';
        btn.disabled = true;
        btn.style.opacity = '0.5';
    });
})();
