const intro = document.getElementById("intro");
const game = document.getElementById("game");
const story = document.getElementById("story");
const introText = document.getElementById("intro-text");
const scoreEl = document.getElementById("score");
const lifeEl = document.getElementById("life");
const facesZone = document.getElementById("faces-zone");
const pan = document.getElementById("pan");
const nextSceneBtn = document.getElementById("next-scene");
const startPanel = document.getElementById("start-panel");
const startGameBtn = document.getElementById("start-game");
const gameOverPanel = document.getElementById("game-over");
const retryGameBtn = document.getElementById("retry-game");
const pen = document.getElementById("pen");
const paper = document.getElementById("paper");
const paperWrap = document.getElementById("paper-wrap");
const music = document.getElementById("bg-music");

const introLines = [
  "Era uma vez...",
  "Uma menina extraordinária cercada por ondas de negatividade.",
];

const TOTAL_NEGATIVITIES = 12;
const FACE_TRAVEL_MS = 2600;
const NEXT_NEGATIVITY_DELAY_MS = 140;
const INITIAL_LIFE = 4;

let score = 0;
let currentLife = INITIAL_LIFE;
let negativesSpawned = 0;
let negativesResolved = 0;
let activeNegative = null;
let gameRunning = false;
let dragging = false;
let pointerOffsetX = 0;
let pointerOffsetY = 0;

const longStoryText = `
É que você tem um aspecto grosso com você. Grosso porque você oprime quem lhe rodeia com a sua beleza grosseira, com sua delicadeza grosseira, com seus contornos de rosto iniguais e até mesmo de suas verossimeis feições grossas que são de se admirar o tempo inteiro. E você tem aquele olhar vitálico que faz alguns desviarem o fito só de reparar, talvez seja esse sutil nervosismo que você pode fazer até outros se sentirem mais desiguais em sua presença.

Acho que talvez você desembaraça alguns pensamentos com a sua ''grossividade''. Talvez você se ache grossa mas não como pensa, é viável que você seja grossa na sua maneira de embaralhar mentes alheias quando lhe conhecem mais a fundo. Como? Bem, porque você não é uma pessoa que se entende de imediato.

Você acontece aos poucos e cada camada descoberta desmente a anterior, literalmente como se fosse um bolo de camadas. Quando acham que já te compreenderam, surge um detalhe novo, um gesto inesperado, uma sensibilidade escondida sob essa aparência firme e que se demonstra sempre implacável, até porque você transparece isso.

Há em você uma arquitetura que não se revela inteira de uma vez e a sorte de quem for te descobrindo, acaba vendo que é como se cada traço seu tivesse sido pensado para sustentar outro mais profundo, e assim sucessivamente, numa construção que não termina na primeira impressão. E talvez seja exatamente isso que confunde, essa mistura de firmeza visível com delicadezas quase clandestinas.

E por isso é inválido cada pessoa negativa que passa por você e tenta colocar um mal olhado em você, porque por trás dessa aparência implacável existe um cuidado que poucos percebem de imediato. Que você é uma pessoa que vale MUITO a pena em cada detalhe, e você não é nada superficial assim como a maioria das pessoas. Na verdade você se faz alguém que se dê orgulho de conhecer, você é um mix de impressionismos, dos quais como se estivesse experimentando algo ilustre pela primeira vez. E definitivamente você nunca poderia ser feita de negatividades, porque de você se é possível extrair as coisas mais positivas que alguém poderia ter o privilégio de ver. Ao te observar, só se atrela algo negativo sobre você quem se precipita.

Mas no fim, o estereótipo de que você é grossa é uma mentira. Você só é grossa porque os negativos não estão acostumados com o tanto de positivo que existe em você. E o amarelo que há em você radiante nunca se dissolverá. 
`;


