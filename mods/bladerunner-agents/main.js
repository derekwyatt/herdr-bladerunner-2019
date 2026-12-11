// Blade Runner agents list for the `bladerunner` layout (a restyled romulus-agents), built from Herdr's `agents` mod (via lcars- and bunker-agents).
// Agents in grouped or priority views; parents take their most urgent sub-agent's place.
// A viewed done agent stays in Done until left.
// LCARS changes: a status block leads each row (gold working, red blocked and
// pulsing, sky done, gray idle), uppercase names, peach text on black.

import { View, div, image, svg } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { agents, terminals, panes, focused, spaces, run, theme, shared, setShared, setAgentOrder, openOverlay, closeOverlay, props, window, layout } from "herdr";

// A cyan registry of units, "NEXUS REGISTRY". Each agent is two lines:
//   [✓] HERDR-CONFIG/CLAUDE                 52S
//       [█ █ █ █ █ █ █ █ █] WORKING      (a hatched bar that marches)
// The keys below keep the LCARS names so the shared code reads the same.
const C = { peach: "#3ee8ff", muted: "#2fb3cc", ink: "#05080f", alert: "#ff3b6b", hover: "#0a1a24", faint: "#1b4a5a",
  // Local addition: row colors per section (titles and group headers stay cyan).
  active: "#ff6fb0", activeDim: "#b8487e", dormant: "#ff9e4a", dormantDim: "#b8702e" };
const STATUS_COLOR = { working: "#3ee8ff", blocked: "#ff3b6b", done: "#3ee8ff", idle: "#2fb3cc" };
const STATUS_WORD = { working: "WORKING", blocked: "AWAITING RESPONSE", done: "COMPLETE", idle: "IDLE" };
const STATUS_MARK = { working: " ", blocked: "!", done: "✓", idle: "✕" };
const rint = (a, b) => Math.round(a + Math.random() * (b - a));
// Random paces: each element draws its numbers once per key and keeps them (a loop whose
// numbers changed on every redraw would restart). Keys include the status, so each new
// spell of work or wait draws again.
const drawn = new Map();
const draw = (key, make) => {
  if (!drawn.has(key)) { if (drawn.size > 400) drawn.clear(); drawn.set(key, make()); }
  return drawn.get(key);
};
// A hatched bar that slides back and forth natively at its own random pace: 3 px stripes, 3 px apart.
const hatch = (key, h, color, n = 70) => div().relative().w_full().h(h).overflow_hidden()
  .child(h_flex().absolute().top(0).left(0).h(h).gap(3).loop("left", draw(`hatch:${key}`, () => ({ from: 0, to: -6, period: rint(420, 900) })))
    .children(Array.from({ length: n }, () => div().w(3).h(h).flex_none().bg(color))));
const HEAD = "Barlow Semi Condensed";
const pulse = (el, on, key) => (on ? el.loop("opacity", draw(`pulse:${key}`, () => ({ from: 0.45, to: 1, period: rint(850, 1600) }))) : el);
const upper = (s) => String(s ?? "").toUpperCase();
// Local addition: a machine's short name for tight rows, "voight-kampff" -> "VK" (initials of a
// name of two or more words; a one-word name stays as it is).
const shortMachine = (m) => {
  const words = String(m ?? "").split(/[-_\s.]+/).filter(Boolean);
  return words.length > 1 ? words.map((w) => w[0]).join("") : String(m ?? "");
};

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

// The sidebar's rail goes by its width, not a flag: dragging its edge narrows it too.
const narrow = () => (find(layout(), "sidebar")?.size?.px ?? Infinity) < 160;

// To the rail (on macOS wide enough for the traffic lights), or back to the width it had.
function toggleSidebar() {
  const width = find(layout(), "sidebar")?.size?.px;
  if (!narrow()) setShared("sidebar.width", width);
  // Mods edited before the rail went by width still read the flag.
  setShared("sidebar.collapsed", !narrow());
  run("layout.resize", { id: "sidebar", px: narrow() ? (shared("sidebar.width") ?? 268) : window()?.platform === "macos" ? 76 : 44 });
}

const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}]+/u, "").trim();

