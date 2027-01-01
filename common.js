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
        if (bgm.paused) { bgm.setAttribute("data-user-on", "1"); bgm.play(); btn.textContent = "🔇 暂停"; }
        else { bgm.removeAttribute("data-user-on"); bgm.pause(); btn.textContent = "🔊 音乐"; }
    });
})();

// ===== 章节专属哀乐背景音（南京大屠杀） =====
// 滚动进入 #battle-nanjing 时自动循环播放《国家公祭献曲》，离开时暂停；
// 播放时暂停全局 bgm，避免两层音乐叠加。
(function () {
    var elegy = document.getElementById("nj-elegy");
    var sec = document.getElementById("battle-nanjing");
    var bgm = document.getElementById("bgm");
    if (!elegy || !sec) return;

    // 浏览器自动播放策略：先尝试静音播一次以解锁
    function tryUnlock() {
        if (elegy.paused) {
            elegy.muted = true;
            elegy.play().then(function () { elegy.pause(); elegy.currentTime = 0; elegy.muted = false; }).catch(function () {});
        }
    }
    // 用户首次交互时解锁自动播放
    document.addEventListener("click", tryUnlock, { once: true });
    document.addEventListener("touchstart", tryUnlock, { once: true });

    function enter() {
        if (bgm && !bgm.paused) bgm.pause();
        elegy.volume = 0.6;
        elegy.play().catch(function () {});
    }
    function leave() {
        elegy.pause();
        if (bgm && bgm.paused && bgm.getAttribute("data-user-on") === "1") bgm.play().catch(function () {});
    }

    if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) enter();
                else leave();
            });
        }, { threshold: 0.35 });
        obs.observe(sec);
    } else {
        // 降级：滚动判断
        window.addEventListener("scroll", function () {
            var r = sec.getBoundingClientRect();
            var mid = window.innerHeight / 2;
            if (r.top < mid && r.bottom > mid) enter();
            else leave();
        });
    }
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

// ===== 通用歌曲/领诵播放器（data-song 驱动） =====
// 用法：<button class="song-play" data-song="audio/xxx.m4a" data-title="《歌名》">▶ 播放《歌名》</button>
(function () {
    function bindSong(btn, audio) {
        var title = btn.getAttribute('data-title') || '';
        var src = btn.getAttribute('data-song');

        function updateLabel(playing) {
            btn.textContent = playing ? ('⏸ 暂停' + (title ? ' · ' + title : '')) : ('▶ 播放' + (title ? ' · ' + title : ''));
            btn.classList.toggle('playing', playing);
        }

        // 动态创建 audio 元素（无需在 HTML 里手写 <audio>）
        if (!audio) {
            audio = document.createElement('audio');
            audio.preload = 'none';
            audio.src = src;
            btn.parentNode.appendChild(audio);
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
        audio.addEventListener('error', function () {
            btn.textContent = '🎧 音频待补充';
            btn.disabled = true;
            btn.style.opacity = '0.5';
        });
    }

    // 1) data-song 属性驱动的新按钮（自动创建 audio）
    [].forEach.call(document.querySelectorAll('.song-play[data-song]'), function (btn) {
        bindSong(btn, null);
    });

    // 2) 兼容旧式 id 按钮（已在 HTML 中写死 <audio> 元素）
    var legacyPairs = [
        { btn: 'songhuajiang-btn', audio: 'songhuajiang', title: '《松花江上》' },
        { btn: 'peace-declaration-btn', audio: 'peace-declaration', title: '《和平宣言》领诵' },
        { btn: 'dadao-btn', audio: 'dadao', title: '《大刀进行曲》' },
        { btn: 'babaizhuangshi-btn', audio: 'babaizhuangshi', title: '《歌八百壮士》' },
        { btn: 'xiangzhange-btn', audio: 'xiangzhange', title: '《巷战歌》' },
        { btn: 'baoweinanjing-btn', audio: 'baoweinanjing', title: '《保卫南京》' },
        { btn: 'bunretsu-btn', audio: 'bunretsu', title: '《分裂行进》' }
    ];
    legacyPairs.forEach(function (p) {
        var btn = document.getElementById(p.btn);
        var audio = document.getElementById(p.audio);
        if (btn && audio) {
            if (!btn.getAttribute('data-title')) btn.setAttribute('data-title', p.title);
            bindSong(btn, audio);
        }
    });
})();
