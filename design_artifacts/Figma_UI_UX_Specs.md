# Figma UI/UX Design Specifications & Wireframe Blueprint
## Project: Royal Ludo Arena

### 1. Design System & Color Tokens
- **Canvas Background:** `#0B1120` (Deep Midnight Slate)
- **Glass Card Surface:** `rgba(17, 24, 39, 0.85)` with `16px` backdrop blur & `1px solid rgba(148, 163, 184, 0.18)`
- **House Red:** `#EF4444` (Gradient to `#B91C1C`)
- **House Green:** `#10B981` (Gradient to `#047857`)
- **House Yellow:** `#F59E0B` (Gradient to `#B45309`)
- **House Blue:** `#3B82F6` (Gradient to `#1D4ED8`)
- **Accent Gold:** `#FBBF24`

### 2. Typography Scale
- **Display & Headings:** `Outfit` (700 Bold / 800 ExtraBold)
- **Body & Telemetry:** `Plus Jakarta Sans` (400 Regular / 600 SemiBold)

### 3. Screen Wireframe Architecture (ASCII Blueprint)
```text
+-----------------------------------------------------------------------------------+
| [Logo] Royal Ludo ARENA               [Rules & Mechanics] [Leaderboard] [Sound]   |
+-----------------------------------------------------------------------------------+
|  LEFT SIDEBAR (290px)       |       CENTER BOARD (15x15 GRID)     | RIGHT PANEL   |
| +-------------------------+ | +-----+-----+-----+---+-----+-----+ | +-----------+ |
| | CURRENT TURN            | | | RED YARD  |     |   | GREEN YARD| | | LIVE FEED | |
| | (•) Red Commander  6s:0 | | |  (o) (o)  | [ ] |[S]|  (o) (o)  | | |           | |
| +-------------------------+ | |  (o) (o)  | [ ] |[G]|  (o) (o)  | | | > Red     | |
| |      [ 3D DICE ]        | | +-----+-----+-----+---+-----+-----+ | |   rolled  | |
| |   [   Roll Dice   ]     | | | [S] [R] [R] [R] [R] | [ ] [ ] [ ] | | |   a 6!    | |
| +-------------------------+ | | [ ] [R] [HOME GOAL] | [Y] [Y] [ ] | | |           | |
| | MATCH STANDINGS         | | +-----+-----+-----+---+-----+-----+ | |           | |
| | • Red         1/4 Home  | | | BLUE YARD | [B] |   |YELLOW YARD| | |           | |
| | • Yellow Bot  0/4 Home  | | |  (o) (o)  | [S] |   |  (o) (o)  | | |           | |
| +-------------------------+ | +-----+-----+-----+---+-----+-----+ | +-----------+ |
+-----------------------------------------------------------------------------------+
```

### 4. UX Interaction & Accessibility Decisions
1. **Affordance & Visual Feedback:** Legal tokens pulse with a gold halo (`@keyframes pulseToken`) so players immediately recognize valid choices without guesswork.
2. **Reduced Friction:** When only one legal move exists, the engine auto-executes the move after a brief visual beat (`380ms`), accelerating game pacing.
3. **Keyboard Accessibility:** Pressing `Spacebar` triggers the dice roll during human turns.
