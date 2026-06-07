// ==========================================================================
// Web Audio API Retro Sound Synthesizer
// ==========================================================================
class PetAudio {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a simple crisp UI button click
  playClick() {
    this.init();
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }

  // Play a cute double-chirp when switching pets
  playSummon() {
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = 'triangle';
      // First chirp
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
      // Second chirp
      osc.frequency.setValueAtTime(600, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.22);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      gain.gain.setValueAtTime(0.12, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.start();
      osc.stop(now + 0.25);
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }

  // Petting sound - sweet sliding frequency
  playPet() {
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(480, now + 0.12);
      osc.frequency.linearRampToValueAtTime(640, now + 0.24);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      osc.start();
      osc.stop(now + 0.28);
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }

  // Eating sound - 3 munch sounds
  playFeed() {
    this.init();
    try {
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const time = now + i * 0.15;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, time);
        osc.frequency.exponentialRampToValueAtTime(60, time + 0.08);

        gain.gain.setValueAtTime(0.15, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

        osc.start(time);
        osc.stop(time + 0.1);
      }
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }

  // Play/bounce sound - sliding down triangle wave
  playPlay() {
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.25);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.start();
      osc.stop(now + 0.3);
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }

  // Sleep sound - ascending harmonic chime
  playSleep(isSleeping) {
    this.init();
    try {
      const now = this.ctx.currentTime;
      const notes = isSleeping ? [261.63, 329.63, 392.00, 523.25] : [523.25, 392.00, 329.63, 261.63]; // C E G C
      
      notes.forEach((freq, index) => {
        const time = now + index * 0.12;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.06, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

        osc.start(time);
        osc.stop(time + 0.3);
      });
    } catch (e) {
      console.warn("Audio synthesis error:", e);
    }
  }
}

const audio = new PetAudio();

// ==========================================================================
// Game Engine and State Management
// ==========================================================================
const DEFAULT_STATES = {
  cat: { name: '小咪', type: 'cat', avatar: '🐱', label: '橘貓夥伴', hunger: 80, happiness: 75, energy: 65, isSleeping: false },
  dog: { name: '阿奇', type: 'dog', avatar: '🐶', label: '柴犬夥伴', hunger: 75, happiness: 80, energy: 70, isSleeping: false },
  rabbit: { name: '雪球', type: 'rabbit', avatar: '🐰', label: '垂耳兔夥伴', hunger: 65, happiness: 85, energy: 55, isSleeping: false }
};

let pets = JSON.parse(localStorage.getItem('virtual_pets_data')) || JSON.parse(JSON.stringify(DEFAULT_STATES));
let activePetType = localStorage.getItem('virtual_pets_active_pet') || 'cat';
let currentTheme = localStorage.getItem('virtual_pets_theme') || 'cozy';

// Food and toys map
const INTERACTION_ASSETS = {
  cat: { food: '🐟', toy: '🧶' },
  dog: { food: '🍖', toy: '🥏' },
  rabbit: { food: '🥕', toy: '🎈' }
};

// UI Cache
const petRoom = document.getElementById('pet-room');
const petStage = document.getElementById('pet-stage');
const sleepOverlay = document.querySelector('.sleep-overlay');
const sleepParticles = document.getElementById('sleep-particles');
const petBubble = document.getElementById('pet-bubble');
const interactionLayer = document.getElementById('interaction-layer');

// DOM elements mapping
const UI = {
  petName: document.getElementById('pet-name'),
  petTypeLabel: document.getElementById('pet-type-label'),
  petAvatar: document.getElementById('pet-avatar'),
  petStatusBubble: document.getElementById('pet-status-bubble'),
  
  valHunger: document.getElementById('val-hunger'),
  barHunger: document.getElementById('bar-hunger'),
  valHappiness: document.getElementById('val-happiness'),
  barHappiness: document.getElementById('bar-happiness'),
  valEnergy: document.getElementById('val-energy'),
  barEnergy: document.getElementById('bar-energy'),
  
  btnSleep: document.getElementById('btn-action-sleep'),
  labelSleep: document.getElementById('label-sleep'),
  
  petBtns: document.querySelectorAll('.pet-btn'),
  roomBtns: document.querySelectorAll('.room-btn')
};