function leadPanes(all) {
  const leads = new Map();
  for (const p of all) {
    if (!p.terminal) continue;
    const current = leads.get(p.tab);
    // First agent, else first focused terminal, else first terminal in the tab.
    if (!current || (!current.program?.agent && (p.program?.agent || (!current.focused && p.focused)))) leads.set(p.tab, p);
  }
  return leads;
}

function title(tab, l) {
  const prog = l?.program?.name;
  const live = clean(l?.title);
  const telling = live && live !== prog && !/^[~/]|^[A-Za-z]:\\/.test(live) && !live.includes("@") && live.toLowerCase() !== l?.program?.key;
  return (tab.name === prog || !tab.named) && telling ? live : tab.name;
}
const RANK = { blocked: 4, done: 3, working: 2, idle: 1 };
// A sub-agent without a pane isn't in agents(): its raw word, error counting as
// blocked. It's never done: it reports to its parent, and the parent's done is the news.
const kidStatus = (k, listed) => {
  const s = listed.get(k.address) ?? k.status;
  return s === "error" ? "blocked" : s === "done" ? "idle" : s;
};
const SORTS = [
  { id: "priority", label: "Priority", icon: "clock" },
  { id: "grouped", label: "Grouped by sector", icon: "layers" },
];
const sortOf = () => SORTS.find((s) => s.id === shared("agents.sort")) ?? SORTS[0];
const SECTION = { 4: "Needs you", 3: "Done", 2: "Working", 1: "Idle" };
const SECTION_STATUS = { 4: "blocked", 3: "done", 2: "working" };

