// Blade Runner header for the `bladerunner` layout, a copy of romulus-header restyled:
// a neon street sign over a cyan police console.
//   ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬  ▬▬▬    (flickering pink neon tube, sodium-orange tail)
//   [ HERDR-CONFIG ]  SECTOR  UNITS           [VOIGHT-KAMPFF | eye]
//   [01 CLAUDE CODE █ █] [02 ZSH] [03 REVIEW ✓] [+] - - - - - -  FILES CHANGES
// The pink bar names the space. The shown tab is filled cyan; a working tab's hatch
// marches; a done one shows ✓; a blocked one turns red with ! and pulses.
// Behavior kept from `tabs`: drag to reorder, double-click to rename, right-click
// menu, scroll to switch, per-space side panel memory.
// ◧ DISTRICTS and UNITS fold away the spaces and the agents (UNITS sits on the agents' side). STACK docks them two ways:
// stacked (both in the left column, the default) or split (agents in a column on the right).

import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, run, openOverlay, window, shared, setShared, layout, nextCommand, focused, layoutOptions } from "herdr";
import { TabDrag } from "./tabdrag.js";

// The romulus key names are kept so the shared code reads the same: amber is the neon cyan,
// cream the hot pink.
const C = { amber: "#3ee8ff", dim: "#2fb3cc", label: "#3d8a9e", faint: "#1b4a5a", line: "#123642",
  screen: "#05080f", cream: "#c8306f", signBg: "#1a0711", signText: "#ff8fc0", ink: "#12030a", red: "#ff3b6b", redBg: "#3a0614", orange: "#ff9e4a" };
const HEAD = "Barlow Semi Condensed";
const PULSE = { from: 0.3, to: 1, period: 1000 };
const rint = (a, b) => Math.round(a + Math.random() * (b - a));
// Random paces: each element draws its numbers once per key and keeps them (a loop whose
// numbers changed on every redraw would restart). Keys include the status, so each new
// spell of work or wait draws again.
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};
const pulse = (key) => draw(`pulse:${key}`, () => ({ ...PULSE, period: rint(700, 1400) }));
// The neon tube: two opacity loops, one inside the other, at unrelated random paces. Their
// product dips irregularly, so the tube flickers "now and then" rather than on a beat.
const TUBE = [
  { from: rint(80, 92) / 100, to: 1, period: rint(2300, 4300), easing: "ease-in" },
  { from: rint(70, 85) / 100, to: 1, period: rint(900, 1900), easing: "ease-in" },
];
const MARK = { from: rint(45, 65) / 100, to: 1, period: rint(1800, 3200) };
// A hatched bar that slides back and forth natively at its own random pace: 3 px stripes, 3 px apart.
const hatch = (key, w, h, color) => div().relative().w(w).h(h).flex_none().overflow_hidden()
  .child(h_flex().absolute().top(0).left(0).h(h).gap(3).loop("left", draw(`hatch:${key}`, () => ({ from: 0, to: -6, period: rint(420, 900) })))
    .children(Array.from({ length: Math.ceil(w / 6) + 2 }, () => div().w(3).h(h).flex_none().bg(color))));
const two = (n) => String(n).padStart(2, "0");

