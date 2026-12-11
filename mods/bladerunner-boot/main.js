// Blade Runner wake-up sequence: a full-window dialog the plate opens once per app run.
// Four stages, 6.8 seconds in all:
//   1 LAMP        0.0–0.8 s  everything dark but the plate's unicorn, flickering on
//   2 TITLE CARD  0.8–2.8 s  the opening card: "HERDR" over this month and year, in red
//   3 BASELINE    2.8–5.0 s  a Voight-Kampff eye, its iris breathing, while a calibration line types in
//   4 READY       5.0–6.8 s  live values (time, machines), then a checklist
// Then it closes itself. A click or Esc skips it. The stage changes are four one-shot
// timers; the typing, the blink and the unicorn's flicker are native animations.

import { View, div, svg } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, spaces, agents, machines, updates } from "herdr";

const C = { black: "#020306", cyan: "#3ee8ff", dim: "#2fb3cc", label: "#3d8a9e", red: "#e0303a", pink: "#ff2e88",
  orange: "#ff9e4a", pale: "#6f86a8" };
const HEAD = "Barlow Semi Condensed";
const STAGES = [800, 2800, 5000, 6800];
const MONTHS = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
const two = (n) => String(n).padStart(2, "0");
const BLINK = { from: 0.15, to: 1, period: 700 };

// The typed line as .frames(): one more letter every 60 ms, then held (the list is long
// enough that it never loops while the stage shows).
function typed(text) {
  const out = [];
  for (let i = 1; i <= text.length; i++) out.push(text.slice(0, i));
  for (let i = 0; i < 60; i++) out.push(text);
  return out;
}

export default class BladeRunnerBoot extends View {
  init(_props, cx) {
    this.stage = 0;
    STAGES.forEach((ms, i) => cx.timer.after(ms, (cx) => {
      if (i === STAGES.length - 1) return this.close();
      this.stage = i + 1;
      cx.notify();
    }));
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    closeOverlay(props().overlay);
  }

  // Where the plate's unicorn (bladerunner-frame) sits in the layout: root padding 16, plate 68
  // wide and 104 tall, the unicorn head (60 square) centred, 10 px up from the plate's foot.
  lamp() {
    return div().size_full().relative()
      .child(svg("mods/bladerunner-frame/unicorn.svg").absolute().left(20).top(50).w(60).h(60).text_color("#8197b9")
        .loop("opacity", { from: 0.2, to: 1, period: 500 }));
  }

  // The opening card: a place name, then the month and year, in thin red capitals.
  title() {
    const d = new Date();
    return v_flex().size_full().items_center().justify_center().gap(6)
      .child(div().font_family(HEAD).font_weight(500).text_size(44).text_color(C.red).child("HERDR"))
      .child(div().font_family(HEAD).font_weight(500).text_size(30).text_color(C.red)
        .child(`${MONTHS[d.getMonth()]}, ${d.getFullYear()}`));
  }

  baseline() {
    return v_flex().size_full().items_center().justify_center().gap(28)
      .child(div().relative().w(400).h(160)
        .child(svg("mods/bladerunner-frame/eye.svg").absolute().left(0).top(0).w(400).h(160).text_color(C.cyan)
          .loop("opacity", { from: 0.55, to: 1, period: 1400 })))
      .child(h_flex().font_family(HEAD).font_weight(700).text_size(30).text_color(C.cyan)
        .child(div().frames(typed("VOIGHT-KAMPFF BASELINE · CALIBRATING"), 60))
        .child(div().loop("opacity", BLINK).child("_")))
      .child(div().relative().w(420).h(6).bg("#0b2a36").overflow_hidden()
        .child(div().absolute().top(0).h(6).w(90).bg(C.pink).loop("left", { from: 0, to: 330, period: 1400 })));
  }

  ready() {
    const d = new Date();
    const time = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}  ${two(d.getHours())}:${two(d.getMinutes())}`;
    const remote = (machines() ?? []).filter((m) => !m.temporary).length;
    const sp = spaces().length, ag = agents().length;
    const row = (label, value) => h_flex().gap(24)
      .child(div().w(220).text_size(18).text_color(C.dim).child(label))
      .child(div().font_family(HEAD).font_weight(700).text_size(24).text_color(C.cyan).child(value));
    const check = (text) => div().text_size(16).text_color(C.cyan).child(`✓ ${text}`);
    return v_flex().size_full().px(48).pt(48)
      .child(h_flex().gap(10).child(div().w(260).h(6).rounded(3).bg(C.pink)).child(div().w(34).h(6).rounded(3).bg(C.orange)))
      .child(h_flex().mt(10).justify_between().text_size(18).text_color(C.cyan)
        .child("BASELINE NOMINAL")
        .child(`CORE ${updates()?.core?.version ?? "ONLINE"}`))
      .child(v_flex().mt(60).gap(6)
        .child(row("LOCAL TIME", time))
        .child(row("SECTOR", "THIS COMPUTER"))
        .child(row("MACHINES", `${two(Math.max(remote, 1))} IN RANGE`)))
      .child(div().flex_1())
      .child(v_flex().mb(48).px(18).py(14).gap(6).border_l(4).border_color(C.pink)
        .child(check(`RESTORING ${sp} DISTRICT${sp === 1 ? "" : "S"}`))
        .child(check(`REATTACHING ${ag} UNIT${ag === 1 ? "" : "S"}`))
        .child(div().text_size(16).text_color(C.orange).loop("opacity", BLINK).child("▸ OPENING LAYOUT BLADE RUNNER 2019")));
  }

  render() {
    const screen = [() => this.lamp(), () => this.title(), () => this.baseline(), () => this.ready()][this.stage]();
    return div().id("bladerunner-boot").size_full().bg(C.black).cursor_pointer()
      .on_click(() => this.close())
      .child(screen);
  }
}
