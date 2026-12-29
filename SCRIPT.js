const btn = document.getElementById('action-btn');
const music = document.getElementById('bg-music');
const photoStage = document.getElementById('photo-stage');
const endControls = document.getElementById('end-controls');
const replayBtn = document.getElementById('replay-btn');
const waitBanner = document.getElementById('wait-banner');
const lightbox = document.getElementById('photo-lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxClose = document.getElementById('lightbox-close');
const interactionHint = document.getElementById('interaction-hint');
const blastFlash = document.getElementById('blast-flash');
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');

const PHOTO_COUNT = 70; // Keep the HAPPY BIRTHDAY KHYATI tile formation on the original 70-photo set.
const EXPLOSION_PHOTO_COUNT = 100; // Final chaotic photo wall: 100 unique images.

let step = 0;
let balloonInterval = null;
let extraAnimInterval = null;
let confettiAnimId = null;
let photoPhysicsId = null;
let launchTimeout = null;
let scatterTimeout = null;
let waitTimerInterval = null;

let balloonTimeouts = [];
let confettiParticles = [];
let photoBodies = [];
const preloadedImages = [];

let lastFrameTime = 0;
let topZ = 100;

// Preload & GPU-Decode all 70 photos in the background for zero-lag playback
function preloadAllPhotos() {
  for (let i = 1; i <= PHOTO_COUNT; i++) {
    const img = new Image();
    img.src = `photos/p${i}.jpg`;
    img.decoding = 'async';
    if (img.decode) {
      img.decode().catch(() => {});
    }
    preloadedImages.push(img);
  }
}
preloadAllPhotos();

// High-DPI Crisp Canvas
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Main Progressive Button Sequence
btn.addEventListener('click', () => {
  step++;

  if (step === 1) {
    document.body.classList.add('lights-on');
    btn.innerHTML = 'music? <span class="button-spark" aria-hidden="true">♫</span>';
    interactionHint.textContent = 'let the birthday soundtrack begin';
  } 
  else if (step === 2) {
    music.play().catch(() => {
      console.log('Add music.mp3 in the root folder for audio.');
    });
    btn.innerHTML = 'balloons? <span class="button-spark" aria-hidden="true">✧</span>';
    interactionHint.textContent = 'a little colour is on its way';
  } 
  else if (step === 3) {
    startBalloons();
    btn.innerHTML = 'some more magic? <span class="button-spark" aria-hidden="true">✦</span>';
    interactionHint.textContent = 'one more touch of sparkle';
  } 
  else if (step === 4) {
    startExtraAnimations();
    btn.innerHTML = 'start celebration <span class="button-spark" aria-hidden="true">♥</span>';
    interactionHint.textContent = 'this one is all for you, Khyati';
  } 
  else if (step === 5) {
    btn.classList.add('hidden');
    interactionHint.classList.add('hidden');
    document.getElementById('intro-copy').classList.add('hidden');
    triggerPartyPopper();
    launchTimeout = setTimeout(() => {
      launchPhotoPhysics();
    }, 450);
  }
});

// Multi-Color Balloons
function startBalloons() {
  const colors = [
    'radial-gradient(circle at 30% 30%, #fbcfe8, #ec4899)',
    'radial-gradient(circle at 30% 30%, #fef08a, #eab308)',
    'radial-gradient(circle at 30% 30%, #e9d5ff, #a855f7)',
    'radial-gradient(circle at 30% 30%, #bae6fd, #0284c7)',
    'radial-gradient(circle at 30% 30%, #a7f3d0, #10b981)',
    'radial-gradient(circle at 30% 30%, #fed7aa, #f97316)',
    'radial-gradient(circle at 30% 30%, #fda4af, #e11d48)'
  ];

  function spawnBalloon() {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    balloon.style.left = Math.random() * 94 + 'vw';
    balloon.style.background = colors[Math.floor(Math.random() * colors.length)];
    const duration = 7 + Math.random() * 3.5;
    const scale = 0.8 + Math.random() * 0.45;
    balloon.style.animationDuration = duration + 's';
    balloon.style.setProperty('--balloon-scale', scale);
    document.body.appendChild(balloon);
    setTimeout(() => balloon.remove(), duration * 1000 + 300);
  }

  for (let i = 0; i < 10; i++) {
    balloonTimeouts.push(setTimeout(spawnBalloon, i * 240));
  }
  balloonInterval = setInterval(spawnBalloon, 950);
}

// Sparkles & Pulse Rings
function startExtraAnimations() {
  const colors = ['#ffffff', '#38bdf8', '#f472b6', '#fde047', '#c084fc', '#6ee7b7'];

  function createSparkle() {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle-particle';
    const size = 4 + Math.random() * 6;
    const color = colors[Math.floor(Math.random() * colors.length)];
    sparkle.style.width = size + 'px';
    sparkle.style.height = size + 'px';
    sparkle.style.background = color;
    sparkle.style.boxShadow = `0 0 10px ${color}`;
    sparkle.style.left = Math.random() * 100 + 'vw';
    sparkle.style.top = Math.random() * 100 + 'vh';
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 3200);
  }

  function createRing() {
    const ring = document.createElement('div');
    ring.className = 'pulse-ring';
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 3600);
  }

  createRing();
  for (let i = 0; i < 24; i++) createSparkle();

  extraAnimInterval = setInterval(() => {
    createRing();
    for (let i = 0; i < 6; i++) createSparkle();
  }, 1900);
}
// Lag-Free Cinematic Party Popper Blast
function triggerPartyPopper() {
  blastFlash.classList.remove('active');
  void blastFlash.offsetWidth;
  blastFlash.classList.add('active');

  const colors = ['#ffffff', '#38bdf8', '#f472b6', '#fde047', '#a855f7', '#34d399', '#fb923c'];

  if (confettiAnimId !== null) {
    cancelAnimationFrame(confettiAnimId);
    confettiAnimId = null;
  }

  confettiParticles = [];
  const width = window.innerWidth;
  const height = window.innerHeight;

  for (let i = 0; i < 140; i++) {
    let x, y, vx, vy;

    if (i < 48) {
      x = 0;
      y = height * 0.85;
      vx = 6 + Math.random() * 13;
      vy = -(10 + Math.random() * 13);
    } else if (i < 96) {
      x = width;
      y = height * 0.85;
      vx = -(6 + Math.random() * 13);
      vy = -(10 + Math.random() * 13);
    } else {
      x = width / 2;
      y = height * 0.16;
      vx = (Math.random() - 0.5) * 18;
      vy = Math.random() * 9 + 2;
    }

    confettiParticles.push({
      x,
      y,
      vx,
      vy,
      size: 6 + Math.random() * 7,
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 11,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 0.26 + Math.random() * 0.1,
      drag: 0.986
    });
  }

  let prevTime = 0;

  function animateConfetti(time) {
    const dt = prevTime ? Math.min((time - prevTime) / 16.67, 2) : 1;
    prevTime = time;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let active = 0;

    for (let i = 0; i < confettiParticles.length; i++) {
      const p = confettiParticles[i];
      p.vx *= Math.pow(p.drag, dt);
      p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;

      if (p.y < window.innerHeight + 30) {
        active++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
    }

    if (active > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confettiAnimId = null;
    }
  }

  confettiAnimId = requestAnimationFrame(animateConfetti);
}

// Complete 4x5 Pixel Font Maps (Every stroke included — 'R' is 100% sharp!)
const LETTER_MAPS = {
  H: [
    '1001',
    '1001',
    '1111',
    '1001',
    '1001'
  ],
  A: [
    '0110',
    '1001',
    '1111',
    '1001',
    '1001'
  ],
  P: [
    '1110',
    '1001',
    '1110',
    '1000',
    '1000'
  ],
  Y: [
    '1001',
    '1001',
    '0110',
    '0110',
    '0110'
  ],
  B: [
    '1110',
    '1001',
    '1110',
    '1001',
    '1110'
  ],
  I: [
    '1111',
    '0110',
    '0110',
    '0110',
    '1111'
  ],
  R: [
    '1110',
    '1001',
    '1110',
    '1010',
    '1001'
  ],
  T: [
    '1111',
    '0110',
    '0110',
    '0110',
    '0110'
  ],
  D: [
    '1110',
    '1001',
    '1001',
    '1001',
    '1110'
  ],
  K: [
    '1001',
    '1010',
    '1100',
    '1010',
    '1001'
  ]
};

// True Edge-to-Edge Full-Screen Layout Filling Every Letter Stroke Completely
function buildFullScreenBannerLayout() {
  const words = ['HAPPY', 'BIRTHDAY', 'KHYATI'];
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isMobile = width < 650;

  const topMargin = isMobile ? 88 : 108;
  const bottomMargin = isMobile ? 64 : 74;
  const usableWidth = width * 0.97;
  const usableHeight = height - topMargin - bottomMargin;

  // Widest line is BIRTHDAY: 8 chars * 4 cols + 7 gaps * 0.85 cols = 37.95 grid cols
  const maxCols = 8 * 4 + 7 * 0.85;
  // 3 lines * 5 rows + 2 gaps * 1.1 rows = 17.2 grid rows
  const totalRows = 3 * 5 + 2 * 1.1;

  // Maximize tile size to fill the screen completely
  const cellStep = Math.min(usableWidth / maxCols, usableHeight / totalRows);
  const photoSize = Math.max(16, Math.floor(cellStep * 0.96));

  const targets = [];
  const totalBlockHeight = totalRows * cellStep;
  const startYBase = topMargin + (usableHeight - totalBlockHeight) / 2;

  words.forEach((word, wordIdx) => {
    const letterGap = word === 'BIRTHDAY' ? 0.85 : 1.65;
    const wordCols = word.length * 4 + (word.length - 1) * letterGap;
    const wordWidth = wordCols * cellStep;
    const startX = (width - wordWidth) / 2;
    const startY = startYBase + wordIdx * (5 + 1.1) * cellStep;

    for (let c = 0; c < word.length; c++) {
      const grid = LETTER_MAPS[word[c]];
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 4; col++) {
          if (grid[r][col] === '1') {
            targets.push({
              x: startX + (c * (4 + letterGap) + col) * cellStep + cellStep / 2,
              y: startY + r * cellStep + cellStep / 2
            });
          }
        }
      }
    }
  });

  return { points: targets, photoSize };
}
// Lag-Free 60fps Photo Physics Engine (Cycles p1..p70 cleanly with zero broken icons)
function launchPhotoPhysics() {
  photoStage.innerHTML = '';

  const { points, photoSize } = buildFullScreenBannerLayout();
  const total = points.length; // 198 complete stroke tiles across HAPPY BIRTHDAY KHYATI
  const isMobile = window.innerWidth < 650;

  const floorY = Math.max(0, window.innerHeight - photoSize - 10);
  const originX = window.innerWidth / 2 - photoSize / 2;
  const originY = isMobile ? 75 : 105;

  photoBodies = [];

  points.forEach((target, index) => {
    const card = document.createElement('div');
    card.className = 'falling-photo';
    card.style.width = photoSize + 'px';
    card.style.height = photoSize + 'px';

    const photoNum = (index % PHOTO_COUNT) + 1;
    const img = document.createElement('img');
    img.src = `photos/p${photoNum}.jpg`;
    img.alt = '';
    img.draggable = false;

    // Smart fallback: tries .jpg -> .jpeg -> .png -> p1..p25.jpg so NO broken icons ever appear
    let tryStage = 0;
    img.onerror = () => {
      tryStage++;
      if (tryStage === 1) {
        img.src = `photos/p${photoNum}.jpeg`;
      } else if (tryStage === 2) {
        img.src = `photos/p${photoNum}.png`;
      } else if (tryStage === 3) {
        img.src = `photos/p${(photoNum % 25) + 1}.jpg`;
      } else {
        img.style.display = 'none';
        card.style.background = 'linear-gradient(135deg, #38bdf8, #0284c7)';
      }
    };

    card.appendChild(img);

    const bringToFront = () => {
      topZ++;
      card.style.zIndex = topZ;
    };
    card.addEventListener('mouseenter', bringToFront);
    card.addEventListener('touchstart', bringToFront, { passive: true });

    photoStage.appendChild(card);

    // Big Polaroid size for final full-screen blast
    const bigSize = isMobile
      ? Math.floor(78 + Math.random() * 28)
      : Math.floor(125 + Math.random() * 45);

    const halfGrow = (bigSize - photoSize) / 2;
    const spreadX = halfGrow + Math.random() * Math.max(0, window.innerWidth - bigSize);
    const spreadY = halfGrow + Math.random() * Math.max(0, window.innerHeight - bigSize);

    photoBodies.push({
      el: card,
      photoNum,
      x: originX,
      y: originY,
      vx: (Math.random() - 0.5) * 12,
      vy: 0.8 + Math.random() * 2.2,
      angle: (Math.random() - 0.5) * 35,
      vAngle: (Math.random() - 0.5) * 6,
      targetX: target.x - photoSize / 2,
      targetY: target.y - photoSize / 2,
      spreadX,
      spreadY,
      bigSize,
      scale: 1,
      delay: index * 14,
      released: false,
      phase: 'falling',
      bounces: 0,
      bounceTimer: 0
    });
  });

  let startTime = null;
  let scatterStarted = false;
  lastFrameTime = 0;

  function animatePhotos(time) {
    if (startTime === null) startTime = time;
    const dt = lastFrameTime ? Math.min((time - lastFrameTime) / 16.67, 2) : 1;
    lastFrameTime = time;

    const elapsed = time - startTime;
    let settledCount = 0;
    let doneCount = 0;

    for (let i = 0; i < photoBodies.length; i++) {
      const b = photoBodies[i];

      if (elapsed < b.delay) {
        b.el.style.opacity = '0';
        continue;
      }

      if (!b.released) {
        b.released = true;
        b.el.style.opacity = '1';
      }

      if (b.phase === 'falling' || b.phase === 'bouncing') {
        b.vy += 0.32 * dt;
        b.vx *= Math.pow(0.99, dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.vAngle * dt;

        const maxX = window.innerWidth - photoSize;
        if (b.x < 4) { b.x = 4; b.vx *= -0.55; }
        if (b.x > maxX - 4) { b.x = maxX - 4; b.vx *= -0.55; }

        if (b.y >= floorY) {
          b.y = floorY;
          b.vy = -Math.abs(b.vy) * 0.44;
          b.vx *= 0.8;
          b.vAngle *= 0.6;
          b.bounces++;
          b.phase = 'bouncing';
        }

        if (b.phase === 'bouncing') {
          b.bounceTimer += dt * 16.67;
          if (b.bounces >= 2 || b.bounceTimer > 380) {
            b.phase = 'homing';
          }
        }
      } 
      else if (b.phase === 'homing') {
        const dx = b.targetX - b.x;
        const dy = b.targetY - b.y;
        b.vx = (b.vx + dx * 0.056 * dt) * Math.pow(0.8, dt);
        b.vy = (b.vy + dy * 0.056 * dt) * Math.pow(0.8, dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle *= Math.pow(0.82, dt);

        if (Math.abs(dx) < 0.7 && Math.abs(dy) < 0.7 && Math.abs(b.vx) < 0.2 && Math.abs(b.vy) < 0.2) {
          b.x = b.targetX;
          b.y = b.targetY;
          b.angle = 0;
          b.phase = 'settled';
        }
      } 
      else if (b.phase === 'settled') {
        settledCount++;
      } 
      else if (b.phase === 'scattering') {
        const dx = b.spreadX - b.x;
        const dy = b.spreadY - b.y;
        b.vx = (b.vx + dx * 0.04 * dt) * Math.pow(0.82, dt);
        b.vy = (b.vy + dy * 0.04 * dt) * Math.pow(0.82, dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += (b.spreadAngle - b.angle) * 0.08 * dt;

        if (Math.abs(dx) < 0.9 && Math.abs(dy) < 0.9 && Math.abs(b.vx) < 0.2 && Math.abs(b.vy) < 0.2) {
          b.x = b.spreadX;
          b.y = b.spreadY;
          b.angle = b.spreadAngle;
          b.phase = 'done';
        }
      } 
      else if (b.phase === 'done') {
        doneCount++;
      }

      b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.angle}deg) scale(${b.scale})`;
    }

    if (settledCount === total && !scatterStarted) {
      scatterStarted = true;
      triggerPartyPopper();

      let secondsLeft = 4;
      waitBanner.textContent = `abhi rukk,, back mtt kariye (${secondsLeft}s)`;
      waitBanner.classList.add('visible');

      waitTimerInterval = setInterval(() => {
        secondsLeft--;
        if (secondsLeft > 0) {
          waitBanner.textContent = `abhi rukk,, back mtt kariye (${secondsLeft}s)`;
        } else {
          clearInterval(waitTimerInterval);
          waitTimerInterval = null;
          waitBanner.classList.remove('visible');
        }
      }, 1000);

      scatterTimeout = setTimeout(() => {
        clearInterval(waitTimerInterval);
        waitTimerInterval = null;
        waitBanner.classList.remove('visible');
        triggerPartyPopper();
        explodeIntoPhotoWall();
        scatterTimeout = null;
      }, 4000);
    }

    if (scatterStarted) {
      photoPhysicsId = null;
      return;
    }

    if (doneCount < total) {
      photoPhysicsId = requestAnimationFrame(animatePhotos);
    } else {
      photoPhysicsId = null;
      endControls.classList.add('visible');
    }
  }

  photoPhysicsId = requestAnimationFrame(animatePhotos);
}

// Turn the completed 70-photo lettering into a deliberately chaotic 100-photo explosion.
// Keep one visible tile for each of the original 70 images, discard repeated tile copies,
// then introduce photos 71-100 from the same burst origin. The final wall is scrollable.
function explodeIntoPhotoWall() {
  clearInterval(balloonInterval);
  clearInterval(extraAnimInterval);
  balloonInterval = null;
  extraAnimInterval = null;
  balloonTimeouts.forEach(clearTimeout);
  balloonTimeouts = [];
  document.querySelectorAll('.balloon, .sparkle-particle, .pulse-ring').forEach(el => el.remove());

  if (photoPhysicsId !== null) cancelAnimationFrame(photoPhysicsId);
  photoPhysicsId = null;
  photoStage.classList.remove('photo-stage-fade');
  photoStage.classList.add('chaos-mode');
  photoStage.scrollTop = 0;

  const isMobile = window.innerWidth < 650;
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  const wallH = Math.max(viewH * (isMobile ? 1.8 : 1.55), viewH + (isMobile ? 420 : 320));
  photoStage.style.minHeight = '';
  photoStage.style.height = '100dvh';
  photoStage.style.overflowY = 'auto';

  // Keep exactly one of the original tiles for each of the 70 source photographs.
  const keepByNumber = new Map();
  photoBodies.forEach(body => {
    if (!keepByNumber.has(body.photoNum)) keepByNumber.set(body.photoNum, body);
    else body.el.remove();
  });

  const cards = Array.from(keepByNumber.values()).map(body => ({
    el: body.el,
    photoNum: body.photoNum,
    x: body.x,
    y: body.y,
    isOriginal: true
  }));

  // Add the remaining 30 unique photos. They begin in the same letter-cloud so they
  // appear to be carried outward by the same blast rather than entering as a gallery.
  const fragment = document.createDocumentFragment();
  for (let photoNum = 71; photoNum <= EXPLOSION_PHOTO_COUNT; photoNum++) {
    const card = document.createElement('div');
    card.className = 'falling-photo chaos-photo';
    card.style.width = `${Math.max(18, Math.round(viewW * 0.035))}px`;
    card.style.height = `${Math.max(18, Math.round(viewW * 0.035))}px`;
    card.style.opacity = '0';
    card.style.transform = `translate3d(${viewW * 0.5}px, ${viewH * 0.42}px, 0) scale(.18) rotate(0deg)`;

    const img = document.createElement('img');
    img.src = `photos/p${photoNum}.jpg`;
    img.alt = `Birthday photo ${photoNum}`;
    img.loading = 'eager';
    img.decoding = 'async';
    img.draggable = false;
    img.onerror = () => {
      if (!img.dataset.fallback) {
        img.dataset.fallback = '1';
        img.src = `photos/p${photoNum}.jpeg`;
      } else if (img.dataset.fallback === '1') {
        img.dataset.fallback = '2';
        img.src = `photos/p${photoNum}.png`;
      } else {
        card.classList.add('photo-unavailable');
        img.remove();
      }
    };
    card.appendChild(img);
    fragment.appendChild(card);
    cards.push({ el: card, photoNum, x: viewW * 0.5, y: viewH * 0.42, isOriginal: false });
  }
  photoStage.appendChild(fragment);

  // Force the start state to be painted before transitioning all 100 cards outward.
  void photoStage.offsetHeight;

  const photoW = isMobile ? Math.round(Math.min(112, viewW * 0.29)) : Math.round(Math.min(188, viewW * 0.19));
  const photoH = Math.round(photoW * (isMobile ? 1.24 : 1.18));

  // Fully randomized destinations create clumps, gaps and overlaps like debris after
  // a burst. The taller-than-screen surface makes the scattered memories scrollable.
  cards.forEach((item, index) => {
    const x = -photoW * 0.12 + Math.random() * (viewW - photoW * 0.72);
    const y = 8 + Math.random() * Math.max(1, wallH - photoH * 0.72);
    const angle = (Math.random() - 0.5) * (isMobile ? 48 : 42);
    const scale = 0.88 + Math.random() * 0.28;
    const z = 10 + Math.floor(Math.random() * 180);

    item.el.classList.add('chaos-photo');
    item.el.style.zIndex = z;
    item.el.style.opacity = '1';
    item.el.style.width = `${photoW}px`;
    item.el.style.height = `${photoH}px`;
    item.el.style.setProperty('--chaos-delay', `${Math.floor(Math.random() * 460)}ms`);
    item.el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg) scale(${scale})`;
    item.el.dataset.photoNumber = item.photoNum;
    item.el.setAttribute('role', 'button');
    item.el.setAttribute('tabindex', '0');
    item.el.setAttribute('aria-label', `View birthday photo ${item.photoNum}`);
    item.el.addEventListener('click', () => {
      const image = item.el.querySelector('img');
      if (image && image.src) openPhotoLightbox(image.currentSrc || image.src, image.alt);
    });
    item.el.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        item.el.click();
      }
    });
  });

  // The blast itself gets a short second shockwave, then controls appear over the photo wall.
  document.body.classList.add('explosion-finale');
  window.setTimeout(() => endControls.classList.add('visible'), 1250);
}

