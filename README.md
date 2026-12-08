# Royal Ludo Arena — Full-Stack SDLC Project (HTML, CSS, JS, PHP)

## Folder Structure
```text
Royal_Ludo_SDLC_Project/
├── index.html                  # Main Game UI & Modals
├── style.css                   # Responsive Glassmorphic Theme & 15x15 Board Styling
├── game.js                     # Ludo Rules Engine, AI Bot & Web Audio Synthesizer
├── api/
│   ├── save_match.php          # PHP REST Endpoint to record completed matches
│   └── get_leaderboard.php     # PHP REST Endpoint to fetch Hall of Fame records
├── data/
│   └── matches.json            # JSON Data Store for Leaderboard
├── docs/
│   └── SDLC_Documentation.md   # Complete Planning, SRS, Architecture & Test Cases
├── design_artifacts/
│   └── Figma_UI_UX_Specs.md    # Design System, Wireframe Blueprint & UX Flows
└── README.md
```

## How to Run
1. **With PHP (Recommended — XAMPP, Laragon, or PHP CLI):**
   Open a terminal inside `Royal_Ludo_SDLC_Project` and run:
   ```bash
   php -S localhost:8000
   ```
   Then visit `http://localhost:8000` in your browser.
2. **Quick Preview (HTML/CSS/JS Only):**
   Double-click `index.html` to play immediately; leaderboard records automatically fall back to browser `localStorage` if PHP is not active.
