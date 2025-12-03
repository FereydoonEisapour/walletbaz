const defaultConfig = {
    FIREBASE_API_KEY: "",
    FIREBASE_AUTH_DOMAIN: "",
    FIREBASE_PROJECT_ID: "",
    FIREBASE_STORAGE_BUCKET: "",
    FIREBASE_MESSAGING_SENDER_ID: "",
    FIREBASE_APP_ID: "",
    FIREBASE_MEASUREMENT_ID: "",
    TGJU_PROXY_URL: "",
    COINGECKO_PROXY_URL: ""
};
const ENV = window.env || defaultConfig;
const firebaseConfig = {
    apiKey: ENV.FIREBASE_API_KEY,
    authDomain: ENV.FIREBASE_AUTH_DOMAIN,
    projectId: ENV.FIREBASE_PROJECT_ID,
    storageBucket: ENV.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: ENV.FIREBASE_MESSAGING_SENDER_ID,
    appId: ENV.FIREBASE_APP_ID,
    measurementId: ENV.FIREBASE_MEASUREMENT_ID,
};
 const app = firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics();

const auth = firebase.auth();
const db = firebase.firestore();
const googleProvider = new firebase.auth.GoogleAuthProvider();
const ONBOARDING_TOUR_KEY = "goldCalcOnboardingTour";
const priceSource = new Map();
let lastTotalPortfolioPL = null;
const silverCard = document.getElementById("silver-card");
const coinCard = document.getElementById("coin-card");
let lastCurrentUsdtPortfolioPL = null;
let lastTotalUsdtPortfolioPL = null;
const totalProfitLossCard = document.getElementById("total-profit-loss-card");
const cryptoLivePriceValueSpan = document.getElementById(
    "crypto-live-price-value",
);
const mobileNav = document.getElementById("mobile-nav");
const currencyCard = document.getElementById("currency-card");
const mainPricesCard = document.getElementById("prices-card");
const goldFundsCard = document.getElementById("gold-funds-card");
const cryptoCard = document.getElementById("crypto-card");
const TGJU_PROXY_URL = ENV.TGJU_PROXY_URL;
const COINGECKO_PROXY_URL = ENV.COINGECKO_PROXY_URL;
const activeSockets = new Map();
let currentUser = null;
let portfolioListener = null;
const HISTORY_KEY_GUEST = "goldCalcPortfolio_GUEST";
const CACHED_PRICES_KEY = "goldCalcCachedPrices";
const CUSTOMIZABLE_PRICES_KEY = "goldCalcCustomPrices";
const MAX_HISTORY_ITEMS = 50;
const ITEMS_PER_PAGE = 10;
const MESGHAL_TO_GRAM = 4.608;
const REFRESH_INTERVAL = 5 * 60 * 1000;
const RETRY_INTERVAL = 30 * 1000;
const calculateCoinBtn = document.getElementById("calculate-coin-btn");
const clearCoinBtn = document.getElementById("clear-coin-btn");
const calculateSilverBtn = document.getElementById("calculate-silver-btn");
const clearSilverBtn = document.getElementById("clear-silver-btn");
let lastUpdateTime = null;
let priceUpdateInterval = null;
let countdownInterval = null;
let retryTimeout = null;
let retryCountdownInterval = null;
let lastCalculationResult = null;
let lastCurrentPortfolioPL = null;
let lastRealizedPlToman = null;
let lastTotalValueToman = null;
let lastInvestmentToman = null;
let lastRoiToman = null;
let lastUnrealizedPlUsdt = null;
let lastRealizedPlUsdt = null;
let lastTotalValueUsdt = null;
let lastInvestmentUsdt = null;
let lastRoiUsdt = null;
let sellModalCurrentItemId = null;
let activeItemsShown = 0;
let soldItemsShown = 0;
let isRefreshDisabled = false;
let newItemIdToHighlight = null;
let selectedCustomCoin = null;
let selectedCustomCurrency = null;
let selectedCustomGoldFund = null;
const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';
const BINANCE_API_BASE = 'https://api.binance.com/api/v3';
const searchCache = {};
const priceStreams = new Map();
let binanceSymbols = new Set();
const CURRENCY_INFO = {
    "دلار آمریکا": { slug: "price_dollar_rl", name: "دلار آمریکا", symbol: "USD", countryCode: "US", shortName: "دلار" },
    "یورو": { slug: "price_eur", name: "یورو", symbol: "EUR", countryCode: "EU", shortName: "یورو" },
    "پوند انگلیس": { slug: "price_gbp", name: "پوند انگلیس", symbol: "GBP", countryCode: "GB", shortName: "پوند" },
    "درهم امارات": { slug: "price_aed", name: "درهم امارات", symbol: "AED", countryCode: "AE", shortName: "درهم" },
    "لیر ترکیه": { slug: "price_try", name: "لیر ترکیه", symbol: "TRY", countryCode: "TR", shortName: "لیر" },
    "فرانک سوئیس": { slug: "price_chf", name: "فرانک سوئیس", symbol: "CHF", countryCode: "CH", shortName: "فرانک" },
    "یوان چین": { slug: "price_cny", name: "یوان چین", symbol: "CNY", countryCode: "CN", shortName: "یوان" },
    "ین ژاپن": { slug: "price_jpy", name: "ین ژاپن", symbol: "JPY", countryCode: "JP", shortName: "ین" },
    "وون کره جنوبی": { slug: "price_krw", name: "وون کره جنوبی", symbol: "KRW", countryCode: "KR", shortName: "وون" },
    "دلار کانادا": { slug: "price_cad", name: "دلار کانادا", symbol: "CAD", countryCode: "CA", shortName: "دلار" },
    "دلار استرالیا": { slug: "price_aud", name: "دلار استرالیا", symbol: "AUD", countryCode: "AU", shortName: "دلار" },
    "دلار نیوزیلند": { slug: "price_nzd", name: "دلار نیوزیلند", symbol: "NZD", countryCode: "NZ", shortName: "دلار" },
    "دلار سنگاپور": { slug: "price_sgd", name: "دلار سنگاپور", symbol: "SGD", countryCode: "SG", shortName: "دلار" },
    "روپیه هند": { slug: "price_inr", name: "روپیه هند", symbol: "INR", countryCode: "IN", shortName: "روپیه" },
    "روپیه پاکستان": { slug: "price_pkr", name: "روپیه پاکستان", symbol: "PKR", countryCode: "PK", shortName: "روپیه" },
    "دینار عراق": { slug: "price_iqd", name: "دینار عراق", symbol: "IQD", countryCode: "IQ", shortName: "دینار" },
    "لیر سوریه": { slug: "price_syp", name: "لیر سوریه", symbol: "SYP", countryCode: "SY", shortName: "لیر" },
    "افغانی": { slug: "price_afn", name: "افغانی", symbol: "AFN", countryCode: "AF", shortName: "افغانی" },
    "کرون دانمارک": { slug: "price_dkk", name: "کرون دانمارک", symbol: "DKK", countryCode: "DK", shortName: "کرون" },
    "کرون سوئد": { slug: "price_sek", name: "کرون سوئد", symbol: "SEK", countryCode: "SE", shortName: "کرون" },
    "کرون نروژ": { slug: "price_nok", name: "کرون نروژ", symbol: "NOK", countryCode: "NO", shortName: "کرون" },
    "ریال عربستان": { slug: "price_sar", name: "ریال عربستان", symbol: "SAR", countryCode: "SA", shortName: "ریال" },
    "ریال قطر": { slug: "price_qar", name: "ریال قطر", symbol: "QA", countryCode: "QA", shortName: "ریال" },
    "ریال عمان": { slug: "price_omr", name: "ریال عمان", symbol: "OMR", countryCode: "OM", shortName: "ریال" },
    "دینار کویت": { slug: "price_kwd", name: "دینار کویت", symbol: "KWD", countryCode: "KW", shortName: "دینار" },
    "دینار بحرین": { slug: "price_bhd", name: "دینار بحرین", symbol: "BHD", countryCode: "BH", shortName: "دینار" },
    "رینگیت مالزی": { slug: "price_myr", name: "رینگیت مالزی", symbol: "MYR", countryCode: "MY", shortName: "رینگیت" },
    "بات تایلند": { slug: "price_thb", name: "بات تایلند", symbol: "THB", countryCode: "TH", shortName: "بات" },
    "دلار هنگ کنگ": { slug: "price_hkd", name: "دلار هنگ کنگ", symbol: "HKD", countryCode: "HK", shortName: "دلار" },
    "روبل روسیه": { slug: "price_rub", name: "روبل روسیه", symbol: "RUB", countryCode: "RU", shortName: "روبل" },
    "منات آذربایجان": { slug: "price_azn", name: "منات آذربایجان", symbol: "AZN", countryCode: "AZ", shortName: "منات" },
    "درام ارمنستان": { slug: "price_amd", name: "درام ارمنستان", symbol: "AMD", countryCode: "AM", shortName: "درام" },
    "لاری گرجستان": { slug: "price_gel", name: "لاری گرجستان", symbol: "GEL", countryCode: "GE", shortName: "لاری" },
    "سوم قرقیزستان": { slug: "price_kgs", name: "سوم قرقیزستان", symbol: "KGS", countryCode: "KG", shortName: "سوم" },
    "سامانی تاجیکستان": { slug: "price_tjs", name: "سامانی تاجیکستان", symbol: "TJS", countryCode: "TJ", shortName: "سامانی" },
    "منات ترکمنستان": { slug: "price_tmt", name: "منات ترکمنستان", symbol: "TMT", countryCode: "TM", shortName: "منات" },
};
const COIN_INFO = {
    "سکه امامی": { slug: "sekee", name: "سکه امامی" },
    "سکه بهار آزادی": { slug: "sekeb", name: "سکه بهار آزادی" },
    "نیم سکه": { slug: "nim", name: "نیم سکه" },
    "ربع سکه": { slug: "rob", name: "ربع سکه" },
    "سکه گرمی": { slug: "gerami", name: "سکه گرمی" },
};
const SILVER_INFO = {
    "نقره": { slug: "silver_999", name: "نقره" }
};
const CRYPTO_INFO = {
    'تتر/USDT': {
        id: "tether",
        name: "Tether",
        symbol: "USDT",
        source: "wallex",
        image: "https://assets.coingecko.com/coins/images/325/thumb/Tether.png"
    },
    "Bitcoin": {
        id: "bitcoin",
        name: "Bitcoin",
        symbol: "BTC",
        source: "binance",
        image: "https://assets.coingecko.com/coins/images/1/thumb/bitcoin.png"
    },
    'Ethereum': {
        id: "ethereum",
        name: "Ethereum",
        symbol: "ETH",
        source: "binance",
        image: "https://assets.coingecko.com/coins/images/279/thumb/ethereum.png"
    },
};
const GOLD_FUNDS_INFO = {
    "صندوق طلای عیار": { slug: "ime_fund_ayar", name: "صندوق طلای عیار", shortName: "عیار" },
    "صندوق طلای کهربا": { slug: "ime_fund_kahroba", name: "صندوق طلای کهربا", shortName: "کهربا" },
    "صندوق طلای گوهر": { slug: "ime_fund_gohar", name: "صندوق طلای گوهر", shortName: "گوهر" },
    "صندوق طلای لوتوس": { slug: "ime_fund_lotus", name: "صندوق طلای لوتوس", shortName: "لوتوس" },
    "صندوق طلای زرفام": { slug: "ime_fund_zarfam", name: "صندوق طلای زرفام", shortName: "زرفام" },
    "صندوق طلای مثقال": { slug: "ime_fund_mesghal", name: "صندوق طلای مثقال", shortName: "مثقال" },
    "صندوق طلای آتش": { slug: "ime_fund_atash", name: "صندوق طلای آتش", shortName: "آتش" },
    "صندوق طلای آلتون": { slug: "ime_fund_alton", name: "صندوق طلای آلتون", shortName: "آلتون" },
    "صندوق طلای امرالد": { slug: "ime_fund_emerald", name: "صندوق طلای امرالد", shortName: "امرالد" },
    "صندوق طلای تابش": { slug: "ime_fund_tabesh", name: "صندوق طلای تابش", shortName: "تابش" },
    "صندوق طلای جواهر": { slug: "ime_fund_javaher", name: "صندوق طلای جواهر", shortName: "جواهر" },
    "صندوق طلای درخشان": { slug: "ime_fund_derakhshan", name: "صندوق طلای درخشان", shortName: "درخشان" },
    "صندوق طلای درنا": { slug: "ime_fund_dorna", name: "صندوق طلای درنا", shortName: "درنا" },
    "صندوق طلای رز ترنج": { slug: "ime_fund_rose", name: "صندوق طلای رز ترنج", shortName: "رز" },
    "صندوق طلای زر": { slug: "ime_fund_zar", name: "صندوق طلای زر", shortName: "زر" },
    "صندوق طلای زروان": { slug: "ime_fund_zarvan", name: "صندوق طلای زروان", shortName: "زروان" },
    "صندوق طلای زمرد": { slug: "ime_fund_zomorod", name: "صندوق طلای زمرد", shortName: "زمرد" },
    "صندوق طلای قیراط": { slug: "ime_fund_ghyrat", name: "صندوق طلای قیراط", shortName: "قیراط" },
    "صندوق طلای گلدیس": { slug: "ime_fund_goldis", name: "صندوق طلای گلدیس", shortName: "گلدیس" },
    "صندوق طلای گنج": { slug: "ime_fund_ganj", name: "صندوق طلای گنج", shortName: "گنج" },
    "صندوق طلای ناب": { slug: "ime_fund_naab", name: "صندوق طلای ناب", shortName: "ناب" },
    "صندوق طلای نفیس": { slug: "ime_fund_nafis", name: "صندوق طلای نفیس", shortName: "نفیس" }
};
const goldPrices = {
    "طلای 18 عیار": null,
    "طلای 24 عیار": null,
    "طلای دست دوم": null,
    "مثقال طلا": null,
};
Object.keys(CURRENCY_INFO).forEach((name) => (goldPrices[name] = null));
Object.keys(COIN_INFO).forEach((name) => (goldPrices[name] = null));
Object.keys(SILVER_INFO).forEach((name) => (goldPrices[name] = null));
Object.keys(CRYPTO_INFO).forEach((name) => (goldPrices[name] = null));
Object.keys(GOLD_FUNDS_INFO).forEach((name) => (goldPrices[name] = null));
let prevGoldPrices = { ...goldPrices };
const goldTypeVisuals = {
    "نو/زینتی": {
        label: "طلای نو",
        tagClass: "tag-new",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.94c1.5 0 2.75 1.06 4 0s2.5-1.06 4 0c1.5 0 2.75 1.06 4 0s2.5-1.06 4 0V4.06c-1.5 0-2.75-1.06-4 0s-2.5 1.06-4 0c-1.5 0-2.75-1.06-4 0s-2.5 1.06-4 0z"/><path d="M4 4.06V20.94"/><path d="M20 20.94V4.06"/></svg>`,
    },
    "دست دوم": {
        label: "دست دوم",
        tagClass: "tag-used",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16h2a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2m-4 0H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2m0 0L8 8m4 8 2-8"/></svg>`,
    },
    "آب‌شده": {
        label: "آب‌شده",
        tagClass: "tag-melted",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9z"/><path d="M12 22V12"/></svg>`,
    },
    "نقره": {
        label: "نقره",
        tagClass: "tag-silver",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10V7a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v3"/><path d="M14 10V6.5a2.5 2.5 0 0 0-5 0V10"/><path d="m11 10-3 3.9a2 2 0 0 0 1.6 3.1H10l-2 4"/><path d="M17 10l3 4a2 2 0 0 1-1.6 3.1H16l2 4"/></svg>`,
    },
    "سکه": {
        label: "سکه",
        tagClass: "tag-coin",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.49 15.13-2.73-1.02"/><path d="m13.8 12.4 2.73 1.03"/></svg>`,
    },
    "صندوق طلا": {
        label: "صندوق طلا",
        tagClass: "tag-fund",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-9"/><path d="M15 12h-5"/><path d="M11 17H5"/><path d="M3 3v18h18"/></svg>`,
    },
    "ارز": {
        label: "ارز",
        tagClass: "tag-currency",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    },
    "ارز دیجیتال": {
        label: "ارز دیجیتال",
        tagClass: "tag-crypto",
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727"/></svg>`,
    },
};
const exchanges = {
    'binance': {
        name: 'Binance',
        url: 'wss://stream.binance.com:9443/ws',
        getSymbol: (symbol) => `${symbol.toLowerCase()}usdt`,
        subscribe: (symbols) => ({ method: "SUBSCRIBE", params: symbols.map(s => `${s}@ticker`), id: 1 }),
        parse: (msg) => {
            if (msg && msg.e === '24hrTicker' && msg.s && msg.c && msg.p && msg.P) {
                return {
                    price: parseFloat(msg.c),
                    changeAmount: parseFloat(msg.p),
                    changePercent: parseFloat(msg.P).toFixed(2),
                    direction: parseFloat(msg.p) >= 0 ? "high" : "low",
                };
            }
            return null;
        }
    },
    'okx': {
        name: 'OKX',
        url: 'wss://ws.okx.com:8443/ws/v5/public',
        getSymbol: (symbol) => `${symbol.toUpperCase()}-USDT`,
        subscribe: (symbols) => ({
            op: "subscribe",
            args: symbols.map(s => ({ channel: "tickers", instId: s }))
        }),
        parse: (msg) => {
            if (msg && msg.arg && msg.arg.channel === 'tickers' && msg.data && msg.data[0]) {
                const d = msg.data[0];
                const price = parseFloat(d.last);
                const change24h = parseFloat(d.chg24h);
                const yesterdayPrice = price - change24h;
                const changePercent = yesterdayPrice !== 0 ? (change24h / yesterdayPrice) * 100 : 0;

                if (!isNaN(price) && !isNaN(change24h)) {
                    return {
                        price: price,
                        changeAmount: change24h,
                        changePercent: changePercent.toFixed(2),
                        direction: change24h >= 0 ? "high" : "low",
                    };
                }
            }
            return null;
        }
    }
};
const SKELETON_LOADER_HTML = `
<div class="skeleton-history-loader">
    <article class="history-item skeleton"><div class="history-item-summary"><div class="history-item-main"><div class="history-item-icon skeleton skeleton-circle"></div><div class="history-item-info"><span class="spec skeleton skeleton-text"></span><span class="date skeleton skeleton-text short"></span></div></div><div class="history-item-pl skeleton"></div></div></article>
    <article class="history-item skeleton" style="animation-delay: 80ms;"><div class="history-item-summary"><div class="history-item-main"><div class="history-item-icon skeleton skeleton-circle"></div><div class="history-item-info"><span class="spec skeleton skeleton-text"></span><span class="date skeleton skeleton-text short"></span></div></div><div class="history-item-pl skeleton"></div></div></article>
</div>`;
const body = document.body;
const autoCalcForm = document.getElementById("auto-price-calculator");
const manualCalcForm = document.getElementById("manual-price-calculator");
const autoCalcButton = document.getElementById("calculate-auto-btn");
const manualCalcButton = document.getElementById("calculate-manual-btn");
const clearAutoBtn = document.getElementById("clear-auto-btn");
const clearManualBtn = document.getElementById("clear-manual-btn");
const historyContainer = document.getElementById("history-container");
const soldHistoryContainer = document.getElementById("sold-history-container");
const showMoreActiveBtn = document.getElementById("show-more-active");
const showMoreSoldBtn = document.getElementById("show-more-sold");
const historySearchInput = document.getElementById("history-search-input");
const historyFilterSelect = document.getElementById("history-filter");
const coinResultDiv = document.getElementById("coin-result");
const silverResultDiv = document.getElementById("silver-result");
const historySortSelect = document.getElementById("history-sort");
const priceTable = document.getElementById("goldTable");
const resultDiv = document.getElementById("result");
const themeToggleButton = document.getElementById("theme-toggle-btn");
const sunIcon = document.getElementById("theme-icon-sun");
const moonIcon = document.getElementById("theme-icon-moon");
const totalProfitLossContainer = document.getElementById(
    "total-profit-loss-container",
);
const toastContainer = document.getElementById("toast-container");
const converterValueInput = document.getElementById("converter-value");
const converterResultDiv = document.getElementById("converter-result");
const confirmationModal = document.getElementById("confirmation-modal");
const modalMessage = document.getElementById("modal-message");
let modalConfirmBtn = document.getElementById("modal-confirm-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const sellModal = document.getElementById("sell-modal");
const currencyAmountInput = document.getElementById("currency-amount");
const currencyAmountLabel = document.getElementById("currency-amount-label");
const currencyManualPriceGroup = document.getElementById(
    "currency-manual-price-group",
);
const currencyManualPriceInput = document.getElementById(
    "currency-manual-price",
);
const currencyLivePriceDisplay = document.getElementById(
    "currency-live-price-display",
);
const livePriceValueSpan = document.getElementById("live-price-value");
const calculateCurrencyBtn = document.getElementById("calculate-currency-btn");
const clearCurrencyBtn = document.getElementById("clear-currency-btn");
const currencyResultDiv = document.getElementById("currency-result");
const navToggleCheckbox = document.getElementById("nav-toggle-checkbox");
const mobileMenuTrigger = document.getElementById("user-status-mobile-trigger");
const userStatusContainer = document.getElementById("user-status");
const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");
const logoutBtnMobile = document.getElementById("logout-btn-mobile");
const mobileLogoutItem = document.getElementById("mobile-logout-item");
const userProfileDiv = document.getElementById("user-profile");
const userAvatarContainer = document.getElementById("user-avatar-container");
const userNameSpan = document.getElementById("user-name");
const userPicImg = document.getElementById("user-pic");
const defaultAvatarIcon = document.getElementById("default-avatar-icon");
const userMenuDropdown = document.getElementById("user-menu-dropdown");
const manualPriceHelper = document.getElementById("manual-price-helper");
const currentLiveGoldPriceSpan = document.getElementById(
    "current-live-gold-price",
);
const manualCurrencyPriceHelper = document.getElementById(
    "manual-currency-price-helper",
);
const currentLiveCurrencyPriceSpan = document.getElementById(
    "current-live-currency-price",
);
const manualCurrencyPriceLabel = document.getElementById(
    "manual-currency-price-label",
);
const stickyPortfolioPricesCard = document.getElementById(
    "sticky-portfolio-prices-card",
);
const stickyPortfolioPricesContent = document.getElementById(
    "sticky-portfolio-prices-content",
);
const goldFundsAmountInput = document.getElementById("gold-funds-amount");
const goldFundsAmountLabel = document.getElementById("gold-funds-amount-label");
const goldFundsManualPriceGroup = document.getElementById(
    "gold-funds-manual-price-group",
);
const goldFundsManualPriceInput = document.getElementById(
    "gold-funds-manual-price",
);
const goldFundsLivePriceDisplay = document.getElementById(
    "gold-funds-live-price-display",
);
const goldFundsLivePriceValueSpan = document.getElementById(
    "gold-funds-live-price-value",
);
const calculateGoldFundsBtn = document.getElementById(
    "calculate-gold-funds-btn",
);
const clearGoldFundsBtn = document.getElementById("clear-gold-funds-btn");
const goldFundsResultDiv = document.getElementById("gold-funds-result");
const manualGoldFundsPriceHelper = document.getElementById(
    "manual-gold-funds-price-helper",
);
const currentLiveGoldFundsPriceSpan = document.getElementById(
    "current-live-gold-funds-price",
);
const manualGoldFundsPriceLabel = document.getElementById(
    "manual-gold-funds-price-label",
);
const portfolioCustomCoins = new Map();
const cryptoAmountInput = document.getElementById("crypto-amount");
const cryptoAmountLabel = document.getElementById("crypto-amount-label");
const cryptoManualPriceGroup = document.getElementById(
    "crypto-manual-price-group",
);
const cryptoManualPriceInput = document.getElementById("crypto-manual-price");
const cryptoLivePriceDisplay = document.getElementById(
    "crypto-live-price-display",
);
const calculateCryptoBtn = document.getElementById("calculate-crypto-btn");
const clearCryptoBtn = document.getElementById("clear-crypto-btn");
const cryptoResultDiv = document.getElementById("crypto-result");
const manualCryptoPriceHelper = document.getElementById(
    "manual-crypto-price-helper",
);
const currentLiveCryptoPriceSpan = document.getElementById(
    "current-live-crypto-price",
);
const manualCryptoPriceLabel = document.getElementById(
    "manual-crypto-price-label",
);
let assetFormModalEditingItem = null;
const showChartButton = document.getElementById('show-chart-button');
const httpPollingIntervals = new Map();
let areStreamsInitialized = false;
function updateManualPriceHelper() {
    try {
        const goldType =
            document.querySelector('input[name="gold-type-manual-tabs"]:checked')
                ?.value || "نو/زینتی",
            priceManualLabelSpan = document.querySelector(
                'label[for="price-manual"] .label',
            );
        if ("دست دوم" === goldType) {
            priceManualLabelSpan &&
                (priceManualLabelSpan.textContent = "قیمت هر گرم دست دوم");
            const goldType = goldPrices["طلای دست دوم"]?.price;
            goldType
                ? ((currentLiveGoldPriceSpan.textContent = formatterPrice(goldType)),
                    manualPriceHelper.classList.remove("hidden"))
                : manualPriceHelper.classList.add("hidden");
            return;
        }
        const caratRadioVal =
            document.querySelector('input[name="carat-manual-tabs"]:checked')
                ?.value || "750",
            getLivePrice = () => {
                const goldType = goldPrices["طلای 18 عیار"]?.price || null;
                return "آب‌شده" === goldType || "750" === caratRadioVal
                    ? { live: goldType, labelCarat: 18 }
                    : "999" === caratRadioVal
                        ? { live: goldType ? goldType * (999 / 750) : null, labelCarat: 24 }
                        : { live: null, labelCarat: 18 };
            },
            { live: live, labelCarat: labelCarat } = getLivePrice();
        (priceManualLabelSpan &&
            (priceManualLabelSpan.textContent = `قیمت هر گرم ${labelCarat} عیار`),
            live && !isNaN(live)
                ? ((currentLiveGoldPriceSpan.textContent = formatterPrice(live)),
                    manualPriceHelper.classList.remove("hidden"))
                : manualPriceHelper.classList.add("hidden"));
    } catch (goldType) {
        manualPriceHelper.classList.add("hidden");
    }
}
function updateGoldFundsManualPriceHelper() {
    const e = document.querySelector(
        'input[name="gold-funds-tabs"]:checked',
    ).value,
        t = goldPrices[e];
    t?.price
        ? ((manualGoldFundsPriceLabel.textContent = "قیمت لحظه‌ای:"),
            (currentLiveGoldFundsPriceSpan.textContent = formatterPrice(t.price)),
            manualGoldFundsPriceHelper.classList.remove("hidden"))
        : manualGoldFundsPriceHelper.classList.add("hidden");
}
window.onload = function () {
    displayPrices();
    const cachedData = JSON.parse(localStorage.getItem(CACHED_PRICES_KEY));
    if (cachedData && cachedData.prices) {
        console.log("Loading initial prices from cache.");
        Object.assign(goldPrices, cachedData.prices);
        lastUpdateTime = new Date(cachedData.timestamp);
        Object.entries(goldPrices).forEach(([key, value]) => {
            if (value) updatePriceInTable(key, value, true);
        });
    }

    setupWallexWebSocket();
    setupAllCryptoPriceStreams(true);
    fetchPricesByScraping(true);
    applyInitialTheme();
    setupEventListeners();
    setupParticleAnimation();
    showPortfolioSkeletons();

    initAuthListener();
    loadCustomCoin();
    loadCustomCurrency();
    loadCustomGoldFund();
    if (selectedCustomCoin) {
        activateCustomCoinTab();
    }
    if (selectedCustomCurrency) {
        activateCustomCurrencyTab();
    }
    if (selectedCustomGoldFund) { activateCustomGoldFundTab(); }
    validateForm(autoCalcForm, autoCalcButton, false);
    handleConversion();
    setupCurrencyCalculator();
    setupCoinCalculator();
    setupSilverCalculator();
    setupGoldFundsCalculator();
    setupCryptoCalculator();
    setupMobileNav();
    setupScrollObserver();
    arrangeMobileLayout();
    window.addEventListener("resize", handleResize);

    const splashScreen = document.getElementById("splash-screen");
    if (splashScreen) {
        splashScreen.classList.add("hidden");
        splashScreen.addEventListener("transitionend", () => splashScreen.remove(), { once: true });
    }
    setupLiveVisitorCounter();
};
function displayPrices() {
    const tbody = document.createElement("tbody");

    const allPriceItems = {
        "طلا و نقره": {
            "طلای 18 عیار": "گرم طلای ۱۸ عیار (۷۵۰)",
            "طلای 24 عیار": "گرم طلای ۲۴ عیار",
            "طلای دست دوم": "گرم طلای دست دوم",
            "مثقال طلا": "مثقال طلا",
            "نقره": "گرم نقره ۹۹۹"
        },
        "سکه": { ...Object.fromEntries(Object.values(COIN_INFO).map(c => [c.name, c.name])) },
        "صندوق‌های طلا": { ...Object.fromEntries(Object.values(GOLD_FUNDS_INFO).map(f => [f.name, f.name])) },
        "ارز": { ...Object.fromEntries(Object.values(CURRENCY_INFO).map(c => [c.name, c.name])) },
        "ارز دیجیتال": { ...Object.fromEntries(Object.keys(CRYPTO_INFO).map(key => [key, key])) },
    };

    const savedPreferences = JSON.parse(localStorage.getItem(CUSTOMIZABLE_PRICES_KEY));
    const defaultPreferences = [
        "طلای 18 عیار",
        "نقره",
        "سکه امامی",
        "سکه بهار آزادی",
        "صندوق طلای عیار",
        "دلار آمریکا",
        "یورو",
        "تتر/USDT",
        "Bitcoin"
    ];

    const displayOrder = savedPreferences || defaultPreferences;

    displayOrder.forEach((key) => {
        let name = null;
        for (const group in allPriceItems) {
            if (allPriceItems[group][key]) {
                name = allPriceItems[group][key];
                break;
            }
        }
        if (!name) return;

        const row = tbody.insertRow();
        row.setAttribute("data-key", key);
        row.insertCell(0).textContent = name;
        const priceCell = row.insertCell(1);
        priceCell.innerHTML = createSkeletonPriceCellHTML();
    });

    priceTable.innerHTML = "<thead><tr><th>نوع</th><th>قیمت (تومان)</th></tr></thead>";
    priceTable.appendChild(tbody);
}
function updatePriceInTable(key, priceData, isStale = false) {
    document.querySelectorAll(`#goldTable tr[data-key="${key}"], #sticky-gold-table tr[data-key="${key}"]`).forEach(row => {
        const priceCell = row.cells[1];
        if (priceCell) {
            const oldPrice = prevGoldPrices[key]?.price;
            const newPrice = priceData.price;

            priceCell.innerHTML = createPriceCellHTML(priceData, key, isStale);


            if (oldPrice && newPrice !== oldPrice && !isStale) {
                const flashClass = newPrice > oldPrice ? "flash-up" : "flash-down";

                row.classList.remove("flash-up", "flash-down");
                setTimeout(() => row.classList.add(flashClass), 10);
                setTimeout(() => row.classList.remove(flashClass), 1500);
            }

        }
    });
}
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#crypto-tabs-container input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', function () {
            if (this.id === 'crypto-btc') {
                updateCryptoPriceSourceDisplay('Binance');
            } else if (this.id === 'crypto-eth') {
                updateCryptoPriceSourceDisplay('Binance');
            } else if (this.id === 'crypto-usdt') {
                updateCryptoPriceSourceDisplay('Wallex');
            } else if (this.id === 'crypto-custom' && selectedCustomCoin) {

            } else {
                updateCryptoPriceSourceDisplay('');
            }
        });
    });
    const customRadio = document.getElementById('crypto-custom');
    if (customRadio) {
        customRadio.addEventListener('change', function () {
            if (this.checked) {
                restoreCustomCoinSource();
            }
        });
    }
    const customLabel = document.getElementById('custom-coin-label');
    if (customLabel) {
        customLabel.addEventListener('click', function () {
            setTimeout(restoreCustomCoinSource, 100);
        });
    }
});
function setupEventListeners() {

    document.getElementById("theme-toggle-btn")?.addEventListener("click", toggleTheme);
    document.getElementById("theme-toggle-mobile")?.addEventListener("change", toggleTheme);
    setupMobileNav();


    document.querySelectorAll('.calculate-btn').forEach(btn => {
        btn.addEventListener('click', () => triggerHaptic(10));
    });


    const settingsToggleBtn = document.getElementById('settings-toggle-btn');
    const settingsDropdown = document.getElementById('settings-dropdown');
    if (settingsToggleBtn && settingsDropdown) {
        settingsToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeUserMenu();
            const isOpen = settingsDropdown.classList.toggle('is-open');
            settingsToggleBtn.setAttribute('aria-expanded', isOpen);
        });
    }

    document.addEventListener('click', (e) => {
        if (settingsDropdown && !settingsToggleBtn.contains(e.target) && !settingsDropdown.contains(e.target)) {
            settingsDropdown.classList.remove('is-open');
            settingsToggleBtn.setAttribute('aria-expanded', 'false');
        }
        const userMenuDropdown = document.getElementById('user-menu-dropdown');
        const userAvatarContainer = document.getElementById('user-avatar-container');
        if (userMenuDropdown && !userAvatarContainer.contains(e.target) && !userMenuDropdown.contains(e.target)) {
            closeUserMenu();
        }
    });

    window.addEventListener("resize", () => {
        handleResize();
        const sellModal = document.getElementById("sell-modal");
        if (sellModal && !sellModal.classList.contains("hidden")) {
            updateSellModalGlider();
        }
    });

    document.getElementById("radio-1")?.addEventListener("change", () => switchCalculatorMode("auto"));
    document.getElementById("radio-2")?.addEventListener("change", () => switchCalculatorMode("manual"));
    document.getElementById("radio-3")?.addEventListener("change", () => switchCalculatorMode("converter"));

    document.getElementById("calculate-auto-btn")?.addEventListener("click", (e) => {
        e.preventDefault();
        calculateAuto(true);
    });
    document.getElementById("calculate-manual-btn")?.addEventListener("click", (e) => {
        e.preventDefault();
        calculateManual(true);
    });
    document.getElementById("clear-auto-btn")?.addEventListener("click", () => clearForm(autoCalcForm, autoCalcButton, resultDiv));
    document.getElementById("clear-manual-btn")?.addEventListener("click", () => clearForm(manualCalcForm, manualCalcButton, resultDiv));

    document.querySelectorAll('input[name="gold-type-auto-tabs"], input[name="gold-type-manual-tabs"]').forEach((radio) => {
        radio.addEventListener("change", () =>
            updateFormVisibility(radio.closest('div[role="tabpanel"]').id.includes("auto") ? "auto" : "manual")
        );
    });

    document.querySelectorAll('input[name="carat-manual-tabs"], input[name="gold-type-manual-tabs"]').forEach((r) =>
        r.addEventListener("change", updateManualPriceHelper)
    );

    setupCurrencyCalculator();
    setupCoinCalculator();
    setupSilverCalculator();
    setupGoldFundsCalculator();
    setupCryptoCalculator();


    document.getElementById("calculate-silver-btn")?.addEventListener("click", () => {
        calculateAndSaveSilver(true);
    });
    document.getElementById("clear-silver-btn")?.addEventListener("click", clearSilverForm);

    document.getElementById("calculate-coin-btn")?.addEventListener("click", () => {
        calculateAndSaveCoin(true);
    });
    document.getElementById("clear-coin-btn")?.addEventListener("click", clearCoinForm);

    document.getElementById("calculate-currency-btn")?.addEventListener("click", () => {
        calculateAndSaveCurrency(true);
    });
    document.getElementById("clear-currency-btn")?.addEventListener("click", clearCurrencyForm);

    document.getElementById("calculate-gold-funds-btn")?.addEventListener("click", () => {
        calculateAndSaveGoldFunds(true);
    });
    document.getElementById("clear-gold-funds-btn")?.addEventListener("click", clearGoldFundsForm);

    document.getElementById("calculate-crypto-btn")?.addEventListener("click", () => {
        calculateAndSaveCrypto(true);
    });
    document.getElementById("clear-crypto-btn")?.addEventListener("click", clearCryptoForm);


    document.querySelectorAll(".calc-input").forEach((input) => {
        input.addEventListener("input", (event) => {
            const target = event.target;

            if (target.type !== 'date' && target.type !== 'search') {
                formatNumberInput(target);
            }

            const form = target.closest("section.card");
            if (!form) return;

            if (form.id === "calculator-card") {
                const tabpanel = input.closest('[role="tabpanel"]');
                if (tabpanel) validateForm(tabpanel, tabpanel.querySelector("button.calculate-btn"), false);
            } else if (form.id === "currency-card") validateCurrencyForm(false);
            else if (form.id === "coin-card") validateCoinForm(false);
            else if (form.id === "silver-card") validateSilverForm(false);
            else if (form.id === "gold-funds-card") validateGoldFundsForm(false);
            else if (form.id === "crypto-card") validateCryptoForm(false);
        });

        input.addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                const form = input.closest("section.card");
                if (form) {
                    const button = form.querySelector(".calculate-btn");
                    if (button && !button.disabled) button.click();
                }
            }
        });
    });


    document.addEventListener("click", (event) => {
        const targetBtn = event.target.closest("#add-to-portfolio-btn, #add-to-portfolio-btn-tour");
        if (targetBtn) {
            event.preventDefault();
            event.stopPropagation();
            triggerHaptic(20);
            animateFlyToPortfolio(targetBtn);
            saveCalculation();
        }
    });


    document.getElementById('crypto-search-btn')?.addEventListener('click', openCryptoSearchModal);
    document.getElementById('close-search-modal-btn')?.addEventListener('click', closeCryptoSearchModal);
    document.getElementById('crypto-search-input')?.addEventListener('input', debounce(handleCryptoSearchInput, 300));
    document.getElementById('crypto-search-results')?.addEventListener('click', handleCryptoSelection);

    document.getElementById('currency-search-btn')?.addEventListener('click', openCurrencySearchModal);
    document.getElementById('close-currency-search-modal-btn')?.addEventListener('click', closeCurrencySearchModal);
    document.getElementById('currency-search-input')?.addEventListener('input', debounce(handleCurrencySearchInput, 300));
    document.getElementById('currency-search-results')?.addEventListener('click', handleCurrencySelection);

    document.getElementById('gold-funds-search-btn')?.addEventListener('click', openGoldFundsSearchModal);
    document.getElementById('close-gold-funds-search-modal-btn')?.addEventListener('click', closeGoldFundsSearchModal);
    document.getElementById('gold-funds-search-input')?.addEventListener('input', debounce(handleGoldFundsSearchInput, 300));
    document.getElementById('gold-funds-search-results')?.addEventListener('click', handleGoldFundsSelection);

    document.getElementById('customize-prices-btn')?.addEventListener('click', openCustomizePricesModal);
    document.getElementById('close-customize-prices-modal-btn')?.addEventListener('click', closeCustomizePricesModal);

    document.getElementById("confirmation-modal")?.addEventListener("click", (e) => {
        if (e.target.id === "confirmation-modal") hideConfirmationModal();
    });
    document.getElementById("sell-modal")?.addEventListener("click", (e) => {
        if (e.target.id === "sell-modal") hideSellModal();
    });
    document.getElementById("modal-cancel-btn")?.addEventListener("click", hideConfirmationModal);

    document.getElementById("add-new-asset-btn")?.addEventListener("click", () => openAssetFormModal());
    document.getElementById('cancel-asset-form-btn')?.addEventListener('click', () => document.getElementById('asset-form-modal').classList.add('hidden'));
    document.getElementById('save-asset-form-btn')?.addEventListener('click', saveAssetFromModal);

    document.getElementById("history-search-input")?.addEventListener("input", debounce(() => loadFilteredPortfolioData(true), 300));
    document.getElementById("history-filter")?.addEventListener("change", () => loadFilteredPortfolioData(true));
    document.getElementById("history-sort")?.addEventListener("change", () => loadFilteredPortfolioData(true));
    document.getElementById("show-more-active")?.addEventListener("click", () => loadFilteredPortfolioData(false, "active"));
    document.getElementById("show-more-sold")?.addEventListener("click", () => loadFilteredPortfolioData(false, "sold"));

    document.getElementById('export-csv-btn')?.addEventListener('click', exportPortfolioToCSV);
    document.getElementById('export-image-btn')?.addEventListener('click', exportPortfolioToImage);
    document.getElementById('backup-btn')?.addEventListener('click', handleBackup);

    const restoreBtn = document.getElementById('restore-btn');
    const restoreFileInput = document.getElementById('restore-file-input');
    if (restoreBtn && restoreFileInput) {
        restoreBtn.addEventListener('click', () => restoreFileInput.click());
        restoreFileInput.addEventListener('change', handleRestoreFile);
    }

    document.getElementById('refresh-summary-btn')?.addEventListener('click', handleRefreshSummary);

    document.getElementById("login-btn")?.addEventListener("click", () => {
        closeMobileMenu();
        signInWithGoogle();
    });
    document.getElementById("logout-btn")?.addEventListener("click", signOutUser);
    document.getElementById("logout-btn-mobile")?.addEventListener("click", () => {
        closeMobileMenu();
        signOutUser();
    });

    document.getElementById("user-avatar-container")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (window.innerWidth <= 768) {
            const navCheckbox = document.getElementById("nav-toggle-checkbox");
            if (navCheckbox) {
                navCheckbox.checked = !navCheckbox.checked;
                navCheckbox.dispatchEvent(new Event("change"));
            }
        } else {
            toggleUserMenu();
        }
    });

    document.getElementById("user-status-mobile-trigger")?.addEventListener("click", () => {
        if (window.innerWidth <= 768) {
            const navCheckbox = document.getElementById("nav-toggle-checkbox");
            if (navCheckbox) {
                navCheckbox.checked = !navCheckbox.checked;
                navCheckbox.dispatchEvent(new Event("change"));
            }
        }
    });

    document.getElementById('compact-mode-btn')?.addEventListener('click', () => {
        const pricesCard = document.getElementById('prices-card');
        const isCompact = !pricesCard?.classList.contains('compact-mode');
        document.getElementById('prices-card')?.classList.toggle('compact-mode', isCompact);
        document.getElementById('sticky-portfolio-prices-card')?.classList.toggle('compact-mode', isCompact);
        localStorage.setItem('compactMode', isCompact);
    });
    if (localStorage.getItem('compactMode') === 'true') {
        document.getElementById('prices-card')?.classList.add('compact-mode');
        document.getElementById('sticky-portfolio-prices-card')?.classList.add('compact-mode');
    }

    const liquidGlassToggleDesktop = document.getElementById('liquidglass-toggle-desktop');
    const liquidGlassToggleMobile = document.getElementById('liquidglass-toggle-mobile');
    if (liquidGlassToggleDesktop) {
        liquidGlassToggleDesktop.addEventListener('change', (e) => toggleLiquidGlass(e.target.checked));
    }
    if (liquidGlassToggleMobile) {
        liquidGlassToggleMobile.addEventListener('change', (e) => toggleLiquidGlass(e.target.checked));
    }

    document.getElementById("converter-value")?.addEventListener("input", handleConversion);
    document.querySelectorAll('input[name="from-unit-tabs"], input[name="to-unit-tabs"]').forEach((radio) => {
        radio.addEventListener("change", handleConversion);
    });

    setupFloatingActionBar();
    setupSmoothScrolling();
    setupBottomSheetSwipe()
}
function setupMobileNav() {
    const mobileNavButtons = document.querySelectorAll(".mobile-nav-btn");
    mobileNavButtons.forEach((btn) => {
        btn.addEventListener("click", (event) => {
            mobileNavButtons.forEach((b) => b.classList.remove("active"));
            event.currentTarget.classList.add("active");
        });
    });
}
function setupScrollObserver() {
    const sections = document.querySelectorAll(
        "#calculator-card, #silver-card, #coin-card, #gold-funds-card, #currency-card, #crypto-card, #prices-card, #total-profit-loss-card, #orders-card, #sold-orders-card",
    );
    const mobileNavButtons = document.querySelectorAll(".mobile-nav-btn");
    const fabLinks = document.querySelectorAll(".fab-menu li a");
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
        (entries) => {
            let activeEntry = null;
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    if (!activeEntry || entry.intersectionRatio > activeEntry.intersectionRatio) {
                        activeEntry = entry;
                    }
                }
            }

            if (activeEntry) {
                let activeTargetId;
                const entryId = activeEntry.target.id;
                if (["total-profit-loss-card", "orders-card", "sold-orders-card"].includes(entryId)) {
                    activeTargetId = "summary-orders-wrapper";
                } else {
                    activeTargetId = entryId;
                }
                mobileNavButtons.forEach((btn) => {
                    btn.classList.toggle("active", btn.dataset.target === activeTargetId);
                });
                fabLinks.forEach((link) => {
                    const linkTargetId = link.getAttribute('href').substring(1);
                    link.classList.toggle("active", linkTargetId === activeTargetId);
                });
            }
        },
        {
            root: null,
            threshold: 0.25,
            rootMargin: "-64px 0px -20% 0px"
        },
    );

    sections.forEach((section) => {
        if (section) observer.observe(section);
    });
}
function updateStickyPortfolioPrices() {
    if (window.innerWidth < 992 || !stickyPortfolioPricesCard) return;
    const allOrders = window.currentPortfolioData || [];
    const activeOrders = allOrders.filter((o) => o.status === "active");

    if (activeOrders.length === 0) {
        stickyPortfolioPricesCard.classList.add("hidden");
        return;
    }
    stickyPortfolioPricesCard.classList.remove("hidden");

    const userAssets = new Map();
    activeOrders.forEach((item) => {
        if (item.goldType === "ارز") {
            userAssets.set(item.currencyName, item.currencyName);
        } else if (item.goldType === "ارز دیجیتال") {
            const displayName = CRYPTO_INFO[item.cryptoName] ? item.cryptoName : item.cryptoSymbol;
            const key = (item.cryptoName === 'Tether' || item.cryptoName === 'USDT') ? 'Tether' : item.cryptoName;
            userAssets.set(key, displayName);
        } else if (item.goldType === "صندوق طلا") {
            userAssets.set(item.fundName, GOLD_FUNDS_INFO[item.fundName]?.shortName || item.fundName);
        } else if (item.goldType === "سکه") {
            userAssets.set(item.coinName, item.coinName);
        } else if (item.goldType === "نقره") {
            userAssets.set("نقره", "نقره");
        } else if (item.goldType === "دست دوم") {
            userAssets.set("طلای دست دوم", "طلای دست دوم");
        } else {
            userAssets.set("طلای 18 عیار", "طلای ۱۸ عیار");
        }
    });

    let tableHTML = '<table id="sticky-gold-table">';

    userAssets.forEach((displayName, key) => {
        let lookupKey = key;
        if (key === 'Tether' || key === 'USDT') {
            lookupKey = 'تتر/USDT';
        }

        tableHTML += `<tr data-key="${lookupKey}"><td>${displayName}</td><td>`;

        const priceData = goldPrices[lookupKey] || goldPrices[key];
        if (priceData && priceData.price !== undefined) {
            tableHTML += `<div class="price-cell-content">${createPriceCellHTML(priceData, lookupKey)}</div>`;
        } else {
            tableHTML += createSkeletonPriceCellHTML();
        }

        tableHTML += `</td></tr>`;
    });

    tableHTML += "</table>";
    stickyPortfolioPricesContent.innerHTML = tableHTML;
}
function arrangeMobileLayout() {
    const mainContentColumn = document.querySelector(".main-content-column");
    const rightColumnWrapper = document.querySelector(".right-column-wrapper");
    const pricesCard = document.getElementById("prices-card");
    const cryptoCard = document.getElementById("crypto-card");

    if (window.innerWidth < 992) {
        if (
            pricesCard &&
            cryptoCard &&
            pricesCard.parentElement !== mainContentColumn
        ) {
            cryptoCard.after(pricesCard);
        }
    } else {
        if (
            pricesCard &&
            rightColumnWrapper &&
            pricesCard.parentElement !== rightColumnWrapper
        ) {
            rightColumnWrapper.prepend(pricesCard);
        }
    }
}
function handleResize() {
    const userMenuItem = document.getElementById("user-menu-item");
    if (window.innerWidth <= 768) {
        if (!mobileMenuTrigger.contains(userStatusContainer)) {
            mobileMenuTrigger.appendChild(userStatusContainer);
        }
    } else {
        if (!userMenuItem.contains(userStatusContainer)) {
            userMenuItem.insertBefore(userStatusContainer, userMenuItem.firstChild);
        }
    }
    arrangeMobileLayout();
}
function updateUserUI(user) {
    if (user) {
        userNameSpan.textContent = user.displayName;
        userPicImg.onerror = () => {
            userPicImg.classList.add("hidden");
            defaultAvatarIcon.classList.remove("hidden");
        };
        userPicImg.src = user.photoURL || "";
        userPicImg.classList.toggle("hidden", !user.photoURL);
        defaultAvatarIcon.classList.toggle("hidden", !!user.photoURL);
        userProfileDiv.classList.remove("hidden");
        loginBtn.classList.add("hidden");
        mobileLogoutItem.classList.remove("hidden");
    } else {
        userProfileDiv.classList.add("hidden");
        loginBtn.classList.remove("hidden");
        mobileLogoutItem.classList.add("hidden");
        closeUserMenu();
    }
}
function closeMobileMenu() {
    if (navToggleCheckbox.checked) navToggleCheckbox.checked = false;
}
function toggleUserMenu() {
    userMenuDropdown.classList.toggle("is-open");
    userAvatarContainer.setAttribute(
        "aria-expanded",
        userMenuDropdown.classList.contains("is-open"),
    );
}
function closeUserMenu() {
    if (userMenuDropdown.classList.contains("is-open")) {
        userMenuDropdown.classList.remove("is-open");
        userAvatarContainer.setAttribute("aria-expanded", "false");
    }
}
function signInWithGoogle() {
    auth.signInWithPopup(googleProvider).catch((error) => {
        console.error("Authentication Error: ", error);
        if (error.code !== "auth/popup-closed-by-user")
            showToast("خطا در ورود. لطفاً دوباره تلاش کنید.", "error");
    });
}
function signOutUser() {
    auth
        .signOut()
        .then(() => {
            if (typeof google !== "undefined") {
                google.accounts.id.disableAutoSelect();
            }
        })
        .catch((error) => console.error("Sign Out Error: ", error));
}
async function syncGuestHistoryToFirestore() {
    const guestHistory = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST));

    if (!guestHistory || guestHistory.length === 0 || !currentUser) return;

    showToast("در حال بررسی داده‌ها...", "warning");

    try {
        const userItemsRef = db.collection("orders").doc(currentUser.uid).collection("items");

        const snapshot = await userItemsRef.get();
        const onlineItems = [];
        snapshot.forEach(doc => onlineItems.push(doc.data()));

        const duplicates = [];
        const newItems = [];

        guestHistory.forEach(localItem => {
            const isDup = onlineItems.some(onlineItem => isItemDuplicate(localItem, onlineItem));
            if (isDup) {
                duplicates.push(localItem);
            } else {
                newItems.push(localItem);
            }
        });

        if (duplicates.length > 0) {
            showSyncConflictModal(duplicates, newItems);
        } else {
            await uploadItemsToFirestore(guestHistory);
        }

    } catch (error) {
        console.error("Error checking for duplicates:", error);
        showToast("خطا در همگام‌سازی اطلاعات.", "error");
    }
}
async function saveCalculation() {
    if (!lastCalculationResult) return;

    const dataToSave = { ...lastCalculationResult };

    lastCalculationResult = null;

    const button = document.getElementById("add-to-portfolio-btn");
    if (button) {
        button.classList.add("is-added");
        button.style.pointerEvents = "none";

        setTimeout(() => {
            if (button) {
                button.classList.remove("is-added");
                button.style.pointerEvents = "auto";
            }
        }, 2000);
    }

    const fullData = {
        ...dataToSave,
        date: new Date().toISOString(),
        status: "active",
    };

    if (currentUser) {
        try {
            await db
                .collection("orders")
                .doc(currentUser.uid)
                .collection("items")
                .add(fullData);
            showToast("به سبد دارایی اضافه شد.", "success");
        } catch (error) {
            console.error("Error saving to Firestore: ", error);
            showToast("خطا در ذخیره‌سازی آنلاین.", "error");
            lastCalculationResult = dataToSave;
        }
    } else {
        let h = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST)) || [];
        h.unshift(fullData);
        localStorage.setItem(
            HISTORY_KEY_GUEST,
            JSON.stringify(h.slice(0, MAX_HISTORY_ITEMS)),
        );
        showToast(
            "سفارش به صورت محلی ذخیره شد (برای ذخیره دائمی وارد شوید).",
            "warning",
        );
        loadPortfolio(true);
    }

    setTimeout(() => {
        const resultContainers = [resultDiv, currencyResultDiv, coinResultDiv, silverResultDiv, goldFundsResultDiv, cryptoResultDiv];
        resultContainers.forEach(div => {
            if (div) div.innerHTML = "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
        });
    }, 500);
}
function loadFilteredPortfolioData(
    isInitialLoadOrFilterChange = false,
    listToLoadMore = null,
) {
    const allOrders = window.currentPortfolioData || [];

    portfolioCustomCoins.clear();
    allOrders.forEach(item => {
        if (item.goldType === 'ارز دیجیتال' && !CRYPTO_INFO[item.cryptoName]) {
            portfolioCustomCoins.set(item.cryptoName, {
                id: item.cryptoId,
                name: item.cryptoName,
                symbol: item.cryptoSymbol,
                source: item.cryptoSource || 'binance'
            });
        }
    });

    setupAllCryptoPriceStreams();

    const pricesSnapshot = JSON.parse(JSON.stringify(goldPrices));

    if (isInitialLoadOrFilterChange) {
        activeItemsShown = 0;
        soldItemsShown = 0;
        historyContainer.innerHTML = "";
        soldHistoryContainer.innerHTML = "";
    }

    const loadAndRender = (orders, container, isSoldList) => {
        const searchTerm = historySearchInput.value.toLowerCase();
        const filter = historyFilterSelect.value;
        const sort = historySortSelect.value;

        let filteredOrders = orders.filter(
            (item) =>
                (filter === "all" || item.goldType === filter) &&
                (!searchTerm.trim() ||
                    (item.goldType === "ارز" ? `${item.currencyName} ${item.amount}` : item.goldType === "ارز دیجیتال" ? `${item.cryptoName} ${item.amount}` : item.goldType === "صندوق طلا" ? `${item.fundName} ${item.amount}` : `${item.goldType} ${item.weight} ${item.carat}`)
                        .toLowerCase()
                        .includes(searchTerm)),
        );

        filteredOrders.sort((a, b) => {
            if (sort === "date-asc") return new Date(a.date) - new Date(b.date);
            let profitA = calculateProfitLoss(a, pricesSnapshot);
            let profitB = calculateProfitLoss(b, pricesSnapshot);
            if (sort === "profit-desc") return profitB - profitA;
            if (sort === "loss-desc") return profitA - profitB;
            return new Date(b.date) - new Date(a.date);
        });

        const itemsShown = isSoldList ? soldItemsShown : activeItemsShown;
        const ordersToShow = filteredOrders.slice(itemsShown, itemsShown + ITEMS_PER_PAGE);
        const fragment = document.createDocumentFragment();
        if (filteredOrders.length === 0) {
            const emptyStateMessage = isSoldList
                ? "سفارش فروخته شده‌ای یافت نشد."
                : "شما هنوز دارایی فعالی ندارید.";
            const message = (searchTerm || filter !== 'all')
                ? 'موردی با این مشخصات یافت نشد.'
                : emptyStateMessage;
            container.innerHTML = `<div class="history-empty-state"><p>${message}</p></div>`;
        }
        else {
            ordersToShow.forEach((item, index) => {
                const itemArticle = renderPortfolioItem(item, null, isInitialLoadOrFilterChange, pricesSnapshot);
                itemArticle.style.animationDelay = `${index * 80}ms`;
                fragment.appendChild(itemArticle);
            });
            if (isInitialLoadOrFilterChange) container.innerHTML = '';
            container.appendChild(fragment);
        }

        const showMoreBtn = isSoldList ? showMoreSoldBtn : showMoreActiveBtn;
        const newTotalShown = itemsShown + ordersToShow.length;
        if (isSoldList) {
            soldItemsShown = newTotalShown;
        } else {
            activeItemsShown = newTotalShown;
        }
        showMoreBtn.classList.toggle("hidden", newTotalShown >= filteredOrders.length);
    };

    if (!listToLoadMore || listToLoadMore === "active") {
        loadAndRender(allOrders.filter((o) => o.status === "active"), historyContainer, false);
    }
    if (!listToLoadMore || listToLoadMore === "sold") {
        loadAndRender(allOrders.filter((o) => o.status === "sold"), soldHistoryContainer, true);
    }

    calculateAndDisplayTotalProfitLoss(allOrders, isInitialLoadOrFilterChange, pricesSnapshot);
    updateStickyPortfolioPrices();
}
function calculateProfitLoss(item, pricesSnapshot) {
    if (item.status === "sold") {
        if (item.purchaseCurrency === "usdt") {
            return item.finalProfitLossInPurchaseUnit || 0;
        }
        return item.finalProfitLoss || 0;
    }
    const currentValue = getCurrentValue(item, pricesSnapshot);

    if (currentValue === 0) return null;

    let purchaseValue = 0;
    if (item.purchaseCurrency === "usdt") {
        purchaseValue = item.basePriceUsed * item.amount;
    } else {
        purchaseValue = item.finalValue || item.finalValueToman || 0;
    }

    return currentValue - purchaseValue;
}
function renderPortfolioItem(item, currentPrice18, isInitialLoad, pricesSnapshot) {
    if (!item || !item.date) return document.createElement("div");
    const date = new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(new Date(item.date));

    let profitLossForAnim = 0;
    let plDisplay = "";
    let plClass = "neutral";
    let isUsdtItem = item.goldType === "ارز دیجیتال" && item.purchaseCurrency === "usdt";

    const profitLossValue = calculateProfitLoss(item, pricesSnapshot);

    if (item.status === "sold") {
        const finalPL = isUsdtItem ? item.finalProfitLossInPurchaseUnit || 0 : item.finalProfitLoss || 0;
        const threshold = isUsdtItem ? 0.01 : 1;
        plClass = finalPL > threshold ? "profit" : finalPL < -threshold ? "loss" : "neutral";
        profitLossForAnim = finalPL;
        plDisplay = isUsdtItem ? `${formatterUSDT(finalPL)} USDT` : `${formatterPrice(Math.round(finalPL))} تومان`;

    } else {
        const threshold = isUsdtItem ? 0.01 : 1;
        plClass = profitLossValue > threshold ? "profit" : profitLossValue < -threshold ? "loss" : "neutral";
        profitLossForAnim = profitLossValue;
        plDisplay = isUsdtItem ? `${formatterUSDT(profitLossValue)} USDT` : `${formatterPrice(Math.round(profitLossValue))} تومان`;
    }

    let plLabel = item.status === "sold" ? "سود/زیان نهایی" : "سود/زیان فعلی";
    let itemMainContent = "", itemIconHTML = "", tagClass = "";

    const imgStyle = 'width: 100%; height: 100%; object-fit: cover; border-radius: 50%;';

    if (item.goldType === "ارز") {
        const currency = CURRENCY_INFO[item.currencyName] || { symbol: "?", name: item.currencyName };
        tagClass = "tag-currency";

        if (currency.countryCode) {
            itemIconHTML = `<img src="https://flagcdn.com/w80/${currency.countryCode.toLowerCase()}.png" alt="${currency.name}" style="${imgStyle}">`;
        } else {
            itemIconHTML = `<span style="font-size: 0.8rem; font-weight: bold;">${currency.symbol}</span>`;
        }

        itemMainContent = `<span class="spec">${formatterPrice(item.amount)} <span class="gold-tag ${tagClass}">${currency.name}</span></span>`;

    } else if (item.goldType === "ارز دیجیتال") {
        const cryptoInfo = CRYPTO_INFO[item.cryptoName] || portfolioCustomCoins.get(item.cryptoName);

        if (cryptoInfo && cryptoInfo.image) {
            const highResImg = cryptoInfo.image.replace('/thumb/', '/large/');
            itemIconHTML = `<img src="${highResImg}" alt="${item.cryptoName}" style="${imgStyle}">`;

        } else if (item.cryptoName === 'Tether' || item.cryptoName === 'تتر/USDT') {
            itemIconHTML = `<img src="https://assets.coingecko.com/coins/images/325/large/Tether.png" alt="USDT" style="${imgStyle}">`;
        } else {
            itemIconHTML = goldTypeVisuals["ارز دیجیتال"].icon;
        }

        tagClass = "tag-crypto";
        itemMainContent = `<span class="spec">${formatterPrice(item.amount)} <span class="gold-tag ${tagClass}">${item.cryptoName}</span></span>`;

    } else if (item.goldType === "سکه") {
        itemIconHTML = goldTypeVisuals["سکه"].icon;
        tagClass = "tag-coin";
        itemMainContent = `<span class="spec">${formatterPrice(item.amount)} عدد <span class="gold-tag ${tagClass}">${item.coinName}</span></span>`;
    } else if (item.goldType === "نقره") {
        itemIconHTML = goldTypeVisuals["نقره"].icon;
        tagClass = "tag-silver";
        itemMainContent = `<span class="spec">${item.weight} گرم <span class="gold-tag ${tagClass}">نقره</span></span>`;
    } else if (item.goldType === "صندوق طلا") {
        const fund = GOLD_FUNDS_INFO[item.fundName] || { shortName: item.fundName };
        itemIconHTML = goldTypeVisuals["صندوق طلا"].icon;
        tagClass = "tag-fund";
        itemMainContent = `<span class="spec">${formatterPrice(item.amount)} واحد <span class="gold-tag ${tagClass}">${fund.shortName}</span></span>`;
    } else {
        const visuals = goldTypeVisuals[item.goldType] || goldTypeVisuals["نو/زینتی"];
        itemIconHTML = visuals.icon;
        tagClass = visuals.tagClass;
        itemMainContent = `<span class="spec">${item.weight} گرم <span class="gold-tag ${tagClass}">${visuals.label}</span></span>`;
    }

    const itemArticle = document.createElement("article");
    itemArticle.className = `history-item ${item.status === "sold" ? "sold-item" : ""}`;
    itemArticle.setAttribute("data-id", item.id);

    if (newItemIdToHighlight && item.id === newItemIdToHighlight) {
        itemArticle.classList.add('is-new-highlight');
        newItemIdToHighlight = null;
    }

    itemArticle.innerHTML = `
        <div class="history-item-summary" role="button" aria-expanded="false">
            <div class="history-item-main">
                <div class="history-item-icon ${tagClass}" style="overflow: hidden;">${itemIconHTML}</div>
                <div class="history-item-info">${itemMainContent}<span class="date">${date}</span></div>
            </div>
            <div class="history-item-pl ${plClass}" data-pl-container data-pl-numeric="${profitLossForAnim}">
                <span class="pl-label">${plLabel}</span>
                <span class="pl-value" data-pl-value aria-live="polite">${plDisplay}</span>
            </div>
        </div>
        <div class="history-item-details"></div>`;

    const summary = itemArticle.querySelector(".history-item-summary");
    const details = itemArticle.querySelector(".history-item-details");
    summary.addEventListener("click", () => {
        const isOpen = itemArticle.classList.toggle("is-open");
        summary.setAttribute("aria-expanded", isOpen);
        if (isOpen && !details.innerHTML) {
            details.innerHTML = generateDetailsHTML(item, pricesSnapshot);
            attachDetailButtonListeners(details, item);
        }
    });
    return itemArticle;
}
function generateDetailsHTML(item, pricesSnapshot) {
    const prices = pricesSnapshot || goldPrices;
    const isUsdtContext = item.goldType === "ارز دیجیتال" && item.purchaseCurrency === "usdt";
    const purchaseUnit = isUsdtContext ? "تتر (USDT)" : "تومان";
    const formatNumberFunc = isUsdtContext ? formatterUSDT : (val) => formatterPrice(Math.round(val));

    let purchaseDetailsHTML = "", breakdownHTML = "", soldPriceHTML = "";

    if (item.goldType === "ارز") {
        purchaseDetailsHTML = `<table class="history-item-breakdown"><caption>مشخصات خرید</caption><tbody><tr><td>نوع دارایی:</td><td>ارز (${item.currencyName})</td></tr><tr><td>مقدار:</td><td>${formatterPrice(item.amount)}</td></tr><tr><td>قیمت خرید هر واحد:</td><td>${formatNumberFunc(item.basePriceUsed)} تومان</td></tr></tbody></table>`;
    } else if (item.goldType === "سکه") {
        purchaseDetailsHTML = `<table class="history-item-breakdown"><caption>مشخصات خرید</caption><tbody><tr><td>نوع دارایی:</td><td>سکه (${item.coinName})</td></tr><tr><td>تعداد:</td><td>${formatterPrice(item.amount)}</td></tr><tr><td>قیمت خرید هر عدد:</td><td>${formatNumberFunc(item.basePriceUsed)} تومان</td></tr></tbody></table>`;
    } else if (item.goldType === "نقره") {
        purchaseDetailsHTML = `<table class="history-item-breakdown"><caption>مشخصات خرید</caption><tbody><tr><td>نوع دارایی:</td><td>نقره</td></tr><tr><td>وزن:</td><td>${item.weight} گرم</td></tr><tr><td>قیمت خرید هر گرم:</td><td>${formatNumberFunc(item.basePriceUsed)} تومان</td></tr></tbody></table>`;
    } else if (item.goldType === "صندوق طلا") {
        purchaseDetailsHTML = `<table class="history-item-breakdown"><caption>مشخصات خرید</caption><tbody><tr><td>نوع دارایی:</td><td>صندوق طلا (${item.fundName})</td></tr><tr><td>تعداد واحد:</td><td>${formatterPrice(item.amount)}</td></tr><tr><td>قیمت خرید هر واحد:</td><td>${formatNumberFunc(item.basePriceUsed)} تومان</td></tr></tbody></table>`;
    } else if (item.goldType === "ارز دیجیتال") {
        purchaseDetailsHTML = `<table class="history-item-breakdown"><caption>مشخصات خرید</caption><tbody><tr><td>نوع دارایی:</td><td>ارز دیجیتال (${item.cryptoName})</td></tr><tr><td>مقدار:</td><td>${formatterPrice(item.amount)}</td></tr><tr><td>قیمت خرید هر واحد:</td><td>${formatNumberFunc(item.basePriceUsed)} ${purchaseUnit}</td></tr></tbody></table>`;
    } else {
        purchaseDetailsHTML = `<table class="history-item-breakdown"><caption>مشخصات خرید</caption><tbody><tr><td>نوع طلا:</td><td>${item.goldType}</td></tr><tr><td>وزن:</td><td>${item.weight} گرم</td></tr><tr><td>عیار:</td><td>${item.carat}</td></tr><tr><td>قیمت مبنا (هر گرم ۱۸ عیار):</td><td>${formatNumberFunc(item.basePriceUsed)} تومان</td></tr></tbody></table>`;
    }

    let totalPurchaseValueDisplay;
    if (isUsdtContext) {
        totalPurchaseValueDisplay = `${formatNumberFunc(item.basePriceUsed * item.amount)} ${purchaseUnit}`;
    } else {
        const totalPurchaseValue = item.finalValue || item.finalValueToman;
        totalPurchaseValueDisplay = `${formatNumberFunc(totalPurchaseValue)} ${purchaseUnit}`;
    }

    if (item.status === "sold") {
        const sellDate = new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.sellDate));
        const totalSellValue = item.sellPrice * (item.amount || item.weight);

        const finalPL = isUsdtContext ? item.finalProfitLossInPurchaseUnit : item.finalProfitLoss;
        const threshold = isUsdtContext ? 0.01 : 1;
        const finalPLClass = finalPL > threshold ? "profit" : finalPL < -threshold ? "loss" : "neutral";

        const finalPLDisplay = `<span style="direction: ltr; display: inline-block; unicode-bidi: embed;">${formatNumberFunc(finalPL)}</span> <span style="font-size: 0.9em; opacity: 0.8;">${purchaseUnit}</span>`;

        soldPriceHTML = `<tr><td>ارزش فروش:</td><td>${formatNumberFunc(totalSellValue)} ${purchaseUnit}</td></tr>
                         <tr><td>قیمت واحد فروش:</td><td>${formatNumberFunc(item.sellPrice)} ${purchaseUnit}</td></tr>
                         <tr><td>تاریخ فروش:</td><td>${sellDate}</td></tr>
                         <tr class="final-row" style="border-top: 1px solid var(--border-color);">
                            <td>سود/زیان نهایی:</td>
                            <td class="pl-value ${finalPLClass}">${finalPLDisplay}</td>
                         </tr>`;
    }

    if (item.status !== "sold") {
        const profitLoss = calculateProfitLoss(item, prices);
        const currentValue = getCurrentValue(item, prices);

        let currentValueDisplay = "نامشخص";
        if (currentValue > 0) {
            currentValueDisplay = isUsdtContext
                ? `${formatterUSDT(currentValue)} USDT`
                : `${formatterPrice(Math.round(currentValue))} تومان`;
        }

        const plClass = profitLoss === null
            ? "neutral"
            : (profitLoss > (isUsdtContext ? 0.01 : 1)
                ? "profit"
                : profitLoss < (isUsdtContext ? -0.01 : -1)
                    ? "loss"
                    : "neutral");

        const profitLossDisplay = profitLoss === null
            ? "نامشخص"
            : `<span style="direction: ltr; display: inline-block; unicode-bidi: embed;">${formatNumberFunc(profitLoss)}</span> <span style="font-size: 0.9em; opacity: 0.8;">${purchaseUnit}</span>`;

        const profitLossRow = `<tr class="final-row" style="border-top: 1px solid var(--border-color);">
    <td>سود/زیان:</td>
    <!-- اضافه کردن data-detailed-pl برای شناسایی و آپدیت بعدی -->
    <td class="pl-value ${plClass}" data-detailed-pl>${profitLossDisplay}</td>
</tr>`;

        breakdownHTML = `<table class="history-item-breakdown" style="margin-top: 1rem;"><caption>تحلیل سود و زیان</caption><tbody><tr><td>ارزش کل خرید:</td><td>${totalPurchaseValueDisplay}</td></tr><tr><td>ارزش فعلی:</td><td data-current-value>${currentValueDisplay}</td></tr>${profitLossRow}</tbody></table>`;

    } else {
        breakdownHTML = `<table class="history-item-breakdown" style="margin-top: 1rem;"><caption>تحلیل سود و زیان</caption><tbody><tr><td>ارزش کل خرید:</td><td>${totalPurchaseValueDisplay}</td></tr>${soldPriceHTML}</tbody></table>`;
    }

    const footerButtons = item.status !== "sold"
        ? `<button class="modal-button secondary reuse-btn" aria-label="استفاده مجدد">استفاده مجدد</button><button class="modal-button primary sell-btn" aria-label="فروش">فروش</button><button class="modal-button danger delete-btn" aria-label="حذف سفارش">حذف</button>`
        : `<button class="modal-button danger delete-btn" aria-label="حذف سفارش">حذف</button>`;

    return `${purchaseDetailsHTML}${breakdownHTML}<div class="history-item-footer">${footerButtons}</div>`;
}
function attachDetailButtonListeners(detailsContainer, item) {
    detailsContainer
        .querySelector(".edit-btn")
        ?.addEventListener("click", (e) => {
            e.stopPropagation();
            openAssetFormModal(item);
        });
    detailsContainer
        .querySelector(".sell-btn")
        ?.addEventListener("click", (e) => {
            e.stopPropagation();
            showSellModal(item);
        });
    detailsContainer
        .querySelector(".delete-btn")
        .addEventListener("click", (e) => {
            e.stopPropagation();
            showConfirmationModal(
                "آیا از حذف این سفارش مطمئن هستید؟ این عمل غیرقابل بازگشت است.",
                () => deleteHistoryItem(item.id),
                "حذف",
                "danger",
            );
        });
}
async function sellHistoryItem(id, finalProfitLossInPurchaseUnit, sellPrice) {
    const itemRef = currentUser
        ? db.collection("orders").doc(currentUser.uid).collection("items").doc(id)
        : null;
    let finalProfitLossInToman;

    try {
        const allOrders = window.currentPortfolioData || [];
        const itemToSell = allOrders.find((item) => item.id === id);

        if (itemToSell && itemToSell.purchaseCurrency === "usdt") {
            const usdtPrice = goldPrices["تتر/USDT"]?.price;
            if (!usdtPrice) {
                showToast(
                    "خطا در تبدیل سود/زیان به تومان. قیمت تتر در دسترس نیست.",
                    "error",
                );
                return;
            }
            finalProfitLossInToman = finalProfitLossInPurchaseUnit * usdtPrice;
        } else {
            finalProfitLossInToman = finalProfitLossInPurchaseUnit;
        }

        const updateData = {
            status: "sold",
            finalProfitLoss: finalProfitLossInToman,
            finalProfitLossInPurchaseUnit: finalProfitLossInPurchaseUnit,
            sellPrice,
            sellDate: new Date().toISOString(),
        };

        if (itemRef) {
            await itemRef.update(updateData);
        } else {
            let h = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST)) || [];
            const itemIndex = h.findIndex(
                (item) => item.date === id || item.id === id,
            );
            if (itemIndex > -1) {
                h[itemIndex] = { ...h[itemIndex], ...updateData };
                localStorage.setItem(HISTORY_KEY_GUEST, JSON.stringify(h));
            }
            loadPortfolio(true);
        }
        showToast("آیتم با موفقیت فروخته شد.", "success");
    } catch (error) {
        console.error("Error selling item: ", error);
        showToast("خطا در فروش آیتم.", "error");
    }
}
async function deleteHistoryItem(id) {
    const itemElement = document.querySelector(`.history-item[data-id="${id}"]`);
    if (itemElement) itemElement.classList.add("is-deleting");
    if (navigator.vibrate) {
        navigator.vibrate(100);
    }
    try {
        if (currentUser) {
            await db
                .collection("orders")
                .doc(currentUser.uid)
                .collection("items")
                .doc(id)
                .delete();
        } else {
            let h = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST)) || [];
            localStorage.setItem(
                HISTORY_KEY_GUEST,
                JSON.stringify(h.filter((item) => item.id !== id && item.date !== id)),
            );
            loadPortfolio(true);
        }
        showToast("سفارش حذف شد.");
    } catch (error) {
        console.error("Error deleting item: ", error);
        showToast("خطا در حذف سفارش.", "error");
        if (itemElement) itemElement.classList.remove("is-deleting");
    }
}
function calculateAndDisplayTotalProfitLoss(history, isInitialLoad = false, pricesSnapshot) {
    const prices = pricesSnapshot || goldPrices;
    const container = document.getElementById("total-profit-loss-container");

    if (!container) return;

    const tomanAssets = history.filter(item => item.purchaseCurrency !== 'usdt');
    const usdtAssets = history.filter(item => item.purchaseCurrency === 'usdt');

    const hasActiveTomanAssets = tomanAssets.some(item => item.status === 'active');
    const hasSoldTomanAssets = tomanAssets.some(item => item.status === 'sold');
    const shouldShowTomanSection = hasActiveTomanAssets || hasSoldTomanAssets;
    const hasUsdtAssets = usdtAssets.length > 0;

    if (!shouldShowTomanSection && !hasUsdtAssets) {
        container.innerHTML = '<div class="history-empty-state"><p>سبد دارایی شما خالی است.</p></div>';
        return;
    }

    const createStatCard = (label, selector, isHighlight = false) => `
        <div class="stat-card ${isHighlight ? 'highlight' : ''}">
            <span class="label">${label}</span>
            <span class="profit-loss-value neutral" ${selector}>...</span>
        </div>
    `;

    if (isInitialLoad || !container.querySelector('.pl-summary-section')) {
        container.innerHTML = "";

        if (shouldShowTomanSection) {
            container.insertAdjacentHTML('beforeend', `
                <div id="toman-pl-container" class="pl-summary-section">
                    <h4 style="font-size:0.9rem; margin-bottom:10px; opacity:0.8;">دارایی‌های تومانی</h4>
                    <div class="total-pl-grid">
                        ${createStatCard('ارزش کل دارایی', 'data-total-value-toman', true)}
                        ${createStatCard('سود/زیان تحقق نیافته', 'data-unrealized-pl-toman')}
                        ${createStatCard('بازدهی (ROI)', 'data-roi-toman')}
                        ${createStatCard('کل سرمایه‌گذاری', 'data-investment-toman')}
                        ${createStatCard('سود نهایی (فروخته شده)', 'data-realized-pl-toman')}
                    </div>
                </div>`);
        }
        if (hasUsdtAssets) {
            container.insertAdjacentHTML('beforeend', `
                <div id="usdt-pl-container" class="pl-summary-section" style="margin-top: 2rem;">
                    <h4 style="font-size:0.9rem;  margin-bottom:10px; opacity:0.8;">دارایی‌های دلاری (Tether)</h4>
                    <div class="total-pl-grid">
                        ${createStatCard('ارزش کل (USDT)', 'data-total-value-usdt', true)}
                        ${createStatCard('سود/زیان تحقق نیافته', 'data-unrealized-pl-usdt')}
                        ${createStatCard('بازدهی (ROI)', 'data-roi-usdt')}
                        ${createStatCard('کل سرمایه‌گذاری', 'data-investment-usdt')}
                        ${createStatCard('سود نهایی (فروخته شده)', 'data-realized-pl-usdt')}
                    </div>
                </div>`);
        }
    }

    if (shouldShowTomanSection) {
        const activeToman = tomanAssets.filter(item => item.status === 'active');
        const soldToman = tomanAssets.filter(item => item.status === 'sold');

        const totalValueToman = activeToman.reduce((acc, item) => acc + getCurrentValue(item, prices), 0);
        const investmentToman = activeToman.reduce((acc, item) => acc + (item.finalValue || 0), 0);
        const unrealizedPlToman = totalValueToman - investmentToman;
        const realizedPlToman = soldToman.reduce((acc, item) => acc + (item.finalProfitLoss || 0), 0);
        const roiToman = investmentToman > 0 ? (unrealizedPlToman / investmentToman) * 100 : 0;

        updateValueElement("[data-total-value-toman]", lastTotalValueToman || 0, totalValueToman, { purchaseCurrency: 'toman' });
        updateValueElement("[data-investment-toman]", lastInvestmentToman || 0, investmentToman, { purchaseCurrency: 'toman' });
        updateValueElement("[data-unrealized-pl-toman]", lastCurrentPortfolioPL || 0, unrealizedPlToman, { purchaseCurrency: 'toman' });
        updateValueElement("[data-realized-pl-toman]", lastRealizedPlToman || 0, realizedPlToman, { purchaseCurrency: 'toman' });
        updateValueElement("[data-roi-toman]", lastRoiToman || 0, roiToman, { isPercentage: true });

        lastTotalValueToman = totalValueToman;
        lastInvestmentToman = investmentToman;
        lastCurrentPortfolioPL = unrealizedPlToman;
        lastRealizedPlToman = realizedPlToman;
        lastRoiToman = roiToman;
    }

    if (hasUsdtAssets) {
        const activeUsdt = usdtAssets.filter(item => item.status === 'active');
        const soldUsdt = usdtAssets.filter(item => item.status === 'sold');

        const totalValueUsdt = activeUsdt.reduce((acc, item) => acc + getCurrentValue(item, prices), 0);
        const investmentUsdt = activeUsdt.reduce((acc, item) => acc + (item.basePriceUsed * item.amount), 0);
        const unrealizedPlUsdt = totalValueUsdt - investmentUsdt;
        const realizedPlUsdt = soldUsdt.reduce((acc, item) => acc + (item.finalProfitLossInPurchaseUnit || 0), 0);
        const roiUsdt = investmentUsdt > 0 ? (unrealizedPlUsdt / investmentUsdt) * 100 : 0;

        updateValueElement("[data-total-value-usdt]", lastTotalValueUsdt || 0, totalValueUsdt, { purchaseCurrency: 'usdt' });
        updateValueElement("[data-investment-usdt]", lastInvestmentUsdt || 0, investmentUsdt, { purchaseCurrency: 'usdt' });
        updateValueElement("[data-unrealized-pl-usdt]", lastUnrealizedPlUsdt || 0, unrealizedPlUsdt, { purchaseCurrency: 'usdt' });
        updateValueElement("[data-realized-pl-usdt]", lastRealizedPlUsdt || 0, realizedPlUsdt, { purchaseCurrency: 'usdt' });
        updateValueElement("[data-roi-usdt]", lastRoiUsdt || 0, roiUsdt, { isPercentage: true, purchaseCurrency: 'usdt' });

        lastTotalValueUsdt = totalValueUsdt;
        lastInvestmentUsdt = investmentUsdt;
        lastUnrealizedPlUsdt = unrealizedPlUsdt;
        lastRealizedPlUsdt = realizedPlUsdt;
        lastRoiUsdt = roiUsdt;
    }
}
function updateValueElement(selector, start, end, options) {
    const el = document.querySelector(selector);
    if (el) {
        animateCounter(el, start, end, false, true, options);
    }
}
function showPortfolioSkeletons() {
    totalProfitLossContainer.innerHTML = `<div class="skeleton-summary-loader"><div class="total-profit-loss-display"><div class="skeleton skeleton-text" style="width: 60%; height: 0.9rem;"></div><div class="skeleton skeleton-text" style="width: 80%; height: 1.5rem; margin-top: 0.5rem;"></div></div><div class="total-profit-loss-display"><div class="skeleton skeleton-text" style="width: 50%; height: 0.9rem;"></div><div class="skeleton skeleton-text" style="width: 70%; height: 1.5rem; margin-top: 0.5rem;"></div></div></div>`;
    historyContainer.innerHTML = SKELETON_LOADER_HTML;
    soldHistoryContainer.innerHTML = SKELETON_LOADER_HTML;
    showMoreActiveBtn.classList.add("hidden");
    showMoreSoldBtn.classList.add("hidden");
}
function showConfirmationModal(
    message,
    onConfirm,
    confirmText = "حذف",
    buttonClass = "danger",
) {
    modalMessage.textContent = message;
    const newConfirmBtn = modalConfirmBtn.cloneNode(true);
    newConfirmBtn.textContent = confirmText;
    newConfirmBtn.className = `modal-button ${buttonClass}`;
    const confirmAction = () => {
        onConfirm();
        hideConfirmationModal();
    };
    newConfirmBtn.addEventListener("click", confirmAction, { once: true });
    modalConfirmBtn.parentNode.replaceChild(newConfirmBtn, modalConfirmBtn);
    modalConfirmBtn = newConfirmBtn;
    confirmationModal.classList.remove("hidden");
}
function hideConfirmationModal() {
    confirmationModal.classList.add("hidden");
}
function updateSellModalGlider() {
    requestAnimationFrame(() => {
        const container = document.querySelector("#sell-options-container .tabs");
        if (!container) return;

        const glider = container.querySelector(".glider-small");
        const liveRadio = document.getElementById('sell-option-live');
        const manualRadio = document.getElementById('sell-option-manual');
        const liveLabel = document.querySelector('label[for="sell-option-live"]');
        const manualLabel = document.querySelector('label[for="sell-option-manual"]');

        if (!glider || !liveRadio || !manualRadio || !liveLabel || !manualLabel) return;

        const isMobileView = window.matchMedia("(max-width: 480px)").matches;

        if (isMobileView) {
            const activeLabel = liveRadio.checked ? liveLabel : manualLabel;
            const containerPaddingTop = parseFloat(window.getComputedStyle(container).paddingTop);
            const transformY = activeLabel.offsetTop - containerPaddingTop;
            glider.style.width = `${activeLabel.offsetWidth}px`;
            glider.style.height = `${activeLabel.offsetHeight}px`;
            glider.style.transform = `translateY(${transformY}px)`;
        } else {
            if (manualRadio.checked) {
                glider.style.width = `${manualLabel.offsetWidth}px`;
                const liveRect = liveLabel.getBoundingClientRect();
                const manualRect = manualLabel.getBoundingClientRect();
                const containerRect = container.getBoundingClientRect();
                const transformX = manualRect.left - containerRect.left - (glider.offsetLeft - container.scrollLeft);
                glider.style.transform = `translateX(${transformX}px)`;
            } else {
                glider.style.width = `${liveLabel.offsetWidth}px`;
                glider.style.transform = `translateX(0px)`;
            }
        }
    });
}
function showSellModal(item) {
    const itemNameEl = sellModal.querySelector("#sell-modal-item-name");
    const livePriceSpan = sellModal.querySelector("#sell-modal-live-price");
    const manualPriceGroup = sellModal.querySelector("#sell-manual-price-group");
    const manualPriceInput = sellModal.querySelector("#sell-manual-price");
    const manualPriceLabel = sellModal.querySelector("#sell-manual-price-label");
    const plValueSpan = sellModal.querySelector("#sell-modal-pl-value");
    const confirmBtn = sellModal.querySelector("#sell-modal-confirm-btn");
    const cancelBtn = sellModal.querySelector("#sell-modal-cancel-btn");
    const radioLive = sellModal.querySelector("#sell-option-live");
    const radioManual = sellModal.querySelector("#sell-option-manual");
    sellModalCurrentItemId = item.id;
    let livePrice = 0;
    let unit = "تومان";
    let purchaseValue = item.finalValue;
    let calculateSellPL;

    switch (item.goldType) {
        case "ارز دیجیتال":
            itemNameEl.textContent = `${formatterPrice(item.amount)} ${item.cryptoName}`;
            const cryptoData = goldPrices[item.cryptoName];

            if (item.purchaseCurrency === "usdt") {
                unit = "USDT";
                livePrice = cryptoData ? cryptoData.price : 0;
                purchaseValue = item.basePriceUsed * item.amount;
                manualPriceLabel.textContent = `قیمت هر واحد (${unit})`;
            } else {
                unit = "تومان";
                manualPriceLabel.textContent = `قیمت هر واحد (${unit})`;
                let cryptoInfo = CRYPTO_INFO[item.cryptoName];
                if (!cryptoInfo) cryptoInfo = selectedCustomCoin || {};

                if (cryptoInfo && cryptoInfo.source === "binance") {
                    const usdtPrice = goldPrices["تتر/USDT"]?.price;
                    livePrice = cryptoData && usdtPrice ? cryptoData.price * usdtPrice : 0;
                } else {
                    livePrice = cryptoData ? cryptoData.price : 0;
                }
            }
            break;
        case "ارز":
            itemNameEl.textContent = `${formatterPrice(item.amount)} ${item.currencyName}`;
            manualPriceLabel.textContent = `قیمت هر ${item.currencyName}`;
            const currencyData = goldPrices[item.currencyName];
            livePrice = currencyData ? currencyData.price : 0;
            break;
        case "سکه":
            itemNameEl.textContent = `${formatterPrice(item.amount)} عدد ${item.coinName}`;
            manualPriceLabel.textContent = `قیمت هر عدد ${item.coinName}`;
            const coinData = goldPrices[item.coinName];
            livePrice = coinData ? coinData.price : 0;
            break;
        case "نقره":
            itemNameEl.textContent = `${item.weight} گرم نقره`;
            manualPriceLabel.textContent = `قیمت هر گرم نقره`;
            const silverData = goldPrices["نقره"];
            livePrice = silverData ? silverData.price : 0;
            break;
        case "صندوق طلا":
            itemNameEl.textContent = `${formatterPrice(item.amount)} واحد ${item.fundName}`;
            manualPriceLabel.textContent = `قیمت هر واحد`;
            const fundData = goldPrices[item.fundName];
            livePrice = fundData ? fundData.price : 0;
            break;
        default:
            itemNameEl.textContent = `${item.weight} گرم طلای ${item.goldType}`;
            manualPriceLabel.textContent = `قیمت هر گرم ۱۸ عیار`;
            livePrice = item.goldType === "دست دوم"
                ? goldPrices["طلای دست دوم"]?.price || 0
                : goldPrices["طلای 18 عیار"]?.price || 0;
            break;
    }

    livePriceSpan.textContent = `${unit === "USDT" ? formatterUSDT(livePrice) : formatterPrice(Math.round(livePrice))} ${unit}`;

    calculateSellPL = (sellPrice) => {
        if (!sellPrice || isNaN(sellPrice) || sellPrice <= 0) {
            plValueSpan.textContent = "-";
            plValueSpan.className = "profit-loss-value neutral";
            confirmBtn.disabled = true;
            return null;
        }

        const currentTotalValue = sellPrice * (item.amount || item.weight);
        const finalPL = currentTotalValue - purchaseValue;

        const formatFunc = unit === "USDT"
            ? formatterUSDT
            : (val) => formatterPrice(Math.round(val));

        const threshold = unit === "USDT" ? 0.01 : 1;

        plValueSpan.textContent = `${formatFunc(finalPL)} ${unit}`;
        plValueSpan.className = `profit-loss-value ${finalPL > threshold ? "profit" : finalPL < -threshold ? "loss" : "neutral"}`;

        confirmBtn.disabled = false;
        return finalPL;
    };

    manualPriceInput.value = "";
    radioLive.checked = true;
    manualPriceGroup.classList.add("hidden");
    calculateSellPL(livePrice);

    const updateModalUI = () => {
        if (radioLive.checked) {
            manualPriceGroup.classList.add("hidden");
            calculateSellPL(livePrice);
        } else {
            manualPriceGroup.classList.remove("hidden");
            calculateSellPL(parseFloat(cleanNumber(manualPriceInput.value)));
        }
        updateSellModalGlider();
    };

    manualPriceInput.addEventListener("input", () => {
        formatNumberInput(manualPriceInput);
        updateModalUI();
    });
    radioLive.removeEventListener("change", updateModalUI);
    radioManual.removeEventListener("change", updateModalUI);
    radioLive.addEventListener("change", updateModalUI);
    radioManual.addEventListener("change", updateModalUI);
 
const confirmSellAction = () => {
    triggerHaptic(20); 

     let finalSellPrice = 0;

    if (radioLive.checked) {
       
        if (item.goldType === "ارز دیجیتال") {
             const cryptoData = goldPrices[item.cryptoName];
             if (item.purchaseCurrency === "usdt") {
                 finalSellPrice = cryptoData ? cryptoData.price : 0;
             } else {
                  let cryptoInfo = CRYPTO_INFO[item.cryptoName] || selectedCustomCoin || {};
                 if (cryptoInfo && cryptoInfo.source === "binance") {
                     const usdtPrice = goldPrices["تتر/USDT"]?.price;
                     finalSellPrice = cryptoData && usdtPrice ? cryptoData.price * usdtPrice : 0;
                 } else {
                     finalSellPrice = cryptoData ? cryptoData.price : 0;
                 }
             }
        } else if (item.goldType === "ارز") {
             finalSellPrice = goldPrices[item.currencyName]?.price || 0;
        } else if (item.goldType === "سکه") {
             finalSellPrice = goldPrices[item.coinName]?.price || 0;
        } else if (item.goldType === "نقره") {
             finalSellPrice = goldPrices["نقره"]?.price || 0;
        } else if (item.goldType === "صندوق طلا") {
             finalSellPrice = goldPrices[item.fundName]?.price || 0;
        } else {
             finalSellPrice = item.goldType === "دست دوم"
                 ? goldPrices["طلای دست دوم"]?.price || 0
                 : goldPrices["طلای 18 عیار"]?.price || 0;
        }

    } else {
        finalSellPrice = parseFloat(cleanNumber(manualPriceInput.value));
    }

    if (!finalSellPrice || isNaN(finalSellPrice) || finalSellPrice <= 0) {
        showToast("قیمت فروش نامعتبر است.", "error");
        return;
    }

     let purchaseValueForCalc = item.finalValue;
    if (item.goldType === "ارز دیجیتال" && item.purchaseCurrency === "usdt") {
        purchaseValueForCalc = item.basePriceUsed * item.amount;
    }
    
    const currentTotalValue = finalSellPrice * (item.amount || item.weight);
    const finalPL = currentTotalValue - purchaseValueForCalc;

    sellHistoryItem(item.id, finalPL, finalSellPrice);

    hideSellModal();
};
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    newConfirmBtn.addEventListener("click", confirmSellAction, { once: true });

    const newCancelBtn = cancelBtn.cloneNode(true);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
    newCancelBtn.addEventListener("click", () => {
        hideSellModal();
    }, { once: true });

    sellModal.classList.remove("hidden");

    setTimeout(updateSellModalGlider, 0);
}
function hideSellModal() {
    sellModalCurrentItemId = null;
    sellModal.classList.add("hidden");
}
function switchCalculatorMode(mode) {
    const modes = ["auto", "manual", "converter"];
    modes.forEach((m) => {
        const panel =
            document.getElementById(`${m}-price-calculator`) ||
            document.getElementById("unit-converter");
        if (panel) panel.classList.toggle("hidden", m !== mode);
    });
    resultDiv.classList.toggle("hidden", mode === "converter");
    if (mode === "auto") {
        updateFormVisibility("auto");
        validateForm(autoCalcForm, autoCalcButton, false);
    }
    if (mode === "manual") {
        updateFormVisibility("manual");
        validateForm(manualCalcForm, manualCalcButton, false);
    }
    if (mode === "converter") handleConversion();
}
function updateFormVisibility(mode) {
    const goldType = document.querySelector(
        `input[name="gold-type-${mode}-tabs"]:checked`,
    ).value;
    const caratSelectGroup = document.getElementById(
        `carat-select-group-${mode}`,
    );
    caratSelectGroup.classList.toggle("hidden", goldType === "آب‌شده");
    caratSelectGroup.classList.toggle("carat-locked", goldType === "دست دوم");
    if (goldType === "دست دوم") {
        const carat18Radio = document.getElementById(`carat-${mode}-750`);
        if (carat18Radio) carat18Radio.checked = true;
    }
    document
        .getElementById(`commission-group-${mode}`)
        .classList.toggle("hidden", goldType !== "نو/زینتی");
    document
        .getElementById(`profit-group-${mode}`)
        .classList.toggle("hidden", goldType === "آب‌شده");
    document
        .getElementById(`tax-group-${mode}`)
        .classList.toggle("hidden", goldType === "آب‌شده");
    document
        .getElementById(`carat-input-group-${mode}`)
        .classList.toggle("hidden", goldType !== "آب‌شده");
    if (mode === "manual") updateManualPriceHelper();
}
function updateThemeIcons(theme) {
    if (sunIcon && moonIcon) {
        sunIcon.classList.toggle("hidden", theme === "dark");
        moonIcon.classList.toggle("hidden", theme === "light");
    }
}
function setupParticleAnimation() {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let particlesArray;
    function setCanvasSize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2.5 + 1;
            this.speedX = Math.random() * 0.8 - 0.4;
            this.speedY = Math.random() * 0.8 - 0.4;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x > canvas.width + 5) this.x = -5;
            if (this.x < -5) this.x = canvas.width + 5;
            if (this.y > canvas.height + 5) this.y = -5;
            if (this.y < -5) this.y = canvas.height + 5;
        }
        draw() {
            ctx.beginPath();
            const g = ctx.createRadialGradient(
                this.x,
                this.y,
                0,
                this.x,
                this.y,
                this.size,
            );
            g.addColorStop(0, "rgba(212, 175, 55, 0.8)");
            g.addColorStop(1, "rgba(212, 175, 55, 0)");
            ctx.fillStyle = g;
            ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    function initParticles() {
        setCanvasSize();
        particlesArray = [];
        const n = (canvas.height * canvas.width) / 9000;
        for (let i = 0; i < n; i++) particlesArray.push(new Particle());
    }
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesArray.forEach((p) => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }
    initParticles();
    animateParticles();
    window.addEventListener("resize", () => {
        clearTimeout(window.resizedFinished);
        window.resizedFinished = setTimeout(initParticles, 150);
    });
}
function validateSingleInput(input, showRequiredError = false) {
    const value = cleanNumber(input.value);
    const errorElement = document.getElementById(input.id + "-error");
    let errorMessage = "";
    const isOptional =
        input.closest(".form-group.hidden") ||
        ["commission", "profit", "tax"].some((id) => input.id.includes(id));
    let isValid = true;
    if (value.trim() === "" && !isOptional) {
        if (showRequiredError) errorMessage = "این فیلد الزامی است.";
        isValid = false;
    } else if (value.trim() !== "" && !/^\d*[\.\,]?\d*$/.test(value)) {
        errorMessage = "لطفا فقط از اعداد استفاده کنید.";
        isValid = false;
    } else if (value.trim() !== "") {
        const numValue = parseFloat(value.replace(/,/g, "."));
        if (numValue < 0) {
            errorMessage = "مقدار نمی‌تواند منفی باشد.";
            isValid = false;
        } else if (numValue === 0 && !isOptional) {
            errorMessage = "مقدار باید بزرگتر از صفر باشد.";
            isValid = false;
        } else if (
            input.id.includes("carat") &&
            (numValue > 1000 || numValue < 1)
        ) {
            errorMessage = "عیار باید بین ۱ تا ۱۰۰۰ باشد.";
            isValid = false;
        } else if (input.id.includes("weight") && numValue > 10000) {
            errorMessage = "وزن بیش از حد زیاد است.";
            isValid = false;
        }
    }
    input.classList.toggle("input-error", !!errorMessage);
    if (errorElement) errorElement.textContent = errorMessage;
    return isValid;
}
function validateForm(form, button, showRequiredError = false) {
    const inputs = form.querySelectorAll(".calc-input");
    let isFormValid = true;
    inputs.forEach((input) => {
        if (
            !input.closest(".form-group.hidden") &&
            !validateSingleInput(input, showRequiredError)
        )
            isFormValid = false;
    });
    if (button) button.disabled = !isFormValid;
    return isFormValid;
}
function clearForm(form, button, resultElement) {
    const inputs = form.querySelectorAll('input[type="tel"]');
    inputs.forEach((input) => {
        input.value = "";
        input.classList.remove("input-error");
        const errorElement = document.getElementById(input.id + "-error");
        if (errorElement) errorElement.textContent = "";
    });
    resultElement.innerHTML =
        "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
    validateForm(form, button, false);
}
function getFormValues(mode) {
    const goldType = document.querySelector(
        `input[name="gold-type-${mode}-tabs"]:checked`,
    ).value;
    let carat = 0;
    if (goldType === "دست دوم") {
        carat = 750;
    } else if (goldType === "آب‌شده") {
        carat =
            parseFloat(cleanNumber(document.getElementById(`carat-${mode}`).value)) ||
            0;
    } else {
        const radio = document.querySelector(
            `input[name="carat-${mode}-tabs"]:checked`,
        );
        carat = radio ? parseFloat(radio.value) : 0;
    }
    return {
        goldType,
        weight:
            parseFloat(
                cleanNumber(document.getElementById(`weight-${mode}`).value),
            ) || 0,
        carat,
        commission:
            parseFloat(
                cleanNumber(document.getElementById(`commission-${mode}`).value),
            ) || 0,
        profit:
            parseFloat(
                cleanNumber(document.getElementById(`profit-${mode}`).value),
            ) || 0,
        tax:
            parseFloat(cleanNumber(document.getElementById(`tax-${mode}`).value)) ||
            0,
    };
}
function calculate(values, basePrice, isAuto) {
    if (!basePrice || basePrice <= 0) {
        resultDiv.innerHTML =
            '<p class="error">قیمت پایه نامعتبر است. لطفاً لحظاتی بعد دوباره تلاش کنید.</p>';
        return;
    }
    if (!isValidInput(values.weight, values.carat)) {
        resultDiv.innerHTML =
            '<p class="error">لطفا وزن و عیار معتبر وارد کنید.</p>';
        return;
    }
        analytics.logEvent('calculate_gold', { gold_type: values.goldType, weight: values.weight });

    let baseValue = 0,
        wageAmount = 0,
        profitAmount = 0,
        taxAmount = 0,
        finalValue = 0;
    baseValue = values.weight * (basePrice / 750) * values.carat;
    if (values.goldType === "نو/زینتی") {
        wageAmount = baseValue * (values.commission / 100);
        profitAmount = (baseValue + wageAmount) * (values.profit / 100);
        taxAmount = (wageAmount + profitAmount) * (values.tax / 100);
    } else if (values.goldType === "دست دوم") {
        profitAmount = baseValue * (values.profit / 100);
        taxAmount = profitAmount * (values.tax / 100);
    }
    finalValue = baseValue + wageAmount + profitAmount + taxAmount;
    let priceDescription = "مبنای هر گرم ۱۸ عیار";
    if (values.goldType === "دست دوم") {
        priceDescription = "قیمت هر گرم دست دوم";
    }
    const calcType = `با قیمت ${isAuto ? "لحظه‌ای" : "دستی"} (${priceDescription}: ${formatterPrice(basePrice)} تومان)`;
    lastCalculationResult = {
        ...values,
        baseValue,
        wageAmount,
        profitAmount,
        taxAmount,
        finalValue,
        basePriceUsed: basePrice,
    };
    resultDiv.innerHTML = createResultTable(lastCalculationResult, calcType);
}
function calculateAuto(showErrors = false) {
    if (validateForm(autoCalcForm, autoCalcButton, showErrors)) {
        const values = getFormValues("auto");
        const basePrice =
            values.goldType === "دست دوم"
                ? goldPrices["طلای دست دوم"]?.price
                : goldPrices["طلای 18 عیار"]?.price;
        calculate(values, basePrice, true);
    }
}
function calculateManual(showErrors = false) {
    if (validateForm(manualCalcForm, manualCalcButton, showErrors)) {
        let manualPrice = parseFloat(
            cleanNumber(document.getElementById("price-manual").value),
        );
        const selectedCaratRadio = document.querySelector(
            'input[name="carat-manual-tabs"]:checked',
        );
        const goldType = document.querySelector(
            'input[name="gold-type-manual-tabs"]:checked',
        )?.value;
        if (
            goldType !== "آب‌شده" &&
            selectedCaratRadio &&
            selectedCaratRadio.value === "999"
        ) {
            manualPrice = manualPrice * (750 / 999);
        }
        calculate(getFormValues("manual"), manualPrice, false);
    }
}
function createResultTable(data, calcType) {
    let tableHTML = `<p style="font-size: 0.875rem; color: var(--text-light-color); text-align:center;">${calcType}</p><table style="width: 100%;" class="result-table"><tbody><tr><td>ارزش خام طلا</td><td>${formatterPrice(data.baseValue.toFixed(0))} تومان</td></tr>`;
    if (data.goldType === "آب‌شده") {
        const equivalentWeight750 = (data.weight * data.carat) / 750;
        tableHTML += `<tr><td>معادل طلای ۱۸ عیار</td><td>${formatterPrice(equivalentWeight750.toFixed(6))} گرم</td></tr>`;
    }
    if (data.goldType === "نو/زینتی") {
        tableHTML += `<tr><td>+ اجرت ساخت (${data.commission || 0}٪)</td><td>${formatterPrice(data.wageAmount.toFixed(0))} تومان</td></tr>`;
    }
    if (data.goldType !== "آب‌شده") {
        tableHTML += `<tr><td>+ سود فروشنده (${data.profit || 0}٪)</td><td>${formatterPrice(data.profitAmount.toFixed(0))} تومان</td></tr><tr><td>+ مالیات (${data.tax || 0}٪)</td><td>${formatterPrice(data.taxAmount.toFixed(0))} تومان</td></tr>`;
    }
    tableHTML += `<tr class="final-row"><td>مبلغ نهایی</td><td><b data-final-value>0</b> <b>تومان</b></td></tr></tbody></table><button id="add-to-portfolio-btn">افزودن به سبد دارایی</button>`;
    setTimeout(() => {
        const finalValueElement = resultDiv.querySelector("[data-final-value]");
        if (finalValueElement)
            animateCounter(finalValueElement, 0, data.finalValue);
    }, 0);
    return tableHTML;
}
function animateCounter(element, start, end, isItemPl = false, isTotalPl = false, options = {}) {
    const { isPercentage = false, purchaseCurrency = 'toman' } = options;
    const isUsdt = purchaseCurrency === 'usdt';

    const threshold = isUsdt || isPercentage ? 0.01 : 1;
    if (Math.abs(end) < threshold) end = 0;

    const formatFunc = (val) => {
        const absValue = Math.abs(val);
        if (isPercentage || isUsdt) {
            return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(absValue);
        }
        return new Intl.NumberFormat("fa-IR").format(Math.round(absValue));
    };

    const unitText = isPercentage ? "٪" : (isUsdt ? " USDT" : " تومان");
    const unitHtml = isTotalPl ? `<span class="unit-small">${unitText}</span>` : ` ${unitText}`;

    const updateDisplay = (currentVal) => {
        const plClass = currentVal > threshold ? "profit" : currentVal < -threshold ? "loss" : "neutral";
        const sign = currentVal < -threshold ? "−" : (currentVal > threshold && isPercentage ? "+" : "");

        if (isTotalPl) {
            element.className = `profit-loss-value ${plClass}`;
            element.innerHTML = `${formatFunc(currentVal)}${sign}${unitHtml}`;
        } else if (isItemPl) {
            const content = `${formatFunc(currentVal)}${sign}${unitText}`;
            const plIcon = plClass === "profit"
                ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 14l5-5 5 5z"/></svg>'
                : plClass === "loss"
                    ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>'
                    : "";
            if (element.parentElement) element.parentElement.className = `history-item-pl ${plClass}`;
            element.innerHTML = `${plIcon} ${content}`;
        } else {
            element.innerHTML = formatterPrice(Math.round(currentVal));
        }
    };
    if (Math.abs(start - end) < threshold) {
        updateDisplay(end);
        return;
    }

    let startTimestamp = null;
    const duration = 800;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = progress * (end - start) + start;
        updateDisplay(current);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            updateDisplay(end);
        }
    };
    window.requestAnimationFrame(step);
}
const SCRAPE_MAP = {

    'geram18': 'طلای 18 عیار',
    'geram24': 'طلای 24 عیار',
    'gold_mini_size': 'طلای دست دوم',
    'mesghal': 'مثقال طلا',

    'silver_999': 'نقره',

    'sekee': 'سکه امامی',
    'sekeb': 'سکه بهار آزادی',
    'nim': 'نیم سکه',
    'rob': 'ربع سکه',
    'gerami': 'سکه گرمی',
};
Object.values(CURRENCY_INFO).forEach(currency => {
    SCRAPE_MAP[currency.slug] = currency.name;
});
Object.values(GOLD_FUNDS_INFO).forEach(fund => {
    SCRAPE_MAP[fund.slug] = fund.name;
});
Object.values(CURRENCY_INFO).forEach(currency => {
    SCRAPE_MAP[currency.slug] = currency.name;
});
function setupWallexWebSocket() {
    const socket = new WebSocket("wss://api.wallex.ir/ws");

    socket.onopen = () => {
        socket.send(JSON.stringify(["subscribe", { channel: "all@price" }]));
    };

    socket.onmessage = (event) => {
        try {
            const msg = JSON.parse(event.data);
            if (msg === "ping") {
                socket.send("pong");
                return;
            }
            if (Array.isArray(msg) && msg[0] === 'all@price' && msg[1]?.symbol === "USDTTMN") {
                const data = msg[1];
                const newPrice = parseFloat(data.price);
                const changePercent = parseFloat(data["24h_ch"]);
                if (isNaN(newPrice)) return;

                const priceData = {
                    price: newPrice,
                    changeAmount: newPrice - newPrice / (1 + changePercent / 100),
                    changePercent: changePercent.toFixed(2),
                    direction: changePercent > 0 ? "high" : changePercent < 0 ? "low" : "eq",
                    source: 'Wallex'
                };

                updatePriceData('تتر/USDT', priceData);

                const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');
                if (selectedRadio && selectedRadio.id === 'crypto-usdt') {
                    updateCryptoUI();
                }
            }
        } catch (err) {
            console.error("❌ Error parsing Wallex message:", err);
        }
    };

    socket.onclose = () => {
        setTimeout(setupWallexWebSocket, 5000);
    };

    socket.onerror = (err) => {
        console.error("⚠️ Wallex WebSocket error:", err);
        socket.close();
    };
}
async function handleFetchError(isInitialLoad) {
    console.error("Failed to fetch live prices from the primary source.");


    const refreshBtn = document.querySelector(".update-status .refresh-btn.is-loading");
    if (refreshBtn) {
        refreshBtn.classList.remove("is-loading");
    }


    clearTimeout(retryTimeout);
    clearInterval(priceUpdateInterval);
    clearInterval(countdownInterval);
    clearInterval(retryCountdownInterval);

    showToast("خطا در به‌روزرسانی قیمت‌ها. ممکن است داده‌ها قدیمی باشند.", "warning");

    const cachedData = JSON.parse(localStorage.getItem(CACHED_PRICES_KEY));
    if (cachedData && cachedData.prices) {
        lastUpdateTime = new Date(cachedData.timestamp);
        displayUpdateStatus(true);
    }

    startErrorRetryCountdown();
}
function startErrorRetryCountdown() {
    let secondsRemaining = RETRY_INTERVAL / 1000;
    displayUpdateStatus(
        false,
        `خطا. تلاش مجدد تا <span id="retry-countdown" class="countdown-timer">${secondsRemaining}</span> ثانیه...`,
    );
    retryCountdownInterval = setInterval(() => {
        secondsRemaining--;
        const countdownElement = document.getElementById("retry-countdown");
        if (countdownElement) countdownElement.textContent = secondsRemaining;
        if (secondsRemaining <= 0) {
            clearInterval(retryCountdownInterval);
            fetchPricesByScraping(false);
        }
    }, 1000);
}
function updatePortfolioPLValues() {
    if (!window.currentPortfolioData) {
        return;
    }

    const pricesSnapshot = JSON.parse(JSON.stringify(goldPrices));

    document.querySelectorAll("#history-container .history-item[data-id], #sold-history-container .history-item[data-id]").forEach((itemEl) => {
        const itemId = itemEl.dataset.id;
        const itemData = window.currentPortfolioData.find(d => d.id === itemId);
         if (!itemData || itemData.status !== 'active') return;

        const newPL = calculateProfitLoss(itemData, pricesSnapshot);
        const currentValue = getCurrentValue(itemData, pricesSnapshot);

        if (newPL === null) return;

         const plContainer = itemEl.querySelector("[data-pl-container]");
        const plValueEl = itemEl.querySelector("[data-pl-value]");

        if (plContainer && plValueEl) {
            const oldPL = parseFloat(plContainer.dataset.plNumeric);
            const isUsdt = itemData.goldType === "ارز دیجیتال" && itemData.purchaseCurrency === "usdt";
            const threshold = isUsdt ? 0.01 : 1;

             if (isNaN(oldPL) || Math.abs(oldPL - newPL) > threshold) {
                plContainer.dataset.plNumeric = newPL;
                animateCounter(plValueEl, oldPL || 0, newPL, true, false, itemData);
            }
        }
 
        const detailCurrentValEl = itemEl.querySelector('[data-current-value]');
        const detailPlEl = itemEl.querySelector('[data-detailed-pl]');

         if (detailCurrentValEl && detailPlEl) {
            const isUsdtContext = itemData.goldType === "ارز دیجیتال" && itemData.purchaseCurrency === "usdt";
            const purchaseUnit = isUsdtContext ? "تتر (USDT)" : "تومان";
            const formatNumberFunc = isUsdtContext ? formatterUSDT : (val) => formatterPrice(Math.round(val));

             let currentValueDisplay = "نامشخص";
            if (currentValue > 0) {
                currentValueDisplay = isUsdtContext
                    ? `${formatterUSDT(currentValue)} USDT`
                    : `${formatterPrice(Math.round(currentValue))} تومان`;
            }
            if (detailCurrentValEl.textContent !== currentValueDisplay) {
                detailCurrentValEl.textContent = currentValueDisplay;
            }
 
            const plClass = newPL > (isUsdtContext ? 0.01 : 1) 
                ? "profit" 
                : newPL < (isUsdtContext ? -0.01 : -1) 
                    ? "loss" 
                    : "neutral";
            
             const newPlHtml = `<span style="direction: ltr; display: inline-block; unicode-bidi: embed;">${formatNumberFunc(newPL)}</span> <span style="font-size: 0.9em; opacity: 0.8;">${purchaseUnit}</span>`;
            
             detailPlEl.className = `pl-value ${plClass}`; 
            detailPlEl.innerHTML = newPlHtml; 
        }
    });
    updateSellModalIfOpen(); 

    calculateAndDisplayTotalProfitLoss(window.currentPortfolioData, false, pricesSnapshot);
}
function displayUpdateStatus(isCached = false, customMessage = "") {
    const container = document.getElementById("update-status-container");
    if (!container) return;

    if (!container.querySelector(".update-status")) {
        container.innerHTML = `
            <div class="update-status">
                <button onclick="window.refreshPrices(true)" class="refresh-btn" title="دریافت قیمت جدید">
                    <svg class="refresh-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path></svg>
                </button>
                <div class="time-text" id="time-text-container">
                    <span id="update-datetime-wrapper"></span>
                    <span id="countdown-timer" class="countdown-timer"></span>
                </div>
            </div>`;
    }

    const dateTimeWrapper = document.getElementById("update-datetime-wrapper");
    const timeTextContainer = document.getElementById("time-text-container");
    if (!dateTimeWrapper || !timeTextContainer) return;

    if (customMessage) {
        timeTextContainer.innerHTML = `<span class="stale-prices">${customMessage}</span>`;
    } else if (lastUpdateTime) {
        const timeFormatted = new Intl.DateTimeFormat("fa-IR", {
            dateStyle: "medium",
            timeStyle: "short",
        }).format(lastUpdateTime);
        const newFullText = `آخرین بروزرسانی ${timeFormatted}${isCached ? " (ذخیره شده)" : ""}`;

        if (dateTimeWrapper.textContent !== newFullText) {
            dateTimeWrapper.textContent = newFullText;
            dateTimeWrapper.classList.add("text-updated-animation");
            dateTimeWrapper.addEventListener(
                "animationend",
                () => {
                    dateTimeWrapper.classList.remove("text-updated-animation");
                },
                { once: true },
            );
        }
    }
}
window.refreshPrices = function (isUserInitiated = false) {
    if (isUserInitiated) {
        if (isRefreshDisabled) {
            showToast("لطفاً ۱۰ ثانیه صبر کنید.", "warning");
            return;
        }
        isRefreshDisabled = true;
        const refreshBtn = document.querySelector(".update-status .refresh-btn");
        if (refreshBtn) {
            refreshBtn.disabled = true;
            refreshBtn.classList.add("is-loading");
        }
        setTimeout(() => {
            isRefreshDisabled = false;
            if (refreshBtn) refreshBtn.disabled = false;
        }, 10000);
    }
    lastCurrentPortfolioPL = null;
    lastTotalPortfolioPL = null;
    fetchPricesByScraping(false);
};
function startPriceUpdateCycle() {
    clearInterval(priceUpdateInterval);
    clearInterval(countdownInterval);

    priceUpdateInterval = setInterval(
        () => window.refreshPrices(false),
        REFRESH_INTERVAL,
    );

    let countdown = REFRESH_INTERVAL;
    const timerElement = document.getElementById("countdown-timer");

    const updateCountdown = () => {
        if (!timerElement) {
            clearInterval(countdownInterval);
            return;
        }
        countdown -= 1000;
        const minutes = Math.floor(countdown / 60000);
        const seconds = Math.floor((countdown % 60000) / 1000);

        timerElement.textContent = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

        if (countdown <= 0) {
            countdown = REFRESH_INTERVAL;
        }
    };
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
}
function setupCurrencyCalculator() {
    document
        .querySelectorAll(
            'input[name="currency-tabs"], input[name="price-mode-tabs"]',
        )
        .forEach((radio) => radio.addEventListener("change", updateCurrencyUI));
    [currencyAmountInput, currencyManualPriceInput].forEach((input) => {
        input.addEventListener("input", () => {
            if (input === currencyManualPriceInput) formatNumberInput(input);
            validateCurrencyForm(false);
        });
    });
    calculateCurrencyBtn.addEventListener("click", () =>
        calculateAndSaveCurrency(true),
    );
    updateCurrencyUI();
}
function updateCurrencyUI() {
    const selectedRadio = document.querySelector('input[name="currency-tabs"]:checked');
    if (!selectedRadio) return;

    const isCustom = selectedRadio.id === 'currency-custom';
    const selectedCurrencyName = isCustom && selectedCustomCurrency ? selectedCustomCurrency.name : selectedRadio.value;

    const priceMode = document.querySelector(
        'input[name="price-mode-tabs"]:checked',
    ).value;
    currencyAmountLabel.textContent = `مقدار (${selectedCurrencyName})`;
    const isManual = priceMode === "manual";
    calculateCurrencyBtn.textContent = isManual
        ? "محاسبه با قیمت دستی"
        : "محاسبه با قیمت لحظه‌ای";
    currencyManualPriceGroup.classList.toggle("hidden", !isManual);
    currencyLivePriceDisplay.classList.toggle("is-invisible", isManual);
    if (!isManual) {
        const livePriceData = goldPrices[selectedCurrencyName];
        livePriceValueSpan.textContent = livePriceData
            ? formatterPrice(livePriceData.price)
            : "نامشخص";
    } else {
        updateCurrencyManualPriceHelper();
    }
    validateCurrencyForm(false);
}
function validateCurrencyForm(showRequiredError = true) {
    let isFormValid = true;
    if (!validateSingleInput(currencyAmountInput, showRequiredError))
        isFormValid = false;

    const priceMode = document.querySelector('input[name="price-mode-tabs"]:checked').value;

    if (priceMode === "manual") {
        if (!validateSingleInput(currencyManualPriceInput, showRequiredError))
            isFormValid = false;
    } else {
        const selectedRadio = document.querySelector('input[name="currency-tabs"]:checked');
        const currencyName = selectedRadio.id === 'currency-custom'
            ? selectedCustomCurrency?.name
            : selectedRadio.value;
        if (!currencyName || !goldPrices[currencyName])
            isFormValid = false;
    }
    calculateCurrencyBtn.disabled = !isFormValid;
    return isFormValid;
}
function clearCurrencyForm() {
    currencyAmountInput.value = "";
    currencyManualPriceInput.value = "";
    currencyResultDiv.innerHTML =
        "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
    validateCurrencyForm(false);
}
function setupCoinCalculator() {
    document.querySelectorAll('input[name="coin-tabs"], input[name="coin-price-mode-tabs"]').forEach(radio => radio.addEventListener("change", updateCoinUI));
    [document.getElementById('coin-amount'), document.getElementById('coin-manual-price')].forEach(input => {
        input.addEventListener("input", () => {
            if (input.id === 'coin-manual-price') formatNumberInput(input);
            validateCoinForm(false);
        });
    });
    updateCoinUI();
}
function updateCoinUI() {
    const selectedCoinName = document.querySelector('input[name="coin-tabs"]:checked').value;
    const priceMode = document.querySelector('input[name="coin-price-mode-tabs"]:checked').value;
    document.getElementById('coin-amount-label').textContent = `تعداد (${selectedCoinName})`;
    const isManual = priceMode === "manual";
    document.getElementById('calculate-coin-btn').textContent = isManual ? "محاسبه با قیمت دستی" : "محاسبه با قیمت لحظه‌ای";
    document.getElementById('coin-manual-price-group').classList.toggle("hidden", !isManual);
    document.getElementById('coin-live-price-display').classList.toggle("is-invisible", isManual);
    if (!isManual) {
        const livePriceData = goldPrices[selectedCoinName];
        document.getElementById('coin-live-price-value').textContent = livePriceData ? formatterPrice(livePriceData.price) : "نامشخص";
    } else {
        const livePriceData = goldPrices[selectedCoinName];
        const helper = document.getElementById('manual-coin-price-helper');
        if (livePriceData?.price) {
            document.getElementById('current-live-coin-price').textContent = formatterPrice(livePriceData.price);
            helper.classList.remove('hidden');
        } else {
            helper.classList.add('hidden');
        }
    }
    validateCoinForm(false);
}
function validateCoinForm(showRequiredError = true) {
    let isFormValid = true;
    if (!validateSingleInput(document.getElementById('coin-amount'), showRequiredError)) isFormValid = false;
    const priceMode = document.querySelector('input[name="coin-price-mode-tabs"]:checked').value;
    if (priceMode === "manual") {
        if (!validateSingleInput(document.getElementById('coin-manual-price'), showRequiredError)) isFormValid = false;
    } else {
        if (!goldPrices[document.querySelector('input[name="coin-tabs"]:checked').value]) isFormValid = false;
    }
    document.getElementById('calculate-coin-btn').disabled = !isFormValid;
    return isFormValid;
}
function clearCoinForm() {
    document.getElementById('coin-amount').value = "";
    document.getElementById('coin-manual-price').value = "";
    document.getElementById('coin-result').innerHTML = "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
    validateCoinForm(false);
}
function calculateAndSaveCoin(showErrors = true) {
    if (!validateCoinForm(showErrors)) return;
    const coinName = document.querySelector('input[name="coin-tabs"]:checked').value;
    const priceMode = document.querySelector('input[name="coin-price-mode-tabs"]:checked').value;
    const amount = parseFloat(cleanNumber(document.getElementById('coin-amount').value));
    let price = 0;
    if (priceMode === "manual") {
        price = parseFloat(cleanNumber(document.getElementById('coin-manual-price').value));
    } else {
        price = goldPrices[coinName]?.price || 0;
    }
    if (!amount || amount <= 0 || !price || price <= 0) {
        document.getElementById('coin-result').innerHTML = '<p class="error">مقدار و قیمت باید معتبر باشند.</p>';
        return;
    }
      analytics.logEvent('calculate_coin', { coin_name: coinName, amount: amount });
    const finalValue = amount * price;
    lastCalculationResult = { goldType: "سکه", coinName, amount, basePriceUsed: price, finalValue };
    let resultHTML = `<p>${formatterPrice(amount)} عدد ${coinName} = <b>${formatterPrice(finalValue)}</b> <b>تومان</b></p><button id="add-to-portfolio-btn">افزودن به سبد دارایی</button>`;
    document.getElementById('coin-result').innerHTML = resultHTML;
}
function setupSilverCalculator() {
    document.querySelectorAll('input[name="silver-price-mode-tabs"]').forEach(radio => radio.addEventListener("change", updateSilverUI));
    [document.getElementById('silver-weight'), document.getElementById('silver-manual-price')].forEach(input => {
        input.addEventListener("input", () => {
            if (input.id === 'silver-manual-price') formatNumberInput(input);
            validateSilverForm(false);
        });
    });
    updateSilverUI();
}
function updateSilverUI() {
    const priceMode = document.querySelector('input[name="silver-price-mode-tabs"]:checked').value;
    const isManual = priceMode === "manual";
    document.getElementById('calculate-silver-btn').textContent = isManual ? "محاسبه با قیمت دستی" : "محاسبه با قیمت لحظه‌ای";
    document.getElementById('silver-manual-price-group').classList.toggle("hidden", !isManual);
    document.getElementById('silver-live-price-display').classList.toggle("is-invisible", isManual);
    if (!isManual) {
        const livePriceData = goldPrices["نقره"];
        document.getElementById('silver-live-price-value').textContent = livePriceData ? formatterPrice(livePriceData.price) : "نامشخص";
    } else {
        const livePriceData = goldPrices["نقره"];
        const helper = document.getElementById('manual-silver-price-helper');
        if (livePriceData?.price) {
            document.getElementById('current-live-silver-price').textContent = formatterPrice(livePriceData.price);
            helper.classList.remove('hidden');
        } else {
            helper.classList.add('hidden');
        }
    }
    validateSilverForm(false);
}
function validateSilverForm(showRequiredError = true) {
    let isFormValid = true;
    if (!validateSingleInput(document.getElementById('silver-weight'), showRequiredError)) isFormValid = false;
    const priceMode = document.querySelector('input[name="silver-price-mode-tabs"]:checked').value;
    if (priceMode === "manual") {
        if (!validateSingleInput(document.getElementById('silver-manual-price'), showRequiredError)) isFormValid = false;
    } else {
        if (!goldPrices["نقره"]) isFormValid = false;
    }
    document.getElementById('calculate-silver-btn').disabled = !isFormValid;
    return isFormValid;
}
function clearSilverForm() {
    document.getElementById('silver-weight').value = "";
    document.getElementById('silver-manual-price').value = "";
    document.getElementById('silver-result').innerHTML = "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
    validateSilverForm(false);
}
function calculateAndSaveSilver(showErrors = true) {
    if (!validateSilverForm(showErrors)) return;
    const priceMode = document.querySelector('input[name="silver-price-mode-tabs"]:checked').value;
    const weight = parseFloat(cleanNumber(document.getElementById('silver-weight').value));
    let price = 0;
    if (priceMode === "manual") {
        price = parseFloat(cleanNumber(document.getElementById('silver-manual-price').value));
    } else {
        price = goldPrices["نقره"]?.price || 0;
    }
    if (!weight || weight <= 0 || !price || price <= 0) {
        document.getElementById('silver-result').innerHTML = '<p class="error">وزن و قیمت باید معتبر باشند.</p>';
        return;
    }
    const finalValue = weight * price;
    lastCalculationResult = { goldType: "نقره", weight, basePriceUsed: price, finalValue };
    let resultHTML = `<p>${formatterPrice(weight)} گرم نقره = <b>${formatterPrice(finalValue)}</b> <b>تومان</b></p><button id="add-to-portfolio-btn">افزودن به سبد دارایی</button>`;
    document.getElementById('silver-result').innerHTML = resultHTML;
}
function setupGoldFundsCalculator() {
    document
        .querySelectorAll(
            'input[name="gold-funds-tabs"], input[name="gold-funds-price-mode-tabs"]',
        )
        .forEach((radio) => radio.addEventListener("change", updateGoldFundsUI));
    [goldFundsAmountInput, goldFundsManualPriceInput].forEach((input) => {
        input.addEventListener("input", () => {
            if (input === goldFundsManualPriceInput) formatNumberInput(input);
            validateGoldFundsForm(false);
        });
    });
    updateGoldFundsUI();
}
function updateGoldFundsUI() {
    const selectedRadio = document.querySelector('input[name="gold-funds-tabs"]:checked');
    if (!selectedRadio) return;

    const isCustom = selectedRadio.id === 'fund-custom';
    const selectedFundName = isCustom && selectedCustomGoldFund ? selectedCustomGoldFund.name : selectedRadio.value;
    const fundInfo = GOLD_FUNDS_INFO[selectedFundName];

    if (!fundInfo) return;

    const priceMode = document.querySelector('input[name="gold-funds-price-mode-tabs"]:checked').value;
    goldFundsAmountLabel.textContent = `تعداد واحد (${fundInfo.shortName})`;

    const isManual = priceMode === "manual";
    calculateGoldFundsBtn.textContent = isManual ? "محاسبه با قیمت دستی" : "محاسبه با قیمت لحظه‌ای";
    goldFundsManualPriceGroup.classList.toggle("hidden", !isManual);
    goldFundsLivePriceDisplay.classList.toggle("is-invisible", isManual);

    if (!isManual) {
        const livePriceData = goldPrices[selectedFundName];
        goldFundsLivePriceValueSpan.textContent = livePriceData ? formatterPrice(livePriceData.price) : "نامشخص";
    } else {
        updateGoldFundsManualPriceHelper();
    }
    validateGoldFundsForm(false);
}
function validateGoldFundsForm(showRequiredError = true) {
    let isFormValid = true;
    if (!validateSingleInput(goldFundsAmountInput, showRequiredError))
        isFormValid = false;
    const priceMode = document.querySelector(
        'input[name="gold-funds-price-mode-tabs"]:checked',
    ).value;
    if (priceMode === "manual") {
        if (!validateSingleInput(goldFundsManualPriceInput, showRequiredError))
            isFormValid = false;
    } else {
        if (
            !goldPrices[
            document.querySelector('input[name="gold-funds-tabs"]:checked').value
            ]
        )
            isFormValid = false;
    }
    calculateGoldFundsBtn.disabled = !isFormValid;
    return isFormValid;
}
function clearGoldFundsForm() {
    goldFundsAmountInput.value = "";
    goldFundsManualPriceInput.value = "";
    goldFundsResultDiv.innerHTML =
        "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
    validateGoldFundsForm(false);
}
function calculateAndSaveGoldFunds(showErrors = true) {
    if (!validateGoldFundsForm(showErrors)) return;
    const fundName = document.querySelector(
        'input[name="gold-funds-tabs"]:checked',
    ).value;
    const priceMode = document.querySelector(
        'input[name="gold-funds-price-mode-tabs"]:checked',
    ).value;
    const amount = parseFloat(cleanNumber(goldFundsAmountInput.value));
    let price = 0;
    if (priceMode === "manual") {
        price = parseFloat(cleanNumber(goldFundsManualPriceInput.value));
    } else {
        price = goldPrices[fundName]?.price || 0;
    }
    if (!amount || amount <= 0 || !price || price <= 0) {
        goldFundsResultDiv.innerHTML =
            '<p class="error">مقدار و قیمت باید معتبر باشند.</p>';
        return;
    }
        analytics.logEvent('calculate_fund', { fund_name: fundName, amount: amount });

    const finalValue = amount * price;
    lastCalculationResult = {
        goldType: "صندوق طلا",
        fundName,
        amount,
        basePriceUsed: price,
        finalValue,
    };
    let resultHTML = `<p>${formatterPrice(amount)} واحد ${GOLD_FUNDS_INFO[fundName].shortName} = <b data-final-value>0</b> <b>تومان</b></p><button id="add-to-portfolio-btn">افزودن به سبد دارایی</button>`;
    goldFundsResultDiv.innerHTML = resultHTML;
    setTimeout(() => {
        const finalValueElement =
            goldFundsResultDiv.querySelector("[data-final-value]");
        if (finalValueElement) animateCounter(finalValueElement, 0, finalValue);
    }, 0);
}
function setupCryptoCalculator() {
    document.querySelectorAll('input[name="crypto-tabs"], input[name="crypto-price-mode-tabs"], input[name="crypto-base-tabs"]').forEach(radio => {
        radio.addEventListener('change', updateCryptoUI);
    });
    [cryptoAmountInput, cryptoManualPriceInput].forEach(input => {
        input.addEventListener('input', () => {
            if (input === cryptoManualPriceInput) formatNumberInput(input);
            validateCryptoForm(false);
        });
    });
    updateCryptoUI();
}
function updateCryptoUI() {
    const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');
    if (!selectedRadio) return;


    let cryptoKey;
    let cryptoInfo;
    const tetherKey = 'تتر/USDT';

    if (selectedRadio.id === 'crypto-custom') {
        cryptoInfo = selectedCustomCoin;
        cryptoKey = selectedCustomCoin ? selectedCustomCoin.name : null;
    } else {
        const entry = Object.entries(CRYPTO_INFO).find(([key, info]) => info.name === selectedRadio.value);
        if (entry) {
            cryptoKey = entry[0];
            cryptoInfo = entry[1];
        }
    }

    if (!cryptoInfo) {
        updateCryptoPriceSourceDisplay(null);
        return;
    }


    const isTetherSelected = cryptoInfo.id === "tether";
    const priceMode = document.querySelector('input[name="crypto-price-mode-tabs"]:checked').value;
    const basePriceGroup = document.getElementById('crypto-base-price-group');
    const isManual = priceMode === 'manual';


    const livePriceData = goldPrices[cryptoKey];
    const cryptoLivePriceDisplay = document.getElementById('crypto-live-price-display');

    const skeletonHTML = `<p>قیمت لحظه‌ای: <b id="crypto-live-price-value"><span class="skeleton skeleton-text" style="width: 120px; display: inline-block; height: 1.2rem; vertical-align: middle;"></span></b> <span style="font-size: 0.85rem; color: #95a5a6;">(منبع: <span id="crypto-price-source"><span class="skeleton skeleton-text" style="width: 50px; display: inline-block; height: 1rem; vertical-align: middle;"></span></span>)</span></p>`;

    basePriceGroup.classList.toggle('hidden', isTetherSelected);

    if (livePriceData?.price) {
        cryptoLivePriceDisplay.classList.remove('is-invisible');
        let displayPrice = '';
        let sourceName = isTetherSelected ? 'Wallex' : (livePriceData.source || null);

        if (isTetherSelected) {
            displayPrice = `${formatterPrice(livePriceData.price)} تومان`;
        } else {
            const baseCurrency = document.querySelector('input[name="crypto-base-tabs"]:checked').value;
            if (baseCurrency === 'toman') {
                const usdtPrice = goldPrices[tetherKey]?.price;
                displayPrice = usdtPrice ? `${formatterPrice(Math.round(livePriceData.price * usdtPrice))} تومان` : 'نامشخص';
            } else {
                displayPrice = `${formatterUSDT(livePriceData.price)} USDT`;
            }
        }

        cryptoLivePriceDisplay.innerHTML = `<p>قیمت لحظه‌ای: <b id="crypto-live-price-value">${displayPrice}</b> <span style="font-size: 0.85rem; color: #95a5a6;">(منبع: <span id="crypto-price-source">${sourceName || 'نامشخص'}</span>)</span></p>`;
        updateCryptoPriceSourceDisplay(sourceName);
    } else if (!isManual) {
        cryptoLivePriceDisplay.classList.remove('is-invisible');
        cryptoLivePriceDisplay.innerHTML = skeletonHTML;
    } else {
        cryptoLivePriceDisplay.classList.add('is-invisible');
    }

    cryptoAmountLabel.textContent = `مقدار (${cryptoInfo.symbol})`;
    document.querySelector('#crypto-manual-price-group .label').textContent = isTetherSelected ? 'قیمت هر واحد (تومان)' : 'قیمت هر واحد';
    calculateCryptoBtn.textContent = isManual ? 'محاسبه با قیمت دستی' : 'محاسبه با قیمت لحظه‌ای';
    cryptoManualPriceGroup.classList.toggle('hidden', !isManual);

    if (isManual) {
        updateCryptoManualPriceHelper();
    }

    validateCryptoForm(false);
}
function validateCryptoForm(showRequiredError = true) {
    let isFormValid = true;
    const amountInput = cryptoAmountInput;
    const manualPriceInput = cryptoManualPriceInput;
    const calculateBtn = calculateCryptoBtn;

    const amount = parseFloat(cleanNumber(amountInput.value)) || 0;
    const priceMode = document.querySelector('input[name="crypto-price-mode-tabs"]:checked').value;
    const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');

    let selectedCryptoKey = null;
    if (selectedRadio) {
        if (selectedRadio.id === 'crypto-usdt') {
            selectedCryptoKey = 'تتر/USDT';
        } else if (selectedRadio.id === 'crypto-btc') {
            selectedCryptoKey = 'Bitcoin';
        } else if (selectedRadio.id === 'crypto-eth') {
            selectedCryptoKey = 'Ethereum';
        } else if (selectedRadio.id === 'crypto-custom') {
            selectedCryptoKey = selectedCustomCoin?.name;
        }
    }

    if (!validateSingleInput(amountInput, showRequiredError)) {
        isFormValid = false;
    }

    if (priceMode === "manual") {
        if (!validateSingleInput(manualPriceInput, showRequiredError)) {
            isFormValid = false;
        }
    } else {
        if (!selectedCryptoKey || !goldPrices[selectedCryptoKey]?.price) {
            isFormValid = false;
        }
    }

    calculateBtn.disabled = !isFormValid;
    return isFormValid;
}
function clearCryptoForm() {
    cryptoAmountInput.value = "";
    cryptoManualPriceInput.value = "";
    cryptoResultDiv.innerHTML =
        "<p>برای مشاهده نتیجه، اطلاعات را وارد کرده و روی دکمه محاسبه کلیک کنید.</p>";
    validateCryptoForm(false);
}
function calculateAndSaveCrypto(showErrors = true) {
    if (!validateCryptoForm(showErrors)) return;

    const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');
    if (!selectedRadio) return;

    let cryptoKey;
    let cryptoInfo;

    if (selectedRadio.id === 'crypto-custom') {
        cryptoInfo = selectedCustomCoin;
        cryptoKey = selectedCustomCoin ? selectedCustomCoin.name : null;
    } else {
        const entry = Object.entries(CRYPTO_INFO).find(([k, info]) => info.name === selectedRadio.value);
        if (entry) {
            cryptoKey = entry[0];
            cryptoInfo = entry[1];
        }
    }

    if (!cryptoInfo) {
        showToast("اطلاعات ارز انتخاب شده معتبر نیست.", "error");
        return;
    }

    const isTetherSelected = cryptoInfo.id === "tether";
    const priceMode = document.querySelector('input[name="crypto-price-mode-tabs"]:checked').value;
    const amount = parseFloat(cleanNumber(cryptoAmountInput.value));
    let price = 0;
    let purchaseUnit = 'toman';

    if (isTetherSelected) {
        if (priceMode === "manual") {
            price = parseFloat(cleanNumber(cryptoManualPriceInput.value));
        } else {
            price = goldPrices[cryptoKey]?.price || 0;
        }
    } else {
        const baseCurrency = document.querySelector('input[name="crypto-base-tabs"]:checked').value;
        purchaseUnit = (baseCurrency === 'usdt') ? 'usdt' : 'toman';

        if (priceMode === "manual") {
            price = parseFloat(cleanNumber(cryptoManualPriceInput.value));
        } else {
            const livePriceData = goldPrices[cryptoKey];
            if (!livePriceData?.price) {
                showToast("قیمت لحظه‌ای برای این ارز در دسترس نیست.", "error");
                return;
            }
            if (baseCurrency === 'toman') {
                const usdtPrice = goldPrices['تتر/USDT']?.price;
                if (!usdtPrice) {
                    showToast("قیمت تتر برای تبدیل در دسترس نیست.", "error");
                    return;
                }
                price = livePriceData.price * usdtPrice;
            } else {
                price = livePriceData.price;
            }
        }
    }

    if (!amount || amount <= 0 || !price || price <= 0) {
        cryptoResultDiv.innerHTML = '<p class="error">مقدار و قیمت وارد شده باید معتبر باشند.</p>';
        return;
    }
analytics.logEvent('calculate_crypto', { crypto_name: cryptoInfo.name, amount: amount });
    const finalValue = amount * price;

    lastCalculationResult = {
        goldType: "ارز دیجیتال",
        cryptoName: cryptoInfo.name,
        cryptoSymbol: cryptoInfo.symbol,
        cryptoId: cryptoInfo.id,
        amount,
        basePriceUsed: price,
        finalValue: finalValue,
        purchaseCurrency: purchaseUnit,
    };

    const formattedAmount = formatterPrice(amount);
    const displaySymbol = (cryptoInfo.symbol || '').toUpperCase();
    const formattedValue = purchaseUnit === 'usdt' ? formatterUSDT(finalValue) : formatterPrice(Math.round(finalValue));
    const displayUnit = purchaseUnit === 'usdt' ? 'USDT' : 'تومان';

    let resultHTML = `<p>${formattedAmount} ${displaySymbol} = <b>${formattedValue}</b> <b>${displayUnit}</b></p>`;
    resultHTML += `<button id="add-to-portfolio-btn">افزودن به سبد دارایی</button>`;
    cryptoResultDiv.innerHTML = resultHTML;
}
function calculateAndSaveCurrency(showErrors = true) {
    if (!validateCurrencyForm(showErrors)) return;

    const selectedRadio = document.querySelector('input[name="currency-tabs"]:checked');
    const isCustom = selectedRadio.id === 'currency-custom';
    const currencyName = isCustom && selectedCustomCurrency ? selectedCustomCurrency.name : selectedRadio.value;

    const priceMode = document.querySelector('input[name="price-mode-tabs"]:checked').value;
    const amount = parseFloat(cleanNumber(currencyAmountInput.value));

    let price = 0;
    if (priceMode === "manual") {
        price = parseFloat(cleanNumber(currencyManualPriceInput.value));
    } else {
        price = goldPrices[currencyName]?.price || 0;
    }

    if (!amount || amount <= 0 || !price || price <= 0) {
        currencyResultDiv.innerHTML = '<p class="error">مقدار و قیمت باید معتبر باشند.</p>';
        return;
    }
analytics.logEvent('calculate_currency', { currency_name: currencyName, amount: amount });
    const finalValue = amount * price;

    lastCalculationResult = {
        goldType: "ارز",
        currencyName,
        amount,
        basePriceUsed: price,
        finalValue,
    };

    let resultHTML = `<p>${formatterPrice(amount)} ${currencyName} = <b data-final-value>${formatterPrice(Math.round(finalValue))}</b> <b>تومان</b></p><button id="add-to-portfolio-btn">افزودن به سبد دارایی</button>`;
    currencyResultDiv.innerHTML = resultHTML;
}
function handleConversion() {
    const value = parseFloat(cleanNumber(converterValueInput.value)) || 0;
    if (value <= 0) {
        converterResultDiv.innerHTML = `<p>نتیجه تبدیل در اینجا نمایش داده می‌شود.</p>`;
        return;
    }
    const fromUnitRadio = document.querySelector(
        'input[name="from-unit-tabs"]:checked',
    );
    const toUnitRadio = document.querySelector(
        'input[name="to-unit-tabs"]:checked',
    );
    if (!fromUnitRadio || !toUnitRadio) return;
    const result = convertUnits(value, fromUnitRadio.value, toUnitRadio.value);
    const fromLabel = document.querySelector(
        `label[for="${fromUnitRadio.id}"]`,
    ).textContent;
    const toLabel = document.querySelector(
        `label[for="${toUnitRadio.id}"]`,
    ).textContent;
    converterResultDiv.innerHTML = `<p>${formatterPrice(value)} ${fromLabel} = <br><b>${formatterPrice(result.toFixed(6))} ${toLabel}</b></p>`;
}
function convertUnits(value, from, to) {
    const purities = { 705: 0.705, 750: 0.75, 999: 0.999 };
    const [fromType, fromKarat] = from.split("_");
    const pureGoldGrams =
        fromType === "gram"
            ? value * purities[fromKarat]
            : value * MESGHAL_TO_GRAM * purities[fromKarat];
    const [toType, toKarat] = to.split("_");
    return toType === "gram"
        ? pureGoldGrams / purities[toKarat]
        : pureGoldGrams / purities[toKarat] / MESGHAL_TO_GRAM;
}
function formatNumberInput(input) {
    let value = input.value.replace(/[^0-9./-]/g, '');
    value = value.replace(/\//g, '.').replace(/،/g, '.');
    const dots = value.split('.').length - 1;
    if (dots > 1) {

        value = value.substring(0, value.lastIndexOf('.'));
    }

    let [integer, decimal] = value.split('.');

    if (integer) {
        const isNegative = integer.startsWith('-');
        let rawInteger = integer.replace('-', '');

        if (rawInteger) {
            rawInteger = rawInteger.replace(/,/g, '');
            rawInteger = new Intl.NumberFormat('en-US').format(rawInteger);
        }

        integer = (isNegative ? '-' : '') + rawInteger;
    }

    if (decimal !== undefined) {

        input.value = integer + "." + decimal;
    } else {
        input.value = integer;
    }
}
function cleanNumber(s) {
    if (!s) return "";

    return String(s)
        .replace(/,/g, "")
        .replace(/،/g, ".")
        .replace(/\//g, ".");
}
function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
function formatterPrice(p) {
    return p === null || typeof p === "undefined" || isNaN(p)
        ? "نامشخص"
        : new Intl.NumberFormat("fa-IR").format(p);
}
function formatterUSDT(p) {
    if (p === null || typeof p === "undefined" || isNaN(p)) return "نامشخص";
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(p);
}
function isValidInput(w, c) {
    return !isNaN(w) && !isNaN(c) && w > 0 && c <= 1000;
}
async function fetchBinanceSymbols() {
    if (binanceSymbols.size > 0) return;
    try {
        const response = await fetch(`${BINANCE_API_BASE}/exchangeInfo`);
        const data = await response.json();
        data.symbols.forEach(s => {
            if (s.quoteAsset === 'USDT' && s.status === 'TRADING') {
                binanceSymbols.add(s.baseAsset);
            }
        });
    } catch (error) {
        console.error("Error fetching Binance symbols:", error);
    }
}
function openCryptoSearchModal() {
    document.getElementById('crypto-search-modal').classList.remove('hidden');
    document.getElementById('crypto-search-input').focus();
    fetchBinanceSymbols();
}
function closeCryptoSearchModal() {
    document.getElementById('crypto-search-modal').classList.add('hidden');
}
async function handleCryptoSearchInput(event) {
    const query = event.target.value.trim().toLowerCase();
    const resultsList = document.getElementById('crypto-search-results');
    resultsList.innerHTML = '';
    if (query.length < 2) return;
    if (searchCache[query]) return renderCryptoSearchResults(searchCache[query]);

    try {
        const response = await fetch(`${COINGECKO_PROXY_URL}?query=${encodeURIComponent(query)}`);

        if (!response.ok) {
            throw new Error(`Proxy error: ${response.statusText}`);
        }

        const data = await response.json();

        searchCache[query] = data.coins;
        renderCryptoSearchResults(data.coins);
    } catch (error) {
        console.error("Coin search error:", error);
        resultsList.innerHTML = '<li>خطا در جستجو.</li>';
    }
}
function renderCryptoSearchResults(coins) {
    const resultsList = document.getElementById('crypto-search-results');
    resultsList.innerHTML = '';

    if (!coins || coins.length === 0) {
        resultsList.innerHTML = '<li>هیچ ارزی یافت نشد.</li>';
        return;
    }

    coins.slice(0, 10).forEach(coin => {
        const li = document.createElement('li');
        li.dataset.id = coin.id;
        li.dataset.name = coin.name;
        li.dataset.symbol = coin.symbol.toUpperCase();
        li.innerHTML = `<img src="${coin.thumb}" alt="${coin.name} logo"><span class="coin-name">${coin.name}</span><span class="coin-symbol">${coin.symbol.toUpperCase()}</span>`;
        resultsList.appendChild(li);
    });
}
function loadCustomCoin() {
    const saved = localStorage.getItem('selectedCustomCoin');
    if (saved) {
        selectedCustomCoin = JSON.parse(saved);
    }
}
function activateCustomCoinTab() {
    if (!selectedCustomCoin) return;

    const customInput = document.getElementById('crypto-custom');
    const customLabel = document.getElementById('custom-coin-label');

    if (customInput && customLabel) {
        let content = '';
        if (selectedCustomCoin.image) {
            content = `
                <img src="${selectedCustomCoin.image}" alt="${selectedCustomCoin.symbol}" style="width: 24px; height: 24px; border-radius: 50%; margin-left: 5px; vertical-align: middle;">
                ${selectedCustomCoin.symbol.toUpperCase()}
            `;
        } else {
            content = selectedCustomCoin.symbol.toUpperCase();
        }

        customLabel.innerHTML = content;
        customLabel.style.cursor = 'pointer';
        customLabel.style.opacity = '1';
        customLabel.title = selectedCustomCoin.name;

        customInput.value = selectedCustomCoin.name;
        customInput.disabled = false;
    }
}
async function handleCoinSelection(event) {
    const li = event.target.closest('li');
    if (!li || !li.dataset.id) return;


    const coinId = li.dataset.id;
    const coinName = li.dataset.name;
    const coinSymbol = li.dataset.symbol.toUpperCase();
    const coinImage = li.querySelector('img')?.src || '';


    closeCryptoSearchModal();
    showCryptoLoadingState();

    if (selectedCustomCoin) {
        closeCryptoStreams(selectedCustomCoin.symbol);
    }


    selectedCustomCoin = {
        id: coinId,
        name: coinName,
        symbol: coinSymbol,
        image: coinImage
    };

    localStorage.setItem('selectedCustomCoin', JSON.stringify(selectedCustomCoin));


    try {
        const marketRes = await fetch(`${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${coinId}`);
        const marketData = await marketRes.json();

        if (marketData && marketData[0]) {
            const priceInfo = marketData[0];
            const priceData = {
                price: priceInfo.current_price,
                changeAmount: priceInfo.price_change_24h || 0,
                changePercent: (priceInfo.price_change_percentage_24h || 0).toFixed(2),
                direction: (priceInfo.price_change_24h || 0) >= 0 ? "high" : "low",
            };
            updatePriceData(selectedCustomCoin.name, priceData, 'Coingecko');
        } else {
            throw new Error(`Market data not found for ${coinName}.`);
        }
    } catch (error) {
        console.error("Coin selection error:", error);
        showToast(error.message || "خطا در دریافت قیمت ارز دیجیتال", "error");
        resetCryptoSelectionUI();
        return;
    }

    activateCustomCoinTab();

    const customInput = document.getElementById('crypto-custom');
    if (customInput) {
        customInput.checked = true;
        customInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    connectToCryptoStream(selectedCustomCoin.name, selectedCustomCoin.symbol);
    showToast(`قیمت ${coinName} (${coinSymbol}) در حال دریافت...`, "success");
}
function openCurrencySearchModal() {
    document.getElementById('currency-search-modal').classList.remove('hidden');
    document.getElementById('currency-search-input').focus();
    renderCurrencySearchResults(Object.values(CURRENCY_INFO));
}
function closeCurrencySearchModal() {
    document.getElementById('currency-search-modal').classList.add('hidden');
}
function handleCurrencySearchInput(event) {
    const query = event.target.value.trim().toLowerCase();
    const allCurrencies = Object.values(CURRENCY_INFO);
    if (query.length < 1) {
        renderCurrencySearchResults(allCurrencies);
        return;
    }
    const filtered = allCurrencies.filter(currency =>
        currency.name.toLowerCase().includes(query) || currency.symbol.toLowerCase().includes(query)
    );
    renderCurrencySearchResults(filtered);
}
function renderCurrencySearchResults(currencies) {
    const resultsList = document.getElementById('currency-search-results');
    resultsList.innerHTML = '';
    if (!currencies || currencies.length === 0) {
        resultsList.innerHTML = '<li>هیچ ارزی یافت نشد.</li>';
        return;
    }
    currencies.forEach(currency => {
        const li = document.createElement('li');

        li.dataset.name = currency.name;
        li.dataset.slug = currency.slug;
        li.dataset.symbol = currency.symbol;
        li.dataset.countryCode = currency.countryCode || '';
        li.dataset.shortName = currency.shortName || currency.symbol;

        const flagImage = currency.countryCode
            ? `<img src="https://flagcdn.com/w80/${currency.countryCode.toLowerCase()}.png" alt="${currency.name}" style="width: 32px; height: 24px; margin-left: var(--spacing-3); border-radius: 4px;">`
            : `<div style="width: 32px; height: 24px; margin-left: var(--spacing-3);"></div>`;


        li.innerHTML = `${flagImage}<span class="coin-name">${currency.name}</span><span class="coin-symbol">${currency.symbol}</span>`;
        resultsList.appendChild(li);
    });
}

function handleCurrencySelection(event) {
    const li = event.target.closest('li');
    if (!li || !li.dataset.name) return;
    closeCurrencySearchModal();
    selectedCustomCurrency = {
        name: li.dataset.name,
        slug: li.dataset.slug,
        symbol: li.dataset.symbol,
        countryCode: li.dataset.countryCode,
        shortName: li.dataset.shortName,
    };

    localStorage.setItem('selectedCustomCurrency', JSON.stringify(selectedCustomCurrency));

    activateCustomCurrencyTab();

    const customInput = document.getElementById('currency-custom');
    if (customInput) {
        customInput.checked = true;
        customInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (!goldPrices[selectedCustomCurrency.name]) {
        showToast(`در حال دریافت قیمت ${selectedCustomCurrency.name}...`, "warning");
        window.refreshPrices();
    }
}

function activateCustomCurrencyTab() {
    if (!selectedCustomCurrency) return;
    const customInput = document.getElementById('currency-custom');
    const customLabel = document.getElementById('custom-currency-label');

    if (customInput && customLabel) {
        let content = '';
        const displayName = selectedCustomCurrency.shortName || selectedCustomCurrency.symbol;

        if (selectedCustomCurrency.countryCode) {
            content = `
                <img src="https://flagcdn.com/w80/${selectedCustomCurrency.countryCode.toLowerCase()}.png" 
                     alt="${selectedCustomCurrency.symbol}" 
                     style="width: 20px; margin-left: 5px; border-radius: 2px;">
                ${displayName}
            `;
        } else {
            content = displayName;
        }

        customLabel.innerHTML = content;

        customLabel.style.cursor = 'pointer';
        customLabel.style.opacity = '1';
        customLabel.style.display = 'flex';
        customLabel.style.alignItems = 'center';
        customLabel.style.justifyContent = 'center';
        customLabel.style.whiteSpace = 'nowrap';

        customInput.value = selectedCustomCurrency.name;
        customInput.disabled = false;
    }
}
function loadCustomCurrency() {
    const saved = localStorage.getItem('selectedCustomCurrency');
    if (saved) {
        selectedCustomCurrency = JSON.parse(saved);
    }
}
async function fetchPriceHTTP(symbol) {
    try {
        const response = await fetch(`${BINANCE_API_BASE}/ticker/24hr?symbol=${symbol}`);
        const data = await response.json();

        if (data.lastPrice) {
            const baseSymbol = symbol.replace('USDT', '');
            let cryptoName = null;
            const fixedCoin = Object.entries(CRYPTO_INFO).find(([_, info]) => info.id.toUpperCase() === baseSymbol);
            if (fixedCoin) {
                cryptoName = fixedCoin[0];
            } else {
                const customCoinEntry = [...portfolioCustomCoins.values()].find(coin => coin.symbol.toUpperCase() === baseSymbol);
                if (customCoinEntry) {
                    cryptoName = customCoinEntry.name;
                }
            }
            if (!cryptoName && selectedCustomCoin && selectedCustomCoin.symbol.toUpperCase() === baseSymbol) {
                cryptoName = selectedCustomCoin.name;
            }

            if (cryptoName) {
                const priceData = {
                    price: parseFloat(data.lastPrice),
                    changeAmount: parseFloat(data.priceChange),
                    changePercent: parseFloat(data.priceChangePercent).toFixed(2),
                    direction: parseFloat(data.priceChange) >= 0 ? "high" : "low",
                };
                goldPrices[cryptoName] = priceData;
                updateCryptoUI();
                updatePortfolioPLValues();
                updateStickyPortfolioPrices();
            }
        }
    } catch (error) {
        console.error(`Error fetching HTTP price for ${symbol}:`, error);
    }
}
function createSkeletonPriceCellHTML() {
    return `
        <div class="price-cell-content">
            <span class="price-value skeleton skeleton-text" style="width: 80px;"></span>
            <div class="price-change">
                <span class="change-amount skeleton skeleton-text short" style="width: 50px;"></span>
            </div>
        </div>`;
}
function updatePriceData(cryptoName, priceData, sourceName = null) {
    if (!priceData || isNaN(priceData.price)) return;

    if (sourceName) {
        priceData.source = sourceName;
    }

    if (!priceData.source && goldPrices[cryptoName]?.source) {
        priceData.source = goldPrices[cryptoName].source;
    }

    const didPriceChange = !prevGoldPrices[cryptoName] || prevGoldPrices[cryptoName].price !== priceData.price;

    prevGoldPrices[cryptoName] = goldPrices[cryptoName] ? { ...goldPrices[cryptoName] } : null;
    goldPrices[cryptoName] = priceData;


    if (didPriceChange) {
        updatePriceInTable(cryptoName, priceData);
        if (window.currentPortfolioData) {
            updatePortfolioPLValues();
        }
    }


    const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');
    if (selectedRadio) {
        const activeCryptoName = (selectedRadio.id === 'crypto-custom')
            ? (selectedCustomCoin ? selectedCustomCoin.name : null)
            : selectedRadio.value;

        if (cryptoName === activeCryptoName) {
            updateCryptoUI();
        }
    }

}
function closeCryptoStreams(symbol) {
    const binanceKey = `binance-${exchanges.binance.getSymbol(symbol)}`;
    const okxKey = `okx-${exchanges.okx.getSymbol(symbol)}`;

    if (activeSockets.has(binanceKey)) {
        activeSockets.get(binanceKey).close();
        activeSockets.delete(binanceKey);
    }
    if (activeSockets.has(okxKey)) {
        activeSockets.get(okxKey).close();
        activeSockets.delete(okxKey);
    }
}
function connectToCryptoStream(cryptoName, symbol) {
    connectToExchange('binance', cryptoName, symbol);
}
function startHttpPollingFallback(cryptoName, symbol) {
    if (httpPollingIntervals.has(cryptoName)) return;

    const fetchHttpPrice = async () => {
        if (goldPrices[cryptoName]?.source !== 'CoinGecko' && goldPrices[cryptoName]?.source !== undefined) {
            stopHttpPollingFallback(cryptoName);
            return;
        }

        try {
            const coinId = (CRYPTO_INFO[cryptoName] || selectedCustomCoin)?.id;
            if (!coinId) return;

            const response = await fetch(`${COINGECKO_API_BASE}/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`);
            const data = await response.json();

            if (data[coinId] && data[coinId].usd) {
                const price = data[coinId].usd;
                const change = data[coinId].usd_24h_change || 0;

                updatePriceData(cryptoName, {
                    price: price,
                    changeAmount: price * (change / (100 + change)),
                    changePercent: change.toFixed(2),
                    direction: change >= 0 ? 'high' : 'low'
                }, 'CoinGecko');
            }
        } catch (error) {
            console.error(`HTTP polling failed for ${cryptoName}:`, error);
        }
    };

    fetchHttpPrice();
    const intervalId = setInterval(fetchHttpPrice, 30000);
    httpPollingIntervals.set(cryptoName, intervalId);
}
function stopHttpPollingFallback(cryptoName) {
    if (httpPollingIntervals.has(cryptoName)) {
        clearInterval(httpPollingIntervals.get(cryptoName));
        httpPollingIntervals.delete(cryptoName);
    }
}
function initAuthListener() {
    body.classList.add("auth-loading");
    let isInitialLoad = true;
    auth.onAuthStateChanged(async (user) => {
        if (portfolioListener) {
            portfolioListener();
            portfolioListener = null;
        }
        const wasPreviouslyLoggedIn = !!currentUser;
        currentUser = user
            ? {
                uid: user.uid,
                displayName: user.displayName,
                photoURL: user.photoURL,
            }
            : null;
        updateUserUI(user);
        if (!isInitialLoad) {
            if (!wasPreviouslyLoggedIn && user) {
                showToast(`خوش آمدید، ${user.displayName}!`, "success");
                await syncGuestHistoryToFirestore();
            } else if (wasPreviouslyLoggedIn && !user) {
                showToast("با موفقیت خارج شدید.");
            }
        }
        loadPortfolio(true);
        isInitialLoad = false;
        body.classList.remove("auth-loading");
    });
}
function loadPortfolio(isInitialLoadOrFilterChange = true) {
    if (isInitialLoadOrFilterChange) {
        showPortfolioSkeletons();
    }

    if (currentUser) {
        if (portfolioListener) portfolioListener();

        const userItemsRef = db
            .collection("orders")
            .doc(currentUser.uid)
            .collection("items");

        portfolioListener = userItemsRef.onSnapshot(
            (snapshot) => {
                let allOrders = [];
                snapshot.forEach((doc) =>
                    allOrders.push({ ...doc.data(), id: doc.id })
                );

                window.currentPortfolioData = allOrders;

                loadFilteredPortfolioData(isInitialLoadOrFilterChange);

                if (isInitialLoadOrFilterChange) {
                    areStreamsInitialized = false;
                    setupAllCryptoPriceStreams();
                }
            },
            (error) => {
                console.error("Error with Firestore portfolio listener:", error);
                showToast("خطا در همگام‌سازی سبد دارایی.", "error");
                window.currentPortfolioData = [];
                loadFilteredPortfolioData(isInitialLoadOrFilterChange);
            },
        );
    } else {
        const guestData = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST)) || [];
        window.currentPortfolioData = guestData.map((item) => ({
            id: item.id || item.date,
            ...item,
        }));

        loadFilteredPortfolioData(isInitialLoadOrFilterChange);

        if (isInitialLoadOrFilterChange) {
            areStreamsInitialized = false;
            setupAllCryptoPriceStreams();
        }
    }
}
function setupAllCryptoPriceStreams(loadDefaultsOnly = false) {
    if (areStreamsInitialized && !loadDefaultsOnly) return;

    const requiredCryptos = new Map();

    Object.entries(CRYPTO_INFO).forEach(([name, info]) => {
        if (info.source !== 'wallex' && info.symbol !== 'USDT') {
            requiredCryptos.set(info.id, { name: name, symbol: info.symbol.toUpperCase() });
        }
    });

    if (!loadDefaultsOnly) {
        if (window.currentPortfolioData) {
            window.currentPortfolioData.forEach(item => {
                if (item.status === 'active' && item.goldType === 'ارز دیجیتال' && item.cryptoId) {
                    if (item.cryptoSymbol === 'USDT' || item.cryptoName === 'تتر/USDT' || item.cryptoName === 'Tether') return;

                    if (!requiredCryptos.has(item.cryptoId)) {
                        requiredCryptos.set(item.cryptoId, {
                            name: item.cryptoName,
                            symbol: item.cryptoSymbol.toUpperCase()
                        });
                    }
                }
            });
        }

        portfolioCustomCoins.forEach(coinInfo => {
            if (coinInfo.symbol !== 'USDT' && !requiredCryptos.has(coinInfo.id)) {
                requiredCryptos.set(coinInfo.id, { name: coinInfo.name, symbol: coinInfo.symbol.toUpperCase() });
            }
        });

        if (selectedCustomCoin && selectedCustomCoin.symbol !== 'USDT' && !requiredCryptos.has(selectedCustomCoin.id)) {
            requiredCryptos.set(selectedCustomCoin.id, { name: selectedCustomCoin.name, symbol: selectedCustomCoin.symbol.toUpperCase() });
        }
    }

    requiredCryptos.forEach(crypto => {
        connectToCryptoStream(crypto.name, crypto.symbol);
    });

    if (!loadDefaultsOnly) {
        areStreamsInitialized = true;
    }
}
function connectToExchange(exchangeName, cryptoName, symbol) {
    if (cryptoName === 'تتر/USDT' || symbol.toUpperCase() === 'USDT' || cryptoName === 'Tether') {
        return;
    }

    const config = exchanges[exchangeName];
    if (!config) return;

    const formattedSymbol = config.getSymbol(symbol);
    const socketKey = `${exchangeName}-${formattedSymbol}`;

    if (activeSockets.has(socketKey) && activeSockets.get(socketKey).readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(config.url);
    activeSockets.set(socketKey, ws);

    let connectionTimeout;

    ws.onopen = () => {
        clearTimeout(connectionTimeout);
        stopHttpPollingFallback(cryptoName);

        ws.send(JSON.stringify(config.subscribe([formattedSymbol])));


        if (exchangeName === 'okx') {
            const pingInterval = setInterval(() => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send('ping');
                } else {
                    clearInterval(pingInterval);
                }
            }, 25000);
        }
    };

    ws.onmessage = (event) => {
        if (event.data === 'pong') return;
        try {
            const msg = JSON.parse(event.data);
            const parsedData = config.parse(msg);

            if (parsedData) {
                updatePriceData(cryptoName, parsedData, config.name);
            }
        } catch (e) {
            console.error("Error parsing message", e);
        }
    };

    const handleConnectionFailure = () => {
        clearTimeout(connectionTimeout);
        if (activeSockets.has(socketKey)) {
            try {
                activeSockets.get(socketKey).close();
            } catch (e) { }
            activeSockets.delete(socketKey);
        }

        if (exchangeName === 'binance') {
            console.warn(`Binance failed for ${symbol}, trying OKX...`);
            connectToExchange('okx', cryptoName, symbol);
        } else if (exchangeName === 'okx') {
            console.warn(`OKX also failed for ${symbol}, switching to HTTP Polling (Coingecko Proxy)...`);
            startHttpPollingFallback(cryptoName, symbol);
        }
    };

    ws.onclose = handleConnectionFailure;
    ws.onerror = (err) => {
        console.error(`⚠️ WebSocket error on ${config.name} for ${symbol}.`);
    };

    connectionTimeout = setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
            console.warn(`Connection to ${config.name} for ${symbol} timed out.`);
            handleConnectionFailure();
        }
    }, 7000);
}
async function saveAssetFromModal() {
    const form = document.getElementById('asset-form');
    if (!form) return;

    const assetType = form.elements['asset-type'].value;
    const amountOrWeight = parseFloat(cleanNumber(form.elements['amount-weight'].value));
    const price = parseFloat(cleanNumber(form.elements['price'].value));
    const date = form.elements['date'].value ? new Date(form.elements['date'].value).toISOString() : new Date().toISOString();

    if (isNaN(amountOrWeight) || isNaN(price) || amountOrWeight <= 0 || price <= 0) {
        showToast("لطفاً مقادیر معتبر برای مقدار و قیمت وارد کنید.", "error");
        return;
    }

    let data = {
        goldType: assetType,
        basePriceUsed: price,
        date: date,
        status: 'active',
    };

    switch (assetType) {
        case 'نو/زینتی':
        case 'دست دوم':
        case 'آب‌شده':
            data.weight = amountOrWeight;
            data.carat = parseFloat(form.elements['carat'].value);
            data.commission = parseFloat(cleanNumber(form.elements['commission'].value)) || 0;
            data.profit = parseFloat(cleanNumber(form.elements['profit'].value)) || 0;
            data.tax = parseFloat(cleanNumber(form.elements['tax'].value)) || 0;
            data.finalValue = (data.weight * (data.basePriceUsed / 750) * data.carat) * (1 + (data.commission / 100) + (data.profit / 100) + (data.tax / 100));
            break;
        case 'نقره':
            data.weight = amountOrWeight;
            data.finalValue = amountOrWeight * price;
            break;
        case 'سکه':
            data.coinName = form.elements['coin-name'].value;
            data.amount = amountOrWeight;
            data.finalValue = amountOrWeight * price;
            break;
        case 'ارز':
            data.currencyName = form.elements['currency-name'].value;
            data.amount = amountOrWeight;
            data.finalValue = amountOrWeight * price;
            break;
        case 'صندوق طلا':
            data.fundName = form.elements['fund-name'].value;
            data.amount = amountOrWeight;
            data.finalValue = amountOrWeight * price;
            break;
        case 'ارز دیجیتال':
            data.cryptoName = form.elements['crypto-name'].value;
            data.amount = amountOrWeight;
            data.finalValue = amountOrWeight * price;
            data.purchaseCurrency = 'toman';
            const cryptoInfo = Object.values(CRYPTO_INFO).find(c => c.name === data.cryptoName);
            if (cryptoInfo) {
                data.cryptoSymbol = cryptoInfo.symbol;
                data.cryptoId = cryptoInfo.id;
            }
            break;
    }

    try {
        if (assetFormModalEditingItem && assetFormModalEditingItem.id) {
            const docId = assetFormModalEditingItem.id;
            if (currentUser) {
                await db.collection("orders").doc(currentUser.uid).collection("items").doc(docId).update(data);
            } else {
                let history = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST)) || [];
                const itemIndex = history.findIndex(item => (item.id || item.date) === docId);
                if (itemIndex > -1) {
                    history[itemIndex] = { ...history[itemIndex], ...data };
                    localStorage.setItem(HISTORY_KEY_GUEST, JSON.stringify(history));
                    loadPortfolio(true);
                }
            }
            showToast("دارایی با موفقیت ویرایش شد.", "success");
        } else {
            if (currentUser) {
                await db.collection("orders").doc(currentUser.uid).collection("items").add(data);
            } else {
                let history = JSON.parse(localStorage.getItem(HISTORY_KEY_GUEST)) || [];
                data.id = new Date().toISOString();
                history.unshift(data);
                localStorage.setItem(HISTORY_KEY_GUEST, JSON.stringify(history.slice(0, MAX_HISTORY_ITEMS)));
                loadPortfolio(true);
            }
            showToast("دارایی جدید با موفقیت اضافه شد.", "success");
        }
        document.getElementById('asset-form-modal').classList.add('hidden');
    } catch (error) {
        console.error("Error saving asset:", error);
        showToast("خطا در ذخیره‌سازی دارایی.", "error");
    }
}
function openCustomizePricesModal() {
    const modal = document.getElementById('customize-prices-modal');
    const listContainer = document.getElementById('customize-prices-list');
    if (!modal || !listContainer) return;

    const allPriceItems = {
        "طلا و نقره": {
            "طلای 18 عیار": "گرم طلای ۱۸ عیار",
            "طلای 24 عیار": "گرم طلای ۲۴ عیار",
            "طلای دست دوم": "گرم طلای دست دوم",
            "مثقال طلا": "مثقال طلا",
            "نقره": "گرم نقره ۹۹۹"
        },
        "سکه": Object.fromEntries(Object.values(COIN_INFO).map(c => [c.name, c.name])),
        "صندوق‌های طلا": Object.fromEntries(Object.values(GOLD_FUNDS_INFO).map(f => [f.name, f.name])),
        "ارز": Object.fromEntries(Object.values(CURRENCY_INFO).map(c => [c.name, c.name])),
        "ارز دیجیتال": Object.fromEntries(Object.keys(CRYPTO_INFO).map(key => [key, key]))
    };

    const savedPreferences = JSON.parse(localStorage.getItem(CUSTOMIZABLE_PRICES_KEY));
    const defaultPreferences = [
        "طلای 18 عیار",
        "نقره",
        "سکه امامی",
        "سکه بهار آزادی",
        "صندوق طلای عیار",
        "دلار آمریکا",
        "یورو",
        "تتر/USDT",
        "Bitcoin"
    ];
    const currentPreferences = savedPreferences || defaultPreferences;

    listContainer.innerHTML = '';

    for (const groupName in allPriceItems) {
        const groupHeader = document.createElement('h4');
        groupHeader.textContent = groupName;
        groupHeader.style.marginTop = 'var(--spacing-4)';
        listContainer.appendChild(groupHeader);

        for (const key in allPriceItems[groupName]) {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'customize-item';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `check-${key}`;
            checkbox.value = key;
            checkbox.checked = currentPreferences.includes(key);

            const label = document.createElement('label');
            label.htmlFor = `check-${key}`;
            label.textContent = allPriceItems[groupName][key];

            itemDiv.appendChild(checkbox);
            itemDiv.appendChild(label);
            listContainer.appendChild(itemDiv);
        }
    }

    modal.classList.remove('hidden');
}
function closeCustomizePricesModal() {
    const modal = document.getElementById('customize-prices-modal');
    const listContainer = document.getElementById('customize-prices-list');
    if (!modal || !listContainer) return;

    const selectedCheckboxes = listContainer.querySelectorAll('input[type="checkbox"]:checked');
    const newPreferences = Array.from(selectedCheckboxes).map(cb => cb.value);

    localStorage.setItem(CUSTOMIZABLE_PRICES_KEY, JSON.stringify(newPreferences));

    displayPrices();

    Object.entries(goldPrices).forEach(([key, value]) => {
        if (value && newPreferences.includes(key)) {
            updatePriceInTable(key, value, false);
        }
    });

    modal.classList.add('hidden');
    showToast("لیست قیمت‌ها با موفقیت به‌روزرسانی شد.", "success");
}
function openAssetFormModal(item = null) {
    assetFormModalEditingItem = item;
    const modal = document.getElementById('asset-form-modal');
    const form = document.getElementById('asset-form');
    const title = document.getElementById('asset-form-title');
    if (!modal || !form || !title) return;

    title.textContent = item ? 'ویرایش دارایی' : 'افزودن دارایی جدید';

    const today = new Date().toISOString().split('T')[0];
    const assetType = item ? item.goldType : 'نو/زینتی';
    const isEditing = !!item;

    let assetTypeFieldHTML = '';
    if (isEditing) {
        assetTypeFieldHTML = `
            <div class="form-group">
                <label class="form-label-header">نوع دارایی</label>
                <div class="form-display-field">${getPersianAssetTypeName(assetType)}</div>
            </div>`;
    } else {
        assetTypeFieldHTML = `
            <div class="form-group">
                <label class="form-label-header">نوع دارایی</label>
                <div class="select-wrapper">
                    <select id="asset-type-select" name="asset-type">
                        <optgroup label="طلا">
                            <option value="نو/زینتی" ${assetType === 'نو/زینتی' ? 'selected' : ''}>طلای نو / زینتی</option>
                            <option value="دست دوم" ${assetType === 'دست دوم' ? 'selected' : ''}>طلای دست دوم</option>
                            <option value="آب‌شده" ${assetType === 'آب‌شده' ? 'selected' : ''}>طلای آب‌شده</option>
                        </optgroup>
                        <option value="نقره" ${assetType === 'نقره' ? 'selected' : ''}>نقره</option>
                        <option value="سکه" ${assetType === 'سکه' ? 'selected' : ''}>سکه</option>
                        <option value="صندوق طلا" ${assetType === 'صندوق طلا' ? 'selected' : ''}>صندوق طلا</option>
                        <option value="ارز" ${assetType === 'ارز' ? 'selected' : ''}>ارز</option>
                        <option value="ارز دیجیتال" ${assetType === 'ارز دیجیتال' ? 'selected' : ''}>ارز دیجیتال</option>
                    </select>
                    <svg class="select-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </div>
            </div>`;
    }

    form.innerHTML = `
        ${assetTypeFieldHTML}
        <div id="asset-specific-fields"></div>
        <div class="form-grid">
            <div class="form-group">
                <label for="asset-amount-weight" class="inp"><input type="tel" id="asset-amount-weight" name="amount-weight" class="calc-input" placeholder="&nbsp;"><span class="label" id="amount-weight-label">وزن (گرم)</span><span class="focus-bg"></span></label>
            </div>
            <div class="form-group">
                 <label for="asset-price" class="inp"><input type="tel" id="asset-price" name="price" class="calc-input" placeholder="&nbsp;"><span class="label" id="price-label">قیمت خرید واحد (تومان)</span><span class="focus-bg"></span></label>
            </div>
        </div>
        <div class="form-group">
            <label for="asset-date" class="inp"><input type="date" id="asset-date" name="date" class="calc-input" value="${item ? new Date(item.date).toISOString().split('T')[0] : today}" style="text-align:center;"><span class="label">تاریخ خرید</span><span class="focus-bg"></span></label>
        </div>
    `;

    if (!isEditing) {
        const assetTypeSelect = form.querySelector('#asset-type-select');
        assetTypeSelect.addEventListener('change', (e) => renderSpecificFields(e.target.value));
    }

    renderSpecificFields(assetType, item);
    modal.classList.remove('hidden');
}
function renderSpecificFields(type, item = null) {
    const container = document.getElementById('asset-specific-fields');
    const amountWeightLabel = document.getElementById('amount-weight-label');
    const priceLabel = document.getElementById('price-label');
    let content = '';

    const amountWeightInput = document.getElementById('asset-amount-weight');
    const priceInput = document.getElementById('asset-price');

    const isEditing = !!item;

    amountWeightInput.value = '';
    priceInput.value = '';

    const createDisplayField = (label, value) => `
        <div class="form-group">
            <label class="form-label-header">${label}</label>
            <div class="form-display-field">${value}</div>
        </div>`;

    switch (type) {
        case 'نو/زینتی':
        case 'دست دوم':
        case 'آب‌شده':
            amountWeightLabel.textContent = 'وزن (گرم)';
            priceLabel.textContent = 'قیمت خرید (هر گرم ۱۸ عیار)';
            amountWeightInput.value = item ? item.weight : '';
            priceInput.value = item ? formatterPrice(item.basePriceUsed) : '';

            if (isEditing) {
                let fieldsHTML = createDisplayField('عیار', item.carat);
                if (item.commission) fieldsHTML += createDisplayField('اجرت (درصد)', item.commission);
                if (item.profit) fieldsHTML += createDisplayField('سود (درصد)', item.profit);
                if (item.tax) fieldsHTML += createDisplayField('مالیات (درصد)', item.tax);
                content = `<div class="form-grid">${fieldsHTML}</div>`;
            } else {
                content = `
                <div class="form-grid">
                    <div class="form-group">
                        <label for="asset-carat" class="inp"><input type="tel" id="asset-carat" name="carat" class="calc-input" placeholder="&nbsp;" value="750"><span class="label">عیار</span><span class="focus-bg"></span></label>
                    </div>
                </div>
                <div class="form-grid">
                     <div class="form-group" id="asset-commission-group">
                        <label for="asset-commission" class="inp"><input type="tel" id="asset-commission" name="commission" class="calc-input" placeholder="&nbsp;"><span class="label">اجرت (درصد)</span><span class="focus-bg"></span></label>
                    </div>
                     <div class="form-group" id="asset-profit-group">
                        <label for="asset-profit" class="inp"><input type="tel" id="asset-profit" name="profit" class="calc-input" placeholder="&nbsp;"><span class="label">سود (درصد)</span><span class="focus-bg"></span></label>
                    </div>
                     <div class="form-group" id="asset-tax-group">
                        <label for="asset-tax" class="inp"><input type="tel" id="asset-tax" name="tax" class="calc-input" placeholder="&nbsp;"><span class="label">مالیات (درصد)</span><span class="focus-bg"></span></label>
                    </div>
                </div>`;
            }
            break;
        case 'نقره':
            amountWeightLabel.textContent = 'وزن (گرم)';
            priceLabel.textContent = 'قیمت خرید (هر گرم)';
            amountWeightInput.value = item ? item.weight : '';
            priceInput.value = item ? formatterPrice(item.basePriceUsed) : '';
            break;
        case 'سکه':
            amountWeightLabel.textContent = 'تعداد';
            priceLabel.textContent = 'قیمت خرید (هر عدد)';
            amountWeightInput.value = item ? item.amount : '';
            priceInput.value = item ? formatterPrice(item.basePriceUsed) : '';
            if (isEditing) {
                content = createDisplayField('نوع سکه', item.coinName);
            } else {
                const coinOptions = Object.keys(COIN_INFO).map(name => `<option value="${name}">${name}</option>`).join('');
                content = `<div class="form-group"><label class="form-label-header">نوع سکه</label><div class="select-wrapper"><select name="coin-name">${coinOptions}</select></div></div>`;
            }
            break;
        case 'صندوق طلا':
            amountWeightLabel.textContent = 'تعداد واحد';
            priceLabel.textContent = 'قیمت خرید (هر واحد)';
            amountWeightInput.value = item ? item.amount : '';
            priceInput.value = item ? formatterPrice(item.basePriceUsed) : '';
            if (isEditing) {
                content = createDisplayField('نوع صندوق', item.fundName);
            } else {
                const fundOptions = Object.keys(GOLD_FUNDS_INFO).map(name => `<option value="${name}">${name}</option>`).join('');
                content = `<div class="form-group"><label class="form-label-header">نوع صندوق</label><div class="select-wrapper"><select name="fund-name">${fundOptions}</select></div></div>`;
            }
            break;
        case 'ارز':
            amountWeightLabel.textContent = 'مقدار';
            priceLabel.textContent = 'قیمت خرید (هر واحد)';
            amountWeightInput.value = item ? item.amount : '';
            priceInput.value = item ? formatterPrice(item.basePriceUsed) : '';
            if (isEditing) {
                content = createDisplayField('نوع ارز', item.currencyName);
            } else {
                const currencyOptions = Object.keys(CURRENCY_INFO).map(name => `<option value="${name}">${name}</option>`).join('');
                content = `<div class="form-group"><label class="form-label-header">نوع ارز</label><div class="select-wrapper"><select name="currency-name">${currencyOptions}</select></div></div>`;
            }
            break;
        case 'ارز دیجیتال':
            amountWeightLabel.textContent = 'مقدار';
            priceLabel.textContent = 'قیمت خرید (هر واحد به تومان)';
            amountWeightInput.value = item ? item.amount : '';
            priceInput.value = item ? formatterPrice(item.basePriceUsed) : '';
            if (isEditing) {
                content = createDisplayField('نوع ارز دیجیتال', item.cryptoName);
            } else {
                const cryptoOptions = Object.keys(CRYPTO_INFO).map(name => `<option value="${name}">${name}</option>`).join('');
                content = `<div class="form-group"><label class="form-label-header">نوع ارز دیجیتال</label><div class="select-wrapper"><select name="crypto-name">${cryptoOptions}</select></div></div>`;
            }
            break;
    }

    container.innerHTML = content;
}
async function fetchPricesByScraping(isInitialLoad = false) {
    clearTimeout(retryTimeout);
    if (!isInitialLoad) {
        prevGoldPrices = JSON.parse(JSON.stringify(goldPrices));
    }

    const TGJU_BASE_URL = "https://www.tgju.org/";

    const goldPageUrl = `${TGJU_PROXY_URL}?url=${encodeURIComponent(TGJU_BASE_URL + 'gold-chart')}`;
    const coinPageUrl = `${TGJU_PROXY_URL}?url=${encodeURIComponent(TGJU_BASE_URL + 'coin')}`;
    const currencyPageUrl = `${TGJU_PROXY_URL}?url=${encodeURIComponent(TGJU_BASE_URL + 'currency')}`;
    const fundsPageUrl = `${TGJU_PROXY_URL}?url=${encodeURIComponent(TGJU_BASE_URL + 'سکه-و-طلا-در-بورس')}`;


    const extractDataFromRow = (doc, slug) => {
        let row = doc.querySelector(`tr[data-market-nameslug="${slug}"]`);

        if (!row) {
            const link = doc.querySelector(`a[href="/profile/${slug}"]`);
            if (link) {
                row = link.closest('tr');
            }
        }

        if (!row) return null;

        const priceCell = row.querySelector('td:nth-child(2)');
        const changeCell = row.querySelector('td:nth-child(3)');
        if (!priceCell || !changeCell) return null;

        const priceText = priceCell.textContent.trim();
        const priceInRials = parseFloat(priceText.replace(/,/g, ''));
        if (isNaN(priceInRials)) return null;

        let changeAmountInRials = 0;
        let changePercent = "0.00";
        let direction = "eq";

        const changeText = changeCell.textContent.trim();
        const changeMatch = changeText.match(/\(([^%]+)%\)\s*(.*)/);
        if (changeMatch) {
            changePercent = parseFloat(changeMatch[1]).toFixed(2);
            const rawAmount = parseFloat(changeMatch[2].replace(/,/g, ''));
            if (!isNaN(rawAmount)) {
                changeAmountInRials = rawAmount;
            }
        }

        if (changeCell.classList.contains('high')) direction = 'high';
        else if (changeCell.classList.contains('low')) direction = 'low';
        else if (changeAmountInRials !== 0) direction = changeAmountInRials > 0 ? 'high' : 'low';

        return {
            price: priceInRials / 10,
            changeAmount: changeAmountInRials / 10,
            changePercent,
            direction
        };
    };

    try {
        const [goldResponse, coinResponse, currencyResponse, fundsResponse] = await Promise.all([
            fetch(goldPageUrl),
            fetch(coinPageUrl),
            fetch(currencyPageUrl),
            fetch(fundsPageUrl)
        ]);

        if (!goldResponse.ok || !coinResponse.ok || !currencyResponse.ok || !fundsResponse.ok) {
            throw new Error("Failed to fetch one or more HTML pages from the proxy.");
        }

        const goldHtmlText = await goldResponse.text();
        const coinHtmlText = await coinResponse.text();
        const currencyHtmlText = await currencyResponse.text();
        const fundsHtmlText = await fundsResponse.text();

        const parser = new DOMParser();
        const goldDoc = parser.parseFromString(goldHtmlText, "text/html");
        const coinDoc = parser.parseFromString(coinHtmlText, "text/html");
        const currencyDoc = parser.parseFromString(currencyHtmlText, "text/html");
        const fundsDoc = parser.parseFromString(fundsHtmlText, "text/html");

        Object.entries(SCRAPE_MAP).forEach(([slug, assetKey]) => {

            const isCurrency = Object.values(CURRENCY_INFO).some(c => c.slug === slug);
            const isFund = Object.values(GOLD_FUNDS_INFO).some(f => f.slug === slug);
            const isCoin = Object.values(COIN_INFO).some(c => c.slug === slug);

            let docToParse;
            if (isCurrency) {
                docToParse = currencyDoc;
            } else if (isFund) {
                docToParse = fundsDoc;
            } else if (isCoin) {
                docToParse = coinDoc;
            } else {
                docToParse = goldDoc;
            }

            const data = extractDataFromRow(docToParse, slug);

            if (data) {
                goldPrices[assetKey] = data;
                updatePriceInTable(assetKey, data);
            }
        });

        updatePortfolioPLValues();
        localStorage.setItem(CACHED_PRICES_KEY, JSON.stringify({ prices: goldPrices, timestamp: new Date().toISOString() }));
        updateCurrencyUI();
        updateCoinUI();
        updateSilverUI();
        updateGoldFundsUI();
        updateManualPriceHelper();

        lastUpdateTime = new Date();
        displayUpdateStatus();
        startPriceUpdateCycle();

        const refreshBtn = document.querySelector(".update-status .refresh-btn.is-loading");
        if (refreshBtn) {
            refreshBtn.classList.remove("is-loading");
        }

    } catch (error) {
        console.error("Error during scraping:", error);
        handleFetchError(isInitialLoad);
    }
}
function getPersianAssetTypeName(type) {
    const names = {
        'نو/زینتی': 'طلای نو / زینتی',
        'دست دوم': 'طلای دست دوم',
        'آب‌شده': 'طلای آب‌شده',
        'نقره': 'نقره',
        'سکه': 'سکه',
        'صندوق طلا': 'صندوق طلا',
        'ارز': 'ارز',
        'ارز دیجیتال': 'ارز دیجیتال'
    };
    return names[type] || type;
}
export function renderPriceChart() {
    console.log("Chart is now being rendered!");
}
function setupFloatingActionBar() {
    const fab = document.getElementById('floating-action-bar');
    const toggleBtn = document.getElementById('fab-toggle-btn');

    if (!fab || !toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
        const isClosed = fab.classList.toggle('closed');
        localStorage.setItem('fabState', isClosed ? 'closed' : 'open');
        toggleBtn.setAttribute('title', isClosed ? 'باز کردن نوار ابزار' : 'بستن نوار ابزار');
    });

    if (localStorage.getItem('fabState') === 'closed') {
        fab.classList.add('closed');
        toggleBtn.setAttribute('title', 'باز کردن نوار ابزار');
    }
}
function setupSmoothScrolling() {
    const links = document.querySelectorAll('.mobile-nav-btn[data-target], .fab-menu a[href]');
    const headerOffset = 80;

    links.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();

            const targetId = this.dataset.target || this.getAttribute('href').substring(1);

            const finalTargetId = (targetId === 'summary-orders-wrapper')
                ? 'total-profit-loss-card'
                : targetId;

            const targetElement = document.getElementById(finalTargetId);

            if (targetElement) {
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}
function getCurrentValue(item, pricesSnapshot) {
    const prices = pricesSnapshot || goldPrices;
    let currentValue = 0;

    switch (item.goldType) {
        case "ارز":
            const currencyPrice = prices[item.currencyName]?.price;
            if (currencyPrice) currentValue = currencyPrice * item.amount;
            break;
        case "سکه":
            const coinPrice = prices[item.coinName]?.price;
            if (coinPrice) currentValue = coinPrice * item.amount;
            break;
        case "نقره":
            const silverPrice = prices["نقره"]?.price;
            if (silverPrice) currentValue = silverPrice * item.weight;
            break;
        case "صندوق طلا":
            const fundPrice = prices[item.fundName]?.price;
            if (fundPrice) currentValue = fundPrice * item.amount;
            break;

        case "ارز دیجیتال":
            let cryptoPrice = prices[item.cryptoName]?.price;

            if (!cryptoPrice && (item.cryptoName === 'Tether' || item.cryptoName === 'USDT')) {
                cryptoPrice = prices['تتر/USDT']?.price;
            }

            if (cryptoPrice) {
                const isTether = item.cryptoName === 'تتر/USDT' || item.cryptoName === 'Tether' || item.cryptoSymbol === 'USDT';

                if (isTether) {
                    currentValue = cryptoPrice * item.amount;
                } else if (item.purchaseCurrency === "usdt") {
                    currentValue = cryptoPrice * item.amount;
                } else {
                    const usdtPriceInToman = prices["تتر/USDT"]?.price || prices["Tether"]?.price;

                    if (!usdtPriceInToman) {
                        return 0;
                    }
                    currentValue = cryptoPrice * item.amount * usdtPriceInToman;
                }
            }
            break;

        case "دست دوم":
            const usedGoldPrice = prices["طلای دست دوم"]?.price;
            if (usedGoldPrice) currentValue = item.weight * usedGoldPrice;
            break;
        default:
            const price18k = prices["طلای 18 عیار"]?.price;
            if (price18k) currentValue = item.weight * (price18k / 750) * item.carat;
            break;
    }
    return currentValue;
}
function exportPortfolioToCSV() {
    if (!window.currentPortfolioData || window.currentPortfolioData.length === 0) {
        showToast("سبد دارایی برای خروجی گرفتن خالی است.", "warning");
        return;
    }


    const summary = getPortfolioSummary(window.currentPortfolioData, goldPrices);

    const dataForCSV = [];

    if (summary.toman.hasAssets) {
        dataForCSV.push(['خلاصه سبد دارایی (تومان)']);
        dataForCSV.push(['معیار', 'مقدار']);
        dataForCSV.push(['ارزش کل فعلی', summary.toman.totalValue.toFixed(0)]);
        dataForCSV.push(['کل سرمایه‌گذاری', summary.toman.investment.toFixed(0)]);
        dataForCSV.push(['سود/زیان تحقق نیافته', summary.toman.unrealizedPl.toFixed(0)]);
        dataForCSV.push(['سود/زیان تحقق یافته', summary.toman.realizedPl.toFixed(0)]);
        dataForCSV.push(['بازده کل سرمایه (ROI)', `${summary.toman.roi.toFixed(2)}%`]);
        dataForCSV.push([]);
    }

    if (summary.usdt.hasAssets) {
        dataForCSV.push(['خلاصه سبد دارایی (USDT)']);
        dataForCSV.push(['معیار', 'مقدار']);
        dataForCSV.push(['ارزش کل فعلی', summary.usdt.totalValue.toFixed(2)]);
        dataForCSV.push(['کل سرمایه‌گذاری', summary.usdt.investment.toFixed(2)]);
        dataForCSV.push(['سود/زیان تحقق نیافته', summary.usdt.unrealizedPl.toFixed(2)]);
        dataForCSV.push(['سود/زیان تحقق یافته', summary.usdt.realizedPl.toFixed(2)]);
        dataForCSV.push(['بازده کل سرمایه (ROI)', `${summary.usdt.roi.toFixed(2)}%`]);
        dataForCSV.push([]);
    }

    dataForCSV.push([
        'نوع دارایی', 'نام دارایی', 'مقدار/وزن', 'تاریخ خرید',
        'قیمت خرید واحد', 'ارزش کل خرید', 'واحد خرید', 'ارزش فعلی',
        'سود/زیان', 'وضعیت', 'تاریخ فروش', 'قیمت فروش واحد'
    ]);

    window.currentPortfolioData.forEach(item => {
        const isUsdt = item.purchaseCurrency === 'usdt';
        const currentValue = getCurrentValue(item) || 0;
        const cost = isUsdt ? (item.basePriceUsed * (item.amount || 1)) : (item.finalValue || 0);
        const profitLoss = item.status === 'sold'
            ? (isUsdt ? item.finalProfitLossInPurchaseUnit : item.finalProfitLoss) || 0
            : currentValue - cost;

        dataForCSV.push([
            getPersianAssetTypeName(item.goldType),
            item.coinName || item.currencyName || item.fundName || item.cryptoName || `طلای ${item.carat}`,
            item.amount || item.weight,
            new Date(item.date).toLocaleDateString('fa-IR'),
            item.basePriceUsed.toFixed(isUsdt ? 2 : 0),
            cost.toFixed(isUsdt ? 2 : 0),
            item.purchaseCurrency || 'toman',
            currentValue.toFixed(isUsdt ? 2 : 0),
            profitLoss.toFixed(isUsdt ? 2 : 0),
            item.status === 'sold' ? 'فروخته شده' : 'فعال',
            item.status === 'sold' ? new Date(item.sellDate).toLocaleDateString('fa-IR') : '-',
            item.status === 'sold' ? item.sellPrice.toFixed(isUsdt ? 2 : 0) : '-'
        ]);
    });

    const csvString = Papa.unparse(dataForCSV, { header: false });
    const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    const dateString = new Date().toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    link.setAttribute("download", `portfolio-report-${dateString}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("فایل CSV با موفقیت ایجاد شد.", "success");
}
function formatNumber(num) {
    if (num === null || num === undefined) return '۰';
    const parts = String(num).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join('.');
}
function getPortfolioSummary(history, pricesSnapshot) {
    const prices = pricesSnapshot || goldPrices;

    const calculateSummaryFor = (assets, isUsdt) => {
        const active = assets.filter(item => item.status === 'active');
        const sold = assets.filter(item => item.status === 'sold');

        const totalValue = active.reduce((acc, item) => acc + (getCurrentValue(item, prices) || 0), 0);
        const investment = active.reduce((acc, item) => acc + (isUsdt ? (item.basePriceUsed * (item.amount || 1)) : (item.finalValue || 0)), 0);
        const unrealizedPl = totalValue - investment;
        const realizedPl = sold.reduce((acc, item) => acc + (isUsdt ? item.finalProfitLossInPurchaseUnit : item.finalProfitLoss) || 0, 0);
        const totalPl = unrealizedPl + realizedPl;
        const roi = investment > 0 ? (unrealizedPl / investment) * 100 : 0;

        return { totalValue, investment, unrealizedPl, realizedPl, totalPl, roi, hasAssets: assets.length > 0 };
    };
    const tomanAssets = history.filter(item => item.purchaseCurrency !== 'usdt');
    const usdtAssets = history.filter(item => item.purchaseCurrency === 'usdt');
    return {
        toman: calculateSummaryFor(tomanAssets, false),
        usdt: calculateSummaryFor(usdtAssets, true)
    };
}
async function exportPortfolioToImage() {
    const portfolioWrapper = document.getElementById('summary-orders-wrapper');
    const summaryCard = document.getElementById('total-profit-loss-card');

    if (!portfolioWrapper || !summaryCard || !window.currentPortfolioData || window.currentPortfolioData.length === 0) {
        showToast("سبد دارایی برای خروجی گرفتن خالی است.", "warning");
        return;
    }

    showToast("در حال ساخت عکس...", "warning");

    const isDarkMode = document.body.classList.contains('dark-mode');
    const bgColor = isDarkMode ? '#1c1d20' : '#f0f2f5';
    const cardBgColor = isDarkMode ? '#2a2c30' : 'white';
    const textColor = isDarkMode ? '#e8eaed' : '#2c3e50';
    const lightTextColor = isDarkMode ? '#a9b0b6' : '#555';
    const borderColor = isDarkMode ? '#4d5154' : '#ddd';

    const exportDiv = document.createElement('div');
    exportDiv.style.cssText = `
        position: absolute;
        top: -9999px;
        left: -9999px;
        width: 800px;
        background: ${bgColor};
        font-family: Vazirmatn, Tahoma, Arial, sans-serif;
        direction: rtl;
        padding: 2rem;
        box-sizing: border-box;
    `;


    const summaryClone = summaryCard.cloneNode(true);
    summaryClone.style.margin = '0 0 2rem 0';
    summaryClone.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';

    const tooltipTrigger = summaryClone.querySelector('.tooltip-trigger');
    if (tooltipTrigger) tooltipTrigger.remove();
    const chartIcon = summaryClone.querySelector('h2 svg');
    if (chartIcon) chartIcon.style.color = 'var(--primary-color, #d4af37)';

    exportDiv.appendChild(summaryClone);

    const itemsTitle = document.createElement('h3');
    itemsTitle.textContent = 'جزئیات دارایی‌های فعال';
    itemsTitle.style.cssText = `
        text-align: right; 
        margin: 2.5rem 0 1.5rem 0; 
        color: ${textColor}; 
        font-size: 1.5rem;
        font-weight: 700;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid ${borderColor};
    `;
    exportDiv.appendChild(itemsTitle);


    window.currentPortfolioData.filter(item => item.status === 'active').forEach(item => {
        const currentValue = getCurrentValue(item) || 0;
        const isUsdt = item.purchaseCurrency === 'usdt';
        const cost = isUsdt ? (item.basePriceUsed * (item.amount || 1)) : (item.finalValue || 0);
        const profitLoss = currentValue - cost;
        const plColor = profitLoss >= 0 ? 'var(--success-color, #27ae60)' : 'var(--danger-color, #e74c3c)';

        const card = document.createElement('div');
        card.style.cssText = `
            background: ${cardBgColor};
            border: 1px solid ${borderColor};
            border-radius: 12px;
            padding: 1.5rem;
            margin-bottom: 1rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        `;

        const amountUnit = isUsdt ? 'USDT' : 'تومان';
        const plUnit = isUsdt ? 'USDT' : 'تومان';
        const costFormatter = isUsdt ? formatterUSDT : (val) => formatNumber(Math.round(val));
        const currentFormatter = isUsdt ? formatterUSDT : (val) => formatNumber(Math.round(val));

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px dashed ${borderColor};">
                <strong style="font-size: 1.2rem; color: ${textColor};">${getPersianAssetTypeName(item.goldType)}</strong>
                <span style="background: var(--primary-color, #d4af37); color: white; padding: 5px 12px; border-radius: 20px; font-size: 0.9rem;">
                    ${item.coinName || item.currencyName || item.fundName || item.cryptoName || `${item.carat} عیار`}
                </span>
            </div>
            <div style="font-size: 1rem; color: ${lightTextColor}; line-height: 2;">
                <div style="display: flex; justify-content: space-between;"><span>مقدار/وزن:</span> <strong style="color: ${textColor};">${formatNumber(item.amount || item.weight)} ${item.amount ? 'واحد' : 'گرم'}</strong></div>
                <div style="display: flex; justify-content: space-between;"><span>تاریخ خرید:</span> <strong style="color: ${textColor};">${new Date(item.date).toLocaleDateString('fa-IR')}</strong></div>
                <div style="display: flex; justify-content: space-between;"><span>ارزش کل خرید:</span> <strong style="color: ${textColor};">${costFormatter(cost)} ${amountUnit}</strong></div>
                <div style="display: flex; justify-content: space-between;"><span>ارزش فعلی:</span> <strong style="color: ${textColor};">${currentFormatter(currentValue)} ${plUnit}</strong></div>
                <div style="display: flex; justify-content: space-between; color: ${plColor}; font-weight: bold; font-size: 1.1rem; margin-top: 0.5rem; border-top: 1px dashed ${borderColor}; padding-top: 0.5rem;">
                    <span>سود/زیان:</span> ${profitLoss >= 0 ? '+' : ''}${costFormatter(profitLoss)} ${plUnit}
                </div>
            </div>
        `;
        exportDiv.appendChild(card);
    });


    const footer = document.createElement('div');
    footer.textContent = `گزارش از محاسبه‌گر طلا و ارز - ${new Date().toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short' })}`;
    footer.style.cssText = `
        text-align: center; 
        margin-top: 2.5rem; 
        font-size: 0.9rem; 
        color: ${lightTextColor};
    `;
    exportDiv.appendChild(footer);

    document.body.appendChild(exportDiv);
    exportDiv.offsetHeight;

    try {

        const canvas = await html2canvas(exportDiv, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: null
        });

        const link = document.createElement('a');
        link.download = `portfolio-report-${new Date().toLocaleDateString('fa-IR').replace(/\//g, '-')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

        showToast("عکس با موفقیت ذخیره شد!", "success");
    } catch (err) {
        console.error("خطا در هنگام ساخت عکس:", err);
        showToast("خطا در ساخت عکس", "error");
    } finally {

        document.body.removeChild(exportDiv);
    }
}
function openGoldFundsSearchModal() {
    document.getElementById('gold-funds-search-modal').classList.remove('hidden');
    document.getElementById('gold-funds-search-input').focus();
    renderGoldFundsSearchResults(Object.values(GOLD_FUNDS_INFO));
}
function closeGoldFundsSearchModal() {
    document.getElementById('gold-funds-search-modal').classList.add('hidden');
}
function handleGoldFundsSearchInput(event) {
    const query = event.target.value.trim().toLowerCase();
    const allFunds = Object.values(GOLD_FUNDS_INFO);
    if (query.length < 1) {
        renderGoldFundsSearchResults(allFunds);
        return;
    }
    const filtered = allFunds.filter(fund =>
        fund.name.toLowerCase().includes(query) || fund.shortName.toLowerCase().includes(query)
    );
    renderGoldFundsSearchResults(filtered);
}
function renderGoldFundsSearchResults(funds) {
    const resultsList = document.getElementById('gold-funds-search-results');
    resultsList.innerHTML = '';
    if (!funds || funds.length === 0) {
        resultsList.innerHTML = '<li>هیچ صندوقی یافت نشد.</li>';
        return;
    }
    funds.forEach(fund => {
        const li = document.createElement('li');
        li.dataset.name = fund.name;


        li.innerHTML = `<span class="coin-name">${fund.name}</span><span class="coin-symbol">${fund.shortName}</span>`;

        resultsList.appendChild(li);
    });
}
function handleGoldFundsSelection(event) {
    const li = event.target.closest('li');
    if (!li || !li.dataset.name) return;

    closeGoldFundsSearchModal();
    selectedCustomGoldFund = GOLD_FUNDS_INFO[li.dataset.name];
    localStorage.setItem('selectedCustomGoldFund', JSON.stringify(selectedCustomGoldFund));
    activateCustomGoldFundTab();

    const customInput = document.getElementById('fund-custom');
    if (customInput) {
        customInput.checked = true;
        customInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (!goldPrices[selectedCustomGoldFund.name]) {
        showToast(`در حال دریافت قیمت ${selectedCustomGoldFund.shortName}...`, "warning");
        window.refreshPrices();
    }
}
function loadCustomGoldFund() {
    const saved = localStorage.getItem('selectedCustomGoldFund');
    if (saved) {
        selectedCustomGoldFund = JSON.parse(saved);
    }
}
function activateCustomGoldFundTab() {
    if (!selectedCustomGoldFund) return;
    const customInput = document.getElementById('fund-custom');
    const customLabel = document.getElementById('custom-fund-label');
    if (customInput && customLabel) {
        customLabel.textContent = selectedCustomGoldFund.shortName;
        customLabel.style.cursor = 'pointer';
        customLabel.style.opacity = '1';
        customInput.value = selectedCustomGoldFund.name;
        customInput.disabled = false;
    }
}
function showCryptoLoadingState() {

    const livePriceDisplay = document.getElementById('crypto-live-price-display');
    const calculateBtn = document.getElementById('calculate-crypto-btn');

    if (livePriceDisplay) {
        livePriceDisplay.classList.remove('is-invisible');
        livePriceDisplay.innerHTML = `
            <p>قیمت لحظه‌ای: <b id="crypto-live-price-value">
                <span class="skeleton skeleton-text" style="width: 120px; display: inline-block; height: 1.2rem; vertical-align: middle;"></span>
            </b> 
               <span style="font-size: 0.85rem; color: #95a5a6;">
                   (منبع: <span id="crypto-price-source">در حال اتصال...</span>)
               </span>
            </p>
        `;
    }

    if (calculateBtn) {
        calculateBtn.disabled = true;
    }
}
async function handleCryptoSelection(event) {
    const li = event.target.closest('li');
    if (!li || !li.dataset.id) return;

    const coinId = li.dataset.id;
    const coinName = li.dataset.name;
    const coinSymbol = li.dataset.symbol.toUpperCase();

    const imgElement = li.querySelector('img');
    let coinImage = imgElement ? imgElement.src : '';


    if (coinImage.includes('/thumb/')) {
        coinImage = coinImage.replace('/thumb/', '/large/');
    }

    selectedCustomCoin = {
        id: coinId,
        name: coinName,
        symbol: coinSymbol,
        image: coinImage
    };

    localStorage.setItem('selectedCustomCoin', JSON.stringify(selectedCustomCoin));
    document.getElementById('crypto-search-modal').classList.add('hidden');

    activateCustomCoinTab();

    const customInput = document.getElementById('crypto-custom');
    if (customInput) {
        customInput.checked = true;
        customInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    showCryptoLoadingState();
    updateCryptoPriceSourceDisplay('در حال اتصال...');

    try {
        const marketRes = await fetch(`${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${coinId}`);
        if (!marketRes.ok) throw new Error("خطا در دریافت اطلاعات");

        const marketData = await marketRes.json();

        if (marketData && marketData[0]) {
            const priceInfo = marketData[0];
            const priceData = {
                price: priceInfo.current_price,
                changeAmount: priceInfo.price_change_24h || 0,
                changePercent: (priceInfo.price_change_percentage_24h || 0).toFixed(2),
                direction: (priceInfo.price_change_24h || 0) >= 0 ? "high" : "low",
            };
            updatePriceData(selectedCustomCoin.name, priceData, 'Coingecko');
        }
    } catch (error) {
        console.error("Coin selection error:", error);
    }

    subscribeToCryptoPrice(coinId, coinSymbol);
    showToast(`قیمت ${coinName} (${coinSymbol}) در حال دریافت...`, "success");
}
async function handleRefreshSummary() {
    const refreshBtn = document.getElementById('refresh-summary-btn');
    if (!refreshBtn || refreshBtn.classList.contains('is-loading')) return;
    refreshBtn.classList.add('is-loading');
    refreshBtn.disabled = true;
    showToast("در حال به‌روزرسانی قیمت‌ها و سبد دارایی...", "warning");
    try {
        await fetchPricesByScraping(false);
        loadFilteredPortfolioData(false);
        showToast("خلاصه سبد دارایی با موفقیت به‌روز شد.", "success");
    } catch (error) {
        console.error("Manual summary refresh failed:", error);
    } finally {
        refreshBtn.classList.remove('is-loading');
        refreshBtn.disabled = false;
    }
}
function handleBackup() {
    if (!window.currentPortfolioData || window.currentPortfolioData.length === 0) {
        showToast("سبد دارایی برای پشتیبان‌گیری خالی است.", "warning");
        return;
    }

    const dataStr = JSON.stringify(window.currentPortfolioData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    const dateString = new Date().toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    link.setAttribute("href", url);
    link.setAttribute("download", `goldcalc-portfolio-backup-${dateString}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("فایل پشتیبان با موفقیت دانلود شد.", "success");
}
function handleRestoreFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const restoredData = JSON.parse(e.target.result);
            if (!Array.isArray(restoredData) || (restoredData.length > 0 && !restoredData[0].goldType)) {
                throw new Error("فایل پشتیبان معتبر نیست.");
            }

            showConfirmationModal(
                "آیا می‌خواهید این فایل را بازیابی کنید؟ تمام داده‌های فعلی شما جایگزین خواهد شد.",
                () => {
                    if (!currentUser) {
                        localStorage.setItem(HISTORY_KEY_GUEST, JSON.stringify(restoredData));
                        loadPortfolio(true);
                        showToast("سبد دارایی با موفقیت بازیابی شد.", "success");
                    } else {
                        showToast("برای کاربران وارد شده، این قابلیت در حال توسعه است.", "warning");
                    }
                },
                "بازیابی کن",
                "primary"
            );

        } catch (error) {
            showToast(error.message || "خطا در خواندن فایل پشتیبان.", "error");
        }
    };
    reader.readAsText(file);

    event.target.value = null;
}
function setupLiveVisitorCounter() {
    const rtdb = firebase.database();
    const onlineUsersRef = rtdb.ref('online_users');
    const myConnectionRef = onlineUsersRef.push();
    myConnectionRef.onDisconnect().remove();
    myConnectionRef.set(true);
    const container = document.getElementById('live-visitors-container');
    const countElement = document.getElementById('live-visitor-count');
    onlineUsersRef.on('value', (snapshot) => {
        const count = snapshot.numChildren();
        if (countElement) {
            countElement.textContent = formatNumber(count);
            container.style.opacity = '1';
        }
    });
}
function updateCryptoPriceSourceDisplay(sourceName) {
    const sourceElement = document.getElementById('crypto-price-source');

    if (!sourceElement) return;
    if (sourceName && sourceName.trim() !== '') {
        sourceElement.textContent = sourceName;
        sourceElement.style.display = 'inline-block';
        sourceElement.style.color = '#2ecc71';
        sourceElement.style.fontWeight = '600';
    } else {
        sourceElement.textContent = 'نامشخص';
        sourceElement.style.display = 'inline-block';
        sourceElement.style.color = '#95a5a6';
    }
}
function resetCryptoSelectionUI() {
    const customInput = document.getElementById('crypto-custom');
    const customLabel = document.getElementById('custom-coin-label');
    if (customLabel) {
        customLabel.textContent = 'coin';
        customLabel.style.cursor = 'not-allowed';
        customLabel.style.opacity = '0.5';
    }
    if (customInput) {
        customInput.disabled = true;
        customInput.checked = false;
    }
    updateCryptoPriceSourceDisplay('');
    const usdtRadio = document.getElementById('crypto-usdt');
    if (usdtRadio && !usdtRadio.checked) {
        usdtRadio.checked = true;
        usdtRadio.dispatchEvent(new Event('change'));
    }
}
function subscribeToCryptoPrice(coinId, coinSymbol) {
    const binanceSymbol = `${coinSymbol.toLowerCase()}usdt`;
    unsubscribeFromCryptoPrice();

    const liveDisplay = document.getElementById('crypto-live-price-display');
    if (liveDisplay) liveDisplay.classList.remove('is-invisible');

    updateCryptoPriceSourceDisplay('در حال اتصال...');

    const cryptoName = selectedCustomCoin ? selectedCustomCoin.name : coinSymbol;

    if (binanceSymbols.has(binanceSymbol)) {
        connectBinanceStream(binanceSymbol);
    } else {
        fetchCryptoPriceFromCoingecko(coinId, coinSymbol, cryptoName);
        const interval = setInterval(() => {
            if (selectedCustomCoin?.symbol === coinSymbol) {
                fetchCryptoPriceFromCoingecko(coinId, coinSymbol, cryptoName);
            } else clearInterval(interval);
        }, 30000);
    }
}
function connectBinanceStream(symbol) {
    const wsUrl = `wss://stream.binance.com:9443/ws/${symbol}@ticker`;
    const ws = new WebSocket(wsUrl);
    let priceReceived = false;

    const baseSymbol = symbol.replace('usdt', '').toUpperCase();
    let targetName = baseSymbol;
    if (selectedCustomCoin && selectedCustomCoin.symbol === baseSymbol) {
        targetName = selectedCustomCoin.name;
    }

    const timeout = setTimeout(() => {
        if (!priceReceived) forceFallbackToCoingecko(symbol);
    }, 8000);

    ws.onopen = () => {
        binanceSymbols.add(symbol);
    };

    ws.onmessage = (e) => {
        try {
            const data = JSON.parse(e.data);
            const price = parseFloat(data.c);

            if (price > 0) {
                priceReceived = true;
                clearTimeout(timeout);
                updateCryptoLivePrice(price.toFixed(8), targetName, 'Binance');
            }
        } catch (err) {
            console.error(err);
        }
    };

    ws.onerror = ws.onclose = () => {
        binanceSymbols.delete(symbol);
        activeSockets.delete(symbol);
        if (!priceReceived) forceFallbackToCoingecko(symbol);
    };

    activeSockets.set(symbol, ws);
}
async function fetchCryptoPriceFromCoingecko(coinId, coinSymbol, cryptoName) {
    try {
        const targetKey = cryptoName || coinSymbol.toUpperCase();

        const searchRes = await fetch(`${COINGECKO_PROXY_URL}?query=${coinSymbol.toLowerCase()}`);
        if (!searchRes.ok) throw new Error(`Proxy search failed`);

        const searchData = await searchRes.json();
        const coin = searchData.coins?.find(c => c.symbol.toUpperCase() === coinSymbol.toUpperCase());

        if (!coin || !coin.id) throw new Error(`ID not found`);

        const marketRes = await fetch(`${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${coin.id}`);
        if (!marketRes.ok) throw new Error(`Market API failed`);

        const marketData = await marketRes.json();
        if (marketData && marketData[0]) {
            const price = marketData[0].current_price;
            if (price) {
                updateCryptoLivePrice(parseFloat(price).toFixed(8), targetKey, 'Coingecko');
                return;
            }
        }
    } catch (err) {
        console.error(`Coingecko error for ${coinSymbol}:`, err);
    }

    if (!goldPrices[cryptoName || coinSymbol]?.price) {
        document.getElementById('crypto-live-price-value').textContent = 'ناموجود';
        updateCryptoPriceSourceDisplay('خطا');
    }
}
function updateCryptoLivePrice(price, keyName, source) {
    const numericPrice = parseFloat(price);

    if (isNaN(numericPrice) || numericPrice <= 0) return;

    if (!goldPrices[keyName]) {
        goldPrices[keyName] = {};
    }
    goldPrices[keyName].price = numericPrice;
    goldPrices[keyName].source = source;

    const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');
    const isCustomTab = selectedRadio && selectedRadio.id === 'crypto-custom';

    if (isCustomTab && selectedCustomCoin && selectedCustomCoin.name === keyName) {
        const priceValueElement = document.getElementById('crypto-live-price-value');
        const displayElement = document.getElementById('crypto-live-price-display');
        const calcBtn = document.getElementById('calculate-crypto-btn');

        if (priceValueElement) {
            priceValueElement.innerHTML = `${numericPrice} USDT`;
        }
        if (displayElement) displayElement.classList.remove('is-invisible');
        if (calcBtn) calcBtn.disabled = false;

        updateCryptoPriceSourceDisplay(source || 'نامشخص');

        validateCryptoForm(false);
    }
}
function unsubscribeFromCryptoPrice() {
    const portfolioSymbols = new Set();

    if (window.currentPortfolioData) {
        window.currentPortfolioData.forEach(item => {
            if (item.status === 'active' && item.goldType === 'ارز دیجیتال' && item.cryptoSymbol) {
                portfolioSymbols.add(item.cryptoSymbol.toUpperCase());
            }
        });
    }

    for (let [key, ws] of activeSockets.entries()) {
        const parts = key.split('-');
        if (parts.length > 1) {
            const symbolInKey = parts[1].replace('usdt', '').replace('-usdt', '').toUpperCase();

            if (portfolioSymbols.has(symbolInKey)) {
                continue;
            }
        }

        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
            ws.close();
        }
        activeSockets.delete(key);
    }

    const symbolsToKeep = new Set();
    binanceSymbols.forEach(sym => {
        const shortSym = sym.replace('usdt', '').toUpperCase();
        if (portfolioSymbols.has(shortSym)) {
            symbolsToKeep.add(sym);
        }
    });
    binanceSymbols = symbolsToKeep;

    updateCryptoPriceSourceDisplay('');
    const livePriceVal = document.getElementById('crypto-live-price-value');
    if (livePriceVal) livePriceVal.textContent = 'در حال بارگذاری...';

    const calcBtn = document.getElementById('calculate-crypto-btn');
    if (calcBtn) calcBtn.disabled = true;
}
function restoreCustomCoinSource() {
    if (!selectedCustomCoin) return;
    const symbol = selectedCustomCoin.symbol.toLowerCase();
    const binanceSymbol = `${symbol}usdt`;
    if (binanceSymbols.has(binanceSymbol) || activeSockets.has(binanceSymbol)) {
        updateCryptoPriceSourceDisplay('Binance');
    } else {
        updateCryptoPriceSourceDisplay('Coingecko');
    }
}
function connectOKXStream(symbol) {
    const wsUrl = `wss://ws.okx.com:8443/ws/v5/public`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        ws.send(JSON.stringify({
            op: "subscribe",
            args: [{ channel: "tickers", instId: symbol.toUpperCase() }]
        }));
        console.log(`OKX stream subscribed to ${symbol}`);
    };

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.data && msg.data[0]) {
            const price = parseFloat(msg.data[0].last).toFixed(6);
            updateCryptoLivePrice(price, symbol.replace('-usdt', '').toUpperCase(), 'OKX');
        }
    };

    ws.onclose = () => {
        setTimeout(() => connectOKXStream(symbol), 5000);
    };

    activeSockets.set(symbol, ws);
}
function setupSidebar() {
    const sidebar = document.getElementById('desktop-sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const sections = document.querySelectorAll('main section[id]');

    if (!sidebar || !toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
        const isCollapsed = sidebar.classList.toggle('collapsed');
        document.body.classList.toggle('sidebar-open', !isCollapsed);
        document.body.classList.toggle('sidebar-collapsed', isCollapsed);
        localStorage.setItem('sidebarState', isCollapsed ? 'collapsed' : 'open');
    });

    const savedState = localStorage.getItem('sidebarState');
    if (savedState === 'collapsed') {
        sidebar.classList.add('collapsed');
        document.body.classList.add('sidebar-collapsed');
    } else {
        document.body.classList.add('sidebar-open');
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                sidebarLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}` || (id.includes('order') && link.getAttribute('href') === '#summary-orders-wrapper')) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { rootMargin: "-50% 0px -50% 0px" });

    sections.forEach(section => observer.observe(section));

    sidebarLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
}
function setupWebSocketPrice(symbol) {
    if (priceStreams.has(symbol) || !symbol.endsWith('USDT')) return;

    const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@ticker`);
    priceStreams.set(symbol, ws);

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        const baseSymbol = symbol.replace('USDT', '').toUpperCase();

        const cryptoName = (selectedCustomCoin && selectedCustomCoin.symbol === baseSymbol) ? selectedCustomCoin.name : null;

        if (cryptoName) {
            const priceData = {
                price: parseFloat(data.c),
                changeAmount: parseFloat(data.p),
                changePercent: parseFloat(data.P).toFixed(2),
                direction: parseFloat(data.p) >= 0 ? "high" : "low",
            };

            if (isNaN(priceData.price)) return;

            prevGoldPrices[cryptoName] = goldPrices[cryptoName] ? { ...goldPrices[cryptoName] } : null;
            goldPrices[cryptoName] = priceData;

            updatePriceInTable(cryptoName, priceData);
            updateCryptoUI();
            updatePortfolioPLValues();
        }
    };
    ws.onerror = () => {
        fetchPriceHTTP(symbol.toUpperCase());
    };
}
function closeWebSocketPrice(symbol) {
    const ws = priceStreams.get(symbol);
    if (ws) {
        ws.close();
        priceStreams.delete(symbol);
    }
}
function setupBinanceWebSockets() {
    const binanceSocket = new WebSocket("wss://stream.binance.com:9443/ws");

    binanceSocket.onopen = function () {
        const binanceStreams = Object.values(CRYPTO_INFO)
            .filter((c) => c.source === "binance")
            .map((c) => `${c.id}usdt@ticker`);
        binanceSocket.send(JSON.stringify({ method: "SUBSCRIBE", params: binanceStreams, id: 1 }));
    };

    binanceSocket.onmessage = function (event) {
        const data = JSON.parse(event.data);
        if (data && data.s) {
            const symbol = data.s.toLowerCase().replace("usdt", "");
            const cryptoEntry = Object.entries(CRYPTO_INFO).find(([_, info]) => info.id === symbol);
            if (cryptoEntry) {
                const cryptoName = cryptoEntry[0];
                const priceData = {
                    price: parseFloat(data.c),
                    changeAmount: parseFloat(data.p),
                    changePercent: parseFloat(data.P).toFixed(2),
                    direction: parseFloat(data.p) >= 0 ? "high" : "low",
                    source: 'Binance'
                };
                if (isNaN(priceData.price)) return;
                updatePriceData(cryptoName, priceData);
            }
        }
    };

    binanceSocket.onclose = () => {
        setTimeout(setupBinanceWebSockets, 10000);
    };

    binanceSocket.onerror = (err) => {
        console.error("⚠️ Binance WebSocket error:", err);
        binanceSocket.close();
    };
}
function displaySkeletonLoader() {
    let skeletonHTML = "<tbody>";
    const numRows = Object.keys(CRYPTO_INFO).length + Object.keys(CURRENCY_INFO).length + Object.keys(GOLD_FUNDS_INFO).length + 4;
    for (let i = 0; i < numRows; i++) {
        skeletonHTML += `<tr><td><div class="skeleton skeleton-text"></div></td><td><div class="price-cell-content"><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text short"></div></div></td></tr>`;
    }
    skeletonHTML += "</tbody>";
    priceTable.innerHTML = `<thead><tr><th>نوع</th><th>قیمت (تومان)</th></tr></thead>${skeletonHTML}`;
}
function updateLivePrices() {
    document
        .querySelectorAll(
            "#goldTable tr[data-key], #sticky-gold-table tr[data-key]",
        )
        .forEach((row) => {
            const key = row.dataset.key;
            const currentPriceData = goldPrices[key];
            const prevPriceData = prevGoldPrices[key];

            const priceCell = row.cells[1];
            if (priceCell) {
                priceCell.innerHTML = createPriceCellHTML(currentPriceData, key);
            }

            if (
                !currentPriceData ||
                !prevPriceData ||
                currentPriceData.price === prevPriceData.price
            ) {
                return;
            }

            const flashClass =
                currentPriceData.price > prevPriceData.price
                    ? "flash-up"
                    : "flash-down";
            row.classList.add(flashClass);
            setTimeout(() => row.classList.remove(flashClass), 1500);
        });
}
function reuseCalculation(item) {
    const fieldsToHighlight = [];
    if (item.goldType === "ارز") {
        showMobileSection("currency-card");
        document
            .getElementById("currency-card")
            .scrollIntoView({ behavior: "smooth" });
        const currencyRadio = document.querySelector(
            `input[name="currency-tabs"][value="${item.currencyName}"]`,
        );
        if (currencyRadio) {
            currencyRadio.checked = true;
            currencyRadio.dispatchEvent(new Event("change"));
        }
        document.getElementById("price-mode-manual").checked = true;
        document
            .getElementById("price-mode-manual")
            .dispatchEvent(new Event("change"));
        fieldsToHighlight.push(
            document.getElementById("currency-amount"),
            document.getElementById("currency-manual-price"),
        );
        document.getElementById("currency-amount").value = item.amount;
        document.getElementById("currency-manual-price").value = formatterPrice(
            item.basePriceUsed,
        );
        validateCurrencyForm(false);
    } else if (item.goldType === "ارز دیجیتال") {
        showMobileSection("crypto-card");
        document
            .getElementById("crypto-card")
            .scrollIntoView({ behavior: "smooth" });
        const cryptoRadio = document.querySelector(
            `input[name="crypto-tabs"][value="${item.cryptoName}"]`,
        );
        if (cryptoRadio) {
            cryptoRadio.checked = true;
            cryptoRadio.dispatchEvent(new Event("change"));
        }
        document.getElementById("crypto-price-mode-manual").checked = true;
        document
            .getElementById("crypto-price-mode-manual")
            .dispatchEvent(new Event("change"));
        fieldsToHighlight.push(
            document.getElementById("crypto-amount"),
            document.getElementById("crypto-manual-price"),
        );
        document.getElementById("crypto-amount").value = item.amount;
        document.getElementById("crypto-manual-price").value = formatterPrice(
            item.basePriceUsed,
        );
        validateCryptoForm(false);
    } else if (item.goldType === "صندوق طلا") {
        showMobileSection("gold-funds-card");
        document
            .getElementById("gold-funds-card")
            .scrollIntoView({ behavior: "smooth" });
        const fundRadio = document.querySelector(
            `input[name="gold-funds-tabs"][value="${item.fundName}"]`,
        );
        if (fundRadio) {
            fundRadio.checked = true;
            fundRadio.dispatchEvent(new Event("change"));
        }
        document.getElementById("gold-funds-price-mode-manual").checked = true;
        document
            .getElementById("gold-funds-price-mode-manual")
            .dispatchEvent(new Event("change"));
        fieldsToHighlight.push(
            document.getElementById("gold-funds-amount"),
            document.getElementById("gold-funds-manual-price"),
        );
        document.getElementById("gold-funds-amount").value = item.amount;
        document.getElementById("gold-funds-manual-price").value = formatterPrice(
            item.basePriceUsed,
        );
        validateGoldFundsForm(false);
    } else {
        showMobileSection("calculator-card");
        document
            .getElementById("calculator-card")
            .scrollIntoView({ behavior: "smooth" });
        document.getElementById("radio-2").checked = true;
        switchCalculatorMode("manual");
        const typeToSelect = item.goldType || "نو/زینتی";
        const radioToSelect = document.querySelector(
            `input[name="gold-type-manual-tabs"][value="${typeToSelect}"]`,
        );
        if (radioToSelect) {
            radioToSelect.checked = true;
            radioToSelect.dispatchEvent(new Event("change"));
        }
        fieldsToHighlight.push(document.getElementById("weight-manual"));
        document.getElementById("weight-manual").value = item.weight || "";
        if (item.goldType === "آب‌شده") {
            document.getElementById("carat-manual").value = item.carat || "";
            fieldsToHighlight.push(document.getElementById("carat-manual"));
        } else {
            const caratRadio = document.getElementById(`carat-manual-${item.carat}`);
            if (caratRadio) {
                caratRadio.checked = true;
                caratRadio.dispatchEvent(new Event("change"));
            }
        }
        document.getElementById("commission-manual").value = item.commission || "";
        document.getElementById("profit-manual").value = item.profit || "";
        document.getElementById("tax-manual").value = item.tax || "";
        document.getElementById("price-manual").value = formatterPrice(
            item.basePriceUsed,
        );
        validateForm(manualCalcForm, manualCalcButton, false);
    }
    fieldsToHighlight.forEach((field) => {
        if (field) {
            const parentInp = field.closest(".inp");
            if (parentInp) {
                parentInp.classList.add("flash-highlight");
                setTimeout(() => parentInp.classList.remove("flash-highlight"), 1500);
            }
            field.dispatchEvent(new Event("input"));
        }
    });
}
function loadFilteredOrders(
    orders,
    container,
    currentPrice18,
    isReset,
    isSoldList,
) {
    const searchTerm = historySearchInput.value.toLowerCase();
    const filter = historyFilterSelect.value;
    const sort = historySortSelect.value;
    let filteredOrders = orders.filter(
        (item) =>
            (filter === "all" || item.goldType === filter) &&
            (!searchTerm.trim() ||
                (item.goldType === "ارز"
                    ? `${item.currencyName} ${item.amount}`
                    : item.goldType === "ارز دیجیتال"
                        ? `${item.cryptoName} ${item.amount}`
                        : item.goldType === "صندوق طلا"
                            ? `${item.fundName} ${item.amount}`
                            : `${item.goldType} ${item.weight} ${item.carat}`
                )
                    .toLowerCase()
                    .includes(searchTerm)),
    );
    filteredOrders.sort((a, b) => {
        if (sort === "date-asc") return new Date(a.date) - new Date(b.date);
        let profitA = calculateProfitLoss(a, currentPrice18);
        let profitB = calculateProfitLoss(b, currentPrice18);
        if (sort === "profit-desc") return profitB - profitA;
        if (sort === "loss-desc") return profitA - profitB;
        return new Date(b.date) - new Date(a.date);
    });
    const itemsShown = isSoldList ? soldItemsShown : activeItemsShown;
    const ordersToShow = filteredOrders.slice(
        itemsShown,
        itemsShown + ITEMS_PER_PAGE,
    );
    const fragment = document.createDocumentFragment();
    const emptyStateMessage = isSoldList
        ? "سفارش فروخته شده‌ای یافت نشد."
        : "شما هنوز دارایی فعالی ندارید.";
    if (filteredOrders.length === 0 && isReset) {
        container.innerHTML = `<div class="history-empty-state"><p>${emptyStateMessage}</p></div>`;
    } else {
        ordersToShow.forEach((item, index) => {
            const itemArticle = renderPortfolioItem(item, currentPrice18, isReset);
            itemArticle.style.animationDelay = `${index * 80}ms`;
            fragment.appendChild(itemArticle);
        });
        container.appendChild(fragment);
    }
    const showMoreBtn = isSoldList ? showMoreSoldBtn : showMoreActiveBtn;
    const newTotalShown = itemsShown + ordersToShow.length;
    if (isSoldList) {
        soldItemsShown = newTotalShown;
    } else {
        activeItemsShown = newTotalShown;
    }
    showMoreBtn.classList.toggle(
        "hidden",
        newTotalShown >= filteredOrders.length,
    );
}
function updateCryptoManualPriceHelper() {
    const selectedRadio = document.querySelector('input[name="crypto-tabs"]:checked');
    const manualHelper = document.getElementById('manual-crypto-price-helper');

    if (!selectedRadio) {
        manualHelper.classList.add("hidden");
        return;
    }


    let cryptoKey;
    let cryptoInfo;
    const tetherKey = 'تتر/USDT';

    if (selectedRadio.id === 'crypto-custom') {
        cryptoInfo = selectedCustomCoin;
        cryptoKey = selectedCustomCoin ? selectedCustomCoin.name : null;
    } else {
        const entry = Object.entries(CRYPTO_INFO).find(([k, info]) => info.name === selectedRadio.value);
        if (entry) {
            cryptoKey = entry[0];
            cryptoInfo = entry[1];
        }
    }

    if (!cryptoInfo || !cryptoKey) {
        manualHelper.classList.add("hidden");
        return;
    }

    const isTetherSelected = cryptoInfo.id === "tether";
    const livePriceData = goldPrices[cryptoKey];

    if (!livePriceData || typeof livePriceData.price === 'undefined') {
        manualHelper.classList.add("hidden");
        return;
    }

    let displayPrice = "";
    let displayUnit = "";

    if (isTetherSelected) {
        displayPrice = formatterPrice(livePriceData.price);
        displayUnit = "تومان";
    } else {
        const baseCurrency = document.querySelector('input[name="crypto-base-tabs"]:checked').value;
        if (baseCurrency === 'toman') {
            const usdtPriceInToman = goldPrices[tetherKey]?.price;
            if (usdtPriceInToman) {
                displayPrice = formatterPrice(Math.round(livePriceData.price * usdtPriceInToman));
                displayUnit = "تومان";
            } else {
                manualHelper.classList.add("hidden");
                return;
            }
        } else {
            displayPrice = formatterUSDT(livePriceData.price);
            displayUnit = "USDT";
        }
    }

    document.getElementById('manual-crypto-price-label').textContent = "قیمت لحظه‌ای:";
    document.getElementById('current-live-crypto-price').textContent = `${displayPrice} ${displayUnit}`;
    manualHelper.classList.remove("hidden");
}
function animatePriceValue(element, start, end, formatter, unit = "") {
    if (!element || start === end) return;

    const isUp = end > start;
    const colorClass = isUp ? "price-up" : "price-down";

    element.classList.add(colorClass);

    let startTimestamp = null;
    const duration = 800;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = progress * (end - start) + start;

        element.textContent = `${formatter(current)} ${unit}`.trim();

        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            setTimeout(() => element.classList.remove(colorClass), 1000);
        }
    };
    window.requestAnimationFrame(step);
}
function debounce(func, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}
function createPriceCellHTML(priceData, key, isStale = false) {
    if (!priceData || priceData.price === undefined) return createSkeletonPriceCellHTML();

    let cryptoInfo = CRYPTO_INFO[key] || (selectedCustomCoin && key === selectedCustomCoin.name ? selectedCustomCoin : null) || portfolioCustomCoins.get(key);

    const isTether = key === 'تتر/USDT' || key === 'Tether';
    const isUsdtBasedCrypto = cryptoInfo && !isTether;

    const unit = isUsdtBasedCrypto ? "$" : "تومان";
    const priceDisplay = isUsdtBasedCrypto
        ? formatterUSDT(priceData.price)
        : formatterPrice(priceData.price);

    const staleIcon = isStale ? '<span title="قیمت قدیمی" style="font-size: 0.8em; margin-right: 4px;cursor:progress";>⏳</span>' : '';

    let changeHTML = '';
    if (priceData.changePercent !== undefined && priceData.changeAmount !== undefined) {
        let directionClass = "";
        const changeAmount = priceData.changeAmount;

        const threshold = isUsdtBasedCrypto ? 0.001 : 1;

        if (changeAmount > threshold) directionClass = "up";
        else if (changeAmount < -threshold) directionClass = "down";

        const arrowHTML = directionClass === "up"
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>`
            : directionClass === "down"
                ? `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`
                : '';

        const changeAmountDisplay = isUsdtBasedCrypto
            ? formatterUSDT(Math.abs(changeAmount))
            : formatterPrice(Math.round(Math.abs(changeAmount)));

        changeHTML = `
            <div class="price-change ${directionClass}" data-price-change>
                ${arrowHTML}
                <span class="change-amount" data-change-amount>${changeAmountDisplay}</span>
                <span class="change-percent" data-change-percent">(${priceData.changePercent}%)</span>
            </div>`;
    }

    return `
        <div class="price-cell-content">
            <span class="price-value" data-price-value>${staleIcon}${priceDisplay} ${unit}</span>
            ${changeHTML}
        </div>`;
}
function applyInitialTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    document.body.classList.toggle('dark-mode', currentTheme === 'dark');
    updateThemeIcons(currentTheme);
    const themeToggleMobile = document.getElementById('theme-toggle-mobile');
    if (themeToggleMobile) {
        themeToggleMobile.checked = (currentTheme === 'dark');
    }

    const savedLiquidGlass = localStorage.getItem('liquidGlassEnabled') === 'true';
    document.body.classList.toggle('liquid-glass-enabled', savedLiquidGlass);
    const liquidGlassToggleDesktop = document.getElementById('liquidglass-toggle-desktop');
    const liquidGlassToggleMobile = document.getElementById('liquidglass-toggle-mobile');
    if (liquidGlassToggleDesktop) liquidGlassToggleDesktop.checked = savedLiquidGlass;
    if (liquidGlassToggleMobile) liquidGlassToggleMobile.checked = savedLiquidGlass;
}
function toggleTheme() {
    const isDarkMode = document.body.classList.toggle("dark-mode");
    const newTheme = isDarkMode ? "dark" : "light";
    localStorage.setItem("theme", newTheme);
    updateThemeIcons(newTheme);

    const themeToggleMobile = document.getElementById('theme-toggle-mobile');
    if (themeToggleMobile) {
        themeToggleMobile.checked = isDarkMode;
    }
}
function toggleLiquidGlass(enabled) {
    document.body.classList.toggle('liquid-glass-enabled', enabled);
    localStorage.setItem('liquidGlassEnabled', enabled ? 'true' : 'false');

    const liquidGlassToggleDesktop = document.getElementById('liquidglass-toggle-desktop');
    const liquidGlassToggleMobile = document.getElementById('liquidglass-toggle-mobile');
    if (liquidGlassToggleDesktop) liquidGlassToggleDesktop.checked = enabled;
    if (liquidGlassToggleMobile) liquidGlassToggleMobile.checked = enabled;
}
function triggerHaptic(pattern = 10) {
    if (navigator.vibrate) {
        navigator.vibrate(pattern);
    }
}
function animateFlyToPortfolio(startBtn) {
    const isMobile = window.innerWidth <= 991;
    let targetSelector = '';

    if (isMobile) {
        targetSelector = '.mobile-nav-btn[data-target="summary-orders-wrapper"]';
    } else {
        targetSelector = 'a[href="#summary-orders-wrapper"]';
    }

    const targetElement = document.querySelector(targetSelector);

    if (!startBtn || !targetElement) return;

    const startRect = startBtn.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();

    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;

    const flyer = document.createElement('div');
    flyer.className = 'flying-item';
    flyer.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>';

    flyer.style.left = `${startX}px`;
    flyer.style.top = `${startY}px`;

    document.body.appendChild(flyer);

    requestAnimationFrame(() => {
        flyer.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(0.5)`;
        flyer.style.opacity = '0';
    });

    setTimeout(() => {
        if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
        triggerHaptic(5);

        targetElement.style.transform = "scale(1.2)";
        setTimeout(() => targetElement.style.transform = "", 200);

    }, 800);
}
function setupBottomSheetSwipe() {
    const modals = document.querySelectorAll('.modal-overlay');

    modals.forEach(modal => {
        const content = modal.querySelector('.modal-content');
        if (!content) return;

        let startY = 0;
        let currentY = 0;
        let isDragging = false;

        content.addEventListener('touchstart', (e) => {

            const scrollableTarget = e.target.closest('ul, .duplicate-list-container, [style*="overflow-y: auto"]');

            if (scrollableTarget && scrollableTarget.scrollTop > 0) {
                isDragging = false;
                return;
            }

            if (content.scrollTop === 0) {
                startY = e.touches[0].clientY;
                isDragging = true;
                content.style.transition = 'none';
            }
        }, { passive: true });

        content.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentY = e.touches[0].clientY;
            const diff = currentY - startY;

            if (diff > 0) {
                if (e.cancelable) e.preventDefault();
                content.style.transform = `translateY(${diff}px)`;
            }
        }, { passive: false });

        content.addEventListener('touchend', () => {
            if (!isDragging) return;
            isDragging = false;
            content.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';

            const diff = currentY - startY;

            if (diff > 100) {
                modal.classList.add('hidden');
                setTimeout(() => {
                    content.style.transform = '';
                }, 300);
            } else {
                content.style.transform = '';
            }
        });
    });
}
function updateCurrencyManualPriceHelper() {
    const selectedRadio = document.querySelector('input[name="currency-tabs"]:checked');
    if (!selectedRadio) return;

    const isCustom = selectedRadio.id === 'currency-custom';
    const currencyName = isCustom && selectedCustomCurrency ? selectedCustomCurrency.name : selectedRadio.value;

    const livePriceData = goldPrices[currencyName];
    const helper = document.getElementById('manual-currency-price-helper');
    const priceSpan = document.getElementById('current-live-currency-price');

    if (livePriceData && livePriceData.price) {
        if (priceSpan) priceSpan.textContent = formatterPrice(livePriceData.price);
        if (helper) helper.classList.remove('hidden');
    } else {
        if (helper) helper.classList.add('hidden');
    }
}
function isItemDuplicate(localItem, onlineItem) {
    if (localItem.goldType !== onlineItem.goldType) return false;

    const nameMatch =
        (localItem.coinName === onlineItem.coinName) &&
        (localItem.currencyName === onlineItem.currencyName) &&
        (localItem.fundName === onlineItem.fundName) &&
        (localItem.cryptoName?.toLowerCase() === onlineItem.cryptoName?.toLowerCase());

    if (!nameMatch) return false;

    const localAmount = parseFloat(localItem.amount || localItem.weight || 0);
    const onlineAmount = parseFloat(onlineItem.amount || onlineItem.weight || 0);
    if (Math.abs(localAmount - onlineAmount) > 0.001) return false;

    const localPrice = parseFloat(localItem.basePriceUsed || 0);
    const onlinePrice = parseFloat(onlineItem.basePriceUsed || 0);
    if (Math.abs(localPrice - onlinePrice) > 100) return false;

    return true;
}
async function uploadItemsToFirestore(itemsToUpload) {
    if (itemsToUpload.length === 0) {
        localStorage.removeItem(HISTORY_KEY_GUEST);
        showToast("همگام‌سازی کامل شد (مورد جدیدی برای افزودن نبود).", "success");
        return;
    }

    const batch = db.batch();
    const userItemsRef = db.collection("orders").doc(currentUser.uid).collection("items");

    itemsToUpload.forEach((item) => {
        const { id, ...itemData } = item;
        batch.set(userItemsRef.doc(), { ...itemData, status: "active" });
    });

    try {
        await batch.commit();
        localStorage.removeItem(HISTORY_KEY_GUEST);
        showToast(`${itemsToUpload.length} مورد با موفقیت همگام‌سازی شد!`, "success");
        loadPortfolio(true);
    } catch (error) {
        console.error("Error uploading batch:", error);
        showToast("خطا در ذخیره‌سازی نهایی.", "error");
    }
}
function showSyncConflictModal(duplicates, newItems) {
    const modal = document.getElementById('sync-conflict-modal');
    const listContainer = document.getElementById('duplicate-items-list');

    listContainer.innerHTML = '';
    duplicates.forEach(item => {
        const name = item.coinName || item.currencyName || item.fundName || item.cryptoName || item.goldType;
        const amount = item.amount || item.weight;
        const price = formatterPrice(item.basePriceUsed);

        const div = document.createElement('div');
        div.className = 'duplicate-item-row';
        div.innerHTML = `
            <span>${name} (${amount}) - خرید: ${price}</span>
            <span class="duplicate-tag">تکراری</span>
        `;
        listContainer.appendChild(div);
    });

    modal.classList.remove('hidden');

    const btnSkip = document.getElementById('btn-sync-skip');
    const btnForce = document.getElementById('btn-sync-force');
    const btnCancel = document.getElementById('btn-sync-cancel');

    btnSkip.onclick = async () => {
        const originalText = btnSkip.innerText;
        btnSkip.innerText = "در حال انجام...";
        btnSkip.disabled = true;
        btnForce.disabled = true;
        btnCancel.disabled = true;

        try {
            await uploadItemsToFirestore(newItems);
            modal.classList.add('hidden');
        } finally {
            btnSkip.innerText = originalText;
            btnSkip.disabled = false;
            btnForce.disabled = false;
            btnCancel.disabled = false;
        }
    };

    btnForce.onclick = async () => {
        const originalText = btnForce.innerText;
        btnForce.innerText = "در حال انجام...";
        btnForce.disabled = true;
        btnSkip.disabled = true;
        btnCancel.disabled = true;

        try {
            const allItems = [...duplicates, ...newItems];
            await uploadItemsToFirestore(allItems);
            modal.classList.add('hidden');
        } finally {
            btnForce.innerText = originalText;
            btnForce.disabled = false;
            btnSkip.disabled = false;
            btnCancel.disabled = false;
        }
    };

    btnCancel.onclick = () => {
        modal.classList.add('hidden');
        showToast("همگام‌سازی لغو شد. آیتم‌های آفلاین باقی ماندند.", "warning");
    };
}

