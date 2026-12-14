(function () {
  "use strict";

  const IN_TO_CM = 2.54;
  const KG_TO_LB = 2.20462262;
  const FLEX_CM = 1.5; // Soft-sided bag squeeze tolerance (~0.6 in)
  const PIN_STORAGE_KEY = "lsc_pinned_airlines_v1";

  // 34 verified global airlines (official policy pages audited Dec 2026)
  // regionGroup: "NA" (US & Canada) | "EU" (Europe & UK) | "APAC" (Asia-Pacific & Middle East)
  const AIRLINES = [
    // ================= CARRY-ON (34 Airlines) =================
    {
      id: "delta-carry", mode: "carryon", name: "Delta Air Lines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [22, 14, 9], dimsCm: [56, 35, 23], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "No general US cabin weight cap",
      note: "Fits overhead bins on mainline flights; small regional jets may gate-check rollers free.",
      src: "https://www.delta.com/us/en/baggage/carry-on-baggage"
    },
    {
      id: "aa-carry", mode: "carryon", name: "American Airlines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [22, 14, 9], dimsCm: [56, 36, 23], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "No published US weight limit",
      note: "Dimensions count wheels and outer grips. Basic Economy includes 1 full-size carry-on.",
      src: "https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html"
    },
    {
      id: "united-carry", mode: "carryon", name: "United Airlines", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "Strict on Basic",
      dimsIn: [22, 14, 9], dimsCm: [56, 35, 23], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "No published US weight limit",
      note: "United Basic Economy (unlike Delta) excludes a full-size carry-on on most US routes.",
      src: "https://www.united.com/en/us/fly/baggage.html"
    },
    {
      id: "sw-carry", mode: "carryon", name: "Southwest Airlines", region: "US", regionGroup: "NA",
      strict: "low", strictLabel: "Generous",
      dimsIn: [24, 16, 10], dimsCm: null, primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Must lift into overhead bin unassisted",
      note: "One of the most generous US overhead limits (published in inches only).",
      src: "https://support.southwest.com/helpcenter/article/carryon-baggage-policy"
    },
    {
      id: "frontier-carry", mode: "carryon", name: "Frontier Airlines", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "Strict Sizer",
      dimsIn: [24, 16, 10], dimsCm: null, primaryUnit: "in",
      weightKg: 15.8, weightLb: 35, weightNote: "35 lb (15.8 kg) max · Paid carry-on",
      note: "Carry-on requires a paid bundle or fee; strict gate sizer check before boarding.",
      src: "https://faq.flyfrontier.com/help/bags-seats-general-info-what-are-the-sizes-and-weight-limits-for-bags"
    },
    {
      id: "alaska-carry", mode: "carryon", name: "Alaska Airlines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "45 Linear In",
      dimsIn: [22, 14, 9], dimsCm: null, maxLinearIn: 45, primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Must lift unassisted",
      note: "22 × 14 × 9 in or 45 linear inches total including wheels and handles.",
      src: "https://www.alaskaair.com/content/travel-info/baggage/carry-on-luggage"
    },
    {
      id: "jetblue-carry", mode: "carryon", name: "JetBlue Airways", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [22, 14, 9], dimsCm: [55.88, 35.56, 22.86], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "No published weight cap",
      note: "Includes wheels and handles; verify fare tier rules for overhead eligibility.",
      src: "https://www.jetblue.com/at-the-airport/baggage-information"
    },
    {
      id: "allegiant-carry", mode: "carryon", name: "Allegiant Air", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "Paid Carry-On",
      dimsIn: [22, 16, 10], dimsCm: [55, 40, 25], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Paid add-on required",
      note: "Overhead carry-on costs extra; counts wheels, pockets, and handles.",
      src: "https://www.allegiantair.com/baggage-1"
    },
    {
      id: "aircanada-carry", mode: "carryon", name: "Air Canada", region: "Canada", regionGroup: "NA",
      strict: "high", strictLabel: "Strict 21.5 in",
      dimsIn: [21.5, 15.5, 9], dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "No weight cap · Must lift unassisted",
      note: "55 cm (21.5 in) height cap is slightly shorter than 22 in US rollers; Basic fares restrict carry-on on select routes.",
      src: "https://www.aircanada.com/ca/en/aco/home/plan/baggage/carry-on.html"
    },
    {
      id: "westjet-carry", mode: "carryon", name: "WestJet", region: "Canada", regionGroup: "NA",
      strict: "mid", strictLabel: "UltraBasic Excludes",
      dimsIn: [22, 14, 9], dimsCm: [56, 36, 23], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Must lift into overhead bin unassisted",
      note: "UltraBasic fares include personal item only (except Europe/Asia routes).",
      src: "https://www.westjet.com/en-ca/baggage/carry-on"
    },
    {
      id: "ryanair-carry", mode: "carryon", name: "Ryanair (Priority Cabin)", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Very Strict · 10 kg",
      dimsIn: null, dimsCm: [55, 40, 20], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg max · Requires Priority fare",
      note: "Only 20 cm (7.87 in) deep. Standard US 9-inch deep spinners fail this metal sizer.",
      src: "https://help.ryanair.com/hc/en-gb/articles/12888036565521-Ryanair-s-Bag-Policy"
    },
    {
      id: "easyjet-carry", mode: "carryon", name: "easyJet (Large Cabin)", region: "EU/UK", regionGroup: "EU",
      strict: "high", strictLabel: "Strict Sizer · 15 kg",
      dimsIn: null, dimsCm: [56, 45, 25], primaryUnit: "cm",
      weightKg: 15, weightLb: null, weightNote: "15 kg max · Paid / Up Front seat",
      note: "Generous 25 cm depth for paid Large Cabin bookings; standard fares include small bag only.",
      src: "https://www.easyjet.com/en/help/baggage/cabin-bags"
    },
    {
      id: "ba-carry", mode: "carryon", name: "British Airways", region: "UK", regionGroup: "EU",
      strict: "low", strictLabel: "Generous · 23 kg",
      dimsIn: [22, 18, 10], dimsCm: [56, 45, 25], primaryUnit: "cm",
      weightKg: 23, weightLb: 51, weightNote: "23 kg (51 lb) max",
      note: "Accommodates virtually all standard US and European cabin suitcases.",
      src: "https://www.britishairways.com/content/en/us/information/baggage-essentials"
    },
    {
      id: "lh-carry", mode: "carryon", name: "Lufthansa", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Strict 8 kg",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 8, weightLb: null, weightNote: "8 kg (17.6 lb) max",
      note: "Height capped at 55 cm (21.65 in) and weight strictly enforced at 8 kg on European flights.",
      src: "https://www.lufthansa.com/us/en/carry-on-baggage"
    },
    {
      id: "klm-carry", mode: "carryon", name: "KLM Royal Dutch Airlines", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "12 kg Combined",
      dimsIn: null, dimsCm: [55, 35, 25], primaryUnit: "cm",
      weightKg: 12, weightLb: 26.5, weightNote: "12 kg (26.5 lb) combined Economy",
      note: "35 cm width limit; Basic tickets exclude overhead hand baggage unless added.",
      src: "https://www.klm.com/information/baggage/hand-baggage-allowance"
    },
    {
      id: "af-carry", mode: "carryon", name: "Air France", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "12 kg Combined",
      dimsIn: null, dimsCm: [55, 35, 25], primaryUnit: "cm",
      weightKg: 12, weightLb: 26.4, weightNote: "12 kg (26.4 lb) combined Economy",
      note: "Shares AF/KLM 55 × 35 × 25 cm cabin frame; Basic fares exclude overhead bag.",
      src: "https://wwws.airfrance.us/information/bagages/bagage-cabine-soute"
    },
    {
      id: "wizz-carry", mode: "carryon", name: "Wizz Air (Priority Trolley)", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Very Strict · 10 kg",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg max · Requires WIZZ Priority",
      note: "Overhead trolley requires WIZZ Priority; standard tickets include 40 × 30 × 20 cm bag only.",
      src: "https://www.wizzair.com/en-gb/help-centre/booking-information-and-services/baggage/baggage-allowance/cabin-baggage"
    },
    {
      id: "vueling-carry", mode: "carryon", name: "Vueling (Overhead Cabin)", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Strict 20 cm · 10 kg",
      dimsIn: null, dimsCm: [55, 40, 20], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg max · Bundle / paid add-on",
      note: "Slim 20 cm depth matches Ryanair; Fly Light includes underseat bag only.",
      src: "https://www.vueling.com/en/prepare-your-trip/luggage/cabin-luggage/"
    },
    {
      id: "aerlingus-carry", mode: "carryon", name: "Aer Lingus", region: "EU/IE", regionGroup: "EU",
      strict: "mid", strictLabel: "10 kg Cap",
      dimsIn: [21.5, 15.5, 9.5], dimsCm: [55, 40, 24], primaryUnit: "cm",
      weightKg: 10, weightLb: 22, weightNote: "10 kg (22 lb) max",
      note: "Included on transatlantic flights; Saver EU fares require fee to carry on board.",
      src: "https://www.aerlingus.com/prepare/bags/carry-on-baggage/"
    },
    {
      id: "norwegian-carry", mode: "carryon", name: "Norwegian Air", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "10 kg Combined",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg combined (LowFare+) / 15 kg (Flex)",
      note: "LowFare includes underseat bag only; combined weight counts both cabin bags.",
      src: "https://www.norwegian.com/en/travel-info/baggage/hand-baggage/"
    },
    {
      id: "swiss-carry", mode: "carryon", name: "SWISS", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Strict 8 kg",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 8, weightLb: null, weightNote: "8 kg max",
      note: "Short/medium-haul Economy Basic includes personal item only (40 × 30 × 15 cm).",
      src: "https://www.swiss.com/ch/en/prepare/baggage/hand-baggage"
    },
    {
      id: "sas-carry", mode: "carryon", name: "SAS Scandinavian Airlines", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Strict 8 kg",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 8, weightLb: null, weightNote: "8 kg max",
      note: "Economy Light/Go Light may exclude overhead carry-on depending on route.",
      src: "https://www.flysas.com/en/travel-info/baggage/carry-on"
    },
    {
      id: "finnair-carry", mode: "carryon", name: "Finnair", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "8 kg Combined",
      dimsIn: [21.7, 15.7, 9.1], dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 8, weightLb: 17.6, weightNote: "8 kg (17.6 lb) combined Economy",
      note: "Superlight fares exclude overhead carry-on; 8 kg cap combines carry-on + small bag.",
      src: "https://www.finnair.com/en/baggage-on-finnair-flights/carry-on-baggage"
    },
    {
      id: "tap-carry", mode: "carryon", name: "TAP Air Portugal", region: "EU", regionGroup: "EU",
      strict: "low", strictLabel: "10 kg · 25 cm Deep",
      dimsIn: [22, 16, 10], dimsCm: [55, 40, 25], primaryUnit: "cm",
      weightKg: 10, weightLb: 22, weightNote: "10 kg (22 lb) max",
      note: "Generous 25 cm (10 in) depth allowance with 10 kg weight cap.",
      src: "https://www.flytap.com/en-gb/information/baggage/hand-baggage"
    },
    {
      id: "iberia-carry", mode: "carryon", name: "Iberia", region: "EU", regionGroup: "EU",
      strict: "low", strictLabel: "10 kg · 25 cm Deep",
      dimsIn: null, dimsCm: [56, 40, 25], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg max",
      note: "56 × 40 × 25 cm fits virtually all US and European standard carry-on rollers.",
      src: "https://www.iberia.com/us/luggage/hand-luggage/"
    },
    {
      id: "turkish-carry", mode: "carryon", name: "Turkish Airlines", region: "EU/TR", regionGroup: "EU",
      strict: "mid", strictLabel: "Strict 8 kg",
      dimsIn: null, dimsCm: [55, 40, 23], primaryUnit: "cm",
      weightKg: 8, weightLb: null, weightNote: "8 kg max Economy",
      note: "Standard European 55 × 40 × 23 cm cabin dimensions with 8 kg Economy cap.",
      src: "https://www.turkishairlines.com/en-us/any-questions/carry-on-baggage/"
    },
    {
      id: "emirates-carry", mode: "carryon", name: "Emirates", region: "Middle East", regionGroup: "APAC",
      strict: "high", strictLabel: "Strict 7 kg · 22 cm",
      dimsIn: null, dimsCm: [55, 38, 22], maxLinearCm: 115, primaryUnit: "cm",
      weightKg: 7, weightLb: null, weightNote: "7 kg Economy · 10 kg Premium Economy",
      note: "Tighter 38 cm width & 22 cm depth plus strict 7 kg Economy cap (no separate personal item in Economy).",
      src: "https://www.emirates.com/english/before-you-fly/baggage/cabin-baggage-rules/"
    },
    {
      id: "qatar-carry", mode: "carryon", name: "Qatar Airways", region: "Middle East", regionGroup: "APAC",
      strict: "high", strictLabel: "Strict 50 cm · 7 kg",
      dimsIn: [20, 15, 10], dimsCm: [50, 37, 25], primaryUnit: "cm",
      weightKg: 7, weightLb: 15, weightNote: "7 kg (15 lb) Economy",
      note: "Short 50 cm (20 in) height limit — most standard 22 in (56 cm) rollers exceed this cap.",
      src: "https://www.qatarairways.com/en/baggage/allowance.html"
    },
    {
      id: "etihad-carry", mode: "carryon", name: "Etihad Airways", region: "Middle East", regionGroup: "APAC",
      strict: "high", strictLabel: "Strict 7 kg",
      dimsIn: null, dimsCm: [56, 36, 23], primaryUnit: "cm",
      weightKg: 7, weightLb: null, weightNote: "7 kg max Economy",
      note: "Standard 56 × 36 × 23 cm dimensions, but strictly enforces 7 kg cabin weight.",
      src: "https://www.etihad.com/en/help/faq/baggage"
    },
    {
      id: "sia-carry", mode: "carryon", name: "Singapore Airlines", region: "Asia", regionGroup: "APAC",
      strict: "high", strictLabel: "115 cm · 7 kg",
      dimsIn: null, dimsCm: null, linearCm: 115, linearIn: null, primaryUnit: "cm",
      weightKg: 7, weightLb: null, weightNote: "7 kg max Economy",
      note: "Evaluated by linear sum (H + W + D ≤ 115 cm) and strict 7 kg Economy weight cap.",
      src: "https://www.singaporeair.com/en_UK/sg/travel-info/baggage/cabin-baggage/"
    },
    {
      id: "ana-carry", mode: "carryon", name: "ANA (All Nippon Airways)", region: "Japan", regionGroup: "APAC",
      strict: "mid", strictLabel: "115 cm Sum · 10 kg",
      dimsIn: null, dimsCm: [55, 40, 25], maxLinearCm: 115, primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg total combined (carry-on + personal)",
      note: "Must satisfy BOTH individual limits (55 × 40 × 25 cm) AND linear total ≤ 115 cm (aircraft ≥100 seats).",
      src: "https://www.ana.co.jp/en/us/travel-information/baggage-information/carry-on/"
    },
    {
      id: "korean-carry", mode: "carryon", name: "Korean Air", region: "Asia", regionGroup: "APAC",
      strict: "high", strictLabel: "20 cm / 115 cm · 10 kg",
      dimsIn: null, dimsCm: [55, 40, 20], maxLinearCm: 115, primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg combined Economy",
      note: "55 × 40 × 20 cm (or 115 cm / 45 in total) and 10 kg combined weight cap.",
      src: "https://www.koreanair.com/contents/plan-your-travel/baggage/carry-on-baggage?hl=en"
    },
    {
      id: "qantas-carry", mode: "carryon", name: "Qantas", region: "Oceania", regionGroup: "APAC",
      strict: "high", strictLabel: "Strict 7 kg",
      dimsIn: null, dimsCm: [56, 36, 23], primaryUnit: "cm",
      weightKg: 7, weightLb: null, weightNote: "7 kg Economy across 2 items",
      note: "Standard 56 × 36 × 23 cm cabin frame with strict 7 kg international Economy limit.",
      src: "https://www.qantas.com/au/en/travel-info/baggage/carry-on-baggage.html"
    },
    {
      id: "airnz-carry", mode: "carryon", name: "Air New Zealand", region: "Oceania", regionGroup: "APAC",
      strict: "high", strictLabel: "Strict 7 kg · 118 cm",
      dimsIn: [21, 16, 9], dimsCm: [55, 40, 23], maxLinearCm: 118, primaryUnit: "cm",
      weightKg: 7, weightLb: 15, weightNote: "7 kg (15 lb) Economy",
      note: "Max 55 × 40 × 23 cm and 118 cm linear total (22 cm depth cap on smaller Q300 aircraft).",
      src: "https://www.airnewzealand.com/carry-on-baggage"
    },

    // ================= PERSONAL ITEM (27 Verified Rules) =================
    {
      id: "aa-pers", mode: "personal", name: "American Airlines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "Standard",
      dimsIn: [18, 14, 8], dimsCm: [45, 35, 20], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Fits under seat ahead",
      note: "Standard US under-seat backpack or laptop tote allowance.",
      src: "https://www.aa.com/web/i18n/travel-info/baggage/carry-on-baggage.html"
    },
    {
      id: "frontier-pers", mode: "personal", name: "Frontier Airlines", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "Very Strict",
      dimsIn: [18, 14, 8], dimsCm: null, primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Must slide freely into metal box",
      note: "Notoriously strict gate check. Soft backpacks must not bulge past 8 inches.",
      src: "https://faq.flyfrontier.com/help/bags-seats-general-info-what-are-the-sizes-and-weight-limits-for-bags"
    },
    {
      id: "united-pers", mode: "personal", name: "United Airlines", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "Compact Limit",
      dimsIn: [17, 10, 9], dimsCm: [43, 25, 22], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Only free bag on Basic Economy",
      note: "Narrow 10 in (25 cm) width cap — tightest published personal item box among major US carriers.",
      src: "https://www.united.com/en/us/fly/baggage.html"
    },
    {
      id: "jetblue-pers", mode: "personal", name: "JetBlue Airways", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "17 × 13 × 8 in",
      dimsIn: [17, 13, 8], dimsCm: [43.2, 33, 20.32], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Fits under seat ahead",
      note: "1 inch shorter than American/Frontier (17 in vs. 18 in).",
      src: "https://www.jetblue.com/at-the-airport/baggage-information"
    },
    {
      id: "allegiant-pers", mode: "personal", name: "Allegiant Air", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "Free Bag Only",
      dimsIn: [18, 14, 8], dimsCm: [45, 35, 20], primaryUnit: "in",
      weightKg: null, weightLb: null, weightNote: "Included free on all fares",
      note: "Must fit completely underneath the seat in front of you.",
      src: "https://www.allegiantair.com/baggage-1"
    },
    {
      id: "aircanada-pers", mode: "personal", name: "Air Canada", region: "Canada", regionGroup: "NA",
      strict: "high", strictLabel: "Slim 16 cm Depth",
      dimsIn: [17, 13, 6], dimsCm: [43, 33, 16], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "No published weight limit",
      note: "Slim 16 cm (6 in) depth target designed for briefcases and compact daypacks.",
      src: "https://www.aircanada.com/ca/en/aco/home/plan/baggage/carry-on.html"
    },
    {
      id: "westjet-pers", mode: "personal", name: "WestJet", region: "Canada", regionGroup: "NA",
      strict: "high", strictLabel: "Slim 15 cm Depth",
      dimsIn: [16, 13, 6], dimsCm: [41, 33, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Only free bag on UltraBasic",
      note: "41 × 33 × 15 cm under-seat allowance including wheels, handles, and pockets.",
      src: "https://www.westjet.com/en-ca/baggage/carry-on"
    },
    {
      id: "ryanair-pers", mode: "personal", name: "Ryanair (Free Small Bag)", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Very Strict",
      dimsIn: null, dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Included free on all fares",
      note: "Updated 40 × 30 × 20 cm under-seat allowance. Must fit completely under the seat ahead.",
      src: "https://help.ryanair.com/hc/en-gb/articles/12888036565521-Ryanair-s-Bag-Policy"
    },
    {
      id: "easyjet-pers", mode: "personal", name: "easyJet (Free Under-Seat)", region: "EU/UK", regionGroup: "EU",
      strict: "high", strictLabel: "Strict Sizer · 15 kg",
      dimsIn: null, dimsCm: [45, 36, 20], primaryUnit: "cm",
      weightKg: 15, weightLb: null, weightNote: "15 kg max · Free on all fares",
      note: "Generous compared with Ryanair; fits many 24–28L travel daypacks if not overstuffed.",
      src: "https://www.easyjet.com/en/help/baggage/cabin-bags"
    },
    {
      id: "wizz-pers", mode: "personal", name: "Wizz Air (Free Carry-On)", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Very Strict · 10 kg",
      dimsIn: null, dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg max · Free on all fares",
      note: "Matches Ryanair's 40 × 30 × 20 cm footprint with a 10 kg weight cap.",
      src: "https://www.wizzair.com/en-gb/help-centre/booking-information-and-services/baggage/baggage-allowance/cabin-baggage"
    },
    {
      id: "vueling-pers", mode: "personal", name: "Vueling (Free Underseat)", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Strict Sizer",
      dimsIn: null, dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Free on all fares",
      note: "40 × 30 × 20 cm underseat bag included on every ticket.",
      src: "https://www.vueling.com/en/prepare-your-trip/luggage/cabin-luggage/"
    },
    {
      id: "aerlingus-pers", mode: "personal", name: "Aer Lingus", region: "EU/IE", regionGroup: "EU",
      strict: "mid", strictLabel: "40 × 30 × 20 cm",
      dimsIn: [15.5, 11.5, 8], dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Included free on all fares",
      note: "Small handbag or laptop bag stowed beneath the seat ahead.",
      src: "https://www.aerlingus.com/prepare/bags/carry-on-baggage/"
    },
    {
      id: "norwegian-pers", mode: "personal", name: "Norwegian Air", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "10 kg Cap",
      dimsIn: null, dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg max (LowFare)",
      note: "Included free on all Norwegian tickets; 10 kg weight limit on LowFare.",
      src: "https://www.norwegian.com/en/travel-info/baggage/hand-baggage/"
    },
    {
      id: "ba-pers", mode: "personal", name: "British Airways", region: "UK", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: [16, 12, 6], dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: 23, weightLb: 51, weightNote: "Up to 23 kg · Guaranteed in cabin",
      note: "Slim 15 cm (6 in) depth target designed for laptop sleeves, purses, and briefcases.",
      src: "https://www.britishairways.com/content/en/us/information/baggage-essentials"
    },
    {
      id: "lh-pers", mode: "personal", name: "Lufthansa", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Published in cm only",
      note: "Matches the 40 × 30 × 15 cm compact European under-seat footprint.",
      src: "https://www.lufthansa.com/us/en/carry-on-baggage"
    },
    {
      id: "klm-pers", mode: "personal", name: "KLM Royal Dutch Airlines", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: 12, weightLb: 26.5, weightNote: "Counts toward 12 kg combined Economy cap",
      note: "Always included even on Basic tickets; must fit under the seat ahead.",
      src: "https://www.klm.com/information/baggage/hand-baggage-allowance"
    },
    {
      id: "af-pers", mode: "personal", name: "Air France", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: [16, 12, 6], dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: 12, weightLb: 26.4, weightNote: "Counts toward 12 kg combined Economy cap",
      note: "40 × 30 × 15 cm (16 × 12 × 6 in) small bag for travel essentials.",
      src: "https://wwws.airfrance.us/information/bagages/bagage-cabine-soute"
    },
    {
      id: "swiss-pers", mode: "personal", name: "SWISS", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Only free item on short-haul Economy Basic",
      note: "40 × 30 × 15 cm under-seat personal item limit.",
      src: "https://www.swiss.com/ch/en/prepare/baggage/hand-baggage"
    },
    {
      id: "sas-pers", mode: "personal", name: "SAS Scandinavian Airlines", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Max 18 L capacity guideline",
      note: "40 × 30 × 15 cm underseat bag stowed beneath the seat ahead.",
      src: "https://www.flysas.com/en/travel-info/baggage/carry-on"
    },
    {
      id: "finnair-pers", mode: "personal", name: "Finnair", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "8 kg Combined",
      dimsIn: [15.7, 11.8, 5.9], dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: 8, weightLb: 17.6, weightNote: "8 kg combined with carry-on (Economy)",
      note: "Only free cabin bag on Economy Superlight tickets.",
      src: "https://www.finnair.com/en/baggage-on-finnair-flights/carry-on-baggage"
    },
    {
      id: "tap-pers", mode: "personal", name: "TAP Air Portugal", region: "EU", regionGroup: "EU",
      strict: "high", strictLabel: "Strict 2 kg Cap",
      dimsIn: [16, 12, 5], dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: 2, weightLb: 4.4, weightNote: "2 kg (4.4 lb) max!",
      note: "Unusually strict 2 kg (4.4 lb) weight limit for personal items.",
      src: "https://www.flytap.com/en-gb/information/baggage/hand-baggage"
    },
    {
      id: "iberia-pers", mode: "personal", name: "Iberia", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Stowed under seat ahead",
      note: "40 × 30 × 15 cm personal item allowance.",
      src: "https://www.iberia.com/us/luggage/hand-luggage/"
    },
    {
      id: "eu-2026-pers", mode: "personal", name: "EU 2026/2202 Baseline", region: "EU Law", regionGroup: "EU",
      strict: "mid", strictLabel: "Applies Oct 2027",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Regulation (EU) 2026/2202",
      note: "EU statutory free under-seat personal item floor (applicable from Oct 23, 2027).",
      src: "https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:L_202602202"
    },
    {
      id: "ana-pers", mode: "personal", name: "ANA (All Nippon Airways)", region: "Japan", regionGroup: "APAC",
      strict: "mid", strictLabel: "40 × 30 × 20 cm",
      dimsIn: null, dimsCm: [40, 30, 20], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg combined with carry-on",
      note: "Personal item fits under the seat ahead (40 × 30 × 20 cm).",
      src: "https://www.ana.co.jp/en/us/travel-information/baggage-information/carry-on/"
    },
    {
      id: "korean-pers", mode: "personal", name: "Korean Air", region: "Asia", regionGroup: "APAC",
      strict: "mid", strictLabel: "Compact 15 cm",
      dimsIn: null, dimsCm: [40, 30, 15], primaryUnit: "cm",
      weightKg: 10, weightLb: null, weightNote: "10 kg combined with carry-on",
      note: "Handbag, briefcase, or laptop bag up to 40 × 30 × 15 cm.",
      src: "https://www.koreanair.com/contents/plan-your-travel/baggage/carry-on-baggage?hl=en"
    },
    {
      id: "sia-pers", mode: "personal", name: "Singapore Airlines", region: "Asia", regionGroup: "APAC",
      strict: "high", strictLabel: "Slim 10 cm Depth",
      dimsIn: null, dimsCm: [40, 30, 10], maxLinearCm: 80, primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Additional item max 80 cm linear",
      note: "Exceeding 40 × 30 × 10 cm (80 cm total) counts against your main 7 kg cabin bag.",
      src: "https://www.singaporeair.com/en_UK/sg/travel-info/baggage/cabin-baggage/"
    },
    {
      id: "airnz-pers", mode: "personal", name: "Air New Zealand", region: "Oceania", regionGroup: "APAC",
      strict: "high", strictLabel: "Compact 35 cm",
      dimsIn: null, dimsCm: [35, 30, 15], primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Small personal item under seat",
      note: "Compact 35 × 30 × 15 cm limit for handbags or thin laptops.",
      src: "https://www.airnewzealand.com/carry-on-baggage"
    },

    // ================= CHECKED BAG (15 Verified Rules) =================
    {
      id: "delta-check", mode: "checked", name: "Delta Air Lines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "62 in / 157 cm",
      linearIn: 62, linearCm: 157, primaryUnit: "in",
      weightKg: 23, weightLb: 50, weightNote: "50 lbs (23 kg) Economy standard",
      note: "Delta publishes 62 in / 157 cm (1 cm tighter than 158 cm) — flagged borderline between 157 and 157.5 cm.",
      src: "https://www.delta.com/us/en/baggage/overview"
    },
    {
      id: "aa-check", mode: "checked", name: "American Airlines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "62 in / 158 cm",
      linearIn: 62, linearCm: 158, primaryUnit: "in",
      weightKg: 23, weightLb: 50, weightNote: "50 lbs (23 kg) Economy standard",
      note: "Standard global 62 linear inches (158 cm) total across height + width + depth.",
      src: "https://www.aa.com/web/i18n/travel-info/baggage/checked-baggage-policy.html"
    },
    {
      id: "united-check", mode: "checked", name: "United Airlines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "62 in / 158 cm",
      linearIn: 62, linearCm: 158, primaryUnit: "in",
      weightKg: 23, weightLb: 50, weightNote: "50 lbs (23 kg) Economy standard",
      note: "Bags from 63 to 115 linear inches incur oversize baggage fees.",
      src: "https://www.united.com/en/us/fly/baggage.html"
    },
    {
      id: "sw-check", mode: "checked", name: "Southwest Airlines", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "62 linear in",
      linearIn: 62, linearCm: null, primaryUnit: "in",
      weightKg: null, weightLb: 50, weightNote: "50 lbs max standard",
      note: "Published at 62 linear inches total (H + W + D); verify fare tier baggage fees.",
      src: "https://support.southwest.com/helpcenter/article/carryon-baggage-policy"
    },
    {
      id: "frontier-check", mode: "checked", name: "Frontier Airlines", region: "US", regionGroup: "NA",
      strict: "high", strictLabel: "40 lb Weight Cap",
      linearIn: 62, linearCm: null, primaryUnit: "in",
      weightKg: 18.1, weightLb: 40, weightNote: "40 lbs (18.1 kg) max — stricter than 50 lbs!",
      note: "Same 62 linear inch size limit, but overweight fees start at 41 lbs instead of 51 lbs.",
      src: "https://faq.flyfrontier.com/help/bags-seats-general-info-what-are-the-sizes-and-weight-limits-for-bags"
    },
    {
      id: "jetblue-check", mode: "checked", name: "JetBlue Airways", region: "US", regionGroup: "NA",
      strict: "mid", strictLabel: "62 in · 50 lb",
      linearIn: 62, linearCm: 157.48, primaryUnit: "in",
      weightKg: 22.68, weightLb: 50, weightNote: "50 lbs (22.68 kg) Economy",
      note: "Bags exceeding 62 in (157.48 cm) or 50 lbs incur oversize/overweight fees.",
      src: "https://www.jetblue.com/at-the-airport/baggage-information"
    },
    {
      id: "allegiant-check", mode: "checked", name: "Allegiant Air", region: "US", regionGroup: "NA",
      strict: "low", strictLabel: "Generous 80 in",
      linearIn: 80, linearCm: 203, primaryUnit: "in",
      weightKg: 22, weightLb: 50, weightNote: "50 lbs (22 kg) max · Paid bag",
      note: "Generous 80 linear inch (203 cm) ceiling before oversize charges apply.",
      src: "https://www.allegiantair.com/baggage-1"
    },
    {
      id: "aircanada-check", mode: "checked", name: "Air Canada", region: "Canada", regionGroup: "NA",
      strict: "mid", strictLabel: "158 cm / 62 in",
      linearIn: 62, linearCm: 158, primaryUnit: "cm",
      weightKg: 23, weightLb: 50, weightNote: "23 kg (50 lb) Economy standard",
      note: "Includes wheels and handles; oversize fees apply from 158 to 292 cm.",
      src: "https://www.aircanada.com/ca/en/aco/home/plan/baggage/checked.html"
    },
    {
      id: "ba-check", mode: "checked", name: "British Airways", region: "UK", regionGroup: "EU",
      strict: "low", strictLabel: "Generous 208 cm",
      dimsIn: null, dimsCm: [90, 75, 43], linearCm: 208, linearIn: null, primaryUnit: "cm",
      weightKg: 23, weightLb: 51, weightNote: "23 kg (51 lb) Economy standard",
      note: "Up to 90 × 75 × 43 cm (35.5 × 29.5 × 16 in) per checked suitcase.",
      src: "https://www.britishairways.com/content/en/us/information/baggage-essentials"
    },
    {
      id: "lh-check", mode: "checked", name: "Lufthansa", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "158 cm Standard",
      linearIn: null, linearCm: 158, primaryUnit: "cm",
      weightKg: 23, weightLb: null, weightNote: "23 kg Economy · 32 kg Business",
      note: "Standard IATA 158 cm (approx. 62.2 in) linear sum across height + width + depth.",
      src: "https://www.lufthansa.com/us/en/carry-on-baggage"
    },
    {
      id: "klm-check", mode: "checked", name: "KLM Royal Dutch Airlines", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "158 cm · 23 kg",
      linearIn: null, linearCm: 158, primaryUnit: "cm",
      weightKg: 23, weightLb: null, weightNote: "23 kg Standard/Flex Economy",
      note: "158 cm total including handles and wheels; Basic/Light fares exclude checked bags.",
      src: "https://www.klm.com/information/baggage/checked-baggage-allowance"
    },
    {
      id: "af-check", mode: "checked", name: "Air France", region: "EU", regionGroup: "EU",
      strict: "mid", strictLabel: "158 cm / 62.2 in",
      linearIn: 62.2, linearCm: 158, primaryUnit: "cm",
      weightKg: null, weightLb: null, weightNote: "Verify weight by ticket class",
      note: "Standard checked bag ceiling is 158 cm (62.2 in) linear total.",
      src: "https://wwws.airfrance.us/information/bagages/bagage-cabine-soute"
    },
    {
      id: "emirates-check", mode: "checked", name: "Emirates (Piece Concept)", region: "Middle East", regionGroup: "APAC",
      strict: "high", strictLabel: "Tight 150 cm / 59 in",
      linearIn: 59, linearCm: 150, primaryUnit: "cm",
      weightKg: 23, weightLb: 50, weightNote: "23 kg (Americas/Africa Piece Concept)",
      note: "Piece Concept routes cap checked bags at 150 cm (59 in) — tighter than the 158 cm global norm!",
      src: "https://www.emirates.com/english/before-you-fly/baggage/checked-baggage/"
    },
    {
      id: "qatar-check", mode: "checked", name: "Qatar Airways (Americas/Africa)", region: "Middle East", regionGroup: "APAC",
      strict: "mid", strictLabel: "158 cm · 23 kg",
      linearIn: null, linearCm: 158, primaryUnit: "cm",
      weightKg: 23, weightLb: 50, weightNote: "23 kg (50 lb) Economy (Americas/Africa)",
      note: "158 cm linear cap on Americas/Africa routes; other weight-concept routes allow up to 300 cm.",
      src: "https://www.qatarairways.com/en/baggage/allowance.html"
    },
    {
      id: "airnz-check", mode: "checked", name: "Air New Zealand", region: "Oceania", regionGroup: "APAC",
      strict: "mid", strictLabel: "158 cm / 62 in",
      linearIn: 62, linearCm: 158, primaryUnit: "cm",
      weightKg: 23, weightLb: 50, weightNote: "23 kg (50 lb) Economy standard",
      note: "Standard 158 cm (62 in) linear total and 23 kg (50 lb) standard checked weight.",
      src: "https://www.airnewzealand.com/en-nz/travel-info/baggage"
    }
  ];

  // Quick size chips
  const PRESETS = {
    carryon: [
      { label: 'US Standard (22×14×9 in)', valsIn: [22, 14, 9] },
      { label: "EU Cabin (55×40×20 cm)", valsCm: [55, 40, 20] },
      { label: 'Wide Cabin (23×15×10 in)', valsIn: [23, 15, 10] }
    ],
    personal: [
      { label: "US Backpack (18×14×8 in)", valsIn: [18, 14, 8] },
      { label: "Ryanair Pack (40×30×20 cm)", valsCm: [40, 30, 20] },
      { label: "EU Slim Tote (40×30×15 cm)", valsCm: [40, 30, 15] }
    ],
    checked: [
      { label: '28" Checked (28×20×12 in)', valsIn: [28, 20, 12] },
      { label: '26" Medium (26×18×11 in)', valsIn: [26, 18, 11] },
      { label: 'Oversize 30" (30×21×13 in)', valsIn: [30, 21, 13] }
    ]
  };

  // Verified real-world luggage & backpack exterior dimensions (incl. wheels & handles)
  const POPULAR_MODELS = {
    carryon: [
      { label: "Away The Carry-On (22 × 14.4 × 9.1 in)", valsIn: [22, 14.4, 9.1], soft: false },
      { label: "Away The Bigger Carry-On (23 × 15.4 × 9.4 in · 7.9 lb)", valsIn: [23, 15.4, 9.4], wtLb: 7.9, soft: false },
      { label: "Rimowa Original Cabin (55 × 40 × 23 cm · 4.3 kg)", valsCm: [55, 40, 23], wtKg: 4.3, soft: false },
      { label: 'Samsonite Freeform 21" Overall (23 × 15 × 9.75 in · 6.5 lb)', valsIn: [23, 15, 9.75], wtLb: 6.5, soft: false },
      { label: 'Travelpro Maxlite 5 21" Overall (23 × 14.5 × 9 in · 5.4 lb)', valsIn: [23, 14.5, 9], wtLb: 5.4, soft: true },
      { label: "Osprey Farpoint 40 Pack (55 × 35 × 23 cm · 1.5 kg)", valsCm: [55, 35, 23], wtKg: 1.5, soft: true },
      { label: "Patagonia Black Hole Mini MLC 30L (20 × 12 × 7 in · 1.3 kg)", valsIn: [20, 12, 7], wtKg: 1.3, soft: true }
    ],
    personal: [
      { label: "Patagonia Black Hole Mini MLC 30L (20 × 12 × 7 in · 1.3 kg)", valsIn: [20, 12, 7], wtKg: 1.3, soft: true },
      { label: "United Strict Under-Seat Box (17 × 10 × 9 in)", valsIn: [17, 10, 9], soft: true },
      { label: "Ryanair Max Free Pack (40 × 30 × 20 cm)", valsCm: [40, 30, 20], soft: true }
    ],
    checked: [
      { label: "Away The Medium (26 × 18.5 × 10.8 in)", valsIn: [26, 18.5, 10.8], soft: false },
      { label: "Away The Large (29 × 20.5 × 12.5 in)", valsIn: [29, 20.5, 12.5], soft: false }
    ]
  };

  // Inject minimal scoped styles for new controls so styles.css doesn't need manual editing
  (function injectExtraStyles() {
    if (document.getElementById("lsc-extra-css")) return;
    const style = document.createElement("style");
    style.id = "lsc-extra-css";
    style.textContent = `
      html,body{max-width:100%;overflow-x:clip}
      .wrap,.workbench,.card,.controls-card,.studio-card,.editorial,.content-card,.table-wrap,.model-row,.extra-controls-row{min-width:0;max-width:100%;box-sizing:border-box}
      .table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
      .extra-controls-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0 6px;padding-top:10px;border-top:1px dashed #E2E8F0}
      .wt-field{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#334155;max-width:100%}
      .wt-input-wrap{display:inline-flex;align-items:center;border:1px solid #CBD5E1;border-radius:8px;background:#fff;padding:0 8px;min-height:44px}
      .wt-input-wrap input{width:76px;min-width:0;border:0;outline:0;font-size:16px;font-weight:600;color:#0F172A;background:transparent}
      .wt-unit-lbl{font-size:12px;color:#64748B;font-weight:700;flex-shrink:0}
      .flex-toggle{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#334155;cursor:pointer;user-select:none;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:6px 12px;min-height:44px;max-width:100%}
      .flex-toggle input{width:15px;height:15px;accent-color:#0284C7;margin:0;flex-shrink:0}
      .model-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0 4px;width:100%}
      .model-select{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;min-height:44px;border:1px solid #CBD5E1;border-radius:8px;padding:0 10px;font-size:16px;color:#0F172A;background:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .pin-btn{border:1px solid #E2E8F0;background:#F8FAFC;color:#64748B;border-radius:8px;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;line-height:1;padding:0;margin-right:8px;flex-shrink:0}
      .pin-btn.pinned{background:#FEF3C7;border-color:#F59E0B;color:#B45309}
      .ac-title-row{display:flex;align-items:center;min-width:0}
      .ac-name{min-width:0;overflow-wrap:break-word}
      .wt-pill{display:inline-block;margin-top:4px;font-size:12px;font-weight:600;padding:2px 7px;border-radius:999px;background:#F1F5F9;color:#475569;max-width:100%}
      .wt-pill.pass{background:#ECFDF5;color:#047857}
      .wt-pill.fail{background:#FEF2F2;color:#B91C1C}
      .wt-pill.warn{background:#FFFBEB;color:#B45309}
      @media (max-width:640px){
        .site-header{width:100%;max-width:100%}
        .header-inner{flex-wrap:wrap;gap:8px;padding:10px 14px}
        .verified-pill{display:none}
        .nav-links{width:100%;display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}
        .nav-links a{white-space:nowrap;flex:0 0 auto;padding:6px 10px;font-size:13px}
        .mode-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
        .mode-btn{padding:8px 4px;font-size:13px;white-space:nowrap;min-width:0}
        .dim-head{flex-wrap:wrap;gap:8px}
        .inputs-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
        .inputs-grid .field,.inputs-grid .input-wrap{min-width:0;max-width:100%}
        .inputs-grid input{min-width:0;width:100%;font-size:16px}
        .extra-controls-row{flex-direction:column;align-items:stretch;gap:8px}
        .wt-field{justify-content:space-between;width:100%}
        .flex-toggle{width:100%;justify-content:flex-start}
        .verdict-strip{flex-direction:column;align-items:stretch;gap:10px}
        .verdict-right{width:100%;justify-content:space-between}
        .filter-bar{width:100%;flex-wrap:wrap;gap:6px}
        .search-input{width:100%;min-width:0;flex:1 1 100%;font-size:16px}
        .studio-svg-wrap svg{width:100%;height:auto;max-width:100%}
      }
    `;
    document.head.appendChild(style);
  })();

  const rootEl = document.getElementById("lsc-app");
  if (!rootEl) return;

  function loadPinned() {
    try {
      const raw = localStorage.getItem(PIN_STORAGE_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_) { return new Set(); }
  }
  function savePinned(set) {
    try { localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify([...set])); } catch (_) {}
  }

  const state = {
    mode: rootEl.dataset.defaultMode || "carryon",
    unit: "in",
    raw: ["22", "14", "9"],
    exactCm: [22 * IN_TO_CM, 14 * IN_TO_CM, 9 * IN_TO_CM],
    wtRaw: "",
    exactKg: NaN,
    softFlex: false,
    region: "ALL",
    search: "",
    onlyFit: false,
    selectedId: null,
    pinned: loadPinned(),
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
  function wtUnit() { return state.unit === "in" ? "lb" : "kg"; }
  function toKg(val, unit) { return unit === "in" ? val / KG_TO_LB : val; }
  function fromKg(kg, unit) { return unit === "in" ? kg * KG_TO_LB : kg; }

  function restoreHash() {
    const h = window.location.hash || "";
    if (!h.startsWith("#c=")) return;
    try {
      const parts = h.slice(3).split(",");
      if (parts.length >= 5) {
        const [m, u, a, b, c, wt, flex] = parts;
        if (["carryon", "personal", "checked"].includes(m)) state.mode = m;
        if (["in", "cm"].includes(u)) state.unit = u;
        const nums = [a, b, c].map(parseNum);
        if (nums.every(Number.isFinite)) {
          state.raw = [a, b, c];
          state.exactCm = nums.map(v => toCm(v, state.unit));
        }
        if (wt) {
          const wn = parseNum(wt);
          if (Number.isFinite(wn)) { state.wtRaw = wt; state.exactKg = toKg(wn, state.unit); }
        }
        if (flex === "1") state.softFlex = true;
      }
    } catch (_) {}
  }

  let hashTimer = null;
  function scheduleHashSave() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const cur = window.location.hash || "";
      if (cur && !cur.startsWith("#c=")) return;
      try {
        if (state.exactCm.every(Number.isFinite)) {
          const vals = state.raw.map(s => s.trim().replace(",", "."));
          const extra = (state.wtRaw.trim() || state.softFlex)
            ? `,${state.wtRaw.trim().replace(",", ".")},${state.softFlex ? "1" : "0"}`
            : "";
          history.replaceState(null, "", `#c=${state.mode},${state.unit},${vals.join(",")}${extra}`);
        }
      } catch (_) {}
    }, 400);
  }

  const inH = document.getElementById("inp-h");
  const inW = document.getElementById("inp-w");
  const inD = document.getElementById("inp-d");
  const inWt = document.getElementById("inp-wt");
  const softFlexBox = document.getElementById("soft-flex-box");
  const modelSelect = document.getElementById("model-select");
  const unitBadges = document.querySelectorAll(".js-unit-label");
  const wtBadges = document.querySelectorAll(".js-wt-unit");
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

  function evalWeight(airline, userKg) {
    if (!Number.isFinite(userKg)) return { checked: false, status: "none", note: airline.weightNote };
    if (airline.weightKg == null && airline.weightLb == null) {
      return { checked: false, status: "none", note: airline.weightNote };
    }
    const limStrictKg = Math.min(
      airline.weightKg != null ? airline.weightKg : Infinity,
      airline.weightLb != null ? airline.weightLb / KG_TO_LB : Infinity
    );
    const limLenientKg = Math.max(
      airline.weightKg != null ? airline.weightKg : 0,
      airline.weightLb != null ? airline.weightLb / KG_TO_LB : 0
    );
    const eps = 0.05;
    let status = "pass";
    if (userKg > limLenientKg + eps) status = "fail";
    else if (userKg > limStrictKg + eps) status = "warn";
    const deltaKg = status === "fail" ? (userKg - limLenientKg) : (userKg - limStrictKg);
    return { checked: true, status, deltaKg, limStrictKg, note: airline.weightNote };
  }

  function evalAirline(airline, sortedUserCm, userKg) {
    const [uH, uW, uD] = sortedUserCm;
    const userLinearCm = uH + uW + uD;
    const wt = evalWeight(airline, userKg);
    const isLinearOnly = (airline.mode === "checked") || (!airline.dimsCm && !airline.dimsIn && (airline.linearCm || airline.linearIn));

    if (isLinearOnly) {
      const limStrict = Math.min(
        airline.linearCm != null ? airline.linearCm : Infinity,
        airline.linearIn != null ? airline.linearIn * IN_TO_CM : Infinity
      );
      const limLenient = Math.max(
        airline.linearCm != null ? airline.linearCm : 0,
        airline.linearIn != null ? airline.linearIn * IN_TO_CM : 0
      );
      const eps = 0.05;
      let dimStatus = "pass";
      if (userLinearCm > limLenient + eps) dimStatus = "fail";
      else if (userLinearCm > limStrict + eps) dimStatus = "warn";
      const deltaCm = dimStatus === "fail" ? (userLinearCm - limLenient) : (userLinearCm - limStrict);

      let status = dimStatus;
      if (wt.status === "fail") status = "fail";
      else if (wt.status === "warn" && status === "pass") status = "warn";

      return { status, dimStatus, wt, isLinear: true, userLinearCm, limStrict, limLenient, deltaCm, ratio: userLinearCm / limStrict, flexed: false };
    }

    const limInCm = airline.dimsIn ? [...airline.dimsIn].sort((a, b) => b - a).map(x => x * IN_TO_CM) : null;
    const limCm = airline.dimsCm ? [...airline.dimsCm].sort((a, b) => b - a) : null;
    const strictCm = [0, 1, 2].map(i => (limInCm && limCm) ? Math.min(limInCm[i], limCm[i]) : (limCm ? limCm[i] : limInCm[i]));
    const lenientCm = [0, 1, 2].map(i => (limInCm && limCm) ? Math.max(limInCm[i], limCm[i]) : (limCm ? limCm[i] : limInCm[i]));

    const eps = 0.05;
    let dimStatus = "pass";
    let flexed = false;

    const sides = [0, 1, 2].map(i => {
      const diffStrict = sortedUserCm[i] - strictCm[i];
      const diffLenient = sortedUserCm[i] - lenientCm[i];
      let s = "pass";
      let sideFlexed = false;
      if (diffLenient > eps) {
        if (state.softFlex && diffLenient <= FLEX_CM + eps) {
          s = "warn";
          sideFlexed = true;
          flexed = true;
          if (dimStatus !== "fail") dimStatus = "warn";
        } else {
          s = "fail";
          dimStatus = "fail";
        }
      } else if (diffStrict > eps) {
        s = "warn";
        if (dimStatus !== "fail") dimStatus = "warn";
      }
      return {
        userCm: sortedUserCm[i],
        strictCm: strictCm[i],
        lenientCm: lenientCm[i],
        diffCm: s === "fail" || sideFlexed ? diffLenient : diffStrict,
        status: s,
        sideFlexed,
        pct: Math.min(100, (sortedUserCm[i] / strictCm[i]) * 100)
      };
    });

    let linearOverCm = 0;
    const capLinCm = airline.maxLinearCm || (airline.maxLinearIn ? airline.maxLinearIn * IN_TO_CM : null);
    if (capLinCm && userLinearCm > capLinCm + eps) {
      linearOverCm = userLinearCm - capLinCm;
      if (state.softFlex && linearOverCm <= FLEX_CM + eps) {
        flexed = true;
        if (dimStatus === "pass") dimStatus = "warn";
      } else {
        dimStatus = "fail";
      }
    }

    let status = dimStatus;
    if (wt.status === "fail") status = "fail";
    else if (wt.status === "warn" && status === "pass") status = "warn";

    const maxOverCm = Math.max(linearOverCm, ...sides.map(s => s.status === "fail" ? s.diffCm : 0));
    return { status, dimStatus, wt, isLinear: false, sides, strictCm, maxOverCm, linearOverCm, capLinCm, flexed };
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
        b0: iso(-hw, -hd, 0, scale, cx, cy), b1: iso( hw, -hd, 0, scale, cx, cy),
        b2: iso( hw,  hd, 0, scale, cx, cy), b3: iso(-hw,  hd, 0, scale, cx, cy),
        t0: iso(-hw, -hd, h, scale, cx, cy), t1: iso( hw, -hd, h, scale, cx, cy),
        t2: iso( hw,  hd, h, scale, cx, cy), t3: iso(-hw,  hd, h, scale, cx, cy)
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
    if (a.mode === "checked" || (!a.dimsCm && !a.dimsIn)) {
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

  function renderModelSelect() {
    if (!modelSelect) return;
    const models = POPULAR_MODELS[state.mode] || [];
    modelSelect.innerHTML = `<option value="">Pick a popular suitcase or backpack preset…</option>` +
      models.map((m, i) => `<option value="${i}">${m.label}</option>`).join("");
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
        if (modelSelect) modelSelect.value = "";
        syncInputs();
        updateAll();
      });
    });

    const clearBtn = document.getElementById("clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.raw = ["", "", ""];
        state.exactCm = [NaN, NaN, NaN];
        state.wtRaw = "";
        state.exactKg = NaN;
        if (modelSelect) modelSelect.value = "";
        syncInputs();
        updateAll();
        inH.focus();
      });
    }
    renderModelSelect();
  }

  function syncInputs() {
    inH.value = state.raw[0];
    inW.value = state.raw[1];
    inD.value = state.raw[2];
    if (inWt) inWt.value = state.wtRaw;
    if (softFlexBox) softFlexBox.checked = state.softFlex;
    unitBadges.forEach(el => { el.textContent = state.unit; });
    wtBadges.forEach(el => { el.textContent = wtUnit(); });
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
        id: "custom-limit", mode: state.mode, name: "Your Custom Limit", region: "CUSTOM", regionGroup: "CUSTOM",
        strict: "mid", strictLabel: "Custom Rule",
        dimsIn: state.unit === "in" ? cVals : null,
        dimsCm: state.unit === "cm" ? cVals : null,
        linearIn: state.unit === "in" ? (cVals[0] + cVals[1] + cVals[2]) : null,
        linearCm: state.unit === "cm" ? (cVals[0] + cVals[1] + cVals[2]) : null,
        primaryUnit: state.unit,
        weightKg: null, weightLb: null, weightNote: "Custom airline rule entered above",
        note: "Comparing your bag against the custom dimensions you typed.",
        src: null
      }, ...list];
    }

    const sortedCm = valid ? [...state.exactCm].sort((a, b) => b - a) : (
      state.mode === "personal" ? [45.7, 35.6, 20.3] : (state.mode === "checked" ? [71.1, 50.8, 30.5] : [55.9, 35.6, 22.9])
    );

    const linCm = sortedCm[0] + sortedCm[1] + sortedCm[2];
    const linIn = linCm / IN_TO_CM;
    linearVal.innerHTML = valid
      ? `<strong class="num">${fmt(linIn)} in · ${fmt(linCm)} cm</strong><span>Linear Total (H+W+D)</span>`
      : `<strong class="num">—</strong><span>Enter 3 dimensions</span>`;

    const evaluated = list.map(a => ({ airline: a, result: valid ? evalAirline(a, sortedCm, state.exactKg) : null }));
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
      const pctPass = totalCnt ? Math.round((passNames.length / totalCnt) * 100) : 0;
      const dimSummary = sortedCm.map(v => fmt(fromCm(v, state.unit))).join(" × ") + " " + state.unit;
      const wtSummary = Number.isFinite(state.exactKg) ? ` · ${fmt(fromKg(state.exactKg, state.unit))} ${wtUnit()}` : "";
      state.lastSummaryText = `Bag (${dimSummary}${wtSummary} · ${state.mode}): Fits ${passNames.length}/${totalCnt} verified airlines (${pctPass}%) on luggagesizecheck.com`;

      if (passNames.length === totalCnt) {
        verdictStrip.className = "verdict-strip";
        verdictMain.textContent = `Fits all ${totalCnt} verified airlines (100%)`;
        verdictSub.textContent = "Double-check fare tier eligibility before departure.";
      } else if (passNames.length + warnCnt > 0) {
        verdictStrip.className = pctPass >= 50 ? "verdict-strip" : "verdict-strip warn";
        verdictMain.textContent = `Fits ${passNames.length} of ${totalCnt} airlines (${pctPass}%)` + (warnCnt ? ` · +${warnCnt} borderline/flex` : "");
        verdictSub.textContent = "Tap any airline card to preview its exact 3D cage, or ★ pin airlines for your trip.";
      } else {
        verdictStrip.className = "verdict-strip fail";
        verdictMain.textContent = `Oversized or overweight for all ${totalCnt} listed airlines (0%)`;
        verdictSub.textContent = "Try enabling Soft bag flex, reducing weight, or switching to Checked Bag mode.";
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
        studioBadge.textContent = activePair.result.flexed ? "≈ Fits w/ Squeeze" : "≈ Borderline";
      } else if (activePair.result.dimStatus !== "fail" && activePair.result.wt.status === "fail") {
        const wtOver = fmt(fromKg(activePair.result.wt.deltaKg, state.unit));
        studioBadge.className = "status-badge fail";
        studioBadge.textContent = `✕ Overweight +${wtOver} ${wtUnit()}`;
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
      if (state.region !== "ALL" && airline.regionGroup !== "CUSTOM") {
        const matchRegion = state.region === "US" ? airline.regionGroup === "NA" : airline.regionGroup === state.region;
        if (!matchRegion) return false;
      }
      if (q && !airline.name.toLowerCase().includes(q) && !airline.region.toLowerCase().includes(q)) return false;
      if (state.onlyFit && result && result.status === "fail") return false;
      return true;
    });

    visible.sort((a, b) => {
      const pa = state.pinned.has(a.airline.id) ? 1 : 0;
      const pb = state.pinned.has(b.airline.id) ? 1 : 0;
      return pb - pa;
    });

    if (visible.length === 0) {
      airlinesGrid.innerHTML = `<div class="content-card" style="grid-column:1/-1;text-align:center;padding:24px;"><p style="margin:0;">No airlines match your current filter. Try clearing the search or turning off "Fits only".</p></div>`;
      return;
    }

    const sideNames = ["Side 1", "Side 2", "Side 3"];
    airlinesGrid.innerHTML = visible.map(({ airline, result }) => {
      const isSel = airline.id === state.selectedId;
      const isPinned = state.pinned.has(airline.id);
      const lim = formatAirlineLimit(airline);
      let badgeHtml = `<span class="status-badge info">Ready</span>`;
      let barsHtml = "";
      let wtPillHtml = "";

      if (result) {
        if (result.status === "pass") badgeHtml = `<span class="status-badge pass">✓ Fits</span>`;
        else if (result.status === "warn") badgeHtml = `<span class="status-badge warn">${result.flexed ? "≈ Flex Fit" : "≈ Borderline"}</span>`;
        else if (result.dimStatus !== "fail" && result.wt.status === "fail") {
          const wtOver = fmt(fromKg(result.wt.deltaKg, state.unit));
          badgeHtml = `<span class="status-badge fail">✕ +${wtOver} ${wtUnit()}</span>`;
        } else {
          const over = result.isLinear ? fmt(fromCm(result.deltaCm, state.unit)) : fmt(fromCm(result.maxOverCm, state.unit));
          badgeHtml = `<span class="status-badge fail">✕ +${over} ${state.unit}</span>`;
        }

        if (result.wt.checked) {
          const wtDiff = fmt(Math.abs(fromKg(result.wt.deltaKg, state.unit)));
          const wtLimDisp = fmt(fromKg(result.wt.limStrictKg, state.unit));
          if (result.wt.status === "pass") wtPillHtml = `<div class="wt-pill pass">✓ Weight OK (−${wtDiff} ${wtUnit()} under ${wtLimDisp} ${wtUnit()})</div>`;
          else if (result.wt.status === "warn") wtPillHtml = `<div class="wt-pill warn">≈ Weight borderline (${wtLimDisp} ${wtUnit()} cap)</div>`;
          else wtPillHtml = `<div class="wt-pill fail">✕ Overweight by +${wtDiff} ${wtUnit()} (max ${wtLimDisp} ${wtUnit()})</div>`;
        } else {
          wtPillHtml = `<div class="wt-pill">${airline.weightNote}</div>`;
        }

        if (result.isLinear) {
          const pct = Math.min(100, result.ratio * 100);
          const diffDisp = fmt(Math.abs(fromCm(result.deltaCm, state.unit)));
          const sign = result.deltaCm > 0.05 ? "+" : "−";
          barsHtml = `<div class="bars"><div class="bar-row"><span>Total</span><div class="bar-track"><div class="bar-fill ${result.dimStatus}" style="width:${pct.toFixed(1)}%"></div></div><span class="bar-delta ${result.dimStatus}">${sign}${diffDisp} ${state.unit}</span></div></div>`;
        } else {
          barsHtml = `<div class="bars">` + result.sides.map((s, idx) => {
            const diffDisp = fmt(Math.abs(fromCm(s.diffCm, state.unit)));
            const sign = s.diffCm > 0.05 ? "+" : "−";
            return `<div class="bar-row"><span>${sideNames[idx]}</span><div class="bar-track"><div class="bar-fill ${s.status}" style="width:${s.pct.toFixed(1)}%"></div></div><span class="bar-delta ${s.status}">${sign}${diffDisp} ${state.unit}</span></div>`;
          }).join("");
          if (result.linearOverCm > 0.05) {
            const linOverDisp = fmt(fromCm(result.linearOverCm, state.unit));
            barsHtml += `<div class="bar-row"><span>Sum</span><div class="bar-track"><div class="bar-fill fail" style="width:100%"></div></div><span class="bar-delta fail">+${linOverDisp} ${state.unit}</span></div>`;
          }
          barsHtml += `</div>`;
        }
      }

      const srcLink = airline.src
        ? `<a class="ac-src" href="${airline.src}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Official Policy ↗</a>`
        : `<span class="ac-src">Custom Entry</span>`;

      return `
        <article class="airline-card ${isSel ? "selected" : ""}" data-id="${airline.id}" tabindex="0" role="button" aria-pressed="${isSel}">
          <div class="ac-head">
            <div>
              <div class="ac-title-row">
                <button type="button" class="pin-btn ${isPinned ? "pinned" : ""}" data-pin="${airline.id}" title="${isPinned ? "Unpin airline" : "Pin airline to top"}" aria-label="${isPinned ? "Unpin" : "Pin"} ${airline.name}">${isPinned ? "★" : "☆"}</button>
                <div class="ac-name">${airline.name}</div>
              </div>
              <div class="ac-meta"><span>${airline.region}</span><span class="strict-tag ${airline.strict}">${airline.strictLabel}</span></div>
            </div>
            ${badgeHtml}
          </div>
          <div class="ac-limit num">${lim.main}<span>${lim.sub}</span></div>
          ${wtPillHtml}
          ${barsHtml}
          <div class="ac-note">${airline.note}</div>
          <div class="ac-foot"><span class="ac-3d-hint">${isSel ? "● Shown in 3D Cage" : "View in 3D Cage"}</span>${srcLink}</div>
        </article>`;
    }).join("");

    airlinesGrid.querySelectorAll(".pin-btn").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.dataset.pin;
        if (state.pinned.has(id)) state.pinned.delete(id);
        else state.pinned.add(id);
        savePinned(state.pinned);
        updateAll();
      });
    });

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
      if (modelSelect) modelSelect.value = "";
      updateAll();
    });
  });

  if (inWt) {
    inWt.addEventListener("input", () => {
      state.wtRaw = inWt.value;
      const n = parseNum(inWt.value);
      state.exactKg = Number.isFinite(n) ? toKg(n, state.unit) : NaN;
      updateAll();
    });
  }

  if (softFlexBox) {
    softFlexBox.addEventListener("change", () => {
      state.softFlex = softFlexBox.checked;
      updateAll();
    });
  }

  if (modelSelect) {
    modelSelect.addEventListener("change", () => {
      const idx = modelSelect.value;
      if (idx === "") return;
      const m = (POPULAR_MODELS[state.mode] || [])[Number(idx)];
      if (!m) return;
      if (m.valsIn) {
        state.unit = "in";
        state.raw = m.valsIn.map(String);
        state.exactCm = m.valsIn.map(v => v * IN_TO_CM);
      } else {
        state.unit = "cm";
        state.raw = m.valsCm.map(String);
        state.exactCm = [...m.valsCm];
      }
      if (m.wtLb != null) {
        state.exactKg = m.wtLb / KG_TO_LB;
        state.wtRaw = fmt(fromKg(state.exactKg, state.unit));
      } else if (m.wtKg != null) {
        state.exactKg = m.wtKg;
        state.wtRaw = fmt(fromKg(state.exactKg, state.unit));
      } else {
        state.exactKg = NaN;
        state.wtRaw = "";
      }
      if (typeof m.soft === "boolean") state.softFlex = m.soft;
      syncInputs();
      updateAll();
    });
  }

  if (cInH && cInW && cInD) {
    [cInH, cInW, cInD].forEach((el, idx) => {
      el.addEventListener("input", () => { state.customRaw[idx] = el.value; updateAll(); });
    });
  }

  unitBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const nextUnit = btn.dataset.unit;
      if (nextUnit === state.unit) return;
      state.unit = nextUnit;
      state.raw = state.exactCm.map((cm, idx) => Number.isFinite(cm) ? fmt(fromCm(cm, nextUnit)) : state.raw[idx]);
      if (Number.isFinite(state.exactKg)) {
        state.wtRaw = fmt(fromKg(state.exactKg, nextUnit));
      }
      syncInputs();
      updateAll();
    });
  });

  if (typoSwitchBtn) {
    typoSwitchBtn.addEventListener("click", () => {
      state.unit = "cm";
      state.exactCm = state.raw.map(s => { const n = parseNum(s); return Number.isFinite(n) ? n : NaN; });
      if (Number.isFinite(state.exactKg)) state.wtRaw = fmt(state.exactKg);
      syncInputs();
      updateAll();
    });
  }

  modeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.mode;
      if (nextMode === state.mode) return;
      state.mode = nextMode;
      const defaultsIn = { carryon: [22, 14, 9], personal: [18, 14, 8], checked: [28, 20, 12] };
      const defaultsCm = { carryon: [55, 40, 20], personal: [40, 30, 20], checked: [71, 51, 30] };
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

  // ================= GA4 Funnel & Friction Telemetry (Buwan Method) =================
  (function initTelemetry() {
    function sendEvent(name, params) {
      if (typeof window.gtag !== "function") return;
      window.gtag("event", name, Object.assign({
        page_mode: state.mode,
        unit: state.unit
      }, params || {}));
    }

    let firstInputTracked = false;
    let lastCalcSig = "";
    let calcTimer = null;
    let invalidTimer = null;
    let lastTypoShown = false;

    function checkFrictionAndCalc(triggerSource) {
      clearTimeout(calcTimer);
      clearTimeout(invalidTimer);

      const valid = state.exactCm.every(Number.isFinite);
      const displayNums = state.raw.map(parseNum);
      const isTypo = displayNums.every(Number.isFinite) && state.unit === "in" && state.mode !== "checked" && Math.max(...displayNums) >= 32;

      if (isTypo && !lastTypoShown) {
        sendEvent("friction_unit_typo_shown", { raw_dims: state.raw.join("x") });
      }
      lastTypoShown = isTypo;

      if (!valid) {
        invalidTimer = setTimeout(() => {
          sendEvent("friction_incomplete_dims", {
            filled_count: state.exactCm.filter(Number.isFinite).length
          });
        }, 3000);
        return;
      }

      calcTimer = setTimeout(() => {
        const sorted = [...state.exactCm].sort((a, b) => b - a).map(v => Math.round(v));
        const sig = `${state.mode}|${sorted.join("x")}|${Number.isFinite(state.exactKg) ? Math.round(state.exactKg * 10) : "nowt"}|${state.softFlex ? 1 : 0}`;
        if (sig === lastCalcSig) return;
        lastCalcSig = sig;
        sendEvent("tool_calculation_completed", {
          trigger: triggerSource,
          has_weight: Number.isFinite(state.exactKg) ? 1 : 0,
          soft_flex: state.softFlex ? 1 : 0
        });
      }, 1200);
    }

    [inH, inW, inD].forEach((el, idx) => {
      el.addEventListener("input", () => {
        if (!firstInputTracked) {
          firstInputTracked = true;
          sendEvent("tool_first_input", { field_index: idx + 1 });
        }
        checkFrictionAndCalc("manual_input");
      });
    });

    if (inWt) {
      let wtTimer = null;
      inWt.addEventListener("input", () => {
        clearTimeout(wtTimer);
        wtTimer = setTimeout(() => {
          if (Number.isFinite(state.exactKg)) {
            sendEvent("feature_weight_checked", { weight_kg: Math.round(state.exactKg * 10) / 10 });
            checkFrictionAndCalc("weight_input");
          }
        }, 1200);
      });
    }

    if (softFlexBox) {
      softFlexBox.addEventListener("change", () => {
        sendEvent("feature_soft_flex_toggled", { enabled: softFlexBox.checked ? 1 : 0 });
        checkFrictionAndCalc("soft_flex");
      });
    }

    if (modelSelect) {
      modelSelect.addEventListener("change", () => {
        if (!modelSelect.value) return;
        const optText = modelSelect.options[modelSelect.selectedIndex]?.text || "";
        sendEvent("feature_model_preset_used", { model_label: optText.slice(0, 60) });
        checkFrictionAndCalc("model_preset");
      });
    }

    presetsWrap.addEventListener("click", e => {
      const presetBtn = e.target.closest("[data-preset]");
      if (presetBtn) {
        sendEvent("feature_quick_chip_used", { chip_label: presetBtn.textContent.trim() });
        checkFrictionAndCalc("quick_chip");
      } else if (e.target.closest("#clear-btn")) {
        sendEvent("friction_clear_clicked");
      }
    });

    if (typoSwitchBtn) {
      typoSwitchBtn.addEventListener("click", () => {
        sendEvent("friction_unit_typo_fixed");
        checkFrictionAndCalc("typo_fixed");
      });
    }

    modeBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        sendEvent("nav_mode_switched", { target_mode: btn.dataset.mode });
      });
    });
    unitBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        sendEvent("nav_unit_switched", { target_unit: btn.dataset.unit });
      });
    });

    if (cInH && cInW && cInD) {
      let custTracked = false;
      [cInH, cInW, cInD].forEach(el => {
        el.addEventListener("input", () => {
          if (!custTracked && state.customRaw.map(parseNum).every(Number.isFinite)) {
            custTracked = true;
            sendEvent("feature_custom_limit_used");
          }
        });
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (state.lastSummaryText) {
          sendEvent("tool_summary_copied");
        }
      });
    }

    airlinesGrid.addEventListener("click", e => {
      const policyLink = e.target.closest("a.ac-src");
      if (policyLink) {
        const card = policyLink.closest(".airline-card");
        sendEvent("outbound_official_policy_clicked", {
          airline_id: card ? card.dataset.id : "unknown"
        });
        return;
      }
      const pinBtn = e.target.closest(".pin-btn");
      if (pinBtn) {
        sendEvent("feature_airline_pinned", {
          airline_id: pinBtn.dataset.pin,
          pinned: state.pinned.has(pinBtn.dataset.pin) ? 1 : 0
        });
        return;
      }
      const card = e.target.closest(".airline-card");
      if (card) {
        sendEvent("feature_3d_airline_inspected", { airline_id: card.dataset.id });
      }
    });

    // Track static reference table outbound official policy links
    document.querySelectorAll('.table-wrap a[target="_blank"]').forEach(link => {
      link.addEventListener("click", () => {
        sendEvent("outbound_official_policy_clicked", {
          source: "static_table",
          airline_label: (link.textContent || "").trim().slice(0, 40)
        });
      });
    });

    // Capture unexpected frontend runtime errors
    let jsErrCount = 0;
    window.addEventListener("error", ev => {
      if (jsErrCount >= 5) return;
      jsErrCount++;
      sendEvent("frontend_js_error", {
        message: String(ev.message || "unknown_error").slice(0, 120)
      });
    });
    window.addEventListener("unhandledrejection", ev => {
      if (jsErrCount >= 5) return;
      jsErrCount++;
      sendEvent("frontend_js_error", {
        message: String(ev.reason || "unhandled_rejection").slice(0, 120)
      });
    });
  })();
})();
