import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a one metre pendulum swings in about two seconds at g = 9.8", () => {
  const T = S.pendulumPeriod(1);
  close(T, 2 * Math.PI * Math.sqrt(1 / 9.8), 1e-12, "period");
  close(T, 2.0071, 1e-4, "the number from the textbook");
  close(S.pendulumPeriod(4), 2 * T, 1e-12, "four times the length is twice the period");
});

test("the large amplitude correction lengthens the period", () => {
  const small = S.pendulumPeriod(1);
  const at30 = S.pendulumPeriodAt(1, 9.8, 30);
  const at60 = S.pendulumPeriodAt(1, 9.8, 60);
  assert.ok(at30 > small && at60 > at30, "bigger swing, longer period");
  const th = 30 * Math.PI / 180;
  close(at30, small * (1 + th * th / 16 + 11 * Math.pow(th, 4) / 3072), 1e-12, "the correction formula");
  close(S.pendulumPeriodAt(1, 9.8, 0), small, 1e-12, "no swing, no correction");
  assert.throws(() => S.pendulumPeriodAt(1, 9.8, 90), /أقل من 90/);
});

test("length from a period and back", () => {
  const L = S.pendulumLength(2);
  close(L, 9.8 * 4 / (4 * Math.PI * Math.PI), 1e-12, "length for a 2 s pendulum");
  close(S.pendulumPeriod(L), 2, 1e-12, "round trip");
});

test("g measured in the lab from length and period", () => {
  close(S.gFromPeriod(1, S.pendulumPeriod(1)), 9.8, 1e-9, "round trip at g = 9.8");
  close(S.gFromPeriod(1, S.pendulumPeriod(1, 9.81)), 9.81, 1e-9, "the same formula recovers 9.81");
  close(S.gFromPeriod(0.25, S.pendulumPeriod(0.25) / 2 + S.pendulumPeriod(0.25) / 2), 9.8, 1e-9, "a quarter of a metre");
});

test("spring period, stiffness and mass", () => {
  const T = S.springPeriod(0.5, 20);
  close(T, 2 * Math.PI * Math.sqrt(0.5 / 20), 1e-12, "period");
  close(S.springK(0.5, T), 20, 1e-9, "stiffness back");
  close(S.springM(20, T), 0.5, 1e-9, "mass back");
});

test("omega and frequency", () => {
  close(S.omega(2), Math.PI, 1e-12, "omega");
  close(S.frequency(2), 0.5, 1e-12, "frequency");
  close(S.frequency(S.omega(3) === 0 ? 1 : 3), 1 / 3, 1e-12, "period to frequency");
});

test("the state of an oscillator at the extreme", () => {
  const st = S.state(2, Math.PI, 0, 0, 1);
  close(st.x, 2, 1e-12, "at the amplitude");
  close(st.v, 0, 1e-12, "velocity is zero at the extreme");
  close(st.a, -2 * Math.PI * Math.PI, 1e-12, "acceleration is at its largest, toward the middle");
  close(st.ke, 0, 1e-12, "no kinetic energy");
  close(st.pe, 2 * Math.PI * Math.PI, 1e-9, "all potential");
  close(st.total, st.expectedTotal, 1e-9, "the total is the expected total");
});

test("energy is conserved through the whole cycle", () => {
  const A = 0.05, w = 2 * Math.PI, m = 0.2;
  const expected = 0.5 * m * w * w * A * A;
  for (let i = 0; i <= 40; i += 1) {
    const st = S.state(A, w, i / 40, 0, m);
    close(st.ke + st.pe, expected, 1e-12, `energy at t = ${i / 40}`);
    close(st.total, expected, 1e-12, "total");
  }
});

test("position, velocity and acceleration follow the cosine, sine and minus cosine", () => {
  const A = 3, w = 1.5;
  for (const t of [0, 0.3, 1, 2.5]) {
    const st = S.state(A, w, t, 0);
    close(st.x, A * Math.cos(w * t), 1e-12, "x");
    close(st.v, -A * w * Math.sin(w * t), 1e-12, "v");
    close(st.a, -w * w * st.x, 1e-12, "a = -omega squared x");
  }
});

test("a phase shift moves the motion in time", () => {
  const a = S.state(2, 1, 0, 0);
  const b = S.state(2, 1, Math.PI / 2, 0);
  close(a.x, 2, 1e-12, "starts at the amplitude");
  close(b.x, 0, 1e-12, "a quarter period later it is at the middle");
  const c = S.state(2, 1, 0, Math.PI / 2);
  close(c.x, 0, 1e-12, "a phase of pi/2 starts at the middle");
});

test("refusals", () => {
  assert.throws(() => S.pendulumPeriod(0), /أكبر من صفر/);
  assert.throws(() => S.pendulumPeriod(-1), /أكبر من صفر/);
  assert.throws(() => S.pendulumPeriod(1, 0), /أكبر من صفر/);
  assert.throws(() => S.gFromPeriod(1, 0), /أكبر من صفر/);
  assert.throws(() => S.springPeriod(0, 20), /أكبر من صفر/);
  assert.throws(() => S.state(2, 0, 0), /أكبر من صفر/);
  assert.throws(() => S.state(NaN, 1, 0), /مش رقم/);
  assert.throws(() => S.frequency(0), /أكبر من صفر/);
});
