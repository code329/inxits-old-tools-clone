// LOCAL ONLY - do not commit.
// Answers the scheme APIs in the browser with made-up sample data, so every
// page can be used without the backend or database. Every fund, AMC, stock and
// manager here is fictional. Switched on by USE_MOCK_DATA in App/devBypass.ts.
import CryptoJS from "crypto-js";
import { AES_KEY_ENCRYPTION_RESPONSE } from "@App/utils/constants";

const DAY = 86400000;
const CRORE = 10000000;

/* ---------- helpers ---------- */
const r2 = (n: number) => Math.round(n * 100) / 100;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const avg = (a: number[]) => (a.length ? sum(a) / a.length : 0);
// Repeatable pseudo-random number in [min, max) for a given seed.
const rnd = (seed: number, min = 0, max = 1) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return min + (x - Math.floor(x)) * (max - min);
};
const rnd2 = (seed: number, min: number, max: number) => r2(rnd(seed, min, max));
const list = (v: any): any[] => {
  let val = v;
  if (typeof val === "string") {
    try {
      val = JSON.parse(val);
    } catch {}
  }
  return val === undefined || val === null || val === "" ? [] : [].concat(val);
};
const nums = (v: any): number[] => list(v).map(Number).filter((n) => !isNaN(n));
const iso = (d: Date | number) => {
  const x = new Date(d);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};
