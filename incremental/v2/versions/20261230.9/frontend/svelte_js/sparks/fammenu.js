(() => {
  'use strict';
  // SPARKS-FAMILY-V2
  // SPARKS-GEO-V3
  if (document.getElementById('nevada-fammenu-overlay')) return;

  const baseSrc = (() => {
    try { return (document.currentScript && document.currentScript.src) || location.href; }
    catch (_) { return location.href; }
  })();
  const asset = (rel) => {
    try { return new URL(rel, baseSrc).href; }
    catch (_) { return 'sparks/' + rel; }
  };
  const LOGO_SRC = asset('n.webp');
  const LVMAP_SRC = asset('lv_map.webp');
  const SAMAP_SRC = asset('sa_map.webp');
  const SHOP24_LOGO = (() => {
    try { return new URL('../assets/24.png', baseSrc).href; }
    catch (_) { return 'assets/24.png'; }
  })();

  const host = document.createElement('div');
  host.id = 'nevada-fammenu-overlay';
  host.style.cssText = 'position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;font-family:"Segoe UI",-apple-system,Roboto,Arial,sans-serif;';
  const root = host.attachShadow({ mode: 'open' });

  const state = {
    open: false,
    mode: null, // 'NevadaMenu' | 'Tablet' | 'Shop24' | 'NevadaPhone'
    tab: 'main',
    bankModal: false,
    selectedZone: 0,
    shopCat: 'all',
    shopSearch: '',
    shopBuyFlash: -1,
    shopBusy: false,
    shopNotice: '',
    phoneTab: 'home',
    phoneBankSub: 'card',
    phoneSmsTo: '',
    phoneSearch: '',
    phoneExtra: { sms: [], contacts: [] }, // 'account' | 'transfer' | 'calls' | 'services'
    phoneDial: '',
    escTab: 'map',
    escPin: null,
    escZoom: 1,
    escTime: 12,
    invSel: null,
    invTab: 'items', // 'items' | 'equip' | 'guards'
    invSplit: false,
    invInfo: false,
    invSplitQty: 1,
    inv: { nick: 'Player', id: 0, lvl: 1, hp: 100, arm: 0, food: 100, money: 0, page: 0, max: 36, gc: 0 },
    invAks: Array.from({ length: 8 }, (_, i) => ({ sl: i, id: 0, n: '' })),
    invGuards: [],
    invItems: {},
    battleRes: { title: "Битва за притон", winner: "—", reward: 0, top: [] },
    auth: { mode: "login", username: "", password: "", email: "", sex: "man", skinIdx: 0 },
    dlg: { id: -1, style: 0, title: "", b1: "Принять", b2: "Отмена", body: "", selRow: 0, input: "" },
    esc: { name: 'Player', id: 0, money: 0, bank: 0, x: 0, y: 0, time: '12:00', setName: 1, setDoc: 0, setTrade: 1, setDmg: 1 },
    fam: {
      id: -1, title: 'Без семьи', desc: 'Вступите в семью или создайте свою', level: 1, currentExp: 0, totalExp: 10,
      reputation: 0, evil: 0, money: 0, zones: 0, apart: 'Нет', discord: 'Не указан',
      online: 0, leader: '—', zams: [], access: 0, needsSetup: 0,
    },
    members: [],
    famNames: {},
    lvFilter: 'all',
    zoneBounds: null,
    zones: Array.from({ length: 156 }, () => ({ owner: -1, color: 'FFFFFF', att: 0 })),
    mm: {
      nick: 'Player', id: 0, level: 1, exp: 0, maxExp: 8, money: 0, bank: 0, az: 0,
      vip: 'Без VIP', hours: 0, hp: 100, armour: 0, food: 100, warns: 0,
      org: 'Гражданский', rank: 0, famName: 'Нет', famId: -1, houseId: -1,
      setName: 1, setDoc: 0, setTrade: 1, setDmg: 1,
      skills: [0, 0, 0, 0, 0, 0], cars: [],
    },
    shop: { money: 0, stock: 0, bizId: -1, prices: Array(19).fill(0), session: 0, nonce: 0 },
    phone: { name: 'Player', phoneNum: 0, bank: 0, cash: 0, cardLast4: 1337, hasBankPass: 1, tx: [] },
  };

  const I = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 10h7M8.5 14h4.5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/></svg>',
    shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/><path d="M3 4h2l2.3 10.5h11l1.8-7.5H6.3"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1-1.9 3.3-.1-.1a1.6 1.6 0 0 0-1.8-.3l-.1.1h-3.8l-.1-.1a1.6 1.6 0 0 0-1.8.3l-.1.1-1.9-3.3.1-.1a1.6 1.6 0 0 0 .3-1.8V9a1.6 1.6 0 0 0-.3-1.8l-.1-.1 1.9-3.3.1.1a1.6 1.6 0 0 0 1.8.3l.1-.1h3.8l.1.1a1.6 1.6 0 0 0 1.8-.3l.1-.1 1.9 3.3-.1.1a1.6 1.6 0 0 0-.3 1.8z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L4 6v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V6l-8-4z"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/></svg>',
    house: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z"/></svg>',
    brief: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 4h6a2 2 0 0 1 2 2v1h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3V6a2 2 0 0 1 2-2zm0 3h6V6H9v1z"/></svg>',
    dollar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 15l1.5-5h11L19 15"/><rect x="3" y="14" width="18" height="5" rx="2"/><circle cx="7.5" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="8" cy="8" r="1.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10h14l-4-4M17 14H3l4 4"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  };

  const GPS_ITEMS = [
    ['Мэрия Los Santos', 'Гос. услуги и паспорта'],
    ['Центральный Рынок', 'Лавки, скупка и продажа'],
    ['Автобазар', 'Покупка и продажа авто'],
    ['Автошкола SF', 'Получение лицензий'],
    ['Банк Los Santos', 'Счета, депозиты, налоги'],
    ['Банк Las Venturas', 'Филиал в LV'],
    ['Казино 4 Дракона', 'Игровой комплекс LV'],
    ['Битва за притон', 'Сб 18:20 · награда $3,000,000'],
    ['Битва за нефтевышки', 'Пт 19:10 · награда $5,000,000'],
    ['Зловещий дворец', 'Семейное мероприятие'],
  ];
  const SKILL_NAMES = ['Desert Eagle', 'M4', 'AK-47', 'Shotgun', 'MP5', 'Sniper'];

  // Exact 19 SA-MP 24/7 shop items from ShopData[0] with crisp studio-shaded SVG art
  const SHOP_ITEMS = [
    { name: 'Чипсы', cat: 'food', sub: 'Еда · +20 сытости', g: ['#f59e0b', '#b45309'], art: '<rect x="28" y="18" width="44" height="64" rx="8" fill="url(#g0)"/><path d="M28 30h44M28 70h44" stroke="#fef3c7" stroke-opacity=".55" stroke-width="3"/><circle cx="50" cy="50" r="13" fill="#fef08a"/><text x="50" y="54" font-size="9" font-weight="900" text-anchor="middle" fill="#92400e">LAYS</text>' },
    { name: 'Спранк', cat: 'drinks', sub: 'Напитки · +15 HP', g: ['#22c55e', '#15803d'], art: '<rect x="33" y="16" width="34" height="68" rx="6" fill="url(#g1)"/><ellipse cx="50" cy="18" rx="17" ry="4" fill="#d4d4d8"/><ellipse cx="50" cy="82" rx="17" ry="3.5" fill="#166534"/><text x="50" y="54" font-size="9.5" font-weight="900" text-anchor="middle" fill="#fff" transform="rotate(-18 50 50)">SPRUNK</text><rect x="38" y="24" width="5" height="50" rx="2" fill="#fff" fill-opacity=".22"/>' },
    { name: 'Пиво', cat: 'drinks', sub: 'Напитки · Напиток', g: ['#d97706', '#78350f'], art: '<path d="M43 12h14v18l10 14v38a6 6 0 0 1-6 6H39a6 6 0 0 1-6-6V44l10-14V12z" fill="url(#g2)"/><rect x="35" y="48" width="30" height="22" rx="3" fill="#fef3c7"/><text x="50" y="62" font-size="8" font-weight="900" text-anchor="middle" fill="#78350f">PISS</text><rect x="42" y="11" width="16" height="5" rx="2" fill="#fbbf24"/>' },
    { name: 'Телефонная книга', cat: 'other', sub: 'Связь · Номера', g: ['#3b82f6', '#1e3a8a'], art: '<rect x="24" y="16" width="52" height="68" rx="6" fill="url(#g3)"/><rect x="24" y="16" width="10" height="68" rx="3" fill="#1e293b"/><path d="M44 36h22M44 46h22M44 56h15" stroke="#bfdbfe" stroke-width="3.5" stroke-linecap="round"/><circle cx="54" cy="28" r="5" fill="#93c5fd"/>' },
    { name: 'Скрепка', cat: 'tools', sub: 'Инструменты · Взлом', g: ['#cbd5e1', '#475569'], art: '<path d="M36 62V30a14 14 0 0 1 28 0v36a10 10 0 0 1-20 0V36a6 6 0 0 1 12 0v26" fill="none" stroke="url(#g4)" stroke-width="6.5" stroke-linecap="round"/>' },
    { name: 'Маска', cat: 'other', sub: 'Скрытность · 10 мин', g: ['#3f3f46', '#18181b'], art: '<rect x="26" y="18" width="48" height="64" rx="22" fill="url(#g5)" stroke="#52525b" stroke-width="2"/><ellipse cx="40" cy="44" rx="8" ry="5" fill="#09090b"/><ellipse cx="60" cy="44" rx="8" ry="5" fill="#09090b"/><ellipse cx="50" cy="64" rx="9" ry="4" fill="#09090b"/>' },
    { name: 'Радио', cat: 'tools', sub: 'Связь · Радиоволна', g: ['#52525b', '#1e293b'], art: '<path d="M32 28l34-14" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><rect x="18" y="32" width="64" height="44" rx="8" fill="url(#g6)" stroke="#64748b" stroke-width="2"/><circle cx="38" cy="54" r="13" fill="#0f172a" stroke="#475569" stroke-width="2"/><rect x="57" y="42" width="18" height="9" rx="2" fill="#38bdf8"/><circle cx="62" cy="63" r="4" fill="#94a3b8"/><circle cx="72" cy="63" r="4" fill="#94a3b8"/>' },
    { name: 'Фотоаппарат', cat: 'tools', sub: 'Техника · Снимки', g: ['#334155', '#0f172a'], art: '<path d="M34 30l5-8h22l5 8h14a6 6 0 0 1 6 6v32a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6h14z" fill="url(#g7)" stroke="#64748b" stroke-width="1.5"/><circle cx="50" cy="52" r="15" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/><circle cx="50" cy="52" r="8" fill="#38bdf8" fill-opacity=".65"/><circle cx="46" cy="48" r="2.5" fill="#fff" fill-opacity=".8"/>' },
    { name: 'Xiaomi Mi 8', cat: 'other', sub: 'Смартфон · Кнопка ↑', g: ['#6366f1', '#1e1b4b'], art: '<rect x="30" y="12" width="40" height="76" rx="9" fill="#09090b" stroke="#64748b" stroke-width="2.5"/><rect x="34" y="17" width="32" height="66" rx="6" fill="url(#g8)"/><rect x="42" y="17" width="16" height="4" rx="2" fill="#09090b"/><circle cx="50" cy="50" r="9" fill="#fff" fill-opacity=".18"/><text x="50" y="53" font-size="7" font-weight="800" text-anchor="middle" fill="#fff">MI 8</text>' },
    { name: 'SIM-Карта', cat: 'other', sub: 'Связь · Новый номер', g: ['#facc15', '#ca8a04'], art: '<path d="M26 22a6 6 0 0 1 6-6h26l16 16v46a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6V22z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><rect x="34" y="42" width="32" height="24" rx="4" fill="url(#g9)"/><path d="M34 54h32M45 42v24M55 42v24" stroke="#713f12" stroke-width="1.5"/>' },
    { name: 'Сигареты', cat: 'other', sub: 'Разное · Пачка', g: ['#ef4444', '#991b1b'], art: '<rect x="28" y="24" width="44" height="58" rx="5" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><path d="M28 29a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v20H28V29z" fill="url(#g10)"/><path d="M50 49l12 10H38l12-10z" fill="#dc2626"/>' },
    { name: 'Зажигалка', cat: 'tools', sub: 'Инструменты · Огонь', g: ['#06b6d4', '#0e7490'], art: '<rect x="36" y="38" width="28" height="46" rx="5" fill="url(#g11)"/><rect x="36" y="28" width="28" height="12" rx="2" fill="#cbd5e1"/><path d="M50 10c6 8 8 12 8 16a8 8 0 0 1-16 0c0-4 2-8 8-16z" fill="#fb923c"/><path d="M50 17c3 4 4 6 4 9a4 4 0 0 1-8 0c0-3 1-5 4-9z" fill="#fef08a"/>' },
    { name: 'Удочка', cat: 'tools', sub: 'Инструменты · Рыбалка', g: ['#8b5cf6', '#4c1d95'], art: '<path d="M22 82L78 16" stroke="url(#g12)" stroke-width="5" stroke-linecap="round"/><path d="M78 16c6 22 4 44-8 62" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="32" cy="70" r="8" fill="#1e293b" stroke="#94a3b8" stroke-width="2.5"/>' },
    { name: 'Черви', cat: 'other', sub: 'Рыбалка · Наживка', g: ['#f472b6', '#be185d'], art: '<rect x="22" y="38" width="56" height="40" rx="10" fill="#78350f" stroke="#a16207" stroke-width="2"/><path d="M32 42c6-12 18 8 24-6s12 8 14 2" fill="none" stroke="url(#g13)" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="38" rx="28" ry="6" fill="#92400e"/>' },
    { name: 'Бронежилет', cat: 'tools', sub: 'Защита · +100 брони', g: ['#475569', '#0f172a'], art: '<path d="M34 18h10l6 10 6-10h10l12 16-8 10v38H30V44l-8-10 12-16z" fill="url(#g14)" stroke="#94a3b8" stroke-width="2"/><rect x="38" y="42" width="24" height="18" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/><path d="M38 66h24M38 73h24" stroke="#64748b" stroke-width="2"/>' },
    { name: 'Яд', cat: 'other', sub: 'Особое · Опасно', g: ['#84cc16', '#365314'], art: '<rect x="41" y="14" width="18" height="12" rx="3" fill="#71717a"/><path d="M40 26h20l14 28v26a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V54l14-28z" fill="url(#g15)"/><circle cx="50" cy="60" r="10" fill="#ecfccb"/><circle cx="46" cy="59" r="2.2" fill="#1a2e05"/><circle cx="54" cy="59" r="2.2" fill="#1a2e05"/>' },
    { name: 'Аптечка', cat: 'other', sub: 'Медицина · +50 HP', g: ['#ef4444', '#b91c1c'], art: '<rect x="38" y="20" width="24" height="12" rx="4" fill="none" stroke="#e2e8f0" stroke-width="4"/><rect x="16" y="30" width="68" height="48" rx="10" fill="url(#g16)" stroke="#fecaca" stroke-width="1.5"/><rect x="45" y="40" width="10" height="28" rx="2" fill="#fff"/><rect x="36" y="49" width="28" height="10" rx="2" fill="#fff"/>' },
    { name: 'Таблетки', cat: 'other', sub: 'Медицина · Антидот', g: ['#38bdf8', '#0369a1'], art: '<g transform="rotate(-35 50 50)"><rect x="24" y="37" width="52" height="26" rx="13" fill="url(#g17)"/><path d="M50 37h13a13 13 0 0 1 0 26H50V37z" fill="#f8fafc"/><rect x="30" y="41" width="38" height="4" rx="2" fill="#fff" fill-opacity=".35"/></g>' },
    { name: 'Цветы', cat: 'other', sub: 'Подарок · Букет', g: ['#fb7185', '#9f1239'], art: '<path d="M50 86V48M50 86L34 52M50 86l16-34" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="34" r="12" fill="url(#g18)"/><circle cx="34" cy="42" r="10" fill="#f43f5e"/><circle cx="66" cy="42" r="10" fill="#ec4899"/><circle cx="50" cy="34" r="4" fill="#fef08a"/>' },
  ];

  const renderItemArt = (item, i) => `
    <svg viewBox="0 0 100 100" class="shop-art">
      <defs>
        <linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${item.g[0]}"/>
          <stop offset="100%" stop-color="${item.g[1]}"/>
        </linearGradient>
      </defs>
      ${item.art}
    </svg>`;

  const send = (prefix, act) => {
    try {
      if (window.cef && typeof window.cef.SendMessage === 'function') window.cef.SendMessage(`${prefix}|${act}`, 0);
      else if (typeof window.cefSendMessage === 'function') window.cefSendMessage(`${prefix}|${act}`, 0);
    } catch (_) {}
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const usd = (n) => '$' + (Number(n) || 0).toLocaleString('en-US');
  const ring = (pct, label) => {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const c = 2 * Math.PI * 19;
    return `<svg class="ring" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3.5"/><circle cx="23" cy="23" r="19" fill="none" stroke="#FF940C" stroke-width="3.5" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" stroke-linecap="round" transform="rotate(-90 23 23)"/><text x="23" y="26.5" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">${esc(label)}</text></svg>`;
  };

  function show(mode, tabOverride) {
    const wasOpen = state.open;
    const prevMode = state.mode;
    const nextMode = mode === 'Family' ? 'Tablet' : mode;
    if (wasOpen && prevMode === 'NevadaAuth' && nextMode === 'NevadaAuth') return;
    if (prevMode === 'Shop24' && nextMode !== 'Shop24') shop24Reset();
    state.mode = nextMode;
    state.open = true;
    console.log('[NevadaCEF] show:', state.mode);
    if (state.mode === 'NevadaAuth') { try { send('nvauth', 'shown'); } catch (_) {} }
    state.bankModal = false;
    state.slideIn = (!wasOpen || prevMode !== state.mode) && (state.mode === 'Tablet' || state.mode === 'NevadaPhone');
    const pgVeil = 'radial-gradient(ellipse at center, rgba(28,28,32,0.58) 0%, rgba(17,17,17,0.88) 100%)';
    const pgFont = '"Segoe UI",Roboto,Arial,sans-serif';
    if (state.mode === 'NevadaMenu') {
      state.tab = tabOverride || 'home';
      host.style.cssText = `position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'Tablet') {
      state.tab = tabOverride || (state.tab === 'lvmap' ? 'lvmap' : 'main');
      host.style.cssText = `position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'Shop24') {
      state.shopCat = 'all';
      state.shopSearch = '';
      host.style.cssText = `position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'NevadaAuth') {
      host.style.cssText = `position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'NevadaBattleResults') {
      host.style.cssText = `position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'NevadaDialog') {
      host.style.cssText = `position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(17,17,17,0.68);font-family:${pgFont};`;
    } else if (state.mode === 'NevadaInv') {
      state.invSel = null;
      state.invSplit = false;
      host.style.cssText = `position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'NevadaEsc') {
      state.escTab = 'map';
      host.style.cssText = `position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:${pgVeil};font-family:${pgFont};`;
    } else if (state.mode === 'NevadaPhone') {
      if (!wasOpen || prevMode !== 'NevadaPhone') state.phoneTab = 'home';
      host.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 48px 34px 0;background:transparent;pointer-events:none;font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;';
    }
    render();
  }

  function hide() {
    if (state.mode === 'Shop24') shop24Reset();
    state.open = false;
    state.mode = null;
    state.bankModal = false;
    host.style.display = 'none';
  }

  function renderFamily() {
    const f=state.fam, has=Number(f.id)>0, admin=has && f.access>0, owner=has && f.access===2;
    const members=state.members||[], pct=Math.max(0,Math.min(100,100*f.currentExp/Math.max(1,f.totalExp||1)));
    const num=v=>Number(v||0).toLocaleString('ru-RU'), cash=v=>'$ '+num(v);
    const icon=k=>`<i>${I[k]||I.grid}</i>`;
    const nav=[['main','grid','Главная'],['members','user','Участники'],['lvmap','map','Войны за территории'],['shop','shop','Магазин'],['flat','house','Квартира'],['private','brief','Частная фракция'],['events','shield','События']];
    const btn=(label,act,style='')=>`<button class="${style}" data-f="${act}">${label}</button>`;
    const card=(label,value,k,foot='',cls='')=>`<section class="${cls}"><div class="ghost">${I[k]||I.grid}</div><h3>${icon(k)}${label}</h3><strong>${value}</strong>${foot}</section>`;
    const sub=t=>`<small>${t}</small>`;
    const action=(k,t,s,act)=>`<button class="action" data-f="${act}">${icon(k)}<b>${t}</b>${sub(s)}</button>`;
    const tag=(v)=>v?'<span class="green">✓</span>':'—';
    const tabs=nav.filter(([id])=>has||['main','lvmap','events'].includes(id));
    const tab=tabs.some(([id])=>state.tab===id)?state.tab:'main';
    const leaders=[f.leader,...(f.zams||[])].map((name,i)=>{
      const known=name&&!/^(none|null|нет|свободен|no name|0|—)$/i.test(name);
      const online=known&&members.find(x=>x.name.toLowerCase()===name.toLowerCase());
      return `<div><small>${i?'Заместитель '+i:'Лидер'}</small><b class="boss"><u class="${online?'on':''}"></u>${known?esc(name):'Не назначен'}</b>${sub(online?'ID '+online.id:known?'Не в сети':'')}</div>`;
    }).join('');
    const controls=admin?btn('Управление','manage')+btn('Пригласить','invite'):'';
    let view='';
    if(tab==='main'&&has) view=`
      <div class="notice">${icon('chat')}<span>${esc(f.desc)}</span>${admin?btn(f.needsSetup?'Настроить':'Управление',f.needsSetup?'setup':'manage'):''}</div>
      ${card('Репутация',num(f.reputation),'shield',sub('Зловещая · '+num(f.evil)))}
      ${card('Участники',num(f.totalMembers||f.online)+' · '+num(f.online)+' в сети','user',btn('Состав семьи','tab:members'))}
      ${card('Банк семьи',cash(f.money),'dollar',btn(admin?'Пополнить или снять':'Пополнить','bank','positive'),'bank')}
      ${card('Семейные монеты',num(f.coins),'card',btn('В магазин','tab:shop'))}
      <section class="wide"><h3>${icon('user')}Руководство</h3><div class="leaders">${leaders}</div></section>
      <section class="wide"><div class="ghost">${I.tasks}</div><h3>${icon('tasks')}Уровень семьи</h3><div class="level"><strong>${num(f.level)}</strong><div>${sub('Опыт · '+num(f.currentExp)+' / '+num(f.totalExp))}<div class="bar"><div style="width:${pct}%"></div></div></div></div></section>
      ${card('Территории ЛВ',`${num(f.zones)} / 156`,'map',btn('Карта войн','tab:lvmap'))}
      ${card('Доход за PayDay',cash(f.zones*8000),'brief',sub('С территорий ЛВ'))}
      ${card('Семейная квартира',f.flat>=0?'№ '+num(f.flat):'Нет','house',btn('Подробнее','tab:flat'))}
      ${card('Частная фракция',esc(f.org||'Нет'),'shield',btn('Подробнее','tab:private'))}
      ${card('Отчисления с депозита',num(f.rate)+' %','dollar')}
      ${card('Статус семьи','Галочка '+tag(f.mark)+' / Бренд '+tag(f.brand),'tag',owner?(!f.mark?btn('Галочка','mark'):!f.brand?btn('Бренд','brand'):''):'')}
      ${card('Место появления',esc(f.apart||'Нет'),'house')}
      ${card('Discord',esc(f.discord||'Не указан'),'chat',owner?btn('Изменить','discord'):'')}
      <footer>${btn('События и GPS','tab:events')}${btn('Обновить','refresh')}${!owner?btn('Покинуть семью','leave','warn'):''}</footer>`;
    else if(tab==='members') view=`<div class="notice">${icon('user')}<span>В сети · ${members.length}</span>${btn(f.roster?'В сети':'Весь состав',f.roster?'online':'allmembers|0')}${controls}${admin?btn('Исключить','kick'):''}</div>
      ${f.roster?'<footer>'+(f.page>0?btn('Назад','allmembers|'+(f.page-1)):'')+'<b>Страница '+(f.page+1)+'</b>'+(f.more?btn('Далее','allmembers|'+(f.page+1)):'')+'</footer>'+f.roster.map(([name,level,rank,login])=>`<section class="member"><b>${esc(name)}</b>${sub('Уровень '+level+' · Ранг '+rank)}${sub('Вход · '+esc(login))}</section>`).join(''):members.slice().sort((x,y)=>y.rank-x.rank).map(m=>`<section class="member"><b><u class="on"></u>${esc(m.name)}</b>${sub('ID '+m.id+' · Уровень '+num(m.level))}<em>${m.name===f.leader?'Лидер':(f.zams||[]).includes(m.name)?'Заместитель':'Ранг '+num(m.rank)}</em></section>`).join('')}`;
    else if(tab==='private'&&f.org) view=`
      ${Array.isArray(f.privateOrgs) && f.privateOrgs.length>1 ? '<div class="notice" aria-label="Организации семьи">'+f.privateOrgs.map(([id,n])=>btn((Number(id)===Number(f.privateActive)?'✓ ':'')+esc(n),'privateSelect|'+Number(id))).join('')+'</div>' : ''}
      ${card('Организация',esc(f.org),'brief')}
      ${card('Руководитель',esc(f.boss||'Не назначен'),'user',admin?btn('Управление','private|1'):'','wide')}
      ${admin?`${card('Прибыль за день',cash(f.day),'dollar','','bank')}
      ${card('Текущий налог',cash(f.tax),'card',sub('Лимит · $ 10 000 000'),'wide')}
      ${card('Прибыль за неделю',cash(f.week),'dollar','','bank')}
      ${card('Прибыль за месяц',cash(f.month),'dollar','','bank')}
      ${action('user','Состав','Участники организации','private|3')}
      ${action('tasks','Журнал операций','Движение средств','private|4')}
      ${action('map','Установить GPS','Путь к организации','private|5')}
      ${action('shield','Руководство','Статистика руководства','private|2')}`:'<div class="notice">Финансы и управление доступны руководству семьи.</div>'}`;
    else if(tab==='flat'&&f.flat>=0) view=`
      ${card('Квартира','№ '+num(f.flat),'house')}
      ${card('Деньги на складе',cash(f.stock),'dollar')}
      ${card('Монеты на складе',num(f.vault),'card')}
      ${card('Налог',cash(f.debt),'brief')}
      ${card('Аптечки',num(f.med),'brief','','wide')}${card('Бронежилеты',num(f.armour),'shield','','wide')}
      <footer>${btn('Квартира и склад','flat','positive')}</footer>`;
    else if(tab==='shop') view=`<div class="notice">${icon('shop')}<span>Семейный магазин</span>Ваш баланс · ${num(f.coins)} монет</div>`+
      ((f.offers||[]).map(([id,title,cost])=>card(esc(title),num(cost)+' монет','shop',btn('Купить','buy|'+Number(id),'positive'),'wide')).join('')||'<div class="notice">Сейчас нет доступных товаров.</div>');
    else if(tab==='events') view=`<div class="notice">${icon('shield')}<span>События штата</span>${btn('История битв','history')}${admin?btn('Встречи семьи','warlist'):''}</div>`+[
      ['Судная ночь','Пт · 19:00–21:00','Лас-Вентурас · $50 000 000',null],
      ['Битва за нефтевышки','Пт · 19:10','Боун-Каунти · $5 000 000',8],
      ['Битва за притон','Сб · 18:20','Лос-Сантос · $3 000 000',7]
    ].map(([name,time,info,gps])=>card(name,time,'shield',sub(info)+(gps?btn('Установить GPS','gps:'+gps):''),'wide')).join('');
    else view=`<div class="notice">${icon('shield')}<span>${!has?'Вы пока не состоите в семье. Карта войн и расписание доступны всем.':tab==='private'?'Семья не владеет частной организацией.':'У семьи нет квартиры. Купить свободную квартиру у входа может лидер или заместитель.'}</span>${btn('Карта ЛВ','tab:lvmap')}</div>`;
    root.innerHTML=`<style>*{box-sizing:border-box} .family,.veil{--lime:#e2e1dc;--muted:#c0bfba;--line:#ffffff18;position:fixed;inset:0;overflow:auto;color:#f4f7f9;background:radial-gradient(ellipse at 30% 0%,#31302b88,transparent 50%),linear-gradient(145deg,#1d1c17fa,#101216f7);font:clamp(13px,1vw,16px)/1.35 "Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
.family{padding:0 3.5vw 32px}header,nav,.brand,button,h3,.notice,.level,.headline,footer,.boss{display:flex;align-items:center;gap:10px}header{justify-content:space-between;border-bottom:1px solid var(--line);padding:2.8vh 0;gap:12px}nav{gap:3px;flex-wrap:wrap;justify-content:center}button{font:inherit;color:inherit;padding:10px 14px;cursor:pointer;border:1px solid transparent;border-radius:7px;background:#ffffff10;justify-content:center;font-weight:600;transition:background .16s,transform .16s}button:hover{background:#ffffff24;transform:translateY(-1px)}button:active{transform:translateY(1px)}button:focus-visible,input:focus{outline:2px solid var(--lime)}nav button,.exit{background:transparent;color:#d1d0cb;padding:12px .76vw;font-size:.94em;white-space:nowrap}.current{background:#ffffff12;color:white;border-color:#ffffff15}.current i,.positive,.green,.bank strong,.notice>i,.action>i{color:var(--lime)}.positive{background:#e2e1dc15}.warn{color:#c9c8c3}.exit{font-weight:400}.monogram{background:var(--lime);color:#22211c;font-size:1.45em;font-weight:900;font-style:italic;letter-spacing:-1px;padding:7px 12px;transform:skew(-8deg);border-radius:5px}.brand small,.headline small{letter-spacing:1.8px;font-size:10px;font-weight:700}.brand b{display:block;max-width:13ch;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:1.12em}.brand{flex-shrink:0}i{display:inline-flex;width:1.25em;height:1.25em;flex:none}svg{width:100%;height:100%}main{width:min(100%,1220px,81vw);margin:0 auto}.headline{justify-content:space-between;margin:3vh 0 2vh}.headline span{color:var(--muted)}h1{font-size:clamp(24px,2vw,38px);margin:2px 0;letter-spacing:-.04em;line-height:1.12}.matrix{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,1vh,14px)}section,.notice,.action{border-radius:11px;background:linear-gradient(125deg,#ffffff0d,#ffffff06);border:1px solid var(--line);padding:clamp(14px,1.25vw,22px);overflow:hidden;position:relative;min-width:0}.notice{grid-column:1/-1;min-height:62px;padding:12px 20px;background:#e2e1dc08;border-color:#e8e7e225}.notice span{flex:1;overflow-wrap:anywhere}section,.action{display:flex;flex-direction:column;gap:9px;align-items:stretch;justify-content:flex-start;isolation:isolate}section button{padding:7px 10px;margin-top:auto;font-size:.9em}.ghost{width:6em;height:6em;position:absolute;right:-.95em;bottom:-1.1em;color:#ffffff0a;transform:rotate(-10deg);z-index:-1;pointer-events:none}h3{font-size:.94em;color:#d8d7d2;margin:0;font-weight:500;gap:7px}strong{font-size:1.34em;letter-spacing:-.025em;overflow-wrap:anywhere}small{font-size:.88em;color:var(--muted);display:block}.wide{grid-column:span 2}.level{flex:1;gap:1.5em}.level>div{flex:1}.level strong{font-size:2.5em}.bar{height:6px;background:#ffffff20;border-radius:5px;overflow:hidden;margin-top:9px}.bar>div{height:100%;background:var(--lime)}.leaders{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:auto 0}.leaders small{font-size:.8em}.boss,.member b{font-size:.9em;overflow-wrap:anywhere;margin:6px 0;gap:6px}u{display:inline-block;width:7px;height:7px;border-radius:50%;background:#969590;flex:none}u.on{background:#dad9d4;box-shadow:0 0 8px #dad9d466}.member u{margin-right:8px}.member em{font-style:normal;color:var(--lime)}footer{grid-column:1/-1;flex-wrap:wrap}footer button{flex:1}.action{min-height:130px;text-align:left}.action i{font-size:1.3em;margin-bottom:6px}.action small{font-weight:400}.veil{display:grid;place-items:center;z-index:3;background:#050708bb}.veil section{width:min(440px,95vw);background:#262520;gap:16px}.veil input{width:100%;border:1px solid var(--line);background:#14181b;color:white;border-radius:8px;margin-top:8px;padding:12px;font:inherit}#reason{color:#c9c8c3}
@media(max-height:820px){header{padding:12px 0}.headline{margin:14px 0}.matrix{gap:8px}section{padding:12px 15px;gap:6px}.notice{min-height:50px;padding:7px 16px}main{width:min(100%,1120px)}}@media(max-width:1200px){header{flex-wrap:wrap}nav{order:3;width:100%;justify-content:flex-start}nav button{padding:9px}main{width:100%}.leaders{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:900px){.matrix{grid-template-columns:repeat(2,minmax(0,1fr))}.notice{flex-wrap:wrap}.headline span{display:none}}@media(max-width:520px){.matrix{grid-template-columns:minmax(0,1fr)}.wide{grid-column:span 1}nav button{flex:1}.family{padding:0 12px 18px}}@media(prefers-reduced-motion:reduce){button{transition:none}}</style>
    <div class="family"><header><div class="brand"><div class="monogram">${esc((f.title||'NV').slice(0,2).toUpperCase())}</div><div><small>NEVADA / SPARKS</small><b>${esc(f.title)}</b></div></div>
    <nav>${tabs.map(([id,k,t])=>btn(icon(k)+t,'tab:'+id,id===tab?'current':'')).join('')}</nav>${btn('Esc &nbsp; Закрыть','close','exit')}</header>
    <main><div class="headline"><div><small>${has?'СЕМЬЯ № '+Number(f.id):'NEVADA ONLINE'}</small><h1>${tabs.find(([id])=>id===tab)[2]}</h1></div><span>${has?esc(f.title)+' &nbsp; / &nbsp; '+(owner?'Лидер':admin?'Заместитель':'Участник'):''}</span></div>
    <div class="matrix">${view}</div></main></div>
    ${state.bankModal&&has?`<div class="veil"><section><h3>${icon('dollar')}Банк семьи</h3><strong>${cash(f.money)}</strong><label>Сумма в виртах<input type="number" min="1" max="2147483647" id="amount" placeholder="0"></label><small id="reason"></small><footer>${btn('Пополнить','bank_dep','positive')}${admin?btn('Снять','bank_with'):''}${btn('Отмена','cancel')}</footer></section></div>`:''}`;
    root.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{
      const a=b.dataset.f;
      if(a.startsWith('tab:')){state.tab=a.slice(4);render();return}
      if(a==='bank'||a==='cancel'){state.bankModal=a==='bank';render();if(state.bankModal)root.getElementById('amount').focus();return}
      if(a.startsWith('bank_')){
        const value=root.getElementById('amount').value;
        if(!/^[1-9]\d{0,9}$/.test(value)||Number(value)>2147483647||a==='bank_with'&&Number(value)>f.money){root.getElementById('reason').textContent='Проверьте сумму и остаток.';return}
        state.bankModal=false;render();send('nvfam',a+'|'+value);return;
      }
      if(a==='online'){delete f.roster;render();return}
      if(a==='pass'){send('nvmm','quest');return}
      if(a.startsWith('gps:')){send('nvmm','gps_go|'+a.slice(4));return}
      if(a==='close')hide();
      send('nvfam',a);
    }));
  }

  // Indexed by the same zero-based key used by zone_gps and zone_attack.
  // Baseline is the shipped family_zone SQL (ordered by its one-based id).
  const BASE_ZONE_BOUNDS = [[1222.34,2459.61,1344.84,2595.51],[1344.84,2459.61,1467.34,2595.51],[1467.34,2459.61,1589.84,2595.51],[1589.84,2459.61,1712.34,2595.51],[1712.34,2459.61,1834.84,2595.51],[1834.84,2459.61,1957.34,2595.51],[1957.34,2459.61,2079.84,2595.51],[2079.84,2459.61,2202.34,2595.51],[2202.34,2459.61,2324.84,2595.51],[2324.84,2459.61,2447.34,2595.51],[2447.34,2459.61,2569.84,2595.51],[2569.84,2459.61,2692.34,2595.51],[1222.34,2323.72,1344.84,2459.61],[1344.84,2323.72,1467.34,2459.61],[1467.34,2323.72,1589.84,2459.61],[1589.84,2323.72,1712.34,2459.61],[1712.34,2323.72,1834.84,2459.61],[1834.84,2323.72,1957.34,2459.61],[1957.34,2323.72,2079.84,2459.61],[2079.84,2323.72,2202.34,2459.61],[2202.34,2323.72,2324.84,2459.61],[2324.84,2323.72,2447.34,2459.61],[2447.34,2323.72,2569.84,2459.61],[2569.84,2323.72,2692.34,2459.61],[1222.34,2187.82,1344.84,2323.72],[1344.84,2187.82,1467.34,2323.72],[1467.34,2187.82,1589.84,2323.72],[1589.84,2187.82,1712.34,2323.72],[1712.34,2187.82,1834.84,2323.72],[1834.84,2187.82,1957.34,2323.72],[1957.34,2187.82,2079.84,2323.72],[2079.84,2187.82,2202.34,2323.72],[2202.34,2187.82,2324.84,2323.72],[2324.84,2187.82,2447.34,2323.72],[2447.34,2187.82,2569.84,2323.72],[2569.84,2187.82,2692.34,2323.72],[1222.34,2051.93,1344.84,2187.82],[1344.84,2051.93,1467.34,2187.82],[1467.34,2051.93,1589.84,2187.82],[1589.84,2051.93,1712.34,2187.82],[1712.34,2051.93,1834.84,2187.82],[1834.84,2051.93,1957.34,2187.82],[1957.34,2051.93,2079.84,2187.82],[2079.84,2051.93,2202.34,2187.82],[2202.34,2051.93,2324.84,2187.82],[2324.84,2051.93,2447.34,2187.82],[2447.34,2051.93,2569.84,2187.82],[2569.84,2051.93,2692.34,2187.82],[1222.34,1916.03,1344.84,2051.93],[1344.84,1916.03,1467.34,2051.93],[1467.34,1916.03,1589.84,2051.93],[1589.84,1916.03,1712.34,2051.93],[1712.34,1916.03,1834.84,2051.93],[1834.84,1916.03,1957.34,2051.93],[1957.34,1916.03,2079.84,2051.93],[2079.84,1916.03,2202.34,2051.93],[2202.34,1916.03,2324.84,2051.93],[2324.84,1916.03,2447.34,2051.93],[2447.34,1916.03,2569.84,2051.93],[2569.84,1916.03,2692.34,2051.93],[1222.34,1780.14,1344.84,1916.03],[1344.84,1780.14,1467.34,1916.03],[1467.34,1780.14,1589.84,1916.03],[1589.84,1780.14,1712.34,1916.03],[1712.34,1780.14,1834.84,1916.03],[1834.84,1780.14,1957.34,1916.03],[1957.34,1780.14,2079.84,1916.03],[2079.84,1780.14,2202.34,1916.03],[2202.34,1780.14,2324.84,1916.03],[2324.84,1780.14,2447.34,1916.03],[2447.34,1780.14,2569.84,1916.03],[2569.84,1780.14,2692.34,1916.03],[1222.34,1644.24,1344.84,1780.14],[1344.84,1644.24,1467.34,1780.14],[1467.34,1644.24,1589.84,1780.14],[1589.84,1644.24,1712.34,1780.14],[1712.34,1644.24,1834.84,1780.14],[1834.84,1644.24,1957.34,1780.14],[1957.34,1644.24,2079.84,1780.14],[2079.84,1644.24,2202.34,1780.14],[2202.34,1644.24,2324.84,1780.14],[2324.84,1644.24,2447.34,1780.14],[2447.34,1644.24,2569.84,1780.14],[2569.84,1644.24,2692.34,1780.14],[1222.34,1508.35,1344.84,1644.24],[1344.84,1508.35,1467.34,1644.24],[1467.34,1508.35,1589.84,1644.24],[1589.84,1508.35,1712.34,1644.24],[1712.34,1508.35,1834.84,1644.24],[1834.84,1508.35,1957.34,1644.24],[1957.34,1508.35,2079.84,1644.24],[2079.84,1508.35,2202.34,1644.24],[2202.34,1508.35,2324.84,1644.24],[2324.84,1508.35,2447.34,1644.24],[2447.34,1508.35,2569.84,1644.24],[2569.84,1508.35,2692.34,1644.24],[1222.34,1372.45,1344.84,1508.35],[1344.84,1372.45,1467.34,1508.35],[1467.34,1372.45,1589.84,1508.35],[1589.84,1372.45,1712.34,1508.35],[1712.34,1372.45,1834.84,1508.35],[1834.84,1372.45,1957.34,1508.35],[1957.34,1372.45,2079.84,1508.35],[2079.84,1372.45,2202.34,1508.35],[2202.34,1372.45,2324.84,1508.35],[2324.84,1372.45,2447.34,1508.35],[2447.34,1372.45,2569.84,1508.35],[2569.84,1372.45,2692.34,1508.35],[1222.34,1236.56,1344.84,1372.45],[1344.84,1236.56,1467.34,1372.45],[1467.34,1236.56,1589.84,1372.45],[1589.84,1236.56,1712.34,1372.45],[1712.34,1236.56,1834.84,1372.45],[1834.84,1236.56,1957.34,1372.45],[1957.34,1236.56,2079.84,1372.45],[2079.84,1236.56,2202.34,1372.45],[2202.34,1236.56,2324.84,1372.45],[2324.84,1236.56,2447.34,1372.45],[2447.34,1236.56,2569.84,1372.45],[2569.84,1236.56,2692.34,1372.45],[1222.34,1100.66,1344.84,1236.56],[1344.84,1100.66,1467.34,1236.56],[1467.34,1100.66,1589.84,1236.56],[1589.84,1100.66,1712.34,1236.56],[1712.34,1100.66,1834.84,1236.56],[1834.84,1100.66,1957.34,1236.56],[1957.34,1100.66,2079.84,1236.56],[2079.84,1100.66,2202.34,1236.56],[2202.34,1100.66,2324.84,1236.56],[2324.84,1100.66,2447.34,1236.56],[2447.34,1100.66,2569.84,1236.56],[2569.84,1100.66,2692.34,1236.56],[1222.34,964.77,1344.84,1100.66],[1344.84,964.77,1467.34,1100.66],[1467.34,964.77,1589.84,1100.66],[1589.84,964.77,1712.34,1100.66],[1712.34,964.77,1834.84,1100.66],[1834.84,964.77,1957.34,1100.66],[1957.34,964.77,2079.84,1100.66],[2079.84,964.77,2202.34,1100.66],[2202.34,964.77,2324.84,1100.66],[2324.84,964.77,2447.34,1100.66],[2447.34,964.77,2569.84,1100.66],[2569.84,964.77,2692.34,1100.66],[1222.34,828.875,1344.84,964.77],[1344.84,828.875,1467.34,964.77],[1467.34,828.875,1589.84,964.77],[1589.84,828.875,1712.34,964.77],[1712.34,828.875,1834.84,964.77],[1834.84,828.875,1957.34,964.77],[1957.34,828.875,2079.84,964.77],[2079.84,828.875,2202.34,964.77],[2202.34,828.875,2324.84,964.77],[2324.84,828.875,2447.34,964.77],[2447.34,828.875,2569.84,964.77],[2569.84,828.875,2692.34,964.77]];
  function geoBox(bounds) {
    const boxes = bounds.filter(Boolean);
    let xmin=Infinity, ymin=Infinity, xmax=-Infinity, ymax=-Infinity;
    for(const [x0,y0,x1,y1] of boxes){ xmin=Math.min(xmin,x0); ymin=Math.min(ymin,y0); xmax=Math.max(xmax,x1); ymax=Math.max(ymax,y1); }
    const size = Math.max(xmax-xmin,ymax-ymin,1)*1.12;
    return {left:(xmin+xmax-size)/2, top:(ymin+ymax+size)/2, size};
  }
  function geoStyle(b,v) {
    if(!b) return 'display:none;';
    return 'left:'+((b[0]-v.left)*100/v.size)+'%;top:'+((v.top-b[3])*100/v.size)+'%;width:'+((b[2]-b[0])*100/v.size)+'%;height:'+((b[3]-b[1])*100/v.size)+'%;';
  }
  let mapRedrawPending = false;
  function refreshGeoMap() {
    if(mapRedrawPending || !state.open || state.mode!=='Tablet' || state.tab!=='lvmap')return;
    mapRedrawPending = true;
    requestAnimationFrame(()=>{mapRedrawPending=false;if(state.open && state.mode==='Tablet' && state.tab==='lvmap')render();});
  }
  function renderFullScreenLvMap() {
    const bounds = state.zoneBounds || BASE_ZONE_BOUNDS;
    const viewport = geoBox(bounds);
    const f = state.fam;
    const hasFam = f.id > 0;
    const sel = state.selectedZone;
    const z = state.zones[sel] || { owner: -1, color: 'FFFFFF', att: 0 };
    const freeCount = state.zones.filter((x) => x.owner === -1 && !x.att).length;
    const myCount = hasFam ? state.zones.filter((x) => x.owner === f.id).length : 0;
    const attCount = state.zones.filter((x) => x.att).length;
    const flt = state.lvFilter || 'all';
    const fnm = (oid) => oid === -1 ? 'Свободная территория' : (state.famNames[String(oid)] || `Семья #${oid}`);
    const counts = {};
    state.zones.forEach((x) => {
      if (x.owner !== -1) {
        if (!counts[x.owner]) counts[x.owner] = { id: x.owner, cnt: 0, color: x.color || '38BDF8' };
        counts[x.owner].cnt++;
      }
    });
    const topFams = Object.values(counts).sort((a, b) => b.cnt - a.cnt).slice(0, 6);

    root.innerHTML = `<style>
      ::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#34332e;border-radius:99px}
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .fs-lv{position:fixed;inset:0;width:100vw;height:100vh;background:#111114;color:#fff;display:flex;flex-direction:column;overflow:hidden}
      .fs-top{height:58px;padding:0 18px;background:#16161A;border-bottom:1px solid rgba(163,163,160,0.16);display:flex;align-items:center;justify-content:space-between;gap:14px;flex-shrink:0}
      .fs-tl{display:flex;align-items:center;gap:12px;min-width:0}
      .fs-back{background:#23221d;border:1px solid rgba(162,162,159,0.25);color:#edece7;border-radius:9px;padding:7px 13px;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}
      .fs-back:hover{background:#2b2a25;border-color:#a7a6a1;color:#fff}
      .fs-logo{width:30px;height:30px;border-radius:50%;object-fit:contain;background:#14130e;border:1px solid rgba(163,163,160,0.45);padding:2px;flex-shrink:0}
      .fs-title{font-size:13.5px;font-weight:900;letter-spacing:.06em;color:#F8FAFC;text-transform:uppercase;white-space:nowrap}
      .fs-flt{display:flex;align-items:center;gap:7px}
      .fs-fbtn{background:#1e1d18;border:1px solid rgba(162,162,159,0.18);color:#aeada8;border-radius:9px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;white-space:nowrap}
      .fs-fbtn span{font-size:10.5px;padding:1px 6px;border-radius:99px;background:rgba(255,255,255,0.08);color:#edece7}
      .fs-fbtn.on{background:rgba(129,129,126,0.22);border-color:#a7a6a1;color:#fff}
      .fs-tr{display:flex;align-items:center;gap:10px}
      .fs-bank{background:rgba(137,137,134,0.14);border:1px solid rgba(137,137,134,0.35);color:#b3b2ad;border-radius:99px;padding:6px 12px;font-size:12px;font-weight:800;white-space:nowrap}
      .fs-x{width:34px;height:34px;border-radius:9px;background:#23221d;border:1px solid rgba(162,162,159,0.25);color:#e0dfda;font-size:19px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center}
      .fs-x:hover{background:#DC2626;border-color:#EF4444;color:#fff}
      .fs-body{flex:1;display:grid;grid-template-columns:1fr 330px;min-height:0}
      .fs-stage{position:relative;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle at center,#181712 0%,#0c0b06 100%);min-width:0;min-height:0;overflow:hidden}
      .fs-canvas{position:relative;width:min(calc(100vh - 86px),calc(100vw - 362px));height:min(calc(100vh - 86px),calc(100vw - 362px));border-radius:2px;overflow:hidden;border:1px solid rgba(163,163,160,0.26);box-shadow:0 20px 50px rgba(0,0,0,0.72);background:#14130e}
      .fs-img{width:100%;height:100%;object-fit:cover;display:block;filter:contrast(1.12) saturate(1.18) brightness(1.06);pointer-events:none;user-select:none}
      .fs-grid{position:absolute;left:28.5%;top:4.5%;width:68.5%;height:74.5%;display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:repeat(13,1fr);gap:1.5px}
      .fs-cell{position:relative;border:1px solid rgba(162,162,159,0.34);border-radius:2px;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:rgba(250,250,247,0.92);text-shadow:0 1px 2px #000;transition:filter .1s,border-color .1s}
      .fs-cell:hover{z-index:3;border-color:#fff!important;filter:brightness(1.28)}
      .fs-cell.sel{z-index:4;border:2px solid #fff!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,0.9),none}
      .fs-cell.att{z-index:3;border:2px solid #c7c6c1!important;box-shadow:inset 0 0 0 1px rgba(187,187,184,0.85)}
      .fs-cell.dim{opacity:0.16}
      .fs-legend{position:absolute;left:18px;bottom:16px;display:flex;align-items:center;gap:12px;background:rgba(18,18,15,0.92);border:1px solid rgba(162,162,159,0.22);border-radius:10px;padding:7px 12px;font-size:11px;font-weight:700;color:#e0dfda}
      .fs-leg-i{display:inline-flex;align-items:center;gap:5px}
      .fs-leg-i i{width:10px;height:10px;border-radius:2px;display:inline-block}
      .fs-side{background:#16161A;border-left:1px solid rgba(163,163,160,0.14);padding:16px;display:flex;flex-direction:column;gap:14px;overflow-y:auto;min-height:0}
      .fs-card{background:#1C1C21;border:1px solid rgba(162,162,159,0.15);border-radius:13px;padding:15px}
      .fs-chead{display:flex;align-items:center;justify-content:space-between}
      .fs-znum{font-size:28px;font-weight:900;color:#fff;letter-spacing:-.02em}
      .fs-st{padding:4px 10px;border-radius:8px;font-size:11px;font-weight:800}
      .fs-st.free{background:rgba(132,132,129,.18);color:#b3b2ad}.fs-st.owned{background:rgba(129,129,126,.2);color:#d1d0cb}.fs-st.att{background:rgba(187,187,184,.2);color:#c7c6c1}
      .fs-owner{display:flex;align-items:center;gap:9px;margin-top:12px;font-size:14px;font-weight:800;color:#F8FAFC}
      .fs-dot{width:11px;height:11px;border-radius:3px;flex-shrink:0;display:inline-block}
      .fs-pd{margin-top:12px;padding:10px 11px;border-radius:10px;background:#111114;border:1px solid rgba(162,162,159,0.14);font-size:12px;color:#aeada8;line-height:1.45}
      .fs-pd b{color:#b3b2ad}
      .fs-btns{display:flex;flex-direction:column;gap:8px;margin-top:14px}
      .fs-btn-g{width:100%;background:#a7a6a1;color:#fff;border:none;border-radius:10px;padding:12px 14px;font-size:13px;font-weight:800;cursor:pointer}
      .fs-btn-g:hover{background:#969590}
      .fs-btn-s{width:100%;background:#272621;color:#edece7;border:1px solid rgba(162,162,159,0.22);border-radius:10px;padding:10px 14px;font-size:12.5px;font-weight:700;cursor:pointer}
      .fs-btn-s:hover{background:#35342f;border-color:#a7a6a1}
      .fs-lbl{font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#969590;text-transform:uppercase;margin-bottom:10px}
      .fs-top-list{display:flex;flex-direction:column;gap:7px}
      .fs-trow{display:flex;align-items:center;gap:8px;background:#111114;border:1px solid rgba(162,162,159,0.1);border-radius:9px;padding:8px 10px;font-size:12.5px}
      .fs-rk{width:18px;text-align:center;font-weight:900;color:#969590}
      .fs-tnm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;color:#F8FAFC}
      .fs-tcnt{color:#d1d0cb;font-weight:800;font-size:11.5px;white-space:nowrap}
      .fs-empty{font-size:12px;color:#969590}

.fs-lv{background:#1b1c20;font-variant-numeric:tabular-nums}
.fs-lv .fs-stage{background:#1b1c20}
.fs-lv .fs-canvas{border:0;border-radius:12px;box-shadow:none}
.fs-img{filter:grayscale(.85) sepia(.24) hue-rotate(222deg) brightness(.83)}
.fs-grid{gap:0}
.fs-grid .fs-cell{border:0!important;border-radius:0;box-shadow:inset 0 0 0 .65px #181712d9}
.fs-cell small{display:none;font:600 12px "Segoe UI"}
.fs-cell:hover small,.fs-cell:focus small,.fs-cell.sel small{display:block}
.fs-grid .fs-cell.att{color:#d8d7d2;font-size:17px;box-shadow:inset 0 0 0 2px #d8d7d2}
.fs-grid .fs-cell.sel,.fs-grid .fs-cell:hover{box-shadow:inset 0 0 0 2px white;opacity:1}
.fs-lv .fs-card,.fs-lv .fs-legend,.fs-lv .fs-back{background:#292a30;border:0;border-radius:6px;box-shadow:none}
.fs-lv .fs-btn-g:disabled{background:#37373d;color:#bbb;cursor:default}
.fs-lv .fs-top{height:auto;min-height:58px;flex-wrap:wrap;gap:6px}
@media(max-width:1150px){.fs-title,.fs-bank{display:none}.fs-body{grid-template-columns:1fr 270px}.fs-legend{gap:6px;font-size:10px}}
</style>
<div class="fs-lv"><style>
.fs-lv{background:linear-gradient(115deg,#191a1ef5,#191a1ee6),url("${SAMAP_SRC}") center/cover}
.fs-lv .fs-body{grid-template-columns:24% 52% 24%}.fs-lv .fs-stage,.fs-lv .fs-side,.fs-lv .fs-top{background:none;border:0}
.fs-lv .fs-stage{padding:0 0 34px}.fs-lv .fs-canvas{width:min(50vw,79vh);height:min(53vw,83.74vh);border-radius:14px;background:#a9a8a3}
.fs-lv .fs-img{position:absolute;width:385.36%;height:325.9%;left:-268.25%;top:-19.98%;filter:grayscale(1) invert(1) contrast(1.7) brightness(.69);mix-blend-mode:multiply;object-fit:fill;-webkit-mask-image:linear-gradient(#000 20.55%,transparent 21% 22.56%,#000 23%)}
.fs-canvas:after{content:"";position:absolute;left:0;top:47%;height:8%;width:100%;background:url("${LVMAP_SRC}") 96.36% 40.65% / 137.84% 1610%;filter:grayscale(1) invert(1) brightness(.66);mix-blend-mode:multiply;pointer-events:none;mask-image:linear-gradient(transparent,#000 22% 78%,transparent);-webkit-mask-image:linear-gradient(transparent,#000 22% 78%,transparent)}.fs-lv .fs-grid{z-index:1;left:2.8%;width:94.42%;top:2%;height:95.96%}
.fs-grid .fs-cell{box-shadow:inset 0 0 0 .7px #1e1d18b0}.fs-grid .fs-cell.att{background:#c4c3be2e!important;color:#d5d4cf;box-shadow:inset 0 0 0 2px #c8c7c2}
.fs-lv .fs-legend{bottom:4px;left:50%;transform:translateX(-50%);white-space:nowrap;background:transparent}
.guide,.fs-lv .fs-side{padding:6vh 2.6vw 10px;overflow:auto}.guide h3,.fs-lv .fs-lbl{font-size:clamp(13px,1.08vw,19px);font-weight:600;color:white;text-transform:none;letter-spacing:0}.guide p{font-size:clamp(12px,.96vw,16px);line-height:1.55;color:#c2c2ca;margin:10px 0 4vh}.guide strong{display:block;color:#c4c3be;margin-top:8px;font-size:25px}
.fs-lv .fs-card{padding:0;background:none;margin-bottom:3vh}.fs-side .fs-card:last-child{order:-1}.fs-lv .fs-trow{background:none;border-bottom:1px solid #ffffff15}.fs-lv .fs-btn-g:not(:disabled),.fs-lv .fs-fbtn.on{background:#969590;color:#fff;border:0}.fs-lv .fs-btn-s,.fs-lv .fs-fbtn,.fs-lv .fs-back{background:#ffffff12;border:0;color:white}
@media(max-width:1050px){.fs-lv .fs-side,.guide{padding:3vh 12px}.fs-lv .fs-legend{font-size:9px}.fs-lv .fs-body{grid-template-columns:21% 53% 26%}}
.fs-lv .fs-canvas{width:min(50vw,78vh);height:min(50vw,78vh);background:#292c35}
.fs-lv .fs-img{filter:saturate(.58) contrast(1.05) brightness(.8);mix-blend-mode:normal;-webkit-mask-image:none;mask-image:none}
.fs-lv .fs-canvas:after{display:none}
.fs-lv .fs-grid{display:block;position:absolute;inset:0;width:100%;height:100%}
.fs-grid .fs-cell{position:absolute;min-width:0;min-height:0;padding:0;overflow:hidden}
.fs-cell small{font-size:clamp(9px,.8vw,13px);font-weight:800}
.fs-lv .fs-side .fs-card{padding:clamp(12px,1vw,20px);border:1px solid #ffffff1b;background:#24252c;border-radius:10px}
.fs-lv .fs-lbl,.fs-lv .fs-tnm,.fs-lv .fs-chead{font-weight:800}
.fs-lv .fs-stage{padding-bottom:30px}
</style>
      <header class="fs-top">
        <div class="fs-tl">
          <button class="fs-back" data-back-tablet="1">← В планшет</button>
          <img src="${LOGO_SRC}" alt="N" class="fs-logo"/>
          <span class="fs-title">Война за территории · Лас-Вентурас</span>
        </div>
        <div class="fs-flt">
          <button class="fs-fbtn ${flt === 'all' ? 'on' : ''}" data-lv-flt="all">Все <span>156</span></button>
          <button class="fs-fbtn ${flt === 'free' ? 'on' : ''}" data-lv-flt="free">Свободные <span>${freeCount}</span></button>
          <button class="fs-fbtn ${flt === 'mine' ? 'on' : ''}" data-lv-flt="mine">Наши <span>${myCount}</span></button>
          <button class="fs-fbtn ${flt === 'att' ? 'on' : ''}" data-lv-flt="att">Капты <span>${attCount}</span></button>
        </div>
        <div class="fs-tr">
          <span class="fs-bank">Банк: ${esc(usd(f.money))}</span>
          <button class="fs-x" data-act="close">×</button>
        </div>
      </header>
      <div class="fs-body">
        <aside class="guide"><h3>Войны за территории</h3><p>Свободную зону можно забронировать. В назначенное время она перейдёт семье, если останется свободной.</p><h3>Расписание</h3><p>14:00 — 21:00<br>Между встречами — от часа.</p><h3>Лимиты на день</h3><p>3 нападения · 3 защиты</p><h3>Ваши территории</h3><strong>${myCount} / 156</strong></aside><section class="fs-stage">
          <div class="fs-canvas">
            <img src="${SAMAP_SRC}" alt="Las Venturas" class="fs-img" style="${geoStyle([-3000,-3000,3000,3000],viewport)}"/>
            <div class="fs-grid">
              ${state.zones.map((cell, idx) => {
                const isFree = cell.owner === -1;
                const match = flt === 'all' || (flt === 'free' && isFree && !cell.att) || (flt === 'mine' && hasFam && cell.owner === f.id) || (flt === 'att' && cell.att);
                const mine = hasFam && cell.owner === f.id; const bg = mine ? '#af77d78c' : isFree ? '#49394f59' : `#${cell.color}77`;
                const bd = idx === sel ? '#FFFFFF' : (cell.att ? '#FACC15' : (isFree ? 'rgba(148,163,184,0.34)' : `#${cell.color}`));
                return `<button class="fs-cell ${idx === sel ? 'sel' : ''} ${cell.att ? 'att' : ''} ${match ? '' : 'dim'}" data-zone="${idx}" style="${geoStyle(bounds[idx],viewport)}background:${bg};border-color:${bd}" title="Территория №${idx} · ${esc(fnm(cell.owner))}">${cell.att ? "⚑" : ""}<small>${idx}</small></button>`;
              }).join('')}
            </div>
          </div>
          <div class="fs-legend">
            <span class="fs-leg-i"><i style="background:rgba(15,23,42,0.5);border:1px solid #94A3B8"></i>Свободна</span>
            <span class="fs-leg-i"><i style="background:linear-gradient(90deg,#709ac3,#ba766b)"></i>Другие семьи</span>
            <span class="fs-leg-i"><i style="background:#af77d7"></i>Ваша</span>
            <span class="fs-leg-i"><i style="background:#FACC15"></i>Капт</span>
          </div>
        </section>
        <aside class="fs-side">
          <div class="fs-card">
            <div class="fs-chead">
              <span class="fs-znum">№${sel}</span>
              <span class="fs-st ${z.att ? 'att' : (z.owner === -1 ? 'free' : 'owned')}">${z.att ? 'Капт' : (z.owner === -1 ? 'Свободна' : 'Захвачена')}</span>
            </div>
            <div class="fs-owner">
              <i class="fs-dot" style="background:${z.owner === -1 ? '#64748B' : '#' + esc(z.color)}"></i>
              <span>${esc(fnm(z.owner))}</span>
            </div>
            <div class="fs-pd">Доход в PayDay: <b>+$8,000</b> в /fambank</div>
            <div class="fs-btns">
              <button class="fs-btn-g" ${!hasFam || Number(f.access)<1 || z.owner===f.id || z.att ? "disabled" : ""} data-act="zone_attack|${sel}">${!hasFam ? 'Нужна семья' : z.owner===f.id ? 'Ваша территория' : z.att ? 'Капт назначен' : Number(f.access)<1 ? 'Только лидер или зам' : z.owner === -1 ? 'Назначить захват' : 'Назначить встречу'}</button>
              <button class="fs-btn-s" data-act="zone_gps|${sel}">Поставить метку GPS</button>
            </div>
          </div>
          <div class="fs-card">
            <div class="fs-lbl">Топ семей Лас-Вентураса</div>
            <div class="fs-top-list">
              ${topFams.length ? topFams.map((tf, ti) => `
                <div class="fs-trow">
                  <span class="fs-rk">${ti + 1}</span>
                  <i class="fs-dot" style="background:#${esc(tf.color)}"></i>
                  <span class="fs-tnm">${esc(fnm(tf.id))}</span>
                  <span class="fs-tcnt">${tf.cnt} зон</span>
                </div>`).join('') : '<div class="fs-empty">Все территории пока свободны</div>'}
            </div>
          </div>
        </aside>
      </div>
    </div>`;

    const backBtn = root.querySelector('[data-back-tablet]');
    if (backBtn) backBtn.addEventListener('click', () => { state.tab = 'main'; render(); });
    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.getAttribute('data-act');
        if (act === 'close') { send('nvfam', 'close'); hide(); }
        else send('nvfam', act);
      });
    });
    root.querySelectorAll('[data-lv-flt]').forEach((b) => {
      b.addEventListener('click', () => { state.lvFilter = b.getAttribute('data-lv-flt'); render(); });
    });
    root.querySelectorAll('[data-zone]').forEach((b) => {
      b.addEventListener('click', () => { state.selectedZone = Number(b.getAttribute('data-zone')); render(); });
    });
  }

  function renderArizonaVHub() {
    const m = state.mm;
    const validTabs = ['home', 'char', 'shop', 'support', 'ach', 'quests','journal', 'partner', 'settings','gps'];
    const cur = validTabs.includes(state.tab) ? state.tab : 'home';
    const pct = Math.min(100, Math.round(((m.exp || 0) / Math.max(1, m.maxExp || 1)) * 100));
    const nav = [
      ['home', 'Главная'],
      ['char', 'Персонаж'],
      ['shop', 'Игровой магазин'],
      ['support', 'Поддержка'],
      ['ach', 'Достижения'],
      ['journal','Квесты'], ['quests','Боевой пропуск'],
    ];
    const xp = Math.max(0, Number(m.bp)||0), level = Math.min(50,Math.floor(xp/100));
    const tiers = Array.from({length:11},(_,i)=>i);
    const colors = ['#9aa4b5','#5eead4','#60a5fa','#a78bfa','#f472b6','#fb923c','#facc15','#4ade80','#38bdf8','#e879f9','#fde68a'];
    const tier = Math.floor(level/5), accent = colors[tier];
    const achList = [
      ['Первый шаг', 'Войти на Nevada Sparks', true, 250],
      ['Житель штата', 'Достичь 2 уровня', (m.level || 0) >= 2, 500],
      ['Опытный', 'Достичь 5 уровня', (m.level || 0) >= 5, 1000],
      ['Авторитет', 'Достичь 10 уровня', (m.level || 0) >= 10, 2500],
      ['Капитал', 'Накопить $100,000', (m.money || 0) >= 100000, 500],
      ['Миллионер', 'Накопить $1,000,000', (m.money || 0) >= 1000000, 1500],
      ['Магнат', 'Накопить $10,000,000', (m.money || 0) >= 10000000, 5000],
      ['Сбережения', 'Иметь $500k в банке', (m.bank || 0) >= 500000, 1000],
      ['Семьянин', 'Вступить в семью', (m.famId || -1) > 0, 750],
      ['Домовладелец', 'Купить дом', (m.houseId ?? -1) >= 0, 1500],
      ['Автопарк', 'Купить транспорт', (m.cars || []).length > 0, 1000],
      ['Коллекционер', 'Иметь 100 NV Coins', (m.az || 0) >= 100, 1000],
      ['Фракция', 'Состоять в организации', m.org && m.org !== 'Гражданский', 1000],
      ['Старожил', 'Отыграть 10 часов', (m.hours || 0) >= 10, 1500],
      ['Ветеран', 'Отыграть 50 часов', (m.hours || 0) >= 50, 2500],
      ['Легенда', 'Отыграть 100 часов', (m.hours || 0) >= 100, 5000],
      ['Чистая история', 'Без предупреждений', (m.warns || 0) === 0, 500],
      ['VIP статус', 'Получить VIP / Premium', m.vip && m.vip !== 'Без VIP', 2500],
    ];
    achList.forEach((entry,i)=>{ if ((m.awards||0) & (1<<i)) entry[2]=true; });
    const doneAch = achList.filter((a) => a[2]).length;
    const faqItems = [
      ['Как участвовать в битве за притон?', 'Пополнение / События', 'Каждую субботу в 18:20 начинается битва за притон (VW 1101). При заезде в зону откроется окно входа. Первые 3 минуты и 1 минуту после урона выход заблокирован.'],
      ['Как работают наземные нефтевышки?', 'События мафий', 'Каждую пятницу в 19:10 проходит битва мафий за нефтевышки (VW 1102). Награда: $5,000,000 + редкие аксессуары и пассивный бонус каждый PayDay.'],

      ['Как открыть телефон и инвентарь?', 'Управление', 'Стрелка вверх (↑) или P — смартфон Nevada, I или Y — инвентарь, ESC — карта и настройки, /mm — главное меню.'],
    ];
    const faqIdx = Math.min(faqItems.length - 1, Math.max(0, Number(state.faqIdx) || 0));

    let body = '';
    if (cur === 'home') {
      body = `
