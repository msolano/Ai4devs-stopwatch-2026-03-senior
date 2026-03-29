const STATES = {
    MENU: "menu",
    STOPWATCH: "stopwatch",
    COUNTDOWN_SETUP: "countdown-setup",
    COUNTDOWN_RUNNING: "countdown-running"
  };
  
  let currentState = STATES.MENU;
  
  let stopwatchElapsedMs = 0;
  let countdownInitialMs = 0;
  let countdownRemainingMs = 0;
  let countdownInputBuffer = "";
  
  let stopwatchRunning = false;
  let countdownRunning = false;
  
  let stopwatchIntervalId = null;
  let countdownIntervalId = null;
  let stopwatchLastTick = 0;
  let countdownLastTick = 0;
  
  const menuScreen = document.getElementById("menuScreen");
  const stopwatchScreen = document.getElementById("stopwatchScreen");
  const countdownSetupScreen = document.getElementById("countdownSetupScreen");
  const countdownRunScreen = document.getElementById("countdownRunScreen");
  
  const goStopwatch = document.getElementById("goStopwatch");
  const goCountdown = document.getElementById("goCountdown");
  
  const stopwatchBackBtn = document.getElementById("stopwatchBackBtn");
  const stopwatchStartBtn = document.getElementById("stopwatchStartBtn");
  const stopwatchPauseBtn = document.getElementById("stopwatchPauseBtn");
  const stopwatchClearBtn = document.getElementById("stopwatchClearBtn");
  const stopwatchMainDisplay = document.getElementById("stopwatchMainDisplay");
  const stopwatchMsDisplay = document.getElementById("stopwatchMsDisplay");
  const stopwatchStatus = document.getElementById("stopwatchStatus");
  
  const countdownSetupBackBtn = document.getElementById("countdownSetupBackBtn");
  const countdownSetBtn = document.getElementById("countdownSetBtn");
  const countdownClearSetupBtn = document.getElementById("countdownClearSetupBtn");
  const countdownSetupMainDisplay = document.getElementById("countdownSetupMainDisplay");
  const countdownSetupStatus = document.getElementById("countdownSetupStatus");
  const keypad = document.getElementById("keypad");
  
  const countdownRunBackBtn = document.getElementById("countdownRunBackBtn");
  const countdownStartBtn = document.getElementById("countdownStartBtn");
  const countdownPauseBtn = document.getElementById("countdownPauseBtn");
  const countdownClearRunBtn = document.getElementById("countdownClearRunBtn");
  const countdownRunMainDisplay = document.getElementById("countdownRunMainDisplay");
  const countdownRunMsDisplay = document.getElementById("countdownRunMsDisplay");
  const countdownRunStatus = document.getElementById("countdownRunStatus");
  
  function pad(value, length = 2) {
    return String(value).padStart(length, "0");
  }
  
  function formatMilliseconds(totalMilliseconds) {
    const safeMs = Math.max(0, totalMilliseconds);
    const totalSeconds = Math.floor(safeMs / 1000);
    const milliseconds = safeMs % 1000;
  
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
  
    return {
      main: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
      ms: pad(milliseconds, 3)
    };
  }
  
  function bufferToMilliseconds(buffer) {
    const digits = buffer.replace(/\D/g, "").slice(-6);
    const padded = digits.padStart(6, "0");
  
    const hours = Number(padded.slice(0, 2));
    const minutes = Number(padded.slice(2, 4));
    const seconds = Number(padded.slice(4, 6));
  
    return ((hours * 60 * 60) + (minutes * 60) + seconds) * 1000;
  }
  
  function showScreen(state) {
    currentState = state;
  
    menuScreen.classList.toggle("active", state === STATES.MENU);
    stopwatchScreen.classList.toggle("active", state === STATES.STOPWATCH);
    countdownSetupScreen.classList.toggle("active", state === STATES.COUNTDOWN_SETUP);
    countdownRunScreen.classList.toggle("active", state === STATES.COUNTDOWN_RUNNING);
  
    menuScreen.setAttribute("aria-hidden", state !== STATES.MENU);
    stopwatchScreen.setAttribute("aria-hidden", state !== STATES.STOPWATCH);
    countdownSetupScreen.setAttribute("aria-hidden", state !== STATES.COUNTDOWN_SETUP);
    countdownRunScreen.setAttribute("aria-hidden", state !== STATES.COUNTDOWN_RUNNING);
  }
  
  function updateStopwatchDisplay() {
    const formatted = formatMilliseconds(stopwatchElapsedMs);
    stopwatchMainDisplay.textContent = formatted.main;
    stopwatchMsDisplay.textContent = formatted.ms;
  }
  
  function updateCountdownSetupDisplay() {
    const previewMs = bufferToMilliseconds(countdownInputBuffer);
    const formatted = formatMilliseconds(previewMs);
    countdownSetupMainDisplay.textContent = formatted.main;
  }
  
  function updateCountdownRunDisplay() {
    const formatted = formatMilliseconds(countdownRemainingMs);
    countdownRunMainDisplay.textContent = formatted.main;
    countdownRunMsDisplay.textContent = formatted.ms;
  }
  
  function setStopwatchStatus(message) {
    stopwatchStatus.textContent = message;
  }
  
  function setCountdownSetupStatus(message) {
    countdownSetupStatus.textContent = message;
  }
  
  function setCountdownRunStatus(message) {
    countdownRunStatus.textContent = message;
  }
  
  function clearStopwatchInterval() {
    if (stopwatchIntervalId !== null) {
      clearInterval(stopwatchIntervalId);
      stopwatchIntervalId = null;
    }
  }
  
  function clearCountdownInterval() {
    if (countdownIntervalId !== null) {
      clearInterval(countdownIntervalId);
      countdownIntervalId = null;
    }
  }
  
  function stopAllTimers() {
    clearStopwatchInterval();
    clearCountdownInterval();
    stopwatchRunning = false;
    countdownRunning = false;
  }
  
  function goToMenu() {
    stopAllTimers();
    setStopwatchStatus("");
    setCountdownSetupStatus("");
    setCountdownRunStatus("");
    showScreen(STATES.MENU);
  }
  
  function openStopwatch() {
    stopAllTimers();
    stopwatchElapsedMs = 0;
    updateStopwatchDisplay();
    setStopwatchStatus("");
    showScreen(STATES.STOPWATCH);
  }
  
  function openCountdownSetup() {
    stopAllTimers();
    countdownInputBuffer = "";
    countdownInitialMs = 0;
    countdownRemainingMs = 0;
    updateCountdownSetupDisplay();
    setCountdownSetupStatus("");
    showScreen(STATES.COUNTDOWN_SETUP);
  }
  
  function openCountdownRun() {
    stopAllTimers();
    countdownRemainingMs = countdownInitialMs;
    updateCountdownRunDisplay();
    setCountdownRunStatus("");
    showScreen(STATES.COUNTDOWN_RUNNING);
  }
  
  function startStopwatch() {
    if (stopwatchRunning) {
      return;
    }
  
    clearStopwatchInterval();
    stopwatchRunning = true;
    stopwatchLastTick = Date.now();
    setStopwatchStatus("");
  
    stopwatchIntervalId = setInterval(() => {
      const now = Date.now();
      const delta = now - stopwatchLastTick;
      stopwatchLastTick = now;
      stopwatchElapsedMs += delta;
      updateStopwatchDisplay();
    }, 10);
  }
  
  function pauseStopwatch() {
    if (!stopwatchRunning) {
      return;
    }
  
    clearStopwatchInterval();
    stopwatchRunning = false;
    setStopwatchStatus("Paused.");
  }
  
  function clearStopwatch() {
    clearStopwatchInterval();
    stopwatchRunning = false;
    stopwatchElapsedMs = 0;
    updateStopwatchDisplay();
    setStopwatchStatus("");
  }
  
  function appendCountdownDigit(digit) {
    if (!/^\d$/.test(digit)) {
      return;
    }
  
    if (countdownInputBuffer.length >= 6) {
      countdownInputBuffer = countdownInputBuffer.slice(1);
    }
  
    countdownInputBuffer += digit;
    updateCountdownSetupDisplay();
    setCountdownSetupStatus("");
  }
  
  function clearCountdownSetup() {
    countdownInputBuffer = "";
    updateCountdownSetupDisplay();
    setCountdownSetupStatus("");
  }
  
  function confirmCountdownSetup() {
    const configuredMs = bufferToMilliseconds(countdownInputBuffer);
  
    if (configuredMs <= 0) {
      setCountdownSetupStatus("Please enter a valid countdown time.");
      return;
    }
  
    countdownInitialMs = configuredMs;
    openCountdownRun();
  }
  
  function startCountdown() {
    if (countdownRunning) {
      return;
    }
  
    if (countdownRemainingMs <= 0) {
      countdownRemainingMs = countdownInitialMs;
    }
  
    if (countdownRemainingMs <= 0) {
      setCountdownRunStatus("Please configure a valid countdown first.");
      return;
    }
  
    clearCountdownInterval();
    countdownRunning = true;
    countdownLastTick = Date.now();
    setCountdownRunStatus("");
  
    countdownIntervalId = setInterval(() => {
      const now = Date.now();
      const delta = now - countdownLastTick;
      countdownLastTick = now;
  
      countdownRemainingMs -= delta;
  
      if (countdownRemainingMs <= 0) {
        countdownRemainingMs = 0;
        clearCountdownInterval();
        countdownRunning = false;
        setCountdownRunStatus("Countdown finished.");
      }
  
      updateCountdownRunDisplay();
    }, 10);
  }
  
  function pauseCountdown() {
    if (!countdownRunning) {
      return;
    }
  
    clearCountdownInterval();
    countdownRunning = false;
    setCountdownRunStatus("Paused.");
  }
  
  function clearCountdownRun() {
    clearCountdownInterval();
    countdownRunning = false;
    countdownRemainingMs = 0;
    countdownInitialMs = 0;
    countdownInputBuffer = "";
    updateCountdownRunDisplay();
    setCountdownRunStatus("");
    updateCountdownSetupDisplay();
    showScreen(STATES.COUNTDOWN_SETUP);
  }
  
  goStopwatch.addEventListener("click", openStopwatch);
  goCountdown.addEventListener("click", openCountdownSetup);
  
  stopwatchBackBtn.addEventListener("click", goToMenu);
  stopwatchStartBtn.addEventListener("click", startStopwatch);
  stopwatchPauseBtn.addEventListener("click", pauseStopwatch);
  stopwatchClearBtn.addEventListener("click", clearStopwatch);
  
  countdownSetupBackBtn.addEventListener("click", goToMenu);
  countdownClearSetupBtn.addEventListener("click", clearCountdownSetup);
  countdownSetBtn.addEventListener("click", confirmCountdownSetup);
  
  keypad.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }
  
    const digit = target.dataset.digit;
    if (digit) {
      appendCountdownDigit(digit);
    }
  });
  
  countdownRunBackBtn.addEventListener("click", goToMenu);
  countdownStartBtn.addEventListener("click", startCountdown);
  countdownPauseBtn.addEventListener("click", pauseCountdown);
  countdownClearRunBtn.addEventListener("click", clearCountdownRun);
  
  updateStopwatchDisplay();
  updateCountdownSetupDisplay();
  updateCountdownRunDisplay();
  showScreen(STATES.MENU);