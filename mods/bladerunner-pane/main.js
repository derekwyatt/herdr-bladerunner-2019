// Blade Runner pane header for the `bladerunner` layout, a copy of romulus-pane restyled:
//   [⌜ CLAUDE CODE ⌟] ~/dev/herdr-config ───────── WORKING █ █ █  [ENHANCE] [✕]
// Focused: the program sits on a hot-pink neon tab with corner brackets; otherwise cyan on black.
// Blocked: red, pulsing. Props from the app: { pane, terminal }. Click: focus the pane.

import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, home, shared } from "herdr";

const C = { amber: "#3ee8ff", dim: "#2fb3cc", label: "#3d8a9e", faint: "#1b4a5a", line: "#123642",
  screen: "#05080f", cream: "#c8306f", signBg: "#1a0711", signText: "#ff8fc0", ink: "#12030a", red: "#ff3b6b", edge: "#22304a" };
const WORD = { working: "WORKING", blocked: "AWAITING RESPONSE", done: "COMPLETE", idle: "IDLE" };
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
// A hatched bar that slides back and forth natively at its own random pace: 3 px stripes, 3 px apart.
const hatch = (key, w, h, color) => div().relative().w(w).h(h).flex_none().overflow_hidden()
  .child(h_flex().absolute().top(0).left(0).h(h).gap(3).loop("left", draw(`hatch:${key}`, () => ({ from: 0, to: -6, period: rint(420, 900) })))
    .children(Array.from({ length: Math.ceil(w / 6) + 2 }, () => div().w(3).h(h).flex_none().bg(color))));

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}

export default class BladeRunnerPane extends View {
  init() { this.width = 0; }

  me() {
    return panes().find((p) => p.pane === props()?.pane);
  }

  render() {
    const p = this.me();
    if (!p) return div();
    // A name someone gave the pane (pane.rename) comes first, as in Herdr's own pane header.
    const name = p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell";
    const st = p.status;
    const pane = p.pane;
    const lit = p.focused;
    const roomy = this.width === 0 || this.width > 520;
    // The buttons stay until the pane is very thin; the name and folder truncate first (2026-12-09).
    const keysFit = this.width === 0 || this.width > 240;
    // FULL: the fullscreen mod's toggle (F11), for this pane: focus it first, so a split tab zooms it.
    const full = Boolean((shared("fullscreen.state") ?? {})[shared("layout")]);
    const toggleFull = () => { run("pane.focus", { pane }); run("fullscreen.toggle"); };
    const key = (id, label, command, args) => h_flex().id(id).h(22).px(8).flex_none().items_center().border(1)
      .border_color(C.faint).text_color(C.dim).text_size(12)
      .cursor_pointer().hover((s) => s.border_color(C.amber))
      .on_click((_e, cx) => { cx.stop_propagation(); if (typeof command === "function") command(); else run(command, args); })
      .child(label);
    const title = lit
      ? h_flex().h_full().flex_shrink(1).min_w(0).px(12).gap(8).items_center().bg(C.signBg).border_r(1).border_color(C.cream).text_color(C.signText).font_semibold()
        .child("⌜").child(div().min_w(0).max_w(240).truncate().child(name.toUpperCase())).child("⌟")
      : h_flex().h_full().flex_shrink(1).min_w(0).pl(12).items_center().text_color(C.dim).child(div().min_w(0).max_w(240).truncate().child(name.toUpperCase()));
    return h_flex().id(`pane-head-${pane}`).size_full().pr(6).gap(12).items_center().bg(C.screen)
      .border_b(1).border_color(C.edge).text_size(14)
      .on_size_change((size, cx) => { if (Math.abs(size.width - this.width) > 1) { this.width = size.width; cx.notify(); } })
      .on_click(() => run("pane.focus", { pane }))
      .child(title)
      .child(div().flex_shrink(1).min_w(0).max_w(360).truncate().text_color(lit ? C.dim : C.label).child(folder(p.cwd)))
      .child(div().flex_1().min_w(10).h(0).border_t(1).border_color(C.line))
      .when(Boolean(WORD[st]), (el) => el.child(h_flex().flex_none().gap(8).items_center()
        .text_color(st === "blocked" ? C.red : lit ? C.amber : C.dim)
        .when(st === "blocked", (e) => e.loop("opacity", pulse(pane)))
        .child(WORD[st])
        .when(st === "working", (e) => e.child(hatch(`${pane}:${st}`, 40, 10, lit ? C.amber : C.dim)))))
      .when(keysFit, (el) => el
        .child(key(`ph-f-${pane}`, full ? "EXIT FULL" : "FULL", toggleFull))
        .child(key(`ph-z-${pane}`, p.zoomed ? "PULL BACK" : "ENHANCE", "pane.zoom", { pane }))
        .child(key(`ph-x-${pane}`, "✕", "pane.close", { pane })));
  }
}