<div class="personal"><div><small>ПРОФИЛЬ　 /　 ID ${Number(m.id)||0}</small><h1>${esc(String(m.nick||"Игрок").replace(/_/g," "))}</h1><p>Наличные　${esc(usd(m.money))}　　 В банке　${esc(usd(m.bank))}</p><button data-htab="char">Мой персонаж　 →</button></div><button class="seasonLink" data-htab="quests"><small>БОЕВОЙ ПРОПУСК　 /　 СЕЗОН ${Number(m.season)||1}</small><b>Зимний сезон</b><span>${m.bp>=0?"Уровень "+level+" из 50":"Загрузка"}　 →</span></button></div>`;


































    } else if (cur === 'char') {
      const cars = (m.cars || []).slice(0, 4);
      body = `
        <div class="pg-char-wrap">
          <div class="pg-char-center">
            <div class="pg-h2">Вы находитесь на основном персонаже</div>
            <div class="pg-sub">${esc(m.nick || 'Player')} · ID #${m.id || 0} · ${esc(m.vip || 'Без VIP')}</div>
            <div class="pg-stat-grid">
              <div class="pg-stat"><span>Уровень</span><b>${m.level || 1} <small>(${m.exp || 0}/${m.maxExp || 1} EXP)</small></b></div>
              <div class="pg-stat"><span>Наличные</span><b>${esc(usd(m.money))}</b></div>
              <div class="pg-stat"><span>Банк</span><b>${esc(usd(m.bank))}</b></div>
              <div class="pg-stat"><span>NV Coins</span><b>${Number(m.az) || 0}</b></div>
              <div class="pg-stat"><span>Фракция</span><b>${esc(m.org || 'Гражданский')}</b></div>
              <div class="pg-stat"><span>Семья</span><b>${esc(m.famName || 'Без семьи')}</b></div>
              <div class="pg-stat"><span>Дом / Бизнес</span><b>${(m.houseId || -1) >= 0 ? '#' + m.houseId : 'Нет'} / ${(m.bizId || -1) >= 0 ? '#' + m.bizId : 'Нет'}</b></div>
              <div class="pg-stat"><span>Часов в игре</span><b>${m.hours || 0} ч.</b></div>
            </div>
            <div class="pg-prog"><i style="width:${pct}%"></i></div>
            ${cars.length ? `<div class="pg-cars">${cars.map((c) => `<span>${esc(c.name || c)}</span>`).join('')}</div>` : ''}
            <div class="pg-actions">
              <button class="pg-btn-w" data-hact="stats">Полная статистика</button>

              <button class="pg-btn-g" data-hact="gps">Навигатор GPS</button>
        <button class="pg-btn-g" data-htab="journal">Мои задания</button>
            </div>
          </div>
        </div>`;
    } else if (cur === 'shop') {
      body=`<div class="pg-qlist"><h2>Игровой магазин</h2><div class="pg-qrow"><b>На счёте ${Number(m.az||0).toLocaleString("ru-RU")} NV</b><button class="pg-btn-o" data-hact="donate">Каталог и цены</button></div><div class="pg-qrow"><b>Сведения о счёте и пополнении</b><button class="pg-btn-g" data-hact="account">Открыть</button></div></div>`;
    } else if (cur === 'ach') {
      body = `
        <div class="pg-subnav">
          <span class="pg-stab on">Список достижений</span>
          <span class="pg-stab" data-htab="journal">Квесты</span>
        </div>
        <div class="pg-ach-head">Профильные <span>${doneAch} <small>из ${achList.length}</small></span></div>
        <div class="pg-ach-grid">
          ${achList.map(([t, d, on, rew]) => `
            <div class="pg-ach ${on ? 'on' : ''}">
              <div class="pg-ach-box"><span>${on ? '✓' : 'x0'}</span></div>
              <b>${esc(t)}</b>
              <p>${esc(d)}</p>
          <em>${on ? "Условие выполнено" : "В процессе"}</em>
            </div>`).join('')}
        </div>`;
    } else if (cur === 'quests') {

      const all=m.tasks||[];
      const page=state.passPage ?? (tier>=5?1:0);
      const cash=[0,5,10,15,20,30,20,25,5000,40,80], exp=[0,1,1,2,2,3,2,2,3,3,6];
      const gifts=[['Аптечка',2],['Точильный камень',5],['Бронежилет',2],['Бронзовая рулетка',2],['Точильный камень',15],['Серебряная рулетка',3],['Точильный камень',30],['Золотая рулетка',1],['Золотая рулетка',3],['Ангельское кольцо',1]];
      const cards=gifts.slice(page*5,page*5+5).map(([name,count],k)=>{
        const i=page*5+k+1;
        return '<article class="'+(Number(m.paid)>=i?'earned':i===tier+1?'upcoming':'')+'"><small>УРОВЕНЬ '+i*5+'</small><div class="giftArt">'+invItemSvg(i===8?'Денежный приз':name)+'</div><b>'+(i===8?'$5 000 000':name+(count>1?' ×'+count:''))+'</b><span>'+(i===8?name:'$'+cash[i]+' 000')+' · +'+exp[i]+' EXP</span><em>'+(Number(m.paid)>=i?'Открыто':i===tier+1?'Ещё '+(i*500-xp)+' XP':'Закрыто')+'</em></article>';
      }).join('');

















      body = `<div class="pg-qlist passList" style="overflow-y:auto;max-height:100%;padding-right:8px">