// The pages send dates such as 2026-1-5, which must be read as local dates.
const toDate = (v: any, fallback: Date): Date => {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(v ?? ""));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : fallback;
};
const yearsAgo = (y: number) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - y);
  return d;
};
const monthNames = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const lastMonths = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (n - i));
    return `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
  });
// Splits a total into the given parts using seeded weights.
const split = (seed: number, keys: string[], total = 100): Record<string, number> => {
  const w = keys.map((_, i) => rnd(seed + i * 7.3, 1, 10));
  const t = sum(w);
  return Object.fromEntries(keys.map((k, i) => [k, r2((w[i] / t) * total)]));
};
const range = (values: number[]) => ({
  getMinValue: values.length ? Math.min(...values) : 0,
  getMaxValue: values.length ? Math.max(...values) : 0,
});

/* ---------- master data ---------- */
const AMCS = ["Aster", "Banyan", "Cedar", "Deodar", "Elm", "Fern", "Gulmohar", "Harbour"].map(
  (n, i) => ({ id: i + 1, name: `Demo ${n}`, Name: `Demo ${n} Mutual Fund` })
);

const CATEGORIES = [
  { ID: 1, id: 1, Name: "Equity", subs: [[1, "Large Cap"], [2, "Mid Cap"], [3, "Small Cap"], [4, "Flexi Cap"], [5, "ELSS"]] },
  { ID: 2, id: 2, Name: "Debt", subs: [[10, "Liquid"], [11, "Corporate Bond"], [12, "Gilt"]] },
  { ID: 3, id: 3, Name: "Hybrid", subs: [[30, "Aggressive Hybrid"], [31, "Balanced Advantage"], [32, "Multi Asset Allocation"]] },
  { ID: 4, id: 4, Name: "Others", subs: [[20, "Index Funds"], [40, "ETF"]] },
].map(({ subs, ...c }) => ({
  ...c,
  scheme_subcategories: subs.map(([id, Name]) => ({ id: id as number, Name: Name as string })),
}));

const MANAGERS = ["Aarav", "Bela", "Chirag", "Diya", "Eshan", "Farida", "Gopal", "Hema"].map((n, i) => ({
  manager_id: 101 + i,
  manager_name: `Demo Manager ${n}`,
}));

const SECTORS = ["Basic Materials", "Communication Services", "Consumer Cyclical", "Consumer Defensive",
  "Energy", "Financial Services", "Healthcare", "Industrials", "Others", "Real Estate", "Technology", "Utilities"];

const STOCKS = ["Bank", "Software", "Motors", "Pharma", "Power", "Steel", "Cement", "Foods", "Telecom", "Finance",
  "Oil", "Retail", "Chemicals", "Realty", "Logistics", "Textiles", "Insurance", "Electronics", "Paints", "Hotels",
  "Fertilisers", "Shipping", "Cables", "Paper", "Media"].map((n, i) => ({
  name: `Demo ${n} Ltd`,
  ticker: `DEMO${i + 1}`,
}));
const BONDS = ["Govt Bond 2031", "Govt Bond 2034", "Finance NCD 2028", "Power Bond 2029", "Housing NCD 2027", "Rail Bond 2030"]
  .map((n) => `Demo ${n}`);
const RATINGS = ["SOV", "AAA", "AA", "A", "UNRATED"];

// Smooth, repeatable NAV for any scheme on any date.
function navAt(id: number, time: number, growth = 12) {
  const t = (time - Date.UTC(2008, 0, 1)) / (365.25 * DAY);
  const rate = growth / 100 + rnd(id + 60, -0.02, 0.03);
  const swing = growth < 8 ? 0.004 : 0.06;
  const wave = Math.sin(t * 2.1 + id) + 0.5 * Math.sin(t * 6.7 + id * 2) + 0.25 * Math.sin(t * 23 + id * 3);
  return 10 * Math.exp(rate * t) * (1 + swing * wave);
}

const buildScheme = (id: number, amc: any, category: any, sub: any) => {
  const equityLike = category.ID === 1 || category.ID === 4;
  const debt = category.ID === 2;
  const growth = debt ? 6.5 : category.ID === 3 ? 10 : 12.5;
  const ret = (k: number, spread = debt ? 1 : 5) => r2(growth + rnd(id * 3 + k, -spread, spread));
  const plan = `${amc.name} ${sub.Name} Fund`;
  const manager = MANAGERS[id % MANAGERS.length];
  const nav = r2(navAt(id, Date.now(), growth));
  const prev = navAt(id, Date.now() - DAY, growth);
  const inception = new Date(2008 + (id % 10), id % 12, 1 + (id % 27));

  const ratios: any = {
    AnnualReportTurnoverRatio: rnd2(id + 400, 15, 90),
    YTM: rnd2(id + 401, 6, 8), ModifiedDuration: rnd2(id + 402, 0.5, 6), AverageMaturity: rnd2(id + 403, 0.6, 9),
    AverageCreditQuality: debt ? "AAA" : null, TrackingError3Yr: rnd2(id + 404, 0.05, 0.6),
  };
  [1, 3, 5, 10].forEach((y) => {
    const s = id * 11 + y;
    Object.assign(ratios, {
      [`Alpha${y}Yr`]: rnd2(s + 1, -3, 6), [`Beta${y}Yr`]: rnd2(s + 2, 0.7, 1.2),
      [`SharpeRatio${y}Yr`]: rnd2(s + 3, 0.3, 1.8), [`SortinoRatio${y}Yr`]: rnd2(s + 4, 0.5, 2.6),
      [`StandardDeviation${y}Yr`]: debt ? rnd2(s + 5, 0.5, 3) : rnd2(s + 5, 10, 19), [`Mean${y}Yr`]: ret(50 + y),
      [`Information${y}Yr`]: rnd2(s + 6, -0.5, 1.4), [`Treynor${y}Yr`]: rnd2(s + 7, 4, 18),
      [`MaxDrawdown${y}Yr`]: debt ? rnd2(s + 8, -3, -0.2) : rnd2(s + 8, -28, -6),
      [`CaptureUpside${y}Yr`]: rnd2(s + 9, 85, 118), [`CaptureDownside${y}Yr`]: rnd2(s + 10, 70, 112),
      [`RSquared${y}Yr`]: rnd2(s + 11, 75, 98),
    });
  });
  ["Mean", "Alpha", "Beta", "StandardDeviation", "Sharpe", "Information", "Sortino"].forEach((k, i) => {
    ratios[`${k}3YrRating`] = 1 + Math.floor(rnd(id * 5 + i, 0, 5));
  });

  const caps = split(id + 900, ["marketcap_giant", "marketcap_large", "marketcap_mid", "marketcap_small", "marketcap_micro"], 92);
  return {
    id, key: id, name: plan, ms_fullname: `${plan} - Regular - Growth`,
    schemeISIN: `INDEMO${String(id).padStart(6, "0")}`, scheme_type: "R",
    amc_id: amc.id, categoryid: category.ID, subcategory_id: sub.id, benchmark_id: sub.id,
    amc_master: { id: amc.id, Name: amc.Name },
    scheme_category: { ID: category.ID, id: category.ID, Name: category.Name },
    scheme_subcategory: { id: sub.id, Name: sub.Name },
    scheme_benchmark: { benchmark_name: `Demo ${sub.Name} Index TRI` },
    scheme_benchmark_mappings: [{ benchmark_id_FK: sub.id, scheme_benchmarks_master: { benchmark_name: `Demo ${sub.Name} Index TRI` } }],
    inception_date: inception.toISOString(), inception_age: new Date().getFullYear() - inception.getFullYear(),
    net_expense_ratio: rnd2(id + 1, debt ? 0.2 : 0.9, debt ? 0.8 : 2.1),
    exit_load: debt ? "Nil" : "1% if redeemed within 365 days", iscloseended: false,
    riskLevel: debt ? "Low to Moderate Risk" : category.ID === 3 ? "Moderate Risk" : "Very High Risk", // image name in public/RiskoMeterImages
    minimum_investment: 5000, initial_lockup_period: sub.Name === "ELSS" ? 3 : null,
    taxation_main: debt ? "Debt" : "Equity", taxation_others: "Sample tax note for local preview.",
    scheme_objective: "Sample objective text shown for local preview only.",
    pe_ratio: debt ? null : rnd2(id + 2, 16, 34), pb_ratio: debt ? null : rnd2(id + 3, 2, 6), avgMarketCap: rnd2(id + 4, 5000, 90000),
    PointToPointReturn: ret(77), overall_score: rnd2(id + 5, 40, 95), morningstar_rank: 1 + Math.floor(rnd(id + 6, 1, 5)),
    performance_score: rnd2(id + 7, 30, 95), safety_score: rnd2(id + 8, 30, 95),
    volatility_score: rnd2(id + 9, 30, 95), consistency_score: rnd2(id + 10, 30, 95),
    scheme_fundmanagers: [{ manager_id: manager.manager_id, manager_name: manager.manager_name, fund_managers_master: manager }],
    scheme_performances: [{
      AUM: Math.round(rnd(id + 20, 800, 45000)) * CRORE, AUMDate: `${monthNames[new Date().getMonth()].slice(0, 3)} 01 ${new Date().getFullYear()}`,
      Nav: nav, NavChange: r2(nav - prev), NavChangePercentage: r2(((nav - prev) / prev) * 100) || 0.01,
      Return1d: rnd2(id + 21, -1.8, 2.2), Return1w: rnd2(id + 22, -3, 4), Return1mth: rnd2(id + 23, -4, 6),
      Return3mth: rnd2(id + 24, -5, 10), Return6mth: rnd2(id + 25, -4, 16), Return1yr: ret(1), Returns2yr: ret(2),
      Returns3yr: ret(3), Returns5yr: ret(4), Returns10yr: ret(5, 2), Returns15yr: ret(6, 2), ReturnSinceIncep: ret(7, 2),
      CategoryAvgReturns3yr: growth, Rating3Year: 1 + Math.floor(rnd(id + 26, 0, 5)), OverallRating: 1 + Math.floor(rnd(id + 27, 0, 5)),
      performanceRating: 1 + Math.floor(rnd(id + 28, 0, 5)), safetyRating: 1 + Math.floor(rnd(id + 29, 0, 5)),
      volatilityRating: 1 + Math.floor(rnd(id + 30, 0, 5)),
    }],
    scheme_riskratios: [ratios],
    scheme_marketcapallocs: [{
      ...(debt ? { marketcap_giant: 0, marketcap_large: 0, marketcap_mid: 0, marketcap_small: 0, marketcap_micro: 0 } : caps),
      assetalloc_others: debt ? 95 : 4, assetalloc_cash: debt ? 5 : 4,
    }],
    scheme_holdings: Array(equityLike ? 30 + (id % 40) : 18 + (id % 12)).fill(0),
    bse_lumpsum_params: [{ minimum_purchase_amount: 5000, additional_purchase_amount: 1000, minimum_redemption_amount: 500, minimum_redemption_qty: 1 }],
    bse_sip_params: [{ min_installment_amount: 500 }],
  };
};

const SCHEMES: any[] = [];
CATEGORIES.forEach((c) => c.scheme_subcategories.forEach((s) => AMCS.forEach((a) => {
  SCHEMES.push(buildScheme(SCHEMES.length + 1, a, c, s));
})));

const growthOf = (s: any) => (s.categoryid === 2 ? 6.5 : s.categoryid === 3 ? 10 : 12.5);
const nav = (s: any, time: number) => navAt(s.id, time, growthOf(s));
const byId = (id: any) => SCHEMES.find((s) => s.id === Number(id));
const byIsin = (isin: any) => SCHEMES.find((s) => s.schemeISIN === isin);
const findScheme = (b: any) =>
  byId(b?.id ?? b?.scheme_id) || byIsin(b?.isin ?? b?.ISIN ?? b?.schemeISIN ?? b?.scheme_isin) || SCHEMES[0];
const peersOf = (s: any) => SCHEMES.filter((x) => x.subcategory_id === s.subcategory_id);
const ratio = (s: any, key: string): number => s.scheme_riskratios[0][key];

/* ---------- series ---------- */
const dates = (from: Date, to: Date, points = 180) => {
  const start = from.getTime();
  const end = Math.max(to.getTime(), start + DAY);
  const step = Math.max(DAY, (end - start) / points);
  const out: number[] = [];
  for (let t = start; t < end; t += step) out.push(t);
  out.push(end);
  return out;
};
const period = (b: any, defaultYears = 3) => ({
  from: toDate(b?.fromDate, yearsAgo(b?.tab === "Max" ? 12 : defaultYears)),
  to: toDate(b?.toDate, new Date()),
});
const growthSeries = (s: any, from: Date, to: Date, base: number, shift = 0): [string, number][] => {
  const d = dates(from, to);
  const first = navAt(s.id + shift, d[0], growthOf(s));
  return d.map((t) => [iso(t), r2((navAt(s.id + shift, t, growthOf(s)) / first) * base)]);
};
const waveSeries = (seed: number, from: Date, to: Date, mid: number, amp: number): [string, number][] =>
  dates(from, to, 40).map((t) => [iso(t), r2(mid + amp * Math.sin(t / (90 * DAY) + seed) + (amp / 3) * Math.sin(t / (23 * DAY) + seed * 2))]);

/* ---------- calculators ---------- */
const stepDates = (from: Date, to: Date, frequency: string) => {
  const out: number[] = [];
  const months: any = { Monthly: 1, Quarterly: 3, "Half-Yearly": 6, Yearly: 12 };
  const d = new Date(from);
  while (d.getTime() <= to.getTime() && out.length < 4000) {
    out.push(d.getTime());
    if (frequency === "Daily") d.setDate(d.getDate() + 1);
    else if (frequency === "Weekly") d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + (months[frequency] || 1));
  }
  return out;
};
const xirr = (flows: { t: number; v: number }[]) => {
  const npv = (rate: number) => sum(flows.map((f) => f.v / Math.pow(1 + rate, (f.t - flows[0].t) / (365 * DAY))));
  let lo = -0.95;
  let hi = 5;
  const rising = npv(lo) < npv(hi);
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0 === rising) hi = mid;
    else lo = mid;
  }
  return r2(((lo + hi) / 2) * 100);
};
const sip = (s: any, f: any) => {
  const amount = Number(f?.SIPAmount) || 1000;
  const from = toDate(f?.dateSelect, yearsAgo(3));
  const to = toDate(f?.toDate, new Date());
  const steps = stepDates(from, to, f?.frequency || "Monthly");
  let units = 0;
  const data = steps.map((t, i) => {
    units += amount / nav(s, t);
    return { SchemeNavDate: iso(t), SchemeInvestedAmount: amount * (i + 1), SchemeCurrentValue: r2(units * nav(s, t)) };
  });
  const value = units * nav(s, to.getTime());
  return {
    data,
    summary: {
      id: s.id, key: s.id, schemeName: s.name, noOfSip: steps.length, investedamount: amount * steps.length, sipMTM: r2(value),
      Xirr: steps.length > 1 ? xirr([...steps.map((t) => ({ t, v: -amount })), { t: to.getTime(), v: value }]) : 0,
    },
  };
};
const swp = (s: any, f: any) => {
  const lumpsum = Number(f?.LumsumAmount) || 100000;
  const withdrawal = Number(f?.WithdrawalAmount) || 1000;
  const from = toDate(f?.dateSelect, yearsAgo(3));
  const to = toDate(f?.toDate, new Date());
  const steps = stepDates(from, to, f?.frequency || "Monthly");
  if (!steps.length) return { swptperformance: [{ Message: "No NAV available for this period" }] };
  let units = lumpsum / nav(s, steps[0]);
  const flows = [{ t: steps[0], v: -lumpsum }];
  const rows = steps.map((t, i) => {
    const price = nav(s, t);
    const out = i === 0 ? 0 : Math.min(withdrawal, units * price);
    units -= out / price;
    if (out) flows.push({ t, v: out });
    return { TransactionDate: iso(t), CashOut: out, NAVValue: price, UnitsChange: out / price, RemainingUnits: units, RemainingBalance: units * price };
  });
  const corpus = units * nav(s, to.getTime());
  const paid = sum(rows.map((x) => x.CashOut));
  const balances = rows.map((x) => x.RemainingBalance);
  return {
    swptperformance: [rows], minBalance: Math.min(...balances) * 0.98, maxBalance: Math.max(...balances) * 1.02,
    dataSummary: {
      Xirr: xirr([...flows, { t: to.getTime(), v: corpus }]), AbsoluteReturn: r2(((corpus + paid - lumpsum) / lumpsum) * 100),
      TotalWithdrawalAmount: r2(paid), FinalCorpus: r2(corpus),
    },
  };
};
const rollingReturns = (s: any, f: any) => {
  const years = Number(f?.frequencyValueTimeframe) || 1;
  const from = toDate(f?.dateSelect, yearsAgo(5));
  const to = toDate(f?.toDate, new Date());
  const obs = dates(from, to, 240).map((t) => ({
    end: iso(t),
    v: (Math.pow(nav(s, t) / nav(s, t - years * 365.25 * DAY), 1 / years) - 1) * 100,
  }));
  const values = obs.map((o) => o.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const width = (max - min) / 15 || 1;
  const mean = avg(values);
  const sorted = [...values].sort((a, b) => a - b);
  const distributionData = Array.from({ length: 15 }, (_, i) => {
    const binStart = min + i * width;
    const binEnd = binStart + width;
    const count = values.filter((v) => v >= binStart && (i === 14 ? v <= max : v < binEnd)).length;
    return { range: `${binStart.toFixed(2)}% - ${binEnd.toFixed(2)}%`, count, percentage: r2((count / values.length) * 100), binStart, binEnd };
  });
  const above = (n: number) => {
    const count = values.filter((v) => v > n).length;
    return { count, description: `${count}/${values.length} (${((count / values.length) * 100).toFixed(2)}%)` };
  };
  const edge = (v: number) => ({ return: `${v.toFixed(2)}%`, endDate: obs.find((o) => o.v === v)?.end });
  return {
    distributionData, frequencyData: distributionData.map((d) => [r2((d.binStart + d.binEnd) / 2), d.count]),
    summaryStats: {
      totalObservations: values.length, average: r2(mean), median: r2(sorted[Math.floor(sorted.length / 2)]), minimum: min.toFixed(2),
      maximum: max.toFixed(2), range: (max - min).toFixed(2), standardDeviation: r2(Math.sqrt(avg(values.map((v) => (v - mean) ** 2)))),
    },
    performanceStats: {
      bestPeriod: edge(max), worstPeriod: edge(min),
      periodsAboveZero: above(0), periodsAbove5Percent: above(5), periodsAbove10Percent: above(10),
    },
    chartData: { minValue: min, maxValue: max, binWidth: width },
  };
};

/* ---------- holdings ---------- */
const holdingsOf = (s: any, month = 0) => {
  const picks = STOCKS.map((x, i) => ({ ...x, w: rnd(s.id * 31 + i * 3) })).sort((a, b) => b.w - a.w).slice(0, 18);
  const weights = split(s.id * 13 + month * 0.0005, picks.map((p) => p.name), 74);
  return picks
    .map((p, i) => ({
      name: p.name, ticker: p.ticker, portfolio_weighting: weights[p.name],
      shares: Math.round(rnd(s.id + i * 5 + month, 20000, 900000)), first_bought_date: new Date(2019 + (i % 6), i % 12, 5).toISOString(),
    }))
    .sort((a, b) => b.portfolio_weighting - a.portfolio_weighting);
};
const assetMix = (s: any) =>
  s.categoryid === 2 ? { Equity: 0, Debt: 95, other: 5 } : s.categoryid === 3 ? { Equity: 66, Debt: 27, other: 7 } : { Equity: 96, Debt: 0, other: 4 };
const sectorMix = (s: any, month = 0) => split(s.id * 17 + month * 0.0005, SECTORS, assetMix(s).Equity || 0.01);
const score = (s: any, key: string) => {
  const all = peersOf(s).map((p) => p[key]);
  return { min: Math.min(...all), max: Math.max(...all), val: s[key], avg: r2(avg(all)) };
};
const metricOf = (s: any, name: string, read: (x: any) => number) => {
  const all = peersOf(s).map(read);
  const lowest = Math.min(...all);
  const highest = Math.max(...all);
  const pct = (v: number) => (highest === lowest ? "0" : (((v - lowest) / (highest - lowest)) * 100).toFixed(2));
  const mean = r2(avg(all));
  return { name, current: read(s).toFixed(2), lowest, highest, cat_avg: mean, cat_avg_percent: pct(mean), calculatePer: pct(read(s)) };
};
const metric = (s: any, key: string, name: string) => metricOf(s, name, (x) => Number(x[key] ?? ratio(x, key)) || 0);
const metric3 = (s: any, label: string, key: string) => ({ [label]: [1, 3, 5].map((y) => metric(s, `${key}${y}Yr`, `${y}Yr`)) });
const metric1 = (s: any, label: string, low: number, high: number, seed: number) => ({
  [label]: [metricOf(s, label, (x) => rnd2(x.id + seed, low, high))],
});

/* ---------- list helpers ---------- */
const readPath = (row: any, path: string) =>
  row[path] !== undefined ? row[path] : path.split(".").reduce((o, k) => (Array.isArray(o) ? o[0]?.[k] : o?.[k]), row);
const sortRows = (rows: any[], field?: any, order?: any) => {
  if (!field || !order) return rows;
  const dir = /^desc/i.test(String(order)) ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = readPath(a, String(field));
    const y = readPath(b, String(field));
    return (typeof x === "string" ? x.localeCompare(String(y)) : (Number(x) || 0) - (Number(y) || 0)) * dir;
  });
};
const filterSchemes = (p: any) => {
  const cats = nums(p?.selectCategory);
  const subs = nums(p?.selectSubCategory);
  const amcs = nums(p?.selectAmc);
  const managers = nums(p?.selectFundManagers);
  const ratings = nums(p?.selectOverallRating);
  const benchmarks = nums(p?.benchmark_id);
  const rows = SCHEMES.filter(
    (s) =>
      (subs.length ? subs.includes(s.subcategory_id) : !cats.length || cats.includes(s.categoryid)) &&
      (!amcs.length || amcs.includes(s.amc_id)) &&
      (!managers.length || managers.includes(s.scheme_fundmanagers[0].manager_id)) &&
      (!ratings.length || ratings.includes(s.scheme_performances[0].Rating3Year)) &&
      (!benchmarks.length || benchmarks.includes(s.benchmark_id))
  );
  const [field, order] = Object.entries(p?.sort || {})[0] || [];
  return sortRows(rows, field, order);
};
const pickList = (b: any) => nums(b?.SchemeIdArr).map(byId).filter(Boolean);

/* ---------- exposure pages (sector / stock) ---------- */
const exposureRows = (label: string) => {
  if (!label) return [];
  const isSector = SECTORS.includes(label);
  return SCHEMES.filter((s) => assetMix(s).Equity > 0)
    .map((s) => {
      const weight = isSector ? sectorMix(s)[label] : holdingsOf(s).find((h) => h.name === label)?.portfolio_weighting || 0;
      const value = Math.round((s.scheme_performances[0].AUM * weight) / 100);
      return {
        key: s.id, id: s.id, amc_id: s.amc_id, "scheme_master.name": s.name, scheme_master: { name: s.name },
        total_position_market_value: value, total_position_market_value1: value, total_portfolio_weighting: weight,
      };
    })
    .filter((x) => x.total_portfolio_weighting > 0);
};
const exposureSummary = (label: string) => {
  const rows = exposureRows(label);
  const best = (k: string) => rows.reduce((a: any, b: any) => (b[k] > (a?.[k] || 0) ? b : a), null);
  const total = r2(sum(rows.map((x) => x.total_position_market_value)) / CRORE);
  return {
    invested_security: rows.length, invested_by_all_funds: total, invested_by_all_funds_old: r2(total * 0.97),
    maxPositionMarketValueObj: best("total_position_market_value"), maxPortfolioWeightingObj: best("total_portfolio_weighting"),
    amcWiseInvestment: AMCS.map((a) => ({
      id: a.id, name: a.Name, investment: r2(sum(rows.filter((x) => x.amc_id === a.id).map((x) => x.total_position_market_value)) / CRORE),
    })),
  };
};
const exposurePage = (b: any) => {
  const f = b?.filters || {};
  const amcs = nums(f.amcId);
  const text = String(f.searchVal || "").toLowerCase();
  const found = exposureRows(f.sector || f.stock).filter(
    (x) => (!amcs.length || amcs.includes(x.amc_id)) && x["scheme_master.name"].toLowerCase().includes(text)
  );
  const rows = sortRows(found, b?.sortField, b?.sortOrder);
  const { current = 1, pageSize = 8 } = b?.pagination || {};
  return { count: rows.length, rows: rows.slice((current - 1) * pageSize, current * pageSize) };
};

/* ---------- endpoint helpers ---------- */
const alphaChart = (b: any, seed: number) => {
  const { from, to } = period(b, 1);
  const mid = waveSeries(findScheme(b).id + seed, from, to, 2, 3);
  const top = mid.map(([d, v]) => [d, r2(v + 4)]);
  const low = mid.map(([d, v]) => [d, r2(v - 4)]);
  return {
    findRollingAlpha: mid, maxFindRollingAlpha: top, minFindRollingAlpha: low,
    getMinValue: Math.min(...low.map((x) => x[1] as number)), getMaxValue: Math.max(...top.map((x) => x[1] as number)),
  };
};
const allocationChart = (b: any, key: "Equity" | "Debt") => {
  const { from, to } = period(b, 1);
  const s = findScheme(b);
  const data = waveSeries(s.id, from, to, assetMix(s)[key], 4).map(([d, v]) => [d, Math.min(100, Math.max(0, v))]);
  return { [key === "Debt" ? "DebtArray" : "schemeArray"]: data, ...range(data.map((x) => x[1] as number)) };
};
const cells = (schemes: any[], fn: (s: any) => any) => schemes.map((s) => ({ schemeName: s.name, ...fn(s) }));
const riskYears = (b: any): number => ({ threeYearRisk: 3, fiveYearRisk: 5, tenYearRisk: 10 } as any)[b?.filterRisk?.Tab] || 1;
const returnKey: any = { 1: "Return1yr", 3: "Returns3yr", 5: "Returns5yr", 10: "Returns10yr" };
const riskTable = (b: any) => {
  const schemes = pickList(b);
  const y = riskYears(b);
  const value = (key: string) => (s: any) => ({ value: ratio(s, `${key}${y}Yr`) });
  const calc = (s: any) => sip(s, { SIPAmount: 1000, dateSelect: iso(yearsAgo(y)) }).summary;
  return {
    Quick_Overview: [
      {
        label: "Return", labelDescription: "(vis-a-vis best-worst in category)",
        schemeReturn: cells(schemes, (s) => {
          const all = peersOf(s).map((p) => p.scheme_performances[0][returnKey[y]]);
          return { currentValue: s.scheme_performances[0][returnKey[y]], minValue: Math.min(...all), maxValue: Math.max(...all) };
        }),
      },
      { label: "Monthly SIP", labelDescription: "(of 1000)", schemeSIP: cells(schemes, (s) => ({ investedValue: calc(s).investedamount, currentValue: calc(s).sipMTM })) },
      {
        label: "Lumpsum", labelDescription: "",
        schemeSIPLumpsum: cells(schemes, (s) => ({ investedValue: 12000 * y, currentValue: r2((12000 * y * nav(s, Date.now())) / nav(s, yearsAgo(y).getTime())) })),
      },
      { label: "Monthly Outperformance", schemeOutperformance: cells(schemes, (s) => ({ value: Math.round(rnd(s.id + y, 40, 80)) })) },
      { label: "Volatility", schemeVolatility: cells(schemes, value("StandardDeviation")) },
      { label: "Beta", schemeBeta: cells(schemes, value("Beta")) },
      { label: "Sharpe Ratio", schemeSharpeRatio: cells(schemes, value("SharpeRatio")) },
      { label: "Jensen Alpha", schemeJensenAlpha: cells(schemes, value("Alpha")) },
    ],
    Analytics: [
      { label: "Alpha", schemeAlpha: cells(schemes, value("Alpha")) },
      { label: "Beta", schemeBeta: cells(schemes, value("Beta")) },
      { label: "Volatility", schemeVolatility: cells(schemes, value("StandardDeviation")) },
      { label: "Sharpe Ratio", schemeSharpeRatio: cells(schemes, value("SharpeRatio")) },
      { label: "Information Ratio", schemeInformation: cells(schemes, value("Information")) },
      { label: "Treynor", schemeTreynor: cells(schemes, value("Treynor")) },
      { label: "Upside Capture Ratio", schemeUpside: cells(schemes, value("CaptureUpside")) },
      { label: "Downside Capture Ratio", schemeDownside: cells(schemes, value("CaptureDownside")) },
    ],
  };
};
const managedBy = (id: any, name?: any) => {
  const m = MANAGERS.find((x) => x.manager_id === Number(id) || x.manager_name === name) || MANAGERS[0];
  return { manager: m, schemes: SCHEMES.filter((s) => s.scheme_fundmanagers[0].manager_id === m.manager_id) };
};
const riskPoint = (s: any) => [ratio(s, "StandardDeviation3Yr"), ratio(s, "Mean3Yr"), s.name];
const barReturns = (s: any, labels: string[], key: string, spread: number) => ({
  [key]: labels,
  schemeReturnArray: labels.map((_, i) => rnd2(s.id * 7 + i, -spread / 2, spread)),
  categoryReturnArray: labels.map((_, i) => rnd2(s.subcategory_id * 7 + i + 0.5, -spread / 2, spread)),
});
const minMaxNav = (s: any) => {
  const values = dates(yearsAgo(1), new Date(), 365).map((t) => nav(s, t));
  return { minNav: Math.min(...values), maxNav: Math.max(...values) };
};
const schemeList = (p: any) => {
  // Like the backend, show equity schemes when no filter is given.
  const filtered = [p?.selectCategory, p?.selectSubCategory, p?.benchmark_id].some((v) => nums(v).length);
  const rows = filterSchemes(filtered ? p : { ...p, selectCategory: 1 });
  return { count: rows.length, rows };
};
const byMonth = (months: string[], fn: (i: number) => any) => Object.fromEntries(months.map((m, i) => [m, fn(i)]));

/* ---------- endpoints (keys are lower case) ---------- */
const handlers: Record<string, (b: any) => any> = {
  "common/api-constant": () => ({}),
  "schemes/get-explore-schemes": schemeList,
  "schemes/get-peer-comparison-for-fund-card-list": schemeList,
  "schemes/get-peer-comparison-list": schemeList,
  "schemes/get-fundpicker-schemes": (p) => {
    const rows = filterSchemes(p);
    const page = Number(p?.page) || 1;
    const limit = Number(p?.limit) || 50;
    const returns = rows.map((s) => s.scheme_performances[0].Returns3yr);
    return {
      guageValues: [{ maxValue: r2(Math.max(0, ...returns)), minValue: r2(Math.min(0, ...returns)), catAvg: r2(avg(returns)) }],
      fundData: { count: rows.length, rows: rows.slice((page - 1) * limit, page * limit) },
    };
  },
  "schemes/get-fundpicker-schemes-export": (p) => ({ forExport: [{ exportData: filterSchemes(p) }] }),
  "schemes/get-category-with-subcategory": () => CATEGORIES,
  "schemes/scheme-category": () => CATEGORIES,
  "schemes/get-subcategory-id": (p) => CATEGORIES.find((c) => c.ID === Number(p?.Id))?.scheme_subcategories || [],
  "schemes/get-nature-list": () => [{ id: 1, Name: "Growth", name: "Growth" }, { id: 2, Name: "IDCW", name: "IDCW" }],
  "schemes/get-count-schemes": () => SCHEMES.length,
  "schemes/get-amc": () => AMCS,
  "schemes/amc-master": () => AMCS,
  "schemes/get-all-schemes-list": () => SCHEMES,
  "schemes/get-schemedetails-by-id": (p) => findScheme({ id: p?.Id }),
  "schemes/get-fund-managers-list": () => MANAGERS,
  "schemes/get-sectors-list": () => SECTORS.map((sector) => ({ sector })),
  "schemes/get-stocks-list": () => STOCKS,

  "schemes/get-sectors-in-schemes-list": (b) => exposureSummary(b?.sector),
  "schemes/get-stocks-in-funds-list": (b) => exposureSummary(b?.stock),
  "schemes/get-schemes-holding-in-sector-list": exposurePage,
  "schemes/get-schemes-holding-in-stocks-list": exposurePage,

  "schemes/amc-dashboard": (b) => {
    const cat = CATEGORIES.find((c) => c.Name === b?.amcFilter);
    const base = SCHEMES.filter((s) => (b?.amcFilter === "Index" ? s.subcategory_id === 20 : !cat || s.categoryid === cat.ID));
    const cards: any[] = AMCS.map((a) => {
      const mine = base.filter((s) => s.amc_id === a.id);
      const aum = Math.round(sum(mine.map((s) => s.scheme_performances[0].AUM)) / CRORE);
      return {
        id: a.id, Name: a.Name, r_AUM: aum, r_AUMPrevMonth: Math.round(aum / rnd(a.id + 5, 0.98, 1.05)),
        r_AUMPrevYear: Math.round(aum / rnd(a.id + 9, 1.05, 1.35)), r_total_schemes: mine.length,
        scheme_masters: mine.map((s) => ({ id: s.id, name: s.name, scheme_performances: [{ AUM: s.scheme_performances[0].AUM / CRORE }] })),
      };
    });
    const total = (k: string) => sum(cards.map((c) => c[k]));
    const growth = (x: any, k: string) => (x.r_AUM - x[k]) / x[k];
    const sorters: any = {
      Name: (x: any, y: any) => x.Name.localeCompare(y.Name),
      AUM: (x: any, y: any) => y.r_AUM - x.r_AUM,
      AUMPrevMonth: (x: any, y: any) => growth(y, "r_AUMPrevMonth") - growth(x, "r_AUMPrevMonth"),
      AUMPrevYear: (x: any, y: any) => growth(y, "r_AUMPrevYear") - growth(x, "r_AUMPrevYear"),
    };
    return {
      s_AUM: total("r_AUM"), s_AUMPrevMonth: total("r_AUMPrevMonth"), s_AUMPrevYear: total("r_AUMPrevYear"),
      s_amc_total_schemes: total("r_total_schemes"), s_amc_schemes: cards.sort(sorters[b?.amcsort] || sorters.AUM),
    };
  },

  "schemes/get-portfolio-overlap": (b) => {
    const [a, c] = [findScheme(b?.ISIN), findScheme(b?.ISIN2)];
    const [ha, hc] = [holdingsOf(a), holdingsOf(c)];
    const shared = ha.filter((h) => hc.some((x) => x.name === h.name));
    const inShared = (h: any) => shared.some((x) => x.name === h.name);
    const weight = (rows: any[]) => sum(rows.map((x) => x.portfolio_weighting));
    const [onlyA, onlyC] = [weight(ha.filter((h) => !inShared(h))), weight(hc.filter((h) => !inShared(h)))];
    const calculation_data = shared.map((h) => ({
      key: h.name, name: h.name,
      data: { Scheme: a.ms_fullname, Weightage: h.portfolio_weighting, Weightage2: hc.find((x) => x.name === h.name)!.portfolio_weighting },
    }));
    const asOn = new Date(new Date().getFullYear(), new Date().getMonth(), 0, 12).toISOString();
    return {
      calculation_data, totalSchemeA: ha.length, totalSchemeB: hc.length, totalcommon_Scheme: shared.length,
      weightage_common_scheme_total: r2(sum(calculation_data.map((x) => Math.min(x.data.Weightage, x.data.Weightage2)))),
      schemeA_total_weightage_uncommon: r2(onlyA), weightage_uncommon_total: r2(onlyA + onlyC),
      sum_Weightage_SchemeA: r2(onlyA), sum_Weightage_SchemeB: r2(onlyC),
      sum_Weightage_SchemeA_common: r2(weight(ha.filter(inShared))), sum_Weightage_SchemeB_common: r2(weight(hc.filter(inShared))),
      overall_rankSchemeA: a.scheme_performances[0].OverallRating, overall_rankSchemeB: c.scheme_performances[0].OverallRating,
      schemeA_as_on_date: asOn, schemeB_as_on_date: asOn,
    };
  },

  "schemes/get-sip-comparision-list": (b) => {
    const results = list(b?.SchemeArr).map((x) => ({ s: findScheme(x), r: sip(findScheme(x), b?.filter) }));
    const values = results.flatMap(({ r }) => r.data.flatMap((d) => [d.SchemeCurrentValue, d.SchemeInvestedAmount]));
    return {
      summary: results.map(({ r }) => r.summary), performance: results.map(({ s, r }) => ({ id: s.id, schemeName: s.name, data: r.data })),
      ...range(values), lowestDate: null,
    };
  },
  "schemes/get-sip-instance-data": (b) => {
    const s = findScheme(list(b?.SchemeArr)[0]);
    const DataArr: any = {};
    [1, 3, 5].forEach((y) => {
      const rates = dates(yearsAgo(5), new Date(), 59).map((t) => (Math.pow(nav(s, t) / nav(s, t - y * 365.25 * DAY), 1 / y) - 1) * 100);
      const count = (lo: number, hi: number) => `${rates.filter((v) => v >= lo && v < hi).length}/${rates.length}`;
      DataArr[y] = { "< 0%": count(-Infinity, 0), "0%-8%": count(0, 8), "8%-15%": count(8, 15), "15%-20%": count(15, 20), "> 20%": count(20, Infinity) };
    });
    return { DataArr };
  },
  "schemes/get-swp-comparision-list": (b) => swp(findScheme(b?.SchemeArr), b?.filter),
  "schemes/get-rolling-comparision-list": (b) => rollingReturns(findScheme(b?.SchemeArr), b?.filter),

  "schemes/get-scheme-detail": findScheme,
  "schemes/get-min-max-return": (b) => minMaxNav(findScheme(b)),
  "schemes/get-latest-nav": (b) => findScheme(b).scheme_performances[0].NavChangePercentage,
  "schemes/get-inception-age-data": (b) => ({ age: findScheme(b).inception_age }),
  "schemes/get-managers-by-scheme": (b) =>
    findScheme(b).scheme_fundmanagers.map((m: any) => ({
      ...m, startdate: "2019-04-01", manager_education: "Sample education", manager_biography: "Sample biography for local preview.",
    })),
  "schemes/get-scheme-benchmark-graph-detail": (b) => {
    const s = findScheme(b);
    const { from, to } = period(b, 1);
    const [fund, category, bench] = [0, 200, 300].map((shift) => growthSeries(s, from, to, 10000, shift));
    const last = fund[fund.length - 1][1];
    return {
      schemeArray: fund, benchmarkArray: category, schemebenchmarkArray: bench, nav: last, navpercentage: r2((last - 10000) / 100),
      ...range([...fund, ...category, ...bench].map((x) => x[1])), inception_date: iso(from),
    };
  },
  "schemes/get-scheme-nav-graph-detail": (b) => {
    const s = findScheme(b);
    const { from, to } = period(b, 3);
    const schemeArray = dates(from, to).map((t) => [iso(t), r2(nav(s, t))]);
    const values = schemeArray.map((x) => x[1] as number);
    return { schemeArray, benchmarkArray: [], getMinSchemeValue: Math.min(...values), getMaxSchemeValue: Math.max(...values), inception_date: iso(from) };
  },
  "schemes/get-scheme-graph-detail": (b) => {
    const { from, to } = period(b, 1);
    const schemeArray = growthSeries(findScheme(b), from, to, 100);
    return { schemeArray, ...range(schemeArray.map((x) => x[1])) };
  },
  "schemes/get-scheme-capital-inflow": (b) => {
    const { from, to } = period(b, 1);
    const schemeArray = waveSeries(findScheme({ scheme_isin: b?.scheme_isin }).id, from, to, 120, 90);
    return { schemeArray, ...range(schemeArray.map((x) => x[1])) };
  },

  "schemes/get-sector-allocation": (b) => {
    const s = findScheme(b);
    const h = holdingsOf(s).map((x) => x.portfolio_weighting);
    return {
      schemeName: s.name, sectorAllcationData: sectorMix(s), assetAllcationData: { ...assetMix(s) },
      topFive: sum(h.slice(0, 5)), topTen: sum(h.slice(5, 10)), marketcap: s.scheme_marketcapallocs[0],
      score: {
        Performance: score(s, "performance_score"), Safety: score(s, "safety_score"),
        Volatility: score(s, "volatility_score"), Consistency: score(s, "consistency_score"),
      },
    };
  },
  "schemes/get-equity-debt-allocation": (b) => {
    const m = assetMix(findScheme(b));
    return { Equity: { holding_percent: m.Equity }, Debt: { holding_percent: m.Debt }, other: { holding_percent: m.other } };
  },
  "schemes/get-equity-allocation-list": (b) => allocationChart(b, "Equity"),
  "schemes/get-debt-allocation-list": (b) => allocationChart(b, "Debt"),
  "schemes/get-holding-classification-list": (b) => {
    const schemes = pickList(b);
    const debt = schemes.map((s) => split(s.id + 70, RATINGS));
    const col = (k: string) => schemes.map((s) => s.scheme_marketcapallocs[0][k]);
    return {
      Debt: { SOV: debt.map((d) => d.SOV), AAA: debt.map((d) => d.AAA), AA: debt.map((d) => d.AA), A: debt.map((d) => d.A), Unrated: debt.map((d) => d.UNRATED) },
      Equity: { marketcap_large: col("marketcap_large"), marketcap_mid: col("marketcap_mid"), marketcap_small: col("marketcap_small"), marketcap_micro: col("marketcap_micro") },
    };
  },
  "schemes/get-risk-adjusted-performance-data-list": riskTable,
  "schemes/get-risk-adjusted-performance-data-list-analytics": riskTable,

  "schemes/get-fund-manager-data": (b) => {
    const { manager, schemes } = managedBy(b?.managerId, b?.fundManager);
    const cats = CATEGORIES.filter((c) => schemes.some((s) => s.categoryid === c.ID));
    const scatter = cats.map((c) => ({ categoryid: c.ID, data: schemes.filter((s) => s.categoryid === c.ID).map(riskPoint) }));
    const all = schemes.map(riskPoint);
    const ids = schemes.map((s) => ({ id: s.id, schemeName: s.name, scheme_isin: s.schemeISIN }));
    return {
      fundManagersVal: {
        ...manager, manager_pic: "sample.jpeg", manager_startdate: "2019-04-01", manager_age: 45, manager_exp: 18,
        manager_biography: "Sample biography for local preview.", amc_name: AMCS[manager.manager_id % AMCS.length].Name,
        tenurePerformance: "13.42", inxits_score: Math.round(rnd(manager.manager_id, 55, 90)),
      },
      CategoryPerformancedmanagers: "11.87", schemes_managed: schemes.length,
      totalAUM: Math.round(sum(schemes.map((s) => s.scheme_performances[0].AUM)) / CRORE),
      scatterPlot: [...scatter, { categoryid: 0, data: [[r2(avg(all.map((p) => p[0] as number))), r2(avg(all.map((p) => p[1] as number))), "Category Average"]] }],
      finalArr: cats.map((c, i) => ({
        categoryName: c.Name,
        data: [{ categoryid: c.ID, data: SCHEMES.filter((s) => s.categoryid === c.ID).map(riskPoint) }, scatter[i]],
      })),
      resultsCategory: cats.map((c) => ({ categoryid: c.ID, categoryName: c.Name, schemeCount: schemes.filter((s) => s.categoryid === c.ID).length })),
      fundManagersISINArr: schemes.map((s) => s.schemeISIN), fundManagersIdArr: ids, fundManagersIdEstimatedArr: ids.slice(0, 5),
      fundManagersHistory: SCHEMES.filter((s) => s.amc_id === (manager.manager_id % 8) + 1).slice(0, 5).map((s, i) => ({
        key: s.id, scheme_master: { name: s.name }, scheme_benchmark: { name: s.scheme_benchmark.benchmark_name },
        tenure: 500 + i * 260, schemeTenureAbs: rnd2(s.id + 5, 15, 70), subCatTenureReturnsAbs: rnd2(s.id + 6, 12, 60),
      })),
    };
  },
  "schemes/get-schemes-managed-by-fundmanager-list": (b) => {
    const isins = list(b?.filters?.fundManagersISINArr);
    const rows = SCHEMES.filter((s) => isins.includes(s.schemeISIN) && (!b?.selectTab || s.scheme_category.Name === b.selectTab)).map((s) => {
      const p = s.scheme_performances[0];
      const row: any = {
        key: s.id, id: s.id, name: s.name, "scheme_fundmanagers.manager_startdate": "2019-04-01",
        "scheme_fundmanagers.lead_manager": s.scheme_fundmanagers[0].manager_name, "scheme_performances.AUM": p.AUM,
        "scheme_riskratios.AnnualReportTurnoverRatio": ratio(s, "AnnualReportTurnoverRatio"),
      };
      [1, 3, 5, 10].forEach((y) => {
        row[`scheme_performances.Return${y}yr`] = p[returnKey[y]];
        row[`scheme_performances.CategoryAvgReturn${y}yr`] = r2(avg(peersOf(s).map((x) => x.scheme_performances[0][returnKey[y]])));
        ["Alpha", "CaptureUpside", "CaptureDownside", "SharpeRatio", "Information"].forEach((k) => {
          row[`scheme_riskratios.${k}${y}Yr`] = ratio(s, `${k}${y}Yr`);
        });
      });
      return row;
    });
    return { count: rows.length, rows: sortRows(rows, b?.sortField, b?.sortOrder) };
  },

  "schemes/get-factor-profile-data": (b) => {
    const s = findScheme(b);
    const val: any = {};
    const cat: any = {};
    ["Performance", "RiskReturn", "Risk", "Consistency"].forEach((k, i) =>
      [1, 3].forEach((y) => {
        const read = (x: any) => rnd2(x.id * 3 + i * 10 + y, 20, 95);
        const all = peersOf(s).map(read);
        val[`${k}${y}Yr`] = read(s);
        cat[`highest${k}${y}Yr`] = Math.max(...all);
        cat[`lowest${k}${y}Yr`] = Math.min(...all);
        cat[`AVG${k}${y}Yr`] = r2(avg(all));
      })
    );
    return { factorProfileVal: val, factorProfileCat: [cat] };
  },
  "schemes/get-graph-rolling-alpha-monthly-data": (b) => alphaChart(b, 1),
  "schemes/get-graph-rolling-alpha-quarterly-data": (b) => alphaChart(b, 2),
  "schemes/get-graph-rolling-alpha-halfyearly-data": (b) => alphaChart(b, 3),
  "schemes/get-graph-rolling-alpha-yearly-data": (b) => alphaChart(b, 4),

  "schemes/get-overview-data-all": (b) => {
    const s = findScheme(b);
    const p = s.scheme_performances[0];
    const peers = peersOf(s);
    const mean = (k: string) => r2(avg(peers.map((x) => x.scheme_performances[0][k])));
    const spans = [["1M", "Return1mth"], ["6M", "Return6mth"], ["1Y", "Return1yr"], ["3Y", "Returns3yr"], ["5Y", "Returns5yr"], ["SinceIncep", "ReturnSinceIncep"]];
    const trailing = spans.map(([l, k]) => [l, p[k]]);
    const trailingCat = spans.map(([l, k]) => [l, mean(k)]);
    const year = new Date().getFullYear();
    const years = [5, 4, 3, 2, 1, 0].map((n) => (n ? String(year - n) : "YTD"));
    const yearly = years.map((y, i) => [y, rnd2(s.id + i * 9, -8, 28)]);
    const yearlyCat = years.map((y, i) => [y, rnd2(s.subcategory_id + i * 9, -8, 28)]);
    const span = (...rows: any[][]) => rows.flat().map((x) => x[1] as number);
    const riskReturnData: any = {};
    ["Mean3Yr", "Alpha3Yr", "Beta3Yr", "StandardDeviation3Yr", "SharpeRatio3Yr", "Information3Yr", "SortinoRatio3Yr",
      "AnnualReportTurnoverRatio", "TrackingError3Yr", "YTM", "ModifiedDuration", "AverageMaturity"].forEach((k) => {
      riskReturnData[`AVG${k}`] = r2(avg(peers.map((x) => ratio(x, k))));
    });
    const lead = s.scheme_fundmanagers[0].manager_name;
    const former = MANAGERS[(s.id + 3) % MANAGERS.length].manager_name;
    return {
      Peopledata: [{ name: former, start: 2015, end: 2019 }, { name: lead, start: 2019, end: year }],
      PerformancePeopledata: [{ name: lead, coord: ["2019-04-01", 1000], itemStyle: { color: "rgb(97, 96, 96)" } }],
      MinMaxReturns: minMaxNav(s), currentNav: p.NavChangePercentage, top10Holdings: holdingsOf(s).slice(0, 10), riskReturnData,
      dividendData: [1, 2, 3].map((n) => ({
        record_Date: `${year - n}-03-15`, dividend: rnd2(s.id + n, 0.5, 3), historicalnav: nav(s, yearsAgo(n).getTime()), dividendPercentage: rnd2(s.id + n + 5, 1, 6),
      })),
      trailingReturnsArr: {
        trailingReturnsArr: trailing, trailingReturnsCatAvgArr: trailingCat,
        minValuetrailingReturnsArr: Math.min(0, ...span(trailing, trailingCat)) - 1, maxValuetrailingReturnsArr: Math.max(...span(trailing, trailingCat)) + 1,
      },
      calendarReturns: {
        results: yearly, resultsCatAvg: yearlyCat, minCalendarReturns: Math.min(...span(yearly, yearlyCat)) - 2, maxCalendarReturns: Math.max(...span(yearly, yearlyCat)) + 2,
      },
      catCalendarReturns: { resultsCatAvg: yearlyCat },
      marketcap: s.scheme_marketcapallocs[0], sectorAllcationData: sectorMix(s),
    };
  },
  "schemes/get-portfolio-data-all": (b) => {
    const s = findScheme(b);
    const months = lastMonths(4);
    const m = assetMix(s);
    const part = (label: string, value: number, parts: Record<string, number>) => ({
      label, percentage: `${value.toFixed(2)}%`, width: `${value}%`,
      breakdown: Object.entries(parts).map(([type, v]) => ({ type, percentage: `${v.toFixed(2)}%`, width: `${v}%` })),
    });
    return {
      topHoldingData: byMonth(months, (i) => holdingsOf(s, i)),
      sectorAllcationData: byMonth(months, (i) => {
        const [mine, cat] = [sectorMix(s, i), split(s.subcategory_id * 19, SECTORS, m.Equity || 0.01)];
        return Object.fromEntries(SECTORS.map((k) => [k, { allocationPercent: mine[k], categoryAllocation: cat[k] }]));
      }),
      sectorClassification: byMonth(months, (i) => {
        const [mine, cat] = [split(s.id + 70 + i * 0.0005, RATINGS), split(s.subcategory_id + 71, RATINGS)];
        return Object.fromEntries(RATINGS.map((k) => [k, { classificationPercent: mine[k], categoryClassification: cat[k] }]));
      }),
      AssetAllocation: byMonth(months, () => [
        part("Equity", m.Equity, split(s.id + 80, ["Large", "Mid", "Small"], m.Equity)),
        part("Debt", m.Debt, split(s.id + 81, ["SOV", "AAA", "AA", "A"], m.Debt)),
        part("Commodities", 0, { Gold: 0, Silver: 0 }), part("Other", 1, { REITs: 1 }), part("Cash", m.other - 1, { Cash: m.other - 1 }),
      ]),
    };
  },
  "schemes/get-portfolio-holding-equity": (b) => {
    const s = findScheme(b);
    const m = assetMix(s);
    const groups: any = {
      EQUITY: [m.Equity ? holdingsOf(s).map((h) => h.name) : [], m.Equity],
      DEBT: [m.Debt ? BONDS : [], m.Debt],
      CASH: [["Demo Treps", "Demo Net Receivables"], m.other - 1],
      OTHERS: [["Demo REIT Units"], 1],
    };
    const [names, total] = groups[b?.DetailHoldingType] || groups.EQUITY;
    const months = lastMonths(4);
    const rows = names.map((name: string, i: number) => {
      const row: any = { name };
      months.forEach((month, j) => {
        row[`${month} Weightage`] = split(s.id * 13 + j * 0.0005, names, total)[name];
        row[`${month} Shares`] = Math.round(rnd(s.id + i * 5 + j, 20000, 900000));
      });
      return row;
    });
    return sortRows(rows, b?.OrderByColumn, b?.SortOrder);
  },
  "schemes/get-analysis-data-all": (b) => {
    const s = findScheme(b);
    return {
      equityAnalysi: [metric3(s, "Alpha", "Alpha"), metric3(s, "Mean", "Mean"), metric3(s, "R-Squared", "RSquared"), metric3(s, "Beta", "Beta")],
      riskRatios: [metric3(s, "Standard Deviation", "StandardDeviation"), metric3(s, "Max Drawdown", "MaxDrawdown"),
        metric3(s, "Upside Capture", "CaptureUpside"), metric3(s, "Downside Capture", "CaptureDownside")],
      riskAdjustedReturns: [metric3(s, "Sharpe Ratio", "SharpeRatio"), metric3(s, "Sortino Ratio", "SortinoRatio"),
        metric3(s, "Treynor Ratio", "Treynor"), metric3(s, "Information Ratio", "Information")],
      portfolioMetrics: [{ "Turnover Ratio": [metric(s, "AnnualReportTurnoverRatio", "Turnover Ratio")] }, metric1(s, "Active Share", 40, 85, 500)],
      fundamentals: [{ "P/E Ratio": [metric(s, "pe_ratio", "P/E Ratio")] }, { "P/B Ratio": [metric(s, "pb_ratio", "P/B Ratio")] },
        metric1(s, "ROA", 5, 14, 510), metric1(s, "ROE", 12, 26, 520), metric1(s, "Net Margin", 8, 24, 530)],
      currentData: { YTM: ratio(s, "YTM"), ModifiedDuration: ratio(s, "ModifiedDuration"), AverageMaturity: ratio(s, "AverageMaturity"), PriorityRiskClass: "B-II" },
    };
  },

  "schemes/get-analysis-chart": (b) => {
    const s = findScheme(b);
    const table = (o: Record<string, number>) => [["amount", "product"], ...Object.entries(o).map(([k, v]) => [v, k])];
    return {
      marketCapArray: table(split(s.id + 90, ["Large", "Mid", "Small"])), assestAllocArray: table(assetMix(s)),
      equityStyleArray: table(split(s.id + 91, ["Growth", "Blend", "Value"])),
    };
  },
  "schemes/get-high-risk-chart": (b) => findScheme(b).scheme_riskratios[0],
  "schemes/get-high-risk-chart-with-cat": (b) => {
    const s = findScheme(b);
    return {
      nav: s.scheme_riskratios[0],
      navCatArray: peersOf(s).filter((x) => x.id !== s.id).map((x) => [ratio(x, "StandardDeviation3Yr"), ratio(x, "Mean3Yr"), x.ms_fullname]),
    };
  },
  "schemes/get-holdinglast-threemonth": (b) => {
    const s = findScheme(b);
    const months = lastMonths(3);
    const w = holdingsOf(s).map((x) => x.portfolio_weighting);
    return {
      totalSecurity: s.scheme_holdings.length, topFive: sum(w.slice(0, 5)), topTen: sum(w.slice(0, 10)),
      assetAllcationData: byMonth(months, () => ({ Equity: assetMix(s).Equity, other: 100 - assetMix(s).Equity })),
      sectorAllcationData: byMonth(months, (i) => sectorMix(s, i)), topHoldingData: byMonth(months, (i) => holdingsOf(s, i).slice(0, 10)),
    };
  },
  "schemes/get-trailing-return-chart": (b) => {
    const s = findScheme(b);
    const keys = [1, 3, 5, 10].map((y) => returnKey[y]);
    return { schemeArray: keys.map((k) => s.scheme_performances[0][k]), catArray: keys.map((k) => r2(avg(peersOf(s).map((x) => x.scheme_performances[0][k])))) };
  },
  "schemes/get-alpha-beta-sharpe-data": (b) => {
    const s = findScheme(b);
    const out: any = {};
    [["Alpha", "Alpha3Yr"], ["Beta", "Beta3Yr"], ["Sharpe", "SharpeRatio3Yr"]].forEach(([name, key]) => {
      const m = metric(s, key, name);
      Object.assign(out, { [`current${name}`]: m.current, [`lowest${name}`]: m.lowest, [`highest${name}`]: m.highest, [`calculatePer${name}`]: m.calculatePer });
    });
    return out;
  },
  "schemes/get-period-return-annual-chart": (b) =>
    barReturns(findScheme(b), [5, 4, 3, 2, 1].map((n) => String(new Date().getFullYear() - n)), "yearArray", 30),
  "schemes/get-period-return-quarter-chart": (b) => barReturns(findScheme(b), ["Q1", "Q2", "Q3", "Q4"], "quarterArray", 14),
  "schemes/get-period-return-month-chart": (b) => barReturns(findScheme(b), lastMonths(12).map((m) => m.slice(0, 3)), "monthArray", 7),
};

/* ---------- axios adapter ---------- */
const readQuery = (query: string) => {
  // The pages build "?data=<json>" by hand, so the JSON is not always encoded.
  const m = /^data=([\s\S]*)$/.exec(query);
  if (!m) return Object.fromEntries(new URLSearchParams(query));
  try {
    return JSON.parse(m[1]);
  } catch {
    return JSON.parse(decodeURIComponent(m[1]));
  }
};

export const mockAdapter = async (config: any) => {
  const [path, ...query] = String(config.url || "").split("?");
  const key = path.replace(/^\/+|\/+$/g, "").toLowerCase();
  const body = typeof config.data === "string" ? JSON.parse(config.data || "{}") : config.data || {};
  const handler = handlers[key];
  if (!handler) console.warn(`[mock] no sample data for ${path}`);
  const data = handler ? handler({ ...readQuery(query.join("?")), ...body }) : [];
  await new Promise((resolve) => setTimeout(resolve, 150));
  const payload = JSON.stringify({ code: 200, msg: "Sample data", data });
  return {
    data: CryptoJS.AES.encrypt(payload, AES_KEY_ENCRYPTION_RESPONSE).toString(),
    status: 200, statusText: "OK", headers: {}, config, request: {},
  };
};
