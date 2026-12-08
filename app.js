(function () {
  "use strict";

  const IN_TO_CM = 2.54;

  const AIRLINES = [
    {
      id: "delta-carry", mode: "carryon", name: "Delta Air Lines", region: "US",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [22, 14, 9], dimsCm: [56, 35, 23], primaryUnit: "in",
      weightNote: "No general US cabin weight cap",
      note: "Fits overhead bins on mainline flights; small regional jets may gate-check rollers free.",
      src: "https://www.delta.com/us/en/baggage/carry-on-baggage"
    },
    {
      id: "aa-carry", mode: "carryon", name: "American Airlines", region: "US",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [22, 14, 9], dimsCm: [56, 36, 23], primaryUnit: "in",
      weightNote: "No published US weight limit",
      note: "Dimensions count wheels and outer grips. Basic Economy includes 1 full-size carry-on.",
      src: "https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html"
    },
    {
      id: "united-carry", mode: "carryon", name: "United Airlines", region: "US",
      strict: "high", strictLabel: "Strict on Basic",
      dimsIn: [22, 14, 9], dimsCm: [56, 35, 23], primaryUnit: "in",
      weightNote: "No published US weight limit",
      note: "United Basic Economy (unlike Delta) excludes a full-size carry-on on most US routes.",
      src: "https://www.united.com/en/us/fly/baggage.html"
    },
    {
      id: "sw-carry", mode: "carryon", name: "Southwest Airlines", region: "US",
      strict: "low", strictLabel: "Generous",
      dimsIn: [24, 16, 10], dimsCm: null, primaryUnit: "in",
      weightNote: "Must lift into overhead bin unassisted",
      note: "One of the most generous US overhead limits (published in inches only).",
      src: "https://support.southwest.com/helpcenter/article/carryon-baggage-policy"
    },
    {
      id: "frontier-carry", mode: "carryon", name: "Frontier Airlines", region: "US",
      strict: "high", strictLabel: "Strict Sizer",
      dimsIn: [24, 16, 10], dimsCm: null, primaryUnit: "in",
      weightNote: "35 lb (15.8 kg) max · Paid carry-on",
      note: "Carry-on requires a paid bundle or fee; strict gate sizer check before boarding.",
      src: "https://faq.flyfrontier.com/help/bags-seats-general-info-what-are-the-sizes-and-weight-limits-for-bags"
    },
    {
      id: "ryanair-carry", mode: "carryon", name: "Ryanair (Priority Cabin)", region: "EU",
      strict: "high", strictLabel: "Very Strict",
      dimsIn: null, dimsCm: [55, 40, 20], primaryUnit: "cm",
      weightNote: "10 kg max · Requires Priority fare",
      note: "Only 20 cm (7.87 in) deep. Standard US 9-inch deep spinners fail this metal sizer.",
      src: "https://help.ryanair.com/hc/en-gb/articles/12888036565521-Ryanair-s-Bag-Policy"
    },
    {
      id: "easyjet-carry", mode: "carryon", name: "easyJet (Large Cabin)", region: "EU",
      strict: "high", strictLabel: "Strict Sizer",
      dimsIn: null, dimsCm: [56, 45, 25], primaryUnit: "cm",
      weightNote: "15 kg max · Paid / Up Front seat",
      note: "Generous 25 cm depth for paid Large Cabin bookings; standard fares include small bag only.",
      src: "https://www.easyjet.com/en/help/baggage/cabin-bags"
    },
    {
      id: "ba-carry", mode: "carryon", name: "British Airways", region: "EU",
      strict: "low", strictLabel: "Generous",
      dimsIn: [22, 18, 10], dimsCm: [56, 45, 25], primaryUnit: "cm",
      weightNote: "23 kg (51 lb) max",
      note: "Accommodates virtually all standard US and European cabin suitcases.",
      src: "https://www.britishairways.com/content/en/us/information/baggage-essentials"
    },
    {
      id: "lh-carry", mode: "carryon", name: "Lufthansa", region: "EU",
      strict: "mid", strictLabel: "Strict Weight",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightNote: "8 kg (17.6 lb) max",
      note: "Height capped at 55 cm (21.65 in) and weight strictly enforced at 8 kg on European flights.",
      src: "https://www.lufthansa.com/ao/en/carry-on-baggage"
    },

    {
      id: "aa-pers", mode: "personal", name: "American Airlines", region: "US",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [18, 14, 8], dimsCm: [45, 35, 20], primaryUnit: "in",
      weightNote: "Fits under seat ahead",
      note: "Standard US under-seat backpack or laptop tote allowance.",
      src: "https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html"
    },
    {
      id: "frontier-pers", mode: "personal", name: "Frontier Airlines", region: "US",
      strict: "high", strictLabel: "Very Strict",
      dimsIn: [18, 14, 8], dimsCm: null, primaryUnit: "in",
      weightNote: "Must slide freely into metal box",
      note: "Notoriously strict gate check. Soft backpacks must not bulge past 8 inches.",
      src: "https://faq.flyfrontier.com/help/bags-seats-general-info-what-are-the-sizes-and-weight-limits-for-bags"
    },
    {
      id: "united-pers", mode: "personal", name: "United Airlines", region: "US",
      strict: "high", strictLabel: "Compact Limit",
      dimsIn: [17, 10, 9], dimsCm: [43, 25, 22], primaryUnit: "in",
      weightNote: "Only free bag on Basic Economy",
      note: "Narrow 10 in (25 cm) width cap—tightest published personal item box among major US carriers.",
      src: "https://www.united.com/en/us/fly/baggage.html"
    },
    {
      id: "ryanair-pers", mode: "personal", name: "Ryanair (Free Small Bag)", region: "EU",
      strict: "high", strictLabel: "Very Strict",
      dimsIn: null, dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightNote: "Included free on all fares",
      note: "Updated 40 × 30 × 20 cm under-seat allowance. Must fit completely under the seat ahead.",
      src: "https://help.ryanair.com/hc/en-gb/articles/12888036565521-Ryanair-s-Bag-Policy"
    },
    {
      id: "easyjet-pers", mode: "personal", name: "easyJet (Free Under-Seat)", region: "EU",
      strict: "high", strictLabel: "Strict Sizer",
      dimsIn: null, dimsCm: [45, 36, 20], primaryUnit: "cm",
      weightNote: "15 kg max · Free on all fares",
      note: "Generous compared with Ryanair; fits many 24–28L travel daypacks if not overstuffed.",
      src: "https://www.easyjet.com/en/help/baggage/cabin-bags"
    },
    {
      id: "ba-pers", mode: "personal", name: "British Airways", region: "EU",
      strict: "mid", strictLabel: "Compact Depth",
      dimsIn: [16, 12, 6], dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightNote: "Up to 23 kg · Guaranteed in cabin",
      note: "Slim 15 cm (6 in) depth target designed for laptop sleeves, purses, and briefcases.",
      src: "https://www.britishairways.com/content/en/us/information/baggage-essentials"
    },
    {
      id: "lh-pers", mode: "personal", name: "Lufthansa", region: "EU",
      strict: "mid", strictLabel: "Compact Depth",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightNote: "Published in cm only",
      note: "Matches the 40 × 30 × 15 cm compact European under-seat footprint.",
      src: "https://www.lufthansa.com/ao/en/carry-on-baggage"
    },
    {
      id: "eu-2026-pers", mode: "personal", name: "EU 2026/2202 Baseline", region: "EU",
      strict: "mid", strictLabel: "Applies Oct 2027",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightNote: "Regulation (EU) 2026/2202",
      note: "EU statutory free under-seat personal item floor (applicable from Oct 23, 2027).",
      src: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202602202"
    },

    {
      id: "delta-check", mode: "checked", name: "Delta Air Lines", region: "US",
      strict: "mid", strictLabel: "62 in / 157 cm",
      linearIn: 62, linearCm: 157, primaryUnit: "in",
      weightNote: "50 lbs (23 kg) Economy standard",
      note: "Delta publishes 62 in / 157 cm (1 cm tighter than 158 cm) — flagged borderline between 157 and 157.5 cm.",
      src: "https://www.delta.com/us/en/baggage/overview"
    },
    {
      id: "aa-check", mode: "checked", name: "American Airlines", region: "US",
      strict: "mid", strictLabel: "62 in / 158 cm",
      linearIn: 62, linearCm: 158, primaryUnit: "in",
      weightNote: "50 lbs (23 kg) Economy standard",
      note: "Standard global 62 linear inches (158 cm) total across height + width + depth.",
      src: "https://www.aa.com/web/i18n/travel-info/baggage/checked-baggage-policy.html"
    },
    {
      id: "united-check", mode: "checked", name: "United Airlines", region: "US",
      strict: "mid", strictLabel: "62 in / 158 cm",
      linearIn: 62, linearCm: 158, primaryUnit: "in",
      weightNote: "50 lbs (23 kg) Economy standard",
      note: "Bags from 63 to 115 linear inches incur oversize baggage fees.",
      src: "https://www.united.com/en/us/fly/baggage.html"
    },
    {
      id: "sw-check", mode: "checked", name: "Southwest Airlines", region: "US",
      strict: "mid", strictLabel: "62 linear in",
      linearIn: 62, linearCm: null, primaryUnit: "in",
      weightNote: "50 lbs max standard",
      note: "Published at 62 linear inches total (H + W + D); verify fare tier baggage fees.",
      src: "https://support.southwest.com/helpcenter/article/carryon-baggage-policy"
    },
    {
      id: "frontier-check", mode: "checked", name: "Frontier Airlines", region: "US",
      strict: "high", strictLabel: "40 lb Weight Cap",
      linearIn: 62, linearCm: null, primaryUnit: "in",
      weightNote: "40 lbs (18.1 kg) max — stricter than 50 lbs!",
      note: "Same 62 linear inch size limit, but overweight fees start at 41 lbs instead of 51 lbs.",
      src: "https://faq.flyfrontier.com/help/bags-seats-general-info-what-are-the-sizes-and-weight-limits-for-bags"
    },
    {
      id: "ba-check", mode: "checked", name: "British Airways", region: "EU",
      strict: "low", strictLabel: "Generous 208 cm",
      dimsIn: null, dimsCm: [90, 75, 43], linearCm: 208, linearIn: null, primaryUnit: "cm",
      weightNote: "23 kg (51 lb) Economy standard",
      note: "Up to 90 × 75 × 43 cm (35.5 × 29.5 × 16 in) per checked suitcase.",
      src: "https://www.britishairways.com/content/en/us/information/baggage-essentials"
    },
    {
      id: "lh-check", mode: "checked", name: "Lufthansa", region: "EU",
      strict: "mid", strictLabel: "158 cm Standard",
      linearIn: null, linearCm: 158, primaryUnit: "cm",
      weightNote: "23 kg Economy · 32 kg Business",
      note: "Standard IATA 158 cm (approx. 62.2 in) linear sum across height + width + depth.",
      src: "https://www.lufthansa.com/ao/en/carry-on-baggage"
    }
  ];

  const PRESETS = {
    carryon: [
      { label: 'US 20" Spinner (22×14×9 in)', valsIn: [22, 14, 9] },
      { label: "EU Cabin (55×40×20 cm)", valsCm: [55, 40, 20] },
      { label: 'Wide Cabin (23×15×10 in)', valsIn: [23, 15, 10] }
    ],
    personal: [
      { label: "US Backpack (18×14×8 in)", valsIn: [18, 14, 8] },
      { label: "Ryanair Pack (40×30×20 cm)", valsCm: [40, 30, 20] },
      { label: "Slim Laptop Tote (40×30×15 cm)", valsCm: [40, 30, 15] }
    ],
    checked: [
      { label: '28" Checked (28×20×12 in)', valsIn: [28, 20, 12] },
      { label: '26" Medium (26×18×11 in)', valsIn: [26, 18, 11] },
      { label: 'Oversize 30" (30×21×13 in)', valsIn: [30, 21, 13] }
    ]
  };

  const rootEl = document.getElementById("lsc-app");
  if (!rootEl) return;

  const state = {
    mode: rootEl.dataset.defaultMode || "carryon",
    unit: "in",
    raw: ["22", "14", "9"],
    exactCm: [22 * IN_TO_CM, 14 * IN_TO_CM, 9 * IN_TO_CM],
    region: "ALL",
    search: "",
    onlyFit: false,
    selectedId: null,
    customRaw: ["", "", ""],
    lastSummaryText: ""
  };

  if (state.mode === "personal") {
    state.raw = ["18", "14", "8"];
    state.exactCm = [18 * IN_TO_CM, 14 * IN_TO_CM, 8 * IN_TO_CM];
  } else if (state.mode === "checked") {
    state.raw = ["28", "20", "12"];
    state.exactCm = [28 * IN_TO_CM, 20 * IN_TO_CM, 12 * IN_TO_CM];
  }

  // Restore dedicated #c= hash state without touching section anchors (#faq, etc.)
  function restoreHash() {
    const h = window.location.hash || "";
    if (!h.startsWith("#c=")) return;
    try {
      const parts = h.slice(3).split(",");
      if (parts.length >= 5) {
        const [m, u, a, b, c] = parts;
        if (["carryon", "personal", "checked"].includes(m)) state.mode = m;
        if (["in", "cm"].includes(u)) state.unit = u;
        const nums = [a, b, c].map(parseNum);
        if (nums.every(Number.isFinite)) {
          state.raw = [a, b, c];
          state.exactCm = nums.map(v => toCm(v, state.unit));
        }
      }
    } catch (_) {}
  }

  let hashTimer = null;
  function scheduleHashSave() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const cur = window.location.hash || "";
      if (cur && !cur.startsWith("#c=")) return; // never overwrite #faq or section anchors
      try {
        if (state.exactCm.every(Number.isFinite)) {
          const vals = state.raw.map(s => s.trim().replace(",", "."));
          history.replaceState(null, "", `#c=${state.mode},${state.unit},${vals.join(",")}`);
        }
      } catch (_) {}
    }, 400);
  }

  const inH = document.getElementById("inp-h");
  const inW = document.getElementById("inp-w");
  const inD = document.getElementById("inp-d");
  const unitBadges = document.querySelectorAll(".js-unit-label");
  const modeBtns = document.querySelectorAll(".mode-btn");
  const unitBtns = document.querySelectorAll(".unit-btn");
  const presetsWrap = document.getElementById("presets-wrap");
  const typoAlert = document.getElementById("typo-alert");
  const typoSwitchBtn = document.getElementById("typo-switch");
  const verdictStrip = document.getElementById("verdict-strip");
  const verdictMain = document.getElementById("verdict-main");
  const verdictSub = document.getElementById("verdict-sub");
  const linearVal = document.getElementById("linear-val");
  const copyBtn = document.getElementById("copy-summary-btn");
  const studioSvg = document.getElementById("studio-svg");
  const studioTarget = document.getElementById("studio-target");
  const studioBadge = document.getElementById("studio-badge");
  const airlinesGrid = document.getElementById("airlines-grid");
  const searchInput = document.getElementById("airline-search");
  const regionBtns = document.querySelectorAll(".pill-filter[data-region]");
  const onlyFitBox = document.getElementById("only-fit-box");
  const cInH = document.getElementById("cust-h");
  const cInW = document.getElementById("cust-w");
  const cInD = document.getElementById("cust-d");

  function parseNum(str) {
    if (typeof str !== "string") return NaN;
    const cleaned = str.trim().replace(",", ".");
    if (!cleaned) return NaN;
    const n = Number(cleaned);
    return Number.isFinite(n) && n > 0 ? n : NaN;
  }

  function fmt(n) {
    if (!Number.isFinite(n)) return "0";
    const r = Math.round(n * 10) / 10;
    return Number.isInteger(r) ? String(r) : r.toFixed(1);
  }

  function toCm(val, unit) { return unit === "in" ? val * IN_TO_CM : val; }
  function fromCm(cm, unit) { return unit === "in" ? cm / IN_TO_CM : cm; }

  function evalAirline(airline, sortedUserCm) {
    const [uH, uW, uD] = sortedUserCm;
    const userLinearCm = uH + uW + uD;

    if (airline.mode === "checked") {
      const limStrict = Math.min(
        airline.linearCm != null ? airline.linearCm : Infinity,
        airline.linearIn != null ? airline.linearIn * IN_TO_CM : Infinity
      );
      const limLenient = Math.max(
        airline.linearCm != null ? airline.linearCm : 0,
        airline.linearIn != null ? airline.linearIn * IN_TO_CM : 0
      );
      const eps = 0.05;
      let status = "pass";
      if (userLinearCm > limLenient + eps) status = "fail";
      else if (userLinearCm > limStrict + eps) status = "warn";
      const deltaCm = status === "fail" ? (userLinearCm - limLenient) : (userLinearCm - limStrict);
      return { status, isLinear: true, userLinearCm, limStrict, limLenient, deltaCm, ratio: userLinearCm / limStrict };
    }

    const limInCm = airline.dimsIn ? [...airline.dimsIn].sort((a,b)=>b-a).map(x => x * IN_TO_CM) : null;
    const limCm = airline.dimsCm ? [...airline.dimsCm].sort((a,b)=>b-a) : null;

    const strictCm = [0, 1, 2].map(i => (limInCm && limCm) ? Math.min(limInCm[i], limCm[i]) : (limCm ? limCm[i] : limInCm[i]));
    const lenientCm = [0, 1, 2].map(i => (limInCm && limCm) ? Math.max(limInCm[i], limCm[i]) : (limCm ? limCm[i] : limInCm[i]));

    const eps = 0.05;
    let status = "pass";
    const sides = [0, 1, 2].map(i => {
      const diffStrict = sortedUserCm[i] - strictCm[i];
      const diffLenient = sortedUserCm[i] - lenientCm[i];
      let s = "pass";
      if (diffLenient > eps) { s = "fail"; status = "fail"; }
      else if (diffStrict > eps) { s = "warn"; if (status !== "fail") status = "warn"; }
      return {
        userCm: sortedUserCm[i],
        strictCm: strictCm[i],
        lenientCm: lenientCm[i],
        diffCm: s === "fail" ? diffLenient : diffStrict,
        status: s,
        pct: Math.min(100, (sortedUserCm[i] / strictCm[i]) * 100)
      };
    });

    const maxOverCm = Math.max(...sides.map(s => s.status === "fail" ? s.diffCm : 0));
    return { status, isLinear: false, sides, strictCm, maxOverCm };
  }

  function iso(x, y, z, scale, cx, cy) {
    return [cx + (x - y) * 0.866 * scale, cy + (x + y) * 0.5 * scale - z * scale];
  }
  function pts(arr) { return arr.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "); }

  function render3DVisualizer(sortedUserCm, activeAirline, activeEval) {
    const [uH, uW, uD] = sortedUserCm;
    let cH, cW, cD;
    if (activeAirline && activeEval && !activeEval.isLinear) {
      [cH, cW, cD] = activeEval.strictCm;
    } else if (activeAirline && activeEval && activeEval.isLinear) {
      const factor = activeEval.limStrict / 158;
      cH = 72 * factor; cW = 51 * factor; cD = 35 * factor;
    } else {
      cH = 56; cW = 35; cD = 23;
    }

    const maxH = Math.max(uH, cH, 30);
    const maxSpan = Math.max(uW + uD, cW + cD, 40);
    const scale = Math.min(168 / maxH, 232 / maxSpan);
    const cx = 216, cy = 232;

    function boxVerts(w, d, h) {
      const hw = w / 2, hd = d / 2;
      return {
        b0: iso(-hw, -hd, 0, scale, cx, cy),
        b1: iso( hw, -hd, 0, scale, cx, cy),
        b2: iso( hw,  hd, 0, scale, cx, cy),
        b3: iso(-hw,  hd, 0, scale, cx, cy),
        t0: iso(-hw, -hd, h, scale, cx, cy),
        t1: iso( hw, -hd, h, scale, cx, cy),
        t2: iso( hw,  hd, h, scale, cx, cy),
        t3: iso(-hw,  hd, h, scale, cx, cy)
      };
    }

    const bag = boxVerts(uW, uD, uH);
    const cage = boxVerts(cW, cD, cH);
    const status = activeEval ? activeEval.status : "pass";
    const cageStroke = status === "fail" ? "#EF4444" : (status === "warn" ? "#D97706" : "#10B981");
    const bagFrontFill = state.mode === "personal" ? "#1E40AF" : (state.mode === "checked" ? "#0F294A" : "#0284C7");
    const bagSideFill  = state.mode === "personal" ? "#1D4ED8" : (state.mode === "checked" ? "#1E3A5F" : "#0369A1");
    const bagTopFill   = state.mode === "personal" ? "#3B82F6" : (state.mode === "checked" ? "#2B4C7E" : "#38BDF8");
    const sh = boxVerts(uW * 1.12, uD * 1.12, 0);

    const hLeft = iso(-uW * 0.2, 0, uH, scale, cx, cy);
    const hRight = iso(uW * 0.2, 0, uH, scale, cx, cy);
    const hRaise = state.mode === "personal" ? 14 : 26;
    const hTopL = [hLeft[0], hLeft[1] - hRaise];
    const hTopR = [hRight[0], hRight[1] - hRaise];

    let detailSvg = "";
    if (state.mode === "personal") {
      const p0 = iso(-uW*0.36, uD*0.51, uH*0.14, scale, cx, cy);
      const p1 = iso( uW*0.36, uD*0.51, uH*0.14, scale, cx, cy);
      const p2 = iso( uW*0.36, uD*0.51, uH*0.56, scale, cx, cy);
      const p3 = iso(-uW*0.36, uD*0.51, uH*0.56, scale, cx, cy);
      detailSvg += `<polygon points="${pts([p0,p1,p2,p3])}" fill="#60A5FA" fill-opacity="0.32" stroke="#BFDBFE" stroke-width="1.3"/>`;
    } else {
      for (const f of [-0.25, 0, 0.25]) {
        const rBot = iso(uW * f, uD * 0.505, uH * 0.1, scale, cx, cy);
        const rTop = iso(uW * f, uD * 0.505, uH * 0.9, scale, cx, cy);
        detailSvg += `<line x1="${rBot[0].toFixed(1)}" y1="${rBot[1].toFixed(1)}" x2="${rTop[0].toFixed(1)}" y2="${rTop[1].toFixed(1)}" stroke="#BAE6FD" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>`;
      }
      for (const [wx, wy] of [[-uW*0.38, uD*0.38], [uW*0.38, uD*0.38], [uW*0.38, -uD*0.38]]) {
        const wp = iso(wx, wy, 0, scale, cx, cy);
        detailSvg += `<circle cx="${wp[0].toFixed(1)}" cy="${(wp[1]+4).toFixed(1)}" r="4.5" fill="#0F172A" stroke="#94A3B8" stroke-width="1.4"/>`;
      }
    }

    const uUnit = state.unit;
    const lblH = fmt(fromCm(uH, uUnit)) + " " + uUnit;
    const lblW = fmt(fromCm(uW, uUnit)) + " " + uUnit;
    const lblD = fmt(fromCm(uD, uUnit)) + " " + uUnit;

    const hMid = [bag.b3[0] - 24, (bag.b3[1] + bag.t3[1]) / 2];
    const wMid = [(bag.b3[0] + bag.b2[0]) / 2 - 14, (bag.b3[1] + bag.b2[1]) / 2 + 22];
    const dMid = [(bag.b2[0] + bag.b1[0]) / 2 + 18, (bag.b2[1] + bag.b1[1]) / 2 + 20];
    const showCage = !activeEval || !activeEval.isLinear;

    studioSvg.innerHTML = `
      <polygon points="${pts([sh.b0, sh.b1, sh.b2, sh.b3])}" fill="#0B1F3A" fill-opacity="0.09"/>
      ${showCage ? `<g stroke="${cageStroke}" stroke-width="1.8" stroke-dasharray="5 4" fill="none" opacity="0.72">
        <polyline points="${pts([cage.b3, cage.b0, cage.b1])}"/>
        <line x1="${cage.b0[0].toFixed(1)}" y1="${cage.b0[1].toFixed(1)}" x2="${cage.t0[0].toFixed(1)}" y2="${cage.t0[1].toFixed(1)}"/>
        <polyline points="${pts([cage.t3, cage.t0, cage.t1])}"/>
      </g>` : ""}
      <g stroke="#334155" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="${pts([hLeft, hTopL, hTopR, hRight])}"/>
      </g>
      <polygon points="${pts([bag.b3, bag.b2, bag.t2, bag.t3])}" fill="${bagFrontFill}" stroke="#E0F2FE" stroke-width="1.2"/>
      <polygon points="${pts([bag.b2, bag.b1, bag.t1, bag.t2])}" fill="${bagSideFill}" stroke="#7DD3FC" stroke-width="1.2"/>
      <polygon points="${pts([bag.t0, bag.t1, bag.t2, bag.t3])}" fill="${bagTopFill}" stroke="#E0F2FE" stroke-width="1.2"/>
      ${detailSvg}
      ${showCage ? `<g stroke="${cageStroke}" stroke-width="2.2" stroke-dasharray="6 4" fill="none">
        <polyline points="${pts([cage.b3, cage.b2, cage.b1])}"/>
        <polyline points="${pts([cage.t3, cage.t2, cage.t1])}"/>
        <line x1="${cage.b3[0].toFixed(1)}" y1="${cage.b3[1].toFixed(1)}" x2="${cage.t3[0].toFixed(1)}" y2="${cage.t3[1].toFixed(1)}"/>
        <line x1="${cage.b2[0].toFixed(1)}" y1="${cage.b2[1].toFixed(1)}" x2="${cage.t2[0].toFixed(1)}" y2="${cage.t2[1].toFixed(1)}"/>
        <line x1="${cage.b1[0].toFixed(1)}" y1="${cage.b1[1].toFixed(1)}" x2="${cage.t1[0].toFixed(1)}" y2="${cage.t1[1].toFixed(1)}"/>
      </g>` : ""}
      <g font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" font-size="11.5" font-weight="700">
        <line x1="${(bag.b3[0]-10).toFixed(1)}" y1="${bag.b3[1].toFixed(1)}" x2="${(bag.t3[0]-10).toFixed(1)}" y2="${bag.t3[1].toFixed(1)}" stroke="#0B1F3A" stroke-width="1.5"/>
        <rect x="${(hMid[0]-42).toFixed(1)}" y="${(hMid[1]-12).toFixed(1)}" width="66" height="22" rx="6" fill="#0B1F3A"/>
        <text x="${(hMid[0]-9).toFixed(1)}" y="${(hMid[1]+3).toFixed(1)}" text-anchor="middle" fill="#FFFFFF">H ${lblH}</text>
        <rect x="${(wMid[0]-33).toFixed(1)}" y="${(wMid[1]-11).toFixed(1)}" width="66" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
        <text x="${wMid[0].toFixed(1)}" y="${(wMid[1]+4).toFixed(1)}" text-anchor="middle" fill="#0B1F3A">W ${lblW}</text>
        <rect x="${(dMid[0]-33).toFixed(1)}" y="${(dMid[1]-11).toFixed(1)}" width="66" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>
        <text x="${dMid[0].toFixed(1)}" y="${(dMid[1]+4).toFixed(1)}" text-anchor="middle" fill="#0B1F3A">D ${lblD}</text>
      </g>
    `;
  }

  function formatAirlineLimit(a) {
    if (a.mode === "checked") {
      const p1 = a.linearIn ? `${a.linearIn} linear in` : `${a.linearCm} linear cm`;
      const p2 = a.linearIn && a.linearCm ? `(${a.linearCm} cm)` :
                 (a.linearIn ? `(~${fmt(a.linearIn * IN_TO_CM)} cm)` : `(~${fmt(a.linearCm / IN_TO_CM)} in)`);
      return { main: p1, sub: p2 + " · " + a.weightNote };
    }
    const inStr = a.dimsIn ? `${a.dimsIn.join(" × ")} in` : null;
    const cmStr = a.dimsCm ? `${a.dimsCm.join(" × ")} cm` : null;
    if (inStr && cmStr) {
      return a.primaryUnit === "in"
        ? { main: inStr, sub: `Official metric: ${cmStr}` }
        : { main: cmStr, sub: `Official imperial: ${inStr}` };
    }
    if (inStr) {
      const approxCm = a.dimsIn.map(x => Math.round(x * IN_TO_CM)).join(" × ");
      return { main: inStr, sub: `Approx. ${approxCm} cm (published in in)` };
    }
    const approxIn = a.dimsCm.map(x => fmt(x / IN_TO_CM)).join(" × ");
    return { main: cmStr, sub: `Approx. ${approxIn} in (published in cm)` };
  }

  function renderPresets() {
    const list = PRESETS[state.mode] || [];
    presetsWrap.innerHTML = `<span class="preset-label">Quick Try:</span>` +
      list.map((p, idx) => `<button type="button" class="chip" data-preset="${idx}">${p.label}</button>`).join("") +
      `<button type="button" class="chip ghost" id="clear-btn">Clear</button>`;

    presetsWrap.querySelectorAll("[data-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = list[Number(btn.dataset.preset)];
        if (p.valsIn) {
          state.unit = "in";
          state.raw = p.valsIn.map(String);
          state.exactCm = p.valsIn.map(v => v * IN_TO_CM);
        } else {
          state.unit = "cm";
          state.raw = p.valsCm.map(String);
          state.exactCm = [...p.valsCm];
        }
        syncInputs();
        updateAll();
      });
    });

    const clearBtn = document.getElementById("clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.raw = ["", "", ""];
        state.exactCm = [NaN, NaN, NaN];
        syncInputs();
        updateAll();
        inH.focus();
      });
    }
  }

  function syncInputs() {
    inH.value = state.raw[0];
    inW.value = state.raw[1];
    inD.value = state.raw[2];
    unitBadges.forEach(el => { el.textContent = state.unit; });
    unitBtns.forEach(btn => {
      const act = btn.dataset.unit === state.unit;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-pressed", String(act));
    });
    modeBtns.forEach(btn => {
      const act = btn.dataset.mode === state.mode;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-selected", String(act));
    });
  }

  function updateAll() {
    const valid = state.exactCm.every(Number.isFinite);
    const displayNums = state.raw.map(parseNum);
    const likelyCm = displayNums.every(Number.isFinite) && state.unit === "in" && state.mode !== "checked" && Math.max(...displayNums) >= 32;
    typoAlert.classList.toggle("show", likelyCm);

    let list = AIRLINES.filter(a => a.mode === state.mode);
    const cVals = state.customRaw.map(parseNum);
    if (cVals.every(Number.isFinite)) {
      list = [{
        id: "custom-limit", mode: state.mode, name: "Your Custom Limit", region: "CUSTOM",
        strict: "mid", strictLabel: "Custom Rule",
        dimsIn: state.unit === "in" ? cVals : null,
        dimsCm: state.unit === "cm" ? cVals : null,
        linearIn: state.unit === "in" ? (cVals[0]+cVals[1]+cVals[2]) : null,
        linearCm: state.unit === "cm" ? (cVals[0]+cVals[1]+cVals[2]) : null,
        primaryUnit: state.unit,
        weightNote: "Custom airline rule entered above",
        note: "Comparing your bag against the custom dimensions you typed.",
        src: null
      }, ...list];
    }

    const sortedCm = valid ? [...state.exactCm].sort((a,b)=>b-a) : (
      state.mode === "personal" ? [45.7, 35.6, 20.3] : (state.mode === "checked" ? [71.1, 50.8, 30.5] : [55.9, 35.6, 22.9])
    );

    const linCm = sortedCm[0] + sortedCm[1] + sortedCm[2];
    const linIn = linCm / IN_TO_CM;
    linearVal.innerHTML = valid
      ? `<strong class="num">${fmt(linIn)} in · ${fmt(linCm)} cm</strong><span>Linear Total (H+W+D)</span>`
      : `<strong class="num">—</strong><span>Enter 3 dimensions</span>`;

    const evaluated = list.map(a => ({ airline: a, result: valid ? evalAirline(a, sortedCm) : null }));
    if (!evaluated.some(e => e.airline.id === state.selectedId)) {
      state.selectedId = evaluated[0] ? evaluated[0].airline.id : null;
    }

    if (!valid) {
      verdictStrip.className = "verdict-strip warn";
      verdictMain.textContent = "Enter all 3 bag dimensions to compare airlines";
      verdictSub.textContent = "Include wheels, outer grips, and packed pockets — any side order works.";
      state.lastSummaryText = "";
    } else {
      const passNames = evaluated.filter(e => e.result.status === "pass").map(e => e.airline.name);
      const warnCnt = evaluated.filter(e => e.result.status === "warn").length;
      const totalCnt = evaluated.length;
      const dimSummary = sortedCm.map(v => fmt(fromCm(v, state.unit))).join(" × ") + " " + state.unit;
      state.lastSummaryText = `Bag (${dimSummary} · ${state.mode}): Fits ${passNames.length}/${totalCnt} checked airlines (${passNames.slice(0,4).join(", ") || "none"}). Checked on luggagesizecheck.com`;

      if (passNames.length === totalCnt) {
        verdictStrip.className = "verdict-strip";
        verdictMain.textContent = `Fits all ${totalCnt} major airlines shown`;
        verdictSub.textContent = "Double-check weight allowances & fare tier before departure.";
      } else if (passNames.length + warnCnt > 0) {
        verdictStrip.className = passNames.length >= Math.ceil(totalCnt / 2) ? "verdict-strip" : "verdict-strip warn";
        verdictMain.textContent = `Fits ${passNames.length} of ${totalCnt} airlines` + (warnCnt ? ` (+${warnCnt} borderline)` : "");
        verdictSub.textContent = "Tap any airline card below to preview its exact sizer frame in 3D.";
      } else {
        verdictStrip.className = "verdict-strip fail";
        verdictMain.textContent = `Oversized for all ${totalCnt} listed airlines`;
        verdictSub.textContent = "Consider switching to Checked Bag mode or compressing soft pockets.";
      }
      scheduleHashSave();
    }

    const activePair = evaluated.find(e => e.airline.id === state.selectedId) || evaluated[0];
    if (activePair) {
      render3DVisualizer(sortedCm, activePair.airline, activePair.result);
      const limFmt = formatAirlineLimit(activePair.airline);
      studioTarget.innerHTML = `<strong>${activePair.airline.name}</strong> · <span class="num">${limFmt.main}</span>`;
      if (!valid || !activePair.result) {
        studioBadge.className = "status-badge info";
        studioBadge.textContent = "Preview";
      } else if (activePair.result.status === "pass") {
        studioBadge.className = "status-badge pass";
        studioBadge.textContent = "✓ Fits Sizer";
      } else if (activePair.result.status === "warn") {
        studioBadge.className = "status-badge warn";
        studioBadge.textContent = "≈ Borderline";
      } else {
        const overVal = activePair.result.isLinear
          ? fmt(fromCm(activePair.result.deltaCm, state.unit))
          : fmt(fromCm(activePair.result.maxOverCm, state.unit));
        studioBadge.className = "status-badge fail";
        studioBadge.textContent = `✕ Over by ${overVal} ${state.unit}`;
      }
    }

    const q = state.search.trim().toLowerCase();
    const visible = evaluated.filter(({ airline, result }) => {
      if (state.region !== "ALL" && airline.region !== "CUSTOM" && airline.region !== state.region) return false;
      if (q && !airline.name.toLowerCase().includes(q)) return false;
      if (state.onlyFit && result && result.status === "fail") return false;
      return true;
    });

    if (visible.length === 0) {
      airlinesGrid.innerHTML = `<div class="content-card" style="grid-column:1/-1;text-align:center;padding:24px;"><p style="margin:0;">No airlines match your current filter. Try clearing the search or turning off "Fits only".</p></div>`;
      return;
    }

    const sideNames = ["Side 1", "Side 2", "Side 3"];
    airlinesGrid.innerHTML = visible.map(({ airline, result }) => {
      const isSel = airline.id === state.selectedId;
      const lim = formatAirlineLimit(airline);
      let badgeHtml = `<span class="status-badge info">Ready</span>`;
      let barsHtml = "";

      if (result) {
        if (result.status === "pass") badgeHtml = `<span class="status-badge pass">✓ Fits</span>`;
        else if (result.status === "warn") badgeHtml = `<span class="status-badge warn">≈ Borderline</span>`;
        else {
          const over = result.isLinear ? fmt(fromCm(result.deltaCm, state.unit)) : fmt(fromCm(result.maxOverCm, state.unit));
          badgeHtml = `<span class="status-badge fail">✕ +${over} ${state.unit}</span>`;
        }

        if (result.isLinear) {
          const pct = Math.min(100, result.ratio * 100);
          const diffDisp = fmt(Math.abs(fromCm(result.deltaCm, state.unit)));
          const sign = result.deltaCm > 0.05 ? "+" : "−";
          barsHtml = `<div class="bars"><div class="bar-row"><span>Total</span><div class="bar-track"><div class="bar-fill ${result.status}" style="width:${pct.toFixed(1)}%"></div></div><span class="bar-delta ${result.status}">${sign}${diffDisp} ${state.unit}</span></div></div>`;
        } else {
          barsHtml = `<div class="bars">` + result.sides.map((s, idx) => {
            const diffDisp = fmt(Math.abs(fromCm(s.diffCm, state.unit)));
            const sign = s.diffCm > 0.05 ? "+" : "−";
            return `<div class="bar-row"><span>${sideNames[idx]}</span><div class="bar-track"><div class="bar-fill ${s.status}" style="width:${s.pct.toFixed(1)}%"></div></div><span class="bar-delta ${s.status}">${sign}${diffDisp} ${state.unit}</span></div>`;
          }).join("") + `</div>`;
        }
      }

      const srcLink = airline.src
        ? `<a class="ac-src" href="${airline.src}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Official Policy ↗</a>`
        : `<span class="ac-src">Custom Entry</span>`;

      return `
        <article class="airline-card ${isSel ? "selected" : ""}" data-id="${airline.id}" tabindex="0" role="button" aria-pressed="${isSel}">
          <div class="ac-head">
            <div>
              <div class="ac-name">${airline.name}</div>
              <div class="ac-meta"><span>${airline.region}</span><span class="strict-tag ${airline.strict}">${airline.strictLabel}</span></div>
            </div>
            ${badgeHtml}
          </div>
          <div class="ac-limit num">${lim.main}<span>${lim.sub}</span></div>
          ${barsHtml}
          <div class="ac-note">${airline.note}</div>
          <div class="ac-foot"><span class="ac-3d-hint">${isSel ? "● Shown in 3D Cage" : "View in 3D Cage"}</span>${srcLink}</div>
        </article>`;
    }).join("");

    airlinesGrid.querySelectorAll(".airline-card").forEach(card => {
      const selectCard = () => {
        state.selectedId = card.dataset.id;
        updateAll();
        const fresh = airlinesGrid.querySelector(`.airline-card[data-id="${state.selectedId}"]`);
        if (fresh) fresh.focus({ preventScroll: true });
      };
      card.addEventListener("click", selectCard);
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCard(); }
      });
    });
  }

  [inH, inW, inD].forEach((el, idx) => {
    el.addEventListener("input", () => {
      state.raw[idx] = el.value;
      const n = parseNum(el.value);
      state.exactCm[idx] = Number.isFinite(n) ? toCm(n, state.unit) : NaN;
      updateAll();
    });
  });

  if (cInH && cInW && cInD) {
    [cInH, cInW, cInD].forEach((el, idx) => {
      el.addEventListener("input", () => { state.customRaw[idx] = el.value; updateAll(); });
    });
  }

  // Drift-free unit toggle using preserved exactCm values
  unitBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const nextUnit = btn.dataset.unit;
      if (nextUnit === state.unit) return;
      state.unit = nextUnit;
      state.raw = state.exactCm.map((cm, idx) => Number.isFinite(cm) ? fmt(fromCm(cm, nextUnit)) : state.raw[idx]);
      syncInputs();
      updateAll();
    });
  });

  if (typoSwitchBtn) {
    typoSwitchBtn.addEventListener("click", () => {
      state.unit = "cm";
      state.exactCm = state.raw.map(s => { const n = parseNum(s); return Number.isFinite(n) ? n : NaN; });
      syncInputs();
      updateAll();
    });
  }

  modeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.mode;
      if (nextMode === state.mode) return;
      state.mode = nextMode;
      const defaultsIn = { carryon: [22,14,9], personal: [18,14,8], checked: [28,20,12] };
      const defaultsCm = { carryon: [55,40,20], personal: [40,30,20], checked: [71,51,30] };
      if (state.unit === "in") {
        state.raw = defaultsIn[nextMode].map(String);
        state.exactCm = defaultsIn[nextMode].map(v => v * IN_TO_CM);
      } else {
        state.raw = defaultsCm[nextMode].map(String);
        state.exactCm = [...defaultsCm[nextMode]];
      }
      state.selectedId = null;
      renderPresets();
      syncInputs();
      updateAll();
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      if (!state.lastSummaryText) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(state.lastSummaryText).then(() => {
          copyBtn.textContent = "✓ Copied";
          setTimeout(() => { copyBtn.textContent = "Copy Summary"; }, 1800);
        }).catch(() => {});
      }
    });
  }

  if (searchInput) searchInput.addEventListener("input", () => { state.search = searchInput.value; updateAll(); });
  regionBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      state.region = btn.dataset.region;
      regionBtns.forEach(b => b.classList.toggle("active", b === btn));
      updateAll();
    });
  });
  if (onlyFitBox) onlyFitBox.addEventListener("change", () => { state.onlyFit = onlyFitBox.checked; updateAll(); });

  restoreHash();
  renderPresets();
  syncInputs();
  updateAll();
})();
