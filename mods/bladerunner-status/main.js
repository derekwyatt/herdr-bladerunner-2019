// Blade Runner status bar for the `bladerunner` layout, a copy of romulus-status restyled:
// counts in boxed neon digits, like a spinner's dashboard readout.
//   LOCAL TIME 10 NOV 2026 | DISTRICTS [0][3]  UNITS [0][2]  WORKING [0][1]  BLOCKED [0][0]  MACHINES [0][3]   CTRL+SHIFT+P COMMANDS  [1][4]:[2][2]
// BLOCKED turns red and pulses when above zero.

import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { spaces, agents, machines, run, window, keys, shared, layoutOptions } from "herdr";
// Local: the palette is palette-nav (Herdr's palette with ctrl+n / ctrl+p), as ctrl+shift+p opens it.
// A press while it's open dismisses it (its heartbeat is fresh): don't open it again.
const openPalette = () => {
  // The layout's "palette" option: Herdr's own palette unless palette-nav is chosen.
  if (layoutOptions().palette !== "palette-nav") { run("app.palette"); return; }
  const alive = shared("palette-nav.alive");
  if (alive && Date.now() - alive.at < 700) run("overlay.close", { id: alive.overlay });
  else run("mod.open", { name: "palette-nav" });
};


const C = { amber: "#3ee8ff", dim: "#2fb3cc", label: "#3d8a9e", faint: "#1b4a5a", edge: "#22304a", red: "#ff3b6b",
  orange: "#ff9e4a", pink: "#ff2e88" };
const PULSE = { from: 0.3, to: 1, period: 1000 };
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const two = (n) => String(n).padStart(2, "0");
const clock = () => { const d = new Date(); return `${two(d.getHours())}${two(d.getMinutes())}`; };
const today = () => { const d = new Date(); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

const digit = (ch, color) => h_flex().w(18).h(26).flex_none().items_center().justify_center().border(1).border_color(color)
  .text_size(18).text_color(color).child(ch);

export default class BladeRunnerStatus extends View {
  init(_props, cx) {
    this.time = clock();
    this.date = today();
    cx.timer.every(10000, (cx) => {
      const now = clock();
      if (now !== this.time) { this.time = now; this.date = today(); cx.notify(); }
    });
  }

  // The palette key as actually bound, not a hardcoded one.
  hint() {
    const mac = window()?.platform === "macos";
    const mod = { cmd: mac ? "⌘" : "Ctrl+", ctrl: mac ? "⌃" : "Ctrl+", shift: mac ? "⇧" : "Shift+", alt: mac ? "⌥" : "Alt+", option: mac ? "⌥" : "Alt+" };
    const b = keys().find((k) => k.section === "global" && k.action === "app.palette");
    const parts = b && b.keys.endsWith("--") ? [...b.keys.slice(0, -2).split("-"), "-"] : b?.keys.split("-");
    const key = parts && parts.map((p) => mod[p.toLowerCase()] ?? p.toUpperCase()).join("");
    return key ? `${key} COMMANDS` : "COMMANDS";
  }

  counter(label, n, color, pulse = false) {
    const s = two(Math.min(n, 99));
    return h_flex().flex_none().gap(8).items_center().text_color(color)
      .when(pulse, (el) => el.loop("opacity", this.pulse ??= { ...PULSE, period: Math.round(750 + Math.random() * 550) }))
      .child(div().text_size(12).child(label))
      .child(h_flex().gap(2).child(digit(s[0], color)).child(digit(s[1], color)));
  }

  render() {
    const list = agents();
    const blocked = list.filter((a) => a.status === "blocked").length;
    const working = list.filter((a) => a.status === "working").length;
    const machineCount = (machines() ?? []).filter((m) => !m.temporary).length || 1;
    return h_flex().size_full().gap(16).items_center().whitespace_nowrap().text_color(C.amber)
      .child(v_flex().flex_none()
        .child(div().text_size(10).text_color(C.label).child("LOCAL TIME"))
        .child(div().text_size(14).child(this.date)))
      .child(div().w(0).h(34).flex_none().border_l(1).border_color(C.edge))
      .child(this.counter("DISTRICTS", spaces().length, C.amber))
      .child(this.counter("UNITS", list.length, C.amber))
      .child(this.counter("WORKING", working, C.amber))
      .child(this.counter("BLOCKED", blocked, blocked ? C.red : C.amber, blocked > 0))
      .child(this.counter("MACHINES", machineCount, C.orange))
      .child(div().flex_1())
      .child(h_flex().id("palette").h(26).px(10).flex_none().items_center().border(1).border_color(C.faint)
        .text_size(13).text_color(C.dim).cursor_pointer().hover((s) => s.border_color(C.amber))
        .on_click(() => openPalette()).child(this.hint()))
      .child(h_flex().flex_none().gap(2).items_center()
        .child(digit(this.time[0], C.pink)).child(digit(this.time[1], C.pink))
        .child(div().w(10).text_size(18).text_center().text_color(C.pink).loop("opacity", { from: 0.2, to: 1, period: 2000 }).child(":"))
        .child(digit(this.time[2], C.pink)).child(digit(this.time[3], C.pink)));
  }
}