function openPhotoLightbox(src, alt) {
  if (!src) return;
  lightboxImage.src = src;
  lightboxImage.alt = alt || 'Birthday memory';
  lightbox.classList.add('visible');
  lightbox.setAttribute('aria-hidden', 'false');
  lightboxClose.focus();
}

function closePhotoLightbox() {
  lightbox.classList.remove('visible');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.removeAttribute('src');
}

lightboxClose.addEventListener('click', closePhotoLightbox);
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) closePhotoLightbox();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && lightbox.classList.contains('visible')) closePhotoLightbox();
});

// Replay Everything Reset
replayBtn.addEventListener('click', () => {
  if (photoPhysicsId !== null) cancelAnimationFrame(photoPhysicsId);
  if (confettiAnimId !== null) cancelAnimationFrame(confettiAnimId);
  clearTimeout(launchTimeout);
  clearTimeout(scatterTimeout);
  clearInterval(balloonInterval);
  clearInterval(extraAnimInterval);
  clearInterval(waitTimerInterval);

  photoPhysicsId = null;
  confettiAnimId = null;
  launchTimeout = null;
  scatterTimeout = null;
  balloonInterval = null;
  extraAnimInterval = null;
  waitTimerInterval = null;

  balloonTimeouts.forEach(clearTimeout);
  balloonTimeouts = [];

  music.pause();
  music.currentTime = 0;

  document.body.classList.remove('lights-on', 'explosion-finale');
  closePhotoLightbox();
  photoStage.classList.remove('photo-stage-fade', 'chaos-mode');
  photoStage.style.minHeight = '';
  photoStage.style.height = '';
  photoStage.style.overflowY = '';
  blastFlash.classList.remove('active');
  photoStage.innerHTML = '';
  photoBodies = [];
  confettiParticles = [];

  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  document.querySelectorAll('.balloon, .sparkle-particle, .pulse-ring').forEach(el => el.remove());

  waitBanner.classList.remove('visible');
  endControls.classList.remove('visible');

  step = 0;
  topZ = 100;
  btn.innerHTML = 'lights? <span class="button-spark" aria-hidden="true">✦</span>';
  btn.classList.remove('hidden');
  interactionHint.textContent = 'tap to begin the magic';
  interactionHint.classList.remove('hidden');
  document.getElementById('intro-copy').classList.remove('hidden');
});

// The Back control opens the bridge page.
document.getElementById('back-btn').addEventListener('click', () => {
  window.location.href = 'https://mbfhemant.github.io/bdwk/links.html';
});
