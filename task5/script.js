'use strict';

const state = {
    sequence: [],         
    playerSequence: [],   
    level: 0,            
    isPlaying: false,    
    isComputerTurn: false 
};

const pads = document.querySelectorAll('.pad');
const startBtn = document.getElementById('startBtn');
const levelDisplay = document.getElementById('levelDisplay');
const statusDisplay = document.getElementById('statusDisplay');

let audioCtx = null;
const sounds = {
    0: 329.63, 
    1: 261.63, 
    2: 392.00, 
    3: 440.00 
};

function playSound(padIndex) {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine'; // Тип волны (синусоида — мягкий звук)
    oscillator.frequency.value = sounds[padIndex];

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.3);
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getRandomPadIndex() {
    return Math.floor(Math.random() * 4);
}

function updateUI() {
    levelDisplay.textContent = state.level;
    startBtn.disabled = state.isPlaying;
    startBtn.textContent = state.isPlaying ? 'Игра идёт...' : 'Старт';
}

async function flashPad(padIndex, duration = 400) {
    const pad = pads[padIndex];
    pad.classList.add('active');
    playSound(padIndex);
    
    await delay(duration);
    
    pad.classList.remove('active');
    await delay(150); // Пауза между вспышками
}

async function playSequence() {
    state.isComputerTurn = true;
    statusDisplay.textContent = 'Смотри...';
    
    await delay(500);

    for (let i = 0; i < state.sequence.length; i++) {
        // Если игра была сброшена во время показа, прерываемся
        if (!state.isPlaying) return; 
        await flashPad(state.sequence[i]);
    }

    state.isComputerTurn = false;
    state.playerSequence = []; // Сбрасываем ввод игрока для нового раунда
    statusDisplay.textContent = 'Твой ход!';
}

async function nextRound() {
    state.level++;
    state.sequence.push(getRandomPadIndex());
    updateUI();

    await playSequence();
}

function startGame() {
    state.sequence = [];
    state.playerSequence = [];
    state.level = 0;
    state.isPlaying = true;
    
    updateUI();
    statusDisplay.textContent = 'Приготовься...';

    setTimeout(() => {
        nextRound();
    }, 500);
}

async function handlePlayerClick(e) {
    if (!state.isPlaying || state.isComputerTurn) return;

    const pad = e.currentTarget;
    const padIndex = parseInt(pad.dataset.id, 10);

    pad.classList.add('active');
    playSound(padIndex);
    setTimeout(() => pad.classList.remove('active'), 200);

    state.playerSequence.push(padIndex);

    const currentIndex = state.playerSequence.length - 1;
    if (state.playerSequence[currentIndex] !== state.sequence[currentIndex]) {
        handleGameOver();
        return;
    }

    if (state.playerSequence.length === state.sequence.length) {
        statusDisplay.textContent = 'Отлично!';
        await delay(1000); 
        if (state.isPlaying) {
            nextRound();
        }
    }
}

function handleGameOver() {
    state.isPlaying = false;
    state.isComputerTurn = false;
    updateUI();

    pads.forEach(pad => {
        pad.classList.add('wrong');
        setTimeout(() => pad.classList.remove('wrong'), 500);
    });

    if (audioCtx) {
        const oscillator = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = 100;
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        oscillator.connect(gain);
        gain.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
    }

    statusDisplay.textContent = `Игра окончена! Вы дошли до уровня ${state.level}`;
}

pads.forEach(pad => {
    pad.addEventListener('click', handlePlayerClick);
});

startBtn.addEventListener('click', startGame);

updateUI();