// Side panel widths: Markdown reads better wide.
const PANEL_PX = { files: 368, changes: 368, markdown: 640, "markdown-local": 640 };
// The side panel's Markdown block: the layout's "markdown" option picks md-review ("markdown", the
// standard one) or markdown-panel ("markdown-local"); the other one stays hidden, so its mod may be missing.
const mdChild = () => (layoutOptions().markdown === "markdown-panel" ? "markdown-local" : "markdown");
// Add-on keys (layout options, on unless switched off in Settings > Look).
const addOn = (key) => layoutOptions()[key] !== false;
// px: the width this space keeps for the panel (syncPanel); else the panel's usual width.
const showPanel = (id, px) => {
  run("layout.select", { stack: "panel-body", child: id });
  run("layout.resize", { id: "panel", px: px ?? PANEL_PX[id] ?? 368 });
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

// Docking. Stacked: the "sidebar" column holds "spaces" over "agents". Split: "agents" stays
// hidden, "sidebar" holds only "spaces" and the "monitor" column on the right holds a second
// agents list. The mode is kept in shared state (saved across restarts); what's shown lives
// in the nodes.
const DOCK = "bladerunner.dock";
const dockMode = () => (shared(DOCK) === "split" ? "split" : "stacked");
const isShown = (root, id) => { const n = find(root, id); return Boolean(n && !n.hidden); };
const shownNow = (root, mode) => (mode === "stacked"
  ? { index: isShown(root, "sidebar") && isShown(root, "spaces"), lapd: isShown(root, "sidebar") && isShown(root, "agents") }
  : { index: isShown(root, "sidebar"), lapd: isShown(root, "monitor") });
const set = (id, on) => run(on ? "layout.show" : "layout.hide", { id });
const place = (mode, { index, lapd }) => {
  if (mode === "stacked") {
    set("monitor", false); set("spaces", index); set("agents", lapd); set("sidebar", index || lapd);
  } else {
    set("agents", false); set("spaces", true); set("sidebar", index); set("monitor", lapd);
  }
};
const toggleSide = (which) => {
  const mode = dockMode(), s = shownNow(layout(), mode);
  place(mode, { ...s, [which]: !s[which] });
};
const switchDock = () => {
  if (!find(layout(), "monitor")) return;
  const mode = dockMode(), next = mode === "split" ? "stacked" : "split";
  const s = shownNow(layout(), mode);
  setShared(DOCK, next);
  // Switching shows the agents if they were hidden, so the switch is never invisible.
  place(next, { index: s.index, lapd: true });
};

const toggleMarkdown = () => {
  const root = layout(), panel = find(root, "panel"), body = find(root, "panel-body");
  if (panel && !panel.hidden && body?.active === mdChild()) run("layout.hide", { id: "panel" });
  else showPanel(mdChild());
};

// The Timeline (over9k-prompts) as a pane in the shown tab: the TIMELINE key lights while one is
// open, and timeline-toggle opens or closes it.
const timelineOn = () => {
  const f = focused();
  return Boolean(f?.tab && panes().some((p) => p.tab === f.tab && p.mod === "over9k-prompts"));
};
const toggleTimeline = () => run("mod.open", { name: "timeline-toggle" });

// The Questions window (the questions mod: what Claude asked in passing). Its key lights while the
// window is up and counts the open questions; the mod keeps both in shared state.
const questionsOn = () => shared("questions.shown") === true;
const questionsLabel = () => {
  const n = Number(shared("questions.open")) || 0;
  return n ? `QUESTIONS ${n}` : "QUESTIONS";
};
const toggleQuestions = () => run("mod.open", { name: "questions" });

export default class BladeRunnerHeader extends View {
  init(_props, cx) {
    this.tabdrag = new TabDrag(8); // dragging tabs to reorder them (tabdrag.js)
    this.scroll = ScrollHandle.new(); // keeps the shown tab in view as you cycle (as the shipped `tabs` does)
    this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}");
    // The width each space keeps for each side panel: { space: { panel: px } }.
    try { this.sizes = JSON.parse(localStorage.getItem("panel-sizes") ?? "{}"); } catch { this.sizes = {}; }
    // Keys (keys.json, layout:BladeRunner-2019): ctrl-shift-m the Markdown panel,
    // ctrl-shift-b spaces, ctrl-shift-a agents, ctrl-shift-d stacked/split docking.
    const COMMANDS = { markdown: toggleMarkdown, index: () => toggleSide("index"), lapd: () => toggleSide("lapd"), dock: switchDock };
    cx.spawn(async (cx) => { for (;;) { COMMANDS[await nextCommand()]?.(); cx.notify(); } });
  }

  // The side panel is remembered per space, as in Herdr's tab bar.
  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id; this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        this.shownNow = want;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000, px: want ? this.sizes[space.id]?.[want] ?? PANEL_PX[want] ?? 368 : null };
          if (want) showPanel(want, this.sizes[space.id]?.[want]);
          else run("layout.hide", { id: "panel" });
          return;
        }
        // The same panel is open in both spaces: give it this space's width.
        const mine = want ? this.sizes[space.id]?.[want] : null;
        if (mine && mine !== panel.size?.px) {
          this.pending = { want, until: Date.now() + 1000, px: mine };
          run("layout.resize", { id: "panel", px: mine });
          return;
        }
      }
    }
    if (this.pending) {
      const settling = this.pending.want !== now || (this.pending.px && this.pending.px !== panel.size?.px);
      if (settling && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    // A panel just opened here by something that doesn't know this space's width for it (a rail
    // key, a link, a panel key of another mod): give it that width.
    const opened = now && now !== this.shownNow;
    this.shownNow = now;
    const kept = opened ? this.sizes[space.id]?.[now] : null;
    if (kept && panel.size?.px && Math.round(panel.size.px) !== kept) {
      this.pending = { want: now, until: Date.now() + 1000, px: kept };
      run("layout.resize", { id: "panel", px: kept });
      return;
    }
    // Settled in this space: note the open panel's width whenever it changes (a drag of its edge).
    const px = now ? Math.round(panel.size?.px ?? 0) : 0;
    if (px > 0 && this.sizes[space.id]?.[now] !== px) {
      this.sizes[space.id] = { ...this.sizes[space.id], [now]: px };
      localStorage.setItem("panel-sizes", JSON.stringify(this.sizes));
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  key(id, label, action, on = false) {
    return h_flex().id(id).h(26).px(10).flex_none().items_center().border(1).border_color(on ? C.amber : C.faint)
      .bg(on ? C.amber : C.screen).text_color(on ? C.ink : C.dim).text_size(13)
      .cursor_pointer().hover((s) => s.border_color(C.amber))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation()).on_click(action).child(label);
  }

  field(label, value) {
    return v_flex().flex_none().min_w(0)
      .child(div().text_size(10).text_color(C.label).child(label))
      .child(div().text_size(14).text_color(C.amber).max_w(200).truncate().child(value));
  }

  render() {
    const space = spaces().find((p) => p.active);
    const shown = this.tabdrag.arrange(space?.tabs ?? []);
    // Scroll the row so the shown tab stays in view when it changes (tab.next/prev, a click, a move).
    const active = shown.findIndex((c) => c.active);
    if (shown[active]?.id !== this.selected || active !== this.selectedIndex) {
      this.selected = shown[active]?.id; this.selectedIndex = active;
      if (active >= 0) this.scroll.scroll_to_item(active);
    }
    const reveal = (_size, cx) => { if (active >= 0) { this.scroll.scroll_to_item(active); cx.notify(); } };
    const w = window();
    const mac = w?.platform === "macos";
    const ps = panes();

    const item = (c, i) => {
      const program = ps.find((p) => p.tab === c.id && p.program?.agent)?.program ?? ps.find((p) => p.tab === c.id)?.program;
      const name = /^(tb)?\d+$/.test(c.name) ? program?.name ?? "Terminal" : c.name;
      const blocked = c.status === "blocked";
      const on = c.active && !blocked;
      const ink = blocked ? C.red : on ? C.ink : C.dim;
      const label = `${i < 9 ? (mac ? `⌘${i + 1}` : two(i + 1)) : two(i + 1)} ${(c.zoomed ? `${name} (zoom)` : name).toUpperCase()}`;
      return h_flex().id(`tab-${c.id}`).h(26).px(12).gap(10).flex_none().items_center().border(1)
        // A rename or status mark on this or an earlier tab can push the shown one out.
        .when(i <= active, (el) => el.on_size_change(reveal))
        .border_color(blocked ? C.red : c.active ? C.amber : C.faint).bg(blocked ? C.redBg : on ? C.amber : C.screen)
        .text_color(ink).text_size(14).cursor_pointer().hover((s) => s.border_color(blocked ? C.red : C.amber))
        .when(blocked, (el) => el.loop("opacity", pulse(c.id)))
        .on_mouse_down("left", (e, cx) => this.tabdrag.press(c, shown, e, cx))
        .on_window_mouse_move((e) => this.tabdrag.see(c.id, e))
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .child(div().max_w(220).truncate().child(label))
        .when(c.status === "working", (el) => el.child(hatch(`${c.id}:${c.status}`, 30, 8, ink)))
        .when(c.status === "done", (el) => el.child("✓"))
        .when(blocked, (el) => el.child("!"));
    };

    const root = layout();
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const skillsgate = find(root, "skillsgate-panel");
    const mode = dockMode(), sides = shownNow(root, mode);
    const side = (which, label) => this.key(`side-${which}`, label, () => toggleSide(which), sides[which]);
    const enabled = [...(shared("workspace.panels") ?? ["files", "changes"]), mdChild()];
    this.syncPanel(space, panel, body, enabled);
    const panelKey = (id, label) => {
      const on = panel && !panel.hidden && body?.active === id;
      return this.key(`panel-${id}`, label, () => {
        if (on) run("layout.hide", { id: "panel" });
        else showPanel(id, this.sizes[space?.id]?.[id]);
      }, on);
    };

    return v_flex().size_full().min_w(0).gap(8)
      .on_scroll_wheel((e) => { if (Math.abs(e.delta.y) >= 1) run(e.delta.y > 0 ? "tab.prev" : "tab.next"); })
      // A neon tube that flickers now and then, with a sodium-orange tail.
      .child(h_flex().flex_none().gap(8)
        .child(div().flex_1().h(6).loop("opacity", TUBE[0]).child(div().size_full().rounded(3).bg(C.cream).loop("opacity", TUBE[1])))
        .child(div().w(34).h(6).rounded(3).bg(C.orange)))
      .child(h_flex().gap(20).items_center().min_w(0)
        .child(h_flex().w(300).h(26).flex_none().px(10).items_center().bg(C.signBg).border(1).border_color(C.cream).text_color(C.signText).font_semibold().text_size(16)
          .child(div().truncate().child((space?.name ?? "—").toUpperCase())))
        .child(this.field("SECTOR", (space?.machine ?? "this computer").toUpperCase()))
        .child(this.field("UNITS", two(shown.length)))
        .child(div().flex_1())
        // The ident box: 34 px is what the header row has (bar 6 + gaps 16 + tabs 26 in 82).
        // Both halves fill its height, so the divider stops at the box's edges.
        .child(h_flex().h(34).flex_none().items_stretch().border(1).border_color(C.amber).overflow_hidden()
          .child(v_flex().h_full().px(10).justify_center().border_r(1).border_color(C.amber)
            .child(div().font_family(HEAD).font_weight(700).text_size(14).text_color(C.amber).child("VOIGHT-KAMPFF"))
            .child(div().mt(-3).text_size(9).text_color(C.label).child("HERDR LAYOUT")))
          .child(h_flex().h_full().w(76).items_center().justify_center()
            .child(svg("mods/bladerunner-frame/mark.svg").w(48).h(18).text_color(C.cream)
              .loop("opacity", MARK))))
        .when(Boolean(w?.buttons), (el) => el
          .child(this.key("minimize", "MIN", () => run("window.minimize")))
          .child(this.key("maximize", w.maximized ? "RESTORE" : "MAX", () => run("window.maximize")))
          .child(this.key("close-window", "✕", () => run("window.close")))))
      .child(h_flex().gap(8).items_center().min_w(0)
        .child(side("index", "◧ DISTRICTS"))
        // Local change: the agents key sits on the side the agents are: beside DISTRICTS when
        // stacked in the left column, at the far right when split into their own column.
        .when(mode === "stacked", (el) => el.child(side("lapd", "◧ UNITS")))
        // Tabs, the + key and the dashed rule share one scrolling row: the rule takes what the tabs leave.
        .child(h_flex().id("tab-scroll").flex_1().min_w(0).items_center().gap(8).overflow_x_scrollbar().track_scroll(this.scroll)
            .on_size_change(reveal)
          // A press on a tab starts a drag; moves and the release are followed window-wide (tabdrag.js).
          .on_window_mouse_move((e, cx) => this.tabdrag.move(e, cx))
          .on_window_mouse_up("left", (_e, cx) => this.tabdrag.release(cx))
          .children(shown.map((c, i) => this.tabdrag.place(item(c, i), c.id)))
          .child(h_flex().id("tab-new").h(26).w(30).flex_none().items_center().justify_center().border(1).border_color(C.faint)
            .text_color(C.dim).text_size(16).cursor_pointer().hover((s) => s.border_color(C.amber))
            .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
            .on_click(() => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })).child("+"))
          .child(div().flex_1().min_w(20).h(0).border_t(1).border_color(C.line)))
        .when(enabled.includes("files"), (el) => el.child(panelKey("files", "FILES")))
        .when(enabled.includes("changes"), (el) => el.child(panelKey("changes", "CHANGES")))
        .child(panelKey(mdChild(), "MARKDOWN"))
        // SkillsGate has its own column beside the side panel (its recipe keeps it out of panel-body).
        .when(Boolean(skillsgate) && addOn("skillsgate"), (el) => el.child(this.key("panel-skillsgate", "SKILLSGATE",
          () => run("layout.toggle", { id: "skillsgate-panel" }), !skillsgate.hidden)))
        .when(addOn("timeline"), (el) => el.child(this.key("panel-timeline", "TIMELINE", toggleTimeline, timelineOn())))
        .when(addOn("questions"), (el) => el.child(this.key("questions", questionsLabel(), toggleQuestions, questionsOn())))
        .when(Boolean(find(root, "monitor")), (el) => el.child(this.key("dock", "STACK", switchDock, mode === "stacked")))
        .when(mode === "split", (el) => el.child(side("lapd", "UNITS ◨"))));
  }
}
