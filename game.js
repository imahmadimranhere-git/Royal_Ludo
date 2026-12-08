/**
 * Royal Ludo Arena — Core Game Engine & State Machine
 * SDLC Implementation Phase Artifact
 */

const PLAYER_CONFIGS = [
  { id: 'red', label: 'Red', hex: '#ef4444', startIdx: 0 },
  { id: 'green', label: 'Green', hex: '#10b981', startIdx: 13 },
  { id: 'yellow', label: 'Yellow', hex: '#f59e0b', startIdx: 26 },
  { id: 'blue', label: 'Blue', hex: '#3b82f6', startIdx: 39 }
];

// 52-Square Outer Clockwise Track Coordinates [row, col] (0-indexed 15x15)
const MAIN_TRACK = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0], [6, 0]
];

// 8 Safe Star Indices on MAIN_TRACK
const SAFE_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

// Color-Specific Home Stretch Coordinates (steps 51..55, step 56 = Center Home)
const HOME_STRETCHES = {
  red: [
    [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]
  ],
  green: [
    [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]
  ],
  yellow: [
    [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]
  ],
  blue: [
    [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]
  ]
};

// Home Yard Base Coordinates for 4 Tokens per Color
const YARD_SPOTS = {
  red: [[2, 2], [2, 3], [3, 2], [3, 3]],
  green: [[2, 11], [2, 12], [3, 11], [3, 12]],
  yellow: [[11, 11], [11, 12], [12, 11], [12, 12]],
  blue: [[11, 2], [11, 3], [12, 2], [12, 3]]
};

// Web Audio Synthesizer for Sound Effects (Zero external MP3 dependencies)
class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }
  play(type) {
    if (!this.enabled) return;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      const now = this.ctx.currentTime;
      if (type === 'dice') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.12);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
      } else if (type === 'step') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (type === 'capture') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);
        osc.start(now);
        osc.stop(now + 0.32);
      } else if (type === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.12);
        osc.frequency.setValueAtTime(783.99, now + 0.24);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
      }
    } catch (e) {}
  }
}

const sfx = new SoundFX();

// Game State Object
const gameState = {
  playerCount: 2,
  players: [], // { id, label, name, isAI, hex, startIdx, tokens: [-1, -1, -1, -1], finished: false, rank: null }
  currentTurnIdx: 0,
  diceValue: null,
  consecutiveSixes: 0,
  phase: 'WAITING_ROLL', // WAITING_ROLL | ROLLING | SELECTING_TOKEN | ANIMATING | GAME_OVER
  movableTokenIndices: [],
  rankings: [],
  turnCount: 0
};

// Initialize Lobby UI
function initLobby() {
  renderPlayerSetupCards(2);

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const count = parseInt(btn.dataset.players, 10);
      gameState.playerCount = count;
      renderPlayerSetupCards(count);
    });
  });

  document.getElementById('startMatchBtn').addEventListener('click', startNewMatch);
  document.getElementById('rollDiceBtn').addEventListener('click', handleRollDice);
  document.getElementById('quitMatchBtn').addEventListener('click', () => {
    document.getElementById('gameArena').classList.add('hidden');
    document.getElementById('lobbyScreen').classList.remove('hidden');
  });
  document.getElementById('playAgainBtn').addEventListener('click', () => {
    document.getElementById('victoryModal').classList.add('hidden');
    document.getElementById('gameArena').classList.add('hidden');
    document.getElementById('lobbyScreen').classList.remove('hidden');
  });

  // Modals & Sound
  document.getElementById('rulesModalBtn').addEventListener('click', () => {
    document.getElementById('rulesModal').classList.remove('hidden');
  });
  document.getElementById('leaderboardBtn').addEventListener('click', openLeaderboard);
  document.querySelectorAll('.close-modal').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.add('hidden');
    });
  });

  document.getElementById('soundToggleBtn').addEventListener('click', (e) => {
    sfx.enabled = !sfx.enabled;
    e.currentTarget.innerHTML = sfx.enabled
      ? '<i class="fa-solid fa-volume-high"></i>'
      : '<i class="fa-solid fa-volume-xmark"></i>';
  });

  // Spacebar shortcut for rolling dice
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !document.getElementById('gameArena').classList.contains('hidden')) {
      const current = gameState.players[gameState.currentTurnIdx];
      if (gameState.phase === 'WAITING_ROLL' && current && !current.isAI) {
        e.preventDefault();
        handleRollDice();
      }
    }
  });
}