<section class="track"><div class="seasonBanner"><div><small>СЕЗОН ${Number(m.season)||1}　　 ${Number(m.days)||0} ДН. ДО КОНЦА</small><h1>Зимний сезон</h1></div><div>${m.bp>=0?`Уровень ${level} / 50<progress max="5000" value="${xp}"></progress>${xp} / 5 000 XP`:"Загрузка…"}</div></div>${m.bp>=0?`<div class="steps prizes">${cards}</div><div class="pager"><button data-page="0" ${page===0?"disabled":""}>←</button> ${page+1} / 2 <button data-page="1" ${page===1?"disabled":""}>→</button></div>`:""}</section><p class="deliveryHint">Предметы приходят автоматически. Если в сумке нет места, освободите ячейки и введите /delivery.</p></div>`;





    } else if(cur==='journal'){ const all=m.tasks||[];
      const rows=all.slice().sort((a,b)=>priority(a)-priority(b)||a[0]-b[0]).map(([id,title,current,goal,accepted=1])=>{
        const done=current===100,ready=accepted&&current>=goal&&!done;
        const locked=!accepted&&id>0&&id<12&&!all.some(q=>q[0]===id-1&&q[2]===100);
        const pct=done?100:Math.min(100,Math.floor(current*100/Math.max(goal,1)));
        const text=done?'Завершено':locked?'Пройдите предыдущее задание':!accepted?'Получить у персонажа':ready?'Можно сдать':'В процессе';
        return `<div class="pg-qrow"><div class="pg-qleft"><div><b>${esc(title.replace(/\{[a-f\d]{6}\}/ig,''))}</b>
          <div class="pg-qbar"><i style="flex:1;background:#ffffff20"><span style="width:${pct}%"></span></i><em>${done?goal:Number(current)} / ${Number(goal)}</em></div></div></div>
          <div class="pg-qrew">${text}${id<14&&!done?'<strong>+40 XP</strong>':''}
          ${done||locked?'':`<button class="pg-btn-g" data-hact="track|${Number(id)}">${ready?'К месту сдачи':accepted?'Подсказка и GPS':'Найти'}</button>`}</div></div>`;
      }).join('');
      function priority(q){return q[2]===100?3:q[4]===0?2:q[2]>=q[3]?0:1}
      body=`<section class="journal"><div class="journalTop"><div><small>ПЕРСОНАЖ　　 /quest</small><h1>Журнал квестов</h1></div><button class="pg-btn-g" data-hact="quest">Обновить</button></div><div class="pg-qlist journalList">
        ${m.ready===0?"Загружаем задания…":rows||"Нет активных заданий"}</div></section>`;
    } else if (cur === 'partner') {
      body = `<div class="pg-qlist"><h2>Партнёрская программа</h2><p>При регистрации друг может указать ваш игровой ник.</p><h3>${esc(m.nick)}</h3><button class="pg-btn-g" data-hact="referals">Мои рефералы</button></div>`;
    } else if (cur === 'support') {
      const f = faqItems[faqIdx];
      body = `
        <div class="pg-subnav">
          <span class="pg-stab on">Часто задаваемые вопросы</span>
          <span class="pg-stab" data-hact="report">Онлайн чат (/report)</span>
        </div>
        <div class="pg-support">
          <div class="pg-faq-l">
            ${faqItems.map(([q, cat], i) => `<button class="pg-faq-it ${i === faqIdx ? 'on' : ''}" data-faq="${i}"><b>${esc(q)}</b><span>${esc(cat)}</span></button>`).join('')}
          </div>
          <div class="pg-faq-r">
            <div class="pg-faq-h">${esc(f[0])}</div>
            <p class="pg-faq-p">${esc(f[2])}</p>
            <div class="pg-faq-sep"></div>
            <div class="pg-faq-note">Не удалось решить проблему?</div>
            <div class="pg-faq-note">Обратитесь в <button class="pg-olink" data-hact="report">Онлайн чат</button> поддержки Nevada Sparks (/report).</div>
          </div>
        </div>`;
    } else if (cur === 'settings') {
      body = `
        <div class="pg-subnav"><span class="pg-stab on">Настройки клиента</span></div>
        <div class="pg-qlist">
        <div class="pg-qrow"><b>Управление персонажем</b><button class="pg-btn-g" data-hact="settings">Настроить</button></div>
          <div class="pg-qrow"><div class="pg-qleft"><i class="pg-qdot"></i><div><b>Навигатор GPS</b></div></div><button class="pg-btn-g" data-hact="gps">Открыть</button></div>
          <div class="pg-qrow"><div class="pg-qleft"><i class="pg-qdot"></i><div><b>Помощь / Команды сервера</b></div></div><button class="pg-btn-g" data-hact="help">Открыть</button></div>

        </div>`;
    } else if(cur==='gps'){
      body=`<div class="pg-qlist"><h2>Навигатор</h2>${['Мэрия Лос-Сантоса','Центральный рынок','Автобазар','Автошкола Сан-Фиерро','Банк Лос-Сантоса','Банк Лас-Вентураса','Казино «Четыре дракона»','Притон','Нефтевышки','Зловещий дворец'].map((title,i)=>`<div class="pg-qrow"><b>${title}</b><button class="pg-btn-g" data-hact="gps_go|${i}">Поставить метку</button></div>`).join('')}</div>`;
    }

    root.innerHTML = `<style>
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .season{background:linear-gradient(115deg,#31302b,#1f1e19);padding:20px;border-radius:8px;line-height:1.6}.season header{letter-spacing:2px;color:#d6d5d0;font-weight:600}.season progress{width:100%;height:7px;accent-color:#cfcec9}.rewardGrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}.rewardGrid article{background:#1a1914f5;border-radius:5px;border-bottom:3px solid var(--ink);padding:12px;display:grid;gap:8px}.rewardGrid b{color:var(--ink);font-size:clamp(13px,1vw,18px)}.rewardGrid span,.rewardGrid small{font-size:12px;color:#d0cfca}.passList{font-size:14px;line-height:1.45}.passList{width:min(100%,1000px);margin-inline:auto}.passList>*{flex-shrink:0}.passList .pg-qrow{gap:12px;flex-wrap:wrap}.passList .pg-qrew{flex-wrap:wrap}.passList .pg-qleft{min-width:220px}.pg-hv .pg-body{justify-content:flex-start}.pg-hv .pg-body>.pg-qlist{margin-inline:auto;width:min(100%,1000px)}
      .pg-hv{position:fixed;inset:0;width:100vw;height:100vh;color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:0 48px}
      .pg-top{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0}
      .pg-tl{display:flex;align-items:center;gap:28px}
      .pg-logo img{width:28px;height:28px;object-fit:contain;display:block}
      .pg-nav{display:flex;align-items:center}
      .pg-nb{background:none;border:none;color:rgba(255,255,255,0.52);font-size:13px;font-weight:400;padding:4px 18px;border-right:1px solid rgba(255,255,255,0.12);cursor:pointer;position:relative;transition:.12s}
      .pg-nb:last-child{border-right:none}
      .pg-nb:hover,.pg-nb.on{color:#fff}
      .pg-nb.dot::after{content:'';position:absolute;top:2px;right:10px;width:5px;height:5px;border-radius:50%;background:#a7a6a1}
      .pg-tr{display:flex;align-items:center;gap:26px}
      .pg-cur{display:flex;align-items:center;gap:18px;font-size:13px;color:#fff;font-variant-numeric:tabular-nums}
      .pg-cur span{display:inline-flex;align-items:center;gap:7px}
      .pg-pip{width:7px;height:7px;border-radius:50%;display:inline-block}
      .pg-pip.d{border-radius:1px;transform:rotate(45deg)}
      .pg-usr{text-align:right;line-height:1.15}
      .pg-usr b{display:block;font-size:12.5px;font-weight:600;letter-spacing:.04em}
      .pg-usr span{font-size:10.5px;color:#a7a6a1;letter-spacing:.12em}
      .pg-body{flex:1;overflow-y:auto;padding:28px 0;display:flex;flex-direction:column;justify-content:center}
      .pg-subnav{display:flex;align-items:center;gap:28px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px;margin-bottom:26px}
      .pg-stab{font-size:13px;color:rgba(255,255,255,0.48);cursor:pointer;padding-bottom:12px;margin-bottom:-13px;border-bottom:2px solid transparent}
      .pg-stab.on{color:#fff;border-bottom-color:#a7a6a1}
      .pg-stab:hover{color:#fff}
      .pg-prem-pill{background:#b7b6b1;color:#111;font-size:9.5px;font-weight:700;padding:2px 6px;border-radius:2px;letter-spacing:.06em;font-style:normal}
      .pg-home{display:grid;grid-template-columns:420px 1fr;gap:36px;align-items:center;height:100%}
      .pg-hero{display:flex;flex-direction:column;align-items:flex-start;gap:10px}
      .pg-season-sub{font-size:20px;font-weight:300;color:#fff;opacity:.9}
      .pg-season-title{font-size:74px;font-weight:700;line-height:.92;letter-spacing:.04em;color:#fff}
      .pg-season-desc{font-size:13px;color:rgba(255,255,255,0.7);line-height:1.5;max-width:340px;margin:6px 0 12px}
      .pg-purple-btn{background:#969590;color:#fff;border:none;border-radius:2px;padding:15px 34px;font-size:13px;font-weight:400;cursor:pointer;transition:.14s}
      .pg-purple-btn:hover{filter:brightness(1.1)}
      .pg-carousel{position:relative}
      .pg-arrow{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border:none;border-radius:2px;background:rgba(255,255,255,0.08);color:#fff;font-size:22px;cursor:pointer;z-index:2}
      .pg-arrow.prev{left:-22px}
      .pg-arrow.next{left:22px;background:#a7a6a1;color:#111}
      .pg-news-row{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding-left:10px}
      .pg-ncard{height:340px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-bottom:2px solid transparent;border-radius:2px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;text-align:left;color:#fff;cursor:pointer;transition:.14s}
      .pg-ncard:hover,.pg-ncard.active{background:rgba(255,255,255,0.09);border-bottom-color:#a7a6a1}
      .pg-ntag{align-self:flex-end;font-size:10px;letter-spacing:.12em;color:rgba(255,255,255,0.75)}
      .pg-nbottom b{display:block;font-size:30px;font-weight:300;margin-bottom:8px}
      .pg-nbottom p{font-size:12px;color:rgba(255,255,255,0.62);line-height:1.45}
      .pg-char-wrap{display:flex;align-items:center;justify-content:center;width:100%}
      .pg-char-center{width:760px;max-width:100%;text-align:center}
      .pg-h2{font-size:28px;font-weight:300;margin-bottom:6px}
      .pg-sub{font-size:13px;color:rgba(255,255,255,0.55);margin-bottom:22px}
      .pg-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}
      .pg-stat{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.09);border-radius:2px;padding:14px;text-align:left}
      .pg-stat span{display:block;font-size:11px;color:#ABABAB;margin-bottom:4px}
      .pg-stat b{font-size:14px;font-weight:400;color:#fff}
      .pg-stat small{color:#ABABAB;font-size:11px}
      .pg-prog{height:2px;background:rgba(255,255,255,0.12);margin:10px 0 18px}
      .pg-prog i{display:block;height:100%;background:#a7a6a1}
      .pg-cars{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:18px}
      .pg-cars span{font-size:12px;padding:5px 12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:2px}
      .pg-actions{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
      .pg-btn-o{background:#a7a6a1;color:#111;border:none;border-radius:2px;padding:11px 22px;font-size:13px;font-weight:400;cursor:pointer}
      .pg-btn-w{background:#fff;color:#111;border:none;border-radius:2px;padding:11px 22px;font-size:13px;font-weight:400;cursor:pointer}
      .pg-btn-g{background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.12);border-radius:2px;padding:11px 22px;font-size:13px;font-weight:400;cursor:pointer}
      .pg-btn-g:hover{background:#fff;color:#111}
      .pg-prem-banner{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr auto;gap:20px;align-items:center;padding:24px 0 34px}
      .pg-prem-l{font-size:26px;font-weight:300;line-height:1.2}
      .pg-prem-p strong{display:block;font-size:32px;font-weight:300;line-height:1}
      .pg-prem-p span{font-size:11.5px;color:#ABABAB}
      .pg-bundles{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
      .pg-bundle{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:2px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;min-height:240px}
      .pg-bundle.active{background:rgba(255,255,255,0.07);border-color:rgba(255,255,255,0.22)}
      .pg-btop{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
      .pg-btop b{font-size:26px;font-weight:300}
      .pg-btime{background:#EF4444;color:#fff;font-size:10px;padding:4px 8px;border-radius:2px;letter-spacing:.06em}
      .pg-blist{display:flex;flex-direction:column;gap:5px;font-size:12.5px;color:rgba(255,255,255,0.75);margin-bottom:22px}
      .pg-bbot{display:flex;justify-content:space-between;align-items:flex-end}
      .pg-disc{font-size:38px;font-weight:300;line-height:.9;color:#fff}
      .pg-disc small{display:block;font-size:11px;color:#ABABAB;text-align:right;margin-bottom:4px}
      .pg-ach-head{font-size:13px;color:#fff;margin-bottom:16px}
      .pg-ach-head span{color:#fff;margin-left:8px}.pg-ach-head small{color:#ABABAB}
      .pg-ach-grid{display:grid;grid-template-columns:repeat(9,1fr);gap:14px}
      .pg-ach{text-align:center}
      .pg-ach-box{aspect-ratio:1/1;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:13px;color:rgba(255,255,255,0.35);margin-bottom:8px}
      .pg-ach.on .pg-ach-box{background:#a7a6a1;border-color:#a7a6a1;color:#111;font-weight:700}
      .pg-ach b{display:block;font-size:12px;font-weight:400;color:#fff}
      .pg-ach.on b{color:#a7a6a1}
      .pg-ach p{font-size:10.5px;color:#ABABAB;margin:3px 0}
      .pg-ach em{font-style:normal;font-size:11px;color:#a7a6a1}
      .pg-qlist{display:flex;flex-direction:column;gap:8px;max-width:980px}
      .pg-qrow{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:2px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:20px}
      .pg-qleft{display:flex;align-items:center;gap:14px;flex:1}
      .pg-qdot{width:8px;height:8px;background:#fff;transform:rotate(45deg);flex-shrink:0}
      .pg-qleft b{font-size:14px;font-weight:400;display:block;margin-bottom:6px}
      .pg-qbar{display:flex;align-items:center;gap:10px;width:min(260px,100%)}
      .pg-qbar span{height:4px;background:#a7a6a1;display:block;border-radius:3px}
      .pg-qbar em{font-style:normal;font-size:11px;color:#a7a6a1;white-space:nowrap}
      .pg-qrew{display:flex;align-items:center;gap:18px;font-size:12.5px}
      .pg-qrew span{color:#ABABAB}.pg-qrew b{font-weight:400}.pg-qrew strong{font-weight:400;color:#a7a6a1}
      .pg-partner{display:grid;grid-template-columns:300px 1fr;gap:48px;align-items:start}
      .pg-pkv{display:flex;justify-content:space-between;font-size:13px;padding:8px 0;color:rgba(255,255,255,0.65)}.pg-pkv b{color:#fff;font-weight:400}
      .pg-pcode-box{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:2px;padding:14px 16px;margin:18px 0}
      .pg-pcode-box span{display:block;font-size:11px;color:#ABABAB;margin-bottom:6px}
      .pg-pcode{display:flex;justify-content:space-between;align-items:center;font-size:18px;letter-spacing:.12em;color:#fff}
      .pg-pnums{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
      .pg-pnums b{display:block;font-size:28px;font-weight:300}.pg-pnums span{font-size:11px;color:#ABABAB}
      .pg-ptbl-h{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;font-size:12px;color:#ABABAB;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08)}
      .pg-pempty{padding:36px 0;font-size:13px;color:rgba(255,255,255,0.55)}.pg-pempty b{color:#a7a6a1;font-weight:400}
      .pg-support{display:grid;grid-template-columns:310px 1fr;gap:56px;align-items:start}
      .pg-faq-l{display:flex;flex-direction:column}
      .pg-faq-it{text-align:left;background:none;border:none;border-bottom:1px solid rgba(255,255,255,0.08);padding:16px 4px;color:rgba(255,255,255,0.72);cursor:pointer}
      .pg-faq-it b{display:block;font-size:13px;font-weight:400;margin-bottom:4px}.pg-faq-it span{font-size:11px;color:#ABABAB}
      .pg-faq-it.on b,.pg-faq-it:hover b{color:#fff}
      .pg-faq-h{font-size:34px;font-weight:300;line-height:1.18;margin-bottom:20px;max-width:680px}
      .pg-faq-p{font-size:14px;color:rgba(255,255,255,0.75);line-height:1.65;max-width:640px}
      .pg-faq-sep{height:1px;background:rgba(255,255,255,0.1);margin:36px 0 18px;max-width:640px}
      .pg-faq-note{font-size:13px;color:rgba(255,255,255,0.68);margin-bottom:6px}
      .pg-olink{background:none;border:none;border-bottom:1px solid #a7a6a1;color:#a7a6a1;font-size:13px;cursor:pointer;padding:0}
      .pg-bot{height:68px;display:flex;align-items:center;justify-content:space-between;border-top:1px solid rgba(255,255,255,0.08);font-size:12.5px;color:rgba(255,255,255,0.58);flex-shrink:0}
      .pg-bl,.pg-br{display:flex;align-items:center;gap:22px}
      .pg-bl button,.pg-br button{background:none;border:none;color:rgba(255,255,255,0.6);font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:8px}
      .pg-bl button:hover,.pg-br button:hover{color:#fff}
      .pg-sep{width:1px;height:14px;background:rgba(255,255,255,0.14)}
      .pg-k{display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,0.28);padding:4px 10px;border-radius:2px;font-size:10.5px;letter-spacing:.08em;color:#fff}
      .passList::-webkit-scrollbar,.pg-body::-webkit-scrollbar{width:5px}.passList::-webkit-scrollbar-thumb,.pg-body::-webkit-scrollbar-thumb{background:#555;border-radius:5px}
      .pg-hv .pg-body>.passList{max-height:none!important;overflow:visible!important}.pg-body>.passList .pg-subnav{margin:12px 0}
      @media(max-width:1180px){.pg-hv{padding:0 20px}.pg-top{min-height:74px;height:auto;flex-wrap:wrap;gap:6px}.pg-nav{flex-wrap:wrap;gap:10px}.pg-tl{gap:18px}.pg-tr{gap:15px}.pg-bot{flex-wrap:wrap}}
    </style>
    <div class="pg-hv ${cur==='quests'?'passView':''}"><style>
.passView{background:linear-gradient(#1e1d18a8,#34332ec9 46%,#1b1a15ed),url("${SAMAP_SRC}") center/cover}
.passView .pg-body>.passList{max-width:none;width:100%;margin:0}.passView .pg-body{padding:0 0 22px}.passView .pg-top,.passView .pg-bot{height:8vh;min-height:48px}
.track{position:relative;display:grid;padding-left:34%;grid-template-rows:20% 30% 9% 30% 11%;height:83vh;min-height:440px}
.passArt{position:absolute;inset:2% 68% 3% 0;background:url("${asset('bg-winter.webp')}") center/cover;border-radius:12px;box-shadow:0 12px 40px #0005}
.passHead,.pager{display:flex;align-items:center;justify-content:space-around}.passHead strong{display:block;font:italic 950 clamp(28px,3.8vw,72px)/1 Arial;letter-spacing:-.06em;text-shadow:0 4px #55544f}.passHead small{background:#b93340;padding:2px 9px;font-weight:700}.passHead progress{display:block;accent-color:#e3e2dd;width:19vw;margin-top:6px;height:7px}
.lane,.steps{display:grid;grid-template-columns:5% repeat(5,1fr);gap:.8vw;align-items:stretch}
.lane b{writing-mode:vertical-rl;transform:rotate(180deg);background:#201f1a;border-radius:6px;text-align:center;display:grid;place-items:center;letter-spacing:.08em}
.lane article{display:flex;align-items:center;justify-content:space-around;flex-direction:column;background:#181712eb;border-radius:8px;padding:8% 2%;font-size:clamp(11px,.94vw,17px);min-height:0;box-shadow:0 6px 12px #0002}
.lane svg{filter:drop-shadow(0 6px 6px #0007)}.lane small{color:#d7d6d1}.lower article{background:#dbdad522;border:1px solid #edece741}.lower b,.steps .done{background:#dddcd7;color:#22211c}
.steps{align-items:center;background:linear-gradient(#bbbab5,#bbbab5) center/100% 3px no-repeat}.steps span{justify-self:center;display:grid;place-items:center;background:#262520;border-radius:50%;width:30px;height:30px;font-weight:700}
.pager{justify-content:center;gap:18px}.pager button{border:0;border-radius:5px;padding:6px 15px;color:white;background:#ffffff24;cursor:pointer}.pager button:disabled{opacity:.35}
.pg-hv.passView .pg-body{padding:0}.pg-hv.passView .pg-body>.passList{height:100%;flex:none}.pg-hv.passView .passList>.track{height:100%;flex:none}.pg-hv{font-variant-numeric:tabular-nums;line-height:1.35}.pg-hv .pg-nb{padding:5px clamp(6px,1vw,17px);white-space:nowrap}.pg-hv .pg-usr b{max-width:13vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}.pg-hv .pg-nav{gap:0;flex-wrap:wrap;row-gap:6px}.pg-hv .pg-tl{min-width:0;gap:12px}.pg-hv .pg-tr{gap:12px}.pg-hv .pg-top{min-height:54px;height:auto;padding:9px 0;flex-wrap:wrap;gap:8px}.pg-hv .pg-bot{height:auto;min-height:46px;flex-wrap:wrap;padding:6px 0}
.passView{background:radial-gradient(ellipse at 34% 10%,#3a3934,#1d1c17 55%,#14130e)}
.passView .track{height:calc(100vh - 116px);min-height:460px;grid-template-rows:19% 30% 10% 30% 11%}.track .lane,.track .steps{grid-template-columns:5% repeat(5,minmax(0,1fr))}
.track .lane article{min-width:0;padding:7px 2px;background:#181712cc;border:1px solid #ffffff14;font-weight:600;font-size:clamp(12px,1.18vw,22px);line-height:1.25;color:#e4e3de}.track .lower article{background:#29282388;color:#cecdc8}.track .lane small{font-size:clamp(10px,.87vw,15px);text-align:center;line-height:1.3}.track .lane b{font-size:clamp(10px,1vw,16px)}.track .lane svg{max-height:110px}.track .passHead{justify-content:space-between;padding:0 2%}.track .passHead small{display:inline-block;margin-top:5px;background:#cc5029;border-radius:3px}.track .passHead progress{width:100%;margin-top:8px}.track .passHead>div:last-child{width:44%;font-weight:600;font-size:clamp(12px,1.12vw,18px)}
.passList .pg-qrow{height:auto;min-height:68px;padding:12px}.passList .pg-qleft{flex:1;overflow-wrap:anywhere}.passList .pg-qrew{gap:10px}
@media(max-width:1100px){.pg-hv .pg-tr{margin-left:auto}.pg-hv .pg-nb{font-size:12px}.passView .track{height:calc(100vh - 156px)}.passView .passList{padding:0!important}.track .passHead small{font-size:10px}.track .lane small{font-size:10px}.pg-hv .pg-top{justify-content:center}.pg-hv .pg-tr{justify-content:space-between;width:100%}.pg-hv .pg-usr b{max-width:32vw}.pg-hv .pg-bot{gap:8px}}

</style>
      <header class="pg-top">
        <div class="pg-tl">
          <div class="pg-logo"><img src="${LOGO_SRC}" alt="N"/></div>
          <nav class="pg-nav">${nav.map(([id, lbl]) => `<button class="pg-nb ${cur === id ? 'on' : ''} ${id === 'support' ? 'dot' : ''}" data-htab="${id}">${esc(lbl)}</button>`).join('')}</nav>
        </div>
        <div class="pg-tr">
<span class="who">${esc(m.nick||"")}</span>




          <div class="pg-usr"><b style="color:${accent}">${esc(m.nick || 'PLAYER')}</b><span>${m.bp>=0? "Ур. "+level+" · ":""}#${String(m.id || 0).padStart(6, '0')}</span></div>
        </div>
      </header>
      <main class="pg-body">${body}</main>
      <footer class="pg-bot">
        <div class="pg-bl">
          <button data-hact="account">Пополнить счет</button>
          <span class="pg-sep"></span>
          <button data-htab="partner">Партнёрская программа</button>


        </div>
        <div class="pg-br">
          <button data-htab="settings"><span class="pg-k">N</span>Настройки</button>
          <span class="pg-sep"></span>
          <button data-hclose="1"><span class="pg-k">BACKSPACE</span>Выйти →</button>
        </div>
      </footer>
    </div>`;



    root.querySelectorAll('[data-page]').forEach(el=>el.onclick=()=>{state.passPage=Number(el.dataset.page);render()});
    root.querySelectorAll('[data-htab]').forEach((b) => b.addEventListener('click', () => { state.tab = b.dataset.htab; render(); }));
    root.querySelectorAll('[data-faq]').forEach((b) => b.addEventListener('click', () => { state.faqIdx = Number(b.dataset.faq) || 0; render(); }));
    root.querySelectorAll('[data-hact]').forEach((b) => b.addEventListener('click', () => {
      const act = b.dataset.hact;
      if(act==="gps"){state.tab="gps";render();return;}
      if (act === 'fammenu') { send('nvmm', 'fammenu'); return; }
      if (act === 'quest') { send('nvmm', 'quest'); return; }
      if (act === 'donate') { send('nvmm','donate'); return; }
      send('nvmm', act);

    }));
    const cl = root.querySelector('[data-hclose]');
    if (cl) cl.addEventListener('click', () => { send('nvmm', 'close'); hide(); });
  }


  function shop24Reset() {
    clearTimeout(state.shopRetryTimer);
    clearTimeout(state.shopFlashTimer);
    state.shopBusy = false;
    state.shopBuyFlash = -1;
    state.shopNotice = '';
    state.shop.session = 0;
    state.shop.nonce = 0;
  }
  function shop24Refresh() {
    if (!state.open || state.mode !== 'Shop24') return;
    const scroll = root.querySelector('.s24-grid')?.scrollTop || 0;
    const focused = root.activeElement?.id === 's24-q';
    render();
    const grid = root.querySelector('.s24-grid');
    if (grid) grid.scrollTop = scroll;
    const inp = root.getElementById('s24-q');
    if (focused && inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function shop24Close() {
    const session = state.shop.session;
    if (Number.isInteger(session) && session > 0) send('nvshop', 'close|' + session);
    shop24Reset();
    hide();
  }
  function shop24CanBuy(idx) {
    return Number.isInteger(idx) && idx >= 0 && idx < SHOP_ITEMS.length &&
      Number.isInteger(state.shop.session) && state.shop.session > 0 &&
      Number.isInteger(state.shop.nonce) && state.shop.nonce > 0 &&
      Number.isInteger(state.shop.prices[idx]) && state.shop.prices[idx] > 0 &&
      state.shop.stock > 0 && !state.shopBusy;
  }
  function shop24Buy(idx) {
    if (!shop24CanBuy(idx)) return;
    const session = state.shop.session, nonce = state.shop.nonce;
    state.shopBusy = true;
    state.shopNotice = 'Ожидаем подтверждения покупки…';
    shop24Refresh();
    send('nvshop', ['buy', idx, 1, session, nonce].join('|'));
    clearTimeout(state.shopRetryTimer);
    state.shopRetryTimer = setTimeout(() => {
      if (!state.shopBusy || state.shop.session !== session || state.shop.nonce !== nonce) return;
      state.shopBusy = false;
      state.shopNotice = 'Ответ магазина задержался. Повторите покупку.';
      shop24Refresh();
    }, 2500);
  }
  function shop24ApplyState(d, initial) {
    if (!d || typeof d !== 'object' || !Number.isInteger(d.session) || d.session <= 0 ||
        !Number.isInteger(d.nonce) || d.nonce <= 0 || !Number.isInteger(d.bizId) || d.bizId < 0 ||
        !Number.isInteger(d.money) || !Number.isInteger(d.stock) || d.stock < 0 ||
        !Array.isArray(d.prices) || d.prices.length !== SHOP_ITEMS.length ||
        !d.prices.every(n => Number.isInteger(n) && n > 0)) return;
    if (!initial && (d.session !== state.shop.session || d.bizId !== state.shop.bizId ||
        (d.nonce < state.shop.nonce && !(state.shop.nonce > 2147483000 && d.nonce < 1000)))) return;
    clearTimeout(state.shopRetryTimer);
    clearTimeout(state.shopFlashTimer);
    state.shop = { money: d.money, stock: d.stock, prices: d.prices.slice(), bizId: d.bizId, session: d.session, nonce: d.nonce };
    state.shopBusy = false;
    state.shopNotice = '';
    state.shopBuyFlash = !initial && Number.isInteger(d.bought) && d.bought >= 0 && d.bought < SHOP_ITEMS.length ? d.bought : -1;
    if (state.shopBuyFlash >= 0) state.shopFlashTimer = setTimeout(() => {
      state.shopBuyFlash = -1;
      shop24Refresh();
    }, 950);
    shop24Refresh();
  }

  function renderShop24() {
    const q = (state.shopSearch || '').trim().toLowerCase();
    const cats = [['all', 'Все'], ['med', 'Аптечки'], ['mask', 'Экипировка'], ['food', 'Еда'], ['sim', 'Связь'], ['tool', 'Инструменты'], ['fun', 'Разное']];
    const items = SHOP_ITEMS.map((it,idx)=>({...it,idx,price:Number(state.shop.prices?.[idx])||0,cat:['food','food','food','sim','tool','mask','sim','tool','sim','sim','fun','tool','tool','fun','mask','fun','med','med','fun'][idx]})).filter((it) => (state.shopCat === 'all' || it.cat === state.shopCat) && (!q || it.name.toLowerCase().includes(q)));
    root.innerHTML = `<style>
      ::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.16);border-radius:2px}
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .s24{position:fixed;inset:0;width:100vw;height:100vh;display:flex;flex-direction:column;justify-content:space-between;padding:34px 48px 28px;color:#fff}
      .s24-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
      .s24-l b{display:block;font-size:15px;font-weight:400}.s24-l span{font-size:11px;color:#ABABAB}
      .s24-c{text-align:center}
      .s24-title{font-size:18px;letter-spacing:.26em;font-weight:300;text-transform:uppercase;margin-bottom:12px}
      .s24-tabs{display:flex;gap:18px;justify-content:center}
      .s24-tab{background:none;border:none;border-bottom:2px solid transparent;color:rgba(255,255,255,0.48);font-size:12px;padding:4px 2px;cursor:pointer}
      .s24-tab.active,.s24-tab:hover{color:#fff;border-bottom-color:#a7a6a1}
      .s24-r{text-align:right}
      .s24-bal{font-size:24px;font-weight:300;letter-spacing:.03em;font-variant-numeric:tabular-nums}
      .s24-bal span{display:block;font-size:11px;color:#ABABAB;margin-top:2px}
      .s24-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;padding:18px 0}
      .s24-search{width:280px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:2px;padding:9px 12px;color:#fff;font-size:12.5px;outline:none;margin-bottom:16px}
      .s24-search:focus{border-color:#a7a6a1}
      .s24-grid{width:920px;max-width:96vw;max-height:58vh;overflow-y:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08)}
      .s24-card{background:rgba(29,29,26,0.58);border-bottom:2px solid transparent;padding:16px 14px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-height:178px;cursor:pointer;transition:.14s}
      .s24-card[aria-disabled="false"]:hover{background:rgba(255,255,255,0.1);border-bottom-color:#a7a6a1}
      .s24-card[aria-disabled="true"]{opacity:.64;cursor:default}
      .s24-card:focus-visible{outline:2px solid #d5c197;outline-offset:-2px}
      .s24-card.flash{background:rgba(155,155,152,0.22);border-bottom-color:#a7a6a1}
      .s24-price{align-self:flex-end;font-size:11.5px;color:#b7b6b1;font-variant-numeric:tabular-nums}
      .s24-art-box{flex:1;display:flex;align-items:center;justify-content:center;padding:8px 0}
      .shop-art{width:64px;height:64px;opacity:.92}
      .s24-name{font-size:12.5px;font-weight:400;text-align:center;color:#fff}
      .s24-sub{font-size:11px;color:#a7a6a1;margin-top:3px}
      .s24-bot{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.6)}
      .s24-kb{display:inline-flex;align-items:center;gap:8px;background:none;border:none;color:rgba(255,255,255,0.65);font-size:12px;cursor:pointer}
      .s24-kb:hover{color:#fff}
      .s24-k{border:1px solid rgba(255,255,255,0.26);padding:4px 9px;border-radius:2px;font-size:10px;color:#fff;letter-spacing:.08em}
    </style>
    <div class="s24">
      <header class="s24-top">
        <div class="s24-l"><b>Nevada 24/7</b><span>Покупка за игровые наличные</span></div>
        <div class="s24-c">
          <div class="s24-title">МАГАЗИН 24/7</div>
          <div class="s24-tabs">${cats.map(([id, lbl]) => `<button class="s24-tab ${state.shopCat === id ? 'active' : ''}" data-cat="${id}">${lbl}</button>`).join('')}</div>
        </div>
        <div class="s24-r">
          <div class="s24-bal">${esc(usd(state.shop.money))}<span>Текущие средства на руках</span></div>
        </div>
      </header>
      <main class="s24-mid">
        <input id="s24-q" class="s24-search" placeholder="Поиск товара..." value="${esc(state.shopSearch)}"/>
        <div class="s24-grid">
          ${items.map((it) => `
            <div class="s24-card ${state.shopBuyFlash === it.idx ? 'flash' : ''}" data-buy="${it.idx}" role="button" tabindex="${shop24CanBuy(it.idx)?0:-1}" aria-disabled="${!shop24CanBuy(it.idx)}">
              <div class="s24-price">${esc(usd(it.price))}</div>
              <div class="s24-art-box">${renderItemArt(it, it.idx)}</div>
              <div class="s24-name">${esc(it.name)}</div>
              <div class="s24-sub">${state.shopBuyFlash === it.idx ? 'Куплено ✓' : `${esc(state.shop.stock)} шт`}</div>
            </div>`).join('')}
        </div>
      </main>
      <footer class="s24-bot">
        <div role="status">${esc(state.shopNotice || (state.shop.session ? 'Выберите товар для покупки' : 'Загрузка магазина…'))}</div>
        <div>На складе · ${Number(state.shop.stock)||0} шт.</div>
        <button class="s24-kb" data-shop="close"><span class="s24-k">BACKSPACE</span>Покинуть магазин</button>
      </footer>
    </div>`;

    root.querySelectorAll('[data-cat]').forEach((el) => el.addEventListener('click', () => { state.shopCat = el.dataset.cat; render(); }));
    root.querySelectorAll('[data-shop="close"]').forEach((el) => el.addEventListener('click', shop24Close));
    root.querySelectorAll('[data-buy]').forEach((el) => {
      const buy = () => shop24Buy(Number(el.dataset.buy));
      el.addEventListener('click', buy);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); buy(); }
      });
    });
    if(!items.length) root.querySelector('.s24-grid').textContent='Ничего не найдено';
    const inp = root.getElementById('s24-q');
    if (inp) inp.addEventListener('input', () => { state.shopSearch = inp.value; render(); const n = root.getElementById('s24-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
  }

  function renderPhone() {
    const p = state.phone || {};
    const ex = state.phoneExtra || { sms: [], contacts: [] };
    const txs = (Array.isArray(p.tx) && p.tx.length) ? p.tx : [
      { title: 'Открытие карты Nevada', amount: 0 },
    ];
    const smsList = Array.isArray(ex.sms) ? ex.sms : [];
    const contacts = Array.isArray(ex.contacts) ? ex.contacts : [];
    const app = state.phoneTab || 'home';
    const timeStr = p.time || '12:00';
    const isCalling = Number(p.calling) === 1;

    const pIco = {
      call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
      sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/></svg>',
      contacts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
      gps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
      fam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l8 4v6c0 5-3.4 9.5-8 10-4.6-.5-8-5-8-10V6l8-4z"/></svg>',
      user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="11" r="2.5"/><path d="M14 10h4M14 14h4M6 17c.6-1.5 1.7-2 3-2s2.4.5 3 2"/></svg>',
      sos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
      back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 18l-6-6 6-6"/></svg>',
    };

    const gpsNames = [
      'Мэрия Los Santos', 'Центральный Рынок', 'Автобазар', 'Автошкола SF',
      'Банк Los Santos', 'Банк Las Venturas', 'Казино 4 Дракона',
      'Битва за притон', 'Битва за нефтевышки', 'Зловещий дворец',
    ];

    const appHeader = (title) => `
      <div class="app-hdr">
        <button class="app-back" data-ph-tab="home">${pIco.back}<span>Домой</span></button>
        <div class="app-title">${esc(title)}</div>
        <div class="app-sp"></div>
      </div>`;

    let screen = '';
    const isHome = app === 'home';

    if (isHome) {
      const apps = [
        { id: 'calls', name: 'Звонки', bg: '#22C55E', ic: pIco.call },
        { id: 'sms', name: 'SMS', bg: '#0EA5E9', ic: pIco.sms },
        { id: 'bank', name: 'Банк', bg: '#4F46E5', ic: pIco.bank },
        { id: 'contacts', name: 'Контакты', bg: '#F59E0B', ic: pIco.contacts },
        { id: 'gps', name: 'Навигатор', bg: '#FF940C', ic: pIco.gps },
        { act: 'open_tablet', name: 'Семья', bg: '#7C3AED', ic: pIco.fam },
        { id: 'profile', name: 'Профиль', bg: '#475569', ic: pIco.user },
        { id: 'emergency', name: '911 / SOS', bg: '#EF4444', ic: pIco.sos },
      ];
      screen = `
        <div class="hs-widget">
          <div class="hw-top"><span>NEVADA BANK</span><span class="hw-sim">SIM: ${p.phoneNum > 0 ? esc(p.phoneNum) : 'Нет'}</span></div>
          <div class="hw-bal">${esc(usd(p.bank))}</div>
          <div class="hw-sub">Наличные: ${esc(usd(p.cash))}</div>
        </div>
        <div class="hs-grid">
          ${apps.map((a) => `
            <button class="hs-app" ${a.act ? `data-ph="${a.act}"` : `data-ph-tab="${a.id}"`}>
              <div class="hs-ico" style="background:${a.bg}">${a.ic}</div>
              <span>${esc(a.name)}</span>
            </button>`).join('')}
        </div>
        <div class="hs-dock">
          <button class="dk-ico" style="background:#22C55E" data-ph-tab="calls" title="Звонки">${pIco.call}</button>
          <button class="dk-ico" style="background:#0EA5E9" data-ph-tab="sms" title="SMS">${pIco.sms}</button>
          <button class="dk-ico" style="background:#4F46E5" data-ph-tab="bank" title="Банк">${pIco.bank}</button>
          <button class="dk-ico" style="background:#F59E0B" data-ph-tab="contacts" title="Контакты">${pIco.contacts}</button>
        </div>`;
    } else if (app === 'calls') {
      screen = `
        ${appHeader('Звонки')}
        ${isCalling ? `<div class="call-bar"><span>Активный вызов</span><div><button class="cb-btn ok" data-ph="pickup">Ответить</button><button class="cb-btn end" data-ph="hangup">Сбросить</button></div></div>` : ''}
        <div class="dial-num">${esc(state.phoneDial || 'Введите номер')}</div>
        <div class="dial-pad">
          ${['1','2','3','4','5','6','7','8','9','*','0','#'].map((k) => `<button class="dial-k" data-dial="${k}">${k}</button>`).join('')}
        </div>
        <div class="dial-acts">
          <button class="ph-cta green-bg" data-ph="do_call">Позвонить</button>
          <button class="ph-ghost" data-ph="del_dial">⌫</button>
        </div>
        <div class="dial-hint">911 — полиция · 912 — скорая · 913 — такси</div>`;
    } else if (app === 'sms') {
      screen = `
        ${appHeader('Сообщения')}
        <div class="sms-list">
          ${smsList.length ? smsList.map((m) => `
            <button class="sms-item ${m.o ? 'out' : 'in'}" data-sms-pick="${esc(m.n)}">
              <div class="si-top"><b>${esc(m.f || m.n)}</b><span>${esc(m.n)}</span></div>
              <div class="si-txt">${esc(m.t)}</div>
            </button>`).join('') : '<div class="empty-msg">Сообщений пока нет</div>'}
        </div>
        <div class="sms-form">
          <input id="ph-sms-to" class="dark-inp" placeholder="Номер абонента" value="${esc(state.phoneSmsTo || state.phoneDial || '')}"/>
          <div class="sms-row">
            <input id="ph-sms-txt" class="dark-inp" placeholder="Текст SMS..."/>
            <button class="ph-cta sm" data-ph="do_sms">→</button>
          </div>
        </div>`;
    } else if (app === 'bank') {
      const sub = state.phoneBankSub || 'card';
      screen = `
        ${appHeader('Nevada Bank')}
        <div class="seg-bar">
          <button class="seg-btn ${sub === 'card' ? 'on' : ''}" data-bank-sub="card">Карта</button>
          <button class="seg-btn ${sub === 'transfer' ? 'on' : ''}" data-bank-sub="transfer">Перевод</button>
        </div>
        ${sub === 'card' ? `
          <div class="bank-card">
            <div class="bc-top"><div><div class="bc-lbl">Баланс карты</div><div class="bc-bal">${esc(usd(p.bank))}</div></div><div class="bc-brand">NEVADA</div></div>
            <div class="bc-num">•••• ${esc(p.cardLast4)}</div>
            <div class="bc-bot"><span>${esc(p.name)}</span><span>Наличные: ${esc(usd(p.cash))}</span></div>
          </div>
          <div class="tx-head">Последние операции</div>
          <div class="tx-list">
            ${txs.map((t) => {
              const amt = Number(t.amount) || 0;
              return `<div class="tx-row"><div class="tx-ico">${amt >= 0 ? '↙' : '↗'}</div><div class="tx-meta"><div class="tx-t">${esc(t.title)}</div><div class="tx-s">${amt >= 0 ? 'Зачисление' : 'Списание'}</div></div><div class="tx-amt ${amt > 0 ? 'pos' : ''}">${amt > 0 ? '+ ' : ''}${esc(usd(Math.abs(amt)))}</div></div>`;
            }).join('')}
          </div>` : `
          <div class="dark-card">
            <div class="dc-lbl">Доступно на счёте</div>
            <div class="dc-val">${esc(usd(p.bank))}</div>
          </div>
          <label class="fld-lbl">Получатель (ID или ник)</label>
          <input id="ph-to" class="dark-inp" placeholder="Например: 0 или Ivan_Petrov"/>
          <label class="fld-lbl">Сумма перевода</label>
          <input id="ph-amt" type="number" min="100" class="dark-inp" placeholder="От $100"/>
          <div class="amt-chips">
            <button data-amt-add="10000">+$10k</button>
            <button data-amt-add="100000">+$100k</button>
            <button data-amt-add="1000000">+$1M</button>
          </div>
          <button class="ph-cta" data-ph="send_tx">Перевести</button>`}`;
    } else if (app === 'contacts') {
      const q = (state.phoneSearch || '').toLowerCase();
      const flt = contacts.filter((c) => !q || String(c.n).toLowerCase().includes(q) || String(c.num).includes(q));
      screen = `
        ${appHeader('Контакты')}
        <input id="ph-c-search" class="dark-inp" placeholder="Поиск по имени или номеру..." value="${esc(state.phoneSearch || '')}"/>
        <div class="con-list">
          ${flt.length ? flt.map((c) => `
            <div class="con-row">
              <div class="con-ava">${esc((c.n || 'P')[0])}</div>
              <div class="con-meta"><b>${esc(c.n)}</b><span>${esc(c.num)} · ID ${esc(c.id)}</span></div>
              <button class="con-btn g" data-call-num="${esc(c.num)}" title="Позвонить">${pIco.call}</button>
              <button class="con-btn b" data-sms-num="${esc(c.num)}" title="SMS">${pIco.sms}</button>
            </div>`).join('') : '<div class="empty-msg">Нет абонентов с SIM в сети</div>'}
        </div>`;
    } else if (app === 'gps') {
      screen = `
        ${appHeader('Навигатор')}
        <div class="gps-list">
          ${gpsNames.map((nm, i) => `<button class="gps-row" data-gps-idx="${i}"><span>${esc(nm)}</span><b>›</b></button>`).join('')}
        </div>
        <button class="ph-cta" data-ph="open_gps">Полный /gps</button>`;
    } else if (app === 'profile') {
      screen = `
        ${appHeader('Профиль')}
        <div class="prof-card">
          <div class="prof-ava">${esc((p.name || 'N')[0])}</div>
          <div class="prof-nm">${esc(p.name)}</div>
          <div class="prof-id">ID: ${esc(p.id || 0)} · Уровень ${esc(p.lvl || 1)}</div>
        </div>
        <div class="prof-rows">
          <div><span>SIM-номер</span><b>${p.phoneNum > 0 ? esc(p.phoneNum) : 'Нет'}</b></div>
          <div><span>Банк</span><b>${esc(usd(p.bank))}</b></div>
          <div><span>Наличные</span><b>${esc(usd(p.cash))}</b></div>
        </div>
        <button class="ph-cta" data-ph="open_stats">Полная статистика (/stats)</button>`;
    } else {
      screen = `
        ${appHeader('Службы 911')}
        <div class="sos-grid">
          <button class="sos-btn red" data-call-num="911"><b>911</b><span>Полиция</span></button>
          <button class="sos-btn green" data-call-num="912"><b>912</b><span>Скорая помощь</span></button>
          <button class="sos-btn amber" data-call-num="913"><b>913</b><span>Такси / Механик</span></button>
        </div>
        <div class="rep-box">
          <label class="fld-lbl">Быстрый репорт администрации</label>
          <input id="ph-rep" class="dark-inp" placeholder="Опишите проблему..."/>
          <button class="ph-cta" data-ph="send_rep">Отправить репорт</button>
        </div>`;
    }

    root.innerHTML = `<style>
      ::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#42413c;border-radius:99px}
      *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
      @keyframes nvSlideUp{from{transform:translate3d(0,105%,0);opacity:.3}to{transform:translate3d(0,0,0);opacity:1}}.nv-slide-up{animation:nvSlideUp .26s cubic-bezier(.22,1,.36,1) both}
      .iphone{pointer-events:auto;width:316px;height:636px;background:#1a1914;border-radius:42px;padding:11px;box-shadow:0 24px 60px rgba(0,0,0,.6);border:2px solid #42413c;position:relative}
      .screen{width:100%;height:100%;background:${isHome ? 'linear-gradient(160deg,#161510 0%,#2b2a25 55%,#1a1914 100%)' : '#141417'};border-radius:32px;overflow:hidden;display:flex;flex-direction:column;position:relative;color:#F8FAFC}
      .notch-bar{height:30px;padding:8px 20px 0;display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:700;color:#edece7;flex-shrink:0}
      .notch{width:84px;height:20px;background:#0a0904;border-radius:99px;margin:0 auto}
      .ph-body{flex:1;overflow-y:auto;padding:10px 14px 8px;display:flex;flex-direction:column;gap:10px}
      .hs-widget{background:rgba(24,24,21,.82);border:1px solid rgba(162,162,159,.2);border-radius:2px;padding:14px 16px;margin-top:8px}
      .hw-top{display:flex;justify-content:space-between;font-size:10px;font-weight:800;letter-spacing:.7px;color:#d1d0cb}
      .hw-sim{color:#e0dfda;font-weight:700}
      .hw-bal{font-size:24px;font-weight:900;color:#fff;margin-top:6px}
      .hw-sub{font-size:11px;color:#aeada8;margin-top:2px}
      .hs-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 8px;margin-top:16px}
      .hs-app{background:none;border:none;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;color:#edece7;font-size:10.5px;font-weight:600}
      .hs-ico{width:54px;height:54px;border-radius:2px;display:flex;align-items:center;justify-content:center;color:#fff;transition:transform .1s}
      .hs-ico svg{width:24px;height:24px}.hs-app:hover .hs-ico{transform:scale(1.06)}
      .hs-dock{margin-top:auto;background:rgba(24,24,21,.75);border:1px solid rgba(162,162,159,.18);border-radius:22px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center}
      .dk-ico{width:50px;height:50px;border-radius:13px;border:none;display:flex;align-items:center;justify-content:center;color:#fff;cursor:pointer}
      .dk-ico svg{width:22px;height:22px}.dk-ico:hover{filter:brightness(1.1)}
      .app-hdr{display:flex;align-items:center;justify-content:space-between;padding-bottom:6px;border-bottom:1px solid #2b2a25}
      .app-back{background:none;border:none;color:#bebdb8;font-size:12px;font-weight:700;display:flex;align-items:center;gap:2px;cursor:pointer;padding:2px 0}
      .app-back svg{width:16px;height:16px}.app-title{font-size:14px;font-weight:800;color:#fff}.app-sp{width:48px}
      .call-bar{background:#3e3d38;border:1px solid #969590;border-radius:12px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;font-size:11px;font-weight:700}
      .cb-btn{border:none;border-radius:7px;padding:4px 8px;font-size:10.5px;font-weight:700;color:#fff;cursor:pointer;margin-left:4px}.cb-btn.ok{background:#969590}.cb-btn.end{background:#EF4444}
      .dial-num{text-align:center;font-size:21px;font-weight:800;color:#fff;padding:10px 0;min-height:44px;letter-spacing:1px}
      .dial-pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 10px}
      .dial-k{height:52px;border-radius:50%;border:1px solid #2b2a25;background:#1f1e19;color:#fff;font-size:19px;font-weight:700;cursor:pointer}.dial-k:hover{background:#2b2a25}
      .dial-acts{display:grid;grid-template-columns:1fr auto;gap:8px;margin-top:6px}
      .dial-hint{text-align:center;font-size:10.5px;color:#969590;margin-top:auto}
      .ph-cta{width:100%;padding:11px;border-radius:12px;border:none;background:#a7a6a1;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer}.ph-cta:hover{background:#a7a6a1}
      .ph-cta.green-bg{background:#969590}.ph-cta.sm{width:auto;padding:0 14px}
      .ph-ghost{padding:11px 16px;border-radius:12px;border:1px solid #2b2a25;background:#1f1e19;color:#e0dfda;font-size:14px;font-weight:700;cursor:pointer}
      .sms-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
      .sms-item{text-align:left;border:1px solid #2b2a25;border-radius:12px;padding:8px 10px;cursor:pointer;color:#F8FAFC}
      .sms-item.in{background:#1f1e19}.sms-item.out{background:#2b2a25;border-color:#a7a6a1}
      .si-top{display:flex;justify-content:space-between;font-size:11px;color:#d1d0cb;margin-bottom:2px}.si-txt{font-size:12px;color:#edece7}
      .sms-form{display:flex;flex-direction:column;gap:6px;padding-top:6px;border-top:1px solid #2b2a25}.sms-row{display:flex;gap:6px}
      .dark-inp{width:100%;background:#1f1e19;border:1px solid #2b2a25;border-radius:10px;padding:9px 11px;color:#fff;font-size:12px;outline:none}.dark-inp:focus{border-color:#a7a6a1}
      .seg-bar{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#1f1e19;padding:4px;border-radius:10px}
      .seg-btn{border:none;border-radius:7px;padding:7px;font-size:12px;font-weight:700;background:none;color:#aeada8;cursor:pointer}.seg-btn.on{background:#a7a6a1;color:#fff}
      .bank-card{background:linear-gradient(135deg,#a7a6a1,#969590);border-radius:2px;padding:14px;color:#fff}
      .bc-top{display:flex;justify-content:space-between;align-items:flex-start}.bc-lbl{font-size:10px;opacity:.8}.bc-bal{font-size:20px;font-weight:900;margin-top:2px}.bc-brand{font-size:11px;font-weight:900;letter-spacing:1px}
      .bc-num{font-size:13px;letter-spacing:2px;margin:14px 0 10px;opacity:.9}.bc-bot{display:flex;justify-content:space-between;font-size:10.5px;opacity:.85}
      .tx-head{font-size:12px;font-weight:800;color:#e0dfda}.tx-list{display:flex;flex-direction:column;gap:6px}
      .tx-row{display:flex;align-items:center;gap:8px;background:#1f1e19;border-radius:11px;padding:8px 10px}
      .tx-ico{width:28px;height:28px;border-radius:8px;background:#2b2a25;display:flex;align-items:center;justify-content:center;font-size:13px;color:#d1d0cb}
      .tx-meta{flex:1;min-width:0}.tx-t{font-size:11.5px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tx-s{font-size:10px;color:#969590}
      .tx-amt{font-size:11.5px;font-weight:800;color:#a1a09b}.tx-amt.pos{color:#b3b2ad}
      .dark-card{background:#1f1e19;border:1px solid #2b2a25;border-radius:12px;padding:12px}.dc-lbl{font-size:11px;color:#aeada8}.dc-val{font-size:20px;font-weight:900;color:#fff;margin-top:2px}
      .fld-lbl{font-size:11px;font-weight:700;color:#aeada8}
      .amt-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.amt-chips button{background:#1f1e19;border:1px solid #2b2a25;color:#d1d0cb;border-radius:8px;padding:6px;font-size:11px;font-weight:700;cursor:pointer}
      .con-list,.gps-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
      .con-row{display:flex;align-items:center;gap:8px;background:#1f1e19;border:1px solid #2b2a25;border-radius:11px;padding:8px}
      .con-ava{width:34px;height:34px;border-radius:50%;background:#25241f;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;flex-shrink:0}
      .con-meta{flex:1;min-width:0}.con-meta b{display:block;font-size:12px;color:#fff}.con-meta span{font-size:10.5px;color:#aeada8}
      .con-btn{width:30px;height:30px;border-radius:8px;border:none;display:flex;align-items:center;justify-content:center;color:#fff;cursor:pointer}.con-btn svg{width:14px;height:14px}.con-btn.g{background:#969590}.con-btn.b{background:#969590}
      .gps-row{display:flex;justify-content:space-between;align-items:center;background:#1f1e19;border:1px solid #2b2a25;border-radius:10px;padding:10px 12px;color:#edece7;font-size:12px;font-weight:600;cursor:pointer}.gps-row:hover{border-color:#a7a6a1}
      .prof-card{background:#1f1e19;border:1px solid #2b2a25;border-radius:2px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:4px}
      .prof-ava{width:54px;height:54px;border-radius:50%;background:#a7a6a1;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;color:#fff}
      .prof-nm{font-size:15px;font-weight:800;color:#fff;margin-top:4px}.prof-id{font-size:11.5px;color:#aeada8}
      .prof-rows{background:#1f1e19;border:1px solid #2b2a25;border-radius:2px;padding:6px 12px}
      .prof-rows div{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #2b2a25;font-size:12px}.prof-rows div:last-child{border-bottom:none}.prof-rows span{color:#aeada8}.prof-rows b{color:#fff}
      .sos-grid{display:flex;flex-direction:column;gap:8px}
      .sos-btn{display:flex;justify-content:space-between;align-items:center;border:none;border-radius:13px;padding:14px 16px;color:#fff;cursor:pointer;font-size:13px}.sos-btn b{font-size:18px;font-weight:900}
      .sos-btn.red{background:#DC2626}.sos-btn.green{background:#969590}.sos-btn.amber{background:#969590}
      .rep-box{margin-top:auto;display:flex;flex-direction:column;gap:6px;background:#1f1e19;border:1px solid #2b2a25;border-radius:2px;padding:12px}
      .empty-msg{text-align:center;color:#969590;font-size:12px;padding:24px 0}
      .home-ind{height:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}.home-ind span{width:108px;height:4px;border-radius:99px;background:rgba(255,255,255,.55)}
    </style>
    <div class="iphone ${state.slideIn ? 'nv-slide-up' : ''}">
      <div class="screen">
        <div class="notch-bar"><span>${esc(timeStr)}</span><div class="notch"></div><span>5G</span></div>
        <div class="ph-body">${screen}</div>
        <div class="home-ind" data-ph="home_btn"><span></span></div>
      </div>
    </div>`;

    root.querySelectorAll('[data-ph-tab]').forEach((el) => el.addEventListener('click', () => { state.phoneTab = el.dataset.phTab; render(); }));
    root.querySelectorAll('[data-bank-sub]').forEach((el) => el.addEventListener('click', () => { state.phoneBankSub = el.dataset.bankSub; render(); }));
    root.querySelectorAll('[data-dial]').forEach((el) => el.addEventListener('click', () => { if ((state.phoneDial || '').length < 12) { state.phoneDial = (state.phoneDial || '') + el.dataset.dial; render(); } }));
    root.querySelectorAll('[data-sms-pick]').forEach((el) => el.addEventListener('click', () => { state.phoneSmsTo = el.dataset.smsPick; const inp = root.getElementById('ph-sms-to'); if (inp) inp.value = state.phoneSmsTo; }));
    root.querySelectorAll('[data-call-num]').forEach((el) => el.addEventListener('click', () => send('nvphone', 'call|' + el.dataset.callNum)));
    root.querySelectorAll('[data-sms-num]').forEach((el) => el.addEventListener('click', () => { state.phoneSmsTo = el.dataset.smsNum; state.phoneTab = 'sms'; render(); }));
    root.querySelectorAll('[data-gps-idx]').forEach((el) => el.addEventListener('click', () => send('nvphone', 'gps_go|' + el.dataset.gpsIdx)));
    root.querySelectorAll('[data-amt-add]').forEach((el) => el.addEventListener('click', () => {
      const inp = root.getElementById('ph-amt');
      if (inp) inp.value = String((parseInt(inp.value || '0', 10) || 0) + parseInt(el.dataset.amtAdd, 10));
    }));
    const sInp = root.getElementById('ph-c-search');
    if (sInp) sInp.addEventListener('input', (ev) => { state.phoneSearch = ev.target.value; render(); });
    root.querySelectorAll('[data-ph]').forEach((el) => el.addEventListener('click', () => {
      const a = el.dataset.ph;
      if (a === 'home_btn') { if (state.phoneTab !== 'home') { state.phoneTab = 'home'; render(); } else send('nvphone', 'close'); }
      else if (a === 'del_dial') { state.phoneDial = (state.phoneDial || '').slice(0, -1); render(); }
      else if (a === 'do_call') { if (state.phoneDial) send('nvphone', 'call|' + state.phoneDial); }
      else if (a === 'pickup') send('nvphone', 'pickup');
      else if (a === 'hangup') send('nvphone', 'hangup');
      else if (a === 'do_sms') {
        const to = (root.getElementById('ph-sms-to')?.value || '').trim().replace(/\|/g, '');
        const msg = (root.getElementById('ph-sms-txt')?.value || '').trim().replace(/\|/g, ' ');
        state.phoneSmsTo = to;
        if (to && msg) send('nvphone', `sms|${to}|${msg}`);
      } else if (a === 'send_tx') {
        const to = (root.getElementById('ph-to')?.value || '').trim().replace(/\|/g, '');
        const amt = parseInt(root.getElementById('ph-amt')?.value || '0', 10);
        if (to && amt >= 100) send('nvphone', `transfer|${to}|${amt}`);
      } else if (a === 'send_rep') {
        const txt = (root.getElementById('ph-rep')?.value || '').trim().replace(/\|/g, ' ');
        if (txt.length >= 3) send('nvphone', 'report|' + txt);
      } else if (a === 'open_tablet') send('nvphone', 'tablet');
      else if (a === 'open_gps') send('nvphone', 'gps');
      else if (a === 'open_stats') send('nvphone', 'stats');
    }));
  }

  function renderEsc() {
    const e = state.esc;
    const pxPct = Math.max(0, Math.min(100, ((Number(e.x) || 0) + 3000) / 6000 * 100));
    const pyPct = Math.max(0, Math.min(100, (3000 - (Number(e.y) || 0)) / 6000 * 100));
    const scrollCss = '::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#2d313d;border-radius:99px}::-webkit-scrollbar-thumb:hover{background:#8b8a84}';
    let body = '';

    if (state.escTab === 'map') {
      body = `
        <div class="esc-map-layout">
          <div class="esc-map-stage">
            <div class="esc-map-scroll">
              <div id="esc-sa-box" class="esc-sa-box" style="transform:scale(${state.escZoom});transform-origin:center center;">
                <img src="${SAMAP_SRC}" alt="San Andreas Map" class="esc-sa-img" draggable="false"/>
                <div class="esc-player-dot" style="left:${pxPct}%;top:${pyPct}%" title="Вы здесь"></div>
                ${state.escPin ? `<div class="esc-wp-pin" style="left:${state.escPin.px}%;top:${state.escPin.py}%" title="Метка GPS"></div>` : ''}
              </div>
            </div>
            <div class="esc-zoom">
              ${[1, 1.5, 2].map((z) => `<button class="ez-btn ${state.escZoom === z ? 'active' : ''}" data-zoom="${z}">${z}×</button>`).join('')}
            </div>
          </div>
          <aside class="esc-legend">
            <div class="el-card">
              <div class="el-lbl">позиция</div>
              <div class="el-val">X: ${Math.round(e.x || 0)} · Y: ${Math.round(e.y || 0)}</div>
              <div class="el-sub">Время сервера: ${esc(e.time)}</div>
            </div>
            <div class="el-card">
              <div class="el-lbl">обозначения</div>
              <div class="el-row"><span class="dot blue"></span><span>Ваше местоположение</span></div>
              <div class="el-row"><span class="dot red"></span><span>Установленная метка</span></div>
            </div>
            <div class="el-card">
              <div class="el-lbl">управление</div>
              <div class="el-hint"><b>ЛКМ</b> — поставить метку GPS</div>
              <div class="el-hint"><b>ESC</b> — вернуться в игру</div>
              ${state.escPin ? `<button class="esc-btn-ghost full mt-8" data-esc="clear_pin">Сбросить метку</button>` : ''}
            </div>
          </aside>
        </div>`;
    } else {
      const toggles = [
        ['name', 'Показывать никнеймы', 'Отображение ников и ID игроков над головой', e.setName],
        ['doc', 'Показывать документы', 'Автоматический показ паспорта и лицензий', e.setDoc],
        ['dmg', 'Damage Informer', 'Показатель нанесённого и полученного урона', e.setDmg],
        ['trade', 'Предложения торговли', 'Разрешить запросы /trade от игроков рядом', e.setTrade],
      ];
      const hprefs=window.NevadaHudSettings?.get();
      const times = [[6, 'Утро'], [12, 'День'], [19, 'Вечер'], [2, 'Ночь']];
      body = `
        <div class="esc-set-wrap">
          <div class="esc-set-head">
            <div><div class="esc-sh">Настройки SA-MP</div><div class="esc-ss">Интерфейс, отображение и окружение в стиле Nevada Online</div></div>
            <button class="esc-btn-ghost" data-esc="settings_classic">Все настройки сервера ↗</button>
          </div>
          <div class="esc-sec">ИНТЕРФЕЙС И ОТОБРАЖЕНИЕ</div>
          <div class="esc-set-grid">
            ${toggles.map(([k, lbl, sub, on]) => `
              <button class="esc-tcard" data-esc="toggle|${k}">
                <div><div class="esc-tv">${esc(lbl)}</div><div class="esc-ts">${esc(sub)}</div></div>
                <div class="sw ${on ? 'on' : ''}"><span></span></div>
              </button>`).join('')}
          </div>
          ${hprefs ? `<div class="esc-sec">HUD И РАДАР NEVADA</div>
          <div class="esc-set-grid">
            <button type="button" class="esc-tcard" data-nv-hud="hud" aria-pressed="${hprefs.hud}"><div><div class="esc-tv">HUD Nevada</div><div class="esc-ts">Здоровье, броня, патроны, баланс</div></div><div class="sw ${hprefs.hud?'on':''}"><span></span></div></button>
            <button type="button" class="esc-tcard" data-nv-hud="radar" aria-pressed="${hprefs.radar}"><div><div class="esc-tv">Радар Nevada</div><div class="esc-ts">Карта GTA, район и безопасная зона</div></div><div class="sw ${hprefs.radar?'on':''}"><span></span></div></button>
          </div>
          <div class="esc-env-card" style="margin-top:12px;flex-wrap:wrap"><div><div class="esc-tv">Вид радара · GTA</div><div class="esc-ts">Оригинальная карта с поворотом, GPS и игровыми метками. Размер и стиль: /settings → Кастомизация интерфейса. Отдельная CEF-карта отключена, чтобы не было двух карт и потерянных меток.</div></div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:12px"><span class="esc-ts">Настройки сохраняются на этом клиенте.</span><button type="button" class="esc-btn-ghost" data-nv-hud-reset>Сбросить HUD</button></div>`:''}
          <div class="esc-sec">ВРЕМЯ СУТОК И ОКРУЖЕНИЕ</div>
          <div class="esc-env-card">
            <div><div class="esc-tv">Локальное время суток</div><div class="esc-ts">Применяется моментально для вашего клиента</div></div>
            <div class="esc-seg">
              ${times.map(([h, lbl]) => `<button class="seg-btn ${state.escTime === h ? 'active' : ''}" data-time="${h}">${lbl}</button>`).join('')}
            </div>
          </div>
        </div>`;
    }

    root.innerHTML = `<style>
      ${scrollCss}
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif}
      .esc-shell{width:1120px;max-width:96vw;height:680px;max-height:92vh;background:#0A0C12;border:1px solid #2c2b26;border-radius:2px;display:flex;flex-direction:column;overflow:hidden;color:#fff;box-shadow:0 12px 28px rgba(0,0,0,.6)}
      .esc-top{height:64px;padding:0 22px;background:#15140f;border-bottom:1px solid #282722;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
      .esc-tl{display:flex;align-items:center;gap:24px}
      .esc-brand{display:flex;align-items:center;gap:10px}
      .esc-brand img{width:34px;height:34px;border-radius:50%;background:#14130e;border:1px solid #a7a6a1;padding:3px;object-fit:contain}
      .esc-bt{font-size:14px;font-weight:800;letter-spacing:.05em;color:#F8FAFC}
      .esc-tabs{display:flex;gap:6px;background:#1e1d18;padding:4px;border-radius:11px;border:1px solid #2e2d28}
      .esc-tab{background:none;border:none;color:#aeada8;font-size:12.5px;font-weight:700;padding:7px 16px;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:7px}
      .esc-tab svg{width:14px;height:14px}
      .esc-tab:hover{color:#fff}.esc-tab.active{background:#a7a6a1;color:#fff}
      .esc-tr{display:flex;align-items:center;gap:8px}
      .esc-cta{background:#a7a6a1;border:none;color:#fff;font-size:12.5px;font-weight:700;padding:9px 16px;border-radius:9px;cursor:pointer}
      .esc-cta:hover{background:#595853}
      .esc-quit{background:rgba(114,114,111,0.12);border:1px solid rgba(114,114,111,0.3);color:#c8c7c2;font-size:12.5px;font-weight:700;padding:8px 14px;border-radius:9px;cursor:pointer}
      .esc-quit:hover{background:rgba(114,114,111,0.22);color:#e4e3de}
      .esc-body{flex:1;min-height:0;padding:16px 20px;overflow:hidden}
      .esc-map-layout{display:grid;grid-template-columns:1fr 248px;gap:16px;height:100%}
      .esc-map-stage{position:relative;background:#11100b;border:1px solid #2e2d28;border-radius:2px;overflow:hidden;display:flex;align-items:center;justify-content:center}
      .esc-map-scroll{width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:auto}
      .esc-sa-box{position:relative;height:96%;aspect-ratio:1/1;border-radius:10px;overflow:hidden;cursor:crosshair;transition:transform .16s ease}
      .esc-sa-img{width:100%;height:100%;object-fit:cover;display:block}
      .esc-player-dot{position:absolute;width:14px;height:14px;border-radius:50%;background:#a7a6a1;border:2.5px solid #fff;transform:translate(-50%,-50%);pointer-events:none}
      .esc-wp-pin{position:absolute;width:16px;height:16px;border-radius:50%;background:#EF4444;border:2.5px solid #fff;transform:translate(-50%,-50%);pointer-events:none}
      .esc-zoom{position:absolute;right:12px;bottom:12px;display:flex;gap:4px;background:#13120d;border:1px solid #34332e;padding:4px;border-radius:9px}
      .ez-btn{background:none;border:none;color:#aeada8;font-size:11.5px;font-weight:700;padding:5px 9px;border-radius:6px;cursor:pointer}
      .ez-btn:hover{color:#fff}.ez-btn.active{background:#a7a6a1;color:#fff}
      .esc-legend{display:flex;flex-direction:column;gap:12px}
      .el-card{background:#191813;border:1px solid #2b2a25;border-radius:13px;padding:15px}
      .el-lbl{font-size:10.5px;font-weight:700;color:#969590;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}
      .el-val{font-size:15px;font-weight:800;color:#a7a6a1}.el-sub{font-size:12px;color:#aeada8;margin-top:4px}
      .el-row{display:flex;align-items:center;gap:9px;font-size:12.5px;color:#e0dfda;margin-top:6px}
      .dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}.dot.blue{background:#a7a6a1}.dot.red{background:#EF4444}
      .el-hint{font-size:12px;color:#aeada8;margin-top:5px}.el-hint b{color:#edece7}
      .esc-btn-ghost{background:#1e1d18;border:1px solid #34332e;color:#edece7;font-size:12px;font-weight:600;padding:8px 13px;border-radius:9px;cursor:pointer}
      .esc-btn-ghost.full{width:100%}.mt-8{margin-top:10px}
      .esc-set-wrap{max-width:920px;margin:0 auto;padding:8px 0;height:100%;overflow-y:auto}
      .esc-set-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
      .esc-sh{font-size:20px;font-weight:800}.esc-ss{font-size:12.5px;color:#aeada8;margin-top:3px}
      .esc-sec{font-size:11px;font-weight:700;color:#969590;letter-spacing:.08em;margin:16px 0 10px}
      .esc-set-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .esc-tcard{background:#191813;border:1px solid #2b2a25;border-radius:13px;padding:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;color:#fff;text-align:left}
      .esc-tcard:hover{border-color:#a7a6a1}
      .esc-tv{font-size:13.5px;font-weight:700}.esc-ts{font-size:11.5px;color:#aeada8;margin-top:4px}
      .sw{width:44px;height:24px;border-radius:999px;background:#31302b;position:relative;flex-shrink:0}.sw span{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff}.sw.on{background:#a7a6a1}.sw.on span{left:23px}
      .esc-env-card{background:#191813;border:1px solid #2b2a25;border-radius:13px;padding:16px;display:flex;align-items:center;justify-content:space-between;gap:16px}
      .esc-seg{display:flex;gap:4px;background:#100f0a;padding:4px;border-radius:10px;border:1px solid #2a2924}
      .seg-btn{background:none;border:none;color:#aeada8;font-size:12px;font-weight:700;padding:7px 13px;border-radius:7px;cursor:pointer}
      .seg-btn:hover{color:#fff}.seg-btn.active{background:#a7a6a1;color:#fff}
    </style>
    <div class="esc-shell">
      <header class="esc-top">
        <div class="esc-tl">
          <div class="esc-brand"><img src="${LOGO_SRC}" alt="N"/><span class="esc-bt">NEVADA ONLINE</span></div>
          <nav class="esc-tabs">
            <button class="esc-tab ${state.escTab === 'map' ? 'active' : ''}" data-esc-tab="map">${I.map}<span>Карта</span></button>
            <button class="esc-tab ${state.escTab === 'settings' ? 'active' : ''}" data-esc-tab="settings">${I.gear}<span>Настройки</span></button>
          </nav>
        </div>
        <div class="esc-tr">
          <button class="esc-cta" data-esc="close">Продолжить</button>
          <button class="esc-quit" data-esc="quit">Выйти</button>
        </div>
      </header>
      <main class="esc-body">${body}</main>
    </div>`;

    root.querySelectorAll('[data-esc-tab]').forEach((el) => el.addEventListener('click', () => { state.escTab = el.dataset.escTab; render(); }));
    root.querySelectorAll('[data-zoom]').forEach((el) => el.addEventListener('click', () => { state.escZoom = parseFloat(el.dataset.zoom) || 1; render(); }));
    root.querySelectorAll('[data-time]').forEach((el) => el.addEventListener('click', () => {
      const h = parseInt(el.dataset.time, 10);
      state.escTime = h;
      send('nvesc', 'time|' + h);
      render();
    }));
    const repaintHudSettings=(patch,reset=false)=>{const api=window.NevadaHudSettings;if(!api)return;const y=root.querySelector('.esc-set-wrap')?.scrollTop||0;if(reset)api.reset();else api.set(patch);render();const pane=root.querySelector('.esc-set-wrap');if(pane)pane.scrollTop=y;};
    root.querySelectorAll('[data-nv-hud]').forEach(el=>el.addEventListener('click',()=>{const key=el.dataset.nvHud,api=window.NevadaHudSettings;if(api&&['hud','radar'].includes(key))repaintHudSettings({[key]:!api.get()[key]});}));
    root.querySelector('[data-nv-hud-reset]')?.addEventListener('click',()=>repaintHudSettings({},true));
    root.querySelectorAll('[data-esc]').forEach((el) => el.addEventListener('click', () => {
      const act = el.dataset.esc;
      if (act === 'clear_pin') { state.escPin = null; render(); return; }
      send('nvesc', act);
    }));
    const mapBox = root.getElementById('esc-sa-box');
    if (mapBox) mapBox.addEventListener('click', (ev) => {
      const r = mapBox.getBoundingClientRect();
      const px = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
      const py = Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100));
      const wx = Math.round((px / 100) * 6000 - 3000);
      const wy = Math.round(3000 - (py / 100) * 6000);
      state.escPin = { px, py };
      send('nvesc', `map_wp|${wx}|${wy}`);
      render();
    });
  }


  const AKS_LABELS = ['Голова', 'Очки', 'Шея', 'Плечо', 'Спина', 'Грудь', 'Броня', 'Кейс'];
  const GUARD_RARITY = [['Обычный', '#94A3B8'], ['Необычный', '#4ADE80'], ['Редкий', '#FF940C'], ['Уникальный', '#E879F9']];

  const ASSET_BASE = (() => {
    try { return new URL('../assets/', baseSrc).href; }
    catch (_) { return 'assets/'; }
  })();

  function localSampIcon(name) {
    const t = String(name || '').toLowerCase();
    if (t.includes('маск') || t.includes('череп') || t.includes('шлем')) return ASSET_BASE + 'mask.png';
    if (t.includes('катан')) return ASSET_BASE + 'katana.png';
    if (t.includes('дигл') || t.includes('eagle') || t.includes('пистол')) return ASSET_BASE + 'deagle.png';
    if (t.includes('шотган') || t.includes('shotgun') || t.includes('дробов')) return ASSET_BASE + 'shotgun.png';
    if (t.includes('миниган') || t.includes('minigun')) return ASSET_BASE + 'minigun.png';
    return '';
  }

  function invItemSvg(name) {
    const t=String(name||'').toLowerCase();
    const svg=(content)=>'<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">'+content+'</svg>';
    if(t.includes('точильн'))return svg('<path fill="#464b50" d="M7 56L66 24L94 39V54L34 86L7 71Z"/><path fill="#a5b4bc" d="M7 56L66 24L94 39L34 71Z"/><path fill="#708391" d="M34 71L94 39V54L34 86Z"/><path stroke="#deedf5" stroke-width="2" d="M22 56L63 34M35 57L75 36M34 65L63 49"/>');
    if(t.includes('ангельское'))return svg('<g transform="rotate(-16 50 50)" fill="none"><ellipse cx="50" cy="53" rx="40" ry="15" stroke="#996831" stroke-width="8"/><ellipse cx="50" cy="49" rx="40" ry="15" stroke="#efd18a" stroke-width="7"/><path stroke="#fff4cc" stroke-width="3" d="M12 47Q28 24 83 40M20 59Q37 66 64 62"/></g><path fill="#fff2c5" d="M74 8L77 22L89 25L77 28L74 43L71 28L59 25L71 22Z"/>');
    if(t.includes('денежный'))return svg('<g transform="rotate(-16 50 50)"><path fill="#587260" d="M6 38H94V76H6Z"/><path fill="#adc7a4" stroke="#6b886a" stroke-width="3" d="M6 25H94V64H6Z"/><circle cx="50" cy="44" r="15" fill="#527456"/><path stroke="#ebdab1" stroke-width="13" d="M57 24V76"/><path stroke="#d0dfb9" d="M6 69H94M6 72H94"/></g>');
    if(t.includes('рулетка')){
      const c=t.includes('золот')?'#c2a15b':t.includes('сереб')?'#aab0af':'#b48063';
      return svg('<circle cx="50" cy="54" r="39" fill="#141414"/><circle cx="50" cy="49" r="38" fill="#342e2a" stroke="'+c+'" stroke-width="4"/><circle cx="50" cy="49" r="29" fill="none" stroke="#ad514a" stroke-width="12" stroke-dasharray="9.11 9.11"/><circle cx="50" cy="49" r="20" fill="'+c+'"/><path d="M50 32L54 45L67 49L54 53L50 66L46 53L33 49L46 45Z" fill="#413425"/><circle cx="68" cy="26" r="4" fill="white"/>');
    }
    if(t.includes('аптеч'))return svg('<path d="M35 32V20H65V32" fill="none" stroke="#a9a69a" stroke-width="6"/><rect x="10" y="29" width="80" height="55" rx="8" fill="#a94941"/><rect x="10" y="26" width="80" height="51" rx="7" fill="#cc6258"/><path d="M45 35H55V46H67V57H55V68H45V57H33V46H45Z" fill="#fff5e3"/>');
    if(t.includes('канистр'))return svg('<path d="M21 34L49 14H78V87H21Z" fill="#9a4939"/><path d="M25 29L15 19L27 10L37 21" fill="#beb8a8"/><rect x="49" y="19" width="23" height="9" rx="4" fill="#282521"/><path d="M31 40L68 76M68 40L31 76" stroke="#c47356" stroke-width="6"/>');
    if(t.includes('бронежилет'))return svg('<path d="M21 18L38 12Q50 40 62 12L79 18L73 41L84 54L78 86H22L16 54L27 41Z" fill="#777965"/><path d="M29 36H71V78H29Z" fill="#494c40"/><path d="M33 45H67M33 54H67M33 63H67" stroke="#95957b" stroke-width="5"/>');
    if (t.includes('аптеч') || t.includes('таблет')) return '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="24" rx="5" fill="#dc2626"/><rect x="17" y="9" width="14" height="6" rx="2" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><path d="M24 20v12M18 26h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
    if (t.includes('чипс') || t.includes('еда') || t.includes('пиц') || t.includes('бург')) return '<svg viewBox="0 0 48 48"><rect x="10" y="10" width="28" height="30" rx="6" fill="#f59e0b"/><circle cx="24" cy="25" r="8" fill="#fef08a"/></svg>';
    if (t.includes('спранк') || t.includes('пиво') || t.includes('вод')) return '<svg viewBox="0 0 48 48"><rect x="15" y="10" width="18" height="30" rx="5" fill="#22c55e"/><ellipse cx="24" cy="11" rx="9" ry="2.5" fill="#e2e8f0"/></svg>';
    if (t.includes('телеф') || t.includes('xiaomi') || t.includes('iphone')) return '<svg viewBox="0 0 48 48"><rect x="14" y="6" width="20" height="36" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><rect x="17" y="11" width="14" height="26" rx="3" fill="#1e3a8a"/></svg>';
    if (t.includes('брон') || t.includes('жилет')) return '<svg viewBox="0 0 48 48"><path d="M16 8h5l3 5 3-5h5l7 8-5 5v19H14V21l-5-5 7-8z" fill="#334155" stroke="#94a3b8" stroke-width="1.8"/></svg>';
    if (t.includes('крыл')) return '<svg viewBox="0 0 48 48"><path d="M6 12c10 0 14 8 16 20-8-2-14-8-16-20zm36 0c-10 0-14 8-16 20 8-2 14-8 16-20z" fill="#38bdf8" fill-opacity=".85"/></svg>';
    if (t.includes('нимб') || t.includes('корон')) return '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="24" rx="16" ry="6" fill="none" stroke="#38bdf8" stroke-width="3.5"/></svg>';
    if (t.includes('маск') || t.includes('череп')) return '<svg viewBox="0 0 48 48"><path d="M10 25c0-9 6-15 14-15s14 6 14 15v9H10v-9z" fill="#0ea5e9"/><ellipse cx="18" cy="24" rx="3.5" ry="2.2" fill="#082f49"/><ellipse cx="30" cy="24" rx="3.5" ry="2.2" fill="#082f49"/></svg>';
    if (t.includes('лар') || t.includes('ящик') || t.includes('бокс') || t.includes('кейс') || t.includes('перчат')) return '<svg viewBox="0 0 48 48"><rect x="8" y="16" width="32" height="24" rx="5" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/><rect x="20" y="21" width="8" height="8" rx="2" fill="#fef08a"/></svg>';
    return '<svg viewBox="0 0 48 48"><rect x="10" y="10" width="28" height="28" rx="7" fill="#0c2238" stroke="#38bdf8" stroke-width="1.8"/><path d="M24 17l7 4v6l-7 4-7-4v-6l7-4z" fill="#38bdf8" fill-opacity=".65"/></svg>';
  }

  const NV_SHINOA_MAP = {"313":569,"314":518,"315":512,"316":530,"317":560,"318":520,"319":515,"320":562,"321":561,"322":557,"323":556,"324":555,"325":514,"326":513,"327":563,"328":558,"329":676,"330":180,"331":565,"332":516,"333":553,"334":578,"335":552,"336":579,"337":580,"338":581,"339":671,"340":583,"341":584,"342":585,"343":586,"344":7715,"345":588,"346":601,"347":594,"348":181,"349":589,"350":529,"351":591,"352":592,"353":593,"354":182,"355":183,"356":184,"357":185,"358":186,"359":187,"360":628,"361":4553,"362":7001,"363":6233,"365":522,"366":670,"367":1067,"368":1083,"369":172,"370":1084,"371":1086,"372":1066,"373":533,"374":539,"375":754,"376":755,"377":538,"378":757,"379":543,"380":546,"381":535,"382":676,"383":675,"384":678,"385":681,"386":682,"387":683,"388":684,"389":679,"390":105,"391":106,"393":1372,"394":1371,"395":1370,"396":176,"397":740,"398":1607,"399":1607,"400":1607,"401":121,"402":122,"403":123,"404":124,"405":125,"406":120,"407":778,"408":161,"409":6320,"410":733,"411":166,"412":191,"413":732,"414":173,"415":175,"416":739,"417":178,"418":163,"419":167,"420":767,"421":168,"422":676,"423":190,"424":749,"425":13,"426":13,"427":13,"428":13,"429":45,"430":45,"431":45,"432":45,"433":45,"434":45,"435":51,"436":51,"437":51,"438":54,"439":55,"440":56,"441":57,"442":58,"443":59,"444":60,"445":61,"446":62,"447":63,"448":64,"449":65,"450":66,"451":66,"452":66,"453":66,"454":66,"455":66,"456":88,"457":88,"458":88,"459":88,"460":88,"461":86,"462":86,"463":27,"464":27,"465":27,"466":27,"467":27,"468":27,"469":27,"470":27,"471":27,"472":27,"473":27,"474":27,"475":27,"476":27,"477":27,"478":27,"479":27,"480":27,"481":17,"482":17,"483":17,"484":17,"485":17,"486":17,"487":17,"488":17,"489":17,"490":17,"491":93,"492":93,"493":93,"494":93,"495":93,"496":1,"497":1,"498":1,"499":1,"500":1,"501":1,"502":1,"503":1,"504":1,"505":1,"506":1,"507":1,"508":1,"509":98,"510":99,"511":100,"512":93,"513":93,"514":93,"515":93,"516":107,"517":108,"518":109,"519":110,"520":111,"521":517,"522":519,"523":548,"524":564,"525":748,"526":7317,"527":183,"528":186,"529":7333,"530":1621,"531":770,"532":772,"533":773,"534":774,"535":775,"536":776,"537":766,"538":731,"539":598,"540":1471,"541":751,"542":795,"543":2191,"544":169,"545":786,"546":807,"547":774,"549":549,"550":798,"551":676,"552":566,"553":511,"554":761,"555":762,"556":536,"557":544,"558":765,"559":780,"560":777,"561":602,"562":797,"563":3957,"564":3959,"565":3966,"566":1122,"567":4616,"568":4620,"569":1083,"570":1085,"571":4654,"572":797,"573":5629,"574":5630,"575":2113,"576":5632,"577":534,"579":889,"580":2445,"582":9807,"583":6233,"584":1068,"585":768,"586":1078,"588":2452,"589":529,"590":1133,"591":730,"592":1315,"593":750,"594":978,"595":98,"596":1132,"597":1374,"598":1963,"599":816,"600":1695,"601":1995,"602":811,"603":595,"604":672,"605":127,"606":1134,"607":1135,"608":1136,"609":1137,"610":1138,"611":1139,"612":1140,"613":1164,"614":1159,"615":750,"616":1149,"617":1149,"618":1167,"619":159,"620":183,"621":183,"622":183,"623":183,"624":183,"625":183,"626":183,"627":183,"628":183,"629":4553,"630":4553,"631":4553,"632":4553,"633":4553,"634":4553,"635":4553,"636":4553,"637":4553,"638":186,"639":186,"640":186,"641":186,"642":186,"643":186,"644":186,"645":186,"646":186,"647":583,"648":583,"649":583,"650":583,"651":583,"652":583,"653":583,"654":583,"655":583,"656":581,"657":581,"658":581,"659":581,"660":581,"661":581,"662":581,"663":581,"664":581,"665":1149,"666":1149,"667":1149,"668":1149,"669":1149,"670":1149,"671":1149,"672":1149,"673":1149,"674":586,"675":586,"676":586,"677":586,"678":586,"679":586,"680":586,"681":586,"682":586,"683":799,"684":748,"685":750,"686":1051,"687":163,"688":812,"689":935,"690":936,"691":937,"692":938,"693":939,"694":940,"695":958,"696":1025,"697":740,"698":1026,"699":1030,"700":1031,"701":1032,"702":1033,"703":777,"704":1051,"705":1051,"706":1051,"707":1051,"708":1051,"709":1074,"710":4823,"711":1072,"712":1078,"713":550,"714":1079,"715":571,"716":572,"717":573,"718":574,"719":575,"720":576,"721":577,"722":1076,"723":1075,"724":6674,"725":8060,"726":6675,"727":8213,"728":8212,"729":8211,"730":8093,"731":8069,"732":8068,"733":8061,"734":7291,"735":7289,"736":7057,"737":7056,"738":6984,"739":6977,"740":6976,"741":6975,"742":6677,"743":6676,"744":6987,"745":6988,"746":6991,"747":6992,"748":7043,"749":7046,"750":7047,"751":7048,"752":7054,"753":7055,"754":7058,"755":7283,"756":7287,"757":7288,"758":7293,"759":7294,"760":7300,"761":7301,"762":7302,"763":7303,"764":7681,"765":7684,"766":7685,"767":7686,"768":6982,"769":6989,"770":6990,"771":7032,"772":7044,"773":7050,"774":7051,"775":7052,"776":7053,"777":7290,"778":7295,"779":7296,"780":7297,"781":7680,"782":7683,"783":7911,"784":7912,"785":1501,"786":6985,"787":887,"788":888,"789":889,"790":6678,"791":6679,"792":6680,"793":6972,"794":6973,"795":2243,"796":8066,"797":8062,"798":8063,"799":8070,"800":8071,"801":8072,"802":8073,"803":8076,"804":8078,"805":8134,"806":8264,"807":8216,"808":8217,"809":8278,"810":1511,"811":8280,"812":8335,"813":8338,"814":8074,"815":8075,"816":8077,"817":8079,"818":8138,"819":8214,"820":8215,"821":8219,"822":8220,"823":8221,"824":8222,"825":8223,"826":8224,"827":8294,"828":8336,"829":1921,"830":8340,"831":942,"832":943,"833":941,"834":944,"835":945,"836":551,"837":947,"838":948,"839":949,"840":950,"841":951,"842":954,"843":935,"844":936,"845":937,"846":938,"847":939,"848":940,"849":1313,"850":956,"851":524,"852":174,"853":959,"854":961,"855":962,"856":731,"857":813,"858":740,"859":730,"860":2298,"861":522,"862":969,"863":575,"864":972,"865":973,"866":974,"867":975,"868":812,"869":516,"870":978,"871":979,"872":980,"873":981,"874":982,"875":983,"876":984,"877":985,"878":986,"879":987,"880":988,"881":989,"882":990,"883":991,"884":992,"885":993,"886":994,"887":995,"888":669,"889":997,"890":998,"891":188,"892":190,"893":1001,"894":791,"895":1003,"896":579,"897":1005,"898":167,"899":1007,"900":1008,"901":1009,"902":2289,"903":186,"904":793,"905":740,"906":1020,"907":1021,"908":1998,"909":1023,"910":518,"911":1025,"912":1026,"913":732,"914":1028,"915":581,"916":1030,"917":1031,"918":1032,"919":1033,"920":1632,"921":114,"922":115,"923":1371,"924":573,"925":582,"926":168,"927":161,"928":169,"929":1043,"930":1044,"931":1045,"932":1046,"933":1047,"934":1973,"935":163,"936":165,"937":1051,"938":1052,"939":183,"940":1054,"941":1055,"942":1056,"943":1057,"944":1058,"945":1059,"946":1060,"947":1355,"948":1062,"949":1063,"950":1953,"952":551,"953":747,"954":743,"955":744,"956":745,"957":746,"958":1069,"959":1196,"960":1185,"962":1204,"963":1206,"964":1162,"965":1192,"966":1191,"967":1065,"968":1172,"969":4553,"970":1387,"971":7223,"972":1163,"973":1129,"974":1071,"979":1047,"980":1385,"981":139,"982":1394,"983":1395,"984":1390,"985":1392,"986":1393,"987":1391,"988":1247,"989":1248,"990":1249,"991":1250,"992":1251,"993":1252,"994":1253,"995":1254,"996":1255,"997":1256,"998":1257,"999":1258,"1000":1259,"1001":1260,"1002":1261,"1003":1262,"1004":1263,"1005":1264,"1006":1265,"1007":1266,"1008":1267,"1009":1268,"1010":1074,"1011":1270,"1012":1271,"1013":1272,"1014":1273,"1015":1274,"1016":1275,"1017":1276,"1018":1277,"1019":1278,"1020":1279,"1021":1280,"1022":1281,"1023":1282,"1024":1283,"1025":1284,"1026":1285,"1027":1286,"1028":1287,"1029":1288,"1030":1289,"1031":1290,"1032":1291,"1033":1292,"1034":1293,"1035":1294,"1036":1295,"1037":1296,"1038":1297,"1039":1298,"1040":1299,"1041":1300,"1042":1301,"1043":1302,"1044":1303,"1045":1304,"1046":1305,"1047":1306,"1048":1307,"1049":1308,"1050":1309,"1051":1310,"1052":575,"1053":1312,"1054":1313,"1055":750,"1056":1315,"1057":1316,"1058":1015,"1059":1018,"1060":1319,"1061":1320,"1062":604,"1063":770,"1064":772,"1065":1324,"1066":1325,"1067":774,"1068":773,"1069":1328,"1070":1329,"1071":1330,"1072":1331,"1073":1332,"1074":1333,"1075":1334,"1076":1335,"1077":1336,"1078":1337,"1079":1338,"1080":1339,"1081":1340,"1082":1341,"1083":1342,"1084":1343,"1085":1344,"1086":1345,"1087":1346,"1088":1347,"1089":1348,"1090":1349,"1091":1350,"1092":1351,"1093":1352,"1094":1353,"1095":1354,"1096":1355,"1097":1356,"1098":1357,"1099":1358,"1100":1359,"1101":1360,"1102":578,"1103":936,"1104":940,"1105":939,"1106":938,"1107":937,"1108":936,"1109":1368,"1110":168,"1111":1370,"1112":1371,"1113":1372,"1114":1373,"1115":1374,"1116":1375,"1117":1376,"1118":1377,"1119":1378,"1120":1379,"1121":1386,"1122":4341,"1123":1402,"1124":1550,"1125":179,"1126":1421,"1127":607,"1128":767,"1129":165,"1130":1187,"1131":1425,"1132":767,"1133":767,"1134":767,"1135":767,"1136":767,"1137":767,"1138":767,"1139":767,"1140":671,"1141":671,"1142":671,"1143":671,"1144":671,"1145":671,"1146":671,"1147":671,"1148":672,"1149":672,"1150":672,"1151":672,"1152":672,"1153":672,"1154":672,"1155":672,"1156":1555,"1157":1725,"1158":1587,"1159":1582,"1160":1398,"1161":1743,"1162":184,"1163":184,"1164":184,"1165":184,"1166":184,"1167":184,"1168":184,"1169":184,"1170":184,"1171":184,"1172":1521,"1173":1522,"1174":1523,"1175":1524,"1176":1525,"1177":1526,"1178":1527,"1179":1528,"1180":1538,"1181":1541,"1182":1618,"1183":1815,"1184":1864,"1185":1949,"1186":2011,"1187":3980,"1188":3981,"1189":3982,"1190":3983,"1191":3984,"1192":5470,"1193":5471,"1194":8541,"1195":10222,"1207":5993,"1212":5994,"1243":1854,"1244":1421,"1245":1853,"1246":1770,"1247":1769,"1248":1637,"1249":1638,"1250":1639,"1251":1146,"1252":1810,"1259":1417,"1260":1418,"1261":1419,"1262":1800,"1263":1515,"1264":1516,"1265":1804,"1266":1518,"1267":1806,"1268":2124,"1269":1641,"1270":3979,"1271":5472,"1272":1644,"1273":1645,"1274":1646,"1275":8351,"1276":1648,"1277":1649,"1278":1650,"1279":1651,"1280":1652,"1281":8357,"1282":1654,"1283":1655,"1284":1656,"1289":1771,"1290":1772,"1291":1773,"1292":1774,"1293":1775,"1295":1786,"1301":1792,"1302":1793,"1305":1796,"1306":1797,"1307":1798,"1317":1816,"1319":1871,"1320":1872,"1321":1873,"1322":1874,"1325":1877,"1326":1878,"1329":1881,"1330":1882,"1341":800,"1342":801,"1343":802,"1344":803,"1345":804,"1346":805,"1347":806,"1348":1423,"1349":1934,"1350":1939,"1351":2003,"1352":2004,"1353":2005,"1355":2007,"1356":2008,"1357":2009,"1358":2010,"1359":7656,"1360":7656,"1361":7656,"1362":7656,"1363":7656,"1364":7656,"1365":7656,"1366":7656,"1367":7656,"1368":7656,"1369":7656,"1370":7656,"1371":7656,"1372":7656,"1373":7656,"1374":7656,"1375":7656,"1376":7656,"1377":7656,"1378":7656,"1379":7656,"1380":7656,"1381":7656,"1382":7656,"1383":7656,"1384":7656,"1385":1657,"1386":1658,"1387":1659,"1388":1660,"1389":1661,"1390":1662,"1391":1663,"1392":1664,"1393":1665,"1394":1666,"1395":1667,"1396":1657,"1397":1669,"1398":1670,"1399":1671,"1400":1672,"1401":1689,"1402":1690,"1403":1691,"1404":1847,"1405":1374,"1406":1824,"1407":1848,"1408":1850,"1409":1823,"1410":1826,"1411":1820,"1412":1829,"1413":1840,"1414":1822,"1415":1836,"1416":1837,"1417":1835,"1418":793,"1419":1828,"1420":1827,"1421":1841,"1422":1842,"1423":1843,"1424":1844,"1425":1845,"1426":1846,"1427":1838,"1428":1830,"1429":1831,"1430":1849,"1431":1839,"1432":1833,"1433":1825,"1434":1825,"1435":1821,"1436":1851,"1437":1818,"1438":7656,"1439":2002,"1440":812,"1441":1749,"1442":7984,"1443":1721,"1444":796,"1445":1441,"1446":1501,"1447":2082,"1448":7656,"1449":7656,"1450":7656,"1451":7656,"1452":7656,"1453":7656,"1454":7656,"1455":7656,"1456":7656,"1457":7656,"1458":7656,"1459":7656,"1460":1734,"1461":817,"1462":2182,"1463":2181,"1464":7656,"1465":3498,"1466":3497,"1467":7656,"1468":7656,"1469":7656,"1470":7656,"1471":7656,"1472":7656,"1473":685,"1474":677,"1475":559,"1476":675,"1477":677,"1478":678,"1479":679,"1480":559,"1481":681,"1482":682,"1483":683,"1484":684,"1485":685,"1486":675,"1487":676,"1488":677,"1489":678,"1490":679,"1491":559,"1492":681,"1493":682,"1494":683,"1495":684,"1496":685,"1497":559,"1498":682,"1499":559,"1500":682,"1501":675,"1502":1420,"1503":1810,"1504":1808,"1505":1809,"1506":2183,"1507":2184,"1508":2185,"1509":2186,"1510":3621,"1511":629,"1512":630,"1513":631,"1514":632,"1515":633,"1516":634,"1517":635,"1518":636,"1519":637,"1520":638,"1521":639,"1522":640,"1523":641,"1524":642,"1525":643,"1526":644,"1527":645,"1528":646,"1529":647,"1530":648,"1531":653,"1532":654,"1533":631,"1534":632,"1535":653,"1536":654,"1537":655,"1538":656,"1539":657,"1540":658,"1541":659,"1542":660,"1543":661,"1544":662,"1545":663,"1546":664,"1547":665,"1548":666,"1549":667,"1550":668,"1551":1074,"1552":126,"1553":811,"1554":817,"1555":2043,"1556":1569,"1557":1570,"1558":3587,"1559":3588,"1560":3589,"1561":2324,"1562":2325,"1563":2326,"1564":2327,"1565":2328,"1566":2329,"1567":2330,"1568":2331,"1569":2332,"1570":2333,"1571":2334,"1572":2335,"1573":2336,"1574":2337,"1575":2338,"1576":2339,"1577":2340,"1578":2341,"1579":2342,"1580":2343,"1581":2344,"1582":2345,"1583":2346,"1584":2347,"1585":2348,"1586":2349,"1587":2350,"1588":2351,"1589":2352,"1590":2353,"1591":2354,"1592":2355,"1593":2356,"1594":2357,"1595":2358,"1596":2359,"1597":2360,"1598":2361,"1599":2362,"1600":2363,"1601":2364,"1602":2365,"1603":2366,"1604":2367,"1605":2368,"1606":2369,"1607":2370,"1608":3461,"1609":3462,"1610":3463,"1611":3464,"1612":3465,"1613":3466,"1614":3467,"1615":3468,"1616":3469,"1617":3470,"1618":3472,"1619":3473,"1620":3474,"1628":2120,"1629":2121,"1631":2123,"1632":2124,"1633":2125,"1634":2126,"1635":2127,"1636":2128,"1637":2129,"1638":2130,"1639":2131,"1640":2132,"1641":2133,"1642":2134,"1643":2135,"1644":2136,"1645":2137,"1646":2138,"1647":2139,"1648":2140,"1650":2141,"1653":2144,"1654":2145,"1655":2146,"1658":2301,"1659":2302,"1660":2303,"1661":2304,"1662":2305,"1663":2306,"1664":2307,"1665":2308,"1666":2309,"1667":2310,"1668":2311,"1669":2312,"1670":2313,"1671":2314,"1672":2315,"1673":2316,"1674":2317,"1675":2318,"1676":2319,"1677":2320,"1678":2321,"1679":2322,"1680":3590,"1681":3591,"1682":3592,"1683":3593,"1684":3594,"1687":3597,"1688":3598,"1689":3599,"1690":3600,"1691":3601,"1692":3602,"1693":3603,"1694":3604,"1695":3605,"1696":3606,"1697":3607,"1698":3608,"1699":3609,"1700":3610,"1701":3611,"1702":3612,"1703":3613,"1704":3614,"1705":3615,"1706":3616,"1707":3617,"1708":3618,"1709":3619,"1710":3620,"1711":3914,"1712":3969,"1714":3971,"1716":3973,"1717":3974,"1718":3975,"1719":3976,"1720":3977,"1721":3978,"1722":3979,"1723":3980,"1724":3981,"1725":3982,"1726":3983,"1727":3984,"1728":3985,"1729":3986,"1730":3987,"1731":3988,"1732":3989,"1733":3990,"1736":6982,"1743":5500,"1750":4796,"1751":4797,"1752":4798,"1753":4799,"1754":4800,"1755":1874,"1756":4802,"1757":4803,"1758":4804,"1759":4805,"1760":4806,"1761":4807,"1762":4808,"1763":4809,"1764":4810,"1765":4811,"1766":4812,"1767":4813,"1768":4666,"1769":4667,"1770":4668,"1772":4670,"1773":4671,"1775":4673,"1776":4674,"1777":4675,"1778":4676,"1779":4677,"1780":4678,"1781":4679,"1782":4680,"1784":4682,"1785":4683,"1786":4684,"1787":4685,"1789":4687,"1790":4688,"1792":4690,"1793":4691,"1797":3998,"1800":4001,"1802":4003,"1803":4004,"1804":7731,"1805":4006,"1806":7733,"1807":4008,"1808":4009,"1811":4012,"1812":581,"1814":9288,"1816":3483,"1818":6323,"1819":4020,"1820":4021,"1821":3510,"1822":3508,"1823":3509,"1824":3511,"1825":3512,"1830":7178,"1836":7200,"1840":9402,"1848":7134,"1850":7135,"1853":9984,"1861":9985,"1862":9987,"1863":1421,"1864":1935,"1865":5060,"1866":1744,"1867":3920,"1868":6280,"1869":6281,"1873":6284,"1874":6285,"1876":6286,"1879":6933,"1883":7232,"1885":7370,"1903":6301,"1906":6266,"1908":6268,"1909":6298,"1912":3485,"1920":7921,"1921":7922,"1932":7585,"1937":4694,"1938":5061,"1939":5062,"1940":4821,"1941":5063,"1942":5064,"1943":5065,"1945":5067,"1946":5068,"1947":5069,"1948":5070,"1949":5071,"1951":5073,"1952":5074,"1953":5075,"1954":5424,"1955":5425,"1956":5426,"1957":5427,"1958":5428,"1959":5429,"1960":5430,"1961":5431,"1962":5432,"1963":5433,"1964":5434,"1965":5435,"1966":5436,"1967":5437,"1968":5438,"1969":5439,"1970":5440,"1971":5441,"1972":5442,"1973":5469,"1974":5470,"1975":5471,"1976":5472,"1977":5473,"1978":5474,"1979":5475,"1980":5476,"1981":5477,"2023":6750,"2064":1937,"2066":1186,"2067":8111,"2138":6395,"2149":6265,"2157":6755,"2160":6272,"2175":3992,"2176":3623,"2177":2149,"2178":2187,"2179":4242,"2180":3991,"2181":3565,"2182":4792,"2183":4793,"2184":4794,"2185":5323,"2186":1932,"2187":2238,"2188":2085,"2189":2262,"2190":5697,"2191":5698,"2192":5699,"2193":5700,"2195":5803,"2196":5804,"2197":5805,"2198":5806,"2199":5807,"2200":5808,"2201":5809,"2223":6746,"2224":6743,"2234":6748,"2235":6744,"2236":6745,"2237":6742,"2238":6749,"2239":6747,"2240":5780,"2241":5781,"2242":5782,"2243":5783,"2244":5784,"2245":5785,"2246":5786,"2249":7970,"2252":3917,"2253":5810,"2254":3559,"2255":7973,"2259":14,"2264":7971,"2269":7820,"2270":7228,"2272":7000,"2276":4608,"2277":166,"2278":1153,"2279":790,"2280":1998,"2281":1160,"2282":2042,"2283":789,"2284":4556,"2285":1587,"2286":1502,"2287":814,"2288":2188,"2289":5726,"2290":1562,"2291":2061,"2292":2062,"2293":1192,"2294":2093,"2295":1556,"2296":2051,"2297":2052,"2298":2053,"2299":2054,"2300":1728,"2301":1551,"2302":1442,"2303":1396,"2304":1560,"2305":1569,"2306":1902,"2307":1155,"2308":978,"2309":1754,"2310":1575,"2311":2206,"2312":2049,"2313":2042,"2314":1569,"2315":2079,"2316":813,"2317":1445,"2318":2059,"2319":775,"2320":524,"2321":1165,"2322":1154,"2323":1568,"2324":6173,"2325":4602,"2326":776,"2327":774,"2328":770,"2329":2081,"2330":1823,"2331":1899,"2332":1896,"2333":1830,"2334":1179,"2335":1737,"2336":815,"2337":1495,"2338":1161,"2339":2207,"2340":1731,"2341":1895,"2342":1324,"2343":2190,"2344":569,"2345":4269,"2346":5769,"2347":4561,"2348":1753,"2349":1757,"2350":2196,"2351":2220,"2352":2189,"2353":2195,"2354":1142,"2355":1558,"2356":1748,"2357":1067,"2358":1415,"2359":1414,"2360":1481,"2361":1413,"2362":1412,"2363":1411,"2364":1410,"2365":1409,"2366":4572,"2367":4276,"2368":5766,"2369":5757,"2370":4560,"2371":4559,"2372":4558,"2373":4557,"2374":4275,"2375":2191,"2376":2202,"2377":2212,"2378":2199,"2379":2084,"2380":2083,"2381":1749,"2382":2063,"2383":1893,"2384":1829,"2385":7835,"2386":1500,"2387":1499,"2388":3919,"2389":3918,"2401":8022,"2402":8082,"2403":8020,"2404":7069,"2406":7082,"2408":7081,"2409":7080,"2411":8026,"2416":8025,"2420":5884,"2424":7977,"2425":8015,"2427":6063,"2432":6235,"2442":6069,"2446":6067,"2458":5792,"2459":5793,"2460":5794,"2461":5795,"2469":6068,"2471":980,"2472":1315,"2473":6218,"2477":6223,"2479":6225,"2480":6226,"2481":6227,"2485":6231,"2486":6232,"2487":5792,"2488":5793,"2489":5794,"2490":5795,"2492":5994,"2493":6067,"2494":6068,"2495":6069,"2497":6157,"2498":6152,"2499":6156,"2500":6158,"2501":6155,"2502":6153,"2504":6151,"2506":6147,"2507":6144,"2508":6146,"2510":6399,"2511":6400,"2512":6401,"2513":6402,"2514":6404,"2515":6403,"2516":6405,"2517":6406,"2518":6407,"2519":6408,"2520":6409,"2521":6410,"2522":6411,"2523":6412,"2524":6413,"2525":6414,"2526":6415,"2527":6416,"2528":6417,"2529":6418,"2530":6419,"2531":6420,"2532":6421,"2533":6422,"2534":6423,"2535":6424,"2536":6425,"2537":6426,"2538":6427,"2539":6428,"2540":6429,"2541":6446,"2542":734,"2543":736,"2547":7954,"2552":7402,"2553":7489,"2556":7073,"2560":6111,"2561":6105,"2563":6110,"2565":6108,"2566":6109,"2567":6342,"2568":7075,"2569":6343,"2571":6338,"2572":6205,"2574":6206,"2575":6210,"2576":6212,"2579":6207,"2580":6202,"2581":6203,"2582":6204,"2584":6211,"2585":6208,"2591":6209,"2596":6447,"2597":6448,"2598":6449,"2599":6450,"2613":6505,"2620":4581,"2621":294,"2622":366,"2623":6448,"2624":299,"2625":212,"2626":305,"2627":6395,"2628":6265,"2629":6235,"2630":6202,"2631":6203,"2632":6204,"2633":1538,"2634":6447,"2635":6205,"2636":6206,"2637":6207,"2638":6208,"2639":6209,"2640":6210,"2641":6211,"2642":6212,"2643":6272,"2644":6391,"2645":6449,"2646":6450,"2647":6207,"2648":6483,"2649":6482,"2653":6478,"2655":6476,"2657":6474,"2662":6469,"2663":6468,"2666":6465,"2667":6464,"2668":6359,"2670":6357,"2673":6313,"2674":6324,"2675":6307,"2676":6317,"2677":6318,"2678":6319,"2679":5002,"2680":6258,"2681":6261,"2682":6240,"2683":6244,"2684":6255,"2685":6264,"2686":1387,"2687":5023,"2689":6253,"2690":6256,"2691":6259,"2692":6254,"2693":6262,"2694":6302,"2695":6345,"2696":6310,"2697":6303,"2698":809,"2699":807,"2700":6556,"2701":6557,"2703":6559,"2704":6560,"2705":6561,"2706":6562,"2707":6563,"2708":6564,"2709":6565,"2710":6566,"2711":6567,"2713":6526,"2715":6631,"2716":6632,"2717":6633,"2718":6634,"2719":6635,"2720":6636,"2722":6637,"2724":6641,"2725":6672,"2726":6673,"2727":6674,"2728":6675,"2729":6676,"2730":6677,"2731":6678,"2732":6679,"2733":6680,"2734":6681,"2735":6682,"2736":6683,"2737":6684,"2742":6668,"2744":6669,"2745":6670,"2754":6521,"2755":6522,"2756":6523,"2757":6524,"2758":6525,"2759":6527,"2760":6528,"2761":6529,"2762":6530,"2763":6531,"2765":6534,"2766":6535,"2767":6536,"2768":6538,"2769":6539,"2770":6540,"2771":6541,"2772":6542,"2773":6544,"2774":6545,"2775":6546,"2776":6547,"2777":6548,"2778":6549,"2779":6550,"2780":6552,"2781":6553,"2782":6554,"2783":6555,"2785":6571,"2786":6572,"2787":6573,"2788":6574,"2789":6575,"2790":6576,"2791":6577,"2792":6579,"2793":6580,"2794":6581,"2795":6582,"2796":6583,"2797":6584,"2798":6586,"2799":6587,"2800":6588,"2801":6589,"2802":6590,"2803":6592,"2804":6593,"2805":6594,"2806":6595,"2807":6596,"2808":6597,"2809":6598,"2810":6601,"2811":6604,"2812":6608,"2813":6609,"2814":6610,"2815":6611,"2816":6612,"2817":6613,"2818":6614,"2819":6615,"2820":6616,"2821":6617,"2822":6618,"2823":6619,"2824":6620,"2825":6621,"2826":6623,"2827":6624,"2828":6625,"2829":6626,"2830":6627,"2831":6628,"2832":6629,"2833":6630,"2834":6638,"2835":6639,"2836":2245,"2837":6161,"2838":7746,"2839":6485,"2840":5878,"2841":5926,"2842":5856,"2843":6269,"2844":6270,"2845":6271,"2854":6995,"2855":6996,"2856":6997,"2858":6998,"2863":7036,"2864":6999};

  function invItemVisual(item, cls) {
    const c = cls || 'ic-img';
    const itemId = Number(item && item.id) || 0;
    const modelId = Number(item && item.m) || 0;
    const name = String((item && item.n) || '');
    let src = '';
    if (/^скин(?:\s|:)/i.test(name.trim()) && modelId >= 0 && modelId <= 311) {
      src = `https://assets.open.mp/assets/images/skins/${modelId}.png`;
    } else if (NV_SHINOA_MAP[itemId]) {
      src = `https://cdn.azresources.cloud/projects/arizona-rp/assets/images/donate/${NV_SHINOA_MAP[itemId]}.png`;
    }
    if ([314,322,323,324,330,332,618,1130].includes(itemId)) src='';
    if (!src) return `<div class="${c}-svg">${invItemSvg(name)}</div>`;
    return `<div class="${c}-wrap"><img class="${c}" referrerpolicy="no-referrer" src="${src}" alt="${esc(name)}" onerror="this.onerror=null;this.parentNode.innerHTML=window.__nvInvSvg(this.alt)"/></div>`;
  }
  window.__nvInvSvg = invItemSvg;

  function renderInv() {
    const v = state.inv;
    const capacity=Math.min(144,Math.max(1,Number(v.max)||30)), pages=Math.ceil(capacity/30), curPage=Math.max(0,Math.min(pages-1,Number(v.page)||0));
    const base = curPage * 30;
    const itemsMap = state.invItems || {};
    const selItem = state.gearInfo!=null?{...state.invAks[state.gearInfo],a:1,q:1,pos:state.gearInfo}: (state.invSel !== null && itemsMap[state.invSel]) ? itemsMap[state.invSel] : null;
    const showGuards = state.invTab === 'guards';
    const scrollCss = '::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#484742;border-radius:99px}::-webkit-scrollbar-thumb:hover{background:#8b8a84}';

    const eqSlot = (idx) => {
      const ak = state.invAks[idx] || { sl: idx, id: 0, m: 0, n: '' };
      if(!ak.id||ak.id<=0) return `<div class="ak-cell"><span>${AKS_LABELS[idx]}</span></div>`;
      return `<button class="ak-cell on" data-inv-unequip="${idx}" title="ЛКМ — снять, ПКМ — свойства: ${esc(ak.n)}">${invItemVisual(ak, 'ak-img')}</button>`;
    };

    const gridCells = Array.from({ length: 30 }, (_, i) => {
      const slot = base + i;
      const it = itemsMap[slot];
      const active = state.invSel === slot ? 'sel' : '';
      if(!it||it.id<=0) return `<div class="iv-cell ${slot>=capacity?"locked":""}">${slot>=capacity?"–":""}</div>`;
      return `
        <button class="iv-cell filled ${active}" data-inv-sel="${slot}" data-inv-use="${slot}" title="${esc(it.n)}">
          ${it.e > 0 ? `<span class="iv-ench">+${it.e}</span>` : ''}
          ${invItemVisual(it,"iv-img")}<small class="itemName">${esc(it.n)}</small>
          ${it.q > 1 ? `<span class="iv-qty">${it.q}</span>` : ''}
        </button>`;
    }).join('');

    const pop = selItem && state.gearInfo==null && !showGuards ? `
      <div class="iv-pop">
        <div class="ip-head"><span>${esc(selItem.n)}</span><button class="ip-x" data-inv-close-pop="1">×</button></div>
        <div class="ip-sub">${selItem.a ? 'Аксессуар' : 'Предмет'} · ${selItem.q} шт.${selItem.e > 0 ? ' · +' + selItem.e : ''}</div>
        <div class="ip-btns">
          <button class="ip-btn blue" data-inv-act="use|${selItem.s}">${selItem.a ? (v.choosing?'Пришить':'Надеть') : selItem.id>=1506&&selItem.id<=1510?'Выбрать нашивку':'Использовать'}</button>
          <button class="ip-btn dark" data-inv-open-info="1">Информация</button>
          ${selItem.q > 1 ? `<button class="ip-btn dark" data-inv-open-split="1">Разделить</button>` : ''}
          <button class="ip-btn red" data-inv-act="drop|${selItem.s}">Выбросить</button>
        </div>
      </div>` : '';


    const statLine=(k,value)=>'<div><span>'+k+'</span><b>'+value+'</b></div>';
    function gearStats(it){
      const patches=['Нет','Защита','Регенерация','Урон','Шанс крита','Макс. здоровье'];
      const patchBonus=(kind,n)=>['','−'+n+'% урона','+'+n+' HP/мин','+'+n+'% урона','+'+n+'% к шансу','+'+n+' HP'][kind];
      if(it.id>=1506&&it.id<=1510){
        const lvl=Math.min(3,Math.max(1,it.e||1));
        return statLine('Уровень нашивки',lvl+' / 3')+statLine(patches[it.id-1505],patchBonus(it.id-1505,lvl));
      }
      if(!it.a)return '';
      const level=Number(it.e)||0,n=level>=4&&level<=13?level-3:0;
      const bonus=['+'+n+' HP/мин','−'+n+'% урона','+'+n+'% урона','+'+n+'% урона','−'+n+'% урона','+'+n+'% к шансу крита','—','—'][it.pos];
      let rows=statLine('Слот',AKS_LABELS[it.pos]||'—')+statLine('Прочность',it.dur==null?'—':Number(it.dur)+' / 100')+statLine('Заточка','+'+level+' / 13')+statLine('Бонус заточки',bonus==='—'||!bonus?'—':n?bonus:'С +4');
      const pl=Math.min(3,Math.max(0,Number(it.pl)||0)),kind=Number(it.patch);
      if(kind>=1&&kind<=5&&pl)rows+=statLine('Нашивка',patches[kind]+' · ур. '+pl)+statLine('Эффект',patchBonus(kind,pl));
      else rows+=statLine('Нашивка','Нет');
      return rows;
    }
    const infoModal = (selItem && state.invInfo) ? `
      <div class="sp-bg">
        <div class="sp-box inf-box">
          <div class="ip-head"><span>Информация о предмете</span><button class="ip-x" data-inv-close-info="1">×</button></div>
          <div class="inf-art">${invItemVisual(selItem, 'inf-img')}</div>
          <div class="inf-name">${esc(selItem.n)}</div>
          <div class="inf-rows">
            <div><span>ID предмета</span><b>#${selItem.id}</b></div>
            <div><span>Модель SA-MP</span><b>${selItem.m || '—'}</b></div>
            <div><span>Тип</span><b>${selItem.a ? 'Аксессуар' : 'Предмет'}</b></div>
            <div><span>Количество</span><b>${selItem.q} шт.</b></div>
            ${gearStats(selItem)}
          </div>
          <button class="ip-btn blue full" data-inv-close-info="1">Закрыть</button>
        </div>
      </div>` : '';

    const splitModal = (selItem && state.invSplit) ? `
      <div class="sp-bg">
        <div class="sp-box">
          <div class="ip-head"><span>Разделение: ${esc(selItem.n)}</span><button class="ip-x" data-inv-close-split="1">×</button></div>
          <div class="sp-num">${state.invSplitQty}</div>
          <input id="inv-split-inp" class="sp-inp" type="number" min="1" max="${selItem.q - 1}" value="${state.invSplitQty}"/>
          <div class="sp-pres">
            <button data-sp="min">MIN</button>
            <button data-sp="q4">1/4</button>
            <button data-sp="q2">1/2</button>
            <button data-sp="max">MAX</button>
          </div>
          <button class="ip-btn blue full" data-inv-do-split="1">Разделить</button>
        </div>
      </div>` : '';

    const rightBody = showGuards ? `
      <div class="gd-list">
        ${state.invGuards.length ? state.invGuards.map((g) => {
          const rar = GUARD_RARITY[g.r] || GUARD_RARITY[0];
          return `<button class="gd-card" data-inv-guard="${g.i}"><div><div class="gd-n">${esc(g.n)}</div><div class="gd-s">${g.sp ? 'Заспавнен рядом' : 'В хранилище'}</div></div><span class="gd-b" style="color:${rar[1]}">${rar[0]}</span></button>`;
        }).join('') : '<div class="gd-empty">У вас пока нет охранников</div>'}
      </div>` : `<div class="iv-grid">${gridCells}</div>${pop}`;



    root.innerHTML = `<style>
      ${scrollCss}
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif}
      .iv-wrap{display:flex;gap:14px;align-items:stretch;position:relative;color:#F1F5F9}
      .iv-left{width:316px;background:rgba(29,29,26,0.86);border:1px solid rgba(255,255,255,0.10);border-radius:2px;padding:16px 14px 14px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 12px 30px rgba(0,0,0,.65);position:relative}
      .iv-left::before,.iv-right::before{content:'';position:absolute;top:-1px;left:-1px;width:2px;height:44px;background:linear-gradient(180deg,#d1d0cb 0%,rgba(192,192,189,0) 100%);border-radius:2px}
      .lt-top{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding-bottom:14px}
      .lt-tab{background:none;border:none;color:#b3b2ad;font-size:12px;font-weight:700;padding:6px 4px;border-radius:7px;cursor:pointer}
      .lt-tab:hover{color:#fff;background:#1d1c17}
      .lt-stage{display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:center;padding:8px 0 20px}
      .lt-skin{height:186px;display:flex;align-items:center;justify-content:center;overflow:hidden}
      .lt-skin img{max-height:184px;max-width:100%;object-fit:contain}
      .ak-grid-wrap{display:flex;flex-direction:column;gap:8px;align-items:center}
      .ak-row{display:flex;gap:8px;justify-content:center}
      .ak-cell{width:54px;height:54px;background:#111114;border:1px solid rgba(255,255,255,0.10);border-radius:6px;display:flex;align-items:center;justify-content:center;padding:4px;cursor:default;overflow:hidden}
      .ak-cell.on{border-color:#a7a6a1;background:#111114;cursor:pointer}.ak-cell.on:hover{border-color:#bebdb8}
      .ak-img-wrap,.iv-img-wrap{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
      .ak-img,.iv-img{max-width:100%;max-height:100%;object-fit:contain;background:transparent}
      .ak-img-svg svg{width:34px;height:34px}
      .iv-img-svg svg{width:46px;height:46px}
      .lt-menu-btn{width:100%;height:46px;background:linear-gradient(90deg,#5b5a55,#969590);border:none;border-radius:8px;color:#fff;font-size:13.5px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;margin-bottom:8px}
      .lt-menu-btn svg{width:18px;height:18px}.lt-menu-btn:hover{filter:brightness(1.08)}
      .lt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .lt-btn{height:46px;background:#181712;border:1px solid #272621;border-radius:8px;color:#e0dfda;font-size:12.5px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}
      .lt-btn svg{width:16px;height:16px;color:#d1d0cb}
      .lt-btn:hover{border-color:#a7a6a1;color:#fff;background:#21201b}
      .iv-right{width:524px;background:rgba(29,29,26,0.86);border:1px solid rgba(255,255,255,0.10);border-radius:2px;padding:18px 18px 14px;display:flex;flex-direction:column;position:relative;box-shadow:0 12px 30px rgba(0,0,0,.65)}
      .iv-hdr{font-size:19px;font-weight:900;color:#fff;margin-bottom:14px}
      .iv-grid{flex:1;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(5,74px);gap:8px;align-content:start}
      .iv-cell{height:74px;background:#111114;border:1px solid rgba(255,255,255,0.10);border-radius:6px;position:relative;display:flex;align-items:center;justify-content:center;padding:6px;overflow:hidden;color:#edece7}
      .iv-cell.filled{cursor:pointer}.iv-cell.filled:hover{border-color:#a7a6a1;background:rgba(255,255,255,0.12)}
      .iv-cell.sel{border-color:#fff;background:#fff;color:#111}
      .iv-qty{position:absolute;right:4px;bottom:2px;font-size:10px;font-weight:800;color:#edece7;background:rgba(13,13,10,.8);padding:0 4px;border-radius:3px}
      .iv-ench{position:absolute;left:4px;top:2px;font-size:9px;font-weight:800;color:#c7c6c1}
      .iv-foot{display:flex;align-items:center;justify-content:space-between;margin-top:16px}
      .ft-guard{height:38px;padding:0 22px;background:#191813;border:1px solid #2c2b26;border-radius:8px;color:#edece7;font-size:12.5px;font-weight:700;cursor:pointer}
      .ft-guard:hover,.ft-guard.active{border-color:#a7a6a1;color:#d1d0cb}
      .ft-pager{display:flex;align-items:center;gap:14px;font-size:12.5px;font-weight:800;color:#aeada8}
      .ft-pager b{color:#fff}
      .pg-arr{width:28px;height:28px;border-radius:7px;background:#191813;border:1px solid #2c2b26;color:#d1d0cb;font-size:15px;font-weight:700;cursor:pointer;line-height:1}
      .pg-arr:hover{border-color:#a7a6a1;color:#fff}
      .ft-close{height:38px;padding:0 26px;background:#23221d;border:1px solid #3d3c37;border-radius:8px;color:#d1d0cb;font-size:12.5px;font-weight:800;cursor:pointer}
      .ft-close:hover{background:#34332e;color:#fff}
      .iv-pop{position:absolute;right:18px;top:52px;width:210px;background:#161510;border:1px solid #4f4e49;border-radius:10px;padding:12px;z-index:12;box-shadow:0 12px 24px rgba(0,0,0,.7)}
      .ip-head{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:800;color:#fff}
      .ip-x{background:none;border:none;color:#aeada8;font-size:16px;cursor:pointer}
      .ip-sub{font-size:10.5px;color:#bebdb8;margin:3px 0 10px}
      .ip-btns{display:flex;flex-direction:column;gap:6px}
      .ip-btn{border:none;border-radius:7px;padding:8px 0;font-size:12px;font-weight:700;cursor:pointer}
      .ip-btn.blue{background:#969590;color:#fff}.ip-btn.blue:hover{background:#969590}
      .ip-btn.dark{background:#1f1e19;border:1px solid #3a3934;color:#e0dfda}
      .ip-btn.red{background:#1a1914;border:1px solid #2f2e29;color:#c8c7c2}
      .ip-btn.full{width:100%}
      .gd-list{flex:1;display:flex;flex-direction:column;gap:8px;min-height:402px;overflow-y:auto}
      .gd-card{background:#111114;border:1px solid #2c2b26;border-radius:9px;padding:13px 15px;display:flex;justify-content:space-between;align-items:center;color:#fff;cursor:pointer;text-align:left}
      .gd-card:hover{border-color:#a7a6a1}
      .gd-n{font-size:13.5px;font-weight:800}.gd-s{font-size:11px;color:#aeada8;margin-top:2px}
      .gd-b{font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:6px;background:#1f1e19}
      .gd-empty{flex:1;min-height:402px;display:flex;align-items:center;justify-content:center;color:#969590;font-size:13px;border:1px dashed #2c2b26;border-radius:9px}
      .sp-bg{position:fixed;inset:0;background:rgba(7,7,4,.74);display:flex;align-items:center;justify-content:center;z-index:20}
      .sp-box{width:260px;background:#161510;border:1px solid #4f4e49;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px}
      .sp-num{text-align:center;font-size:24px;font-weight:900;color:#bebdb8}
      .sp-inp{width:100%;background:#0d0c07;border:1px solid #35342f;border-radius:7px;padding:7px;color:#fff;font-size:13px;text-align:center;outline:none}
      .sp-pres{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
      .inf-box{width:300px}.inf-art{height:110px;display:flex;align-items:center;justify-content:center;background:#111114;border:1px solid rgba(255,255,255,0.10);border-radius:10px;padding:10px}.inf-img-wrap{width:100%;height:100%;display:flex;align-items:center;justify-content:center}.inf-img{max-width:100%;max-height:100%;object-fit:contain;background:transparent}.inf-name{text-align:center;font-size:15px;font-weight:800;color:#fff}.inf-rows{display:flex;flex-direction:column;gap:5px}.inf-rows div{display:flex;justify-content:space-between;font-size:12px;color:#aeada8;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.10)}.inf-rows div:last-child{border-bottom:none}.inf-rows b{color:#edece7}
      .sp-pres button{background:#1f1e19;border:1px solid #35342f;color:#d1d0cb;font-size:10.5px;font-weight:700;padding:6px 0;border-radius:6px;cursor:pointer}
    </style>
    <div class="iv-wrap">
      <aside class="iv-left">
<div class="kitTitle">${esc(v.nick)}</div><div class="kitBody"><div class="equipment">${[0,1,2,3].map(eqSlot).join("")}</div><div class="avatar"><img src="https://assets.open.mp/assets/images/skins/${Math.max(0,Math.min(311,parseInt(v.skin,10)||0))}.png" referrerpolicy="no-referrer" alt="Скин №${Number(v.skin)||0}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>Скин №${Number(v.skin)||0}</span></div><div class="equipment">${[4,5,6,7].map(eqSlot).join("")}</div></div><div class="kitHint">Экипировка　　　 ${capacity} ячеек<br>ЛКМ　 Действия　　ПКМ　 Использовать</div>























      </aside>
      <section class="iv-right">
        <div class="iv-hdr">${v.choosing?`Выберите аксессуар <button class="ip-btn dark" data-cancelpatch>Отмена</button>`:showGuards?"Охранники":"Инвентарь"}</div>
        ${rightBody}
        <footer class="iv-foot">
          <button class="ft-guard ${showGuards ? 'active' : ''}" data-inv-toggle-guards="1">${showGuards ? 'Инвентарь' : 'Охранники'}</button>
          <div class="ft-pager">
            <button class="pg-arr" data-inv-page="${Math.max(0, curPage - 1)}">‹</button>
            <span><b>${curPage+1}</b> / ${pages}</span>
            <button class="pg-arr" data-inv-page="${Math.min(pages-1, curPage + 1)}">›</button>
          </div>
          <button class="ft-close" data-inv-act="close">Закрыть</button>
        </footer>
      </section>
      ${splitModal}
      ${infoModal}
    </div>`;

    root.querySelectorAll('[data-inv-toggle-guards]').forEach((el) => el.addEventListener('click', () => {
      state.invTab = state.invTab === 'guards' ? 'items' : 'guards';
      state.invSel = null;
      render();
    }));
    root.querySelectorAll('[data-inv-sel]').forEach((el) => el.addEventListener('click', () => {
      const slot = parseInt(el.dataset.invSel, 10);
      state.invSel = (state.invSel === slot) ? null : slot;
      state.invInfo = false;
      state.invSplit = false;
      state.invInfo = false;
      render();
    }));
    root.querySelectorAll('[data-inv-use]').forEach((el) => el.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      send('nvinv', 'use|' + el.dataset.invUse);
    }));
    root.querySelectorAll('[data-inv-close-pop]').forEach((el) => el.addEventListener('click', () => { state.invSel = null; render(); }));
    root.querySelectorAll('[data-inv-open-info]').forEach((el) => el.addEventListener('click', () => { state.invInfo = true; state.invSplit = false; render(); }));
    root.querySelectorAll('[data-inv-close-info]').forEach((el) => el.addEventListener('click', () => { state.invInfo = false; state.gearInfo=null; render(); }));
    root.querySelectorAll('[data-inv-open-split]').forEach((el) => el.addEventListener('click', () => {
      state.invSplit = true;
      state.invSplitQty = selItem ? Math.max(1, Math.floor(selItem.q / 2)) : 1;
      render();
    }));
    root.querySelectorAll('[data-inv-close-split]').forEach((el) => el.addEventListener('click', () => { state.invSplit = false; render(); }));
    root.querySelectorAll('[data-sp]').forEach((el) => el.addEventListener('click', () => {
      if (!selItem) return;
      const mx = Math.max(1, selItem.q - 1);
      const t = el.dataset.sp;
      state.invSplitQty = t === 'min' ? 1 : t === 'q4' ? Math.max(1, Math.floor(selItem.q / 4)) : t === 'q2' ? Math.max(1, Math.floor(selItem.q / 2)) : mx;
      render();
    }));
    const sinp = root.getElementById('inv-split-inp');
    if (sinp && selItem) sinp.addEventListener('input', () => {
      state.invSplitQty = Math.max(1, Math.min(selItem.q - 1, parseInt(sinp.value, 10) || 1));
    });
    root.querySelectorAll('[data-inv-do-split]').forEach((el) => el.addEventListener('click', () => {
      if (!selItem) return;
      send('nvinv', `split|${selItem.s}|${state.invSplitQty}`);
      state.invSplit = false;
      state.invSel = null;
    }));
    root.querySelectorAll('[data-inv-act]').forEach((el) => el.addEventListener('click', () => {
      if(el.dataset.invAct.startsWith('drop|') && !el.dataset.confirm){
        el.dataset.confirm='1';el.textContent='Выбросить всё ×'+selItem.q+'?';
        setTimeout(()=>{delete el.dataset.confirm;el.textContent='Выбросить'},3500);return;
      }
      el.disabled=true;send('nvinv', el.dataset.invAct);
      if (el.dataset.invAct.startsWith('drop|')) state.invSel = null;
    }));
    root.querySelectorAll('[data-inv-page]').forEach((el) => el.addEventListener('click', () => {
      state.invSel = null;
      state.invSplit = false;
      send('nvinv', 'page|' + el.dataset.invPage);
    }));
    root.querySelectorAll('[data-inv-unequip]').forEach((el) => el.addEventListener('click', () => send('nvinv', 'unequip|' + el.dataset.invUnequip)));
    root.querySelectorAll('[data-inv-unequip]').forEach(el=>el.addEventListener('contextmenu',ev=>{
      ev.preventDefault();state.gearInfo=Number(el.dataset.invUnequip);state.invSel=null;state.invInfo=true;render();
    }));
    root.querySelector('[data-cancelpatch]')?.addEventListener('click',()=>send('nvinv','cancelpatch|'+curPage));
    root.querySelectorAll('[data-inv-guard]').forEach((el) => el.addEventListener('click', () => send('nvinv', 'guard|' + el.dataset.invGuard)));
    root.querySelectorAll('[data-inv-quick]').forEach((el) => el.addEventListener('click', () => send('nvinv', 'quick|' + el.dataset.invQuick)));
  }


  function sampColorHtml(raw) {
    const text = String(raw || '');
    const re = /\{([0-9a-fA-F]{6})\}/g;
    let out = '';
    let last = 0;
    let open = false;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) out += esc(text.slice(last, m.index));
      if (open) out += '</span>';
      out += `<span style="color:#${m[1]}">`;
      open = true;
      last = re.lastIndex;
    }
    if (last < text.length) out += esc(text.slice(last));
    if (open) out += '</span>';
    return out;
  }

  function renderDialog() {
    const d = state.dlg;
    const style = Number(d.style) || 0;
    const isList = style === 2 || style === 4 || style === 5;
    const isInput = style === 1 || style === 3;
    const hasHeader = style === 5;
    const scrollCss = '::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#484742;border-radius:99px}::-webkit-scrollbar-thumb:hover{background:#8b8a84}';

    let bodyHtml = '';
    if (isList) {
      const lines = String(d.body || '').split('\n').filter((l, i, arr) => i < arr.length - 1 || l.length > 0);
      let headerRow = '';
      let dataRows = lines;
      if (hasHeader && lines.length > 0) {
        const cols = lines[0].split('\t');
        headerRow = `<div class="dl-th">${cols.map((c) => `<span>${sampColorHtml(c)}</span>`).join('')}</div>`;
        dataRows = lines.slice(1);
      }
      const rowsHtml = dataRows.map((ln, idx) => {
        const cols = ln.split('\t');
        const active = d.selRow === idx ? 'sel' : '';
        return `<button class="dl-row ${active}" data-dlg-row="${idx}">${cols.map((c) => `<span>${sampColorHtml(c)}</span>`).join('')}</button>`;
      }).join('');
      bodyHtml = `<div class="dl-list">${headerRow}${rowsHtml}</div>`;
    } else if (isInput) {
      bodyHtml = `
        <div class="dl-msg">${sampColorHtml(d.body).replace(/\n/g, '<br/>')}</div>
        <input id="dl-inp" class="dl-inp" type="${style === 3 ? 'password' : 'text'}" placeholder="Введите значение..." value="${esc(d.input)}"/>`;
    } else {
      bodyHtml = `<div class="dl-msg">${sampColorHtml(d.body).replace(/\n/g, '<br/>')}</div>`;
    }

    const titleClean = String(d.title || 'Nevada Online').replace(/\{[0-9a-fA-F]{6}\}/g, '').replace(/^Nevada Online\s*\|\s*/i, '').trim() || 'Nevada Online';
    const b1 = String(d.b1 || 'Принять').replace(/\{[0-9a-fA-F]{6}\}/g, '').trim() || 'Принять';
    const b2 = String(d.b2 || '').replace(/\{[0-9a-fA-F]{6}\}/g, '').trim();

    root.innerHTML = `<style>
      ${scrollCss}
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .dl-card{width:640px;max-width:94vw;background:rgba(29,29,26,0.92);border:1px solid rgba(255,255,255,0.12);border-top:2px solid #a7a6a1;border-radius:2px;padding:18px 24px 16px;color:#fff}
      .dl-hdr{display:flex;align-items:center;gap:11px;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.08)}
      .dl-ico{width:20px;height:20px;color:#a7a6a1;flex-shrink:0}
      .dl-title{font-size:20px;font-weight:300;letter-spacing:.02em;color:#fff;line-height:1.2}
      .dl-msg{font-size:13px;font-weight:300;line-height:1.42;color:rgba(255,255,255,0.86);max-height:78vh;overflow-y:auto;padding-right:4px;word-break:break-word}
      .dl-inp{width:100%;margin-top:16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.16);border-radius:2px;padding:12px 14px;color:#fff;font-size:14px;outline:none}
      .dl-inp:focus{border-color:#a7a6a1}
      .dl-list{display:flex;flex-direction:column;gap:2px;max-height:72vh;overflow-y:auto;padding-right:4px}
      .dl-th{display:flex;justify-content:space-between;gap:12px;padding:8px 12px;font-size:11px;font-weight:400;color:#ABABAB;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:4px}
      .dl-th span{flex:1}.dl-th span:last-child:not(:first-child){text-align:right}
      .dl-row{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;background:rgba(255,255,255,0.04);border:1px solid transparent;border-left:2px solid transparent;border-radius:2px;padding:10px 13px;color:rgba(255,255,255,0.82);font-size:13px;font-weight:400;text-align:left;cursor:pointer}
      .dl-row span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dl-row span:last-child:not(:first-child){text-align:right}
      .dl-row:hover{background:rgba(255,255,255,0.09);color:#fff}
      .dl-row.sel{background:#a7a6a1;color:#111;border-left-color:#fff}
      .dl-foot{display:grid;grid-template-columns:${b2 ? '1fr 1fr' : '1fr'};gap:10px;margin-top:22px}
      .dl-btn{height:44px;border-radius:2px;font-size:13px;font-weight:400;letter-spacing:.04em;cursor:pointer;border:none}
      .dl-btn.ok{background:#a7a6a1;color:#111;font-weight:600}.dl-btn.ok:hover{background:#fff;color:#111}
      .dl-btn.cancel{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#fff}.dl-btn.cancel:hover{background:rgba(255,255,255,0.14)}
    </style>
    <div class="dl-card">
      <div class="dl-hdr">
        <svg class="dl-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9h10M7 13h7"/></svg>
        <div class="dl-title">${esc(titleClean)}</div>
      </div>
      ${bodyHtml}
      <div class="dl-foot">
        <button class="dl-btn ok" data-dlg-resp="1">${esc(b1)}</button>
        ${b2 ? `<button class="dl-btn cancel" data-dlg-resp="0">${esc(b2)}</button>` : ''}
      </div>
    </div>`;

    const submit = (resp) => {
      if(d.sent) return; d.sent=true;
      const inp = root.getElementById('dl-inp');
      const val = inp ? inp.value.replace(/\|/g, ' ') : '';
      send('nvdlg', `resp${d.serial}|${resp}|${d.selRow || 0}|${val}`);
    };

    const inpEl = root.getElementById('dl-inp');
    if (inpEl) {
      inpEl.focus();
      inpEl.addEventListener('input', () => { state.dlg.input = inpEl.value; });
      inpEl.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); submit(1); } });
    }
    const rowEls = Array.from(root.querySelectorAll('[data-dlg-row]'));
    const selectDlgRow = (idx, shouldScroll) => {
      if (!rowEls.length) return;
      const clamped = Math.max(0, Math.min(rowEls.length - 1, idx));
      state.dlg.selRow = clamped;
      rowEls.forEach((r, i) => r.classList.toggle('sel', i === clamped));
      if (shouldScroll && rowEls[clamped]) rowEls[clamped].scrollIntoView({ block: 'nearest' });
    };
    window.__nvDlgNav = (dir) => selectDlgRow((Number(state.dlg.selRow) || 0) + dir, true);
    window.__nvDlgEnter = () => submit(1);
    rowEls.forEach((el) => {
      el.addEventListener('click', () => {
        selectDlgRow(parseInt(el.dataset.dlgRow, 10) || 0, false);
      });
      el.addEventListener('dblclick', () => {
        selectDlgRow(parseInt(el.dataset.dlgRow, 10) || 0, false);
        submit(1);
      });
    });
    root.querySelectorAll('[data-dlg-resp]').forEach((el) => el.addEventListener('click', () => submit(parseInt(el.dataset.dlgResp, 10) || 0)));
  }

  function renderAuth() {
    const a = state.auth;
    const maleSkins = [78, 135, 137, 200, 213, 230];
    const femaleSkins = [41, 77, 226];
    const skins = a.sex === 'woman' ? femaleSkins : maleSkins;
    if (a.skinIdx < 0 || a.skinIdx >= skins.length) a.skinIdx = 0;
    const curSkin = skins[a.skinIdx];
    const isReg = a.mode === 'reg';
    const isRec = a.mode === 'rec';
    const showPw = Boolean(a.showPw);
    const rem = a.remember !== false;
    const eyeSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';

    root.innerHTML = `<style>
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .pg-auth{position:fixed;inset:0;width:100vw;height:100vh;color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:0 48px}
      .pg-atop{height:82px;display:flex;align-items:center;justify-content:center;position:relative}
      .pg-atop::after{content:'';position:absolute;left:12%;right:12%;bottom:0;height:1px;background:rgba(255,255,255,0.1)}
      .pg-abrand{position:absolute;left:0;display:flex;align-items:center;gap:10px}
      .pg-abrand img{width:28px;height:28px;object-fit:contain}
      .pg-abrand span{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,0.85)}
      .pg-abrand b{color:#a7a6a1;font-weight:400}
      .pg-atabs{display:flex;align-items:center;gap:42px;height:100%;z-index:1}
      .pg-atab{height:100%;background:none;border:none;border-bottom:2px solid transparent;color:rgba(255,255,255,0.45);font-size:13.5px;font-weight:300;cursor:pointer;padding:0 4px}
      .pg-atab:hover,.pg-atab.on{color:#fff}
      .pg-atab.on{border-bottom-color:#a7a6a1}
      .pg-amid{flex:1;display:flex;align-items:center;justify-content:center;gap:56px;padding:24px 0}
      .pg-form{width:356px;max-width:92vw}
      .pg-ah{font-size:34px;font-weight:300;color:#fff;line-height:1.1}
      .pg-asub{font-size:13px;font-weight:300;color:rgba(255,255,255,0.62);margin:6px 0 32px}
      .pg-fld{position:relative;border:1px solid rgba(255,255,255,0.16);border-radius:2px;background:rgba(255,255,255,0.02);padding:10px 42px 8px 16px;margin-bottom:14px;transition:.12s}
      .pg-fld:focus-within{border-color:#a7a6a1}
      .pg-lbl{display:block;font-size:10.5px;color:#ABABAB;margin-bottom:3px;font-weight:300}
      .pg-inp{width:100%;background:none;border:none;outline:none;color:#fff;font-size:14.5px;font-weight:400;padding:2px 0}
      .pg-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;color:rgba(255,255,255,0.45);cursor:pointer;display:flex}
      .pg-eye:hover{color:#fff}
      .pg-arow{display:flex;align-items:center;justify-content:space-between;margin-top:26px}
      .pg-chk{display:flex;align-items:center;gap:10px;font-size:12.5px;color:rgba(255,255,255,0.75);cursor:pointer;user-select:none}
      .pg-chk i{width:18px;height:18px;border-radius:2px;border:1px solid rgba(255,255,255,0.28);display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:11px;color:#111;font-weight:700}
      .pg-chk.on i{background:#a7a6a1;border-color:#a7a6a1}
      .pg-go{display:inline-flex;align-items:center;gap:14px;background:none;border:none;color:#fff;font-size:13px;font-weight:300;cursor:pointer}
      .pg-go:hover .pg-key{background:#fff;color:#111;border-color:#fff}
      .pg-key{display:inline-flex;align-items:center;justify-content:center;padding:8px 14px;border:1px solid rgba(255,255,255,0.26);border-radius:2px;font-size:10.5px;letter-spacing:.08em;color:#fff;transition:.12s}
      .pg-skin{width:320px;border-left:1px solid rgba(255,255,255,0.1);padding-left:36px;display:flex;flex-direction:column;gap:14px}
      .pg-shdr{font-size:20px;font-weight:300;display:flex;justify-content:space-between;align-items:baseline}
      .pg-shdr span{font-size:11.5px;color:#a7a6a1}
      .pg-sex{display:grid;grid-template-columns:1fr 1fr;gap:6px}
      .pg-sbtn{padding:9px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.03);color:rgba(255,255,255,0.65);font-size:12.5px;border-radius:2px;cursor:pointer}
      .pg-sbtn.on{background:#fff;color:#111;border-color:#fff}
      .pg-stage{height:196px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:2px}
      .pg-stage img{height:180px;object-fit:contain}
      .pg-ths{display:grid;grid-template-columns:repeat(${skins.length},1fr);gap:5px}
      .pg-th{height:48px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.03);border-radius:2px;cursor:pointer;display:flex;align-items:center;justify-content:center}
      .pg-th.on{background:#fff;border-color:#fff}
      .pg-th img{height:42px;object-fit:contain}
      .pg-btn-o{width:100%;height:42px;background:#a7a6a1;border:none;border-radius:2px;color:#111;font-size:13px;font-weight:600;cursor:pointer}
      .pg-abot{height:70px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:12.5px;font-weight:300;color:rgba(255,255,255,0.72)}
    </style>
    <div class="pg-auth">
      <header class="pg-atop">
        <div class="pg-abrand"><img src="${LOGO_SRC}" alt="N"/><span>Nevada <b>Sparks</b></span></div>
        <div class="pg-atabs">
          <button class="pg-atab ${!isReg && !isRec ? 'on' : ''}" data-am="login">Авторизация</button>
          <button class="pg-atab ${isReg ? 'on' : ''}" data-am="reg">Регистрация</button>
          <button class="pg-atab ${isRec ? 'on' : ''}" data-am="rec">Восстановление пароля</button>
        </div>
      </header>
      <main class="pg-amid">
        <div class="pg-form">
          <div class="pg-ah">${isRec ? 'Восстановление' : (isReg ? 'Регистрация' : 'Авторизация')}</div>
          <div class="pg-asub">${isRec ? 'Укажите привязанную почту для сброса доступа.' : (isReg ? 'Основная информация / Стартовый персонаж' : 'Введите пароль от аккаунта')}</div>
          <div class="pg-fld">
            <label class="pg-lbl">Логин / Никнейм</label>
            <input class="pg-inp" type="text" readonly value="${esc(a.username || 'Player')}"/>
          </div>
          ${isRec ? `
          <div class="pg-fld">
            <label class="pg-lbl">Эл. почта</label>
            <input id="nv-auth-mail" class="pg-inp" type="email" placeholder="name@nevada-online.ru" value="${esc(a.email)}"/>
          </div>
          <div class="pg-arow">
            <span style="font-size:12px;color:#ABABAB">Вернитесь к авторизации</span>
            <button class="pg-go" data-am="login"><span class="pg-key">ENTER</span>Назад</button>
          </div>` : `
          ${isReg ? `<div class="pg-fld">
            <label class="pg-lbl">Эл. почта</label>
            <input id="nv-auth-mail" class="pg-inp" type="email" placeholder="name@nevada-online.ru" value="${esc(a.email)}"/>
        </div><div class="pg-fld"><label class="pg-lbl">Ник пригласившего игрока</label><input id="nv-ref" class="pg-inp" maxlength="20" placeholder="Необязательно" value="${esc(a.inviter || "")}"/>
          </div>` : ''}
          <div class="pg-fld">
            <label class="pg-lbl">Пароль</label>
            <input id="nv-auth-pass" class="pg-inp" type="${showPw ? 'text' : 'password'}" placeholder="••••••••••••" value="${esc(a.password)}"/>
            <button class="pg-eye" id="nv-auth-eye" type="button">${eyeSvg}</button>
          </div>
          <div class="pg-arow">
            <div class="pg-chk ${rem ? 'on' : ''}" id="nv-auth-rem"><i>${rem ? '✓' : ''}</i>${isReg ? 'С правилами согласен' : 'Запомнить пароль'}</div>
            <button class="pg-go" id="nv-auth-submit"><span class="pg-key">ENTER</span>${isReg ? 'Далее' : 'Войти'}</button>
          </div>`}
        </div>
        ${isReg ? `<div class="pg-skin">
          <div class="pg-shdr">Персонаж <span>Стартовый</span></div>
          <div class="pg-sex">
            <button class="pg-sbtn ${a.sex === 'man' ? 'on' : ''}" data-asex="man">Мужской</button>
            <button class="pg-sbtn ${a.sex === 'woman' ? 'on' : ''}" data-asex="woman">Женский</button>
          </div>
          <div class="pg-stage"><img src="https://assets.open.mp/assets/images/skins/${curSkin}.png" alt="Персонаж"/></div>
          <div class="pg-ths">${skins.map((sid, idx) => `<button class="pg-th ${idx === a.skinIdx ? 'on' : ''}" data-askin="${idx}"><img src="https://assets.open.mp/assets/images/skins/${sid}.png" alt="Скин"/></button>`).join('')}</div>
          <button class="pg-btn-o" id="nv-auth-start">Начать игру</button>
        </div>` : ''}
      </main>
      <footer class="pg-abot">— А вы знали? Что нажав <span class="pg-key">↑</span> в игре откроется смартфон, а <span class="pg-key">I</span> — инвентарь!</footer>
    </div>`;

    const passInp = root.getElementById('nv-auth-pass');
    const mailInp = root.getElementById('nv-auth-mail');
    if (passInp) passInp.addEventListener('input', (e) => { a.password = e.target.value; });
    if (mailInp) mailInp.addEventListener('input', (e) => { a.email = e.target.value; });
    const inviter = root.getElementById("nv-ref"); if(inviter) inviter.addEventListener("input", e=>{ a.inviter=e.target.value; });
    const eyeBtn = root.getElementById('nv-auth-eye');
    if (eyeBtn) eyeBtn.addEventListener('click', () => { a.showPw = !showPw; render(); });
    const remEl = root.getElementById('nv-auth-rem');
    if (remEl) remEl.addEventListener('click', () => { a.remember = !rem; render(); });

    root.querySelectorAll('[data-am]').forEach((el) => el.addEventListener('click', () => { a.mode = el.dataset.am; render(); }));
    root.querySelectorAll('[data-asex]').forEach((el) => el.addEventListener('click', () => { a.sex = el.dataset.asex; a.skinIdx = 0; render(); }));
    root.querySelectorAll('[data-askin]').forEach((el) => el.addEventListener('click', () => { a.skinIdx = parseInt(el.dataset.askin, 10) || 0; render(); }));
    const doSubmit = () => {
      const pw = (a.password || '').trim().replace(/\|/g, '');
      if (!pw) return;
      if (a.mode === 'login') send('nvauth', 'login|' + pw);
      else if (a.mode === 'reg') {
        const em = (a.email || '').trim().replace(/\|/g, '') || 'null';
        send('nvauth', `reg|${pw}|${em}|${a.sex}|white|${a.skinIdx}|${(a.inviter||"").trim().replace(/\|/g,"")}`);
      }
    };
    const subBtn = root.getElementById('nv-auth-submit');
    const startBtn = root.getElementById('nv-auth-start');
    if (subBtn) subBtn.addEventListener('click', doSubmit);
    if (startBtn) startBtn.addEventListener('click', doSubmit);
    if (passInp) passInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSubmit(); });
  }

  function renderBattleResults() {
    const b = state.battleRes || { title: 'Итоги битвы', winner: '—', reward: 0, top: [] };
    const top = Array.isArray(b.top) ? b.top : [];
    const mvp = top[0] || null;
    root.innerHTML = `<style>
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .br-card{width:640px;max-width:94vw;background:#141417;border:1px solid rgba(129,129,126,0.35);border-radius:2px;padding:24px;color:#F8FAFC;box-shadow:0 24px 60px rgba(0,0,0,0.65)}
      .br-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
      .br-title{font-size:20px;font-weight:900;color:#bebdb8;letter-spacing:.03em;text-transform:uppercase}
      .br-sub{font-size:12px;color:#aeada8;margin-top:2px}
      .br-win{background:linear-gradient(135deg,#25241f,#1a1914);border:1px solid rgba(163,163,160,0.35);border-radius:2px;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
      .br-win span{font-size:11px;color:#d1d0cb;font-weight:700;text-transform:uppercase;display:block}
      .br-win b{font-size:19px;font-weight:900;color:#fff}
      .br-prz{text-align:right}.br-prz b{color:#b3b2ad}
      .br-mvp{background:rgba(187,187,184,0.1);border:1px solid rgba(187,187,184,0.4);border-radius:12px;padding:11px 14px;display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
      .br-mvp .tag{background:#c7c6c1;color:#1a1914;font-size:10px;font-weight:900;padding:3px 8px;border-radius:6px;margin-right:8px}
      .br-mvp b{font-size:14px;color:#fff}.br-mvp span{font-size:12px;color:#dbdad5;font-weight:700}
      .br-tbl{width:100%;border-collapse:collapse;margin-bottom:18px}
      .br-tbl th{font-size:10.5px;color:#969590;text-transform:uppercase;text-align:left;padding:6px 10px;border-bottom:1px solid #2b2a25}
      .br-tbl td{font-size:12.5px;padding:9px 10px;border-bottom:1px solid rgba(41,41,38,0.65);color:#edece7}
      .br-tbl tr:last-child td{border-bottom:none}
      .br-rank{font-weight:900;width:36px}.br-rank.r1{color:#c7c6c1}.br-rank.r2{color:#e0dfda}.br-rank.r3{color:#adaca7}
      .br-rew{color:#b3b2ad;font-weight:700;text-align:right}.br-num{text-align:right;font-variant-numeric:tabular-nums}
      .br-btn{width:100%;padding:12px;border-radius:11px;border:none;background:#a7a6a1;color:#fff;font-size:13.5px;font-weight:800;cursor:pointer;letter-spacing:.03em}.br-btn:hover{background:#969590}
      .br-empty{text-align:center;color:#969590;font-size:12.5px;padding:18px 0}
    </style>
    <div class="br-card">
      <div class="br-hdr">
        <div>
          <div class="br-title">🏆 ${esc(b.title || 'Итоги битвы')}</div>
          <div class="br-sub">Битва завершена · Награды автоматически начислены</div>
        </div>
      </div>
      <div class="br-win">
        <div><span>Победитель</span><b>${esc(b.winner || 'Без победителя')}</b></div>
        <div class="br-prz"><span>В банк фракции</span><b>${esc(usd(b.reward))}</b></div>
      </div>
      ${mvp ? `<div class="br-mvp"><div><span class="tag">MVP</span><b>${esc(mvp.n)}</b></div><span>${esc(mvp.k)} киллов · ${esc(mvp.d)} урона</span></div>` : ''}
      ${top.length ? `<table class="br-tbl">
        <thead><tr><th>#</th><th>Игрок</th><th style="text-align:right">Киллы</th><th style="text-align:right">Урон</th><th style="text-align:right">Награда</th></tr></thead>
        <tbody>
          ${top.map((r, i) => `<tr>
            <td class="br-rank ${i < 3 ? 'r' + (i + 1) : ''}">${i + 1}</td>
            <td><b>${esc(r.n)}</b></td>
            <td class="br-num">${esc(r.k)}</td>
            <td class="br-num">${esc(r.d)}</td>
            <td class="br-rew">${(r.m || r.az) ? `${esc(usd(r.m))} + ${esc(r.az)} NV Coins` : '—'}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : '<div class="br-empty">Ни один участник не нанёс урона в зоне битвы.</div>'}
      <button class="br-btn" id="br-close">ЗАКРЫТЬ</button>
    </div>`;
    const btn = root.getElementById('br-close');
    if (btn) btn.addEventListener('click', () => { send('nvbres', 'close'); hide(); });
  }

  function paintSparks(){
    if(root.querySelector('#sparks-theme')) return;
    const theme=document.createElement('style');theme.id='sparks-theme';
    theme.textContent=`
    :host{--jade:#cecdc8;--paper:#f0f7f5;--ink:#191813;--rim:#edece71c;--city:url("${asset('city.png')}")}
    *,button,input,textarea,select{font-family:"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
    button,input,textarea{line-height:1.32}button:focus-visible,input:focus-visible{outline:2px solid var(--jade);outline-offset:2px}
    button:not(:disabled){transition:background-color .15s,color .15s,border-color .15s}button:disabled{cursor:default}
    ::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-thumb{background:#969590;border-radius:20px}
    .pg-hv:not(.passView),.pg-auth{background:linear-gradient(90deg,#14130ee8,#16151045),linear-gradient(0deg,#14130edd,transparent 58%,#14130ea8),var(--city) center/cover}
    .pg-hv .pg-nb,.pg-hv .pg-bot,.pg-auth .pg-abot{color:#edece7}.pg-hv .pg-nb.on{background:#edece71a;color:var(--jade);border-radius:5px}
    .pg-hv .pg-home{grid-template-columns:32% minmax(0,1fr);gap:3vw}.pg-hv .pg-season-title{font-size:clamp(34px,4.7vw,80px);letter-spacing:-.04em}
    .pg-hv .pg-ncard{padding:clamp(10px,1.3vw,26px);height:clamp(220px,41vh,390px);border:1px solid var(--rim);border-radius:12px;background:linear-gradient(#2d2c2788,#171611fa)}
    .pg-hv .pg-ncard{position:relative;overflow:hidden}.pg-hv .pg-ncard:before{content:"01";position:absolute;top:15%;left:10%;font-size:clamp(45px,6vw,104px);font-weight:800;letter-spacing:-.06em;color:#ffffff21}.pg-ncard:nth-child(2):before{content:"02"}.pg-ncard:nth-child(3):before{content:"03"}.pg-hv .pg-ncard:hover{border-color:var(--jade)}.pg-hv .pg-nbottom b{font-size:clamp(15px,1.45vw,26px);font-weight:650}.pg-hv .pg-nbottom p{color:#dbdad5;font-size:clamp(12px,.94vw,16px)}.pg-news-row{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.pg-hv .pg-ntag{letter-spacing:.03em;font-size:10px}
    .pg-hv .pg-purple-btn,.pg-auth .pg-go,.dl-card .dl-btn.ok,.br-card .br-btn,.esc-shell .esc-cta,.pg-hv .pg-btn-g{background:var(--jade);color:#1e1d18;border-radius:7px;font-weight:650;border:0;text-shadow:none}
    .passView .track{padding-left:33%;grid-template-rows:19% 29% 10% 29% 13%}.passView .passArt{inset:2% 69% 3% 0;overflow:hidden}
    .nvCaption{position:absolute;inset:auto 0 0;padding:16% 7% 7%;background:linear-gradient(transparent,#12110cf7);display:grid;gap:4px}.nvCaption strong{font-size:clamp(24px,2.7vw,52px);line-height:1.04;letter-spacing:-.03em}.nvCaption small{font-weight:700;color:#cccbc6;letter-spacing:.13em}.nvCaption span{color:#edece7}
    .nvXP{float:right;color:var(--jade)}.passView .track .passHead .nvNext{background:none;color:#d8d7d2;font-weight:400;padding:0;line-height:1.3}.passView .passHead progress{accent-color:var(--jade);height:8px}
    .track .pager button[data-missions]{margin-right:auto;background:#e3e2dd18;color:var(--jade);padding:9px 16px}.passView .track .pager{gap:12px}.track .lane article.paid{border-color:#c5c4bf66;background:#282722}.track .lane article.next{border-color:#d4d3ceaa}
    .passView .pg-qrow{background:#262520;border:1px solid var(--rim);border-radius:9px}.passView .pg-qrow b{font-weight:600}.pg-qrow .pg-qbar span{background:var(--jade)}
    .family,.veil{--lime:var(--jade)!important}.family section,.family .notice{border:1px solid var(--rim);border-radius:10px;background:#22211cec}.family .headline,.family header,.family footer,.family nav{flex-wrap:wrap}.family .matrix>*{min-width:0;overflow-wrap:anywhere}
    .fs-lv .fs-side,.fs-lv .guide{line-height:1.45}.fs-lv .fs-btn-g:not(:disabled){background:#d4d3ce;color:#21201b}.fs-lv .fs-owner{overflow-wrap:anywhere}
    .pg-auth .pg-amid{justify-content:flex-start;padding:12px 5vw;overflow:auto}.pg-auth .pg-form{background:#171611ee;padding:clamp(18px,2vw,34px);border:1px solid var(--rim);border-radius:14px;width:min(410px,90vw);max-height:100%;overflow:auto}
    .pg-auth .pg-inp,.dl-card .dl-inp,.s24 .s24-search{background:#161510;border:1px solid #ffffff26;border-radius:7px;color:var(--paper)}
    .s24{background:linear-gradient(135deg,#25241ff2,#161510f2);padding:3vh 4vw}.s24 .s24-grid{gap:8px;background:none;width:min(1000px,91vw);padding:2px 6px}.s24 .s24-card{border:1px solid var(--rim);background:#2d2c27;border-radius:10px;min-width:0}.s24 .s24-card:hover{border-color:var(--jade);background:#393833}.s24 .s24-price{color:var(--jade);font-weight:700}.s24 .s24-name{font-weight:600;line-height:1.4}.s24 .s24-top,.s24 .s24-tabs{flex-wrap:wrap}
    .iv-wrap .iv-left,.iv-wrap .iv-right,.iv-wrap .iv-pop,.dl-card,.br-card,.esc-shell{background:#1b1a15f7;border:1px solid #edece724;border-radius:14px;box-shadow:0 18px 48px #0a090455}.iv-wrap .iv-cell,.iv-wrap .ak-cell{border-radius:8px;background:#262520;border:1px solid var(--rim)}.iv-wrap .iv-cell.sel,.iv-wrap .iv-cell:hover{border-color:var(--jade);background:#393833}.iv-wrap .iv-qty{font-weight:650}
    .dl-card,.br-card{max-height:90vh;overflow:auto}.dl-card .dl-row{border-radius:5px;padding:10px 12px}.dl-card .dl-row.sel{background:#464540;color:white;border-left:3px solid var(--jade)}.dl-msg,.dl-title,.br-title,.br-mvp{overflow-wrap:anywhere;line-height:1.45}.dl-card .dl-title,.br-title{font-size:clamp(17px,1.5vw,25px);font-weight:650}
    .dl-foot,.br-hdr,.esc-top,.esc-tabs{flex-wrap:wrap}.br-card .br-win,.esc-shell .el-card,.esc-shell .esc-sec{border-radius:9px;border:1px solid var(--rim);background:#2a2924}.br-card .br-prz b,.esc-shell .esc-tab.active{color:var(--jade)}
    .iphone{background:#383732;border:1px solid #ffffff4a;transform-origin:bottom right}.iphone .hs-widget,.iphone .hs-dock{background:#191813db;border:1px solid #ffffff1f;border-radius:16px}.iphone .hs-widget{background:linear-gradient(100deg,#12110cf7,#15140f72),var(--city) center/cover}.iphone .hs-ico,.iphone .dk-ico{border-radius:13px}.iphone .sms-item{overflow-wrap:anywhere}.iphone .hs-app{font-weight:600}
        *,button,input,textarea,select{font-family:"Inter","Segoe UI Variable Text","Segoe UI",Tahoma,sans-serif!important;font-variant-numeric:tabular-nums;text-rendering:optimizeLegibility}
    .dl-card{width:min(720px,94vw);padding:clamp(16px,2.1vw,32px);border-radius:16px;background:linear-gradient(145deg,#2a2924,#171611 72%);box-shadow:0 24px 80px #0007}
    .dl-card .dl-title{font-size:clamp(19px,1.6vw,26px);font-weight:650;letter-spacing:0;overflow-wrap:anywhere}
    .dl-card .dl-msg,.dl-card .dl-inp{color:#edece7;font-size:clamp(15px,1.1vw,19px);font-weight:400;line-height:1.55;white-space:pre-wrap;tab-size:4}
    .dl-card .dl-list{max-height:52vh;gap:4px}.dl-card .dl-th{position:sticky;top:0;background:#262520;z-index:1;font-size:13px;font-weight:600;color:#d9d8d3}
    .dl-card .dl-row,.dl-card .dl-th{flex-shrink:0;letter-spacing:normal}
    .dl-card .dl-row{font-size:15px;line-height:1.4;color:#edece7}
    .dl-card .dl-row span,.dl-card .dl-th span{white-space:normal;overflow-wrap:anywhere;overflow:visible;min-width:0}
    .dl-card .dl-row.sel{background:#41403b;color:white;border-left:3px solid #d7d6d1}
    .dl-card .dl-btn{font-size:15px;font-weight:600;border-radius:8px;letter-spacing:normal;height:auto;min-height:44px;padding:10px;overflow-wrap:anywhere}
    .passView .track .lane article{border-radius:12px;background:linear-gradient(165deg,#34332e,#1e1d18);font-size:clamp(13px,1.1vw,20px)}
    .passView .track .lane article.rep{background:linear-gradient(165deg,#373631,#24231e)}
    .passView .track .lane article.milestone{border:1px solid #d8d7d2;background:radial-gradient(ellipse at top,#55544f,#211e21 90%);color:#edece7}
    .passView .track .lane article.paid{border-color:#bcbbb6;opacity:1}.passView .lane article.paid small{color:#d6d5d0}
    .passView .track .lane article.next{box-shadow:inset 0 0 0 2px #e4e3de}
    @media(max-height:690px){.iphone{zoom:.84}.iv-wrap{zoom:.86}.passView .track .passHead strong{font-size:30px}}
    @media(max-width:940px){.iv-wrap{zoom:.82}.pg-hv .pg-home{display:block;overflow:auto}.pg-hv .pg-hero{margin:12px 0 24px}.s24 .s24-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.pg-hv .pg-news-row{padding:0}.passView .passHead>div:last-child{width:49%;font-size:11px}.track .lane b{font-size:9px}}
    `;
    theme.textContent+=` 
:host{--jade:#e2d9bd;--paper:#f5f2ea;--ink:#191917;--rim:#ffffff20}
*,button,input,textarea,select{font-family:"Inter","Segoe UI Variable Text","Segoe UI",sans-serif!important;text-shadow:none!important}
button{box-shadow:none!important}
.pg-hv,.pg-hv:not(.passView),.pg-hv.passView{background:#191918!important;color:#eeeae1}
.pg-hv .pg-top,.pg-hv .pg-bot{background:#191918!important;border-color:#393937}
.pg-hv .pg-nav .pg-nb{font-size:clamp(12px,1vw,17px);color:#aaa9a1;font-weight:500;letter-spacing:0}
.pg-hv .pg-nav .pg-nb.on{background:none;color:#fff;border-bottom:2px solid #e4dabe;border-radius:0}
.pg-hv .pg-tr{display:none}.pg-hv .pg-tl{width:100%}.pg-hv .pg-nav{justify-content:space-between;flex:1}
.pg-hv .pg-logo{filter:grayscale(1)}
.personal{width:92%;margin:auto;display:grid;grid-template-columns:1fr 1fr;gap:6%;align-items:center}
.personal h1,.seasonBanner h1{font-size:clamp(30px,4vw,70px);font-weight:600;letter-spacing:-.04em;line-height:1.08;overflow-wrap:anywhere;margin:16px 0}
.personal p,.personal small,.seasonBanner small{color:#c6c2b8;font-size:14px;line-height:1.8}
.personal button{border:0;cursor:pointer;font-size:16px;color:#191918;background:#ebe6da;margin-top:30px;padding:14px 22px;border-radius:5px}
.personal .seasonLink,.passView .track .seasonBanner{display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;color:white;background:linear-gradient(0deg,#151410ef,transparent 90%),url("${asset('bg-winter.webp')}") center 35%/cover;filter:saturate(.48);height:55vh;width:100%;margin:0;padding:32px;text-align:left}
.personal .seasonLink b{font-size:clamp(30px,3vw,54px);margin:7px 0 15px}
.pg-hv.passView .pg-body .track{display:flex;flex-direction:column;gap:16px;padding:0;width:100%;height:auto;min-height:0;background:none}
.passView .track .seasonBanner{height:clamp(130px,25vh,320px);flex-direction:row;align-items:flex-end;justify-content:space-between;background-position:50% 36%;padding:22px 30px;border-radius:6px}
.seasonBanner h1{margin:4px 0}.seasonBanner progress{display:block;width:24vw;height:8px;margin:9px 0;accent-color:#ede4cf}
.pg-hv .track .steps.prizes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;height:auto;margin:0;padding:0;background:none}
.steps.prizes:before,.steps.prizes:after{display:none}
.prizes article{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;background:#252523;border-radius:6px;border:1px solid #ffffff0f;padding:clamp(9px,1.1vw,22px)}
.prizes article.upcoming{border-color:#e4d9ba}
.prizes article small,.prizes article em{font-size:12px;font-style:normal;color:#b9b6ab;letter-spacing:.04em}
.prizes article.earned em{color:#adc899}
.prizes .giftArt{height:clamp(64px,14vh,200px);width:100%;margin:6px auto}
.prizes article b{font-size:clamp(13px,1.15vw,20px);line-height:1.25;min-height:2.5em;color:#faf8f3}
.passView .track .steps.prizes article span{display:block;width:auto;height:auto;background:none;border:0;border-radius:0;color:#d4cfc5;font-size:clamp(12px,1vw,17px);font-weight:400}
.track .pager{min-height:40px}.deliveryHint{font-size:14px;line-height:1.6;color:#bdb9ac;margin:16px 0}
.iv-wrap{width:min(96vw,1100px);height:min(90vh,740px);gap:1px;background:#41413d;border:1px solid #474741;border-radius:10px;overflow:hidden;zoom:1!important}
.iv-wrap .iv-left,.iv-wrap .iv-right{padding:clamp(12px,2vw,30px);display:flex;flex-direction:column;justify-content:flex-start;background:#1f1f1d;border:none;border-radius:0;width:auto;min-height:0}
.iv-wrap .iv-left{width:27%;background:#252523}.iv-wrap .iv-right{flex:1;min-width:0;position:relative}
.iv-wrap .iv-hdr,.kitTitle{font-size:clamp(17px,1.6vw,25px);font-weight:600;text-align:left;color:#f5f0e5;height:auto;margin:0 0 16px;line-height:1.3}
.kit{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);gap:6px;flex:1;min-height:0}
.kit .ak-cell{width:100%;height:auto;min-height:0;background:#2e2e2b;color:#b7b4ab;font-size:13px;border:1px solid #ffffff0e}
.kitHint{margin-top:16px;font-size:13px;line-height:1.45;color:#c5c2b9;overflow-wrap:anywhere}
.iv-wrap .iv-grid{display:grid;grid-template-rows:repeat(5,minmax(0,1fr));grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;flex:1;min-height:0}
.iv-wrap .iv-cell{width:100%;height:auto;min-height:0;background:#282826;border:1px solid #ffffff08;border-radius:5px;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#817e74;overflow:hidden}
.iv-wrap .iv-cell.locked{background:#1b1b19}.iv-wrap .iv-cell.filled{background:#353532;color:white}
.iv-wrap .iv-cell.filled:hover,.iv-wrap .iv-cell.sel{background:#494840;border-color:#e6dec6}
.iv-wrap .iv-cell .iv-img-wrap,.iv-wrap .iv-cell .iv-img-svg,.iv-wrap .iv-cell .iv-img{position:static;width:85%;height:64%;object-fit:contain;transform:none}
.iv-wrap .iv-cell .iv-img-wrap .iv-img{height:100%}
.itemName{font-size:12px;line-height:16px;max-width:95%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.iv-wrap .iv-qty{top:3px;right:4px;bottom:auto;background:#181815;color:white;padding:2px 4px}
.iv-wrap .iv-pop{background:#292926;border:1px solid #66635a;border-radius:6px;width:min(290px,85%)}
.iv-wrap .iv-foot{margin-top:12px}.iv-wrap .ft-close,.iv-wrap .ip-btn.blue,.pg-hv .pg-btn-g,.dl-card .dl-btn.ok,.pg-auth .pg-go,.br-card .br-btn{background:#e5dfce!important;color:#24221e!important}
.dl-card,.br-card,.esc-shell,.iv-wrap .sp-box,.s24,.pg-auth .pg-auth-card{background:#21211ffb!important;border-color:#ffffff20!important;box-shadow:none!important}
.dl-card .dl-row.sel{background:#47453e;border-color:#e5dfce}.dl-card .dl-th{background:#252521;color:#d7d4ca}
@media(max-height:620px){.kitHint{display:none}.itemName{font-size:10px}.iv-wrap .iv-left,.iv-wrap .iv-right{padding:10px}.iv-wrap .iv-hdr,.kitTitle{margin-bottom:7px}}

.family,.fs-lv,.s24,.esc-shell,.pg-auth,.pg-hv{--jade:#decfaf;--ink:#1c1c1b;--rim:#ffffff1a;--paper:#f0ede6}
.family,.fs-lv,.s24,.esc-shell{background:#1b1b19!important;color:#f0eee7}
.family section,.family .notice,.family .monogram,.fs-lv .guide,.fs-lv .fs-card,.br-card .br-win,.esc-shell .el-card,.esc-shell .esc-sec,.esc-shell .esc-tabs,.esc-shell .esc-top,.s24 .s24-card,.pg-auth .pg-inp,.s24 .s24-search,.dl-card .dl-inp{background:#2b2b28!important;border-color:#ffffff16!important;border-radius:6px;box-shadow:none}
.family nav .active,.family nav .on,.fs-lv .fs-fbtn.on,.fs-lv .fs-btn-g,.s24 .s24-tab.active,.esc-shell .esc-cta,.pg-auth .pg-atab.on,.pg-hv .pg-btn-o,.iv-wrap .ft-guard.active{color:#22221e!important;background:#e6dfcc!important;border-color:transparent!important}
.fs-lv .fs-fbtn,.s24 .s24-tab,.pg-auth .pg-atab,.iv-wrap .ft-guard,.iv-wrap .pg-arr{color:#d7d4cb;background:#31312e;border-radius:5px;border:0}
.fs-lv .fs-body,.fs-lv .fs-top,.pg-auth .pg-atop,.s24 .s24-top,.s24 .s24-bot{background:transparent!important}
.s24 .s24-card:hover{background:#393933!important;outline:1px solid #d5c9ad}
.s24 .s24-price,.br-card .br-prz b,.fs-lv .fs-chead,.pg-auth .pg-ah{color:#ece5d1!important;font-weight:600}
.s24 .s24-title{font-size:clamp(20px,2vw,34px);font-weight:600;letter-spacing:0}.s24 .s24-name{font-size:15px;line-height:1.35}
.iphone .screen{background:#252523!important}.iphone .hs-widget,.iphone .hs-dock{background:#383833!important;box-shadow:none}.iphone .hs-ico,.iphone .dk-ico{filter:saturate(.38);box-shadow:none}
.pg-auth{background:linear-gradient(90deg,#181817 28%,#18181772 100%),url("${asset('city.png')}") center/cover!important;background-blend-mode:normal,luminosity!important;background-color:#393836!important}
.pg-auth .pg-asub{font-size:15px;color:#c9c6bb}.pg-auth .pg-ah{letter-spacing:-.02em}
.iv-wrap .ft-close,.iv-wrap .ft-guard,.iv-wrap .pg-arr{min-height:32px}.iv-wrap .ft-pager{font-size:14px}
.iv-wrap .iv-cell .iv-img-svg svg{width:100%;height:100%}.iv-wrap .iv-cell .iv-qty{font-size:12px}
.iv-wrap .iv-pop .ip-btn.red{background:#553733;color:#ffd9d1}
.fs-lv .fs-btn-g:disabled,.track .pager button:disabled{opacity:.42}
.passView .track .steps.prizes article b{white-space:normal;overflow-wrap:anywhere}
.pg-hv.passView .pg-body{justify-content:flex-start;overflow-y:auto!important;scroll-behavior:auto}.pg-hv.passView .pg-body>.passList{height:auto!important;max-height:none!important;overflow:visible!important;flex-shrink:0;min-height:100%}.passList .pg-subnav{margin-top:24px}.passView .track .seasonBanner{background-position:center 19%}.pg-hv.passView .pg-body .track .steps.prizes{padding-right:1px}.prizes .giftArt svg{display:block}.pg-hv .pg-bot button{color:#d0cdc3}.iv-wrap .iv-grid .iv-cell .iv-img-svg{display:flex;align-items:center;justify-content:center}.iv-wrap .iv-grid .iv-cell .iv-img-svg svg{max-height:100%}.pg-hv .pg-qlist.passList{scrollbar-gutter:stable}.s24 .s24-card,.pg-auth .pg-form,.dl-card{font-weight:400} .iv-wrap .iv-left,.iv-wrap .iv-right{box-shadow:none}.iv-wrap .iv-cell .itemName{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal;line-height:1.15;overflow-wrap:anywhere;max-height:2.3em;font-weight:500}.iv-wrap .iv-cell .iv-img-svg,.iv-wrap .iv-cell .iv-img-wrap{height:56%}.iv-wrap .iv-cell{gap:3px}.kit .ak-cell span{overflow-wrap:anywhere}.pg-auth .pg-atab.on{border-radius:0 0 5px 5px}`; theme.textContent+=`"\n.personal .seasonLink,.passView .track .seasonBanner{background-position:center 55%;filter:none;background-image:linear-gradient(0deg,#0c131ff0,transparent 90%),url(\"${asset('bg-winter.webp')}\")}\n.pg-hv .pg-nav .pg-nb{padding-inline:7px}.journal{width:min(94%,1060px);margin:auto}.journalTop{display:flex;align-items:center;justify-content:space-between;margin-bottom:26px}.journalTop small{color:#abaea9}.journalTop h1{font-size:clamp(23px,3vw,42px);font-weight:550;margin-top:8px}.journal .journalList{margin:0;width:100%;max-width:none;overflow:visible}.journalList .pg-qrow{background:#262624;border-bottom:1px solid #ffffff14;padding:18px;gap:12px;flex-wrap:wrap}.journalList .pg-qleft{flex:1;min-width:190px}.journalList .pg-qrew{display:flex;gap:12px;align-items:center;color:#ddd9cc;flex-wrap:wrap;font-size:13px}.journalList .pg-qrew strong{color:#cbddbb}\n.iv-wrap .iv-left{width:34%;padding-inline:14px}.iv-left .kitTitle{overflow-wrap:anywhere;font-size:clamp(14px,1.45vw,22px)}.kitBody{flex:1;min-height:0;display:grid;grid-template-columns:24% 52% 24%;align-items:stretch}.equipment{display:grid;grid-template-rows:repeat(4,1fr);gap:10px;align-items:center}.equipment .ak-cell{width:100%;height:auto;aspect-ratio:1/1;font-size:clamp(10px,1vw,13px);background:#31312f;color:#c5c4ba;overflow:hidden}.equipment .ak-cell span{overflow-wrap:anywhere}.avatar{display:flex;align-items:center;justify-content:center;min-height:0;position:relative;background:radial-gradient(ellipse,#42413c,transparent 70%)}.avatar img{width:100%;height:100%;position:absolute;object-fit:contain;image-rendering:auto}.avatar span{font-size:13px;color:#d4d1c6}.iv-left .kitHint{line-height:1.75}.passView .track .pager{justify-content:flex-end;gap:12px}\n"`;theme.textContent+=`.iv-wrap .inf-box{width:min(410px,94vw);max-height:88vh;overflow-y:auto;padding:20px}.iv-wrap .inf-rows>div{display:flex;justify-content:space-between;gap:12px;padding:7px 0;font-size:14px;color:#c6c3b9}.iv-wrap .inf-rows b{text-align:right;color:#f2efe8}.iv-wrap .inf-art{height:92px}.iv-wrap .inf-img-svg{height:100%;width:100%}.iv-wrap .iv-hdr button{width:auto;padding:5px 12px}.iv-wrap .inf-name{overflow-wrap:anywhere}`;root.appendChild(theme);
  }
  function render() {
    if (!state.open) return;
    if (state.mode === 'NevadaMenu') renderArizonaVHub();
    else if (state.mode === 'Tablet') { if (state.tab === 'lvmap') renderFullScreenLvMap(); else renderFamily(); }
    else if (state.mode === 'Shop24') renderShop24();
    else if (state.mode === 'NevadaPhone') renderPhone();
    else if (state.mode === 'NevadaEsc') renderEsc();
    else if (state.mode === 'NevadaInv') renderInv();
    else if (state.mode === 'NevadaAuth') renderAuth();
    else if (state.mode === 'NevadaBattleResults') renderBattleResults();
    else if (state.mode === 'NevadaDialog') renderDialog();
    paintSparks();
    state.slideIn = false;
  }

  document.body.appendChild(host);
  console.log('[NevadaCEF] fammenu.js loaded (Sparks)');

  window.addEventListener('keydown', (e) => {
    const active=root.activeElement||document.activeElement; const tag=(active&&active.tagName)||'';
    const inInput = tag === 'INPUT' || tag === 'TEXTAREA';
    if (state.open && state.mode === 'NevadaBattleResults' && e.key === 'Escape') {
      e.preventDefault(); send('nvbres', 'close'); hide(); return;
    }
    if (state.open && state.mode === 'NevadaDialog') {
      if (e.key === 'Escape') {
        e.preventDefault();
      if(!state.dlg.sent) { state.dlg.sent=true; send("nvdlg","resp"+state.dlg.serial+"|0|"+(state.dlg.selRow||0)+"|"); }

        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (typeof window.__nvDlgNav === 'function') window.__nvDlgNav(1);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (typeof window.__nvDlgNav === 'function') window.__nvDlgNav(-1);
        return;
      }
      if (e.key === 'Enter' && !inInput) {
        e.preventDefault();
        if (typeof window.__nvDlgEnter === 'function') window.__nvDlgEnter();
        return;
      }
    }
    if (state.open && !inInput && e.key === 'Backspace' && !e.repeat) { const btn=root.querySelector('[data-hclose],[data-shop=close]'); if(btn){ e.preventDefault(); btn.click(); return; } } 
    if (state.open && state.mode!=='NevadaAuth' && e.key === 'Escape') {
      e.preventDefault();
      if (state.bankModal) { state.bankModal = false; render(); return; }
      if(state.mode==='Tablet'&&state.tab!=='main'){state.tab='main';render();return;}
      if (state.mode === 'Shop24') { shop24Close(); return; }
      const pfx = state.mode === 'NevadaMenu' ? 'nvmm' : state.mode === 'NevadaPhone' ? 'nvphone' : state.mode === 'NevadaEsc' ? 'nvesc' : state.mode === 'NevadaInv' ? 'nvinv' : 'nvfam';
      send(pfx, 'close');
      hide();
      return;
    }
    if (!state.open && !inInput && e.key === 'ArrowUp') {
      send('nvphone', 'open');
    }
  });

  const prevExecute = (window.executeEvent && !window.executeEvent.__nvStub) ? window.executeEvent : null;
  window.executeEvent = function (name, payload) {
    try {
      if (name === 'event.setActiveView') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const v = Array.isArray(parsed) ? parsed[0] : parsed;
        if (v === 'Auth') {
          show('NevadaAuth');
          return;
        }
        if (v === 'Family' || v === 'Tablet' || v === 'NevadaMenu' || v === 'Shop24' || v === 'NevadaPhone' || v === 'NevadaEsc' || v === 'NevadaInv' || v === 'NevadaDialog' || v === 'NevadaBattleResults' || v === 'NevadaAuth') {
          show(v, v === 'Family' || v === 'Tablet' ? (state.pendingFamTab || 'main') : undefined);
          state.pendingFamTab = null;
          return;
        }
        if (state.open) hide();
      } else if (name === 'event.familyMenu.initializeMainInfo') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') {
          if(d.roster){if(state.open&&state.mode==='Tablet'&&state.tab==='members'){Object.assign(state.fam,d);render()}return;}
          if(Array.isArray(d.privateOrgs)){
            state.fam.privateOrgs=d.privateOrgs.filter(r=>Array.isArray(r)&&Number.isInteger(+r[0])&&+r[0]>=0).slice(0,2);
            state.fam.privateActive=Number(d.privateActive);
            if(state.open && state.mode==='Tablet' && state.tab==='private')render();
            return;
          }
          if(d.detail){Object.assign(state.fam,d);if(state.open && state.mode==='Tablet' && state.tab==='private')render();return;}
          if(d.offer){if(!state.fam.offers)state.fam.offers=[];state.fam.offers.push(d.offer);return;}
          state.fam = {...d}; state.members=[]; state.famNames={}; state.bankModal=false;
          state.pendingFamTab = ['main','lvmap','members','shop','flat','private','main'][d.tab]||'main';
          if (state.open && state.mode === 'Tablet') { state.tab = state.pendingFamTab; render(); }
        }
        return;
      } else if (name === 'event.familyMenu.initializeMembers') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const part=Array.isArray(parsed?.[0])?parsed[0]:parsed;
        if(Array.isArray(part)) state.members=part.length?[...state.members,...part]:[];
        if (state.open && state.mode === 'Tablet') render();
        return;
      } else if(name==='event.familyMenu.zoneBounds'){
        const v=typeof payload==='string'?JSON.parse(payload):payload, d=Array.isArray(v)?v[0]:v;
        if(!d || typeof d.data!=='string' || d.data.length>1500 || !Number.isInteger(d.offset) || d.offset<0 || d.offset>=156)return;
        if(!state.zoneBounds) state.zoneBounds=BASE_ZONE_BOUNDS.slice();
        d.data.split(',').slice(0,156-d.offset).forEach((raw,i)=>{
          const fields=raw.split(':');
          if(fields.length!==4 || fields.some(n=>!n.trim()))return;
          const b=fields.map(Number);
          if(b.every(n=>Number.isFinite(n)&&Math.abs(n)<=6000)&&b[2]>b[0]&&b[3]>b[1])state.zoneBounds[d.offset+i]=b;
        });
        refreshGeoMap();
        return;
      } else if (name === 'event.familyMenu.initializeZones') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d.data === 'string') {
          const off = Number(d.offset ?? 0); if (!Number.isInteger(off) || off < 0 || off >= 156) return;
          d.data.split(',').forEach((entry, idx) => {
            if (!entry || off + idx >= 156) return;
            const parts = entry.split(':');
            state.zones[off + idx] = {
              owner: parseInt(parts[0], 10),
              color: /^#?[a-f0-9]{6}$/i.test(parts[1] || '') ? parts[1].replace('#','') : 'FFFFFF',
              att: parts[2] === '1' ? 1 : 0,
            };
          });
          refreshGeoMap();
        }
        return;
      } else if (name === 'event.nevadaMenu.initialize') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') {
          if(d.cycle){state.bufferedPass=d;return}
          if(d.activeTask){
            const dest=state.bufferedPass||state.mm;
            dest.tasks=[...(dest.tasks||[]).filter(t=>t[0]!==d.activeTask[0]),d.activeTask];
            if(state.bufferedPass)return;
          } else if(d.cycleEnd){
            if(!state.bufferedPass)return;
            state.mm={...state.mm,...state.bufferedPass}; state.bufferedPass=null;
            if(!['journal','quests','home','ach'].includes(state.tab))return;
          } else if(d.showPass) state.tab='quests'; else if(d.showJournal) state.tab='journal';
          else state.mm={...state.mm,...d};
          if(state.open && state.mode==='NevadaMenu'){
            const scroll = root.querySelector('.pg-body')?.scrollTop||0;
            const inner = root.querySelector('.passList')?.scrollTop||0;
            render();
            if(root.querySelector('.pg-body')) root.querySelector('.pg-body').scrollTop=scroll;
            if(root.querySelector('.passList')) root.querySelector('.passList').scrollTop=inner;
          }
        }
        return;
      } else if (name === 'event.shop24.initialize') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        shop24ApplyState(d, true);
        return;
      } else if (name === 'event.shop24.updateMoney') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        shop24ApplyState(d, false);
        return;
      } else if (name === 'event.nvDialog.init') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') {
          state.dlg = { serial: Number(d.serial)||0, id: d.id, style: d.style || 0, title: d.title || '', b1: d.b1 || 'Принять', b2: d.b2 || '', body: '', selRow: 0, input: '' };
        }
        return;
      } else if (name === 'event.nvDialog.chunk') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d.d === 'string') {
          state.dlg.body += d.d.replace(/\r/g,'');
          if (state.open && state.mode === 'NevadaDialog') render();
        }
        return;
      } else if (name === 'event.nvInv.init') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') {
          state.inv = { ...state.inv, ...d }; state.gearInfo=null;state.invSel=null; state.invInfo=state.invSplit=false;
          state.invItems = {};
          if (state.open && state.mode === 'NevadaInv') render();
        }
        return;
      } else if (name === 'event.nvInv.aks') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        state.invAks = Array.isArray(parsed) ? (Array.isArray(parsed[0]) ? parsed[0] : parsed) : state.invAks;
        if (state.open && state.mode === 'NevadaInv') render();
        return;
      } else if (name === 'event.nvInv.guards') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        state.invGuards = Array.isArray(parsed) ? (Array.isArray(parsed[0]) ? parsed[0] : parsed) : [];
        if (state.open && state.mode === 'NevadaInv') render();
        return;
      } else if (name === 'event.nvInv.items') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const msg = Array.isArray(parsed) ? parsed[0] : parsed;
        if (msg && Number(msg.p)===Number(state.inv.page) && Array.isArray(msg.d)) {
          msg.d.forEach((it) => { if (it && typeof it.s === 'number') state.invItems[it.s] = it; });
          if (state.open && state.mode === 'NevadaInv') render();
        }
        return;
      } else if (name === 'event.escMenu.initialize') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') { state.esc = { ...state.esc, ...d }; if (state.open && state.mode === 'NevadaEsc') render(); }
        return;
      } else if (name === 'event.phone.initialize') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') { state.phone = { ...state.phone, ...d }; if (state.open && state.mode === 'NevadaPhone') render(); }
        return;
      } else if (name === 'event.phone.extra') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') { state.phoneExtra = { ...state.phoneExtra, ...d }; if (state.open && state.mode === 'NevadaPhone') render(); }
        return;
      } else if (name === 'event.familyMenu.initializeFamNames') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') { state.famNames = { ...state.famNames, ...d }; if (state.open && state.mode === 'Tablet') render(); }
        return;
      } else if (name === 'event.auth.initializeServerInformation') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        const nextUser = d && d.username ? String(d.username) : state.auth.username;
        const changed = nextUser !== state.auth.username;
        state.auth.username = nextUser;
        if (changed && state.open && state.mode === 'NevadaAuth') render();
        return;
      } else if (name === 'event.auth.initializeCharacterEditor') {
        const changed = state.auth.mode !== 'reg';
        state.auth.mode = 'reg';
        if (!state.open) show('NevadaAuth');
        else if (changed && state.mode === 'NevadaAuth') render();
        return;
      } else if (name === 'event.auth.initializeLogin') {
        const changed = state.auth.mode !== 'login';
        state.auth.mode = 'login';
        if (!state.open) show('NevadaAuth');
        else if (changed && state.mode === 'NevadaAuth') render();
        return;
      } else if(name==='event.nvGhettoHud.update'){
        const v=typeof payload==='string'?JSON.parse(payload):payload, d=Array.isArray(v)?v[0]:v;
        if(d && typeof d==='object')renderGhettoHud(d);
        return;
      } else if(name==='event.nvGhettoHud.hide'){
        ghHost.hidden=true;
        return;
      } else if (name === 'event.nvBattleHud.update') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') updateNvBattleHud(d);
        return;
      } else if (name === 'event.nvBattleHud.hide') {
        bhHost.style.display = 'none';
        return;
      } else if (name === 'event.nvFamWarHud.update') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') updateNvFamWarHud(d);
        return;
      } else if (name === 'event.nvFamWarHud.hide') {
        fwHost.style.display = 'none';
        return;
      } else if (name === 'event.nvBattleRes.init') {
        const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const d = Array.isArray(parsed) ? parsed[0] : parsed;
        if (d && typeof d === 'object') { state.battleRes = d; if (state.open && state.mode === 'NevadaBattleResults') render(); }
        return;
      } else if (name === 'event.familyMenu.initializeNavigation' || name === 'event.familyMenu.initializeManagement') {
        return;
      }
    } catch (err) { console.error('[NevadaCEF] executeEvent error:', name, err && err.message ? err.message : err); }
    if (typeof prevExecute === 'function') return prevExecute.apply(this, arguments);
  };
  // --- Live CEF Battle HUD (ПРИТОН & НЕФТЕВЫШКИ with light-yellow TRB) ---
  const bhHost = document.createElement('div');
  bhHost.id = 'nevada-battle-hud';
  bhHost.style.cssText = 'position:fixed;left:18px;top:52%;transform:translateY(-50%);z-index:8000;pointer-events:none;user-select:none;display:none';
  document.body.appendChild(bhHost);
  const bhRoot = bhHost.attachShadow({ mode: 'open' });
  const bhClockSvg = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6 3.5 2.1-.8 1.3L11 13.4V6h2v6.6z"/></svg>';
  const bhSkullSvg = '<svg viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8c0 2.7 1.3 5 3.4 6.5V19a2 2 0 0 0 2 2h5.2a2 2 0 0 0 2-2v-2.5A7.9 7.9 0 0 0 20 10a8 8 0 0 0-8-8zm-3 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>';
  const bhUsersSvg = '<svg viewBox="0 0 24 24"><path d="M16 11a3 3 0 1 0-2.8-4A3.9 3.9 0 0 1 14 10c0 .4 0 .7-.1 1H16zm-7 0a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm0 2c-3 0-7 1.5-7 4.5V20h14v-2.5C16 14.5 12 13 9 13zm7.5.2c1.6.9 3.5 2.2 3.5 4.3V20h3v-2.5c0-2.2-3.2-3.7-6.5-4.3z"/></svg>';
  const BH_GANGS = [
    ['Rifa', '#6366F1', 'rgba(79,70,229,0.34)'],
    ['Night Wolves', '#D6D6D6', 'rgba(128,128,128,0.60)'],
    ['Aztec', '#22D3EE', 'rgba(6,182,212,0.34)'],
    ['Vagos', '#FACC15', 'rgba(234,179,8,0.34)'],
    ['Ballas', '#E879F9', 'rgba(192,38,211,0.34)'],
    ['Grove', '#22C55E', 'rgba(22,163,74,0.34)'],
  ];
  const BH_MAFIAS = [
    ['RM', '#7697D9', 'rgba(118,151,217,0.36)'],
    ['Yakuza', '#DC2626', 'rgba(150,2,2,0.44)'],
    ['LCN', '#C85A91', 'rgba(153,51,102,0.40)'],
    ['Warlock', '#D96B2B', 'rgba(186,84,29,0.40)'],
    ['TRB', '#FDE047', 'rgba(250,204,21,0.34)'],
  ];
  function updateNvBattleHud(d) {
    const isOil = Number(d.t) === 2;
    const defs = isOil ? BH_MAFIAS : BH_GANGS;
    const rows = Array.isArray(d.r) ? d.r : [];
    bhHost.style.display = 'block';
    bhRoot.innerHTML = `<style>
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .bcard{font-variant-numeric:tabular-nums;width:248px;background:#27292E;border-radius:10px;overflow:hidden;box-shadow:0 16px 38px rgba(0,0,0,0.58);border:1px solid rgba(255,255,255,0.06)}
      .bhead{height:44px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;background:#222429;border-bottom:1px solid rgba(255,255,255,0.05)}
      .bhead-t{font-size:18px;font-weight:900;letter-spacing:.03em;color:#fff;text-transform:uppercase}
      .bclock{display:inline-flex;align-items:center;gap:5px;background:#3b3a35;border-radius:5px;padding:3px 7px;font-size:12px;font-weight:800;color:#F1F5F9;font-variant-numeric:tabular-nums}
      .bclock svg{width:12px;height:12px;fill:#edece7}
      .brow{height:38px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(0,0,0,0.16)}
      .brow:last-child{border-bottom:none}
      .bname{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14.5px;font-weight:800}
      .bstats{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
      .bstat{display:inline-flex;align-items:center;gap:4px}
      .bstat svg{width:15px;height:15px;fill:#afaea9}
    </style>
    <div class="bcard">
      <div class="bhead">
        <span class="bhead-t">${isOil ? 'НЕФТЕВЫШКИ' : 'ПРИТОН'}</span>
        <span class="bclock">${bhClockSvg}${esc(d.tm || '00:00')}</span>
      </div>
      <div class="brows">
        ${defs.map((def, i) => {
          const rv = rows[i] || [0, 0, 0];
          const k = rv[2] ? 'X' : (Number(rv[0]) || 0);
          const o = Number(rv[1]) || 0;
          return `<div class="brow" style="background:linear-gradient(90deg,${def[2]} 0%,#27292E 68%)">
            <span class="bname" style="color:${def[1]}">${def[0]}</span>
            <div class="bstats">
              <span class="bstat">${k} ${bhSkullSvg}</span>
              <span class="bstat">${o} ${bhUsersSvg}</span>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  // --- Live CEF FamWar HUD (LV Family Territory Capture) ---
  const fwHost = document.createElement('div');
  fwHost.id = 'nevada-famwar-hud';
  fwHost.style.cssText = 'position:fixed;left:18px;top:52%;transform:translateY(-50%);z-index:8001;pointer-events:none;user-select:none;display:none';
  document.body.appendChild(fwHost);
  const fwRoot = fwHost.attachShadow({ mode: 'open' });
  function updateNvFamWarHud(d) {
    fwHost.style.display = 'block';
    const zoneNum = Number(d.z);
    const title = isNaN(zoneNum) ? 'ФАМВАР' : `ФАМВАР • №${zoneNum}`;
    const an = esc(d.an || 'Атака');
    const dn = esc(d.dn || 'Защита');
    const ak = Number(d.ak) || 0;
    const ao = Number(d.ao) || 0;
    const dk = Number(d.dk) || 0;
    const dOn = Number(d.do) || 0;
    fwRoot.innerHTML = `<style>
      *{box-sizing:border-box;margin:0;padding:0;font-family:"Segoe UI",Roboto,Arial,sans-serif}
      .bcard{font-variant-numeric:tabular-nums;width:258px;background:#27292E;border-radius:10px;overflow:hidden;box-shadow:0 16px 38px rgba(0,0,0,0.58);border:1px solid rgba(255,255,255,0.06)}
      .bhead{height:44px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;background:#222429;border-bottom:1px solid rgba(255,255,255,0.05)}
      .bhead-t{font-size:15px;font-weight:900;letter-spacing:.03em;color:#fff;text-transform:uppercase;white-space:nowrap}
      .bclock{display:inline-flex;align-items:center;gap:5px;background:#3b3a35;border-radius:5px;padding:3px 7px;font-size:12px;font-weight:800;color:#F1F5F9;font-variant-numeric:tabular-nums}
      .bclock svg{width:12px;height:12px;fill:#edece7}
      .brow{height:40px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(0,0,0,0.16)}
      .brow:last-child{border-bottom:none}
      .bname{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;font-weight:800;max-width:142px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .bstats{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
      .bstat{display:inline-flex;align-items:center;gap:4px}
      .bstat svg{width:15px;height:15px;fill:#afaea9}
    </style>
    <div class="bcard">
      <div class="bhead">
        <span class="bhead-t">${title}</span>
        <span class="bclock">${bhClockSvg}${esc(d.tm || '00:00')}</span>
      </div>
      <div class="brows">
        <div class="brow" style="background:linear-gradient(90deg,rgba(239,68,68,0.34) 0%,#27292E 68%)">
          <span class="bname" style="color:#F87171">${an}</span>
          <div class="bstats">
            <span class="bstat">${ak} ${bhSkullSvg}</span>
            <span class="bstat">${ao} ${bhUsersSvg}</span>
          </div>
        </div>
        <div class="brow" style="background:linear-gradient(90deg,rgba(34,197,94,0.34) 0%,#27292E 68%)">
          <span class="bname" style="color:#4ADE80">${dn}</span>
          <div class="bstats">
            <span class="bstat">${dk} ${bhSkullSvg}</span>
            <span class="bstat">${dOn} ${bhUsersSvg}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  const ghHost = document.createElement('div');
  ghHost.id='nevada-ghetto-hud'; ghHost.hidden=true;
  ghHost.style.cssText='position:fixed;left:18px;top:52%;transform:translateY(-50%);z-index:8002;pointer-events:none;user-select:none';
  const gh=ghHost.attachShadow({mode:'open'});
  gh.innerHTML=`<style>*{box-sizing:border-box}section{width:clamp(195px,17vw,275px);border:1px solid #ffffff24;background:#25262beb;border-radius:8px;overflow:hidden;color:#f8fafc;font:700 14px/1.3 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums}header,article{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px}header{background:#18191ed9}strong{font-size:15px;letter-spacing:.04em}time,b{flex:none}time{font-size:12px;color:#e3dee0}article{border-left:3px solid #bd7776}article:last-child{border-color:#82a8ca}span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}b{font-size:17px}</style>
  <section><header><strong></strong><time></time></header><article><span></span><b></b></article><article><span></span><b></b></article></section>`;
  document.body.appendChild(ghHost);
  const ghParts=Array.from(gh.querySelectorAll('strong,time,span,b'));
  function renderGhettoHud(d){
    const score=n=>String(Number.isFinite(+n)?Math.max(0,Math.floor(+n)):0);
    const values=[String(d.title||'КАПТ').slice(0,48),String(d.tm||'00:00').slice(0,10),String(d.a||'—').slice(0,64),score(d.ac),String(d.d||'—').slice(0,64),score(d.dc)];
    values.forEach((value,i)=>{if(ghParts[i].textContent!==value)ghParts[i].textContent=value;});
    ghHost.hidden=false;
  }
  if (Array.isArray(window.__nvEarlyEvents) && window.__nvEarlyEvents.length) {
    const queued = window.__nvEarlyEvents.splice(0, window.__nvEarlyEvents.length);
    for (const item of queued) {
      try { if (Array.isArray(item)) window.executeEvent(item[0], item[1]); } catch (_) {}
    }
  }
  window.NevadaShop24Protocol = 2;
  try { send('nvauth', 'ready'); } catch (_) {}
  setTimeout(() => { if (!state.open) try { send('nvauth', 'ready'); } catch (_) {} }, 500);


})();
