// Amer Karim Pendulum and SHM Lab - periods, g from timing, simple harmonic motion (no DOM)
(function (root) {
  'use strict';
  var PI = Math.PI;

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  function pendulumPeriod(L, g) {
    L = pos(L, 'L'); g = g === undefined ? 9.81 : pos(g, 'g');
    return 2 * PI * Math.sqrt(L / g);
  }

  // Large-amplitude correction: T = T0 (1 + theta0^2/16 + 11 theta0^4/3072), theta0 in degrees
  function pendulumPeriodAt(L, g, theta0Deg) {
    var T0 = pendulumPeriod(L, g);
    var th = real(theta0Deg, 'theta0') * PI / 180;
    if (Math.abs(theta0Deg) >= 90) throw new Error('زاوية الإزاحة لازم تكون أقل من 90 درجة');
    return T0 * (1 + th * th / 16 + 11 * Math.pow(th, 4) / 3072);
  }

  function pendulumLength(T, g) {
    T = pos(T, 'T'); g = g === undefined ? 9.81 : pos(g, 'g');
    return g * T * T / (4 * PI * PI);
  }

  // g measured in the lab from a length and a timed period
  function gFromPeriod(L, T) {
    L = pos(L, 'L'); T = pos(T, 'T');
    return 4 * PI * PI * L / (T * T);
  }

  function springPeriod(m, k) {
    m = pos(m, 'm'); k = pos(k, 'k');
    return 2 * PI * Math.sqrt(m / k);
  }
  function springK(m, T) { m = pos(m, 'm'); T = pos(T, 'T'); return 4 * PI * PI * m / (T * T); }
  function springM(k, T) { k = pos(k, 'k'); T = pos(T, 'T'); return k * T * T / (4 * PI * PI); }

  function omega(T) { return 2 * PI / pos(T, 'T'); }
  function frequency(T) { return 1 / pos(T, 'T'); }

  // x = A cos(w t + phi), phi in radians
  function state(A, w, t, phi, m) {
    A = real(A, 'A'); w = pos(w, 'w'); t = real(t, 't'); phi = phi === undefined ? 0 : real(phi, 'phi');
    var ph = w * t + phi;
    var x = A * Math.cos(ph);
    var v = -A * w * Math.sin(ph);
    var acc = -A * w * w * Math.cos(ph);
    var out = { x: x, v: v, a: acc, omega: w, phase: ph, vMax: A * w, aMax: A * w * w };
    if (m !== undefined && m !== null && m !== '') {
      var mm = pos(m, 'm');
      out.ke = 0.5 * mm * v * v;
      out.pe = 0.5 * mm * w * w * x * x;
      out.total = out.ke + out.pe;
      out.expectedTotal = 0.5 * mm * w * w * A * A;
    }
    return out;
  }

  var api = {
    pendulumPeriod: pendulumPeriod, pendulumPeriodAt: pendulumPeriodAt, pendulumLength: pendulumLength,
    gFromPeriod: gFromPeriod, springPeriod: springPeriod, springK: springK, springM: springM,
    omega: omega, frequency: frequency, state: state
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ShmCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