function renderPlayerSetupCards(count) {
  const grid = document.getElementById('playersSetupGrid');
  // For 2 players, use opposite diagonal corners (Red & Yellow)
  const activeIndices = count === 2 ? [0, 2] : count === 3 ? [0, 1, 2] : [0, 1, 2, 3];

  grid.innerHTML = PLAYER_CONFIGS.map((cfg, idx) => {
    const isActive = activeIndices.includes(idx);
    const defaultAI = idx !== 0; // Player 1 Human, others AI by default
    return `
      <div class="player-config-card ${isActive ? '' : 'disabled'}" data-slot="${idx}">
        <div class="color-swatch" style="background: ${cfg.hex};">
          <i class="fa-solid fa-chess-pawn"></i>
        </div>
        <div class="player-inputs">
          <input type="text" id="pName_${idx}" value="${cfg.label} ${idx === 0 ? 'Commander' : 'Bot'}" placeholder="Enter player name" />
          <select id="pType_${idx}">
            <option value="human" ${!defaultAI ? 'selected' : ''}>Human Player</option>
            <option value="ai" ${defaultAI ? 'selected' : ''}>Smart AI Bot</option>
          </select>
        </div>
      </div>
    `;
  }).join('');
}

function startNewMatch() {
  const count = gameState.playerCount;
  const activeIndices = count === 2 ? [0, 2] : count === 3 ? [0, 1, 2] : [0, 1, 2, 3];

  gameState.players = activeIndices.map((idx) => {
    const cfg = PLAYER_CONFIGS[idx];
    const nameInput = document.getElementById(`pName_${idx}`).value.trim() || `${cfg.label} Player`;
    const isAI = document.getElementById(`pType_${idx}`).value === 'ai';
    return {
      ...cfg,
      name: nameInput,
      isAI,
      tokens: [-1, -1, -1, -1], // -1 = in yard, 0..50 = outer track, 51..55 = home stretch, 56 = finished
      finished: false,
      rank: null
    };
  });

  gameState.currentTurnIdx = 0;
  gameState.diceValue = null;
  gameState.consecutiveSixes = 0;
  gameState.phase = 'WAITING_ROLL';
  gameState.movableTokenIndices = [];
  gameState.rankings = [];
  gameState.turnCount = 0;

  document.getElementById('lobbyScreen').classList.add('hidden');
  document.getElementById('gameArena').classList.remove('hidden');
  document.getElementById('eventLog').innerHTML = '';

  buildBoardGrid();
  renderAllTokens();
  updateTurnUI();
  logEvent('Match started! Roll a 6 to unlock a token from the Home Yard.');

  checkAITurn();
}

