// Blade Runner alert for the `bladerunner` layout: a Voight-Kampff readout floating over the
// work area, shown only while an agent is blocked:
//   ── (eye) ── RESPONSE REQUIRED ─────────────
//   ▏ HERDR-CONFIG/CLAUDE CODE AWAITING RESPONSE   [OPEN] ▕
//   OPEN FOCUSES THE UNIT
// The eye's iris pulses like the machine's bellows. OPEN focuses that agent's pane.
// Renders nothing (and so hides) when no agent needs the person.

import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { agents, run } from "herdr";

const C = { bg: "#12030a", panel: "#24061a", rim: "#ff2e88", text: "#ff9cc8", bright: "#ffe0ef", note: "#d86a9e",
  key: "#3ee8ff", keyInk: "#021219", keyEdge: "#060a12" };
const HEAD = "Barlow Semi Condensed";
const rint = (a, b) => Math.round(a + Math.random() * (b - a));
// A new random look each time the alert appears: the eye's and the heading's pulse. Kept while
// it shows (a loop whose numbers changed on every redraw would restart).
const newLook = () => ({
  eye: { from: rint(30, 50) / 100, to: 1, period: rint(1200, 2200) },
  head: { from: rint(25, 40) / 100, to: 1, period: rint(750, 1300) },
});

export default class BladeRunnerAlert extends View {
  render() {
    const blocked = agents().filter((a) => a.status === "blocked");
    if (!blocked.length) { this.look = null; return div(); }
    const look = (this.look ??= newLook());
    const a = blocked[0];
    const n = blocked.length;
    const who = [a.space_name, a.program?.name].filter(Boolean).join("/").toUpperCase();
    return v_flex().w(560).px(16).pt(10).pb(12).gap(8).items_center().bg(C.bg).border(2).border_color(C.rim).text_color(C.text)
      .child(h_flex().w_full().gap(10).items_center()
        .child(div().w(18).h(0).border_t(1).border_color(C.rim))
        .child(svg("mods/bladerunner-frame/mark.svg").w(32).h(12).text_color(C.rim).loop("opacity", look.eye))
        .child(div().text_size(12).loop("opacity", look.head).child("RESPONSE REQUIRED"))
        .child(div().flex_1().h(0).border_t(1).border_color(C.rim)))
      .child(h_flex().w_full().px(14).py(8).gap(12).items_center().justify_between().bg(C.panel)
        .border_l(2).border_r(2).border_color(C.text)
        .child(div().flex_1().min_w(0).truncate().font_family(HEAD).font_weight(700).text_size(20).text_color(C.bright)
          .child(`${who} AWAITING RESPONSE`))
        .child(h_flex().id("alert-open").h(30).px(16).flex_none().items_center().bg(C.key).border(2).border_color(C.keyEdge)
          .rounded(3).text_size(14).text_color(C.keyInk).cursor_pointer().hover((s) => s.opacity(0.85))
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_click(() => run("pane.focus", { pane: a.pane }))
          .child("OPEN")))
      .child(div().text_size(12).text_color(C.note).child(n > 1 ? `${n} UNITS BLOCKED · OPEN GOES TO THE FIRST` : "OPEN FOCUSES THE UNIT"));
  }
}
