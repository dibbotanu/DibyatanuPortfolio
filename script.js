{
const $ = id => document.getElementById(id);

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused = still;

/* ---------- Cut-out letters ---------- */
const FONTS = ['Anton', 'Abril', 'Schibsted', 'Elite', 'Brush'];
const SCRAPS = [['#b3211c', '#fbf4e2'], ['#fbf4e2', '#1a1512'], ['#1b3ea6', '#fff'], ['#1a1512', '#fbf4e2'], ['#fffdf6', '#b3211c'], ['#cfc7b4', '#1a1512'], ['#f3cf5b', '#1a1512']];
document.querySelectorAll('.cut').forEach(el => {
  const text = el.textContent;
  let n = text.length;
  el.setAttribute('aria-label', text);
  el.innerHTML = text.split(' ').map(word => `<span class="w" aria-hidden="true">${[...word].map(c => {
    n++;
    const [bg, ink] = SCRAPS[(n * 3) % SCRAPS.length], font = FONTS[(n * 2) % FONTS.length];
    const size = font === 'Anton' ? 1.04 : font === 'Brush' ? 1.08 : .92 + (n % 3) * .04;
    return `<i style="font-family:${font};background:${bg};color:${ink};font-size:${size}em;rotate:${(n * 5) % 9 - 4}deg;translate:0 ${((n * 7) % 5 - 2) * .02}em;animation-delay:${(n - text.length) * 35}ms">${n % 4 ? c.toUpperCase() : c}</i>`;
  }).join('')}</span>`).join(' ');
});

/* ---------- Poses: change every second, tap to pause ---------- */
const POSE_MS = 1000;
const poses = [$('p1'), $('p2'), $('p3')];
let at = 0;
const pose = i => {
  poses[at].classList.remove('on', 'pop');
  at = i;
  poses[at].classList.add('on', 'pop');
};
if (still) pose(1);
setInterval(() => {
  if (!paused && !document.hidden && document.body.classList.contains('home')) pose((at + 1) % poses.length);
}, POSE_MS);
$('me').addEventListener('click', () => { paused = !paused; });

/* ---------- Orbit: the objects circle around the portrait ---------- */
const LAP_SECONDS = 42;
const objs = [...document.querySelectorAll('.obj')];
const stage = $('stage');
let W = 0, H = 0, sizes = [], turn = -.35, speed = still ? 0 : 1, hover = false, last = 0, born = 0;
const place = (angle, grow) => {
  const phone = W / H < 1.15, h = phone ? H - 76 : H, c = Math.cos(angle), s = Math.sin(angle);
  const rx = phone ? Math.min(W * .345, h * .4) : Math.min(W * .4, H), ry = h * (phone ? .405 : .37);
  return [W / 2 + Math.sign(c) * Math.abs(c) ** .62 * rx * grow, h * (phone ? .48 : .49) + s * ry * grow];
};
const measure = () => {
  W = stage.clientWidth; H = stage.clientHeight;
  sizes = objs.map(o => [o.offsetWidth, o.offsetHeight]);
  $('track').setAttribute('d', 'M' + Array.from({ length: 121 }, (_, i) => place(i / 120 * Math.PI * 2, 1).map(Math.round).join(' ')).join('L') + 'Z');
};
const frame = now => {
  requestAnimationFrame(frame);
  if (!W || !document.body.classList.contains('home')) { last = now; return; }
  born = born || now;
  const dt = Math.min(now - last, 60); last = now;
  speed += ((paused || hover ? 0 : 1) - speed) * .09;
  turn += dt / 1000 * Math.PI * 2 / LAP_SECONDS * speed;
  objs.forEach((o, i) => {
    /* on opening, each piece spins out from behind the portrait */
    const t = still ? 1 : Math.max(0, Math.min(1, (now - born - 650 - i * 110) / 1000)), grow = 1 - (1 - t) ** 3;
    const a = turn + i / objs.length * Math.PI * 2, [x, y] = place(a - (1 - grow) * 2.4, grow);
    o.style.transform = `translate(${x - sizes[i][0] / 2}px,${y - sizes[i][1] / 2}px) rotate(${Math.sin(a * 2 + i) * 4}deg) scale(${.2 + .8 * grow})`;
  });
};
new ResizeObserver(measure).observe(stage);
document.fonts.ready.then(measure);
requestAnimationFrame(frame);
objs.forEach(o => {
  o.addEventListener('pointerenter', () => { hover = true; });
  o.addEventListener('pointerleave', () => { hover = false; });
  o.addEventListener('focus', () => { hover = o.matches(':focus-visible'); });
  o.addEventListener('blur', () => { hover = false; });
});

/* ---------- Theme: tap the sun or moon ---------- */
const root = document.documentElement;
const paint = () => {
  const dark = root.dataset.theme === 'dark';
  $('lamp').setAttribute('aria-label', dark ? 'Switch to the light theme' : 'Switch to the dark theme');
  document.querySelector('meta[name=theme-color]').content = dark ? '#171b33' : '#e9dcbd';
};
new MutationObserver(paint).observe(root, { attributeFilter: ['data-theme'] });
paint();
$('lamp').addEventListener('click', () => {
  root.classList.add('dim');
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  if (!still) $('lamp').animate([{ transform: 'none' }, { transform: 'translateY(16px)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-out' });
  setTimeout(() => root.classList.remove('dim'), 450);
});

/* ---------- Phone menu ---------- */
const menu = on => {
  $('nav').classList.toggle('open', on);
  $('menu').setAttribute('aria-expanded', on);
  $('menu').textContent = on ? 'Close' : 'Menu';
};
$('menu').addEventListener('click', () => menu(!$('nav').classList.contains('open')));

/* ---------- Name: a paper plane flies by and drops the letters ---------- */
const FLIGHT_MS = 3400;
const title = document.querySelector('h1'), full = title.textContent;
const lean = [-3, 2, -1, 3, -2, 2, -3, 1, -1, 0, 3, -2, 2, -2, 3], lift = [0, .03, -.02, .02, 0, -.03, .02, -.01, .02, 0, 0, .03, -.02, .02, -.01];
title.innerHTML = ['back', 'front'].map(layer => `<span class="${layer}" aria-hidden="true">${[...full].map((c, i) =>
  c === ' ' ? '<i class="gap"></i>' : `<i class="${i > full.indexOf(' ') ? 'last' : ''}" style="rotate:${lean[i]}deg;translate:0 ${lift[i]}em">${c}</i>`).join('')}</span>`).join('');
const [under, over] = title.children, trail = $('trail'), plane = $('plane');
const each = (i, frames, options) => { for (const l of [under, over]) l.children[i].animate(frames, options); };
let route = 0, flown = still, run = 0;
const plot = () => {
  const w = title.offsetWidth, h = title.offsetHeight, wide = innerWidth > 760, u = h / 60;
  if (!w) return;
  /* in from the left, a wavy pass over the name, a loop, then it parks by the note */
  const end = wide ? [w + 158, h * .02 - 4] : [w * .8, h + 25], lx = wide ? w + 46 : w * .93;
  const d = `M${-90 * u} ${h * 1.5}C${-30 * u} ${h * .9} ${-20 * u} ${-4 * u} ${w * .1} ${-8 * u}S${w * .3} ${12 * u} ${w * .42} ${2 * u}S${w * .62} ${-22 * u} ${w * .74} ${-8 * u}S${lx - 26 * u} ${14 * u} ${lx} ${4 * u}` +
    (wide ? `C${lx + 34 * u} ${-8 * u} ${lx + 22 * u} ${-34 * u} ${lx} ${-28 * u}S${lx + 10 * u} ${20 * u} ${end[0]} ${end[1]}` : `C${lx + 26 * u} ${h * .3} ${lx + 10 * u} ${h + 30} ${end[0]} ${end[1]}`);
  trail.setAttribute('d', d); $('reveal').setAttribute('d', d);
  route = trail.getTotalLength(); $('reveal').style.strokeDasharray = route;
  if (flown) steer(1);
};
const steer = t => {
  const p = trail.getPointAtLength(route * t), q = trail.getPointAtLength(Math.max(0, route * t - 2));
  let a = Math.atan2(p.y - q.y, p.x - q.x) * 180 / Math.PI;
  const back = Math.abs(a) > 90, size = Math.max(.6, Math.min(1.1, title.offsetHeight / 70));
  $('reveal').style.strokeDashoffset = route * (1 - t);
  plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a}) scale(${size} ${back ? -size : size})`);
  return p;
};
const fly = () => {
  flown = true;
  if (still) return;
  const mine = ++run;
  title.classList.add('wait');
  document.fonts.load('40px Bowlby').then(() => {
    plot();
    const drops = [...over.children].map(l => l.offsetLeft + l.offsetWidth / 2), done = new Set(), from = performance.now();
    const land = (i, y) => {
      done.add(i);
      for (const l of [under, over]) l.children[i].style.opacity = 1;
      each(i, [{ transform: `translateY(${y - title.offsetHeight / 2}px) rotate(${i % 2 ? 50 : -50}deg) scale(.4)`, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(5px) scale(1.12,.86)', offset: .55 }, { transform: 'translateY(-7px) scale(.96,1.05)', offset: .75 }, { transform: 'none' }], { duration: 620 });
    };
    const tick = now => {
      if (mine !== run) return;
      const t = Math.min(1, (now - from) / FLIGHT_MS), e = t < .8 ? t * 1.06 : 1 - (1 - .848) * ((1 - t) / .2) ** 1.4;
      const p = steer(e);
      drops.forEach((x, i) => { if (!done.has(i) && (p.x > x || t > .82)) land(i, p.y); });
      if (t < 1) requestAnimationFrame(tick);
      else { title.classList.remove('wait'); for (const l of [...under.children, ...over.children]) l.style.opacity = ''; }
    };
    requestAnimationFrame(tick);
  });
};
new ResizeObserver(() => plot()).observe(title);
document.fonts.ready.then(plot);
/* tap the name on the home page to fly again; tap the note to hop through the syllables */
$('name').addEventListener('click', e => { if (document.body.classList.contains('home')) { e.preventDefault(); fly(); } });
$('say').addEventListener('click', () => [[0, 1, 2], [3, 4], [5, 6], [7, 8]].forEach((part, n) => part.forEach(i =>
  each(i, [{ transform: 'none' }, { transform: 'translateY(-.28em) scale(1.12)' }, { transform: 'translateY(.05em) scale(1.04,.94)' }, { transform: 'none' }], { duration: 420, delay: n * 380, easing: 'ease-out' }))));

/* ---------- Sections: each has its own link, such as #videos ---------- */
const sections = [...document.querySelectorAll('main > section')];
const show = () => {
  hover = false;
  const open = sections.find(s => '#' + s.id === location.hash);
  sections.forEach(s => s.classList.toggle('open', s === open));
  document.body.className = open ? 'page' : 'home';
  $('stage').hidden = !!open;
  $('stage').style.display = open ? 'none' : '';
  $('hi').style.display = open ? 'none' : '';
  menu(false);
  if (!open && !flown) fly();
  document.querySelectorAll('nav a').forEach(a => {
    if (open && a.hash === '#' + open.id) { a.setAttribute('aria-current', 'page'); a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 40; }
    else a.removeAttribute('aria-current');
  });
  scrollTo({ top: 0, behavior: 'instant' });
};
addEventListener('hashchange', show);
show();

/* ---------- Videos: add a new one by copying a line ---------- */
const videos = [
  { name: 'Scroll-stopper reels', type: 'Brand', text: 'Funny, relatable reels, like this one for Tyk Tyk, a restaurant in Pune.', note: '420K+ organic views', link: 'https://www.instagram.com/reel/DWxvuR_NPLw/', image: 'images/v1.jpg', label: '420K+ views' },
  { name: 'Devcon 8 with Mantle', type: 'Events', text: 'Mantle’s look back at its week in Mumbai, with me on the ground.', note: '12K+ views on Mantle’s page', link: 'https://x.com/Mantle_Official/status/2120874878370980342', image: 'images/v8.jpg', label: 'Devcon diary' },
  { name: 'Would you date someone with zero savings?', type: 'Interviews', text: 'A street interview for Mochatrade at India Blockchain Week 2026.', note: 'Mochatrade', link: 'https://x.com/dibNotanu/status/2120916089089798606', image: 'images/v6.jpg', label: 'Zero savings?' },
  { name: 'On the mic at Devcon 8', type: 'Interviews', text: 'Quick conversations with people on the event floor, for Mantle.', note: 'Mantle', link: 'https://x.com/dibNotanu/status/2127072692369342912', image: 'images/v9.jpg', label: 'Tell me...' },
  { name: 'Two weeks of Mantle, in one video', type: 'Explainers', text: 'Mantle’s ecosystem news, turned from a long post into a short film.', note: 'Mantle', link: 'https://x.com/dibNotanu/status/2130275149006180818', image: 'images/v12.jpg', label: 'Two weeks?!' },
  { name: 'CodeXero', type: 'Web3', text: 'One prompt, one browser, one working app. A bounty-winning video.', note: '10K+ views', link: 'https://x.com/dibNotanu/status/2072351487276261479', image: 'images/v3.jpg', label: 'Bounty winner' },
  { name: 'SilverTimes', type: 'Web3', text: 'Bollywood’s love of silver, used to introduce a silver-backed token.', note: '7K+ views', link: 'https://x.com/dibNotanu/status/2043006106793054638', image: 'images/v4.jpg', label: 'Winner, again' },
  { name: 'PL Genesis hackathon', type: 'Events', text: 'A promo for the hackathon’s tracks and $155K+ prize pool.', note: '7K+ views', link: 'https://x.com/dibNotanu/status/2038292030103887982', image: 'images/laptop.jpg', label: 'Build all night' },
  { name: 'Hyphen Skincare', type: 'Brand', text: 'A fit check with a glowing guest star: the Hyphen Ice Dunk Mask.', note: 'Brand collaboration', link: 'https://www.instagram.com/reel/DX1Z3WVp3cX/', image: 'images/v2.jpg', label: 'Glow, not gloss' },
  { name: 'ETHMumbai', type: 'Events', text: 'On-ground coverage cut into a fast recap.', note: 'Event recap', link: 'https://x.com/dibNotanu/status/2032848790064083291', image: 'images/stage.jpg', label: 'Hey, Mumbai!' },
  { name: 'India Blockchain Week promo', type: 'Events', text: 'A to-camera invite to India Blockchain Week 2026.', note: 'Event promo', link: 'https://x.com/dibNotanu/status/2076264037307035914', image: 'images/v10.jpg', label: 'See you there' },
  { name: 'The company behind Nvidia’s memory', type: 'Explainers', text: 'Who SK Hynix is and why it matters, explained for Mochatrade.', note: 'Mochatrade', link: 'https://x.com/dibNotanu/status/2077425458573128175', image: 'images/v11.jpg', label: 'Wait, I get it' },
  { name: 'Why Meta’s story moved its price', type: 'Explainers', text: 'Markets price stories, not only companies. Made for Mochatrade.', note: 'Mochatrade', link: 'https://x.com/dibNotanu/status/2079601387462340657', image: 'images/v7.jpg', label: 'In plain English' },
  { name: 'BLOK Capital', type: 'Web3', text: 'The launch video for BLOK Capital’s first thread contest.', note: 'Contest launch', link: 'https://x.com/dibNotanu/status/2056048381034971525', image: 'images/v5.jpg', label: 'The BLOK cut' }
];
const types = ['All', 'Brand', 'Interviews', 'Events', 'Explainers', 'Web3'];
const draw = type => {
  $('fil').innerHTML = types.map(t => `<button data-t="${t}" aria-pressed="${t === type}">${t}</button>`).join('');
  $('vids').innerHTML = videos.filter(v => type === 'All' || v.type === type).map(v => `
    <a class="vid" href="${v.link}">
      <div class="cov"><img src="${v.image}" alt="">${v.label ? `<span>${v.label}</span>` : ''}</div>
      <div><h3>${v.name}</h3><p>${v.text}</p><p class="hand">${v.note}</p></div>
    </a>`).join('');
};
draw('All');
$('fil').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) { draw(b.dataset.t); $('fil').querySelector('[aria-pressed=true]').focus(); }
});

/* ---------- Contact: tabs tear off the poster, and the email is copied ---------- */
$('tabs').addEventListener('click', e => {
  const tab = e.target.closest('a');
  if (!tab) return;
  if (!still) { tab.classList.add('torn'); setTimeout(() => tab.classList.remove('torn'), 1100); }
  if (tab.protocol === 'mailto:') navigator.clipboard?.writeText(tab.pathname).then(() => { $('copied').textContent = `Copied! ${tab.pathname}`; }, () => {});
});

/* ---------- Interview film strip ---------- */
const slide = d => {
  const reel = $('reel'), base = reel.firstElementChild.offsetLeft + 16;
  const starts = [...reel.querySelectorAll('figure')].map(f => f.offsetLeft - base), x = reel.scrollLeft;
  const to = d > 0 ? starts.find(s => s > x + 6) : starts.findLast(s => s < x - 6);
  reel.scrollTo({ left: to ?? (d > 0 ? reel.scrollWidth : 0), behavior: still ? 'instant' : 'smooth' });
};
$('prev').addEventListener('click', () => slide(-1));
$('next').addEventListener('click', () => slide(1));

/* ---------- Journey: photos you can drag ---------- */
let top = 1;
document.querySelectorAll('.pol').forEach(p => {
  let x = 0, y = 0, from = null;
  p.addEventListener('pointerdown', e => { from = [e.clientX - x, e.clientY - y]; p.setPointerCapture(e.pointerId); p.style.zIndex = ++top; });
  p.addEventListener('pointermove', e => { if (from) { x = e.clientX - from[0]; y = e.clientY - from[1]; p.style.translate = `${x}px ${y}px`; } });
  for (const n of ['pointerup', 'pointercancel']) p.addEventListener(n, () => { from = null; });
});

/* ---------- Journey: the route, and a small traveller that follows the scroll ---------- */
const road = $('road'), walker = $('walker'), [r0, r1] = road.querySelectorAll('path');
let len = 0, marks = [], done = 0;
const walk = () => {
  if (!len) return;
  const box = road.getBoundingClientRect(), y = innerHeight * .55 - box.top;
  /* find how far along the route we are for this scroll height */
  let i = marks.findIndex(m => m[1] > y);
  const goal = still ? 1 : i < 0 ? 1 : i / marks.length;
  done += (goal - done) * (still ? 1 : .12);
  const p = r0.getPointAtLength(done * len);
  r1.style.strokeDashoffset = len * (1 - done);
  walker.style.transform = `translate(${p.x - walker.offsetWidth / 2}px,${p.y - walker.offsetHeight * .8}px) rotate(${Math.sin(done * 60) * 6}deg)`;
  if (Math.abs(goal - done) > .0005 && $('journey').classList.contains('open')) requestAnimationFrame(walk);
};
const chart = () => {
  if (!road.clientWidth) return;
  const phone = road.clientWidth < 700, w = road.clientWidth, pts = [];
  road.querySelectorAll('.stop').forEach((s, i) => {
    const t = s.querySelector('.ticket'), left = i % 2 === 0;
    pts.push([phone ? (left ? w * .93 : w * .07) : t.offsetLeft + s.offsetLeft + (left ? t.offsetWidth + 14 : -14), s.offsetTop + t.offsetTop - (t.offsetParent === s ? 0 : s.offsetTop) + t.offsetHeight / 2]);
  });
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], m = (b[1] - a[1]) * .55; d += `C${a[0]} ${a[1] + m} ${b[0]} ${b[1] - m} ${b}`; }
  r0.setAttribute('d', d); r1.setAttribute('d', d);
  len = r0.getTotalLength(); r1.style.strokeDasharray = len;
  marks = Array.from({ length: 200 }, (_, i) => { const p = r0.getPointAtLength(i / 199 * len); return [p.x, p.y]; });
  walk();
};
new ResizeObserver(chart).observe(road);
let queued = false;
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; walk(); }); } }, { passive: true });
const arrive = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .3 });
document.querySelectorAll('.stop').forEach(s => arrive.observe(s));

/* ---------- My people: a pile of photos to throw around ---------- */
const people = [
  { file: 'p01', alt: 'Selfie with two friends, one in a Tangem cap and one making a peace sign' },
  { file: 'p02', alt: 'Two people with thumbs up in front of a green screen' },
  { file: 'p03', alt: 'Group selfie of four in an event hall' },
  { file: 'p04', alt: 'Selfie with two friends in Tangem T-shirts' },
  { file: 'p05', alt: 'Big group selfie with the Tangem crew' },
  { file: 'p06', alt: 'Three friends at a venue, one in a Mantle hoodie' },
  { file: 'p07', alt: 'Laughing selfie with a friend in a Vitalik T-shirt' },
  { file: 'p08', alt: 'Selfie with two friends in blue Mumbai jerseys' },
  { file: 'p09', alt: 'Selfie with two friends at ETHMumbai' },
  { file: 'p10', alt: 'Two people at India Blockchain Week' },
  { file: 'p11', alt: 'Selfie with a friend among palm trees' },
  { file: 'p12', alt: 'Selfie with a friend outdoors', tall: true },
  { file: 'p13', alt: 'Smiling selfie with two friends at Devcon' }
];
const crowd = $('crowd'), big = $('big');
crowd.innerHTML = people.map((p, i) => `<button class="snap" data-i="${i}" aria-label="Open photo: ${p.alt}"><img src="images/${p.file}.jpg" alt="" draggable="false"></button>`).join('');
const snaps = [...crowd.children];
/* the first photo gets the big spot on opening; the order changes on shuffle */
let order = people.map((_, i) => i), spread = false;
const lay = () => {
  const w = crowd.clientWidth;
  if (!w) return;
  const cols = w > 560 ? 4 : 3, cell = w / cols, row = cell * .92, spots = [];
  const taken = new Set();
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) taken.add(x + ',' + y);
  spots.push([cell, row, cell * 1.86]);
  for (let y = 0; spots.length < people.length; y++) for (let x = 0; x < cols && spots.length < people.length; x++)
    if (!taken.has(x + ',' + y)) spots.push([(x + .5) * cell, (y + .5) * row, cell * .97]);

  /* centre a last row that isn't full */
  const lastY = spots[spots.length - 1][1], tail = spots.filter((s, i) => i && s[1] === lastY);
  if (tail.length < cols && lastY > row * 2) tail.forEach((s, i) => { s[0] = w / 2 + (i - (tail.length - 1) / 2) * cell; });
  const rows = Math.max(...spots.map(s => s[1])) + row / 2;
  crowd.style.height = rows + 30 + 'px';
  order.forEach((id, k) => {
    const el = snaps[id], [cx, cy, size] = spots[k], tall = people[id].tall;
    const wide = tall ? size * .72 : size, high = (tall ? wide * 1.06 : wide * .72) + 24;
    el.style.width = wide + 'px'; el.style.height = high + 'px';
    const r = (id * 37 % 13 - 6) * (k ? 1 : .4);
    el.pos = spread ? [cx - wide / 2, cy - high / 2 + 10, r] : [w / 2 - wide / 2, rows / 2 - high / 2, r * 2];
    put(el);
  });
};
const put = el => { el.style.transform = `translate(${el.pos[0]}px,${el.pos[1]}px) rotate(${el.pos[2]}deg)`; };
new ResizeObserver(lay).observe(crowd);
const fan = () => { spread = true; snaps.forEach((s, i) => { s.style.transitionDelay = i * 45 + 'ms'; }); lay(); setTimeout(() => snaps.forEach(s => { s.style.transitionDelay = ''; }), 1400); };
const seen = new IntersectionObserver(e => { if (e[0].isIntersecting && !spread) setTimeout(fan, 350); }, { threshold: .15 });
seen.observe(crowd);
$('shuffle').addEventListener('click', () => {
  spread = false; lay();
  for (let i = order.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [order[i], order[k]] = [order[k], order[i]]; }
  setTimeout(fan, still ? 0 : 750);
});
snaps.forEach(el => {
  let from = null, moved = false;
  el.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY, ...el.pos]; moved = false; el.setPointerCapture(e.pointerId); el.style.zIndex = ++top; });
  el.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.hypot(dx, dy) > 6) { moved = true; el.classList.add('held'); }
    if (moved) { el.pos = [from[2] + dx, from[3] + dy, from[4]]; put(el); }
  });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { from = null; el.classList.remove('held'); });
  el.addEventListener('click', () => {
    if (moved) { moved = false; return; }
    const p = people[el.dataset.i], img = big.querySelector('img');
    img.src = `images/${p.file}.jpg`; img.alt = p.alt; big.showModal();
  });
});
big.addEventListener('click', e => { if (e.target !== big.querySelector('img')) big.close(); });
}