function updateSellModalIfOpen() {
     if (!sellModalCurrentItemId || document.getElementById('sell-modal').classList.contains('hidden')) return;

     const item = window.currentPortfolioData.find(i => i.id === sellModalCurrentItemId);
    if (!item) return;

     let livePrice = 0;
    let unit = "تومان";
    
     if (item.goldType === "ارز دیجیتال") {
        const cryptoData = goldPrices[item.cryptoName];
        if (item.purchaseCurrency === "usdt") {
            unit = "USDT";
            livePrice = cryptoData ? cryptoData.price : 0;
        } else {
            unit = "تومان";
            let cryptoInfo = CRYPTO_INFO[item.cryptoName] || selectedCustomCoin || {};
            if (cryptoInfo && cryptoInfo.source === "binance") {
                const usdtPrice = goldPrices["تتر/USDT"]?.price;
                livePrice = cryptoData && usdtPrice ? cryptoData.price * usdtPrice : 0;
            } else {
                livePrice = cryptoData ? cryptoData.price : 0;
            }
        }
    } else if (item.goldType === "ارز") {
        const currencyData = goldPrices[item.currencyName];
        livePrice = currencyData ? currencyData.price : 0;
    } else if (item.goldType === "سکه") {
        const coinData = goldPrices[item.coinName];
        livePrice = coinData ? coinData.price : 0;
    } else if (item.goldType === "نقره") {
        const silverData = goldPrices["نقره"];
        livePrice = silverData ? silverData.price : 0;
    } else if (item.goldType === "صندوق طلا") {
        const fundData = goldPrices[item.fundName];
        livePrice = fundData ? fundData.price : 0;
    } else {
        livePrice = item.goldType === "دست دوم"
            ? goldPrices["طلای دست دوم"]?.price || 0
            : goldPrices["طلای 18 عیار"]?.price || 0;
    }

    const livePriceSpan = document.getElementById("sell-modal-live-price");
    if (livePriceSpan) {
        const formattedPrice = unit === "USDT" ? formatterUSDT(livePrice) : formatterPrice(Math.round(livePrice));
         if (livePriceSpan.textContent !== `${formattedPrice} ${unit}`) {
            // livePriceSpan.style.color = "#27ae60";  
            setTimeout(() => livePriceSpan.style.color = "", 1000);
        }
        livePriceSpan.textContent = `${formattedPrice} ${unit}`;
    }

     const radioLive = document.getElementById("sell-option-live");
    if (radioLive && radioLive.checked) {
        const plValueSpan = document.getElementById("sell-modal-pl-value");
        const confirmBtn = document.getElementById("sell-modal-confirm-btn");
        
        let purchaseValue = item.finalValue;
        if (item.goldType === "ارز دیجیتال" && item.purchaseCurrency === "usdt") {
            purchaseValue = item.basePriceUsed * item.amount;
        }

        if (livePrice > 0) {
            const currentTotalValue = livePrice * (item.amount || item.weight);
            const finalPL = currentTotalValue - purchaseValue;
            
            const formatFunc = unit === "USDT" ? formatterUSDT : (val) => formatterPrice(Math.round(val));
            const threshold = unit === "USDT" ? 0.01 : 1;
            const plClass = finalPL > threshold ? "profit" : finalPL < -threshold ? "loss" : "neutral";
            
             plValueSpan.innerHTML = `<span style="direction: ltr; display: inline-block;">${formatFunc(finalPL)}</span> ${unit}`;
            plValueSpan.className = `profit-loss-value ${plClass}`;
            
         }
    }
}