// State trackers for animation lock
let isInteracting = false;

// Initialize the game
function initGame() {
  setupTheme(currentTheme);
  switchPet(activePetType, false);
  
  // Setup Event Listeners
  setupEventListeners();
  
  // Game Loop Tick (Every 4 seconds)
  setInterval(gameTick, 4000);
}

// Setup Room Theme
function setupTheme(themeName) {
  document.body.className = '';
  document.body.classList.add(`theme-${themeName}`);
  
  // Change background class on pet room
  petRoom.className = 'pet-room';
  petRoom.classList.add(`${themeName}-bg`);
  
  // Update theme selector buttons
  UI.roomBtns.forEach(btn => {
    if (btn.dataset.theme === themeName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  currentTheme = themeName;
  localStorage.setItem('virtual_pets_theme', themeName);
}

// Switch active pet
function switchPet(petType, playSound = true) {
  if (isInteracting) return; // Block switching during an action
  
  activePetType = petType;
  localStorage.setItem('virtual_pets_active_pet', petType);
  
  const petData = pets[activePetType];

  // Update Left Card
  UI.petName.textContent = petData.name;
  UI.petTypeLabel.textContent = petData.label;
  UI.petAvatar.textContent = petData.avatar;
  
  // Update Pet Selector active states
  UI.petBtns.forEach(btn => {
    if (btn.dataset.pet === petType) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Toggle visible SVG
  document.querySelectorAll('.pet-svg').forEach(svg => {
    svg.classList.remove('active');
  });
  const activeSvg = document.getElementById(`pet-${petType}`);
  activeSvg.classList.add('active');

  // Apply sleeping mode look based on state
  if (petData.isSleeping) {
    document.body.classList.add('sleeping-mode');
    UI.btnSleep.classList.add('active');
    UI.labelSleep.textContent = '開燈喚醒';
    setPetSVGState(petType, 'sleeping');
    sleepParticles.classList.remove('hidden');
    UI.petStatusBubble.textContent = '熟睡中...💤';
  } else {
    document.body.classList.remove('sleeping-mode');
    UI.btnSleep.classList.remove('active');
    UI.labelSleep.textContent = '關燈睡覺';
    setPetSVGState(petType, 'normal');
    sleepParticles.classList.add('hidden');
    UI.petStatusBubble.textContent = getRandomIdleMessage(petType);
  }

  updateStatsUI();

  if (playSound) {
    audio.playSummon();
  }
}

// Set state of a pet's SVG elements (eyes/mouth/body class)
function setPetSVGState(petType, state) {
  const svg = document.getElementById(`pet-${petType}`);
  if (!svg) return;

  // Clear previous state classes
  svg.classList.remove('idle', 'jumping', 'eating', 'sleeping');

  const eyesNormal = svg.querySelector('.eye-state-normal');
  const eyesHappy = svg.querySelector('.eye-state-happy');
  const eyesSleeping = svg.querySelector('.eye-state-sleeping');
  const mouthNormal = svg.querySelector('.mouth-state-normal');
  const mouthEating = svg.querySelector('.mouth-state-eating');

  // Apply states
  if (state === 'sleeping') {
    svg.classList.add('sleeping');
    if (eyesNormal) eyesNormal.classList.add('hidden');
    if (eyesHappy) eyesHappy.classList.add('hidden');
    if (eyesSleeping) eyesSleeping.classList.remove('hidden');
    if (mouthNormal) mouthNormal.classList.remove('hidden');
    if (mouthEating) mouthEating.classList.add('hidden');
  } 
  else if (state === 'eating') {
    svg.classList.add('eating');
    if (eyesNormal) eyesNormal.classList.remove('hidden');
    if (eyesHappy) eyesHappy.classList.add('hidden');
    if (eyesSleeping) eyesSleeping.classList.add('hidden');
    if (mouthNormal) mouthNormal.classList.add('hidden');
    if (mouthEating) mouthEating.classList.remove('hidden');
  } 
  else if (state === 'playing' || state === 'happy') {
    svg.classList.add('jumping');
    if (eyesNormal) eyesNormal.classList.add('hidden');
    if (eyesHappy) eyesHappy.classList.remove('hidden');
    if (eyesSleeping) eyesSleeping.classList.add('hidden');
    if (mouthNormal) mouthNormal.classList.add('hidden');
    if (mouthEating) mouthEating.classList.remove('hidden');
  } 
  else { // normal / idle
    svg.classList.add('idle');
    if (eyesNormal) eyesNormal.classList.remove('hidden');
    if (eyesHappy) eyesHappy.classList.add('hidden');
    if (eyesSleeping) eyesSleeping.classList.add('hidden');
    if (mouthNormal) mouthNormal.classList.remove('hidden');
    if (mouthEating) mouthEating.classList.add('hidden');
  }
}

// Update the numerical and progress bar UI elements
function updateStatsUI() {
  const data = pets[activePetType];
  
  // Clamp stats between 0 and 100
  data.hunger = Math.max(0, Math.min(100, data.hunger));
  data.happiness = Math.max(0, Math.min(100, data.happiness));
  data.energy = Math.max(0, Math.min(100, data.energy));

  // Update text values
  UI.valHunger.textContent = `${data.hunger}%`;
  UI.valHappiness.textContent = `${data.happiness}%`;
  UI.valEnergy.textContent = `${data.energy}%`;

  // Update fill widths
  UI.barHunger.style.width = `${data.hunger}%`;
  UI.barHappiness.style.width = `${data.happiness}%`;
  UI.barEnergy.style.width = `${data.energy}%`;

  // Update colors dynamically based on percentage
  updateBarColor(UI.barHunger, data.hunger);
  updateBarColor(UI.barHappiness, data.happiness);
  updateBarColor(UI.barEnergy, data.energy);

  // Save changes
  localStorage.setItem('virtual_pets_data', JSON.stringify(pets));
}

function updateBarColor(barElement, value) {
  if (value <= 20) {
    barElement.style.backgroundColor = '#d1495b'; // Red alarm
  } else if (value <= 50) {
    barElement.style.backgroundColor = '#edae49'; // Yellow warning
  } else {
    // Revert to theme base color
    if (barElement.id === 'bar-hunger') barElement.style.backgroundColor = 'var(--color-hunger)';
    if (barElement.id === 'bar-happiness') barElement.style.backgroundColor = 'var(--color-happiness)';
    if (barElement.id === 'bar-energy') barElement.style.backgroundColor = 'var(--color-energy)';
  }
}

// Game Loop: Stats decrease over time
function gameTick() {
  Object.keys(pets).forEach(type => {
    const p = pets[type];
    
    if (p.isSleeping) {
      // Resting: Restores energy, decays hunger and happiness much slower
      p.energy = Math.min(100, p.energy + 5);
      p.hunger = Math.max(0, p.hunger - 0.5);
      p.happiness = Math.max(0, p.happiness - 0.5);

      // Auto Wakeup if energy is 100
      if (p.energy >= 100 && type === activePetType) {
        toggleSleepMode();
      }
    } else {
      // Normal: Decays hunger, happiness, energy
      p.hunger = Math.max(0, p.hunger - 2);
      p.happiness = Math.max(0, p.happiness - 1.5);
      p.energy = Math.max(0, p.energy - 1);

      // Extra decay modifiers based on low states
      if (p.hunger <= 20) {
        p.happiness = Math.max(0, p.happiness - 2.5); // Very hungry = sad
      }
      if (p.energy <= 15 && type === activePetType) {
        UI.petStatusBubble.textContent = '好累喔...想睡覺了💤';
      }
    }
  });

  updateStatsUI();
}

// ==========================================================================
// Interaction Animations and Click Handlers
// ==========================================================================

function handleFeed() {
  const currentPet = pets[activePetType];
  if (currentPet.isSleeping) {
    triggerBubbleMessage('💤');
    UI.petStatusBubble.textContent = '寵物正在睡覺，請先開燈喚醒牠！';
    return;
  }
  if (isInteracting) return;
  isInteracting = true;

  audio.playFeed();
  UI.petStatusBubble.textContent = '正在享用美食... 咀嚼 咀嚼 😋';

  // Spawn food element
  const foodEmoji = INTERACTION_ASSETS[activePetType].food;
  const foodEl = document.createElement('div');
  foodEl.className = 'item-spawn';
  foodEl.textContent = foodEmoji;
  foodEl.style.left = '50%';
  foodEl.style.top = '45%';
  interactionLayer.appendChild(foodEl);

  setPetSVGState(activePetType, 'eating');

  // Trigger food eating visual
  setTimeout(() => {
    foodEl.classList.add('item-food-eating');
  }, 500);

  setTimeout(() => {
    // Clear food
    foodEl.remove();

    // Update stats
    currentPet.hunger = Math.min(100, currentPet.hunger + 25);
    currentPet.happiness = Math.min(100, currentPet.happiness + 5);
    updateStatsUI();

    // Revert state
    setPetSVGState(activePetType, 'normal');
    triggerBubbleMessage('❤️');
    UI.petStatusBubble.textContent = '吃飽了！感覺精神滿滿！';
    isInteracting = false;
  }, 1200);
}

function handlePlay() {
  const currentPet = pets[activePetType];
  if (currentPet.isSleeping) {
    triggerBubbleMessage('💤');
    UI.petStatusBubble.textContent = '寵物正在睡覺，請先開燈喚醒牠！';
    return;
  }
  if (currentPet.energy <= 15) {
    triggerBubbleMessage('💢');
    UI.petStatusBubble.textContent = '精力值太低了，寵物累得玩不動！';
    return;
  }
  if (isInteracting) return;
  isInteracting = true;

  audio.playPlay();
  UI.petStatusBubble.textContent = '玩耍中！接好了！⚽';

  // Spawn toy element
  const toyEmoji = INTERACTION_ASSETS[activePetType].toy;
  const toyEl = document.createElement('div');
  toyEl.className = 'item-spawn';
  toyEl.textContent = toyEmoji;
  toyEl.style.left = '30%';
  toyEl.style.top = '35%';
  interactionLayer.appendChild(toyEl);

  setPetSVGState(activePetType, 'playing');

  // Animating the toy bouncing
  let step = 0;
  const bounceInterval = setInterval(() => {
    step++;
    if (step === 1) {
      toyEl.style.left = '70%';
      toyEl.style.top = '50%';
    } else if (step === 2) {
      toyEl.style.left = '50%';
      toyEl.style.top = '65%';
    } else if (step === 3) {
      toyEl.style.left = '90%';
      toyEl.style.top = '45%';
    }
  }, 400);

  setTimeout(() => {
    clearInterval(bounceInterval);
    toyEl.remove();

    // Update stats
    currentPet.happiness = Math.min(100, currentPet.happiness + 30);
    currentPet.energy = Math.max(0, currentPet.energy - 20);
    updateStatsUI();

    // Revert state
    setPetSVGState(activePetType, 'normal');
    triggerBubbleMessage('✨');
    UI.petStatusBubble.textContent = '太好玩了！下次還要玩！';
    isInteracting = false;
  }, 1600);
}

function toggleSleepMode() {
  const currentPet = pets[activePetType];
  
  if (isInteracting) return;

  const isNowSleeping = !currentPet.isSleeping;
  currentPet.isSleeping = isNowSleeping;
  
  audio.playSleep(isNowSleeping);

  if (isNowSleeping) {
    document.body.classList.add('sleeping-mode');
    UI.btnSleep.classList.add('active');
    UI.labelSleep.textContent = '開燈喚醒';
    setPetSVGState(activePetType, 'sleeping');
    sleepParticles.classList.remove('hidden');
    UI.petStatusBubble.textContent = '熟睡中...💤';
  } else {
    document.body.classList.remove('sleeping-mode');
    UI.btnSleep.classList.remove('active');
    UI.labelSleep.textContent = '關燈睡覺';
    setPetSVGState(activePetType, 'normal');
    sleepParticles.classList.add('hidden');
    UI.petStatusBubble.textContent = getRandomIdleMessage(activePetType);
  }

  updateStatsUI();
}

function handlePet() {
  const currentPet = pets[activePetType];
  if (currentPet.isSleeping) {
    triggerBubbleMessage('💤');
    UI.petStatusBubble.textContent = '噓... 寵物睡得很香甜。';
    return;
  }
  if (isInteracting) return;
  isInteracting = true;

  audio.playPet();
  UI.petStatusBubble.textContent = '摸摸寵物...好舒服喔~ ✨';

  setPetSVGState(activePetType, 'happy');
  triggerBubbleMessage('❤️');

  setTimeout(() => {
    // Update stats
    currentPet.happiness = Math.min(100, currentPet.happiness + 15);
    updateStatsUI();

    setPetSVGState(activePetType, 'normal');
    isInteracting = false;
  }, 1000);
}

// Pop a floating reaction bubble near head
function triggerBubbleMessage(emoji) {
  petBubble.textContent = emoji;
  petBubble.classList.remove('hidden');
  
  // Reset animation
  petBubble.style.animation = 'none';
  petBubble.offsetHeight; /* trigger reflow */
  petBubble.style.animation = null;

  setTimeout(() => {
    petBubble.classList.add('hidden');
  }, 1200);
}

// Helper to get random cute idle status
function getRandomIdleMessage(petType) {
  const catMessages = ['在抓沙發中...😼', '靜靜地看著你...👀', '想咬小魚乾...🐟', '喵嗚~ 伸懶腰中~'];
  const dogMessages = ['搖尾巴中！🐕', '汪汪！想去散步！🐾', '在地上打滾中...🐶', '嗅嗅地上的味道...👃'];
  const rabbitMessages = ['嚼嚼乾草中...🌾', '抖動耳朵中...🐰', '好奇地打量四周...🥕', '靜靜地趴在地上...🐇'];

  let arr = catMessages;
  if (petType === 'dog') arr = dogMessages;
  if (petType === 'rabbit') arr = rabbitMessages;

  return arr[Math.floor(Math.random() * arr.length)];
}

// ==========================================================================
// Setup Listeners and Binding
// ==========================================================================
function setupEventListeners() {
  // Action buttons
  document.getElementById('btn-action-feed').addEventListener('click', () => {
    audio.playClick();
    handleFeed();
  });
  
  document.getElementById('btn-action-play').addEventListener('click', () => {
    audio.playClick();
    handlePlay();
  });
  
  UI.btnSleep.addEventListener('click', () => {
    audio.playClick();
    toggleSleepMode();
  });
  
  document.getElementById('btn-action-pet').addEventListener('click', () => {
    audio.playClick();
    handlePet();
  });

  // Clicking the pet sprite directly triggers petting
  petStage.addEventListener('click', () => {
    handlePet();
  });

  // Pet selectors
  UI.petBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const petType = e.currentTarget.dataset.pet;
      if (petType !== activePetType) {
        switchPet(petType);
      }
    });
  });

  // Room style selectors
  UI.roomBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      audio.playClick();
      const theme = e.currentTarget.dataset.theme;
      setupTheme(theme);
    });
  });
}

// Run everything!
initGame();
