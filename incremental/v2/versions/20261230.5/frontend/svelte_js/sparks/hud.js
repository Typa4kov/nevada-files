(() => {
'use strict';
// SPARKS-HUD-V3
const api = window.cef;
if (!api || document.getElementById('sparks-overlay')) return;
const src = (document.currentScript && document.currentScript.src) || location.href;
const asset = (rel) => {
  try { return new URL(rel, src).href; }
  catch (_) { return rel; }
};

const css = document.createElement('style');
css.textContent = 'html.sparks-live .arizona-hud__player-info,html.sparks-live .vice-city-hud{display:none!important}';
document.head.appendChild(css);

const host = document.createElement('div');
host.id = 'sparks-overlay';
host.style.cssText = 'position:fixed;inset:0;pointer-events:none;user-select:none;z-index:5';
const root = host.attachShadow({ mode: 'open' });

const WEAPON_ICON = {
  0: 'fist', 1: 'bassknuckle', 2: 'golfclub', 3: 'nitestick', 4: 'knife',
  5: 'bat', 6: 'shovel', 7: 'poolstick', 8: 'katana', 9: 'chainsaw',
  10: 'dildo', 11: 'dildo2', 12: 'vibrator', 13: 'vibrator2', 14: 'flowera',
  15: 'cane', 16: 'grenade', 17: 'teargas', 18: 'molotov',
  22: 'colt45', 23: 'silenced', 24: 'deagle', 25: 'shotgun', 26: 'sawnoff',
  27: 'shotgspa', 28: 'uzi', 29: 'mp5', 30: 'ak47', 31: 'm4',
  32: 'tec9', 33: 'cuntgun', 34: 'sniper', 35: 'rocketlauncher', 36: 'heatseek',
  37: 'flame', 38: 'minigun', 39: 'satchel', 40: 'bomb', 41: 'spraycan',
  42: 'fireex', 43: 'camera', 44: 'nvgoggles', 45: 'irgoggles', 46: 'parachute'
};
const iconUrl = (id) => asset('../assets/weapon_icon_' + (WEAPON_ICON[id] || 'fist') + '.png');

const RU_MONTHS = [
  'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня',
  'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'
];

// [minX, minY, maxX, maxY, city, districtRu]
const ZONES = [
  // Key custom Nevada locations first
  [2095, -1795, 2295, -1590, 'Los Santos', 'Центр Гетто'],
  [1090, -1530, 1170, -1410, 'Los Santos', 'Центральный рынок'],
  // Los Santos
  [2220, -1855, 2635, -1620, 'Los Santos', 'Гэнтон'],
  [1812, -1855, 2220, -1600, 'Los Santos', 'Айдлвуд'],
  [1996, -1450, 2285, -1100, 'Los Santos', 'Джефферсон'],
  [2285, -1450, 2810, -1100, 'Los Santos', 'Восточный Лос-Сантос'],
  [2635, -1950, 2900, -1450, 'Los Santos', 'Плайя-дель-Севиль'],
  [1996, -1100, 2810, -850, 'Los Santos', 'Лас-Колинас'],
  [1400, -1855, 1812, -1575, 'Los Santos', 'Першинг-Сквер'],
  [1050, -1855, 1400, -1575, 'Los Santos', 'Коммерция'],
  [650, -1750, 1050, -1350, 'Los Santos', 'Маркет'],
  [1050, -1350, 1812, -1000, 'Los Santos', 'Центр города'],
  [550, -1100, 1450, -750, 'Los Santos', 'Вайнвуд'],
  [100, -1450, 650, -1050, 'Los Santos', 'Родео'],
  [100, -2100, 750, -1650, 'Los Santos', 'Санта-Мария'],
  [750, -2150, 1400, -1855, 'Los Santos', 'Верона-Бич'],
  [1400, -2750, 2200, -2150, 'Los Santos', 'Аэропорт ЛС'],
  [2200, -2750, 2900, -2000, 'Los Santos', 'Доки'],
  // Las Venturas
  [1450, 1850, 1850, 2400, 'Las Venturas', 'Редсандс Восток'],
  [1150, 1850, 1450, 2400, 'Las Venturas', 'Редсандс Запад'],
  [1850, 1000, 2350, 2350, 'Las Venturas', 'Стрип'],
  [1200, 1100, 1850, 1850, 'Las Venturas', 'Аэропорт ЛВ'],
  [2350, 1100, 2900, 2350, 'Las Venturas', 'Старый Стрип'],
  [1000, 600, 1850, 1100, 'Las Venturas', 'Рокшор Запад'],
  [1850, 600, 2900, 1100, 'Las Venturas', 'Рокшор Восток'],
  [1000, 2400, 2900, 2900, 'Las Venturas', 'Прикл-Пайн'],
  // San Fierro
  [-2000, -300, -1100, 200, 'San Fierro', 'Аэропорт СФ'],
  [-2100, 200, -1500, 800, 'San Fierro', 'Центр'],
  [-2450, 200, -2100, 800, 'San Fierro', 'Чайнатаун'],
  [-2750, 200, -2450, 800, 'San Fierro', 'Квинс'],
  [-2800, 800, -2100, 1500, 'San Fierro', 'Парадизо'],
  [-2100, 800, -1500, 1500, 'San Fierro', 'Финансовый р-н'],
  [-2800, -600, -2100, 200, 'San Fierro', 'Гарсия'],
  [-2100, -800, -1400, -300, 'San Fierro', 'Доэрти'],
  // Counties
  [-300, 950, 50, 1280, 'Bone County', 'Форт-Карсон'],
  [-300, 2200, 600, 2750, 'Bone County', 'Заброш. аэродром'],
  [1100, -600, 1500, -100, 'Red County', 'Монтгомери'],
  [2100, -250, 2600, 250, 'Red County', 'Паломино-Крик'],
  [100, -350, 450, 150, 'Red County', 'Блуберри'],
  [500, -700, 950, -350, 'Red County', 'Диллимор'],
];

function getCityDistrict(x, y) {
  for (let i = 0; i < ZONES.length; i += 1) {
    const z = ZONES[i];
    if (x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]) {
      return { city: z[4], dist: z[5] };
    }
  }
  if (x > 600 && y > 500) return { city: 'Las Venturas', dist: 'Округ ЛВ' };
  if (x < -1100 && y > -1100 && y < 1600) return { city: 'San Fierro', dist: 'Округ СФ' };
  if (x > -200 && y < -700) return { city: 'Los Santos', dist: 'Округ ЛС' };
  if (x < -1000 && y < -1100) return { city: 'Whetstone', dist: 'Эйнджел-Пайн' };
  if (x < -600 && y >= 1500) return { city: 'Tierra Robada', dist: 'Бейсайд' };
  if (x >= -600 && y >= 500) return { city: 'Bone County', dist: 'Пустыня' };
  if (y < -700) return { city: 'Flint County', dist: 'Загород' };
  return { city: 'Red County', dist: 'Округ Ред' };
}

const RING_CIRC = 2 * Math.PI * 20;

root.innerHTML = `<style>
*{box-sizing:border-box;margin:0;padding:0}
#hud{
  position:absolute;top:2vh;right:1.8vw;width:308px;
  transform-origin:top right;
  color:#f4f5f7;
  font-family:"Segoe UI",Inter,Tahoma,Arial,sans-serif;
  font-variant-numeric:tabular-nums;
  display:flex;flex-direction:column;align-items:flex-end;gap:7px;
}
[hidden]{display:none!important}

.top{
  width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:0 2px;
  text-shadow:0 2px 6px rgba(0,0,0,0.85);
}
.meta{display:flex;align-items:center;gap:11px;font-size:13px;font-weight:700}
.clock{display:inline-flex;align-items:center;gap:5px;color:#e8b343}
.clock svg{width:13px;height:13px;fill:#e8b343}
.pid{display:inline-flex;align-items:center;gap:3px;color:#ffffff;letter-spacing:.01em}
.pid span{color:#ffffff;font-weight:800}
.pid b{color:#ffffff;font-weight:800}
.online-wrap{display:inline-flex;align-items:center;gap:4px;color:#ffffff;font-weight:800}
.online-wrap svg{width:13px;height:13px;fill:#ffffff;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.75))}

.brand{display:flex;flex-direction:column;align-items:flex-end;line-height:1}
.brand-row{display:flex;align-items:center;gap:6px;line-height:1}
.x2{
  background:#d63b47;color:#fff;font-size:9.5px;font-weight:900;
  padding:2px 5px;border-radius:4px;letter-spacing:.04em;
  text-shadow:none;line-height:1;
}
.brand b{font-size:20px;font-weight:900;letter-spacing:.04em;color:#f7f8fa;line-height:1}
.brand-sub{display:flex;align-items:center;gap:6px;margin-top:2px;height:14px}
.brand-mid-logo{
  height:14px;width:28px;object-fit:fill;
  filter:drop-shadow(0 0 6px rgba(56,189,248,0.55)) drop-shadow(0 1px 2px rgba(0,0,0,0.8));
  flex-shrink:0;
}
.brand-sub small{font-size:10px;font-weight:800;letter-spacing:.2em;color:#d6dae2;line-height:1}

.srv-pill{
  display:inline-flex;align-items:center;gap:5px;
  padding:4px 12px;
  background:rgba(14,15,19,0.86);
  border:1px solid rgba(255,255,255,0.08);
  border-radius:99px;
  font-size:11px;font-weight:700;color:#e2e4e9;
  box-shadow:0 4px 12px rgba(0,0,0,0.35);
}

.capsule{
  display:flex;align-items:center;justify-content:flex-end;gap:10px;
  background:rgba(14,15,19,0.92);
  border:1px solid rgba(255,255,255,0.08);
  border-radius:16px;
  padding:9px 11px;
  box-shadow:0 8px 24px rgba(0,0,0,0.48);
}
.circles{display:flex;align-items:center;gap:8px}
.circ{
  position:relative;width:48px;height:48px;border-radius:50%;
  background:#181a20;
  overflow:hidden;
  display:flex;align-items:center;justify-content:center;
  flex-shrink:0;
}
.circ .fill{
  position:absolute;left:0;right:0;bottom:0;height:0;
  transition:height .18s ease-out;
  opacity:.88;
}
.circ.hp .fill{background:rgba(212,66,78,0.58)}
.circ.arm .fill{background:rgba(224,228,234,0.48)}
.circ.food .fill{background:rgba(232,148,32,0.55)}
.circ .ring{
  position:absolute;inset:0;width:48px;height:48px;
  transform:rotate(-90deg);z-index:2;pointer-events:none;
}
.circ .ring-bg{fill:none;stroke:rgba(255,255,255,0.12);stroke-width:3.2}
.circ .ring-fg{
  fill:none;stroke-width:3.2;stroke-linecap:round;
  stroke-dasharray:${RING_CIRC.toFixed(2)};
  stroke-dashoffset:${RING_CIRC.toFixed(2)};
  transition:stroke-dashoffset .18s ease-out;
}
.circ.hp .ring-fg{stroke:#ff4757}
.circ.arm .ring-fg{stroke:#ffffff}
.circ.food .ring-fg{stroke:#ffb830}
.circ-in{
  position:relative;z-index:3;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:1px;line-height:1;
}
.circ-in svg{width:14px;height:14px;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.92))}
.circ.hp .circ-in svg{fill:#ff4757}
.circ.arm .circ-in svg{fill:#ffffff}
.circ.food .circ-in svg{fill:#ffb830}
.circ-in b{
  font-size:11px;font-weight:900;color:#ffffff;letter-spacing:-.02em;
  text-shadow:0 1px 3px rgba(0,0,0,0.95),0 0 2px rgba(0,0,0,0.9);
}

.wslot{
  width:48px;height:48px;flex:0 0 48px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  background:rgba(255,255,255,0.06);
  border:1px solid rgba(255,255,255,0.12);
  border-radius:10px;
  padding:3px;
}
.wslot img{
  max-width:32px;max-height:30px;object-fit:contain;
  filter:grayscale(1) contrast(1.15) drop-shadow(0 1px 2px rgba(0,0,0,0.7));
}
.wslot.has-ammo img{max-width:28px;max-height:22px}
#ammo{
  font-size:9.5px;font-weight:800;color:#f5f6f8;
  line-height:1;white-space:nowrap;
  text-shadow:0 1px 2px rgba(0,0,0,0.8);
}
#ammo .sep{color:#9ea3ae;font-weight:700;margin:0 1px}

.bot{
  display:flex;align-items:center;justify-content:flex-end;gap:8px;
  padding-right:2px;
}
.cash-wrap{
  display:inline-flex;align-items:center;gap:8px;
  text-shadow:0 2px 6px rgba(0,0,0,0.85);
}
.cash-ico{
  width:24px;height:24px;border-radius:50%;
  background:#3bb86c;
  display:flex;align-items:center;justify-content:center;
  font-size:14px;font-weight:900;color:#0e1b13;
  box-shadow:0 2px 8px rgba(0,0,0,0.45);
  text-shadow:none;flex-shrink:0;
}
.cash-val{
  font-size:24px;font-weight:800;letter-spacing:.01em;color:#f7f8fa;
  line-height:1;
}
.mic{
  width:26px;height:26px;position:relative;
  display:flex;align-items:center;justify-content:center;
  background:rgba(14,15,19,0.86);
  border:1px solid rgba(255,255,255,0.08);
  border-radius:8px;color:#9ea3ae;
  box-shadow:0 4px 12px rgba(0,0,0,0.35);
}
.mic svg{width:13px;height:13px;fill:currentColor}
.mic i{
  position:absolute;right:3px;bottom:3px;width:5px;height:5px;
  border-radius:50%;background:#666b75;
}
.mic[data-state="-1"] i{background:#d4424e}
.mic[data-state="1"] i{background:#c8cbd2}
.mic[data-state="2"]{color:#f5f6f8;border-color:rgba(255,255,255,0.22)}
.mic[data-state="2"] i{background:#3bb86c}
.stars{display:flex;align-items:center;justify-content:flex-end;gap:4px;padding-right:2px}
.stars svg{width:17px;height:17px;fill:#3a3e47;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.85));transition:fill .18s ease,filter .18s ease}
.stars svg.on{fill:#f59e0b;filter:drop-shadow(0 0 6px rgba(245,158,11,0.72)) drop-shadow(0 1px 2px rgba(0,0,0,0.85))}

/* Minimap Frame, Location & Safe Zone */
#mm-wrap{
  position:fixed;
  left:2.05vw;
  bottom:2.8vh;
  width:15.5vw;
  min-width:210px;
  max-width:300px;
  font-family:"Segoe UI",Inter,Tahoma,Arial,sans-serif;
  display:flex;flex-direction:column;gap:5px;
  pointer-events:none;
}
.mm-loc{
  display:flex;align-items:center;gap:6px;
  padding-left:2px;
  font-size:12px;font-weight:700;color:#fff;
  text-shadow:0 1px 4px rgba(0,0,0,0.92);
}
.mm-loc svg{width:13px;height:13px;fill:#fff;flex-shrink:0;filter:drop-shadow(0 1px 3px rgba(0,0,0,0.85))}
.mm-city{
  background:#ffffff;color:#111318;
  font-size:10.5px;font-weight:800;
  padding:2px 8px;border-radius:99px;
  line-height:1.15;text-shadow:none;
  box-shadow:0 2px 6px rgba(0,0,0,0.45);
}
.mm-dist{color:#f4f5f7;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.mm-frame{
  position:relative;
  width:100%;
  aspect-ratio:16/10;
  border-radius:12px;
  border:1.5px solid rgba(255,255,255,0.2);
  box-shadow:0 8px 22px rgba(0,0,0,0.48),inset 0 0 0 1px rgba(0,0,0,0.28);
  overflow:hidden;
}
.mm-gz-wave{
  position:absolute;left:0;right:0;bottom:0;height:52%;
  opacity:0;transition:opacity .25s ease;
  pointer-events:none;
}
.mm-gz-wave.active{opacity:1}
.mm-gz-wave svg{position:absolute;left:0;bottom:0;width:100%;height:100%;display:block}
.mm-safe{
  position:absolute;left:8px;bottom:24px;
  display:inline-flex;align-items:center;gap:5px;
  padding:3px 9px;border-radius:6px;
  background:rgba(16,18,22,0.78);
  border:1px solid rgba(74,222,128,0.28);
  color:#fff;font-size:10px;font-weight:800;letter-spacing:.05em;
  opacity:0;transform:translateY(4px);
  transition:opacity .22s ease,transform .22s ease;
}
.mm-safe.active{opacity:1;transform:translateY(0)}
.mm-safe svg{width:11px;height:11px;fill:#4ade80;flex-shrink:0}
.mm-date{
  position:absolute;left:0;right:0;bottom:0;
  display:flex;align-items:center;gap:4px;
  padding:6px 9px 4px;
  background:linear-gradient(to top,rgba(0,0,0,0.68),transparent);
  font-size:10px;font-weight:700;color:rgba(255,255,255,0.9);
  text-shadow:0 1px 2px rgba(0,0,0,0.9);
}
.mm-date svg{width:10px;height:10px;fill:#ffffff;flex-shrink:0}
.brand{flex-direction:column;justify-content:center;align-items:flex-end;gap:4px}
.brand-row{gap:4px;align-items:center;white-space:nowrap;line-height:1}
.brand-row b{font-size:15px;letter-spacing:.015em}
.brand-mid-logo{display:block;width:17px;height:13px;object-fit:contain;filter:drop-shadow(0 1px 2px #000)}
.cash-ico{background:none;box-shadow:none;width:auto;height:auto;color:#58d88a;font-size:23px}
.circ-in svg{fill:currentColor;filter:drop-shadow(0 1px 2px #08080b) drop-shadow(0 0 1px #08080b)}
#mm-wrap{min-width:0;width:clamp(150px,15.5vw,300px)}
.mm-frame:before{content:'';display:block;padding-top:62.5%}
.mm-frame{aspect-ratio:auto;background:transparent}
.mm-gz-wave.active{animation:nvSparksWave 4s ease-in-out infinite alternate}
@keyframes nvSparksWave{from{transform:translateY(3%);opacity:.75}to{transform:translateY(0);opacity:1}}
@media(prefers-reduced-motion:reduce){.mm-gz-wave.active{animation:none}}
</style>

<main id="hud" hidden>
  <header class="top">
    <div class="meta">
      <div class="clock">
        <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 10.4 3.2 1.9-.9 1.5L11 13.3V7h2z"/></svg>
        <span id="time">00:00</span>
      </div>
      <div class="pid"><span>ID:</span><b id="id">0</b></div>
      <div class="online-wrap">
        <svg viewBox="0 0 24 24"><path d="M12 12a4.5 4.5 0 1 0-4.5-4.5A4.5 4.5 0 0 0 12 12zm0 2c-4.2 0-7.5 2.1-7.5 5v1h15v-1c0-2.9-3.3-5-7.5-5z"/></svg>
        <b id="online">0</b>
      </div>
    </div>
    <div class="brand">
      <span class="x2" id="xpd" hidden>x2</span><div class="brand-row" aria-label="Nevada Online"><b>NEVADA</b><img class="brand-mid-logo" src="${asset('./n.webp')}" alt=""><b>ONLINE</b></div>
    </div>
  </header>
  <div class="srv-pill">Server: Sparks</div>
  <section class="capsule">
    <div class="circles">
      <div class="circ hp">
        <div class="fill"></div>
        <svg class="ring" viewBox="0 0 48 48"><circle class="ring-bg" cx="24" cy="24" r="20"/><circle class="ring-fg" cx="24" cy="24" r="20"/></svg>
        <div class="circ-in">
          <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5A5.4 5.4 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0 1 16.5 3 5.4 5.4 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.54z"/></svg>
          <b>0</b>
        </div>
      </div>
      <div class="circ arm">
        <div class="fill"></div>
        <svg class="ring" viewBox="0 0 48 48"><circle class="ring-bg" cx="24" cy="24" r="20"/><circle class="ring-fg" cx="24" cy="24" r="20"/></svg>
        <div class="circ-in">
          <svg viewBox="0 0 24 24"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>
          <b>0</b>
        </div>
      </div>
      <div class="circ food">
        <div class="fill"></div>
        <svg class="ring" viewBox="0 0 48 48"><circle class="ring-bg" cx="24" cy="24" r="20"/><circle class="ring-fg" cx="24" cy="24" r="20"/></svg>
        <div class="circ-in">
          <svg viewBox="0 0 24 24"><path d="M3 11h18a9 9 0 0 0-18 0zm-1 2.5a1.5 1.5 0 0 0 1.5 1.5h17a1.5 1.5 0 0 0 0-3h-17A1.5 1.5 0 0 0 2 13.5zM4 17a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3H4z"/></svg>
          <b>0</b>
        </div>
      </div>
    </div>
    <div class="wslot" id="wslot">
      <img id="weapon" alt="">
      <span id="ammo" hidden><span id="clip"></span><span class="sep" id="asep">/</span><span id="total"></span></span>
    </div>
  </section>
  <div class="stars" id="stars"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l7.1-1.01L12 2z"/></svg></div>
  <footer class="bot">
    <div class="cash-wrap">
      <span class="cash-ico">$</span>
      <b class="cash-val" id="cash">0</b>
    </div>
    <div class="mic" data-state="0">
      <svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a1 1 0 1 0-2 0 3 3 0 0 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11z"/></svg>
      <i></i>
    </div>
  </footer>
</main>

<section id="mm-wrap" hidden>
  <div class="mm-loc">
    <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/></svg>
    <span class="mm-city" id="mm-city">Los Santos</span>
    <span class="mm-dist" id="mm-dist">Центр города</span>
  </div>
  <div class="mm-frame">
    <div class="mm-gz-wave" id="mm-gz-wave">
      <svg viewBox="0 0 300 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="gzGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.06"/>
            <stop offset="55%" stop-color="#22c55e" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#16a34a" stop-opacity="0.42"/>
          </linearGradient>
        </defs>
        <path d="M0,32 C60,8 120,48 180,26 C235,6 270,30 300,18 L300,100 L0,100 Z" fill="url(#gzGrad)"/>
      </svg>
    </div>
    <div class="mm-safe" id="mm-safe">
      <svg viewBox="0 0 24 24"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>
      <span>БЕЗОПАСНО</span>
    </div>
    <div class="mm-date">
      <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 10.4 3.2 1.9-.9 1.5L11 13.3V7h2z"/></svg>
      <span id="mm-dt">00:00 1 Января, 2026</span>
    </div>
  </div>
</section>`;

document.body.appendChild(host);

const hud = root.getElementById('hud');
const mmWrap = root.getElementById('mm-wrap');
const mmCity = root.getElementById('mm-city');
const mmDist = root.getElementById('mm-dist');
const mmDt = root.getElementById('mm-dt');
const mmGzWave = root.getElementById('mm-gz-wave');
const mmSafe = root.getElementById('mm-safe');
const circles = [...root.querySelectorAll('.circ')];
const wslot = root.getElementById('wslot');
const icon = root.getElementById('weapon');
const ammo = root.getElementById('ammo');
const clip = root.getElementById('clip');
const asep = root.getElementById('asep');
const total = root.getElementById('total');
const idEl = root.getElementById('id');
const onlineEl = root.getElementById('online');
const xpdEl = root.getElementById('xpd');
const timeEl = root.getElementById('time');
const cashEl = root.getElementById('cash');
const micEl = root.querySelector('.mic');
const starEls = [...root.querySelectorAll('#stars svg')];

let current = -1;
icon.src = iconUrl(0);

function updateClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  timeEl.textContent = hh + ':' + mm;
  mmDt.textContent = `${hh}:${mm} ${d.getDate()} ${RU_MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}
updateClock();
setInterval(updateClock, 15000);

function resize() {
  const scale = Math.min(innerWidth * 0.26, Math.max(250, innerHeight * 0.29)) / 308;
  hud.style.transform = 'scale(' + scale + ')';
}
resize();
window.addEventListener('resize', resize);

function setCircle(i, value) {
  const c = circles[i];
  const n = Math.max(0, Math.round(value));
  const pct = Math.min(100, n);
  const valEl = c.querySelector('b');
  const txt = String(n);
  if (c.dataset.value === txt) return;
  c.dataset.value = txt;
  c.querySelector('.fill').style.height = pct + '%';
  const ring = c.querySelector('.ring-fg');
  if (ring) {
    ring.style.strokeDashoffset = (RING_CIRC * (1 - pct / 100)).toFixed(2);
  }
  valEl.textContent = txt;
}

function serverFrame(id, food, cash) {
  idEl.textContent = String(id);
  cashEl.textContent = String(cash).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  circles[2].hidden = food < 0;
  setCircle(2, food);
}

function applyMeta() {
  onlineEl.textContent = String(Math.max(0, meta.online | 0));
  if ([2, 3, 4].includes(meta.xpd)) {
    xpdEl.textContent = 'x' + meta.xpd;
    xpdEl.hidden = false;
  } else {
    xpdEl.hidden = true;
  }
  const safe = Boolean(meta.gz);
  mmGzWave.classList.toggle('active', safe);
  mmSafe.classList.toggle('active', safe);
  if (Number.isFinite(meta.x) && Number.isFinite(meta.y)) {
    const loc = getCityDistrict(meta.x, meta.y);
    mmCity.textContent = loc.city;
    mmDist.textContent = loc.dist;
  }
}

function stats(hp, armour, weapon, loaded, all) {
  if (![hp, armour, weapon, loaded, all].every(Number.isFinite)) return;
  setCircle(0, hp);
  setCircle(1, armour);
  if (weapon !== current) {
    current = weapon;
    icon.src = iconUrl(weapon);
  }
  if (weapon <= 0) {
    ammo.hidden = true;
    wslot.classList.remove('has-ammo');
    return;
  }
  const magazine = (weapon >= 22 && weapon <= 36) || weapon === 43;
  const counted = magazine || (weapon >= 16 && weapon <= 18) ||
    (weapon >= 37 && weapon <= 39) || weapon === 41 || weapon === 42;
  if (!counted) {
    ammo.hidden = true;
    wslot.classList.remove('has-ammo');
    return;
  }
  ammo.hidden = false;
  wslot.classList.add('has-ammo');
  const full = Math.max(0, all);
  const a = String(Math.max(0, Math.min(loaded, full)));
  const b = String(full);
  clip.hidden = !magazine;
  asep.hidden = !magazine;
  clip.textContent = a;
  total.textContent = b;
}

const data = { food: -1, voice: 0 };
const meta = { online: 0, xpd: 0, gz: 0, x: NaN, y: NaN, wanted: 0 };
let allowed = true, pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(render);
}
function render() {
  pending = false;
  // Rebrand only the actual legacy fallback title; CEF events/classes stay unchanged.
  const nativeTitle = document.querySelector('.vice-city-hud .title-bar__title > .title');
  if (nativeTitle && nativeTitle.textContent === 'Arizona') nativeTitle.textContent = 'Nevada';
  const nativeSubtitle = document.querySelector('.vice-city-hud .title-bar__title > .subtitle');
  if (nativeSubtitle && nativeSubtitle.textContent === 'Role play') nativeSubtitle.textContent = 'Online';
  const { hp, armour, id, cash, weapon, loaded, all, food, voice } = data;
  const needsAmmo = (weapon >= 16 && weapon <= 18) || (weapon >= 22 && weapon <= 39) || (weapon >= 41 && weapon <= 43);
  const shown = allowed && !!document.querySelector('.arizona-hud,.vice-city-hud')
    && [hp, armour, id, cash, weapon].every(Number.isFinite) && (!needsAmmo || Number.isFinite(all)) && id >= 0 && id < 1000;
  if (shown) {
    stats(hp, armour, weapon, loaded || 0, all || 0);
    if (!Number.isFinite(loaded)) { clip.hidden = true; asep.hidden = true; }
    serverFrame(id, food, cash);
    applyMeta();
    const wl = Math.max(0, Math.min(6, Math.max(Number(data.wanted) || 0, Number(meta.wanted) || 0)));
    for (let si = 0; si < starEls.length; si += 1) starEls[si].classList.toggle('on', si < wl);
    micEl.dataset.state = voice;
  }
  hud.hidden = !shown;
  mmWrap.hidden = !shown;
  document.documentElement.classList.toggle('sparks-live', shown);
}
const mapping = {
  onPedHitpoints: 'hp', onPedArmor: 'armour', onLocalPedId: 'id', onMyId: 'id',
  onLocalPedMoney: 'cash', onPedWeaponId: 'weapon', onPedWeaponAmmoClip: 'loaded',
  onPedWeaponAmmoTotal: 'all', onVoiceState: 'voice', onPedWantedLevel: 'wanted'
};
for (const [name, key] of Object.entries(mapping)) {
  const previous = api[name];
  api[name] = function (...args) {
    const n = Number(args[args.length - 1]);
    if (Number.isFinite(n) && data[key] !== n) {
      data[key] = n;
      schedule();
    }
    if (typeof previous === 'function') return previous.apply(this, args);
  };
}

const iceStyle = document.createElement('style');
iceStyle.textContent = `
#sparks-ice-fx{position:fixed;inset:0;pointer-events:none;z-index:999990;opacity:0;transition:opacity .55s ease;box-shadow:inset 0 0 115px rgba(88,196,255,.46),inset 0 0 38px rgba(210,246,255,.62);background:radial-gradient(circle at 0 0,rgba(195,242,255,.32),transparent 34%),radial-gradient(circle at 100% 0,rgba(195,242,255,.32),transparent 34%),radial-gradient(circle at 0 100%,rgba(195,242,255,.32),transparent 34%),radial-gradient(circle at 100% 100%,rgba(195,242,255,.32),transparent 34%)}
#sparks-ice-fx.active{opacity:1;transition:opacity .18s ease;animation:sparksFrostPulse 1.4s ease-in-out infinite alternate}
@keyframes sparksFrostPulse{from{filter:brightness(1)}to{filter:brightness(1.12)}}
.sparks-ice-c{position:absolute;width:260px;height:260px;max-width:34vw;max-height:34vh;opacity:.92}
.sparks-ice-c.tl{top:0;left:0}
.sparks-ice-c.tr{top:0;right:0;transform:scaleX(-1)}
.sparks-ice-c.bl{bottom:0;left:0;transform:scaleY(-1)}
.sparks-ice-c.br{bottom:0;right:0;transform:scale(-1,-1)}
`;
document.head.appendChild(iceStyle);
const iceCornerSvg = '<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2fcff" stop-opacity=".95"/><stop offset=".45" stop-color="#9fe2ff" stop-opacity=".55"/><stop offset="1" stop-color="#58c4ff" stop-opacity="0"/></linearGradient></defs><path d="M0 0h190l-34 18-24 2-18 22-26-4-16 26-26-2-14 28-14 26L0 190z" fill="url(#ig)"/><g stroke="#e8fbff" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M6 6l62 62M26 26l24-8M26 26l-8 24M52 52l22-5M52 52l-5 22"/><path d="M0 32l98 14M44 38l18-16M70 42l14 14"/><path d="M32 0l14 98M38 44l-16 18M42 70l14 14"/><path d="M0 86l46-10M86 0l-10 46"/></g></svg>';
const iceFx = document.createElement('div');
iceFx.id = 'sparks-ice-fx';
iceFx.innerHTML = `<div class="sparks-ice-c tl">${iceCornerSvg}</div><div class="sparks-ice-c tr">${iceCornerSvg}</div><div class="sparks-ice-c bl">${iceCornerSvg}</div><div class="sparks-ice-c br">${iceCornerSvg}</div>`;
document.body.appendChild(iceFx);
let iceTimer = 0;
function setIceFx(ms) {
  if (iceTimer) { clearTimeout(iceTimer); iceTimer = 0; }
  if (ms > 0) {
    iceFx.classList.add('active');
    iceTimer = setTimeout(() => { iceFx.classList.remove('active'); iceTimer = 0; }, ms);
  } else {
    iceFx.classList.remove('active');
  }
}

const dispatch = window.executeEvent;
if (typeof dispatch === 'function') {
  window.executeEvent = function (name, payload) {
    if (name === 'event.nevada.iceFreeze') {
      try {
        const [ms] = typeof payload === 'string' ? JSON.parse(payload) : payload;
        setIceFx(Number(ms) || 0);
      } catch (_) { setIceFx(0); }
      return;
    }
    if (name === 'event.nevada.hudMeta') {
      try {
        const arr = typeof payload === 'string' ? JSON.parse(payload) : payload;
        const vals = Array.isArray(arr[0]) ? arr[0] : arr;
        if (vals.length >= 5) {
          meta.online = Number(vals[0]) || 0;
          meta.xpd = Number(vals[1]) || 0;
          meta.gz = Number(vals[2]) ? 1 : 0;
          meta.x = Number(vals[3]);
          meta.y = Number(vals[4]);
          if (vals.length >= 6) meta.wanted = Number(vals[5]) || 0;
          schedule();
        }
      } catch (_) {}
      return;
    }
    if (name === 'event.arizonahud.playerSatiety' || name === 'event.hudViceCity.updateSatiety'
      || name === 'event.hud.updateHudVisible'
      || name === 'event.hudSA.updateSanAndreasHudVisible'
      || name === 'event.hudViceCity.updateViceCityHudVisible') {
      try {
        const [value] = typeof payload === 'string' ? JSON.parse(payload) : payload;
        if (name === 'event.hud.updateHudVisible' || name === 'event.hudSA.updateSanAndreasHudVisible' || name === 'event.hudViceCity.updateViceCityHudVisible') {
          allowed = !!value;
          schedule();
          setTimeout(schedule, 60);
          setTimeout(schedule, 200);
        } else if (Number.isFinite(+value)) {
          data.food = +value;
          schedule();
        }
      } catch (_) { /* Pass the original payload through to Svelte. */ }
    }
    return dispatch.apply(this, arguments);
  };
}
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();
})();
