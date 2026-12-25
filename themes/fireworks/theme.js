window.AwardThemes.set('fireworks', (host) => {
  // Every layer shares a 1600 × 900 stage. The whole reveal is a pure function of elapsed seconds.
  const IGNITE_AT = .65, LAUNCH_AT = 1.4, BURST_AT = 4.7, SETTLED_AT = 6;
  const BURST = { x: 800, y: 415 };
  // Distance each layer sinks while the camera climbs; nearer layers sink further.
  const DEPTH = { stars: 120, moon: 560, tower: 430, far: 640, near: 900, ground: 1300 };

  let seed = 10117;
  const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  const pick = list => list[Math.floor(random() * list.length)];
  const clamp = value => Math.min(1, Math.max(0, value));
  const span = (time, from, to) => clamp((time - from) / (to - from));
  const smooth = value => value * value * (3 - 2 * value);
  const easeOut = value => 1 - (1 - value) ** 3;

  function building(x, width, top, fill, windows, lit) {
    let svg = `<path fill="${fill}" d="M${x} ${top}h${width}V770h${-width}z"/>`;
    const columns = Math.max(2, Math.floor((width - 14) / 17));
    const gap = (width - 14) / columns;
    for (let y = top + 16; y < 675; y += 21) {
      for (let column = 0; column < columns; column++) {
        if (random() > lit) continue;
        svg += `<rect x="${(x + 7 + column * gap + gap * .2).toFixed(1)}" y="${y}" width="${(gap * .6).toFixed(1)}" height="11" fill="${pick(windows)}" opacity="${(.45 + random() * .5).toFixed(2)}"/>`;
      }
    }
    return svg;
  }

  function farCity() {
    let svg = '';
    for (let x = -20; x < 1620;) {
      const width = 62 + random() * 60;
      svg += building(x, width, 440 + random() * 150, pick(['#1b2350', '#1e2757', '#182049']), ['#ffd98a', '#8fb4ff', '#ffc06b'], .3);
      x += width + 3;
    }
    return svg;
  }

  function nearCity() {
    // Muted shopfronts keep attention on Clawd and the rocket.
    const signs = ['#3d2c55', '#24405a', '#4a3a52', '#2f3568', '#46344a'];
    let svg = '';
    for (let x = -30; x < 1620;) {
      const width = 105 + random() * 70;
      const middle = Math.abs(x + width / 2 - 800) < 240;
      const top = (middle ? 590 : 500) + random() * 75;
      const sign = pick(signs);
      svg += building(x, width, top, pick(['#10163a', '#131a42', '#0e1333']), ['#ffe3a0', '#ffcf73', '#fff0c9'], .5);
      // Rooftop water tank, awning and a lit storefront.
      svg += `<path d="M${x + 18} ${top}v-16h26v16" fill="#0c1130"/>
        <rect x="${x + 6}" y="697" width="${width - 12}" height="52" fill="#e8b878" opacity="${random() < .35 ? .3 : .1}"/>
        <path d="M${x + width / 3} 697v52M${x + width * 2 / 3} 697v52" stroke="#10163a" stroke-width="5"/>
        <path d="M${x + 2} 682h${width - 4}l5 18H${x - 3}z" fill="${sign}"/>`;
      if (random() > .4) svg += `<rect x="${x + width - 17}" y="${top + 24}" width="15" height="62" rx="3" fill="${pick(signs)}"/>`;
      x += width + 4;
    }
    svg += '<path fill="#080c24" d="M-40 746h1680v90H-40z"/><path stroke="#f3cf7a" stroke-width="3" stroke-dasharray="46 34" opacity=".5" d="M0 768h1600"/>';
    for (const x of [90, 390, 1130, 1450]) {
      svg += `<circle cx="${x + 34}" cy="622" r="62" fill="url(#fw-lamp)"/><path d="M${x} 758V616h34" fill="none" stroke="#2c3566" stroke-width="6" stroke-linejoin="round"/><path d="M${x + 22} 616h24l4 9h-32z" fill="#fff0b8"/>`;
    }
    return svg;
  }

  function tower() {
    // Taipei 101: spire, stepped crown, eight flared segments and a tapered base.
    let svg = '<path d="M1330 142v122" stroke="#d9f4ec" stroke-width="5"/><path d="M1323 210h14l4 54h-22z" fill="#5fa79f"/><circle class="fw-beacon" cx="1330" cy="142" r="6" fill="#ff705d"/>'
      + '<path d="M1312 262h36v18h-36zM1302 280h56v20h-56zM1290 300h80v28h-80z" fill="url(#fw-glass)" stroke="#9fe0d2" stroke-width="1.5"/>';
    for (let index = 0; index < 8; index++) {
      const y = 328 + index * 66;
      svg += `<path d="M1269 ${y}h122l-13 60h-96z" fill="url(#fw-glass)"/>
        <path d="M1263 ${y - 2}h134v8h-134z" fill="#b9f3e2"/>
        <path d="M1309 ${y + 8}l-3 50M1330 ${y + 8}v50M1351 ${y + 8}l3 50" stroke="#0e3340" stroke-width="2" opacity=".6"/>
        <circle cx="1330" cy="${y + 10}" r="7" fill="#ffe3a0"/>`;
      for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 8; column++) {
          if (random() < .55) svg += `<rect x="${1286 + column * 11.5}" y="${y + 21 + row * 12}" width="7" height="5" fill="#ffe9ad" opacity="${(.5 + random() * .5).toFixed(2)}"/>`;
        }
      }
    }
    return `${svg}<path d="M1282 856h96l34 500h-164z" fill="url(#fw-glass)"/><path d="M1276 856h108" stroke="#b9f3e2" stroke-width="7"/>`;
  }

  const stars = Array.from({ length: 150 }, () => `<circle cx="${(random() * 1600).toFixed(1)}" cy="${(random() * 960 - 130).toFixed(1)}" r="${(.7 + random() * 1.5).toFixed(2)}" opacity="${(.3 + random() * .7).toFixed(2)}"/>`).join('');
  const grass = Array.from({ length: 210 }, (_, index) => {
    const x = index * 7.8 - 10, y = 803 - Math.sin(clamp(x / 1600) * Math.PI) * 24;
    return `M${x.toFixed(1)} ${(y + 14).toFixed(1)}q2-14 ${(random() * 12 - 6).toFixed(1)}-${(20 + random() * 16).toFixed(1)}q5 14 6 ${(20 + random() * 10).toFixed(1)}z`;
  }).join('');
  const flowers = Array.from({ length: 26 }, () => `<circle cx="${(random() * 1600).toFixed(0)}" cy="${(828 + random() * 60).toFixed(0)}" r="3.5" fill="${pick(['#ffd98a', '#f7a9b8', '#e8ecff'])}"/>`).join('');
  const layer = (name, content) => `<svg class="fw-layer fw-${name}" viewBox="0 0 1600 900" aria-hidden="true">${content}</svg>`;

  host.innerHTML = `
    <div class="fw-high-sky" aria-hidden="true"></div>
    ${layer('stars', `<g fill="#eaf0ff">${stars}</g>`)}
    ${layer('moon', `<defs><radialGradient id="fw-halo"><stop offset=".3" stop-color="#fff0c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff0c4" stop-opacity="0"/></radialGradient><radialGradient id="fw-moon" cx=".38" cy=".35"><stop stop-color="#fffdf0"/><stop offset="1" stop-color="#f3d99a"/></radialGradient></defs>
      <circle cx="270" cy="300" r="235" fill="url(#fw-halo)"/><circle cx="270" cy="300" r="92" fill="url(#fw-moon)"/>
      <g fill="#dcbd7c" opacity=".38"><circle cx="238" cy="272" r="20"/><circle cx="300" cy="318" r="27"/><circle cx="246" cy="342" r="12"/><circle cx="306" cy="258" r="10"/></g>`)}
    ${layer('tower', `<defs><linearGradient id="fw-glass"><stop stop-color="#17495a"/><stop offset=".5" stop-color="#3f9c98"/><stop offset="1" stop-color="#153d50"/></linearGradient></defs>${tower()}`)}
    ${layer('far', farCity())}
    ${layer('near', `<defs><radialGradient id="fw-lamp"><stop stop-color="#ffe7a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient></defs>${nearCity()}`)}
    ${layer('ground', `<defs><linearGradient id="fw-grass" x2="0" y2="1"><stop stop-color="#2f7a4b"/><stop offset="1" stop-color="#0f3a2c"/></linearGradient></defs>
      <path fill="#2f7a4b" d="${grass}"/><path fill="url(#fw-grass)" d="M-10 806Q800 750 1610 806V910H-10z"/>${flowers}
      <ellipse cx="800" cy="822" rx="58" ry="10" fill="#08251d" opacity=".6"/><path d="M768 822l10-44h44l10 44z" fill="#6b4a3a"/><path d="M774 794h52" stroke="#e2b25c" stroke-width="6"/>
      <path class="fw-fuse" pathLength="100" d="M790 764C770 758 776 792 752 790" fill="none" stroke="#f3dfb5" stroke-width="5" stroke-linecap="round"/>
      <ellipse class="fw-clawd-shadow" cx="565" cy="840" rx="90" ry="11" fill="#08251d" opacity=".55"/>
      <g class="fw-clawd">
        <g class="fw-stick"><path d="M640 754h106" stroke="#b98350" stroke-width="7" stroke-linecap="round"/><circle cx="748" cy="754" r="20" fill="#ff9c3d" opacity=".3"/><circle cx="748" cy="754" r="8" fill="#ffe08a"/></g>
        <image href="assets/images/clawd-base.png" x="470" y="690" width="190" height="154"/>
      </g>`)}
    <canvas class="fw-effects" aria-hidden="true"></canvas>
    ${layer('flight', `<g class="fw-rocket"><path d="M0 40v88" stroke="#c79a62" stroke-width="7" stroke-linecap="round"/>
      <path d="M-22-46h44V52h-44z" fill="#e34d5c"/><path d="M-22-22 22-46v24L-22 2zM-22 26 22 2v24L-22 50z" fill="#ffd98a"/><path d="M-30-44 0-94l30 50z" fill="#ffc34d"/><path d="M-22 52h44l-7 12h-30z" fill="#7d2b45"/></g>`)}
    <header class="fw-header" aria-live="polite" aria-atomic="true"><div class="fw-label">獎項<span lang="en">AWARD</span></div><div class="fw-category" data-award-category></div></header>
    <div class="fw-suspense">今晚的光芒，屬於…<span lang="en">Tonight, the sky lights up for…</span></div>
    <section class="fw-result" aria-live="polite" aria-atomic="true"><div class="fw-team" data-award-team></div><div class="fw-congrats">恭喜獲獎<span lang="en">CONGRATULATIONS</span></div></section>
    <div class="fw-flash" aria-hidden="true"></div>
  `;

  const $ = selector => host.querySelector(selector);
  const category = $('[data-award-category]'), team = $('[data-award-team]');
  const canvas = $('.fw-effects'), ctx = canvas.getContext('2d');
  const layers = Object.keys(DEPTH).map(name => [name, $(`.fw-${name}`), DEPTH[name]]);
  const highSky = $('.fw-high-sky'), fuse = $('.fw-fuse'), clawd = $('.fw-clawd'), stick = $('.fw-stick'), shadow = $('.fw-clawd-shadow');
  const rocket = $('.fw-rocket'), suspense = $('.fw-suspense'), result = $('.fw-result'), flash = $('.fw-flash');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, disposed = false, revealing = false;
  let width = 0, height = 0, idle = 0, elapsed = 0, previous = null, frameId = null;

  const palette = ['255,209,102', '255,112,133', '111,231,214', '154,163,255', '255,244,214'];
  const sparks = Array.from({ length: 240 }, (_, index) => {
    const ring = index % 3;
    return { angle: random() * Math.PI * 2, reach: [230, 390, 560][ring] * (.86 + random() * .2), life: 2.3 + ring * .4 + random() * .6, color: palette[(ring * 2 + (index % 7 === 0 ? 1 : 0)) % 5], size: 3.4 + random() * 2.4 };
  });
  const trail = Array.from({ length: 150 }, (_, index) => ({ born: LAUNCH_AT + index / 150 * (BURST_AT - LAUNCH_AT), drift: random() * 2 - 1, life: .5 + random() * .7, size: 2 + random() * 4 }));
  const mini = Array.from({ length: 12 }, (_, index) => ({ x: index % 2 ? 1130 + random() * 380 : 90 + random() * 380, y: 230 + random() * 420, color: palette[index % 5], reach: 130 + random() * 80, turn: random() }));

  const camera = time => smooth(span(time, LAUNCH_AT + .1, BURST_AT - .15));
  const rocketAt = time => {
    const rise = span(time, LAUNCH_AT, BURST_AT);
    return { x: 800 + Math.sin(rise * 15) * 7 * rise * (1 - rise) * 4, y: 700 - 285 * smooth(span(time, LAUNCH_AT, LAUNCH_AT + 1.7)), scale: 1 - .3 * rise };
  };

  function dot(x, y, radius, color, alpha) {
    if (alpha <= 0 || radius <= 0) return;
    ctx.fillStyle = `rgba(${color},${alpha})`;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }

  // Drag slows the sparks while gravity pulls them down; each streak is a short slice of that path.
  function streak(origin, angle, reach, age, life, color, size, gravity) {
    if (age <= 0 || age >= life) return;
    const at = moment => {
      const distance = reach * (1 - Math.exp(-3 * moment));
      return [origin.x + Math.cos(angle) * distance, origin.y + Math.sin(angle) * distance + gravity * moment * moment];
    };
    const fade = 1 - (age / life) ** 2;
    const head = at(age);
    ctx.strokeStyle = `rgba(${color},${fade * .85})`;
    ctx.lineWidth = size;
    ctx.beginPath(); ctx.moveTo(...at(Math.max(0, age - .28))); ctx.lineTo(...head); ctx.stroke();
    dot(...head, size * .85, '255,250,230', fade);
  }

  function drawEffects(time) {
    if (!ctx || !width) return;
    ctx.clearRect(0, 0, 1600, 900);
    if (!revealing) return;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    if (time > IGNITE_AT && time < LAUNCH_AT) {
      const burned = span(time, IGNITE_AT, LAUNCH_AT);
      const point = fuse.getPointAtLength(fuse.getTotalLength() * (1 - burned));
      dot(point.x, point.y, 20, '255,160,60', .35);
      dot(point.x, point.y, 6, '255,245,200', 1);
      for (let index = 0; index < 9; index++) {
        const age = (time * 5 + index / 9) % 1, angle = index * 2.4 + Math.floor(time * 5 + index / 9);
        dot(point.x + Math.cos(angle) * age * 36, point.y + Math.sin(angle) * age * 30, 2.5, '255,205,100', 1 - age);
      }
    }
    if (time >= LAUNCH_AT && time < BURST_AT + 1.3) {
      for (const ember of trail) {
        const age = time - ember.born;
        if (age < 0 || age > ember.life) continue;
        const origin = rocketAt(ember.born), fade = 1 - age / ember.life;
        const sink = (camera(time) - camera(ember.born)) * DEPTH.ground;
        dot(origin.x + ember.drift * age * 38, origin.y + 64 * origin.scale + sink + age * 45, ember.size * (.5 + fade), age < .16 ? '255,246,210' : '255,164,72', fade * .8);
      }
      if (time < BURST_AT) {
        const now = rocketAt(time), tail = now.y + 62 * now.scale;
        dot(now.x, tail, 34 * now.scale, '255,150,60', .3);
        dot(now.x, tail + 5, (13 + Math.sin(time * 70) * 3) * now.scale, '255,240,180', .95);
      }
    }
    const age = time - BURST_AT;
    if (age > 0) sparks.forEach(spark => streak(BURST, spark.angle, spark.reach, age, spark.life, spark.color, spark.size, 38));
    // Small fireworks keep the sky alive on both sides of the winner's name.
    const show = time - SETTLED_AT;
    if (show > 0) {
      const newest = Math.floor(show / .55);
      for (let shot = Math.max(0, newest - 3); shot <= newest; shot++) {
        const shell = mini[shot % mini.length], shellAge = show - shot * .55;
        for (let index = 0; index < 30; index++) streak(shell, (index + shell.turn) * Math.PI / 15, shell.reach * (index % 2 ? 1 : .62), shellAge, 1.9, shell.color, 3.2, 22);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function render() {
    if (disposed) return;
    const time = !revealing ? 0 : motion.matches ? SETTLED_AT : elapsed;
    const climb = camera(time), unit = width / 1600;
    for (const [name, element, depth] of layers) {
      // Distant layers begin above their final position; city and lawn begin in place.
      const offset = name === 'stars' || name === 'moon' || name === 'tower' ? (climb - 1) * depth : climb * depth;
      element.style.transform = `translate3d(0,${(offset * unit).toFixed(2)}px,0)`;
    }
    highSky.style.opacity = climb;

    const bob = revealing ? 0 : Math.sin(idle * 2.4) * 2.5;
    const reach = smooth(span(time, .1, .55)) * (1 - smooth(span(time, .8, 1.15)));
    const hop = Math.sin(span(time, .1, .5) * Math.PI) * 16 + Math.sin(span(time, .85, 1.2) * Math.PI) * 22;
    const retreat = smooth(span(time, .85, 1.2)) * 60;
    clawd.setAttribute('transform', `translate(${(reach * 10 - retreat).toFixed(2)} ${(bob - hop).toFixed(2)}) rotate(${(reach * 4).toFixed(2)} 565 840)`);
    shadow.setAttribute('transform', `translate(${(-retreat).toFixed(2)} 0)`);
    stick.setAttribute('transform', `rotate(${(-48 + reach * 62).toFixed(2)} 640 754)`);
    fuse.style.strokeDasharray = `${(100 * (1 - span(time, IGNITE_AT, LAUNCH_AT))).toFixed(2)} 200`;
    const position = rocketAt(time), shake = time > IGNITE_AT && time < LAUNCH_AT ? Math.sin(time * 75) * 1.5 : 0;
    rocket.setAttribute('transform', `translate(${(position.x + shake).toFixed(2)} ${position.y.toFixed(2)}) scale(${position.scale.toFixed(3)})`);
    rocket.style.visibility = time < BURST_AT ? 'visible' : 'hidden';

    suspense.style.opacity = 1 - span(time, .1, .5);
    const shown = span(time, BURST_AT + .08, BURST_AT + .85);
    result.style.visibility = shown > 0 ? 'visible' : 'hidden';
    result.style.opacity = clamp(shown * 2.5);
    result.style.transform = `translate(-50%,-50%) scale(${(.15 + .85 * easeOut(shown)).toFixed(4)})`;
    flash.style.opacity = time < BURST_AT || motion.matches ? 0 : .8 * (1 - span(time, BURST_AT, BURST_AT + .45));
    host.dataset.phase = !revealing ? 'waiting' : time < IGNITE_AT ? 'reach' : time < LAUNCH_AT ? 'fuse' : time < BURST_AT ? 'climb' : 'burst';
    // In reduced motion, hold a well-formed burst instead of an expanding one.
    drawEffects(motion.matches && revealing ? BURST_AT + 1 : time);
  }

  function fit() {
    if (disposed || !host.clientWidth || !host.clientHeight) return;
    for (const [element, ratio, limit] of [[category, .038, .11], [team, .074, .27]]) {
      let size = host.clientWidth * ratio;
      element.style.fontSize = `${size}px`;
      while (size > 1 && (element.scrollWidth > element.clientWidth + 1 || element.offsetHeight > host.clientHeight * limit)) {
        size = Math.max(1, size - .5);
        element.style.fontSize = `${size}px`;
      }
    }
  }

  function resize() {
    if (disposed || !host.clientWidth || !host.clientHeight) return;
    width = host.clientWidth; height = host.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx?.setTransform(canvas.width / 1600, 0, 0, canvas.height / 900, 0, 0);
    fit(); render();
  }

  function frame(now) {
    frameId = null;
    if (disposed || !visible || document.hidden || motion.matches) return;
    const delta = previous === null ? 0 : Math.min((now - previous) / 1000, .1);
    previous = now; idle += delta;
    if (revealing) elapsed += delta;
    render();
    frameId = requestAnimationFrame(frame);
  }

  function sync() {
    if (disposed) return;
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null; previous = null;
    if (visible) resize();
    if (visible && !document.hidden && !motion.matches) frameId = requestAnimationFrame(frame);
  }

  function setAward(award, reveal) {
    category.textContent = award.category;
    team.textContent = award.team;
    revealing = reveal; elapsed = 0;
    fit(); render(); sync();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  document.fonts.ready.then(fit);

  return {
    prepare(award) { setAward(award, false); },
    update(award) { setAward(award, true); },
    setVisible(value) { visible = value; sync(); },
    destroy() {
      disposed = true; visible = false;
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    },
  };
});
