// DOM Elements
const screens = {
    menu: document.getElementById('menu-screen'),
    stopwatch: document.getElementById('stopwatch-screen'),
    cdSetup: document.getElementById('countdown-setup-screen'),
    cdRunning: document.getElementById('countdown-running-screen')
};

// --- Navigation Logic ---
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.add('hidden'));
    screens[screenName].classList.remove('hidden');
}

document.getElementById('btn-select-stopwatch').addEventListener('click', () => showScreen('stopwatch'));
document.getElementById('btn-select-countdown').addEventListener('click', () => showScreen('cdSetup'));

document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => {
        stopwatch.pause();
        stopwatch.reset();
        countdown.pause();
        countdown.reset();
        cdBuffer = "";
        updateCdSetupDisplay();
        showScreen('menu');
    });
});

// --- Formatting Utilities ---
function pad(num, size = 2) {
    return num.toString().padStart(size, '0');
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = ms % 1000;

    return {
        main: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
        ms: pad(milliseconds, 3)
    };
}

// --- Core Timer Engine ---
class Timer {
    constructor(updateCallback, onComplete = null) {
        this.startTime = 0;
        this.elapsed = 0;
        this.intervalId = null;
        this.isRunning = false;
        this.updateCallback = updateCallback;
        
        // Countdown specific
        this.isCountdown = false;
        this.targetDuration = 0;
        this.onComplete = onComplete;
    }

    start() {
        if (this.isRunning) return;
        
        // If countdown finished, don't restart
        if (this.isCountdown && this.targetDuration - this.elapsed <= 0) return;

        this.isRunning = true;
        this.startTime = Date.now() - this.elapsed;
        this.tick();
    }

    pause() {
        if (!this.isRunning) return;
        this.isRunning = false;
        cancelAnimationFrame(this.intervalId);
        this.elapsed = Date.now() - this.startTime;
        this.updateCallback(this.getCurrentTime());
    }

    reset() {
        this.isRunning = false;
        cancelAnimationFrame(this.intervalId);
        this.elapsed = 0;
        this.startTime = Date.now();
        this.updateCallback(this.getCurrentTime());
    }

    tick() {
        if (!this.isRunning) return;

        this.elapsed = Date.now() - this.startTime;
        let currentTime = this.getCurrentTime();

        if (this.isCountdown && currentTime <= 0) {
            this.elapsed = this.targetDuration; // clamp to exactly target
            this.isRunning = false;
            this.updateCallback(0);
            if (this.onComplete) this.onComplete();
            return;
        }

        this.updateCallback(currentTime);
        this.intervalId = requestAnimationFrame(() => this.tick());
    }

    getCurrentTime() {
        if (this.isCountdown) {
            let remaining = this.targetDuration - this.elapsed;
            return remaining > 0 ? remaining : 0;
        }
        return this.elapsed;
    }

    setupCountdown(ms) {
        this.isCountdown = true;
        this.targetDuration = ms;
        this.reset();
    }
}

// --- Stopwatch Implementation ---
const swMainDisplay = document.getElementById('sw-time');
const swMsDisplay = document.getElementById('sw-ms');
const swBtnStart = document.getElementById('sw-start');
const swBtnPause = document.getElementById('sw-pause');

const stopwatch = new Timer((timeMs) => {
    const formatted = formatTime(timeMs);
    swMainDisplay.textContent = formatted.main;
    swMsDisplay.textContent = formatted.ms;
});

function toggleSwControls(running) {
    if (running) {
        swBtnStart.classList.add('hidden');
        swBtnPause.classList.remove('hidden');
    } else {
        swBtnStart.classList.remove('hidden');
        swBtnPause.classList.add('hidden');
        swBtnStart.textContent = stopwatch.elapsed > 0 ? "Resume" : "Start";
    }
}

swBtnStart.addEventListener('click', () => {
    stopwatch.start();
    toggleSwControls(true);
});

swBtnPause.addEventListener('click', () => {
    stopwatch.pause();
    toggleSwControls(false);
});

document.getElementById('sw-clear').addEventListener('click', () => {
    stopwatch.pause();
    stopwatch.reset();
    toggleSwControls(false);
});

// --- Countdown Setup Implementation ---
let cdBuffer = "";
const cdSetupDisplay = document.getElementById('cd-setup-time');

function updateCdSetupDisplay() {
    let padded = cdBuffer.padStart(6, '0');
    let h = padded.slice(0, 2);
    let m = padded.slice(2, 4);
    let s = padded.slice(4, 6);
    cdSetupDisplay.textContent = `${h}:${m}:${s}`;
}

document.querySelectorAll('.keypad .key-btn[data-val]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        if (cdBuffer.length < 6) {
            // prevent leading zeros in buffer logically unless needed
            if (cdBuffer === "" && e.target.dataset.val === "0") return;
            cdBuffer += e.target.dataset.val;
            updateCdSetupDisplay();
        }
    });
});

document.getElementById('cd-setup-clear').addEventListener('click', () => {
    cdBuffer = "";
    updateCdSetupDisplay();
});

document.getElementById('cd-setup-set').addEventListener('click', () => {
    let padded = cdBuffer.padStart(6, '0');
    let h = parseInt(padded.slice(0, 2), 10);
    let m = parseInt(padded.slice(2, 4), 10);
    let s = parseInt(padded.slice(4, 6), 10);
    
    let totalMs = (h * 3600 + m * 60 + s) * 1000;
    
    if (totalMs === 0) return; // don't start 0 timer

    countdown.setupCountdown(totalMs);
    cdBtnStart.textContent = "Start";
    toggleCdControls(false);
    showScreen('cdRunning');
});

// --- Countdown Running Implementation ---
const cdMainDisplay = document.getElementById('cd-time');
const cdMsDisplay = document.getElementById('cd-ms');
const cdBtnStart = document.getElementById('cd-start');
const cdBtnPause = document.getElementById('cd-pause');

const countdown = new Timer((timeMs) => {
    const formatted = formatTime(timeMs);
    cdMainDisplay.textContent = formatted.main;
    cdMsDisplay.textContent = formatted.ms;
}, () => {
    // On Complete
    toggleCdControls(false);
    cdBtnStart.textContent = "Done";
});

function toggleCdControls(running) {
    if (running) {
        cdBtnStart.classList.add('hidden');
        cdBtnPause.classList.remove('hidden');
    } else {
        cdBtnStart.classList.remove('hidden');
        cdBtnPause.classList.add('hidden');
        if (countdown.getCurrentTime() > 0) {
            cdBtnStart.textContent = countdown.elapsed > 0 ? "Resume" : "Start";
        }
    }
}

cdBtnStart.addEventListener('click', () => {
    if (countdown.getCurrentTime() <= 0) return;
    countdown.start();
    toggleCdControls(true);
});

cdBtnPause.addEventListener('click', () => {
    countdown.pause();
    toggleCdControls(false);
});

document.getElementById('cd-clear').addEventListener('click', () => {
    countdown.pause();
    countdown.reset();
    showScreen('cdSetup');
});

// Init setup display
updateCdSetupDisplay();