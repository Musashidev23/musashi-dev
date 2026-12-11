/* Musashi.dev — modelo visual: interface compartilhada pelas páginas PT e EN.
   Abertura, tema claro/escuro, menu, nome em pontos (WebGL), vitrine em pixels,
   carrossel, contador dos passos, títulos que sobem e botão de copiar. */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pad = n => String(n).padStart(2, '0');

  /* ---------- tema ---------- */
  const themeBtn = $('[data-theme-toggle]');
  const syncThemeBtn = () => {
    if (!themeBtn) return;
    const light = root.dataset.theme === 'light';
    themeBtn.setAttribute('aria-pressed', String(light));
    themeBtn.setAttribute('aria-label', light ? themeBtn.dataset.toDark : themeBtn.dataset.toLight);
  };
  syncThemeBtn();
  themeBtn && themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('musashi-theme', root.dataset.theme); } catch (e) {}
    syncThemeBtn();
    dispatchEvent(new Event('themechange'));
  });

  /* ---------- abertura ---------- */
  const ready = () => {
    if (root.classList.contains('is-ready')) return;
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    dispatchEvent(new Event('siteready'));
  };
  const loader = $('#loader');
  if (loader && root.hasAttribute('data-loader') && !calm) {
    const word = $('.loader__word', loader);
    let k = 0;
    const wrap = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        [...n.textContent].forEach(ch => { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--i', k++); f.append(s); });
        n.replaceWith(f);
      } else wrap(n);
    });
    wrap(word);
    requestAnimationFrame(() => loader.classList.add('is-go'));
    const pct = $('.loader__pct', loader), bar = $('.loader__bar i', loader);
    const t0 = performance.now(), dur = 1300;
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      loader.classList.add('is-out');
      ready();
      setTimeout(() => loader.remove(), 1000);
    };
    const tick = t => {
      const p = clamp((t - t0) / dur), v = Math.round((1 - Math.pow(1 - p, 3)) * 100);
      pct.textContent = v + '%';
      bar.style.width = v + '%';
      p < 1 ? requestAnimationFrame(tick) : setTimeout(finish, 220);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 3500); /* a página nunca fica presa na abertura */
  } else {
    loader && loader.remove();
    requestAnimationFrame(ready);
  }

  /* ---------- menu ---------- */
  const head = $('#head'), menuBtn = $('#menu');
  const setMenu = on => {
    head.classList.toggle('is-open', on);
    menuBtn.setAttribute('aria-expanded', String(on));
    menuBtn.firstChild.textContent = on ? menuBtn.dataset.close : menuBtn.dataset.open;
    root.style.overflow = on ? 'hidden' : '';
  };
  if (head && menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(!head.classList.contains('is-open')));
    $$('.head__nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
  }

  /* link ativo no menu */
  const navLinks = $$('.head__nav a[href^="#"]');
  const navTargets = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  navTargets.forEach(t => navIO.observe(t));

  /* ---------- relógio ---------- */
  const clock = $('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat(clock.dataset.locale || 'pt-BR', { timeZone: clock.dataset.zone || 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
    const tock = () => { clock.textContent = fmt.format(new Date()); };
    tock(); setInterval(tock, 15000);
  }

  /* ---------- palavra que troca no hero ---------- */
  const role = $('[data-roles]');
  if (role && !calm) {
    const roles = role.dataset.roles.split('|');
    let r = 0, c = roles[0].length, dir = -1, wait = 40;
    setInterval(() => {
      if (wait > 0) { wait--; return; }
      c += dir;
      role.textContent = roles[r].slice(0, c);
      if (c === 0) { dir = 1; r = (r + 1) % roles.length; }
      else if (c === roles[r].length && dir === 1) { dir = -1; wait = 40; }
    }, 60);
  }

  /* ---------- títulos que sobem e entradas ao rolar ---------- */
  $$('.split').forEach(h => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { f.append(part); return; }
          const m = document.createElement('span'), w = document.createElement('span');
          m.className = 'wm'; w.className = 'wi'; w.textContent = part; w.style.setProperty('--i', i++);
          m.append(w); f.append(m);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(h);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv, .split').forEach(el => io.observe(el));

  /* frase que acende palavra por palavra */
  const say = $('#say');
  let words = [];
  if (say) {
    say.innerHTML = say.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(' ');
    words = $$('.w', say);
    let queued = false;
    const light = () => {
      queued = false;
      const r = say.getBoundingClientRect(), vh = innerHeight;
      const p = clamp((vh * .85 - r.top) / (r.height + vh * .4));
      words.forEach((w, j) => w.classList.toggle('is-lit', j < p * words.length + 1));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(light); } }, { passive: true });
    light();
  }

  /* ---------- contador dos passos ---------- */
  const col = $('[data-count]');
  if (col) {
    const steps = $$('.steps__list li');
    const sIO = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) col.style.setProperty('--k', steps.indexOf(e.target));
    }), { rootMargin: '-40% 0px -55% 0px' });
    steps.forEach(s => sIO.observe(s));
  }

  /* ---------- carrossel ---------- */
  $$('[data-carousel]').forEach(box => {
    const track = $('.track', box), cards = [...track.children];
    const prev = $('[data-prev]', box), next = $('[data-next]', box), out = $('[data-status]', box);
    const step = () => Math.max(1, cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
    const update = () => {
      const s = step(), first = Math.round(track.scrollLeft / s);
      const per = Math.max(1, Math.round((track.clientWidth + 1) / s));
      const last = Math.min(cards.length, first + per);
      out.textContent = per > 1 ? pad(first + 1) + '–' + pad(last) + ' / ' + pad(cards.length) : pad(first + 1) + ' / ' + pad(cards.length);
      out.setAttribute('aria-label', out.dataset.tpl.replace('{a}', first + 1).replace('{b}', last).replace('{n}', cards.length));
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: calm ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: calm ? 'auto' : 'smooth' }));
    let q = false;
    track.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; update(); }); } }, { passive: true });
    addEventListener('resize', update);
    update();
    /* arrastar com o mouse */
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; track.style.scrollSnapType = 'none'; track.style.scrollBehavior = 'auto'; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      const s = step(), target = Math.round(track.scrollLeft / s) * s;
      track.style.scrollBehavior = ''; track.style.scrollSnapType = '';
      track.scrollTo({ left: target, behavior: calm ? 'auto' : 'smooth' });
    });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
  });
  /* links do rodapé que levam a um trabalho */
  $$('[data-work]').forEach(a => a.addEventListener('click', () => {
    const track = $('.track'), card = track && track.children[+a.dataset.work];
    if (card) setTimeout(() => track.scrollTo({ left: card.offsetLeft - track.offsetLeft - track.children[0].offsetLeft + track.offsetLeft, behavior: 'auto' }), 0);
  }));

  /* ---------- perguntas: abre uma, fecha as outras ---------- */
  const faqs = $$('.acc details');
  faqs.forEach(d => d.addEventListener('toggle', () => { if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; }); }));

  /* ---------- copiar ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const txt = $('span', b.parentElement), label = $('b', b);
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = b.dataset.done; }
    catch (e) { const r = document.createRange(); r.selectNodeContents(txt); getSelection().removeAllRanges(); getSelection().addRange(r); }
    setTimeout(() => { label.textContent = b.dataset.label; }, 2200);
  }));

  /* ---------- vitrine em pixels: as telas dos sites se montam ponto a ponto ---------- */
  $$('[data-pix]').forEach(box => {
    const imgs = $$('img', box), cap = $('[data-pix-cap]', box);
    if (!imgs.length) return;
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    const small = document.createElement('canvas'), sctx = small.getContext('2d');
    if (!ctx) return;
    box.prepend(cv);
    let cur = 0, anim = 0, visible = false, timer = 0;
    const size = () => { const r = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); };
    const cover = (img, w, h) => { /* recorte "cover", alinhado ao topo */
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      return [0, 0, w / s, h / s];
    };
    const draw = (img, block) => {
      const w = cv.width, h = cv.height;
      if (!img.naturalWidth) return;
      const src = cover(img, w, h);
      if (block <= 1) { ctx.imageSmoothingEnabled = true; ctx.drawImage(img, ...src, 0, 0, w, h); return; }
      const sw = Math.max(1, Math.round(w / block)), sh = Math.max(1, Math.round(h / block));
      small.width = sw; small.height = sh;
      sctx.imageSmoothingEnabled = true;
      sctx.drawImage(img, ...src, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);
    };
    const resolve = k => {
      cancelAnimationFrame(anim);
      const img = imgs[k], t0 = performance.now(), dur = 900;
      if (cap) cap.textContent = img.dataset.cap || img.alt;
      if (calm) { draw(img, 1); return; }
      const run = t => {
        const p = clamp((t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        const block = Math.max(1, Math.round(64 * Math.pow(1 - e, 2.2)));
        draw(img, block);
        if (p < 1) anim = requestAnimationFrame(run);
      };
      anim = requestAnimationFrame(run);
    };
    const loop = () => {
      clearTimeout(timer);
      if (!visible || calm || imgs.length < 2) return;
      timer = setTimeout(() => { cur = (cur + 1) % imgs.length; resolve(cur); loop(); }, 3600);
    };
    Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve())).then(() => {
      size(); box.classList.add('is-live'); draw(imgs[0], calm ? 1 : 64);
      new IntersectionObserver(es => es.forEach(e => {
        const was = visible; visible = e.isIntersecting;
        if (visible && !was) { resolve(cur); loop(); } else if (!visible) clearTimeout(timer);
      }), { threshold: .3 }).observe(box);
    });
    addEventListener('resize', () => { size(); draw(imgs[cur], 1); });
  });

  /* ---------- nome em pontos (WebGL) ---------- */
  const cv = $('#hero-gl');
  if (cv) { try { heroDots(cv); } catch (e) { root.classList.add('no-gl'); } }

  function heroDots(canvas) {
    const hero = canvas.parentElement, stage = $('.hero__stage', hero);
    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) { root.classList.add('no-gl'); return; }
    const vs = `
      attribute vec2 a_pos; attribute float a_kind;
      uniform vec2 u_res; uniform float u_cell; uniform float u_dpr; uniform vec2 u_ptr; uniform float u_on;
      varying float v_kind; varying float v_a;
      void main() {
        vec2 c = a_pos / u_res * 2.0 - 1.0;
        gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
        v_kind = a_kind;
        if (a_kind > 1.5) {
          float k = u_on * (1.0 - smoothstep(0.0, 240.0, distance(a_pos, u_ptr)));
          gl_PointSize = (1.6 + 2.4 * k) * u_dpr;
          v_a = 0.16 + 0.7 * k;
        } else {
          gl_PointSize = u_cell * 0.64 * u_dpr;
          v_a = 1.0;
        }
      }`;
    const fs = `
      precision mediump float;
      uniform vec3 u_fg; uniform vec3 u_acc;
      varying float v_kind; varying float v_a;
      void main() {
        vec3 c = (v_kind > 0.5 && v_kind < 1.5) ? u_acc : u_fg;
        gl_FragColor = vec4(c * v_a, v_a);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { root.classList.add('no-gl'); return; }
    gl.useProgram(prog);
    const U = n => gl.getUniformLocation(prog, n);
    const uRes = U('u_res'), uCell = U('u_cell'), uDpr = U('u_dpr'), uPtr = U('u_ptr'), uOn = U('u_on'), uFg = U('u_fg'), uAcc = U('u_acc');
    const aPos = gl.getAttribLocation(prog, 'a_pos'), aKind = gl.getAttribLocation(prog, 'a_kind');
    const posBuf = gl.createBuffer(), kindBuf = gl.createBuffer();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let W = 0, H = 0, dpr = 1, cell = 8, n = 0, nLetters = 0;
    let home, pos, vel, kind;
    let ptr = { x: -9999, y: -9999, on: 0, target: 0, down: false };
    let live = false, raf = 0, inView = true, idle = 0;

    const rgb = v => {
      v = v.trim();
      if (v[0] === '#') { const h = v.length === 4 ? v.slice(1).split('').map(c => c + c).join('') : v.slice(1, 7); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); }
      const m = v.match(/[\d.]+/g); return m ? m.slice(0, 3).map(x => +x / 255) : [1, 1, 1];
    };
    const colors = () => {
      const cs = getComputedStyle(root);
      gl.uniform3fv(uFg, rgb(cs.getPropertyValue('--fg')));
      gl.uniform3fv(uAcc, rgb(cs.getPropertyValue('--accent')));
    };

    const build = () => {
      const hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      W = Math.round(hr.width); H = Math.round(hr.height);
      dpr = Math.min(devicePixelRatio || 1, W < 760 ? 1.5 : 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      /* o texto é desenhado num canvas comum e lido ponto a ponto */
      const pl = parseFloat(getComputedStyle(stage).paddingTop) || 0, pb = parseFloat(getComputedStyle(stage).paddingBottom) || 0;
      const sx = sr.left - hr.left, sy = sr.top - hr.top + pl, sw = sr.width, shh = sr.height - pl - pb;
      /* no celular o nome quebra em mais linhas para ficar grande */
      const lines = (sw < 560 && stage.dataset.linesNarrow ? stage.dataset.linesNarrow : stage.dataset.lines).split('|');
      const off = document.createElement('canvas'), o = off.getContext('2d', { willReadFrequently: true });
      off.width = Math.max(1, Math.round(sw)); off.height = Math.max(1, Math.round(shh));
      const font = fz => '600 ' + fz + 'px "Inter Tight", "Helvetica Neue", Arial, sans-serif';
      o.font = font(100);
      const widest = Math.max(...lines.map(l => o.measureText(l).width));
      const lh = .86;
      let fz = Math.min(sw / widest * 100, shh / (lines.length * lh));
      o.font = font(fz);
      if ('letterSpacing' in o) o.letterSpacing = (-0.05 * fz) + 'px';
      o.textBaseline = 'alphabetic';
      const blockH = lines.length * fz * lh;
      const top = (shh - blockH) / 2;
      lines.forEach((l, i) => {
        const w = o.measureText(l).width;
        const x = lines.length > 1 && i === lines.length - 1 ? Math.max(0, sw - w) : 0;
        const y = top + fz * lh * (i + 1) - fz * .1;
        let cx = x;
        [...l].forEach(ch => { o.fillStyle = ch === '.' ? '#ff0000' : '#ffffff'; o.fillText(ch, cx, y); cx += o.measureText(ch).width; });
      });
      cell = Math.max(4, Math.min(13, Math.round(fz / 15)));
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const pts = [], kinds = [];
      for (let y = cell / 2; y < off.height; y += cell) for (let x = cell / 2; x < off.width; x += cell) {
        const i = (Math.floor(y) * off.width + Math.floor(x)) * 4;
        if (data[i + 3] > 140) { pts.push(x + sx, y + sy); kinds.push(data[i + 1] < 100 ? 1 : 0); }
      }
      nLetters = kinds.length;
      /* campo de fundo */
      const g = W < 760 ? 34 : 46;
      for (let y = g / 2 + 40; y < H; y += g) for (let x = g / 2; x < W; x += g) { pts.push(x, y); kinds.push(2); }
      n = kinds.length;
      home = new Float32Array(pts);
      const keep = pos && pos.length === home.length && live;
      pos = keep ? pos : new Float32Array(home.length);
      vel = new Float32Array(home.length);
      if (!keep) {
        for (let i = 0; i < n; i++) {
          if (kinds[i] === 2 || calm) { pos[i * 2] = home[i * 2]; pos[i * 2 + 1] = home[i * 2 + 1]; }
          else { pos[i * 2] = home[i * 2] + (Math.random() - .5) * W * .5; pos[i * 2 + 1] = home[i * 2 + 1] + (Math.random() - .3) * H * .9; }
        }
      }
      kind = new Float32Array(kinds);
      gl.bindBuffer(gl.ARRAY_BUFFER, kindBuf);
      gl.bufferData(gl.ARRAY_BUFFER, kind, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aKind);
      gl.vertexAttribPointer(aKind, 1, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uRes, W, H); gl.uniform1f(uCell, cell); gl.uniform1f(uDpr, dpr);
      colors();
      root.classList.add('has-gl');
      render();
    };

    const render = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uPtr, ptr.x, ptr.y); gl.uniform1f(uOn, ptr.on);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    const step = () => {
      raf = 0;
      ptr.on += (ptr.target - ptr.on) * .12;
      const R = ptr.down ? 190 : 120, F = ptr.down ? 9 : 4.5;
      let energy = Math.abs(ptr.target - ptr.on);
      for (let i = 0; i < nLetters; i++) {
        const ix = i * 2, iy = ix + 1;
        let ax = (home[ix] - pos[ix]) * .055, ay = (home[iy] - pos[iy]) * .055;
        if (ptr.on > .01) {
          const dx = pos[ix] - ptr.x, dy = pos[iy] - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < R * R && d2 > .01) { const d = Math.sqrt(d2), f = (1 - d / R) * F * ptr.on; ax += dx / d * f; ay += dy / d * f; }
        }
        vel[ix] = (vel[ix] + ax) * .8; vel[iy] = (vel[iy] + ay) * .8;
        pos[ix] += vel[ix]; pos[iy] += vel[iy];
        energy += Math.abs(vel[ix]) + Math.abs(vel[iy]);
      }
      render();
      idle = energy < .05 * Math.max(1, nLetters / 200) ? idle + 1 : 0;
      if (idle < 30) wake();
    };
    const wake = () => { if (live && inView && !raf && !calm) raf = requestAnimationFrame(step); };

    const local = e => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
    if (!calm) {
      hero.addEventListener('pointermove', e => { local(e); ptr.target = 1; idle = 0; wake(); }, { passive: true });
      hero.addEventListener('pointerleave', () => { ptr.target = 0; ptr.down = false; idle = 0; wake(); });
      hero.addEventListener('pointerdown', e => { if (e.target.closest('a, button')) return; local(e); ptr.down = true; ptr.target = 1; idle = 0; wake(); });
      addEventListener('pointerup', () => { if (ptr.down) { ptr.down = false; if (matchMedia('(hover: none)').matches) ptr.target = 0; idle = 0; wake(); } });
      new IntersectionObserver(es => { inView = es[0].isIntersecting; if (inView) { idle = 0; wake(); } }).observe(hero);
    }
    const start = () => { live = true; idle = 0; wake(); };
    let rt = 0, lastW = 0;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (Math.abs(innerWidth - lastW) < 2 && live) return; lastW = innerWidth; build(); idle = 0; wake(); }, 180);
    });
    addEventListener('themechange', () => { colors(); render(); });
    (document.fonts && document.fonts.ready || Promise.resolve()).then(() => {
      lastW = innerWidth;
      build();
      if (root.classList.contains('is-ready')) start(); else addEventListener('siteready', start, { once: true });
      if (calm) { live = true; render(); }
    });
  }
})();
