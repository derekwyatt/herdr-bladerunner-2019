// Blade Runner console pieces for the `bladerunner` layout, chosen by props().part:
//   plate  the housing plate at the top left: an "LAPD" plate stamp over a folded-foil unicorn head
//          (local change: it replaced a flashing PWR lamp).
//          It also starts the wake-up sequence (bladerunner-boot) once per app run (not per reload).
//   keys   an Esper-style column of backlit keys beside the work area. They run real commands;
//          a lit key is on (zoomed = ENHANCE, panel shown) or always available (splits).
//          Under the keys, rain falls down a dark window the full height of the gap (native .frames,
//          no timers), in shades of orange that change as each drop falls (local change).
// Fonts: Share Tech Mono and Barlow Semi Condensed (SIL OFL 1.1) in ./fonts load for the
// whole layout. mark.svg / eye.svg: an original Voight-Kampff eye, tinted per screen.
// unicorn.svg: the origami unicorn head from bladerunner2-header, its viewBox shifted to centre it;
// its facets are white at different opacities, so one tint gives the folds their light and shade.

import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, run, panes, layout, openOverlay, updates, settings, shared, layoutOptions } from "herdr";
// Local: the palette is palette-nav (Herdr's palette with ctrl+n / ctrl+p), as ctrl+shift+p opens it.
// A press while it's open dismisses it (its heartbeat is fresh): don't open it again.
const openPalette = () => {
  // The layout's "palette" option: Herdr's own palette unless palette-nav is chosen.
  if (layoutOptions().palette !== "palette-nav") { run("app.palette"); return; }
  const alive = shared("palette-nav.alive");
  if (alive && Date.now() - alive.at < 700) run("overlay.close", { id: alive.overlay });
  else run("mod.open", { name: "palette-nav" });
};


const C = { housing: "#121826", edge: "#22304a", key: "#3ee8ff", keyOff: "#0b2a36", keyInk: "#021219",
  keyText: "#4fb8cc", keyEdge: "#060a12", knob: "#1a2236", label: "#9fb4d0", pale: "#6f86a8",
  pink: "#ff2e88", glass: "#070b14", foil: "#8197b9", foilLit: "#c4d3ea", foilShade: "#03050a" };
// foil: the unicorn, muted to sit into the housing; foilLit and foilShade raise it off the plate.

// Side panel widths: Markdown reads better wide.
const PANEL_PX = { files: 368, changes: 368, markdown: 640 };
const showPanel = (id) => {
  run("layout.select", { stack: "panel-body", child: id });
  run("layout.resize", { id: "panel", px: PANEL_PX[id] ?? 368 });
  run("layout.show", { id: "panel" });
};
function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

// Rain: COLS columns of drops falling one row per tick, each drop at a random moment around a
// PERIOD-frame loop (440 frames: 48 s at 110 ms, long enough that its repeat goes unnoticed).
// Local change: in orange, each drop's shade drifting at random as it falls (brighter, dimmer),
// over as many rows as the window is tall. A text run has one colour, so each column is SHADES
// layers stacked on one another, one per shade, each a column of ROWS lines: a drop shows in the
// layer of its shade on that row, and as a blank line in the others. Built once per height.
// A blank row: a no-break space, which text layout doesn't collapse as it would a plain one.
const BLANK = "\u00a0";
const COLS = 6, PERIOD = 440, ROW_H = 11, TICK = 110, RAIN_BUILD_MS = 40;
const SHADES = ["#5c2a0c", "#9a4a12", "#d8681a", "#ff9a3c", "#ffc47a"]; // dim to bright
// One column's layers (SHADES frame lists) for `rows` rows. Built a column per timer tick (see
// BladeRunnerFrame.rainTo), so no single render does it all.
function rainColumn(rows) {
  const top = SHADES.length - 1, n = SHADES.length;
  {
    // This column's drops, by start: 0 none, else 1 + the drop's index. Sometimes a drizzle,
    // sometimes a burst (4 to 30 frames apart).
    const startOf = new Int16Array(PERIOD);
    const walks = []; // each drop's shade on each row: a random walk
    for (let at = Math.floor(Math.random() * 20); at < PERIOD - 4; at += 4 + Math.floor(Math.random() * 27)) {
      let shade = 1 + Math.floor(Math.random() * top);
      const walk = new Int8Array(rows);
      for (let r = 0; r < rows; r++) {
        const roll = Math.random();
        if (roll < 0.22) shade = Math.min(top, shade + 1);
        else if (roll < 0.44) shade = Math.max(0, shade - 1);
        walk[r] = shade;
      }
      walks.push(walk);
      startOf[at] = walks.length;
    }
    // Row r at frame f shows the drop whose start is (r - f) mod PERIOD, and a fainter tail behind
    // the one a row further on. Each cell is worked out once; each shade's layer gets its glyph.
    const frames = Array.from({ length: n }, () => new Array(PERIOD));
    const lines = Array.from({ length: n }, () => new Array(rows));
    for (let f = 0; f < PERIOD; f++) {
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < n; k++) lines[k][r] = BLANK;
        const at = (((r - f) % PERIOD) + PERIOD) % PERIOD;
        const head = startOf[at];
        if (head) { lines[walks[head - 1][r]][r] = "╎"; continue; }
        const tail = startOf[(at + 1) % PERIOD];
        if (tail) lines[Math.max(0, walks[tail - 1][r] - 2)][r] = "·";
      }
      for (let k = 0; k < n; k++) frames[k][f] = lines[k].join("\n");
    }
    return frames;
  }
}

