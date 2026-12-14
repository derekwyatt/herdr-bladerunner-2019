# Blade Runner 2019

Herdr as a spinner's dashboard in the rain-black Los Angeles of *Blade Runner* (2019 in the
film): a flickering pink neon tube over a cyan police console, an Esper-style column of backlit
keys with sodium-orange rain falling beside it, your spaces as DISTRICTS, your agents as a NEXUS
REGISTRY of units, your tabs as numbered console keys, and a status bar of boxed neon digits.
Cyan on near-black, hot pink for what is yours and live, orange for what sleeps, red only where a
unit needs you. Barlow Semi Condensed for headings, Share Tech Mono for everything else.

![Blade Runner 2019](preview.png)

## What you see

The window has 16 px padding and 12 px gaps over a vertical gradient `#0d1322` to `#04050a`
(angle 180). The title bar is off (`titlebar: "none"`); the header carries the window buttons.
Every panel is a flat block with a 3 px `#22304a` border and 8 px corners (the two rails, 1 px).
Palette in `colors`: accent `#3ee8ff`, background `#060912`, border `#22304a`, canvas `#0b0f1a`,
chrome, popover and surface `#05080f`, hover `#0a1a24`, input `#1b4a5a`, selected `#0b2a36`.
`ui_font` is Share Tech Mono; `terminal_padding` is 14 / 12.

- **Top row (104 px)**
  - **Plate (68 px, `#121826`, 1 px border)** (`bladerunner-frame`, `part: "plate"`): "LAPD" in pink
    `#ff2e88`, 10 px, pulsing in opacity (0.7 to 1), a short rule, and the origami unicorn head
    (60 x 60, foil `#8197b9` with a dark shadow offset down-right and a pale `#c4d3ea` edge
    up-left so it stands off the plate).
  - **Header (rest of the row, `#05080f`, padding 8 / 14)** (`bladerunner-header`), three lines:
    1. A neon tube 6 px high, pink `#c8306f`, flickering now and then, with a 34 px
       sodium-orange `#ff9e4a` tail.
    2. A sign box (300 x 26, `#1a0711`, 1 px `#c8306f` border, `#ff8fc0` Barlow semibold 16 px)
       with the space's name in capitals; then SECTOR (the space's machine, or THIS COMPUTER) and
       UNITS (the tab count, two digits) as small cyan fields; then the ident box on the right:
       VOIGHT-KAMPFF over HERDR LAYOUT, and a pulsing pink eye mark (48 x 18). When the window
       has buttons: MIN, MAX (RESTORE) and ✕.
    3. The key row, 26 px keys with a 1 px border, cyan `#2fb3cc` on `#05080f`, lit ones filled
       `#3ee8ff` with ink `#12030a`: `◧ DISTRICTS`, `◧ UNITS`, then the tabs as keys labelled
       `01 CLAUDE CODE` (number, then the name in capitals), a `+` key, a dashed rule, then FILES,
       CHANGES, MARKDOWN, SKILLSGATE, TIMELINE and STACK.
- **Left rail, KEYS (68 px, `#121826`)** (`bladerunner-frame`, `part: "keys"`): 46 x 42 px backlit
  keys, off `#0b2a36` with `#4fb8cc` text, lit `#3ee8ff` with ink `#021219`, a 2 px `#060a12`
  edge: `TRACK →`, `TRACK ↓`, `EN-HANCE`, a rule, `FILES`, `DIFF`, `MD`, `CMD`. Below them a dark
  rain window (46 px wide, runs the rest of the height, 1 px `#22304a` border, `#070b14`):
  six columns of falling drops in five oranges (`#5c2a0c`, `#9a4a12`, `#d8681a`, `#ff9a3c`,
  `#ffc47a`), each drop's shade drifting as it falls. At the foot a `SET` key (`SET *` when an
  app update is ready).
