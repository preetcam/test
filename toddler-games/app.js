
const voice = {
  enabled: true,
  synth: window.speechSynthesis,
  queue(text) {
    if (!this.enabled || !this.synth) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.9;
    utter.pitch = 1.1;
    utter.volume = 1;
    this.synth.cancel();
    this.synth.speak(utter);
  },
  toggle(button) {
    this.enabled = !this.enabled;
    button.setAttribute('aria-pressed', String(this.enabled));
    button.textContent = this.enabled ? '🔊 Voice: On' : '🔇 Voice: Off';
  }
};

function byId(id) { return document.getElementById(id); }

const tabs = Array.from(document.querySelectorAll('.tab'));
const panels = Array.from(document.querySelectorAll('.panel'));

tabs.forEach(tab => {
  tab.addEventListener('click', () => selectTab(tab.dataset.tab));
});

function selectTab(id) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === id));
  panels.forEach(p => p.classList.toggle('active', p.id === id));
}

document.body.addEventListener('click', (e) => {
  const jump = e.target.closest('[data-tab-jump]');
  if (jump) selectTab(jump.dataset.tabJump);
});

byId('voice-toggle').addEventListener('click', (e) => voice.toggle(e.currentTarget));

// Fullscreen
byId('fullscreen').addEventListener('click', async () => {
  const docEl = document.documentElement;
  try {
    if (!document.fullscreenElement) {
      await docEl.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {}
});

// Confetti engine (very light)
const confettiCanvas = byId('confetti');
const ctx = confettiCanvas.getContext('2d');
let confettiPieces = [];

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function spawnConfetti() {
  const colors = ['#ff8a00', '#7bda4f', '#5aa6ff', '#ff5aa6', '#ffd84d'];
  for (let i = 0; i < 80; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 100,
      r: 5 + Math.random() * 7,
      c: colors[Math.floor(Math.random() * colors.length)],
      s: 1 + Math.random() * 3,
      a: Math.random() * Math.PI * 2
    });
  }
  requestAnimationFrame(tickConfetti);
}

function tickConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces.forEach(p => {
    p.y += p.s;
    p.x += Math.sin(p.a) * 0.5;
    p.a += 0.05;
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  confettiPieces = confettiPieces.filter(p => p.y < confettiCanvas.height + 20);
  if (confettiPieces.length) requestAnimationFrame(tickConfetti);
}

function celebrate(text) {
  if (text) voice.queue(text);
  spawnConfetti();
}

// Colors & Shapes
const colorDefs = [
  { name: 'Red', css: '#ff4d4d' },
  { name: 'Orange', css: '#ff8a00' },
  { name: 'Yellow', css: '#ffd84d' },
  { name: 'Green', css: '#46cc6b' },
  { name: 'Blue', css: '#5aa6ff' },
  { name: 'Purple', css: '#a36bff' },
  { name: 'Pink', css: '#ff5aa6' },
  { name: 'Brown', css: '#a96b3f' }
];

const shapeDefs = ['circle', 'square', 'triangle'];

const colorsGrid = byId('colors-grid');
const colorsPrompt = byId('colors-prompt');
const colorsNew = byId('colors-new');
const colorsPractice = byId('colors-practice');

function makeShapeEl(shape, color) {
  const card = document.createElement('button');
  card.className = 'card';
  card.style.color = color.css;
  card.setAttribute('aria-label', `${color.name} ${shape}`);
  if (shape === 'triangle') {
    const tri = document.createElement('span');
    tri.className = 'shape triangle';
    card.appendChild(tri);
  } else {
    const div = document.createElement('span');
    div.className = `shape ${shape}`;
    div.style.background = 'currentColor';
    card.appendChild(div);
  }
  const label = document.createElement('div');
  label.textContent = `${color.name}`;
  label.style.marginTop = '8px';
  label.style.fontSize = '18px';
  card.appendChild(label);
  return card;
}

let colorsItems = [];
let colorsAnswer = null;

function buildColorsGrid() {
  colorsGrid.innerHTML = '';
  colorsItems = [];
  const choices = [];
  const total = 8;
  while (choices.length < total) {
    const color = colorDefs[Math.floor(Math.random() * colorDefs.length)];
    const shape = shapeDefs[Math.floor(Math.random() * shapeDefs.length)];
    const key = `${color.name}-${shape}`;
    if (!choices.find(c => c.key === key)) choices.push({ key, color, shape });
  }
  choices.forEach(({ color, shape }) => {
    const el = makeShapeEl(shape, color);
    el.addEventListener('click', () => {
      if (!colorsAnswer) return; // free play mode
      const correct = colorsAnswer.color.name === color.name && colorsAnswer.shape === shape;
      if (correct) {
        celebrate('Great job!');
        setTimeout(newColorsPrompt, 700);
      } else {
        voice.queue('Try again');
      }
    });
    colorsGrid.appendChild(el);
    colorsItems.push({ el, color, shape });
  });
}

function newColorsPrompt() {
  if (colorsItems.length === 0) buildColorsGrid();
  colorsAnswer = colorsItems[Math.floor(Math.random() * colorsItems.length)];
  const phrase = `Find the ${colorsAnswer.color.name} ${colorsAnswer.shape}`;
  colorsPrompt.textContent = phrase + ' 👇';
  voice.queue(phrase);
}

colorsNew.addEventListener('click', () => {
  if (colorsItems.length === 0) buildColorsGrid();
  newColorsPrompt();
});

colorsPractice.addEventListener('click', () => {
  colorsAnswer = null;
  colorsPrompt.textContent = 'Free play: tap shapes and colors!';
  voice.queue('Free play! Tap shapes and colors.');
});

buildColorsGrid();

// Animal sounds (using spoken names)
const animalsGrid = byId('animals-grid');
const animals = [
  { emoji: '🐶', name: 'Dog says woof!' },
  { emoji: '🐱', name: 'Cat says meow!' },
  { emoji: '🐮', name: 'Cow says moo!' },
  { emoji: '🐷', name: 'Pig says oink!' },
  { emoji: '🐔', name: 'Chicken says cluck!' },
  { emoji: '🐘', name: "Elephant says pawoo!" },
  { emoji: '🦁', name: 'Lion says roar!' },
  { emoji: '🐵', name: 'Monkey says oo-oo!' },
  { emoji: '🐴', name: 'Horse says neigh!' },
  { emoji: '🐻', name: 'Bear says grr!' }
];

function buildAnimals() {
  animalsGrid.innerHTML = '';
  animals.forEach(a => {
    const el = document.createElement('button');
    el.className = 'card big';
    el.textContent = a.emoji;
    el.setAttribute('aria-label', a.name);
    el.addEventListener('click', () => voice.queue(a.name));
    animalsGrid.appendChild(el);
  });
}

buildAnimals();

// ABC tracing
const abcSelect = byId('abc-letter');
const traceCanvas = byId('trace-canvas');
const traceCtx = traceCanvas.getContext('2d');
const abcClear = byId('abc-clear');

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
letters.forEach(l => {
  const opt = document.createElement('option');
  opt.value = l; opt.textContent = l;
  abcSelect.appendChild(opt);
});
abcSelect.value = 'A';

const guide = {
  letter: 'A'
};

function drawGuide() {
  traceCtx.clearRect(0,0,traceCanvas.width, traceCanvas.height);
  traceCtx.fillStyle = '#ffffff';
  traceCtx.fillRect(0,0,traceCanvas.width, traceCanvas.height);
  traceCtx.font = 'bold 280px Fredoka, sans-serif';
  traceCtx.fillStyle = '#f3f6ff';
  traceCtx.textAlign = 'center';
  traceCtx.textBaseline = 'middle';
  traceCtx.fillText(guide.letter, traceCanvas.width/2, traceCanvas.height/2);
}

drawGuide();

let drawing = false;
let lastPoint = null;

function getCanvasPos(e) {
  const rect = traceCanvas.getBoundingClientRect();
  const isTouch = e.touches && e.touches[0];
  const clientX = isTouch ? e.touches[0].clientX : e.clientX;
  const clientY = isTouch ? e.touches[0].clientY : e.clientY;
  return {
    x: ((clientX - rect.left) / rect.width) * traceCanvas.width,
    y: ((clientY - rect.top) / rect.height) * traceCanvas.height
  };
}

function startDraw(e) {
  drawing = true;
  lastPoint = getCanvasPos(e);
}
function endDraw() { drawing = false; lastPoint = null; }
function moveDraw(e) {
  if (!drawing) return;
  const p = getCanvasPos(e);
  traceCtx.strokeStyle = '#5aa6ff';
  traceCtx.lineWidth = 18;
  traceCtx.lineCap = 'round';
  traceCtx.beginPath();
  traceCtx.moveTo(lastPoint.x, lastPoint.y);
  traceCtx.lineTo(p.x, p.y);
  traceCtx.stroke();
  lastPoint = p;
}

['mousedown','touchstart'].forEach(ev=>traceCanvas.addEventListener(ev, startDraw, {passive:true}));
['mousemove','touchmove'].forEach(ev=>traceCanvas.addEventListener(ev, moveDraw, {passive:true}));
['mouseup','mouseleave','touchend','touchcancel'].forEach(ev=>traceCanvas.addEventListener(ev, endDraw));

abcSelect.addEventListener('change', () => {
  guide.letter = abcSelect.value;
  drawGuide();
  voice.queue(guide.letter);
});

abcClear.addEventListener('click', () => drawGuide());

// Counting game
const countItems = byId('count-items');
const countChoices = byId('count-choices');
const countNew = byId('count-new');

const countEmojis = ['🍎','🫐','🍌','🍇','🍓','🧁','🎈','⭐','🌼','🐠'];
let countAnswer = 0;

function newCountRound() {
  countItems.innerHTML = '';
  countChoices.innerHTML = '';
  const emoji = countEmojis[Math.floor(Math.random() * countEmojis.length)];
  const n = 2 + Math.floor(Math.random() * 9); // 2..10
  countAnswer = n;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'count-item';
    el.textContent = emoji;
    countItems.appendChild(el);
  }
  const options = new Set([n]);
  while (options.size < 4) {
    const v = 1 + Math.floor(Math.random() * 10);
    options.add(v);
  }
  [...options].sort((a,b)=>a-b).forEach(v => {
    const btn = document.createElement('button');
    btn.className = 'card';
    btn.textContent = String(v);
    btn.addEventListener('click', () => {
      if (v === countAnswer) {
        celebrate('Yes!');
        setTimeout(newCountRound, 800);
      } else {
        voice.queue('Oops, try again');
      }
    });
    countChoices.appendChild(btn);
  });
  voice.queue('How many?');
}