export default class BladeRunnerFrame extends View {
  init(_props, cx) {
    // The wake-up plays the first time this layout shows in an app run, not on every reload.
    // The flag lives in the mod runtime's memory (globalThis): a file save keeps it, an app
    // restart clears it. Not shared(): Herdr saves shared values across restarts.
    if (props()?.part !== "plate") return;
    if (globalThis.bladerunnerBooted) return;
    globalThis.bladerunnerBooted = true;
    cx.timer.after(60, () => {
      openOverlay({ mod: "bladerunner-boot", kind: "dialog", modal: true, frame: "none", width: 1, height: 1 });
    });
  }

  plate() {
    return v_flex().size_full().items_center().justify_between().pt(10).pb(10)
      .child(v_flex().items_center().gap(1)
        .child(div().text_size(10).text_color(C.pink).loop("opacity", this.stamp ??= { from: 0.7, to: 1, period: 1800 + Math.round(Math.random() * 1800) }).child("LAPD"))
        .child(div().w(30).h(0).border_t(1).border_color(C.edge)))
      .child(this.unicorn());
  }

  // The unicorn standing slightly proud of the plate: a soft shadow down and to the right, a thin
  // lit edge up and to the left, then the foil itself on top.
  unicorn() {
    const art = (dx, dy, color, alpha) => svg("mods/bladerunner-frame/unicorn.svg").absolute().left(dx).top(dy).w(60).h(60)
      .text_color(color).opacity(alpha);
    return div().relative().w(60).h(60).flex_none()
      .child(art(2, 2, C.foilShade, 0.9))
      .child(art(1, 1, C.foilShade, 0.6))
      .child(art(-0.7, -0.7, C.foilLit, 0.45))
      .child(art(0, 0, C.foil, 1));
  }

  // Rebuild the rain for `rows` rows, a column every RAIN_BUILD_MS; the old columns show until
  // the new ones are all built.
  rainTo(rows, cx) {
    if (rows === this.rainRows) return;
    this.rainRows = rows;
    this.rainBuild?.cancel();
    const built = [];
    const step = (later) => {
      if (rows !== this.rainRows) return;
      built.push(rainColumn(rows));
      if (built.length < COLS) { this.rainBuild = later.timer.after(RAIN_BUILD_MS, step); return; }
      this.rainBuild = null;
      this.rainCols = built;
      later.notify();
    };
    this.rainBuild = cx.timer.after(0, step);
  }

  rain() {
    const layers = this.rainCols ?? [];
    return h_flex().id("rain").flex_1().min_h(0).w(46).overflow_hidden().rounded(3).border(1).border_color(C.edge).bg(C.glass)
      .justify_center().items_start().pt(2).text_size(ROW_H).line_height(1)
      // Enough rows for the window's height (measured in window px; a row is ROW_H at the zoom).
      .on_size_change((size, cx) => {
        const rows = Math.max(1, Math.ceil(size.height / (ROW_H * (Number(settings()?.zoom) || 1))));
        this.rainTo(rows, cx);
      })
      .children(layers.map((shades) => div().relative().w(6).h_full().flex_none()
        .children(shades.map((frames, k) => div().absolute().top(0).left(0).w(6).whitespace_nowrap().text_center().text_color(SHADES[k]).frames(frames, TICK)))));
  }

  keys() {
    const root = layout();
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const focused = panes().find((p) => p.focused);
    const shown = (id) => Boolean(panel && !panel.hidden && body?.active === id);
    const togglePanel = (id) => {
      if (shown(id)) run("layout.hide", { id: "panel" });
      else showPanel(id);
    };
    const key = (id, top, bottom, lit, action) => v_flex().id(id).w(46).h(42).flex_none().items_center().justify_center()
      .rounded(3).border(2).border_color(C.keyEdge).bg(lit ? C.key : C.keyOff).text_color(lit ? C.keyInk : C.keyText)
      .text_size(10).cursor_pointer().hover((s) => s.opacity(0.85))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(action)
      .child(top).when(Boolean(bottom), (el) => el.child(bottom));
    const ready = Boolean(updates()?.app?.ready);
    const zoomed = Boolean(focused?.zoomed);
    return v_flex().size_full().items_center().py(10).gap(10)
      .child(key("k-split-r", "TRACK", "→", true, () => run("pane.split", { direction: "right" })))
      .child(key("k-split-d", "TRACK", "↓", true, () => run("pane.split", { direction: "down" })))
      .child(key("k-zoom", zoomed ? "PULL" : "EN-", zoomed ? "BACK" : "HANCE", zoomed, () => run("pane.zoom", focused ? { pane: focused.pane } : {})))
      .child(div().w(40).h(0).border_t(1).border_color(C.edge))
      .child(key("k-files", "FILES", null, shown("files"), () => togglePanel("files")))
      .child(key("k-diff", "DIFF", null, shown("changes"), () => togglePanel("changes")))
      .child(key("k-md", "MD", null, shown("markdown"), () => togglePanel("markdown")))
      .child(key("k-cmd", "CMD", null, false, () => openPalette()))
      .child(this.rain())
      .child(h_flex().id("k-set").w(46).h(30).flex_none().items_center().justify_center().rounded(3).border(2).border_color(C.keyEdge)
        .bg(C.knob).text_size(10).text_color(C.label).cursor_pointer().hover((s) => s.opacity(0.85))
        .on_click(() => run("app.settings")).child(ready ? "SET *" : "SET"));
  }

  render() {
    return props()?.part === "keys" ? this.keys() : this.plate();
  }
}