function duration(ms) {
  const m = Math.floor(ms / 60000);
  if (m < 1) return "<1m";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}h` : `${Math.floor(h / 24)}d`;
}

// The agent's icon from the app's program table: a one-color glyph or a picture.
function icon(p, size, color) {
  if (!p?.icon) return null;
  return p.tint ? svg(p.icon).size(size).flex_none().text_color(color) : image(p.icon).w(size).h(size).flex_none();
}

export default class Agents extends View {
  init(_props, cx) {
    if (props()?.sortMenu) return;
    this.folded = new Set();
    // Each agent's last state and when it changed (ms), kept across restarts.
    this.changed = JSON.parse(localStorage.getItem("changed") ?? "{}");
    this.pendingPins = JSON.parse(localStorage.getItem("pins") ?? "[]");
    if (!this.pendingPins.length) localStorage.removeItem("pins");
    this.migratingPins = new Set();
    cx.timer.every(30000, (cx) => cx.notify());
  }

  // Stamps agents whose state changed. Done and idle count as one: looking at a
  // finished agent turns done into idle, and looking isn't the agent doing anything.
  track(list, now) {
    let dirty = false;
    for (const a of list) {
      const s = a.status === "done" ? "idle" : a.status;
      if (this.changed[a.address]?.s === s) continue;
      this.changed[a.address] = { s, at: now };
      dirty = true;
    }
    if (!dirty) return;
    // Gone and old: the list alone is empty right after a start.
    const listed = new Set(list.map((a) => a.address));
    for (const [k, c] of Object.entries(this.changed)) if (!listed.has(k) && now - c.at > 30 * 86400000) delete this.changed[k];
    localStorage.setItem("changed", JSON.stringify(this.changed));
  }

  // Keep offline pins until their terminal returns, and keep each pending until
  // core echoes the label so a failed write doesn't erase the old pin.
  migratePins(all) {
    const listed = new Map(all.filter((t) => t.state === "live").map((t) => [t.address, t]));
    const pending = this.pendingPins.filter((address) => {
      const terminal = listed.get(address);
      if (!terminal) return true;
      if (terminal.labels?.["herdr.pinned"]) return false;
      if (!this.migratingPins.has(address)) {
        this.migratingPins.add(address);
        run("terminal.pin", { terminal: address, pinned: true });
      }
      return true;
    });
    if (pending.length === this.pendingPins.length) return;
    this.pendingPins = pending;
    if (pending.length) localStorage.setItem("pins", JSON.stringify(pending));
    else localStorage.removeItem("pins");
  }

  since(a) {
    return this.changed[a.address]?.at ?? 0;
  }

  // Looking at a done agent makes it idle; it stays with Done until you leave
  // it rather than drop away under you. Any other change moves it at once.
  hold(list) {
    const cur = list.find((a) => a.focused);
    const same = cur && cur.address === this.held?.address;
    // Arriving, or any change but done turning idle, sets what it was.
    if (!same || cur.status !== "idle") this.held = cur ? { address: cur.address, rank: RANK[cur.status] ?? 0 } : null;
  }

  rank(a) {
    const sawDone = a.address === this.held?.address && this.held.rank === RANK.done && a.status === "idle";
    return sawDone ? RANK.done : RANK[a.status] ?? 0;
  }

  sortMenu(t) {
    const on = sortOf().id;
    return v_flex()
      .w_full()
      .p(5)
      .bg(t.popover)
      .text_size(12.8)
      .child(div().px(8).pt(4).pb(6).text_size(11).text_color(t.dim).child("Sort agents"))
      .children(SORTS.map((s) => h_flex()
        .id(`sort-${s.id}`)
        .h(31)
        .px(8)
        .gap(9)
        .rounded(7)
        .items_center()
        .text_color(t.foreground)
        .hover((el) => el.bg(t.hover))
        .on_click(() => {
          setShared("agents.sort", s.id);
          closeOverlay(props().overlay);
        })
        .child(svg(`mods/workspace-chrome/${s.icon}.svg`).size(14).flex_none().text_color(t.muted))
        .child(div().flex_1().child(s.label))
        .when(s.id === on, (el) => el.child(svg("mods/workspace-chrome/check.svg").size(14).flex_none().text_color(t.foreground)))));
  }

  peek(addr) {
    run("terminal.peek", { terminal: addr });
  }

  // Live sub-agents of `addr`, depth first, each with the tree lines in front of it.
  tree(all, addr, lead = []) {
    const kids = all.filter((k) => k.parent === addr && k.state === "live");
    return kids.flatMap((k, i) => {
      const last = i === kids.length - 1;
      return [
        { t: k, lines: [...lead, last ? "└" : "├"] },
        ...this.tree(all, k.address, [...lead, last ? "" : "│"]),
      ];
    });
  }

  subRow(t, s, shown, compact) {
    const k = s.t;
    const st = kidStatus(k, this.listed);
    const pic = icon(k.program, 14, t.foreground);
    const on = k.address === shown;
    return h_flex()
      .id(`sub-${k.address}`)
      .pl(39)
      .pr(8)
      .rounded(8)
      .h(26)
      .flex_none()
      .gap(0)
      .items_center()
      .text_size(12.5)
      .when(on, (el) => el.bg(t.raised))
      .hover((s) => s.bg(t.hover))
      .on_click(() => this.peek(k.address))
      .children(s.lines.map(l => div().self_start().mt(-4).w(9).h(17).mr(4).flex_none()
        .when(Boolean(l), el => el.border_l(1.5).border_color(t.input))
        .when(l === "└" || l === "├", el => el.border_b(1.5).rounded_bl(6))))
      .when(Boolean(pic), el => el.child(div().mr(8).child(pic)))
      .child(div().flex_1().truncate().text_color(on ? t.foreground : t.muted).child(k.name || k.template || k.program?.name || k.address))
      .child(this.status(t, { status: st }, true));
  }

  // compact: a ! for blocked where a header already says "Needs you".
  // Bunker status: "STATUS = WORD" (working adds a progress bar), or (compact: sub-agents,
  // folded headers, the rail) one mark.
  status(t, a, compact = false, tint = null) {
    const color = tint ?? STATUS_COLOR[a.status] ?? STATUS_COLOR.idle;
    const blocked = a.status === "blocked";
    if (compact) return pulse(div().flex_none().w(12).text_color(color).child(STATUS_MARK[a.status] ?? "·"), blocked, a.address);
    // The bar: hatched and marching while working, full when done, red while blocked, empty when idle.
    const bar = h_flex().flex_1().min_w(0).h(12).p(2).border(1).border_color(a.status === "idle" ? C.faint : color).overflow_hidden()
      .when(a.status === "working", (el) => el.child(hatch(`${a.address}:${a.status}`, 6, color)))
      .when(a.status === "done", (el) => el.child(div().w_full().h(6).bg(color)))
      .when(blocked, (el) => el.bg("#4a0618"));
    return pulse(h_flex().flex_1().min_w(0).gap(8).items_center().text_color(color)
      .child(bar)
      .child(div().flex_none().text_size(12).child(STATUS_WORD[a.status] ?? "UNKNOWN")), blocked, a.address);
  }

  render(cx) {
    const t = theme();
    if (props()?.sortMenu) return this.sortMenu(t);
    const collapsed = narrow();
    const sort = sortOf();
    let list = agents();
    this.listed = new Map(list.map((a) => [a.address, a.status]));
    const all = terminals();
    this.migratePins(all);
    const shown = focused()?.agent;
    const now = Date.now();
    this.track(list, now);
    this.hold(list);
    const byPriority = sort.id === "priority";
    const urgency = new Map(list.map((a) => [a.address, Math.max(this.rank(a), ...this.tree(all, a.address).map((s) => RANK[kidStatus(s.t, this.listed)] ?? 0))]));
    const rankOf = (a) => urgency.get(a.address);
    if (byPriority) list = [...list].sort((x, y) => rankOf(y) - rankOf(x) || this.since(y) - this.since(x) || y.seq - x.seq);
    // Local addition: two sections in the one list. Idle agents (nothing more urgent in their
    // sub-agents either) are DORMANT OPERATIONS, below the rest, ACTIVE OPERATIONS. Each
    // section keeps the priority / grouped-by-sector view of its own agents.
    const isDormant = (a) => (rankOf(a) || RANK.idle) === RANK.idle;
    // Local addition: a third section, RETIRE, below DORMANT: idle agents running an outdated
    // Claude Code (claude-restart's list), the ones its restart takes next. A busy or unseen
    // outdated agent stays where it is until it's idle.
    const outdated = new Set(shared("claude-restart.outdated") ?? []);
    const isRetiring = (a) => isDormant(a) && outdated.has(a.address);
    const pinnedFirst = (l) => [...l.filter((a) => a.pinned), ...l.filter((a) => !a.pinned)];
    // The app's order runs down ACTIVE, then DORMANT, then RETIRE, as the lists read.
    const order = [...pinnedFirst(list.filter((a) => !isDormant(a))), ...pinnedFirst(list.filter((a) => isDormant(a) && !isRetiring(a))), ...pinnedFirst(list.filter(isRetiring))];
    setAgentOrder(order.map((a) => a.address));
    const place = new Map(order.map((a, i) => [a.address, i]));
    list = order;

    const withKids = (a, i) => {
      const subs = collapsed ? [] : this.tree(all, a.address);
      const r = row(a, i, subs);
      if (this.folded.has(a.address)) return [r];
      return [r, ...subs.map((s) => this.subRow(t, s, shown, byPriority))];
    };

    // The fold chevron; folded, the count too, colored by the most urgent one.
    const fold = (a, subs) => {
      const sts = subs.map((s) => kidStatus(s.t, this.listed));
      const top = sts.reduce((m, s) => ((RANK[s] ?? 0) > (RANK[m] ?? 0) ? s : m), null);
      const open = !this.folded.has(a.address);
      return div()
        .id(`fold-${a.address}`)
        .h(18)
        .px(3)
        .gap(3)
        .flex()
        .items_center()
        .rounded(4)
        .text_size(11)
        .text_color(open ? t.dim : (t[top] ?? t.dim))
        .cursor_pointer()
        .hover((s) => s.bg(t.hover).text_color(t.foreground))
        .on_click((_e, cx) => {
          cx.stop_propagation();
          open ? this.folded.add(a.address) : this.folded.delete(a.address);
          cx.notify();
        })
        .child(svg(`mods/workspace-chrome/chevron-${open ? "down" : "right"}.svg`).size(11).flex_none())
        .when(!open, (el) => el.child(String(subs.length)));
    };

    // A row reads "space \u00b7 detail": the detail is a tab someone named or the
    // agent's own title, never an automatic tab number unless two rows would
    // otherwise read the same.
    // Read the pane snapshot once: every host read copies the whole list into JS.
    const leads = leadPanes(panes());
    const tabLabels = new Map(spaces().flatMap(s => s.tabs).map(tab => [tab.id, title(tab, leads.get(tab.id))]));
    const labels = new Map(list.map(a => [a.address, tabLabels.get(a.tab) ?? (a.title || a.program?.name || "")]));
    const label = (a) => labels.get(a.address);
    const detail = new Map(list.map(a => [a.address, /^\d+$/.test(label(a)) ? null : label(a)]));
    const seen = {};
    for (const a of list) { const k = `${a.space_name}\u0000${detail.get(a.address) ?? ""}`; seen[k] = (seen[k] ?? 0) + 1; }
    for (const a of list) {
      if (detail.get(a.address) == null && seen[`${a.space_name}\u0000`] > 1) detail.set(a.address, label(a));
    }

    // A row's title: under a space header the space goes without saying; an automatic tab number
    // says nothing. Without a space header above (priority, pinned) the row names its space.
    const titleOf = (a) => {
      const more = detail.get(a.address);
      const full = byPriority || a.pinned;
      const name = full ? a.space_name || label(a) : more ?? (/^\d+$/.test(label(a)) ? a.program?.name || label(a) : label(a));
      return full && more ? `${name}/${more}` : name;
    };
    // An agent on another machine (`vps/t7`) says which.
    const machineOf = (a) => (a.address.includes("/") ? a.address.split("/")[0] : null);
    // Local addition: tight rows say [VK], not [VOIGHT-KAMPFF]: every row at once, as soon as any
    // title would be cut short beside the full name. Widths come from the list's measured width
    // and a probe's measured character width (the font is monospaced).
    const cw = this.charWidth ?? 8.4;
    const fits = (a) => {
      const m = machineOf(a);
      if (!m) return true;
      const when = this.since(a);
      const fixed = 8 /* row px */ + 14 + 8 /* status box, gap */ + 8 + (m.length + 2) * cw
        + (when ? 8 + upper(duration(now - when)).length * cw * (12 / 14) : 0)
        + (this.tree(all, a.address).length ? 8 + 30 : 0);
      return upper(titleOf(a)).length * cw + fixed <= (this.listWidth ?? 0) - 12;
    };
    const tight = !collapsed && this.listWidth != null && list.some((a) => !fits(a));
    const tag = (m) => upper(tight ? shortMachine(m) : m);

    const row = (a, i, subs = []) => {
      const pic = icon(a.program, 16, t.foreground);
      const machine = machineOf(a);
      if (collapsed) {
        return h_flex()
          .id(`ag-${a.address}`)
          .h(26)
          .px(8)
          .flex_none()
          .items_center()
          .gap(4)
          .hover((s) => s.bg(t.hover))
          .on_click(() => run("pane.focus", { pane: a.pane }))
          .child(div().flex_1().min_w(0).whitespace_nowrap().text_right().text_color(t.muted).child(String((place.get(a.address) ?? i) + 1)))
          .child(h_flex().w(14).flex_none().items_center().justify_center().child(this.status(t, a, true)));
      }
      const when = this.since(a);
      const idle = a.status === "idle" && !a.focused;
      const isPinned = a.pinned;
      const pin = div()
        .id(`pin-${a.address}`)
        .flex_none()
        .p(2)
        .rounded(4)
        .text_color(t.dim)
        .cursor_pointer()
        .hover((s) => s.bg(t.hover).text_color(t.foreground))
        .tooltip(isPinned ? "Unpin" : "Pin to the top")
        .on_click((_e, cx) => {
          cx.stop_propagation();
          run("terminal.pin", { terminal: a.address, pinned: !isPinned });
          // The row moves away from under the pointer, and no hover-out comes.
          this.hovered = null;
          cx.notify();
        })
        .child(svg(`mods/workspace-chrome/${isPinned ? "pin-off" : "pin"}.svg`).size(13));
      const blocked = a.status === "blocked";
      // Active rows green, dormant orange; blocked keeps its red alert.
      const sleeping = isDormant(a);
      const ink = blocked ? C.alert : sleeping ? C.dormant : C.active;
      const dim = blocked ? C.alert : sleeping ? C.dormantDim : C.activeDim;
      const title = titleOf(a);
      return v_flex()
        .id(`ag-${a.address}`)
        .px(4)
        .py(2)
        .flex_none()
        .when(a.focused, (el) => el.bg(C.hover))
        .cursor_pointer()
        .hover((s) => s.bg(C.hover))
        .on_hover((on, cx) => {
          if (on) this.hovered = a.address;
          else if (this.hovered === a.address) this.hovered = null;
          cx.notify();
        })
        .on_click(() => run("pane.focus", { pane: a.pane }))
        .child(h_flex().gap(8).items_center()
          .child(h_flex().w(14).h(14).flex_none().items_center().justify_center().border(1)
            .border_color(blocked ? C.alert : a.status === "idle" ? dim : ink).text_size(11)
            .text_color(ink).child(STATUS_MARK[a.status] ?? " "))
          .child(div().flex_1().min_w(0).truncate().text_color(blocked || !idle ? ink : dim).child(upper(title)))
          .when(Boolean(machine), el => el.child(div().id(`mach-${a.address}`).flex_none().text_color(dim)
            .when(tight && tag(machine) !== upper(machine), (d) => d.tooltip(upper(machine))).child(`[${tag(machine)}]`)))
          .when(subs.length > 0, el => el.child(fold(a, subs)))
          .when(this.hovered === a.address, el => el.child(pin))
          .when(this.hovered !== a.address && Boolean(when), el => el.child(div().flex_none().text_size(12).text_color(dim).child(upper(duration(now - when))))))
        // Dormant rows skip the status line: an empty bar reading IDLE repeats the title.
        .when(!isDormant(a), (el) => el.child(h_flex().pl(22).pt(3).pb(1).items_center().child(this.status(t, a, false, blocked ? null : ink))));
    };

    // Groups in list order: spaces (grouped) or priority sections. Agents of a
    // space are next to each other in agents(), so neighbours make a group.
    // Each section groups its own agents; ids carry the section so folds stay apart.
    const groupsOf = (members, dorm, pre = dorm ? "dor" : "act") => {
      const pins = members.filter((a) => a.pinned);
      const groups = pins.length ? [{ id: `${pre}-pinned`, label: "Pinned", status: null, members: pins }] : [];
      for (const a of members.filter((m) => !m.pinned)) {
        const r = rankOf(a) || RANK.idle;
        const id = `${pre}-${byPriority ? `sec-${r}` : `sp-${a.space}`}`;
        if (groups.at(-1)?.id === id) groups.at(-1).members.push(a);
        // Dormant by priority is one Idle group, which the DORMANT title already names: no header.
        else groups.push({ id, label: byPriority ? SECTION[r] : a.space_name || "", status: byPriority ? SECTION_STATUS[r] : null, members: [a], bare: dorm && byPriority });
      }
      return groups;
    };

    // A group's header; it folds the group. Folded, it says how many and the most urgent state.
    const header = (g) => {
      const open = !this.folded.has(g.id);
      const top = g.members.reduce((m, a) => ((RANK[a.status] ?? 0) > (RANK[m] ?? 0) ? a.status : m), null);
      return h_flex()
        .id(g.id)
        .px(8)
        .pt(4)
        .h(24)
        .flex_none()
        .gap(6)
        .items_center()
        .text_size(12)
        .cursor_pointer()
        .hover((s) => s.opacity(0.8))
        .on_click((_e, cx) => {
          open ? this.folded.add(g.id) : this.folded.delete(g.id);
          cx.notify();
        })
        .child(div().truncate().text_color(STATUS_COLOR[g.status] ?? C.peach).child(upper(g.label)))
        .when(byPriority || !open, (el) => el.child(div().text_color(C.muted).child(`· ${g.members.length}`)))
        .child(div().flex_1())
        .when(!open, (el) => el
          .when(!byPriority && top && top !== "idle", (el) => el.child(this.status(t, { status: top }, true)))
          .child(svg("mods/workspace-chrome/chevron-right.svg").size(11).flex_none().text_color(t.dim)));
    };
    const rowsOf = (members, dorm, pre) => groupsOf(members, dorm, pre)
      .flatMap((g) => [g.bare ? null : header(g), ...(this.folded.has(g.id) ? [] : g.members.flatMap(withKids))]).filter(Boolean);
    const active = list.filter((a) => !isDormant(a));
    const sleeping = list.filter((a) => isDormant(a) && !isRetiring(a));
    const retiring = list.filter(isRetiring);
    // A section title and the amber rule under it.
    const heading = (text, extra) => [
      h_flex().id(`head-${text}`).px(0).h(30).pt(2).pb(2).flex_none().items_center().justify_between()
        .child(div().font_family(HEAD).font_weight(700).text_size(19).text_color(C.peach).child(text))
        .when(Boolean(extra), (el) => el.child(extra)),
      div().flex_none().h(5).mb(2).bg(C.peach),
    ];
    const note = (text) => div().px(4).pt(4).pb(6).text_size(13).text_color(C.muted).child(text);
    const rows = collapsed
      ? list.flatMap(withKids)
      : [
          ...(active.length ? rowsOf(active, false) : [note(list.length ? "NO ACTIVE UNITS." : "NO UNITS REGISTERED. AGENTS SHOW UP HERE WHEN THEY REPORT THEIR STATUS.")]),
          ...(sleeping.length ? [div().flex_none().h(10), ...heading("DORMANT UNITS"), ...rowsOf(sleeping, true)] : []),
          ...(retiring.length ? [div().flex_none().h(10), ...heading("RETIRE"), ...rowsOf(retiring, true, "ret")] : []),
        ];

    return v_flex()
      .size_full()
      .min_h(0)
      .bg(C.ink)
      .text_size(14)
      // The block has no side padding: 12 px on the left here, 12 on the right (the scroll
      // bar's lane) on the heading and the list, so both margins match. The rail keeps 12 each side.
      .when(collapsed, (el) => el.px(12))
      .when(!collapsed, (el) => el.pl(12))
      // The top heading keeps the list's scroll-bar gutter, so its rule ends where DORMANT's does.
      .when(!collapsed, (el) => el.child(v_flex().flex_none().pr(12).children(heading("NEXUS REGISTRY",
        div()
          .id("ag-sort")
          .text_size(11)
          .text_color(C.peach)
          .hover((s) => s.text_color(t.foreground))
          .on_click(() => openOverlay({ mod: "bladerunner-agents", kind: "popup", width: 200, height: 140, props: { sortMenu: true } }))
          .tooltip(`Sort agents: ${sort.label}`)
          .child(svg(`mods/workspace-chrome/${sort.icon}.svg`).size(14))))))
      // A right gutter for the scroll bar, which GPUI paints over the list's own edge.
      // Local addition: the list's width and the font's character width, for [VK] (see `tight`).
      .child(div().id("ag-cw").absolute().top(0).left(0).opacity(0).whitespace_nowrap().text_size(14).child("MMMMMMMMMM")
        .on_size_change((size, cx) => { const w = size.width / 10; if (w > 0 && Math.abs(w - (this.charWidth ?? 0)) > 0.01) { this.charWidth = w; cx.notify(); } }))
      .child(v_flex().id("ag-list").flex_1().min_h(0).pl(0).pr(collapsed ? 14 : 12).overflow_y_scrollbar().mode("always")
        .on_size_change((size, cx) => { const w = Math.round(size.width); if (w !== this.listWidth) { this.listWidth = w; cx.notify(); } })
        .children(rows))
      .when(collapsed, (el) =>
        el.child(
          h_flex()
            .h(28)
            .items_center()
            .justify_center()
            .child(
              div()
                .id("collapse")
                .text_size(13)
                .text_color(t.dim)
                .hover((s) => s.text_color(t.foreground))
                .on_click(toggleSidebar)
                .child("»"),
            ),
        ),
      );
  }
}