countNew.addEventListener('click', newCountRound);
newCountRound();

// Memory match
const memoryGrid = byId('memory-grid');
const memoryNew = byId('memory-new');

const memoryEmojis = ['🍎','🍌','🍓','🍇','🧁','🎈','⭐','🌼'];
let memoryFirst = null;
let memoryLocked = false;

function buildMemory() {
  memoryGrid.innerHTML = '';
  memoryFirst = null;
  memoryLocked = false;
  const deck = [...memoryEmojis, ...memoryEmojis]
    .sort(() => Math.random() - 0.5);
  deck.forEach(symbol => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.innerHTML = `
      <div class="side front"></div>
      <div class="side back">${symbol}</div>
    `;
    card.addEventListener('click', () => flipMemory(card, symbol));
    memoryGrid.appendChild(card);
  });
}

function flipMemory(card, symbol) {
  if (memoryLocked || card.classList.contains('matched')) return;
  card.classList.toggle('flipped');
  if (!memoryFirst) {
    memoryFirst = { card, symbol };
    return;
  }
  // second
  memoryLocked = true;
  setTimeout(() => {
    const isMatch = memoryFirst.symbol === symbol;
    if (isMatch) {
      card.classList.add('matched');
      memoryFirst.card.classList.add('matched');
      celebrate('Match!');
    } else {
      card.classList.toggle('flipped');
      memoryFirst.card.classList.toggle('flipped');
      voice.queue('Not a match');
    }
    memoryFirst = null;
    memoryLocked = false;
    // win check
    const all = Array.from(memoryGrid.children);
    const done = all.every(c => c.classList.contains('matched'));
    if (done) setTimeout(() => celebrate('You did it!'), 200);
  }, 600);
}

memoryNew.addEventListener('click', buildMemory);
buildMemory();

// Start at home
selectTab('home');