function setActiveScreen(screen) {
  [intro, game, story].forEach((section) => section.classList.remove("active"));
  screen.classList.add("active");
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runIntro() {
  setActiveScreen(intro);

  for (const line of introLines) {
    introText.textContent = line;
    introText.style.animation = "none";
    void introText.offsetWidth;
    introText.style.animation = "fadeInOut 3.8s ease-in-out forwards";
    await wait(3400);
  }

  await wait(350);
  setActiveScreen(game);
}

function renderLife() {
  const bars = Array.from(lifeEl.querySelectorAll(".life-bar"));
  bars.forEach((bar, index) => {
    bar.classList.toggle("active", index < currentLife);
  });
}

function resetGameUI() {
  score = 0;
  currentLife = INITIAL_LIFE;
  negativesSpawned = 0;
  negativesResolved = 0;
  activeNegative = null;
  gameRunning = false;

  scoreEl.textContent = "0";
  nextSceneBtn.hidden = true;
  gameOverPanel.hidden = true;
  startPanel.hidden = false;
  facesZone.innerHTML = "";
  renderLife();

  pan.style.left = "20px";
  pan.style.bottom = "20px";
  pan.style.top = "auto";
}

function stopGameFlow() {
  gameRunning = false;
  if (activeNegative?.isConnected) {
    activeNegative.remove();
  }
  activeNegative = null;
}

function finishRound() {
  if (!gameRunning) return;

  if (score >= TOTAL_NEGATIVITIES) {
    stopGameFlow();
    nextSceneBtn.hidden = false;
    return;
  }

  if (negativesSpawned >= TOTAL_NEGATIVITIES && !activeNegative) {
    // fallback de segurança para nunca travar em 9/12 ou similares
    spawnNextNegative();
    return;
  }

  if (!activeNegative) {
    window.setTimeout(() => {
      if (gameRunning && !activeNegative) {
        spawnNextNegative();
      }
    }, NEXT_NEGATIVITY_DELAY_MS);
  }
}

function damageGirl() {
  currentLife -= 1;
  renderLife();
  if (currentLife <= 0) {
    stopGameFlow();
    gameOverPanel.hidden = false;
  }
}

function handleNegativeResolved(byHit) {
  negativesResolved += 1;

  if (byHit) {
    score += 1;
    scoreEl.textContent = String(score);
    playBonk();
  } else {
    damageGirl();
  }

  activeNegative = null;
  if (gameRunning) {
    finishRound();
  }
}

function spawnNextNegative() {
  if (!gameRunning) return;
  if (activeNegative) return;
  if (negativesSpawned >= TOTAL_NEGATIVITIES) return;

  const negative = document.createElement("div");
  negative.className = "face negative";

  const top = 8 + Math.random() * 80;
  negative.style.top = `${top}%`;
  negative.style.left = "88%";

  facesZone.appendChild(negative);
  activeNegative = negative;
  negativesSpawned += 1;

  negative.addEventListener(
    "transitionend",
    () => {
      if (!negative.isConnected || !gameRunning || activeNegative !== negative) return;
      negative.remove();
      handleNegativeResolved(false);
    },
    { once: true }
  );

  requestAnimationFrame(() => {
    negative.style.transition = `left ${FACE_TRAVEL_MS}ms linear`;
    negative.style.left = "4%";
  });
}

function startGameFlow() {
  score = 0;
  currentLife = INITIAL_LIFE;
  negativesSpawned = 0;
  negativesResolved = 0;
  activeNegative = null;
  scoreEl.textContent = "0";
  renderLife();

  facesZone.innerHTML = "";
  nextSceneBtn.hidden = true;
  gameOverPanel.hidden = true;
  startPanel.hidden = true;

  gameRunning = true;
  spawnNextNegative();
}

function playBonk() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const audioCtx = new AudioCtx();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(220, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.13);

  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.33, audioCtx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.18);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.18);
}

function checkHit() {
  if (!gameRunning) return;
  if (!activeNegative || !activeNegative.isConnected) return;

  const panRect = pan.getBoundingClientRect();
  const negativeRect = activeNegative.getBoundingClientRect();
  const overlap = !(
    panRect.right < negativeRect.left ||
    panRect.left > negativeRect.right ||
    panRect.bottom < negativeRect.top ||
    panRect.top > negativeRect.bottom
  );

  if (overlap) {
    activeNegative.remove();
    handleNegativeResolved(true);
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function enableDrag() {
  const arena = document.getElementById("arena");

  pan.addEventListener("pointerdown", (event) => {
    dragging = true;
    pan.classList.add("dragging");
    const panRect = pan.getBoundingClientRect();
    pointerOffsetX = event.clientX - panRect.left;
    pointerOffsetY = event.clientY - panRect.top;
    pan.setPointerCapture(event.pointerId);
  });

  pan.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const arenaRect = arena.getBoundingClientRect();
    const panRect = pan.getBoundingClientRect();

    const nextLeft = clamp(
      event.clientX - arenaRect.left - pointerOffsetX,
      0,
      arenaRect.width - panRect.width
    );
    const nextTop = clamp(
      event.clientY - arenaRect.top - pointerOffsetY,
      0,
      arenaRect.height - panRect.height
    );

    pan.style.left = `${nextLeft}px`;
    pan.style.top = `${nextTop}px`;
    pan.style.bottom = "auto";

    checkHit();
  });

  const stopDragging = (event) => {
    if (!dragging) return;
    dragging = false;
    pan.classList.remove("dragging");
    pan.releasePointerCapture(event.pointerId);
  };

  pan.addEventListener("pointerup", stopDragging);
  pan.addEventListener("pointercancel", stopDragging);
}

startGameBtn.addEventListener("click", startGameFlow);
retryGameBtn.addEventListener("click", startGameFlow);

nextSceneBtn.addEventListener("click", () => {
  stopGameFlow();
  setActiveScreen(story);
});

let writingStarted = false;

pen.addEventListener("click", async () => {
  if (writingStarted) return;
  writingStarted = true;
  pen.classList.add("writing");

  try {
    music.volume = 0.7;
    await music.play();
  } catch {
    // Alguns navegadores mobile podem bloquear áudio até interação explícita.
  }

  typeTextWithPen(longStoryText.trim(), 72);
});

function movePenToChar(charEl) {
  const charRect = charEl.getBoundingClientRect();
  const wrapRect = paperWrap.getBoundingClientRect();

  const left = charRect.left - wrapRect.left - 14;
  const top = charRect.top - wrapRect.top - 36;
  pen.style.transform = `translate(${left}px, ${top}px)`;
}

async function typeTextWithPen(text, delayMs) {
  for (const letter of text) {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = letter;
    paper.appendChild(span);

    movePenToChar(span);

    if (span.getBoundingClientRect().bottom > window.innerHeight - 90) {
      span.scrollIntoView({ block: "center", behavior: "smooth" });
    }

    await wait(delayMs);
  }

  pen.classList.remove("writing");
}

enableDrag();
resetGameUI();
runIntro();
