const S = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// a one metre pendulum in Cairo gravity
close(S.pendulumPeriod(1, 9.81), 2 * Math.PI * Math.sqrt(1 / 9.81));
a.ok(Math.abs(S.pendulumPeriod(1, 9.81) - 2.0064) < 1e-3);

// length and period are inverses
for (const L of [0.2, 0.5, 1, 2.5]) {
  close(S.pendulumLength(S.pendulumPeriod(L, 9.81), 9.81), L, 1e-12);
}
// measuring g from a length and a period
close(S.gFromPeriod(0.75, 1.738), 9.81, 0.01);
close(S.gFromPeriod(1, S.pendulumPeriod(1, 9.81)), 9.81, 1e-12);

// the large-amplitude correction only lengthens the period
a.ok(S.pendulumPeriodAt(1, 9.81, 30) > S.pendulumPeriod(1, 9.81));
close(S.pendulumPeriodAt(1, 9.81, 0), S.pendulumPeriod(1, 9.81), 1e-12);
a.throws(() => S.pendulumPeriodAt(1, 9.81, 95));

// spring-mass
close(S.springPeriod(0.5, 20), 2 * Math.PI * Math.sqrt(0.5 / 20));
close(S.springK(0.5, S.springPeriod(0.5, 20)), 20, 1e-12);
close(S.springM(20, S.springPeriod(0.5, 20)), 0.5, 1e-12);

// omega and frequency
close(S.omega(2), Math.PI);
close(S.frequency(2), 0.5);

// SHM state at t = 0 is the amplitude, velocity zero
let st = S.state(0.1, 5, 0, 0, 2);
close(st.x, 0.1); close(st.v, 0); close(st.a, -0.1 * 25);
close(st.vMax, 0.5); close(st.aMax, 2.5);

// quarter period later it is at the centre, moving fastest
st = S.state(0.1, 5, Math.PI / 10, 0, 2);
close(st.x, 0, 1e-12); close(Math.abs(st.v), 0.5, 1e-12);

// validation
a.throws(() => S.pendulumPeriod(0, 9.81));
a.throws(() => S.pendulumPeriod(1, 0));
a.throws(() => S.springPeriod(-1, 2));
a.throws(() => S.gFromPeriod(1, 0));

// random: energy is conserved, velocity is the derivative of x, extremes hold
let seed = 31;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 600; i++) {
  const A = 0.01 + rnd() * 5, w = 0.5 + rnd() * 20, t = rnd() * 20, phi = (rnd() - 0.5) * 6, m = 0.1 + rnd() * 10;
  const s = S.state(A, w, t, phi, m);
  close(s.ke + s.pe, s.expectedTotal, 1e-9);
  a.ok(Math.abs(s.x) <= A + 1e-12);
  a.ok(Math.abs(s.v) <= s.vMax + 1e-12);
  // numeric derivative of x equals v
  const h = 1e-6;
  const x1 = S.state(A, w, t + h, phi).x, x0 = S.state(A, w, t - h, phi).x;
  close((x1 - x0) / (2 * h), s.v, 1e-4);
  // a = -w^2 x
  close(s.a, -w * w * s.x, 1e-12);
}
console.log('pendulum and SHM tests passed (600 random states)');
