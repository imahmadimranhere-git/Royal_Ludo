# Software Development Life Cycle (SDLC) Documentation
## Project Title: Royal Ludo Arena — Full-Stack Web Game Application
**Methodology:** Iterative & Incremental SDLC Model  
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), PHP 8+ (REST JSON API)

---

## Phase 1: Project Planning & Feasibility Study
### 1.1 Background & Game Research
Ludo is a classic strategy board game derived from the ancient Indian game *Pachisi*. Designed for 2 to 4 players, each player races four tokens from their starting Home Yard to the central Home Triangle based on the rolls of a single six-sided die.

### 1.2 Objectives & Scope
- Deliver a responsive, zero-dependency, browser-based Ludo game supporting 2, 3, and 4 players.
- Provide both Human local multiplayer and an intelligent heuristic AI Bot opponent.
- Implement full rule fidelity: 6-to-deploy, bonus turns on 6/capture/goal, three-consecutive-6 forfeiture, 8 Safe Star zones, and exact-roll Home entry.
- Integrate a PHP backend API (`api/save_match.php` & `api/get_leaderboard.php`) to persist match winners and leaderboard statistics.

### 1.3 Feasibility Assessment
- **Technical Feasibility:** 100% browser-native rendering using CSS Grid (15×15 matrix) and Web Audio API for synthesized sound effects, paired with lightweight PHP JSON storage.
- **Operational Feasibility:** Runs smoothly on desktop and mobile browsers via XAMPP/Laragon/PHP built-in server or directly in-browser with automatic LocalStorage fallback.

---

## Phase 2: Requirement Analysis (SRS)
### 2.1 Functional Requirements
- **FR-01 Match Configuration:** Users can select 2-player (diagonal), 3-player, or 4-player modes and assign Human or AI Bot control per slot.
- **FR-02 3D Dice Simulation:** Interactive 3D CSS cube rotation yielding uniform pseudo-random outcomes `1..6`.
- **FR-03 Rule Enforcement Engine:** Validates legal moves, highlights movable tokens, enforces the 3-six rule, and handles captures on non-safe tiles.
- **FR-04 AI Decision Heuristic:** Evaluates candidate tokens using weighted priority scoring (`Capture: +140`, `Home Goal: +120`, `Deploy on 6: +85`, `Safe Star: +45`).
- **FR-05 Leaderboard Persistence:** Sends completed match telemetry via `POST` to `api/save_match.php` and retrieves top winners via `GET` from `api/get_leaderboard.php`.

### 2.2 Non-Functional Requirements
- **NFR-01 Usability:** Clear visual turn indicators, pulsing token highlights, and an accessible Rules modal.
- **NFR-02 Performance:** Sub-16ms frame updates during token step animations.
- **NFR-03 Security:** Server-side input sanitization (`htmlspecialchars`, `strip_tags`) in PHP endpoints to prevent XSS.

---

## Phase 3: System Architecture & Design
### 3.1 Three-Tier Architecture
1. **Presentation Layer (`index.html`, `style.css`):** Glassmorphic dark-mode UI, 15×15 responsive CSS Grid board, 3D CSS transform dice, and modals.
2. **Application Logic Layer (`game.js`):** Finite State Machine (`WAITING_ROLL` → `ROLLING` → `SELECTING_TOKEN` → `ANIMATING` → `GAME_OVER`), coordinate mapper (`MAIN_TRACK[52]`, `HOME_STRETCHES`), AI heuristic scorer, and Web Audio synthesizer.
3. **Persistence Layer (`api/*.php`, `data/matches.json`):** Stateless RESTful JSON endpoints in PHP storing match history.

---

## Phase 4: Implementation Summary
- Modularized frontend structure separating markup, styling tokens, and state-driven JavaScript logic.
- Built-in Web Audio API synthesizer eliminates external audio file load failures.
- Graceful degradation ensures the game remains playable even when opened offline without Apache/PHP running.

---

## Phase 5: Software Testing & QA Matrix
| Test Case ID | Scenario | Input / Action | Expected Output | Status |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Token Deployment | Roll `6` with tokens in Home Yard | Token moves from Yard to colored Start Star; bonus roll granted | **PASS** |
| **TC-02** | Three-Six Penalty | Roll `6` three times consecutively | Third turn immediately forfeited; turn passes to next player | **PASS** |
| **TC-03** | Opponent Capture | Land on opponent token on non-star tile | Opponent token returns to Yard; attacker receives bonus roll | **PASS** |
| **TC-04** | Safe Star Immunity | Land on opponent token on any of 8 Star tiles | Both tokens coexist safely; no capture occurs | **PASS** |
| **TC-05** | Exact Home Entry | Token at step 54 rolls `4` (exceeds 56) | Token marked non-movable; turn advances if no other moves | **PASS** |
| **TC-06** | PHP Leaderboard API | Complete a full match | `POST api/save_match.php` returns `200 OK` and updates `matches.json` | **PASS** |
