# Final Prompt - Stopwatch + Countdown App (Strict Reference Mode)

Act as a senior frontend developer specialized in HTML, CSS, and Vanilla JavaScript.

Your task is to generate a complete web application that replicates the core experience of an online stopwatch and countdown timer, following closely the provided references.

---

## References (MANDATORY)

1. Behavior and interaction flow:
https://www.online-stopwatch.com/

2. Countdown specific behavior:
https://www.online-stopwatch.com/countdown-timer/

3. Visual design reference (PRIMARY UI SOURCE):
res/stopwatch.png

IMPORTANT:

- The image `res/stopwatch.png` is the MAIN visual reference and must drive:
  - layout
  - proportions
  - spacing
  - borders
  - typography scale
  - button sizes

- The website is the MAIN behavioral reference:
  - navigation between screens
  - stopwatch behavior
  - countdown setup (keypad input)
  - countdown running flow

- This is NOT a generic timer app.
- This MUST resemble the real experience of the reference site.

---

## Technical Constraints

- Use only:
  - index.html
  - script.js
  - styles.css
- No frameworks
- No external libraries
- Vanilla JavaScript only
- Client-side only

---

## General Requirements

- Clean, modular, readable code
- Semantic HTML
- Separation of concerns (HTML / CSS / JS)
- Fully functional in browser
- No dead code
- No duplicated logic

---

## Application Flow (STRICT)

The application MUST replicate this flow:

### 1. Main Selector Screen

- Two large clickable areas:
  - Stopwatch (UP arrow, green)
  - Countdown (DOWN arrow, red)

- Layout:
  - Split screen or large centered blocks
  - Very large arrows (as in reference)
  - Minimal UI

---

### 2. Stopwatch Screen

#### UI
- Large rounded timer display
- Thick dark border
- Background similar to reference
- Format:
  HH:MM:SS
- Milliseconds smaller (bottom-right or secondary line)

#### Buttons:
- Start (green)
- Pause (gray)
- Clear (red)
- Back

#### Behavior:
- Start begins from 0
- Pause stops without reset
- Clear resets
- Back returns to menu

---

### 3. Countdown (STRICT TWO-PHASE FLOW)

---

### 3.1 Countdown Setup Screen (VERY IMPORTANT)

This must replicate the reference behavior:

#### UI:
- Large display at top
- Numeric keypad (0–9)
- Buttons:
  - Set (green)
  - Clear (neutral)
  - Back

#### Behavior:
- Input builds a digit buffer
- Max 6 digits
- Interpreted from right to left:

Rules:
- last 2 → seconds
- previous 2 → minutes
- previous 2 → hours

Examples:
- 5 → 00:00:05
- 50 → 00:00:50
- 123 → 00:01:23
- 1234 → 00:12:34
- 12345 → 01:23:45

- Clear resets input
- Set transitions to running screen
- Back returns to menu

---

### 3.2 Countdown Running Screen

#### UI:
- Same display style as stopwatch
- Buttons:
  - Start (green)
  - Pause (gray)
  - Clear (red)
  - Back

#### Behavior:
- Countdown decreases continuously
- Must use real time calculation (Date.now)
- Must NOT drift
- Must NEVER go negative
- Stops exactly at 00:00:00
- When finished:
  - stop automatically
  - optionally show message

---

## Design Requirements (STRICT)

The UI must strongly resemble `res/stopwatch.png`:

- Light gray background
- Thick black/dark borders
- Rounded containers
- Large bold numbers
- Oversized buttons
- High contrast colors:
  - Green (Start)
  - Red (Clear)
  - Gray (Pause / secondary)
- Centered layout
- Minimal UI noise

---

## Architecture Requirements

Use a state-based architecture:

States:
- menu
- stopwatch
- countdown-setup
- countdown-running

Also:
- no duplicated timers
- reuse logic where possible
- encapsulate timer behavior

---

## Timer Precision (MANDATORY)

- Do NOT rely only on setInterval
- Use Date.now() for accuracy
- Prevent drift
- Prevent multiple intervals running simultaneously

---

## Output

Generate ONLY:

1. index.html
2. styles.css
3. script.js

All code must be complete and ready to run.

Do NOT include explanations.
Only output code.