// Build 15x15 Board DOM
function buildBoardGrid() {
  const board = document.getElementById('ludoBoard');
  board.innerHTML = '';

  const trackCoordMap = new Map();
  MAIN_TRACK.forEach(([r, c], idx) => trackCoordMap.set(`${r},${c}`, idx));

  const homeStretchMap = new Map();
  Object.entries(HOME_STRETCHES).forEach(([color, coords]) => {
    coords.slice(0, 5).forEach(([r, c]) => homeStretchMap.set(`${r},${c}`, color));
  });

  const yardSlotMap = new Map();
  Object.entries(YARD_SPOTS).forEach(([color, spots]) => {
    spots.forEach(([r, c]) => yardSlotMap.set(`${r},${c}`, color));
  });

  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.rc = `${r},${c}`;

      // Center 3x3 Home Goal
      if (r >= 6 && r <= 8 && c >= 6 && c <= 8) {
        if (r === 7 && c === 7) cell.classList.add('center-home');
        else cell.style.border = 'none';
      }
      // 4 Corner Yards
      else if (r < 6 && c < 6) {
        styleYardCell(cell, r, c, 0, 0, 'red', yardSlotMap);
      } else if (r < 6 && c > 8) {
        styleYardCell(cell, r, c, 0, 9, 'green', yardSlotMap);
      } else if (r > 8 && c > 8) {
        styleYardCell(cell, r, c, 9, 9, 'yellow', yardSlotMap);
      } else if (r > 8 && c < 6) {
        styleYardCell(cell, r, c, 9, 0, 'blue', yardSlotMap);
      }
      // Track & Home Stretches
      else {
        const key = `${r},${c}`;
        if (homeStretchMap.has(key)) {
          cell.classList.add(`track-${homeStretchMap.get(key)}`);
        } else if (trackCoordMap.has(key)) {
          const tIdx = trackCoordMap.get(key);
          if (tIdx === 0) cell.classList.add('track-red');
          if (tIdx === 13) cell.classList.add('track-green');
          if (tIdx === 26) cell.classList.add('track-yellow');
          if (tIdx === 39) cell.classList.add('track-blue');
          if (SAFE_INDICES.has(tIdx)) cell.classList.add('safe-star');
        }
      }

      board.appendChild(cell);
    }
  }
}

function styleYardCell(cell, r, c, startR, startC, color, yardSlotMap) {
  const lr = r - startR;
  const lc = c - startC;
  if (lr === 0 || lr === 5 || lc === 0 || lc === 5) {
    cell.classList.add(`yard-${color}`);
  } else if (yardSlotMap.has(`${r},${c}`)) {
    cell.classList.add('yard-slot', `slot-${color}`);
  } else {
    cell.classList.add('yard-inner');
  }
}

// Render Tokens onto their Current Grid Coordinates
function renderAllTokens() {
  document.querySelectorAll('.token').forEach((t) => t.remove());
  document.querySelectorAll('.cell.multi-token').forEach((c) => c.classList.remove('multi-token'));

  const currentPlayer = gameState.players[gameState.currentTurnIdx];

  gameState.players.forEach((player) => {
    player.tokens.forEach((step, tokenIdx) => {
      const [r, c] = getTokenBoardCoord(player, step, tokenIdx);
      const cell = document.querySelector(`.cell[data-rc="${r},${c}"]`);
      if (!cell) return;

      const tokenEl = document.createElement('div');
      tokenEl.className = `token ${player.id}`;
      tokenEl.title = `${player.name} — Token #${tokenIdx + 1}`;

      if (
        gameState.phase === 'SELECTING_TOKEN' &&
        player.id === currentPlayer.id &&
        gameState.movableTokenIndices.includes(tokenIdx)
      ) {
        tokenEl.classList.add('movable');
        tokenEl.addEventListener('click', () => executeTokenMove(tokenIdx));
      }

      cell.appendChild(tokenEl);
      if (cell.querySelectorAll('.token').length > 1) {
        cell.classList.add('multi-token');
      }
    });
  });

  updateStandingsUI();
}

function getTokenBoardCoord(player, step, tokenIdx) {
  if (step === -1) {
    return YARD_SPOTS[player.id][tokenIdx];
  }
  if (step >= 0 && step <= 50) {
    const globalIdx = (player.startIdx + step) % 52;
    return MAIN_TRACK[globalIdx];
  }
  const homeIdx = Math.min(step - 51, 5);
  return HOME_STRETCHES[player.id][homeIdx];
}

