// Three working copies of the app's screens. The Weekday is a parody act with made-up words; the queue lists real titles.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icons = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    bubble: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    back: '<path class="solid" d="M11 6v12l-8-6zM21 6v12l-8-6z"/>',
    next: '<path class="solid" d="M3 6l8 6-8 6zM13 6l8 6-8 6z"/>',
    play: '<path class="solid" d="M7 4l13 8-13 8z"/>',
    pause: '<path class="solid" d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
    camera: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    flip: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><path d="M9 13a3 3 0 015-2m1 2a3 3 0 01-5 2"/>',
    video: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 11l6-3v8l-6-3"/>',
    pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect class="solid" x="12" y="11" width="7" height="6" rx="1"/>',
    notes: '<path d="M4 7h10M4 11h10M4 15h6M18 8v9"/><circle cx="16" cy="17" r="2"/>',
    move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>'
  };
  const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
  const lines = window.BARIS_LYRICS; // timed lines live in lyrics.js
  const tracks = ['Kuala Lumpur', 'Night Drive', 'Neon Tears', 'Encore'];
  // Album covers come straight from Apple's servers, the same ones the app shows.
  const covers = {
    'Blinding Lights': 'Music115/v4/61/e7/3f/61e73f94-018d-5f50-50ec-8521952bc72e/20UM1IM11629.rgb.jpg',
    'Starboy': 'Music115/v4/b5/92/bb/b592bb72-52e3-e756-9b26-9f56d08f47ab/16UMGIM67864.rgb.jpg',
    'The Hills': 'Music124/v4/30/05/1e/30051e57-a63a-3acc-4b30-42568293f5f7/15UMGIM36514.rgb.jpg',
    "Can't Feel My Face": 'Music124/v4/30/05/1e/30051e57-a63a-3acc-4b30-42568293f5f7/15UMGIM36514.rgb.jpg',
    'Save Your Tears': 'Music124/v4/83/3a/f7/833af71b-2e0c-3303-24f5-8f5c546c073b/20UMGIM21167.rgb.jpg',
    'Die For You': 'Music115/v4/e2/61/f8/e261f8c1-73db-9a7a-c89e-1068f19970e0/16UMGIM67863.rgb.jpg',
    'I Feel It Coming': 'Music115/v4/e2/61/f8/e261f8c1-73db-9a7a-c89e-1068f19970e0/16UMGIM67863.rgb.jpg',
    'After Hours': 'Music125/v4/6f/bc/e6/6fbce6c4-c38c-72d8-4fd0-66cfff32f679/20UMGIM12176.rgb.jpg',
    'Call Out My Name': 'Music125/v4/db/22/4e/db224ee0-b058-5d06-9a8c-fa10662bd58e/18UMGIM17205.rgb.jpg',
    'Earned It': 'Music122/v4/fd/7a/13/fd7a1394-5ce1-6da6-93ad-977533762a1f/15UMGIM00463.rgb.jpg'
  };
  const LENGTH = window.BARIS_LENGTH;
  const lineAt = s => Math.max(0, lines.findLastIndex(l => l.at <= s));
  const $ = (root, q) => root.querySelector(q);
  const on = (el, type, fn) => el.addEventListener(type, fn);
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // Apple's own 30 second preview of "Hong Kong". The first track's play buttons start it.
  const tune = new Audio();
  tune.preload = 'none';
  tune.src = 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/25/bc/8f/25bc8fa6-d5ce-1bb3-b0dc-6d756c8e0167/mzaf_11986309454262643541.plus.aac.p.m4a';
  const sounding = state => state.song ? state.playing : !tune.paused;

  // The first track wears the single's cover, straight from Apple's servers.
  const single = 'url(https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/0b/b2/81/0bb281a4-14af-a403-4af4-c39aa3f0d872/ticket.kusbehtm.jpg/300x300bb.jpg) center/cover';
  const wear = (root, song) => root.querySelectorAll('span.cover, .disc').forEach(el => {
    el.style.background = song ? '' : single;
    if (el.matches('.cover')) el.textContent = song ? '♪' : '';
  });

  // One lyric clock per phone. It only runs while the phone is on screen.
  function player(phone, draw, start = { at: 6.5, playing: !calm }) {
    const state = { ...start, song: 0, seen: false };
    let last = 0;
    const tick = now => {
      const dt = last ? Math.min((now - last) / 1000, .1) : 0;
      last = now;
      if (state.playing && state.seen) {
        // While the preview sounds, follow the audio's own clock so the words cannot drift.
        state.at = !state.song && tune.owner === phone && !tune.paused ? tune.currentTime : (state.at + dt) % LENGTH;
        draw(state);
      }
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      state.seen = e.isIntersecting;
      if (!e.isIntersecting && tune.owner === phone) tune.pause();
    }).observe(phone);
    ['play', 'pause'].forEach(type => tune.addEventListener(type, () => draw(state)));
    // Also follow the audio when the browser slows down animation frames.
    tune.addEventListener('timeupdate', () => {
      if (tune.owner !== phone || tune.paused || state.song) return;
      state.at = tune.currentTime;
      draw(state);
    });
    requestAnimationFrame(tick);
    return {
      state,
      toggle() {
        if (state.song) state.playing = !state.playing;
        else if (tune.paused || tune.owner !== phone) {
          if (tune.owner !== phone || tune.ended) state.at = 0;
          tune.owner = phone;
          tune.currentTime = state.at;
          state.playing = true;
          tune.play().catch(() => {});
        } else {
          state.playing = false;
          tune.pause();
        }
        draw(state);
      },
      jump(i) { this.seek(lines[i].at + .01); state.playing = true; draw(state); },
      seek(s) {
        state.at = Math.max(0, Math.min(LENGTH - .01, s));
        if (tune.owner === phone) tune.currentTime = state.at;
        draw(state);
      },
      skip(d) { tune.pause(); state.song = (state.song + d + tracks.length) % tracks.length; state.at = 0; draw(state); },
      draw() { draw(state); }
    };
  }

  const lyricList = roman => `<div class="list"><ol>${lines.map(({ text: t, roman: r }) =>
    `<li><button type="button" ${r ? 'lang="zh-HK"' : ''}><span>${t}</span>${roman && r ? `<small>${r}</small>` : ''}</button></li>`).join('')}</ol></div>`;

  function paintLines(root, state) {
    const index = lineAt(state.at);
    const items = root.querySelectorAll('.list li');
    items.forEach((li, i) => li.classList.toggle('on', i === index));
    const now = items[index];
    now.style.setProperty('--p', Math.min(100, (state.at - lines[index].at) / (((lines[index + 1]?.at ?? LENGTH) - lines[index].at) * .85) * 100) + '%');
    const list = $(root, '.list');
    // Follow the song, unless someone has just been scrolling the words.
    const target = Math.round(now.offsetTop - list.clientHeight * .3);
    if (list.target !== target && !(Date.now() - list.held < 3500)) {
      list.target = target;
      list.scrollTo({ top: target, behavior: calm ? 'auto' : 'smooth' });
    }
    return index;
  }

  const tried = el => el && el.classList.add('done');
  const scrollable = list => ['pointerdown', 'touchstart', 'touchmove', 'wheel'].forEach(type =>
    list.addEventListener(type, () => list.held = Date.now(), { passive: true }));
  // After a tap, snap back to following straight away.
  const follow = list => { list.held = 0; list.target = null; };

  /* ---------- Camera ---------- */
  function crowd(y, r, shade, seed) {
    let out = `<g class="heads">`;
    for (let i = 0; i < 12; i++) {
      const x = i * 28 + (i * 37 + seed) % 17 - 8, h = y + (i * 53 + seed) % 22;
      out += `<circle cx="${x}" cy="${h}" r="${r}" fill="${shade}"/><path d="M${x - r * 1.7} ${h + 90}q0-${75} ${r * 1.7}-${75}t${r * 1.7} 75z" fill="${shade}"/>`;
      if ((i + seed) % 4 === 0) out += `<path d="M${x + 6} ${h + 24}L${x + 16} ${h - 26}" stroke="${shade}" stroke-width="7" stroke-linecap="round"/>
        <rect x="${x + 10}" y="${h - 46}" width="13" height="22" rx="3" fill="#0a0808"/><rect x="${x + 12}" y="${h - 44}" width="9" height="16" rx="1.5" fill="#f5dfae"/>`;
    }
    return out + '</g>';
  }

  const scene = `<svg class="scene" viewBox="0 0 300 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A singer performing on a concert stage">
    <defs>
      <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop stop-color="#ffd99a"/><stop offset="1" stop-color="#ffd99a" stop-opacity="0"/></radialGradient>
      <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0cc" stop-opacity=".75"/><stop offset="1" stop-color="#fff0cc" stop-opacity="0"/></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#120a1c"/><stop offset=".55" stop-color="#4a1d3c"/><stop offset="1" stop-color="#090507"/></linearGradient>
    </defs>
    <rect width="300" height="640" fill="url(#sky)"/>
    <rect x="52" y="150" width="196" height="176" rx="6" fill="#6d2c52"/>
    <ellipse cx="150" cy="245" rx="130" ry="120" fill="url(#glow)" opacity=".75"/>
    <path d="M0 138H300M0 150H300" stroke="#000" stroke-width="3"/>
    <path d="${Array.from({ length: 20 }, (_, i) => `M${i * 16} 138l16 12`).join('')}" stroke="#000" stroke-width="2"/>
    ${[30, 90, 150, 210, 270].map((x, i) => `<path class="beam" style="animation-delay:-${i * 1.3}s" d="M${x - 3} 150h6l40 250h-86z" fill="url(#ray)" opacity=".55"/>
      <circle cx="${x}" cy="150" r="7" fill="#fff3d6"/>`).join('')}
    <rect x="6" y="196" width="30" height="132" rx="4" fill="#050304"/><rect x="264" y="196" width="30" height="132" rx="4" fill="#050304"/>
    <text x="150" y="190" text-anchor="middle" fill="#ff5a5a" font-size="19" font-weight="900" letter-spacing="4">THE WEEKDAY</text>
    <g class="singer">
      <path d="M141 306l-2 66h9l2-48 2 48h9l-2-66z" fill="#0b0608"/>
      <path d="M135 258q15-8 30 0l5 54h-40z" fill="#c81f2d"/>
      <path d="M144 255l6 22 6-22z" fill="#f3ece0"/><path d="M148 258h4l2 22-4 5-4-5z" fill="#0b0608"/>
      <path d="M163 262l17-14-9-13M137 262l-24 20-12-16" fill="none" stroke="#c81f2d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="101" cy="265" r="5" fill="#8a5638"/><circle cx="170" cy="234" r="5" fill="#8a5638"/><circle cx="167" cy="228" r="5" fill="#0b0608"/>
      <circle cx="150" cy="240" r="14" fill="#8a5638"/>
      <path d="M135 238q-1-18 15-18t15 18q-6-9-15-8t-15 8z" fill="#0b0608"/>
      <path d="M138 237h11v6h-9zM151 237h11l-2 6h-9zM148 238h4" fill="#0b0608" stroke="#0b0608" stroke-width="1.5"/>
      <path d="M145 249q5 3 10 0" stroke="#0b0608" stroke-width="2.5" fill="none"/>
    </g>
    <g fill="#12090d"><circle cx="72" cy="312" r="9"/><path d="M62 323h20l3 49H59z"/><path d="M60 345l34-14" stroke="#12090d" stroke-width="7"/>
      <circle cx="230" cy="316" r="9"/><path d="M218 328h24v44h-24z"/><ellipse cx="230" cy="368" rx="26" ry="11"/></g>
    <rect y="372" width="300" height="12" fill="#e9c88a" opacity=".5"/><rect y="384" width="300" height="256" fill="#070405"/>
    ${crowd(420, 13, '#160c12', 3)}${crowd(486, 17, '#0a0608', 8)}${crowd(572, 23, '#030203', 13)}
  </svg>`;

  function record(phone) {
    phone.innerHTML = `<div class="screen">${scene}
      <div class="isle" data-stage="1" role="group" aria-label="Lyric island. Tap or swipe.">
        <div class="one"><span class="disc"></span><em></em><span class="on-gold">▮▯▮</span></div>
        <div class="big">
          <div class="head"><span class="disc"></span><div><b class="t"></b><small>The Weekday</small></div>
            <button type="button" data-do="back" aria-label="Previous">${ico('back')}</button>
            <button type="button" data-do="play" aria-label="Play or pause" class="pp"></button>
            <button type="button" data-do="next" aria-label="Next">${ico('next')}</button></div>
          <p></p><q></q><div class="meter"><i></i></div>
        </div>
      </div>
      <div class="tops">
        <div class="pair"><button type="button" class="round" aria-label="Close">${ico('x')}</button><button type="button" class="round torch" aria-label="Torch" aria-pressed="false">${ico('bolt')}</button></div>
        <button type="button" class="quality" aria-expanded="false"><span class="q">4K · 60</span> ⌄<small>107 min left</small></button>
        <div class="pair"><button type="button" class="round subs on-gold" aria-label="Show or hide lyrics" aria-pressed="true">${ico('bubble')}</button></div>
      </div>
      <div class="panel" hidden>
        <div class="seg" data-q="r"><button type="button">720p</button><button type="button">1080p</button><button type="button" class="on">4K</button></div>
        <div class="seg" data-q="f"><button type="button">24</button><button type="button">30</button><button type="button" class="on">60</button></div>
        <div class="seg"><button type="button">Mono</button><button type="button" class="on">Stereo</button><button type="button">Spatial</button></div>
      </div>
      <div class="words">
        <div class="tools"><button type="button" class="move" aria-label="Drag to move the lyrics">${ico('move')}</button>
          <button type="button" data-size="-2" aria-label="Smaller lyrics">A−</button><button type="button" data-size="2" aria-label="Larger lyrics">A+</button></div>
        ${lyricList(true)}
      </div>
      <div class="lenses"><button type="button" data-z="1">.5</button><button type="button" data-z="1.35" class="on">1×</button><button type="button" data-z="2.1">2×</button></div>
      <div class="nowbar"><span class="cover">♪</span><span class="name"><span class="t"></span><small>The Weekday</small></span>
        <button type="button" data-do="back" aria-label="Previous song">${ico('back')}</button>
        <button type="button" data-do="play" aria-label="Play or pause" class="pp"></button>
        <button type="button" data-do="next" aria-label="Next song">${ico('next')}</button></div>
      <div class="shutters"><button type="button" class="round photo" aria-label="Take photo">${ico('camera')}</button>
        <button type="button" class="shutter" aria-label="Start or stop recording"><i></i></button>
        <button type="button" class="round turn" aria-label="Flip camera">${ico('flip')}</button></div>
      <div class="flash"></div><div class="toast" role="status"></div>
      <span class="try" data-for="isle" style="top:78px;right:14px;z-index:9">Tap or swipe me</span>
      <span class="try" data-for="move" style="top:196px;left:14px">Drag the words</span>
      <span class="try" data-for="line" style="top:392px;right:18px">Tap a line</span>
      <span class="try" data-for="rec" style="bottom:80px;left:112px">Record</span>
      <span class="notch"></span></div>`;
    const screen = $(phone, '.screen'), art = $(phone, '.scene'), isle = $(phone, '.isle'), words = $(phone, '.words');
    const hint = name => tried($(phone, `[data-for="${name}"]`));
    let zoom = 1.35, mirrored = 1, started = 0, shownPlaying;
    const frame = () => art.style.transform = `scale(${zoom * mirrored},${zoom})`;
    frame();

    const p = player(phone, state => {
      const index = paintLines(words, state);
      screen.classList.toggle('playing', state.playing);
      $(isle, 'em').textContent = $(isle, '.big p').textContent = lines[index].text;
      $(isle, 'q').textContent = lines[(index + 1) % lines.length].text;
      $(isle, '.meter i').style.width = state.at / LENGTH * 100 + '%';
      phone.querySelectorAll('.t').forEach(el => el.textContent = tracks[state.song]);
      wear(phone, state.song);
      if (shownPlaying !== sounding(state)) {
        shownPlaying = sounding(state);
        phone.querySelectorAll('.pp').forEach(b => b.innerHTML = ico(shownPlaying ? 'pause' : 'play'));
      }
    });
    p.draw();

    const say = text => {
      const toast = $(phone, '.toast');
      toast.textContent = text;
      toast.classList.add('go');
      clearTimeout(say.timer);
      say.timer = setTimeout(() => toast.classList.remove('go'), 1600);
    };
    phone.querySelectorAll('[data-do]').forEach(b => on(b, 'click', () =>
      b.dataset.do === 'play' ? p.toggle() : p.skip(b.dataset.do === 'next' ? 1 : -1)));
    scrollable($(words, '.list'));
    words.querySelectorAll('li button').forEach((b, i) => on(b, 'click', () => { follow($(words, '.list')); p.jump(i); hint('line'); }));

    // Island: swipe down to grow, up to shrink or hide, tap to grow.
    let from = null;
    const stage = n => { isle.dataset.stage = Math.max(0, Math.min(2, n)); hint('isle'); };
    on(isle, 'pointerdown', e => {
      if (e.target.closest('button')) return;
      from = e.clientY;
      isle.setPointerCapture(e.pointerId);
    });
    on(isle, 'pointerup', e => {
      if (from === null) return;
      const moved = e.clientY - from, now = +isle.dataset.stage;
      from = null;
      stage(moved > 12 ? now + 1 : moved < -12 ? now - 1 : now === 2 ? 1 : now + 1);
    });

    // Drag the lyric box.
    const move = $(phone, '.move');
    let grab = null, offset = { x: 0, y: 0 };
    const place = (x, y) => {
      offset = { x: Math.max(-60, Math.min(60, x)), y: Math.max(-85, Math.min(75, y)) };
      words.style.transform = `translate(${offset.x}px,${offset.y}px)`;
      hint('move');
    };
    on(move, 'pointerdown', e => { grab = { x: e.clientX - offset.x, y: e.clientY - offset.y }; move.setPointerCapture(e.pointerId); });
    on(move, 'pointermove', e => grab && place(e.clientX - grab.x, e.clientY - grab.y));
    on(move, 'pointerup', () => grab = null);
    on(move, 'pointercancel', () => grab = null);
    on(move, 'keydown', e => {
      const step = { ArrowUp: [0, -15], ArrowDown: [0, 15], ArrowLeft: [-15, 0], ArrowRight: [15, 0] }[e.key];
      if (step) { e.preventDefault(); place(offset.x + step[0], offset.y + step[1]); }
    });
    let size = 19;
    phone.querySelectorAll('[data-size]').forEach(b => on(b, 'click', () => {
      size = Math.max(15, Math.min(27, size + +b.dataset.size));
      words.style.fontSize = size + 'px';
      p.draw();
    }));
    on($(phone, '.subs'), 'click', e => {
      const b = e.currentTarget, show = words.hidden;
      words.hidden = !show;
      b.classList.toggle('on-gold', show);
      b.setAttribute('aria-pressed', show);
      p.draw();
    });
    const quality = $(phone, '.quality'), panel = $(phone, '.panel');
    on(quality, 'click', () => { panel.hidden = !panel.hidden; quality.setAttribute('aria-expanded', !panel.hidden); });
    panel.querySelectorAll('button').forEach(b => on(b, 'click', () => {
      b.parentNode.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b));
      const pick = k => $(panel, `[data-q="${k}"] .on`).textContent;
      $(quality, '.q').textContent = `${pick('r')} · ${pick('f')}`;
    }));
    phone.querySelectorAll('.lenses button').forEach(b => on(b, 'click', () => {
      zoom = +b.dataset.z;
      b.parentNode.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b));
      frame();
    }));
    on($(phone, '.turn'), 'click', () => { mirrored *= -1; frame(); say('Camera flipped'); });
    on($(phone, '.torch'), 'click', e => {
      const lit = e.currentTarget.classList.toggle('on-gold');
      e.currentTarget.setAttribute('aria-pressed', lit);
      art.style.filter = lit ? 'brightness(1.35)' : '';
    });
    on($(phone, '.photo'), 'click', () => {
      const flash = $(phone, '.flash');
      flash.classList.remove('go');
      void flash.offsetWidth;
      flash.classList.add('go');
      say('Photo saved');
    });
    on($(phone, '.shutter'), 'click', () => {
      hint('rec');
      if (started) {
        started = 0;
        screen.classList.remove('recording');
        $(quality, 'small').textContent = '107 min left';
        say('Saved to Photos');
      } else {
        started = Date.now();
        screen.classList.add('recording');
        p.state.playing = true;
      }
    });
    setInterval(() => { if (started) $(quality, 'small').textContent = '● ' + clock((Date.now() - started) / 1000); }, 500);

    // Tap the picture to focus, hold to lock.
    let held, locked;
    on(art, 'pointerdown', e => {
      const box = screen.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      screen.querySelector('.focus')?.remove();
      const mark = screen.appendChild(Object.assign(document.createElement('span'), { className: 'focus' }));
      mark.style.left = x + 'px';
      mark.style.top = y + 'px';
      locked = false;
      held = setTimeout(() => { locked = true; mark.classList.add('lock'); }, 600);
    });
    const release = () => {
      clearTimeout(held);
      const mark = screen.querySelector('.focus');
      if (mark && !locked) setTimeout(() => mark.remove(), 1500);
    };
    on(art, 'pointerup', release);
    on(art, 'pointercancel', release);
  }

  /* ---------- Lyric screen ---------- */
  function lyrics(phone) {
    phone.innerHTML = `<div class="screen stage-bg">
      <div class="bar-top"><button type="button" class="round ring on-gold" aria-label="Close">${ico('down')}</button><span class="cover">♪</span>
        <span class="name"><span class="t"></span><small>The Weekday</small></span>
        <button type="button" class="love" aria-label="Favorite" aria-pressed="false">${ico('heart')}</button>
        <button type="button" class="round ring roman on-gold" aria-label="Romanization" aria-pressed="true">A</button></div>
      ${lyricList(true)}
      <div class="scrub" role="slider" tabindex="0" aria-label="Song position" aria-valuemin="0" aria-valuemax="${Math.round(LENGTH)}"><div class="meter"><i></i></div></div>
      <div class="times"><span class="at"></span><span class="left"></span></div>
      <div class="transport"><button type="button" data-do="back" aria-label="Previous">${ico('back')}</button>
        <button type="button" data-do="play" aria-label="Play or pause" class="pp"></button>
        <button type="button" data-do="next" aria-label="Next">${ico('next')}</button></div>
      <div class="actions"><button type="button" data-go="Overlay"><span class="c">${ico('pip')}</span>Overlay</button>
        <button type="button" class="gold" data-go="Record"><span class="c">${ico('video')}</span>Record</button>
        <button type="button" data-go="Music apps"><span class="c">${ico('notes')}</span>Music apps</button></div>
      <button type="button" class="upnext"></button>
      <div class="toast" role="status"></div>
      <span class="try" style="top:250px;right:12px">Tap any line</span>
      <span class="notch"></span></div>`;
    const screen = $(phone, '.screen'), bar = $(phone, '.scrub');
    phone.parentElement.insertAdjacentHTML('afterend', `<a class="apple" target="_blank" rel="noopener"
      href="https://music.apple.com/my/album/hong-kong-feat-%E7%8E%8B%E8%8F%B2%E5%AD%A3%E5%80%99%E9%A2%A8/6829122413?i=6829122414">
      Press play for a preview of “Hong Kong” by The Weeknd, from Apple. Listen in full ↗</a>`);
    let shownPlaying;
    const p = player(phone, state => {
      paintLines(screen, state);
      $(bar, '.meter i').style.width = state.at / LENGTH * 100 + '%';
      bar.setAttribute('aria-valuenow', Math.round(state.at));
      $(phone, '.at').textContent = clock(state.at);
      $(phone, '.left').textContent = '-' + clock(LENGTH - state.at);
      $(phone, '.t').textContent = tracks[state.song];
      wear(phone, state.song);
      $(phone, '.upnext').textContent = `Up next: ${tracks[(state.song + 1) % tracks.length]}  ⌃`;
      if (shownPlaying !== sounding(state)) {
        shownPlaying = sounding(state);
        $(phone, '.pp').innerHTML = ico(shownPlaying ? 'pause' : 'play');
      }
    }, { at: 0, playing: false });
    p.draw();
    scrollable($(screen, '.list'));
    screen.querySelectorAll('.list li button').forEach((b, i) => on(b, 'click', () => { follow($(screen, '.list')); p.jump(i); tried($(phone, '.try')); }));
    phone.querySelectorAll('[data-do]').forEach(b => on(b, 'click', () =>
      b.dataset.do === 'play' ? p.toggle() : p.skip(b.dataset.do === 'next' ? 1 : -1)));
    let sliding = false;
    const slide = e => {
      const box = bar.getBoundingClientRect();
      p.seek((e.clientX - box.left) / box.width * LENGTH);
    };
    on(bar, 'pointerdown', e => { sliding = true; bar.setPointerCapture(e.pointerId); slide(e); });
    on(bar, 'pointermove', e => sliding && slide(e));
    on(bar, 'pointerup', () => sliding = false);
    on(bar, 'pointercancel', () => sliding = false);
    on(bar, 'keydown', e => {
      if (e.key === 'ArrowRight') p.seek(p.state.at + 4);
      if (e.key === 'ArrowLeft') p.seek(p.state.at - 4);
    });
    on($(phone, '.love'), 'click', e => {
      const liked = e.currentTarget.classList.toggle('on-gold');
      e.currentTarget.setAttribute('aria-pressed', liked);
      $(e.currentTarget, 'svg').style.fill = liked ? 'currentColor' : 'none';
    });
    on($(phone, '.roman'), 'click', e => {
      const shown = e.currentTarget.classList.toggle('on-gold');
      e.currentTarget.setAttribute('aria-pressed', shown);
      screen.querySelectorAll('.list small').forEach(s => s.hidden = !shown);
      p.draw();
    });
    const go = target => document.querySelector(`[data-demo="${target}"]`).scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    on($(phone, '.upnext'), 'click', () => go('queue'));
    phone.querySelectorAll('[data-go]').forEach(b => on(b, 'click', () => {
      if (b.dataset.go === 'Record') return go('record');
      const toast = $(phone, '.toast');
      toast.textContent = b.dataset.go === 'Overlay' ? 'Floats the lyrics over other apps' : 'Opens Apple Music, Spotify or YouTube';
      toast.classList.add('go');
      setTimeout(() => toast.classList.remove('go'), 1800);
    }));
  }

  /* ---------- Queue ---------- */
  const albums = [{"name": "After Hours (Deluxe)", "artist": "The Weeknd", "art": "Music116/v4/7d/e7/44/7de744cb-490f-9f29-3fc7-4afdd5253f49/20UMGIM21167.rgb.jpg", "songs": ["Alone Again", "Too Late", "Hardest To Love", "Scared To Live", "Snowchild"]}, {"name": "Starboy (Deluxe)", "artist": "The Weeknd", "art": "Music126/v4/b2/c0/1d/b2c01d38-2798-1bce-e6f3-8d0959ca51dd/23UMGIM22528.rgb.jpg", "songs": ["Starboy (feat. Daft Punk)", "Party Monster", "False Alarm", "Reminder", "Rockin’"]}, {"name": "IU 5th Album 'LILAC'", "artist": "IU", "art": "Music125/v4/35/9f/83/359f83b3-1423-3153-1641-98e948b7fc65/cover_-_EDAM_5_LILAC.jpg", "songs": ["Lilac", "Flu", "Coin", "Hi Spring Bye", "Celebrity"]}, {"name": "0.1 flaws and all.", "artist": "wave to earth", "art": "Music211/v4/71/b6/82/71b6820b-97a2-9968-c5a8-b659103030b1/5054197659843.jpg", "songs": ["bad", "sunny days", "peach eyes", "evening glow", "pink horizon"]}, {"name": "Love Yourself 結 'Answer'", "artist": "BTS", "art": "Music126/v4/ff/00/2c/ff002c29-6da9-1a26-16b3-282a73180366/192562871591_Cover.jpg", "songs": ["Euphoria", "Trivia 起 : Just Dance", "Serendipity (Full Length Edition)", "DNA", "Dimple"]}, {"name": "after the sun goes down", "artist": "Khalid", "art": "Music211/v4/d0/60/02/d060028d-d39c-2ea4-5af3-cc8b18fb14f8/196873591797.jpg", "songs": ["medicine", "in plain sight", "nah", "impulsive", "out of body"]}, {"name": "Do That Again", "artist": "Malcolm Todd", "art": "Music221/v4/c9/81/a8/c981a8ba-761e-b013-422a-23e2561cbaf6/196874412534.jpg", "songs": ["Jean Skirt", "Obsessica", "Free.99", "Breathe", "I Saw Your Face"]}];
  function queue(phone) {
    let list = ['Blinding Lights', 'Starboy', 'The Hills', "Can't Feel My Face", 'Save Your Tears'];
    let more = ['Die For You', 'I Feel It Coming', 'After Hours', 'Call Out My Name', 'Earned It'];
    let now = 0, artist = 'The Weeknd', tab = 'Queue', photos = {};
    const weeknd = { list: [...list], more: [...more] };
    const thumb = (path, shape) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/100x100${shape}.jpg`;
    const art = Object.fromEntries(Object.entries(covers).map(([t, path]) => [t, thumb(path, 'bb')]));
    albums.forEach(a => a.songs.forEach(t => art[t] ||= thumb(a.art, 'bb')));
    phone.innerHTML = `<div class="screen"><div class="sheet"><h4></h4>
      <div class="seg tabs" style="margin-bottom:6px"><button type="button" class="on">Queue</button><button type="button">Albums</button><button type="button">Setlists</button></div>
      <div class="songs"></div></div>
      <span class="try" style="top:132px;right:6px">Drag ≡ to reorder</span><span class="notch"></span></div>`;
    const box = $(phone, '.songs');
    const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const row = (title, extra) => `<div class="row-s" data-t="${esc(title)}"><img class="cover" alt="" loading="lazy" src="${art[title]}">
      <button type="button" class="name">${esc(title)}<small>${artist}</small></button>${extra}</div>`;
    const pick = (i, image, title, note) => `<div class="row-s"><img class="cover" alt="" loading="lazy" src="${image}">
      <button type="button" class="name" data-pick="${i}">${esc(title)}<small>${esc(note)}</small></button><span class="note">›</span></div>`;
    // One set list per artist: The Weeknd's own, then the first album songs of the others.
    const sets = [{ artist: 'The Weeknd', ...weeknd },
      ...albums.filter(a => a.artist !== 'The Weeknd').map(a => ({ artist: a.artist, list: a.songs, more: [] }))];
    const draw = () => {
      $(phone, 'h4').textContent = `${artist} Setlist`;
      phone.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.textContent === tab));
      $(phone, '.try').hidden = tab !== 'Queue';
      if (tab === 'Albums') {
        box.innerHTML = `<h5>Tap an album to queue it</h5>${albums.map((a, i) => pick(i, thumb(a.art, 'bb'), a.name, a.artist)).join('')}`;
      } else if (tab === 'Setlists') {
        box.innerHTML = `<h5>Tap an artist</h5>${sets.map((x, i) => pick(i, photos[x.artist] ? thumb(photos[x.artist], 'cc') : art[x.list[0]], `${x.artist} Setlist`, `${x.list.length} songs`)).join('')}`;
      } else {
        box.innerHTML = `<h5>Playing in this order</h5><div class="mine">${list.map((t, i) => row(t,
          `<span class="note">${i === now ? 'Now' : i === now + 1 ? 'Next' : ''}</span>
           <button type="button" class="x" aria-label="Remove ${esc(t)}">✕</button>
           <button type="button" class="grab" aria-label="Move ${esc(t)}. Use arrow keys.">≡</button>`)).join('')}</div>
          <p class="hint">Drag the lines on the right to arrange.</p>
          ${more.length ? `<h5>Popular by ${artist}</h5>${more.map(t => row(t, `<button type="button" class="add" aria-label="Add ${esc(t)}">⊕</button>`)).join('')}` : ''}`;
      }
    };
    draw();
    fetch('concerts.json').then(r => r.json()).then(all => { all.forEach(c => photos[c.artist] = c.photo); draw(); }).catch(() => {});
    phone.querySelectorAll('.tabs button').forEach(b => on(b, 'click', () => { tab = b.textContent; box.scrollTop = 0; draw(); }));
    on(box, 'click', e => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      const chosen = (tab === 'Albums' ? albums : sets)[b.dataset.pick];
      artist = chosen.artist;
      list = [...(chosen.songs || chosen.list)];
      more = [...(chosen.more || [])];
      now = 0;
      tab = 'Queue';
      box.scrollTop = 0;
      draw();
      e.stopImmediatePropagation();
    });
    const reorder = titles => {
      const playing = list[now];
      list = titles;
      now = Math.max(0, list.indexOf(playing));
      draw();
    };
    on(box, 'click', e => {
      const r = e.target.closest('.row-s');
      if (!r) return;
      const title = r.dataset.t;
      if (e.target.closest('.add')) {
        more = more.filter(t => t !== title);
        reorder([...list, title]);
      } else if (e.target.closest('.x') && list.length > 1) {
        more.unshift(title);
        reorder(list.filter(t => t !== title));
      } else if (e.target.closest('.name') && list.includes(title)) {
        now = list.indexOf(title);
        draw();
      }
    });
    on(box, 'keydown', e => {
      if (!e.target.classList.contains('grab') || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const title = e.target.closest('.row-s').dataset.t, i = list.indexOf(title), j = i + (e.key === 'ArrowUp' ? -1 : 1);
      if (j < 0 || j >= list.length) return;
      const copy = [...list];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      reorder(copy);
      [...box.querySelectorAll('.mine .row-s')][j].querySelector('.grab').focus();
    });
    on(box, 'pointerdown', e => {
      const handle = e.target.closest('.grab');
      if (!handle) return;
      e.preventDefault();
      const dragged = handle.closest('.row-s'), parent = dragged.parentNode;
      dragged.classList.add('lifted');
      tried($(phone, '.try'));
      const move = ev => {
        const before = [...parent.children].find(c => c !== dragged &&
          ev.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2);
        if (before !== dragged.nextElementSibling) parent.insertBefore(dragged, before || null);
      };
      const drop = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', drop);
        removeEventListener('pointercancel', drop);
        reorder([...parent.children].map(c => c.dataset.t));
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', drop);
      addEventListener('pointercancel', drop);
    });
  }

  const build = { record, lyrics, queue };
  document.querySelectorAll('[data-demo]').forEach(phone => build[phone.dataset.demo](phone));

  // The viewfinder on the first page keeps time like a real recording.
  const timer = document.querySelector('.finder .time'), opened = Date.now();
  if (timer) setInterval(() => timer.textContent = clock((Date.now() - opened) / 1000), 500);
})();