- **Sidebar (300 px, 200 to 480, drag its edge)**, a column of two blocks:
  - **DISTRICTS (weight 1.15, min 140, `#0c0704`)** (`bladerunner-spaces`): the title in Barlow
    19 px bold, "3 ACTIVE · 1 MACHINE" beneath, a `+` key, a rule. Each space is a card with a
    round mark, its name in Barlow 16 px bold capitals and a two-digit number, in sodium orange
    `#ffa64d` on `#0c0704`; the active card has a 2 px `#ffa64d` border and a filled mark, the
    others a 1 px `#4a2c14` border. A second line shows only what is unusual about the space's
    repo: repo and branch (not main or master, nothing the name already says), `↑n` ahead in
    orange, `↓n` behind in red `#ff3b6b`. Worktrees nest under their repo's space with `├─` and
    `└─`. Once a machine other than this computer is known, a header per machine (name, state, `+`,
    `(-)`/`(+)` fold) groups the cards.
  - **NEXUS REGISTRY (weight 1, min 140, `#05080f`)** (`bladerunner-agents`): see the next
    section; one list of agents.
- **Centre, the terminals**: each pane has a 32 px header (`bladerunner-pane`, always shown, on top),
  pane border 2 px `#22304a`, focus border 2 px `#d8387a`, radius 8, gap 10, terminal colours from
  the theme `background`. A single pane in a tab still shows its header (`lone: true`). Header:
  the program (or the pane's own name) in capitals, the folder as `~/...`, a rule, the status word
  (WORKING, AWAITING RESPONSE, COMPLETE, IDLE), and the keys FULL, ENHANCE, ✕.
- **Side panel (hidden until opened, 368 px, min 280; Markdown 640 px)**: `#05080f`, 3 px border,
  padding 6, over Herdr's Files, Changes or the Markdown mod.
- **SKILLSGATE panel (400 px, 380 to 720)**: the skillsgate mod, a column of its own beside the
  side panel.
- **Right monitor (hidden, 300 px, 200 to 480)**: a second NEXUS REGISTRY, shown only when
  docking is "split" (see How it behaves).
- **Status row (60 px)**: the status bar (`bladerunner-status`, weight 1, `#05080f`, padding 0 / 14)
  and, to its right, the usage limits (`usage-limits`, weight 1.4, min 130).
  - Status bar, left to right: LOCAL TIME over the date (`10 DEC 2026`), a rule, then counters
    DISTRICTS, UNITS, WORKING, BLOCKED (cyan) and MACHINES (orange), each a label with two boxed
    digits (18 x 26, 1 px border, capped at 99); a palette button reading the bound key, as
    `CTRL+SHIFT+P COMMANDS`; and the clock `HH:MM` in pink digits with a slowly blinking colon.
- **Wake-up (first show per app run)**: `bladerunner-boot`, 6.8 s, see below.

## How it behaves

- **Agent status** is the same in four places:
  - Working: cyan; the tab shows a hatched bar (30 x 8) marching; the pane header says WORKING with
    a 40 x 10 marching hatch; the registry row has a hatched bar and the word WORKING.
  - Blocked: red `#ff3b6b`, pulsing; the tab turns red on `#3a0614` with `!`; the header says
    AWAITING RESPONSE; the registry row's bar is filled `#4a0618`; the BLOCKED counter turns red
    and pulses while above zero.
  - Done: a `✓` on the tab, COMPLETE in the header, a full bar in the registry.
  - Idle: dim cyan, IDLE, an empty bar.
- **NEXUS REGISTRY**: one list in two sections. ACTIVE rows (working, blocked, done) are pink
  `#ff6fb0` (blocked red, dimmed text `#b8487e`) and have a second line with the status bar and
  word. DORMANT UNITS (idle agents) sit under their own heading in orange `#ff9e4a` with no status
  line. A third heading, RETIRE, takes idle agents running an out-of-date Claude Code (the ones
  claude-restart restarts next). A row: a 14 px status box (`!`, `✓`, `✕`), the name in capitals
  (space, `/` tab when the row has no space header above it), a `[MACHINE]` tag for agents on
  another machine (initials, `[VK]`, when rows are tight), a fold chevron when it has sub-agents,
  and the time since its state changed (`<1m`, `5m`, `2h`, `1d`); hovering swaps the time for a pin
  key. Pinned agents come first. The sort key beside the title switches Priority (sections NEEDS
  YOU, DONE, WORKING, IDLE, with counts) and Grouped by sector (a header per space). A done agent
  you have looked at stays in Done until you leave it. A click focuses its pane; a click on a
  sub-agent row peeks at it. When the sidebar is narrower than 160 px it becomes a rail: numbers
  and one mark per agent, and a `»` key to widen.
- **Blocked agent**: a Voight-Kampff card (`bladerunner-alert`) floats at the top centre of the
  work area: 560 px, `#12030a`, 2 px `#ff2e88` border, a pulsing eye, "RESPONSE REQUIRED",
  `SPACE/PROGRAM AWAITING RESPONSE` in Barlow 20 px, and an OPEN key (cyan) that focuses the
  first blocked agent's pane. The note under it reads OPEN FOCUSES THE UNIT, or "N UNITS BLOCKED ·
  OPEN GOES TO THE FIRST". It shows nothing while no agent is blocked.
- **First show per app run** (not per reload): the plate starts the wake-up, a full-window dialog.
  0.0 to 0.8 s the plate's unicorn flickers on in the dark; to 2.8 s the title card, "HERDR" over
  "DECEMBER, 2026" (this month and year) in thin red `#e0303a` capitals; to 5.0 s a cyan eye
  and "VOIGHT-KAMPFF BASELINE · CALIBRATING" typed in with a pink bar sliding; to 6.8 s
  "BASELINE NOMINAL", the time, SECTOR THIS COMPUTER, MACHINES, and the checklist "RESTORING n
  DISTRICTS", "REATTACHING n UNITS", "OPENING LAYOUT BLADE RUNNER 2019". Then it closes. A click
  skips it.
- **Header**: click a tab key to show it, drag to reorder, double-click to rename, right-click for
  the tab menu, scroll the header to switch tabs. `+` opens Herdr's new-tab menu. A tab with a
  number for a name shows its program's name. A zoomed tab reads `NAME (ZOOM)`. FILES, CHANGES and
  MARKDOWN open the side panel at 368 / 368 / 640 px or close it when it already shows that panel;
  each space remembers which panel it had open and at what width. SKILLSGATE toggles its column.
  TIMELINE opens or closes the Timeline pane beside the focused one (lit while one is open).
  ◧ DISTRICTS and ◧ UNITS fold the spaces and the agents away. STACK flips the docking between
  stacked (spaces over agents in the left column; default) and split (agents in the right monitor
  column, the UNITS key moving to the far right as `UNITS ◨`); switching also shows the agents.
- **Keys rail**: TRACK → and TRACK ↓ split the focused pane right and down. EN-HANCE zooms the
  focused pane (lit and reading PULL BACK while zoomed). FILES, DIFF and MD toggle the side panel
  like the header keys (lit while shown). CMD opens the command palette (the `palette` option picks
  Herdr's or palette-nav). SET opens Herdr's settings.
- **Pane header**: the focused pane's program sits on a hot-pink sign (`#1a0711`, `#ff8fc0`,
  with `⌜ ⌟` brackets); others are cyan on black. A click anywhere on it focuses the pane. FULL
  (EXIT FULL) focuses the pane and toggles fullscreen; ENHANCE (PULL BACK) zooms it; ✕ closes it.
  The keys stay until the pane is 240 px wide or less; the name and folder truncate first.
- **Status bar**: the palette button opens Herdr's palette, or palette-nav if chosen in Settings >
  Look. Counts update live.
- **Keys** (`keys.json`): Ctrl+Shift+M Markdown, Ctrl+Shift+B DISTRICTS, Ctrl+Shift+A UNITS,
  Ctrl+Shift+D docking (all four this layout only, `layout:BladeRunner-2019`); F11 fullscreen,
  Ctrl+Shift+Y previous space (space-swap), Alt+Shift+M Timeline (global).
- **Unfocused window**: everything dims except the terminals and a shown Markdown panel
  (`focus-dim`).
- **Settings > Look** has this layout's options: which Markdown mod the panel shows
  (md-review, or markdown-panel), which palette the palette button opens (Herdr's, or
  palette-nav), and switches for usage limits, the SKILLSGATE key, the TIMELINE key and the Claude
  restart pill. All default to md-review, Herdr's palette and on.

## Built from

- Layout `layouts/BladeRunner-2019.json`: root column (padding 16, gap 12; `ui_font` Share Tech
  Mono; `link_handlers: ["link-router"]`) → `top` row (104 px: `plate` 68 px, `tabs` weight 1 →
  `bladerunner-header`, `window_drag` on both) → `middle` row (weight 1) → `status-row` (60 px:
  `status` → `bladerunner-status`, `usage-limits`, hidden until the option shows it).
  `middle` holds `keys` (68 px → `bladerunner-frame` `part: "keys"`), `sidebar` column (`spaces` →
  `bladerunner-spaces`, `agents` → `bladerunner-agents`), `work-body` row, and `monitor` column
  (hidden, `agents-right` → `bladerunner-agents`). `work-body` holds `main` (the tab block with
  the pane header `bladerunner-pane`, 32 px, `reveal: "always"`), `panel` (hidden; column over the
  `panel-body` stack: `files`, `changes`, `markdown` → md-review, `markdown-local` → markdown-panel,
  hidden; `active: "files"`) and `skillsgate-panel` (column → `skillsgate`); its floating block
  `alert` → `bladerunner-alert` (edge top, align center). Root floats: `focus-dim`, `space-swap`,
  `fullscreen`, `claude-restart` (`props.look: "bladerunner"`: pink on `#12030a`, edge `#c8306f`).
- `usage-limits` props: `look: "bladerunner"`, `scale: 1.4`, `panelScale: 1.82`.
- Options (root `options`): `markdown` (choice; its `set` shows one Markdown block and hides the
  other), `palette` (choice, read by `bladerunner-status`), `usage_limits` (switch; its `set` shows or
  hides `usage-limits`), `skillsgate` and `timeline` (switches read by `bladerunner-header`),
  `claude_restart` (switch read by claude-restart). The header also reads `markdown` to choose
  which Markdown block its MARKDOWN key and Ctrl+Shift+M show.
- Own mods (each a folder under `mods/`, `place: "none"`): `bladerunner-frame` (plate and keys;
  `unicorn.svg`, `mark.svg` the Voight-Kampff eye mark, `eye.svg` the large eye for the wake-up;
  fonts Barlow Semi Condensed Medium, SemiBold and Bold, and Share Tech Mono, in `fonts/`, both
  SIL OFL 1.1, licence files beside them), `bladerunner-header` (with `tabdrag.js`),
  `bladerunner-spaces` (with `reorder.js`), `bladerunner-agents`, `bladerunner-pane`,
  `bladerunner-status`, `bladerunner-alert`, `bladerunner-boot`, `focus-dim`, `fullscreen`,
  `space-swap`, `claude-restart` (`helper.sh`, `rotate.svg`), `timeline-toggle`, `link-router`.
- Other people's mods, shipped unchanged except `over9k-prompts`' `place`: `md-review`
  ([h0ru5/herdr-md-review](https://github.com/h0ru5/herdr-md-review), Apache-2.0),
  `over9k-prompts` (herunan's [herdr-over9k](https://github.com/herunan/herdr-over9k)
  `over9k-timeline`, MIT; `mod.json` `place` is `"none"` rather than upstream's `"right"`, so
  installing it does not dock it; the TIMELINE key opens it), `usage-limits`
  ([nozikov/herdr-usage-limits](https://github.com/nozikov/herdr-usage-limits), MIT), `skillsgate`
  ([skillsgate/skillsgate](https://github.com/skillsgate/skillsgate), `herdr/skillsgate`, MIT).
- Herdr's own mods it uses: `files` and `changes` (side panel), `menu` (tab and space
  right-click), `new-menu` (the header's `+`), and the `workspace-chrome` icons (the registry's
  chevrons, pins and sort key).
- `herdr` functions: `spaces`, `agents`, `terminals`, `panes`, `focused`, `layout`, `layoutOptions`,
  `machines`, `run`, `openOverlay`, `closeOverlay`, `exec`, `hc`, `watchFolder`, `shared` /
  `setShared`, `setAgentOrder`, `window`, `settings`, `updates`, `keys`, `theme`, `home`,
  `nextCommand`. Commands: `layout.select`, `layout.show`, `layout.hide`, `layout.toggle`,
  `layout.resize`, `mod.open`, `app.palette`, `app.settings`, `overlay.close`, `pane.split`,
  `pane.zoom`, `pane.close`, `pane.focus`, `fullscreen.toggle`, `tab.select`, `tab.move`,
  `tab.rename`, `tab.prev`, `tab.next`, `space.select`, `space.move`, `space.new`,
  `terminal.pin`, `terminal.peek`, `window.minimize`, `window.maximize`, `window.close`.
- Programs: `bladerunner-spaces` runs `git` (status, rev-parse) for the repo line and `hc machine
  ls`; claude-restart runs `sh` and its `helper.sh`; link-router runs `sh` and the system opener;
  usage-limits, over9k-prompts and md-review run their own helper scripts.
- Art: `unicorn.svg`, `mark.svg`, `eye.svg` (all original, tinted by the mods; the unicorn's facets are
  white at different opacities so one tint gives its folds light and shade).
- Install: `tools/install.sh` copies the mods, layout and keys into a Herdr home (stages new mod
  folders beside the home and moves each in whole).

## Watch out

- Questions (the `questions` mod, its own project: herdr-questions): the QUESTIONS key after the Timeline key
  toggles its window (`mod.open {name: "questions"}`, also Ctrl+Shift+Q), lights while shared
  `questions.shown` is true and shows the count from shared `questions.open`. A root float `questions`
  with `props.host` draws nothing and keeps that count current while the window is closed. The window
  takes this layout's look from the mod's own `LOOKS` table. The `questions` option (a switch) hides the
  key and stops the host; the float names the mod, so switch it off, never remove it. It runs `sh` and
  `python3`. Nothing is captured until the person presses Set up in the window, which adds a Stop hook
  to Claude Code's `settings.json`; its auto-answer switch, off at first, makes one Haiku call per turn.
- A floating block whose mod is missing shows an error box, so `claude-restart` is not optional as
  a mod. Switch it off with the `claude_restart` option instead.
- A block whose mod is missing is fine only while it is hidden. That is why the two Markdown blocks
  are swapped by an option's `set` (the unused one stays hidden), and why `usage-limits`,
  `monitor` and `skillsgate-panel` start hidden.
- The SKILLSGATE and TIMELINE keys cannot tell that their mod is gone: if you delete skillsgate or
  the Timeline mods, switch the keys off in Settings > Look.
- `usage-limits` here is the upstream one, so it draws its own look: it ignores `props.look`, and
  nothing in it reads `scale` or `panelScale`. Only `hiddenWindows` is read (it hides the
  Fable weekly window of Claude).
- The rail (bladerunner-frame) and the status bar each carry their own copy of the palette toggle;
  both follow the `palette` option. With palette-nav, a press while it is open closes it (judged by
  `shared("palette-nav.alive")` being under 700 ms old).
- Install mod folders whole: a mod folder Herdr sees before its `mod.json` gets docked into the
  shown layout. Use `tools/install.sh`.
- The window decides `terminal_padding` and `terminal_opacity`; overlay layouts ignore their own.
- The spaces and agents lists measure their sidebar: below 160 px wide they switch to a rail.
- `bladerunner-spaces` reorders spaces itself so that worktrees sit under their main checkout
  (`space.move`); it is not a free ordering.
- The wake-up reads the plate's place (left 20, top 50) to put the unicorn where the real one is:
  change the plate or the root padding and it is off. It is skipped on a reload; an app restart
  plays it again.
- On Windows with WSL, `appHome()` is a Windows path: the mods that run scripts convert it to
  `/mnt/c/...` (see claude-restart and link-router).
- The wake-up's date line reads the month and year of the day it plays.

## Done when

- `herdr-app check` passes for every folder in `mods/`.
- Switching to BladeRunner-2019 shows the plate with its unicorn, the pink tube and the header with
  the tabs, the KEYS rail with rain falling, DISTRICTS over NEXUS REGISTRY, the terminals with
  32 px headers, and the status bar with usage limits; `herdr-app status` lists no errors.
- The tab for the shown pane is filled cyan; a working agent's tab shows a marching hatch; a done
  one shows ✓.
- MARKDOWN (or Ctrl+Shift+M, or the rail's MD) opens the side panel at 640 px with md-review; the
  key again closes it. FILES and CHANGES open it at 368 px.
- Ctrl+Shift+B and Ctrl+Shift+A fold DISTRICTS and the agents; Ctrl+Shift+D (or STACK) moves the
  agents to the right column and back.
- With the usage-limits mod deleted, the layout still loads with no errors and the bottom-right
  block stays hidden; with the `markdown` option on `markdown-panel` and md-review deleted, MARKDOWN
  opens markdown-panel instead.
- With the window unfocused, the terminals and the open Markdown panel stay lit and the rest dims.
- A blocked agent shows the RESPONSE REQUIRED card, the red pulsing tab and header, and a BLOCKED
  counter above zero; OPEN focuses it.
- The first show after starting the app plays the 6.8 s wake-up; a click skips it.
