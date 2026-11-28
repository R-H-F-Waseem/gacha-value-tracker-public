// Exchange-rate statistics used by the page.
//
// Every series is S = units of local currency per 1 US dollar, oldest first, one value per
// trading day. A HIGHER S means the local currency is weaker, so a fixed local store price costs
// FEWER dollars.
//
//   log return           r_t = ln(S_t / S_{t-1})
//   realised volatility  stdev(r, 60d) * sqrt(252), annualised
//   typical move         vol * sqrt(days / 252)            (one standard deviation over a horizon)
//   z-score              (ln S_t - mean(ln S, 90d)) / stdev(ln S, 90d)
//   percentile rank      share of the last 252 trading days with S <= S_t
//   break-even fee       US price / foreign price in USD - 1
//   chance of cheaper    P(dollar cost is at least x lower after n days), driftless random walk
//
// These describe history and uncertainty. They do not forecast: over a few weeks, exchange rates
// are close to a random walk, which is exactly the assumption the "chance of cheaper" figure uses.
(function (root) {
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const stdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  const last = (a, n) => a.slice(-n);
  const MIN_DAYS = 120;

  // Standard normal CDF (Abramowitz & Stegun 7.1.26, absolute error under 1.5e-7).
  function normCdf(x) {
    const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), z = Math.abs(x) / Math.SQRT2;
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
    return x >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
  }

  // Summary of a daily rate series, or null without enough daily data.
  function describe(series) {
    if (!series || series.length < MIN_DAYS) return null;
    const S = series[series.length - 1];
    const logs = series.map(Math.log), win = last(logs, 90), sd90 = stdev(win);
    const returns = logs.slice(1).map((v, i) => v - logs[i]);
    const year = last(series, 252), vol = stdev(last(returns, 60)) * Math.sqrt(252);
    return {
      days: series.length, rate: S, vol,
      move1m: vol * Math.sqrt(21 / 252),
      z: sd90 > 0 ? (Math.log(S) - mean(win)) / sd90 : 0,
      pctile: year.filter(v => v <= S).length / year.length,
    };
  }

  // Chance that a fixed local price costs at least `drop` (0.02 = 2%) fewer dollars after `days`
  // trading days, if the log rate follows a random walk with no drift and volatility `vol`.
  //   end:   cheaper by that much on the final day          = 1 - Phi(k / sigma)
  //   touch: reaches that price at any point along the way  = 2 * end   (reflection principle)
  // where k = -ln(1 - drop) and sigma = vol * sqrt(days / 252).
  function chanceCheaper(vol, days, drop) {
    const sigma = vol * Math.sqrt(days / 252);
    if (!(sigma > 0)) return { end: 0, touch: 0 };
    const end = 1 - normCdf(-Math.log(1 - drop) / sigma);
    return { end, touch: Math.min(1, 2 * end) };
  }

  // Largest exchange fee (as a fraction) that still leaves the foreign store no dearer than the US.
  const breakEvenFee = (foreignUsd, usUsd) => usUsd / foreignUsd - 1;

  const api = { describe, chanceCheaper, breakEvenFee, normCdf, MIN_DAYS };
  root.FxStats = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