// Dice Rolling Logic
function handleRollDice() {
  if (gameState.phase !== 'WAITING_ROLL') return;

  gameState.phase = 'ROLLING';
  document.getElementById('rollDiceBtn').disabled = true;
  const cube = document.getElementById('diceCube');
  cube.classList.add('rolling');
  sfx.play('dice');

  setTimeout(() => {
    cube.classList.remove('rolling');
    const rolled = Math.floor(Math.random() * 6) + 1;
    gameState.diceValue = rolled;
    gameState.turnCount++;
    orientDiceCube(rolled);

    const player = gameState.players[gameState.currentTurnIdx];
    logEvent(`${player.name} rolled a ${rolled}!`);

    if (rolled === 6) {
      gameState.consecutiveSixes++;
      if (gameState.consecutiveSixes >= 3) {
        logEvent(`Three consecutive 6s! ${player.name}'s turn is forfeited.`);
        gameState.consecutiveSixes = 0;
        setTimeout(() => advanceToNextPlayer(), 850);
        return;
      }
    } else {
      gameState.consecutiveSixes = 0;
    }

    updateTurnUI();
    evaluateMovableTokens();
  }, 520);
}

function orientDiceCube(val) {
  const rotations = {
    1: 'rotateX(0deg) rotateY(0deg)',
    2: 'rotateX(0deg) rotateY(-90deg)',
    3: 'rotateX(-90deg) rotateY(0deg)',
    4: 'rotateX(90deg) rotateY(0deg)',
    5: 'rotateX(0deg) rotateY(90deg)',
    6: 'rotateX(0deg) rotateY(180deg)'
  };
  document.getElementById('diceCube').style.transform = rotations[val];
}

function evaluateMovableTokens() {
  const player = gameState.players[gameState.currentTurnIdx];
  const roll = gameState.diceValue;
  const movable = [];

  player.tokens.forEach((step, idx) => {
    if (step === -1 && roll === 6) {
      movable.push(idx);
    } else if (step >= 0 && step + roll <= 56) {
      movable.push(idx);
    }
  });

  gameState.movableTokenIndices = movable;

  if (movable.length === 0) {
    document.getElementById('dicePrompt').textContent = 'No valid moves available.';
    setTimeout(() => advanceToNextPlayer(), 850);
    return;
  }

  // Auto-move if only 1 logical option exists (or if AI is playing)
  if (player.isAI) {
    gameState.phase = 'SELECTING_TOKEN';
    renderAllTokens();
    const chosenIdx = chooseBestAIMove(player, movable, roll);
    setTimeout(() => executeTokenMove(chosenIdx), 600);
  } else if (movable.length === 1) {
    setTimeout(() => executeTokenMove(movable[0]), 380);
  } else {
    gameState.phase = 'SELECTING_TOKEN';
    document.getElementById('dicePrompt').textContent = 'Select a glowing token to move';
    renderAllTokens();
  }
}

