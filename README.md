<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Pendulum and SHM Lab

Simple harmonic motion for the physics lab: a simple pendulum, a mass on a spring, and the motion itself.

## What it does

- **Simple pendulum:** period `T = 2π√(L/g)`, frequency, and the value of `g` computed from a measured period `T = 4π²L/T²`, with the percentage difference from the standard `g`. The large-amplitude correction `T = T0 (1 + θ²/16 + 11θ⁴/3072)` is in the library for when the swing is wide.
- **Mass on a spring:** period `T = 2π√(m/k)`, frequency and angular frequency.
- **SHM state:** displacement, velocity and acceleration at a given time (`x = A cos(ωt)`, `a = -ω²x`), the maximum speed `Aω` and acceleration `Aω²`, the kinetic, potential and total energy, and a plot of displacement against time.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: pendulum, spring, SHM state and energy |
| `test.js` | Node tests: known values plus 600 random states |

## Tests

```
node test.js
```

Checks a one metre pendulum (2.006 s), length and period as inverses, `g` recovered from a measured period, that the large-amplitude correction only lengthens the period, the spring period and its two inverses, the SHM start and quarter-period points, and the validation errors. Then 600 random states check energy conservation, that `v` is the derivative of `x`, that `a = -ω²x`, and that the extremes are not exceeded.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Pendulum-SHM-Lab/

## Author

Amer Karim. Unofficial student tool.