// Heuristic AI Bot Decision Engine
function chooseBestAIMove(player, movable, roll) {
  let bestIdx = movable[0];
  let bestScore = -999;

  movable.forEach((idx) => {
    const currentStep = player.tokens[idx];
    let score = 0;

    if (currentStep === -1 && roll === 6) {
      score += 85; // Deploy from yard
    } else {
      const nextStep = currentStep + roll;
      if (nextStep === 56) score += 120; // Reach home goal
      else if (nextStep > 50) score += 60; // Enter safe home stretch
      else {
        const nextGlobal = (player.startIdx + nextStep) % 52;
        if (SAFE_INDICES.has(nextGlobal)) score += 45;
        if (wouldCaptureOpponent(player, nextGlobal)) score += 140;
        score += nextStep * 0.5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  return bestIdx;
}

function wouldCaptureOpponent(activePlayer, targetGlobalIdx) {
  if (SAFE_INDICES.has(targetGlobalIdx)) return false;
  for (const other of gameState.players) {
    if (other.id === activePlayer.id) continue;
    for (const s of other.tokens) {
      if (s >= 0 && s <= 50 && (other.startIdx + s) % 52 === targetGlobalIdx) {
        return true;
      }
    }
  }
  return false;
}

// Step-by-Step Animated Token Movement
async function executeTokenMove(tokenIdx) {
  if (gameState.phase === 'ANIMATING') return;
  gameState.phase = 'ANIMATING';
  gameState.movableTokenIndices = [];

  const player = gameState.players[gameState.currentTurnIdx];
  const roll = gameState.diceValue;
  let bonusTurn = roll === 6;

  if (player.tokens[tokenIdx] === -1) {
    player.tokens[tokenIdx] = 0;
    sfx.play('step');
    renderAllTokens();
    logEvent(`${player.name} deployed Token #${tokenIdx + 1} onto the board!`);
  } else {
    for (let s = 0; s < roll; s++) {
      player.tokens[tokenIdx]++;
      sfx.play('step');
      renderAllTokens();
      await sleep(145);
    }
  }

  const finalStep = player.tokens[tokenIdx];

  // Check Home Goal Completion
  if (finalStep === 56) {
    bonusTurn = true;
    sfx.play('win');
    logEvent(`${player.name}'s Token #${tokenIdx + 1} reached the Royal Home!`);
  }

  // Check Opponent Capture on Outer Track
  if (finalStep >= 0 && finalStep <= 50) {
    const landedGlobal = (player.startIdx + finalStep) % 52;
    if (!SAFE_INDICES.has(landedGlobal)) {
      gameState.players.forEach((opp) => {
        if (opp.id === player.id) return;
        opp.tokens.forEach((oppStep, oppTokenIdx) => {
          if (oppStep >= 0 && oppStep <= 50) {
            const oppGlobal = (opp.startIdx + oppStep) % 52;
            if (oppGlobal === landedGlobal) {
              opp.tokens[oppTokenIdx] = -1;
              bonusTurn = true;
              sfx.play('capture');
              logEvent(`CAPTURE! ${player.name} sent ${opp.name}'s token back to Yard!`);
            }
          }
        });
      });
    }
  }

  renderAllTokens();

  // Check if Player Finished All 4 Tokens
  if (player.tokens.every((t) => t === 56) && !player.finished) {
    player.finished = true;
    player.rank = gameState.rankings.length + 1;
    gameState.rankings.push(player);
    logEvent(`${player.name} finished in Rank #${player.rank}!`);

    if (gameState.rankings.length >= gameState.players.length - 1) {
      concludeMatch();
      return;
    }
  }

  if (bonusTurn && !player.finished) {
    gameState.phase = 'WAITING_ROLL';
    document.getElementById('rollDiceBtn').disabled = player.isAI;
    document.getElementById('dicePrompt').textContent = 'Bonus Roll Earned! Roll again.';
    checkAITurn();
  } else {
    advanceToNextPlayer();
  }
}

function advanceToNextPlayer() {
  gameState.consecutiveSixes = 0;
  let attempts = 0;
  do {
    gameState.currentTurnIdx = (gameState.currentTurnIdx + 1) % gameState.players.length;
    attempts++;
  } while (gameState.players[gameState.currentTurnIdx].finished && attempts <= 4);

  gameState.phase = 'WAITING_ROLL';
  updateTurnUI();
  checkAITurn();
}

function checkAITurn() {
  const current = gameState.players[gameState.currentTurnIdx];
  if (current && current.isAI && gameState.phase === 'WAITING_ROLL') {
    document.getElementById('rollDiceBtn').disabled = true;
    document.getElementById('dicePrompt').textContent = `${current.name} (AI) is thinking...`;
    setTimeout(() => handleRollDice(), 750);
  }
}

function updateTurnUI() {
  const current = gameState.players[gameState.currentTurnIdx];
  const dot = document.getElementById('turnColorDot');
  dot.style.background = current.hex;
  dot.style.boxShadow = `0 0 15px ${current.hex}`;

  document.getElementById('currentTurnName').textContent = `${current.name} ${current.isAI ? '(AI)' : ''}`;
  document.getElementById('sixStreakBadge').textContent = `6s: ${gameState.consecutiveSixes}/3`;
  document.getElementById('rollDiceBtn').disabled = current.isAI || gameState.phase !== 'WAITING_ROLL';
  document.getElementById('dicePrompt').textContent = current.isAI
    ? `${current.name} is rolling...`
    : 'Click Roll Dice or press Spacebar';
}

function updateStandingsUI() {
  const list = document.getElementById('standingsList');
  list.innerHTML = gameState.players
    .map((p) => {
      const homeCount = p.tokens.filter((t) => t === 56).length;
      return `
        <div class="standing-row">
          <div class="standing-left">
            <span class="mini-dot" style="background: ${p.hex};"></span>
            <strong>${escapeHtml(p.name)}</strong>
          </div>
          <span>${homeCount}/4 Home</span>
        </div>
      `;
    })
    .join('');
}

async function concludeMatch() {
  gameState.phase = 'GAME_OVER';
  sfx.play('win');

  // Add remaining unfinished player as last rank
  gameState.players.forEach((p) => {
    if (!p.finished) {
      p.rank = gameState.rankings.length + 1;
      gameState.rankings.push(p);
    }
  });

  const winner = gameState.rankings[0];
  document.getElementById('winnerHeading').textContent = `${winner.name} Wins the Match!`;
  document.getElementById('podiumList').innerHTML = gameState.rankings
    .map(
      (p) => `
      <div class="standing-row">
        <span><strong>#${p.rank}</strong> ${escapeHtml(p.name)}</span>
        <span style="color: ${p.hex}; font-weight: 700;">${p.label}</span>
      </div>
    `
    )
    .join('');

  document.getElementById('victoryModal').classList.remove('hidden');

  // Persist Match Result to PHP Backend API (with LocalStorage fallback)
  const payload = {
    winner: winner.name,
    color: winner.label,
    playersCount: gameState.players.length,
    turns: gameState.turnCount,
    playedAt: new Date().toISOString()
  };

  saveLocalRecord(payload);
  try {
    await fetch('api/save_match.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    // Runs seamlessly even if opened without a PHP server
  }
}

async function openLeaderboard() {
  const modal = document.getElementById('leaderboardModal');
  const container = document.getElementById('leaderboardContent');
  modal.classList.remove('hidden');

  let records = [];
  try {
    const res = await fetch('api/get_leaderboard.php');
    if (res.ok) {
      const data = await res.json();
      records = data.records || [];
    }
  } catch (e) {
    records = JSON.parse(localStorage.getItem('royal_ludo_matches') || '[]');
  }

  if (!records.length) {
    container.innerHTML = '<p style="color: #94a3b8;">No matches recorded yet. Complete a game to enter the Hall of Fame!</p>';
    return;
  }

  container.innerHTML = `
    <table class="leaderboard-table">
      <thead>
        <tr>
          <th>Winner</th>
          <th>House</th>
          <th>Mode</th>
          <th>Turns</th>
        </tr>
      </thead>
      <tbody>
        ${records
          .slice(0, 10)
          .map(
            (r) => `
          <tr>
            <td><strong>${escapeHtml(r.winner)}</strong></td>
            <td>${escapeHtml(r.color)}</td>
            <td>${r.playersCount}P</td>
            <td>${r.turns}</td>
          </tr>
        `
          )
          .join('')}
      </tbody>
    </table>
  `;
}

function saveLocalRecord(record) {
  const existing = JSON.parse(localStorage.getItem('royal_ludo_matches') || '[]');
  existing.unshift(record);
  localStorage.setItem('royal_ludo_matches', JSON.stringify(existing.slice(0, 25)));
}

function logEvent(msg) {
  const ul = document.getElementById('eventLog');
  const li = document.createElement('li');
  li.textContent = msg;
  ul.prepend(li);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

initLobby();
