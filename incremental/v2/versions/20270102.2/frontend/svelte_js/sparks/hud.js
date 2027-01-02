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

// Exact 365 named geographic zones from the current Nevada gamemode; no guessed district rectangles.
const NV_REGIONS = [[44.6,-2892.9,2997.0,-768.0,"Los Santos"],[869.4,596.3,2997.0,2993.8,"Las Venturas"],[-480.5,596.3,869.4,2993.8,"Bone County"],[-2997.4,1659.6,-480.5,2993.8,"Tierra Robada"],[-1213.9,596.3,-480.5,1659.6,"Tierra Robada"],[-2997.4,-1115.5,-1213.9,1659.6,"San Fierro"],[-1213.9,-768.0,2997.0,596.3,"Red County"],[-1213.9,-2892.9,44.6,-768.0,"Flint County"],[-2997.4,-2892.9,-1213.9,-1115.5,"Whetstone"]];
const NV_DISTRICTS = [[-2395.1,-222.5,-2354.0,-204.7,"Garcia"],[-2667.8,-302.1,-2646.4,-262.3,"Avispa Country Club"],[-1632.8,-2263.4,-1601.3,-2231.7,"Shady Cabin"],[2381.6,-1494.0,2421.0,-1454.3,"East Los Santos"],[1236.6,1163.4,1277.0,1203.2,"LVA Freight Depot"],[1277.0,1044.6,1315.3,1087.6,"Blackfield Intersection"],[1252.3,-926.9,1357.0,-910.1,"Temple"],[1315.3,1044.6,1375.6,1087.6,"LVA Freight Depot"],[-2550.0,-355.4,-2470.0,-318.4,"Avispa Country Club"],[-1354.3,-287.3,-1315.4,-209.5,"Easter Bay Airport"],[2581.7,-1454.3,2632.8,-1393.4,"Los Flores"],[-1132.8,-787.3,-956.4,-768.0,"Easter Bay Chemicals"],[1370.8,-1170.8,1463.9,-1130.8,"Downtown Los Santos"],[-1620.3,1176.5,-1580.0,1274.2,"Esplanade East"],[1582.4,347.4,1664.6,401.7,"Montgomery Intersection"],[2759.2,296.5,2774.2,594.7,"Frederick Bridge"],[1507.5,-1385.2,1582.5,-1325.3,"Downtown Los Santos"],[1692.6,-1971.8,1812.6,-1932.8,"Unity Station"],[2185.3,-1210.7,2281.4,-1154.5,"Jefferson"],[1318.1,-910.1,1357.0,-768.0,"Mulholland"],[-2361.5,-417.1,-2270.0,-355.4,"Avispa Country Club"],[1996.9,-1449.6,2056.8,-1350.7,"Jefferson"],[1236.6,2142.8,1297.4,2243.2,"Julius Thruway West"],[2124.6,-1494.0,2266.2,-1449.6,"Jefferson"],[2437.3,1858.1,2495.0,1970.8,"Starfish Casino"],[1848.4,2478.4,1938.8,2553.4,"Julius Thruway North"],[422.6,-1570.2,466.2,-1406.0,"Rodeo"],[1391.0,-1026.3,1463.9,-926.9,"Downtown Los Santos"],[1704.5,2243.2,1777.3,2342.8,"Redsands West"],[-2470.0,-355.4,-2270.0,-318.4,"Avispa Country Club"],[1758.9,-1722.2,1812.6,-1577.5,"Little Mexico"],[1375.6,823.2,1457.3,919.4,"Blackfield Intersection"],[-399.6,-1075.5,-319.0,-977.5,"Beacon Hill"],[787.4,-1410.9,866.0,-1310.2,"Market Station"],[334.5,-1501.9,422.6,-1406.0,"Rodeo"],[225.1,-1369.6,334.5,-1292.0,"Richman"],[1724.7,-1250.9,1812.6,-1150.8,"Downtown Los Santos"],[2027.4,1703.2,2137.4,1783.2,"The Strip"],[2811.2,1229.5,2861.2,1407.5,"Linden Station"],[1378.3,-1130.8,1463.9,-1026.3,"Downtown Los Santos"],[1197.3,1044.6,1277.0,1163.3,"Blackfield Intersection"],[1073.2,-1842.2,1323.9,-1804.2,"Conference Center"],[1451.4,347.4,1582.4,420.8,"Montgomery"],[-2270.0,-430.2,-2178.6,-324.1,"Foster Valley"],[1325.6,596.3,1375.6,795.0,"Blackfield Chapel"],[-1315.4,-405.3,-1264.4,-209.5,"Easter Bay Airport"],[1377.4,2600.4,1492.4,2687.3,"Yellow Bell Station"],[1096.4,-910.1,1169.1,-768.0,"Mulholland"],[2027.4,1783.2,2162.3,1863.2,"The Strip"],[2056.8,-1210.7,2185.3,-1126.3,"Jefferson"],[952.6,-937.1,1096.4,-860.6,"Mulholland"],[-1372.1,2498.5,-1277.5,2615.3,"Aldea Malvada"],[2126.8,-1126.3,2185.3,-934.4,"Las Colinas"],[1994.3,-1100.8,2056.8,-920.8,"Las Colinas"],[647.5,-954.6,768.6,-860.6,"Richman"],[1277.0,1087.6,1375.6,1203.2,"LVA Freight Depot"],[1377.3,2433.2,1534.5,2507.2,"Julius Thruway North"],[2201.8,-2095.0,2324.0,-1989.9,"Willowfield"],[1704.5,2342.8,1848.4,2433.2,"Julius Thruway North"],[1252.3,-1130.8,1378.3,-1026.3,"Temple"],[1701.9,-1842.2,1812.6,-1722.2,"Little Mexico"],[-2411.2,373.5,-2253.5,458.4,"Queens"],[225.1,-1292.0,466.2,-1235.0,"Richman"],[1252.3,-1026.3,1391.0,-926.9,"Temple"],[-1490.3,-209.5,-1264.4,-148.3,"Easter Bay Airport"],[2266.2,-1494.0,2381.6,-1372.0,"East Los Santos"],[2623.1,943.2,2749.9,1055.9,"Julius Thruway East"],[2541.7,-1941.4,2703.5,-1852.8,"Willowfield"],[2056.8,-1126.3,2126.8,-920.8,"Las Colinas"],[2625.1,2202.7,2685.1,2442.5,"Julius Thruway East"],[-2007.8,56.3,-1922.0,224.7,"Cranberry Station"],[225.1,-1501.9,334.5,-1369.6,"Rodeo"],[-365.1,2123.0,-208.5,2217.6,"Las Brujas"],[2536.4,2442.5,2685.1,2542.5,"Julius Thruway East"],[334.5,-1406.0,466.2,-1292.0,"Rodeo"],[647.5,-1227.2,787.4,-1118.2,"Vinewood"],[422.6,-1684.6,558.0,-1570.2,"Rodeo"],[2498.2,2542.5,2685.1,2626.5,"Julius Thruway North"],[1974.6,-2394.3,2089.0,-2256.5,"Los Santos International"],[1724.7,-1430.8,1812.6,-1250.9,"Downtown Los Santos"],[225.1,-1684.6,312.8,-1501.9,"Rodeo"],[603.0,264.3,761.9,366.5,"Hampton Barns"],[2056.8,-1449.6,2266.2,-1372.0,"Jefferson"],[1096.4,-1130.8,1252.3,-1026.3,"Temple"],[-1087.9,855.3,-961.9,986.2,"Kincaid Bridge"],[1046.1,-1722.2,1161.5,-1577.5,"Verona Beach"],[1323.9,-1722.2,1440.9,-1577.5,"Commerce"],[1357.0,-926.9,1463.9,-768.0,"Mulholland"],[466.2,-1570.2,558.0,-1385.0,"Rodeo"],[911.8,-860.6,1096.4,-768.0,"Mulholland"],[768.6,-954.6,952.6,-860.6,"Mulholland"],[2377.3,788.8,2537.3,897.9,"Julius Thruway South"],[1812.6,-1852.8,1971.6,-1742.3,"Idlewood"],[2089.0,-2394.3,2201.8,-2235.8,"Ocean Docks"],[1370.8,-1577.5,1463.9,-1384.9,"Commerce"],[2121.4,2508.2,2237.4,2663.1,"Julius Thruway North"],[1096.4,-1026.3,1252.3,-910.1,"Temple"],[-1242.9,-50.0,-1213.9,578.3,"Easter Bay Airport"],[1812.6,-1449.6,1996.9,-1350.7,"Glen Park"],[-222.1,293.3,-122.1,476.4,"Martin Bridge"],[2106.7,1863.2,2162.3,2202.7,"The Strip"],[2541.7,-2059.2,2703.5,-1941.4,"Willowfield"],[807.9,-1577.5,926.9,-1416.2,"Marina"],[1457.3,1143.2,1777.4,1203.2,"Las Venturas Airport"],[1812.6,-1742.3,1951.6,-1602.3,"Idlewood"],[-1580.0,1025.9,-1499.8,1274.2,"Esplanade East"],[1370.8,-1384.9,1463.9,-1170.8,"Downtown Los Santos"],[1664.6,401.7,1785.1,567.2,"The Mako Span"],[312.8,-1684.6,422.6,-1501.9,"Rodeo"],[2051.6,-2597.2,2152.4,-2394.3,"Los Santos International"],[1440.9,-1722.2,1583.5,-1577.5,"Pershing Square"],[687.8,-860.6,911.8,-768.0,"Mulholland"],[-2741.0,1490.4,-2616.4,1659.6,"Gant Bridge"],[2185.3,-1154.5,2281.4,-934.4,"Las Colinas"],[1169.1,-910.1,1318.1,-768.0,"Mulholland"],[1938.8,2508.2,2121.4,2624.2,"Julius Thruway North"],[1667.9,-1577.5,1812.6,-1430.8,"Commerce"],[72.6,-1544.1,225.1,-1404.9,"Rodeo"],[2536.4,2202.7,2625.1,2442.5,"Roca Escalante"],[72.6,-1684.6,225.1,-1544.1,"Rodeo"],[952.6,-1310.2,1072.6,-1130.8,"Market"],[2632.7,-1135.0,2747.7,-945.0,"Las Colinas"],[861.0,-674.8,1156.5,-600.8,"Mulholland"],[-2253.5,373.5,-1993.2,458.4,"King's"],[1848.4,2342.8,2011.9,2478.4,"Redsands East"],[-1580.0,744.2,-1499.8,1025.9,"Downtown"],[1046.1,-1804.2,1323.9,-1722.2,"Conference Center"],[647.5,-1118.2,787.4,-954.6,"Richman"],[-2994.4,277.4,-2867.8,458.4,"Ocean Flats"],[964.3,930.8,1166.5,1044.6,"Greenglass College"],[1812.6,-1100.8,1994.3,-973.3,"Glen Park"],[1375.6,919.4,1457.3,1203.2,"LVA Freight Depot"],[-405.7,1712.8,-276.7,1892.7,"Regular Tom"],[1161.5,-1722.2,1323.9,-1577.5,"Verona Beach"],[2281.4,-1372.0,2381.6,-1135.0,"East Los Santos"],[2137.4,1703.2,2437.3,1783.2,"Caligula's Palace"],[1951.6,-1742.3,2124.6,-1602.3,"Idlewood"],[2624.4,1383.2,2685.1,1783.2,"Pilgrim"],[2124.6,-1742.3,2222.5,-1494.0,"Idlewood"],[-2533.0,458.4,-2329.3,578.3,"Queens"],[-1871.7,1176.4,-1620.3,1274.2,"Downtown"],[1583.5,-1722.2,1758.9,-1577.5,"Commerce"],[2381.6,-1454.3,2462.1,-1135.0,"East Los Santos"],[647.7,-1577.5,807.9,-1416.2,"Marina"],[72.6,-1404.9,225.1,-1235.0,"Richman"],[647.7,-1416.2,787.4,-1227.2,"Vinewood"],[2222.5,-1628.5,2421.0,-1494.0,"East Los Santos"],[558.0,-1684.6,647.5,-1384.9,"Rodeo"],[466.2,-1385.0,647.5,-1235.0,"Rodeo"],[1817.3,2202.7,2011.9,2342.8,"Redsands East"],[1515.8,1586.4,1729.9,1714.5,"Las Venturas Airport"],[2162.3,1783.2,2437.3,1883.2,"The Clown's Pocket"],[1971.6,-1852.8,2222.5,-1742.3,"Idlewood"],[2089.0,-2235.8,2201.8,-1989.9,"Willowfield"],[1546.6,208.1,1745.8,347.4,"Montgomery Intersection"],[952.6,-1130.8,1096.4,-937.1,"Temple"],[1848.4,2553.4,1938.8,2863.2,"Prickle Pine"],[-1339.8,828.1,-1213.9,1057.0,"Garver Bridge"],[-1339.8,599.2,-1213.9,828.1,"Kincaid Bridge"],[-1213.9,721.1,-1087.9,950.0,"Kincaid Bridge"],[-1213.9,950.0,-1087.9,1178.9,"Garver Bridge"],[930.2,-2006.7,1073.2,-1804.2,"Verona Beach"],[1073.2,-2006.7,1249.6,-1842.2,"Verdant Bluffs"],[787.4,-1130.8,952.6,-954.6,"Vinewood"],[787.4,-1310.2,952.6,-1130.8,"Vinewood"],[1463.9,-1577.5,1667.9,-1430.8,"Commerce"],[787.4,-1416.2,1072.6,-1310.2,"Market"],[2377.3,596.3,2537.3,788.8,"Rockshore West"],[2237.4,2542.5,2498.2,2663.1,"Julius Thruway North"],[2632.8,-1668.1,2747.7,-1393.4,"East Beach"],[434.3,366.5,603.0,555.6,"Fallow Bridge"],[2089.0,-1989.9,2324.0,-1852.8,"Willowfield"],[-2274.1,578.3,-2078.6,744.1,"Chinatown"],[-208.5,2337.1,8.4,2487.1,"El Castillo del Diablo"],[2324.0,-2145.1,2703.5,-2059.2,"Ocean Docks"],[-1132.8,-768.0,-956.4,-578.1,"Easter Bay Chemicals"],[1817.3,1703.2,2027.4,1863.2,"The Visage"],[-2994.4,-430.2,-2831.8,-222.5,"Ocean Flats"],[321.3,-860.6,687.8,-768.0,"Richman"],[176.5,1305.4,338.6,1520.7,"Green Palms"],[321.3,-768.0,700.7,-674.8,"Richman"],[2162.3,1883.2,2437.3,2012.1,"Starfish Casino"],[2747.7,-1668.1,2959.3,-1498.6,"East Beach"],[2056.8,-1372.0,2281.4,-1210.7,"Jefferson"],[1463.9,-1430.8,1724.7,-1290.8,"Downtown Los Santos"],[1463.9,-1290.8,1724.7,-1150.8,"Downtown Los Santos"],[-1499.8,696.4,-1339.8,925.3,"Garver Bridge"],[1457.3,823.2,2377.3,863.2,"Julius Thruway South"],[2421.0,-1628.5,2632.8,-1454.3,"East Los Santos"],[964.3,1044.6,1197.3,1203.2,"Greenglass College"],[2747.7,-1120.0,2959.3,-945.0,"Las Colinas"],[737.5,-768.0,1142.2,-674.8,"Mulholland"],[2201.8,-2730.8,2324.0,-2418.3,"Ocean Docks"],[2462.1,-1454.3,2581.7,-1135.0,"East Los Santos"],[2222.5,-1722.3,2632.8,-1628.5,"Ganton"],[-2831.8,-430.2,-2646.4,-222.5,"Avispa Country Club"],[1970.6,-2179.2,2089.0,-1852.8,"Willowfield"],[-1982.3,1274.2,-1524.2,1358.9,"Esplanade North"],[1817.3,1283.2,2027.3,1469.2,"The High Roller"],[2201.8,-2418.3,2324.0,-2095.0,"Ocean Docks"],[1823.0,596.3,1997.2,823.2,"Last Dime Motel"],[-2353.1,2275.7,-2153.1,2475.7,"Bayside Marina"],[-2329.3,458.4,-1993.2,578.3,"King's"],[1692.6,-2179.2,1812.6,-1842.2,"El Corona"],[1375.6,596.3,1558.0,823.2,"Blackfield Chapel"],[1817.3,1083.2,2027.3,1283.2,"The Pink Swan"],[1197.3,1163.3,1236.6,2243.2,"Julius Thruway West"],[2581.7,-1393.4,2747.7,-1135.0,"Los Flores"],[1817.3,1863.2,2106.7,2011.8,"The Visage"],[1938.8,2624.2,2121.4,2861.5,"Prickle Pine"],[851.4,-1804.2,1046.1,-1577.5,"Verona Beach"],[-1119.0,1178.9,-862.0,1351.4,"Robada Intersection"],[2749.9,943.2,2923.3,1198.9,"Linden Side"],[2703.5,-2302.3,2959.3,-2126.9,"Ocean Docks"],[2324.0,-2059.2,2541.7,-1852.8,"Willowfield"],[-2411.2,265.2,-1993.2,373.5,"King's"],[1323.9,-1842.2,1701.9,-1722.2,"Commerce"],[1269.1,-768.0,1414.0,-452.4,"Mulholland"],[-2741.0,1268.4,-2533.0,1490.4,"Battery Point"],[647.7,-1804.2,851.4,-1577.5,"Marina"],[1817.3,863.2,2027.3,1083.2,"The Four Dragons Casino"],[964.3,1203.2,1197.3,1403.2,"Blackfield"],[1534.5,2433.2,1848.4,2583.2,"Julius Thruway North"],[1812.6,-1602.3,2124.6,-1449.6,"Idlewood"],[1297.4,2142.8,1777.3,2243.2,"Redsands West"],[-2270.0,-324.1,-1794.9,-222.5,"Doherty"],[967.3,-450.3,1176.7,-217.9,"Hilltop Farm"],[-926.1,1398.7,-719.2,1634.6,"Las Barrancas"],[1817.3,1469.2,2027.4,1703.2,"Pirates in Men's Pants"],[-2867.8,277.4,-2593.4,458.4,"City Hall"],[-2646.4,-355.4,-2270.0,-222.5,"Avispa Country Club"],[2027.4,863.2,2087.3,1703.2,"The Strip"],[-2593.4,-222.5,-2411.2,54.7,"Hashbury"],[1852.0,-2394.3,2089.0,-2179.2,"Los Santos International"],[1098.3,1726.2,1197.3,2243.2,"Whitewood Estates"],[1812.6,-2179.2,1970.6,-1852.8,"El Corona"],[-1700.0,744.2,-1580.0,1176.5,"Downtown"],[-2178.6,-1250.9,-1794.9,-1115.5,"Foster Valley"],[1166.5,795.0,1375.6,1044.6,"Blackfield Intersection"],[-354.3,2580.3,-133.6,2816.8,"Las Payasadas"],[-936.6,2611.4,-715.9,2847.9,"Valle Ocultado"],[1916.9,-233.3,2131.7,13.8,"Fisher's Lagoon"],[2222.5,-1852.8,2632.8,-1722.3,"Ganton"],[2450.3,385.5,2759.2,562.3,"San Andreas Sound"],[-1213.9,-730.1,-1132.8,-50.0,"Easter Bay Airport"],[1817.3,2011.8,2106.7,2202.7,"Redsands East"],[2087.3,1543.2,2437.3,1703.2,"Caligula's Palace"],[2087.3,1383.2,2437.3,1543.2,"Royal Casino"],[72.6,-1235.0,321.3,-1008.1,"Richman"],[2437.3,1783.2,2685.1,2012.1,"Starfish Casino"],[1400.9,-2669.2,2189.8,-2597.2,"Los Santos International"],[1281.1,-452.4,1641.1,-290.9,"Mulholland"],[-1982.3,744.1,-1871.7,1274.2,"Downtown"],[2576.9,62.1,2759.2,385.5,"Hankypanky Point"],[2498.2,2626.5,2749.9,2861.5,"K.A.C.C. Military Fuels"],[1777.3,863.2,1817.3,2342.8,"Harry Gold Parkway"],[2324.0,-2302.3,2703.5,-2145.1,"Ocean Docks"],[321.3,-1044.0,647.5,-860.6,"Richman"],[-1000.0,400.0,-700.0,600.0,"Liberty City"],[1558.0,596.3,1823.0,823.2,"Randolph Industrial Estate"],[2632.8,-1852.8,2959.3,-1668.1,"East Beach"],[2749.9,1198.9,2923.3,1548.9,"Linden Station"],[19.6,-404.1,349.6,-220.1,"Blueberry"],[1812.6,-1350.7,2056.8,-1100.8,"Glen Park"],[-1993.2,265.2,-1794.9,578.3,"Downtown"],[1377.3,2243.2,1704.5,2433.2,"Redsands West"],[321.3,-1235.0,647.5,-1044.0,"Richman"],[-2741.4,1659.6,-2616.4,2175.1,"Gant Bridge"],[-90.2,1286.8,153.8,1554.1,"Lil' Probe Inn"],[-187.7,-1596.7,17.0,-1276.6,"Flint Intersection"],[2281.4,-1135.0,2632.7,-945.0,"Las Colinas"],[2749.9,1548.9,2923.3,1937.2,"Sobell Rail Yards"],[2011.9,2202.7,2237.4,2508.2,"The Emerald Isle"],[-208.5,2123.0,114.0,2337.1,"El Castillo del Diablo"],[-2741.0,458.4,-2533.0,793.4,"Santa Flora"],[2703.5,-2126.9,2959.3,-1852.8,"Playa del Seville"],[926.9,-1577.5,1370.8,-1416.2,"Market"],[-2593.4,54.7,-2411.2,458.4,"Queens"],[1098.3,2243.2,1377.3,2507.2,"Pilson Intersection"],[-1871.7,744.1,-1701.3,1176.4,"Financial"],[2121.4,2663.1,2498.2,2861.5,"Spinybed"],[2437.3,1383.2,2624.4,1783.2,"Pilgrim"],[964.3,1403.2,1197.3,1726.2,"Blackfield"],[-410.0,1403.3,-137.9,1681.2,"The Big Ear"],[580.7,-674.8,861.0,-404.7,"Dillimore"],[-1645.2,2498.5,-1372.1,2777.8,"El Quebrados"],[-2533.0,1358.9,-1996.6,1501.2,"Esplanade North"],[-1499.8,-50.0,-1242.9,249.9,"Easter Bay Airport"],[1414.0,-768.0,1667.6,-452.4,"Mulholland"],[2747.7,-1498.6,2959.3,-1120.0,"East Beach"],[-2030.1,-2174.8,-1820.6,-1771.6,"Shady Creeks"],[1072.6,-1416.2,1370.8,-1130.8,"Market"],[1997.2,596.3,2377.3,823.2,"Rockshore West"],[1534.5,2583.2,1848.4,2863.2,"Prickle Pine"],[-1794.9,-50.0,-1499.8,249.9,"Easter Basin"],[-1166.9,-1856.0,-815.6,-1602.0,"Leafy Hollow"],[1457.3,863.2,1777.4,1143.2,"LVA Freight Depot"],[1117.4,2507.2,1534.5,2723.2,"Prickle Pine"],[104.5,-220.1,349.6,152.2,"Blueberry"],[-464.5,2217.6,-208.5,2580.3,"El Castillo del Diablo"],[-2078.6,578.3,-1499.8,744.2,"Downtown"],[2537.3,676.5,2902.3,943.2,"Rockshore East"],[-2741.0,793.4,-2533.0,1268.4,"Paradiso"],[2087.3,1203.2,2640.4,1383.2,"The Camel's Toe"],[2162.3,2012.1,2685.1,2202.7,"Old Venturas Strip"],[-2533.0,578.3,-2274.1,968.3,"Juniper Hill"],[-2533.0,968.3,-2274.1,1358.9,"Juniper Hollow"],[2237.4,2202.7,2536.4,2542.5,"Roca Escalante"],[2685.1,1055.9,2749.9,2626.5,"Julius Thruway East"],[647.7,-2173.2,930.2,-1804.2,"Verona Beach"],[-2178.6,-599.8,-1794.9,-324.1,"Foster Valley"],[-901.1,2221.8,-592.0,2571.9,"Arco del Oeste"],[-792.2,-698.5,-452.4,-380.0,"Fallen Tree"],[-968.7,1929.4,-481.1,2155.2,"The Sherman Dam"],[-1996.6,1358.9,-1524.2,1592.5,"Esplanade North"],[-1499.8,578.3,-1339.8,1274.2,"Esplanade East"],[-2411.2,-222.5,-2173.0,265.2,"Garcia"],[1119.5,119.5,1451.4,493.3,"Montgomery"],[2749.9,1937.2,2921.6,2669.7,"Creek"],[1249.6,-2394.3,1852.0,-2179.2,"Los Santos International"],[72.6,-2173.2,342.6,-1684.6,"Santa Maria Beach"],[1463.9,-1150.8,1812.6,-768.0,"Mulholland Intersection"],[-2324.9,-2584.2,-1964.2,-2212.1,"Angel Pine"],[37.0,2337.1,435.9,2677.9,"Verdant Meadows"],[338.6,1228.5,664.3,1655.0,"Octane Springs"],[2087.3,943.2,2623.1,1203.2,"Come-A-Lot"],[1236.6,1883.1,1777.3,2142.8,"Redsands West"],[342.6,-2173.2,647.7,-1684.6,"Santa Maria Beach"],[1249.6,-2179.2,1692.6,-1842.2,"Verdant Bluffs"],[1236.6,1203.2,1457.3,1883.1,"Las Venturas Airport"],[-594.1,-1648.5,-187.7,-1276.6,"Flint Range"],[930.2,-2488.4,1249.6,-2006.7,"Verdant Bluffs"],[2160.2,-149.0,2576.9,228.3,"Palomino Creek"],[2373.7,-2697.0,2809.2,-2330.4,"Ocean Docks"],[-1209.6,-1317.1,-908.1,-787.3,"The Farm"],[-1213.9,-50.0,-947.9,578.3,"Easter Bay Airport"],[883.3,1726.2,1098.3,2507.2,"Whitewood Estates"],[337.2,710.8,860.5,1031.7,"Hunter Quarry"],[-2274.1,744.1,-1982.3,1358.9,"Calton Heights"],[-1794.9,249.9,-1242.9,578.3,"Easter Basin"],[-2173.0,-222.5,-1794.9,265.2,"Doherty"],[-376.2,826.3,123.7,1220.4,"Fort Carson"],[-2178.6,-1115.5,-1794.9,-599.8,"Foster Valley"],[-2994.4,-222.5,-2593.4,277.4,"Ocean Flats"],[508.1,-139.2,1306.6,119.5,"Fern Ridge"],[-2741.0,2175.1,-2353.1,2722.7,"Bayside"],[1457.3,1203.2,1777.3,1883.1,"Las Venturas Airport"],[-319.6,-220.1,104.5,293.3,"Blueberry Acres"],[-2994.4,458.4,-2741.0,1339.6,"Palisades"],[2285.3,-768.0,2770.5,-269.7,"North Rock"],[1382.7,-2730.8,2201.8,-2394.3,"Los Santos International"],[-2994.4,-811.2,-2178.6,-430.2,"Missionary Hill"],[-1794.9,-730.1,-1213.9,-50.0,"Easter Bay Airport"],[-947.9,-304.3,-319.6,327.0,"The Panopticon"],[-1820.6,-2643.6,-1226.7,-1771.6,"Shady Creeks"],[-1166.9,-2641.1,-321.7,-1856.0,"Back o Beyond"]];
const NV_DISTRICT_RU=Object.freeze({"Garcia":"Гарсия","Avispa Country Club":"Загородный клуб «Ависпа»","Shady Cabin":"Тенистая хижина","East Los Santos":"Восточный Лос-Сантос","LVA Freight Depot":"Грузовой терминал Лас-Вентураса","Blackfield Intersection":"Развязка Блэкфилд","Temple":"Темпл","Easter Bay Airport":"Аэропорт Истер-Бей","Los Flores":"Лос-Флорес","Easter Bay Chemicals":"Химзавод Истер-Бей","Downtown Los Santos":"Центр Лос-Сантоса","Esplanade East":"Восточная Эспланада","Montgomery Intersection":"Развязка Монтгомери","Frederick Bridge":"Мост Фредерика","Unity Station":"Станция Юнити","Jefferson":"Джефферсон","Mulholland":"Малхолланд","Julius Thruway West":"Западная магистраль Джулиуса","Starfish Casino":"Казино «Старфиш»","Julius Thruway North":"Северная магистраль Джулиуса","Rodeo":"Родео","Redsands West":"Западный Редсэндс","Little Mexico":"Маленькая Мексика","Beacon Hill":"Бикон-Хилл","Market Station":"Станция Маркет","Richman":"Ричман","The Strip":"Стрип","Linden Station":"Станция Линден","Conference Center":"Конференц-центр","Montgomery":"Монтгомери","Foster Valley":"Фостер-Вэлли","Blackfield Chapel":"Часовня Блэкфилд","Yellow Bell Station":"Станция Йеллоу-Белл","Aldea Malvada":"Альдеа-Мальвада","Las Colinas":"Лас-Колинас","Willowfield":"Уиллоуфилд","Queens":"Куинс","Julius Thruway East":"Восточная магистраль Джулиуса","Cranberry Station":"Станция Крэнберри","Las Brujas":"Лас-Брухас","Vinewood":"Вайнвуд","Los Santos International":"Международный аэропорт Лос-Сантоса","Hampton Barns":"Хэмптон-Барнс","Kincaid Bridge":"Мост Кинкейда","Verona Beach":"Пляж Верона","Commerce":"Коммерс","Julius Thruway South":"Южная магистраль Джулиуса","Idlewood":"Айдлвуд","Ocean Docks":"Оушен-Докс","Glen Park":"Глен-Парк","Martin Bridge":"Мост Мартина","Marina":"Марина","Las Venturas Airport":"Аэропорт Лас-Вентураса","The Mako Span":"Мост Мако","Pershing Square":"Площадь Першинга","Gant Bridge":"Мост Ганта","Roca Escalante":"Рока-Эскаланте","Market":"Маркет","King's":"Кингс","Redsands East":"Восточный Редсэндс","Downtown":"Центр города","Ocean Flats":"Оушен-Флэтс","Greenglass College":"Колледж Грингласс","Regular Tom":"Регьюлар-Том","Caligula's Palace":"Дворец Калигулы","Pilgrim":"Пилигрим","The Clown's Pocket":"Казино «Карман клоуна»","Prickle Pine":"Прикл-Пайн","Garver Bridge":"Мост Гарвера","Verdant Bluffs":"Вердант-Блаффс","Rockshore West":"Западный Рокшор","East Beach":"Восточный пляж","Fallow Bridge":"Мост Фэллоу","Chinatown":"Китайский квартал","El Castillo del Diablo":"Эль-Кастильо-дель-Дьябло","The Visage":"Визаж","Green Palms":"Грин-Палмс","Ganton":"Гантон","Esplanade North":"Северная Эспланада","The High Roller":"Хай-Роллер","Last Dime Motel":"Мотель «Последний дайм»","Bayside Marina":"Пристань Бэйсайд","El Corona":"Эль-Корона","The Pink Swan":"Розовый лебедь","Robada Intersection":"Развязка Робада","Linden Side":"Линден-Сайд","Battery Point":"Бэттери-Пойнт","The Four Dragons Casino":"Казино «Четыре дракона»","Blackfield":"Блэкфилд","Doherty":"Доэрти","Hilltop Farm":"Ферма на холме","Las Barrancas":"Лас-Барранкас","Pirates in Men's Pants":"Пираты в штанах","City Hall":"Мэрия","Hashbury":"Хэшбери","Whitewood Estates":"Уайтвуд-Эстейтс","Las Payasadas":"Лас-Паясадас","Valle Ocultado":"Валье-Окультадо","Fisher's Lagoon":"Рыбацкая лагуна","San Andreas Sound":"Пролив Сан-Андреас","Royal Casino":"Королевское казино","Hankypanky Point":"Ханкипанки-Пойнт","K.A.C.C. Military Fuels":"Военная топливная база K.A.C.C.","Harry Gold Parkway":"Шоссе Гарри Голда","Liberty City":"Либерти-Сити","Randolph Industrial Estate":"Промзона Рэндольф","Blueberry":"Блуберри","Lil' Probe Inn":"Лил-Проб-Инн","Flint Intersection":"Развязка Флинт","Sobell Rail Yards":"Железнодорожное депо Собелл","The Emerald Isle":"Изумрудный остров","Santa Flora":"Санта-Флора","Playa del Seville":"Плайя-дель-Севиль","Pilson Intersection":"Развязка Пилсон","Financial":"Финансовый район","Spinybed":"Спайнибед","The Big Ear":"Большое ухо","Dillimore":"Диллимор","El Quebrados":"Эль-Кебрадос","Shady Creeks":"Шейди-Крикс","Easter Basin":"Истер-Бейсин","Leafy Hollow":"Лифи-Холлоу","Rockshore East":"Восточный Рокшор","Paradiso":"Парадизо","The Camel's Toe":"Кэмелс-Тоу","Old Venturas Strip":"Старый Стрип Вентураса","Juniper Hill":"Джунипер-Хилл","Juniper Hollow":"Джунипер-Холлоу","Arco del Oeste":"Арко-дель-Оэсте","Fallen Tree":"Упавшее дерево","The Sherman Dam":"Плотина Шермана","Creek":"Крик","Santa Maria Beach":"Пляж Санта-Мария","Mulholland Intersection":"Развязка Малхолланд","Angel Pine":"Энджел-Пайн","Verdant Meadows":"Вердант-Медоус","Octane Springs":"Октан-Спрингс","Come-A-Lot":"Кам-Э-Лот","Flint Range":"Хребет Флинт","Palomino Creek":"Паломино-Крик","The Farm":"Ферма","Hunter Quarry":"Карьер Хантер","Calton Heights":"Калтон-Хайтс","Fort Carson":"Форт Карсон","Fern Ridge":"Ферн-Ридж","Bayside":"Бэйсайд","Blueberry Acres":"Блуберри-Эйкрс","Palisades":"Пэлисейдс","North Rock":"Северная скала","Missionary Hill":"Миссионери-Хилл","The Panopticon":"Паноптикон","Back o Beyond":"Бэк-о-Бейонд"});
const inZone = (z,x,y) => x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3];
function getCityDistrict(x,y) {
  const region = NV_REGIONS.find(z=>inZone(z,x,y));
  const district = NV_DISTRICTS.find(z=>inZone(z,x,y));
  return {city:region ? (({'Bone County':'Боун-Каунти','Tierra Robada':'Тиерра-Робада','Red County':'Ред-Каунти','Flint County':'Флинт-Каунти','Whetstone':'Уэтстоун'})[region[4]]||region[4]) : 'Сан-Андреас',dist:district ? (NV_DISTRICT_RU[district[4]]||district[4]) : (region ? 'Окрестности' : 'За пределами города')};
}
const PREF_KEY='nevada.hud.radar.v2';
// The supported native radar is the one full-fidelity map: real blips, checkpoints, GPS, heading and player marker.
// Atlas remains experimental, disabled until native hide and full markers are supported and verified.
const NV_ATLAS_AVAILABLE=false;
const DEFAULT_PREF=Object.freeze({hud:true,radar:true,radarMode:'native',radarZoom:1});
function validatedPref(value,base=DEFAULT_PREF) {
  value=(value && typeof value==='object') ? value : {};
  return {hud:typeof value.hud==='boolean'?value.hud:base.hud,
    radar:typeof value.radar==='boolean'?value.radar:base.radar,
    radarMode:value.radarMode==='native'||(NV_ATLAS_AVAILABLE&&value.radarMode==='cef')?value.radarMode:(NV_ATLAS_AVAILABLE?base.radarMode:'native'),
    radarZoom:[0.75,1,1.5].includes(value.radarZoom)?value.radarZoom:base.radarZoom};
}
let prefs={...DEFAULT_PREF};
try {prefs=validatedPref(JSON.parse(localStorage.getItem(PREF_KEY)||'null'));} catch (_) {}
window.NevadaHudSettings=Object.freeze({get:()=>({...prefs}),status:()=>({requested:prefs.radar?prefs.radarMode:'off',effective:confirmedRadarMode(),pending:radarCtl.pending,failed:radarCtl.failed,atlasAvailable:NV_ATLAS_AVAILABLE}),set(patch){
  prefs=validatedPref(patch,prefs);try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs));}catch(_){}
  if(patch&&('radarMode' in patch||'radar' in patch))radarCtl.wanted=null;
  schedule();return {...prefs};
},reset(){prefs={...DEFAULT_PREF};try{localStorage.removeItem(PREF_KEY);}catch(_){}radarCtl.wanted=null;schedule();return {...prefs};}});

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
 .brand-row{gap:6px;align-items:center;white-space:nowrap;line-height:1}
 .brand-mid-logo{display:block;width:42px;height:42px;object-fit:contain;filter:drop-shadow(0 1px 5px rgba(48,170,235,.35)) drop-shadow(0 1px 2px #000)}
 .brand-text{display:flex;flex-direction:column;align-items:flex-start;gap:2px;line-height:1}
 .brand-text b:first-child{font-size:18px;letter-spacing:.04em;font-weight:900}
 .brand-text b:last-child{font-size:13px;letter-spacing:.20em;font-weight:800;color:#e3e7ed}
 .x2{font-size:11px;padding:3px 8px;align-self:flex-end;background:#d63b47}
 /* Vitals retain one stable neutral face; only the opaque circular arc shows the fraction. */
 .circ{background:radial-gradient(circle at 50% 40%,#23252d 0%,#181a20 70%)}
 .circ .fill{display:none!important}
 .circ .ring-bg{stroke:rgba(255,255,255,.15);stroke-width:3.6}
 .circ .ring-fg{stroke-width:3.6;opacity:1;stroke-dasharray:${RING_CIRC.toFixed(2)} ${RING_CIRC.toFixed(2)};transition:stroke-dashoffset .15s ease-out}
 .circ-in b{font-size:12px;line-height:1;font-weight:900;text-shadow:0 1px 3px #000}
 
.cash-ico{background:none;box-shadow:none;width:auto;height:auto;color:#58d88a;font-size:23px;text-shadow:0 2px 6px rgba(0,0,0,0.85)}
.cash-wrap{position:relative}
.cash-delta{color:#ff4757}
.cash-delta{position:absolute;top:calc(100% + 3px);right:0;font:800 16px/1.1 "Segoe UI",Inter,Tahoma,Arial,sans-serif;white-space:nowrap;letter-spacing:.01em;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,0.85)}
.circ-in svg{fill:currentColor;filter:drop-shadow(0 1px 2px #08080b) drop-shadow(0 0 1px #08080b)}
#mm-wrap{min-width:0;width:clamp(186px,min(17vw,32vh),330px);bottom:2.8vh;left:2.05vw;gap:6px}
.mm-frame:before{content:'';display:block;padding-top:62.5%}
 .mm-frame{aspect-ratio:auto;background:#273a45;border-radius:11px;border-color:rgba(255,255,255,.32);box-shadow:0 5px 16px rgba(0,0,0,.50)}
 .mm-frame[data-mode="cef"]{background:#324653;border-color:rgba(255,255,255,.45)}
 /* No map/arrow is drawn by CEF in native mode. Only a transparent position-matched annotation layer. */
 #mm-wrap[data-render="native"]{gap:4px;max-width:none;min-width:0}
 #mm-wrap[data-render="native"] .mm-loc{width:max-content;min-width:0;max-width:min(380px,90vw);text-shadow:0 1px 5px #000;white-space:normal;line-height:1.15}
 #mm-wrap[data-render="native"] .mm-loc .mm-city{max-width:none;flex-shrink:0}
 #mm-wrap[data-render="native"] .mm-loc .mm-dist{overflow:visible;text-overflow:clip;white-space:normal}
 #mm-wrap[data-render="native"] .mm-frame{background:transparent!important;border:none;box-shadow:none;border-radius:0;overflow:visible}
 #mm-wrap[data-render="native"] .mm-frame:before{display:none}
 #mm-wrap[data-render="native"] .mm-frame .mm-date{top:calc(100% + 2px);bottom:auto;left:0;right:auto;width:max-content;max-width:90vw;min-width:130px;padding:3px 7px;background:rgba(10,14,18,.65);border-radius:0 0 6px 6px;white-space:nowrap}
 #mm-wrap[data-render="native"] .mm-safe{position:static;align-self:flex-start;padding:3px 7px;transform:none;display:none;width:max-content;max-width:90vw}
 #mm-wrap[data-render="native"] .mm-safe.active{display:inline-flex}
 #mm-wrap[data-render="native"] .mm-gz-wave{bottom:0;opacity:0;height:52%;border-radius:0 0 5px 5px;overflow:visible!important;filter:none;border-bottom:2px solid rgba(74,222,128,.72);box-shadow:0 7px 12px -5px rgba(34,197,94,.80);animation:none!important;pointer-events:none}
 #mm-wrap[data-render="native"] .mm-gz-wave svg{display:none!important}
 #mm-wrap[data-render="native"] .mm-gz-wave.active{opacity:1;animation:none!important}
 #mm-wrap[data-render="native"][data-native-style="0"] .mm-gz-wave{display:none!important} /* stock widescreen variants differ horizontally; don't cover its true blips */
 
 #mm-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;filter:saturate(.78) brightness(.80)}
 #mm-canvas[hidden],#mm-marker[hidden],#mm-compass[hidden],#mm-interior[hidden]{display:none!important}
 #mm-marker{position:absolute;left:50%;top:50%;width:18px;height:18px;margin-left:-9px;margin-top:-9px;filter:drop-shadow(0 1px 3px #000);transform-origin:center;z-index:3;pointer-events:none;transition:transform .10s linear}
 #mm-marker svg{display:block;width:100%;height:100%}
 #mm-compass{position:absolute;right:5px;top:3px;font-size:10px;font-weight:900;color:#fff;text-shadow:0 1px 3px #000;z-index:3}
 #mm-interior{position:absolute;top:5px;left:6px;color:#fff;font-size:9.5px;font-weight:700;text-shadow:0 1px 3px #000;z-index:3}
 #mm-wrap[hidden],#hud[hidden]{display:none!important}
 .mm-loc{min-width:0}.mm-city{flex-shrink:0;max-width:48%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .mm-dist{min-width:0}
 .mm-gz-wave{z-index:1;height:52%;filter:drop-shadow(0 -3px 8px rgba(34,197,94,.20))}.mm-safe{z-index:4}.mm-date{z-index:2;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.18));padding:5px 9px 5px}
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
      <div class="brand-row" aria-label="Nevada Online"><img class="brand-mid-logo" src="${asset('./n.webp')}" alt=""><div class="brand-text"><b>NEVADA</b><b>ONLINE</b></div></div><span class="x2" id="xpd" title="Опыт ×4 к PayDay" aria-label="Опыт ×4 к PayDay" hidden>x4</span>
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
      <span class="cash-delta" id="cash-delta" hidden aria-hidden="true"></span>
    </div>
    <div class="mic" data-state="0">
      <svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zm5-3a1 1 0 1 0-2 0 3 3 0 0 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11z"/></svg>
      <i></i>
    </div>
  </footer>
</main>

<section id="mm-wrap" hidden>
    <div class="mm-safe" id="mm-safe">
      <svg viewBox="0 0 24 24"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>
      <span>Безопасно</span>
    </div>
  <div class="mm-loc">
    <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/></svg>
    <span class="mm-city" id="mm-city">Los Santos</span>
    <span class="mm-dist" id="mm-dist">Центр города</span>
  </div>
  <div class="mm-frame" id="mm-frame" data-mode="native">
    <div class="mm-gz-wave" id="mm-gz-wave">
      <svg viewBox="0 0 300 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="gzGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.06"/>
            <stop offset="55%" stop-color="#22c55e" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#16a34a" stop-opacity="0.46"/>
          </linearGradient>
        </defs>
        <path d="M0,32 C60,8 120,48 180,26 C235,6 270,30 300,18 L300,100 L0,100 Z" fill="url(#gzGrad)"/>
      </svg>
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
const cashDeltaEl = root.getElementById('cash-delta');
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
  // Enlarge only the cohesive top-right HUD by 9%; keep its anchor and inner proportions.
  const scale = 1.09 * Math.min(innerWidth * 0.26, Math.max(250, innerHeight * 0.29)) / 308;
  hud.style.transform = 'scale(' + scale + ')';
}
resize();
window.addEventListener('resize', resize);

function setCircle(i, value, maxValue=100) {
  if(!Number.isFinite(value))return;
  const c=circles[i],n=Math.max(0,Math.round(value));
  const max=Number.isFinite(maxValue)&&maxValue>0?maxValue:100;
  const pct=Math.max(0,Math.min(100,n*100/max));
  const key=String(n)+':'+pct.toFixed(2);if(c.dataset.value===key)return;
  c.dataset.value=key;c.dataset.percent=pct.toFixed(2);
  const ring=c.querySelector('.ring-fg');
  if(ring){ring.style.strokeDashoffset=(RING_CIRC*(1-pct/100)).toFixed(2);ring.style.visibility=pct>0?'visible':'hidden';}
  c.querySelector('b').textContent=String(n);
}

const CASH_INIT_MS=1000, CASH_SPEND_MS=2400;
const formatCash=value=>String(value).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const cashDisplay={id:null,last:NaN,armedAt:0,spent:0,timer:0,auth:false};
function clearCashSpend(){
  if(cashDisplay.timer){clearTimeout(cashDisplay.timer);cashDisplay.timer=0;}
  cashDisplay.spent=0;
  cashDeltaEl.hidden=true;cashDeltaEl.textContent='';
}
function resetCashSession(){
  clearCashSpend();cashDisplay.id=null;cashDisplay.last=NaN;cashDisplay.armedAt=0;
}
// Auth is intercepted by fammenu.js before its event wrapper forwards it here.
window.addEventListener('nvHudCashAuthView',e=>{cashDisplay.auth=e.detail===true;resetCashSession();});
window.addEventListener('pagehide',resetCashSession);
function seedCashSession(id,cash){
  if(cashDisplay.auth||!Number.isInteger(id)||id<0||id>=1000||!Number.isSafeInteger(cash))return;
  if(cashDisplay.id===id)return;
  resetCashSession();cashDisplay.id=id;cashDisplay.last=cash;cashDisplay.armedAt=Date.now()+CASH_INIT_MS;
}
function observeCash(cash){
  // Only gameplay's native onLocalPedMoney samples enter here. No forecast/quote or account balance events.
  if(cashDisplay.auth||cashDisplay.id===null||cashDisplay.id!==data.id||!Number.isSafeInteger(cash))return;
  const old=cashDisplay.last;
  cashDisplay.last=cash;
  if(!Number.isSafeInteger(old)||cash===old||Date.now()<cashDisplay.armedAt)return;
  if(cash>old){clearCashSpend();return;}
  cashDisplay.spent+=old-cash;
  if(!Number.isSafeInteger(cashDisplay.spent))cashDisplay.spent=old-cash;
  cashDeltaEl.textContent='\u2212$'+formatCash(cashDisplay.spent);
  cashDeltaEl.hidden=false;
  if(cashDisplay.timer)clearTimeout(cashDisplay.timer);
  cashDisplay.timer=setTimeout(clearCashSpend,CASH_SPEND_MS);
}
function serverFrame(id, food, cash) {
  idEl.textContent = String(id);
  seedCashSession(id,cash);
  cashEl.textContent = formatCash(cash);
  circles[2].hidden = food < 0;
  if(Number.isFinite(food)&&food>=0)setCircle(2,food,100);
}

function applyMeta() {
  onlineEl.textContent = String(Math.max(0, meta.online | 0));
  xpdEl.hidden=meta.effectiveExp!==4; // Only the authoritative effective x4 EXP reward, never a stale configured multiplier.
  const safe=Boolean(meta.gz);mmGzWave.classList.toggle('active',safe);mmSafe.classList.toggle('active',safe);
}
const mmFrame=root.getElementById('mm-frame');
const nativePose={x:NaN,y:NaN,z:NaN,angle:NaN,posAt:0,angleAt:0};
const displayPose={x:NaN,y:NaN,angle:0,worldKey:''};
let radarEligible=false,radarConnected=false;
const SEQ_KEY='nevada.radar.seq.v1';let radarSeq=Date.now()%1000000000;
try{const n=Number(localStorage.getItem(SEQ_KEY));if(Number.isSafeInteger(n)&&n>0&&n<2147483640)radarSeq=Math.max(radarSeq,n);}catch(_){}
const radarCtl={connected:false,wanted:null,requestMode:'native',seq:0,pending:false,attempts:0,lastSend:0,ackMode:'native',ackAt:0,failed:false};
function nextRadarSeq(){radarSeq=radarSeq>=2147483646?1:radarSeq+1;try{localStorage.setItem(SEQ_KEY,String(radarSeq));}catch(_){}return radarSeq;}
function confirmedRadarMode(){return radarCtl.ackAt&&Date.now()-radarCtl.ackAt<4500?radarCtl.ackMode:'native';}
function beginRadarRequest(mode){radarCtl.requestMode=mode;radarCtl.seq=nextRadarSeq();radarCtl.pending=false;radarCtl.attempts=0;radarCtl.lastSend=0;radarCtl.ackAt=0;radarCtl.ackMode='native';}
function sendRadarRequest(){
  radarCtl.pending=true;radarCtl.attempts++;radarCtl.lastSend=Date.now();
  try {const msg='nvradar|mode|'+radarCtl.requestMode+'|'+radarCtl.seq;if(typeof api.SendMessage==='function')api.SendMessage(msg,0);else if(typeof window.cefSendMessage==='function')window.cefSendMessage(msg,0);}
  catch(_){}
}
function syncRadarMode(canSend,desired){
  const now=Date.now();
  if(!canSend){if(radarCtl.connected){radarCtl.connected=false;radarCtl.wanted=null;radarCtl.pending=false;radarCtl.ackAt=0;radarCtl.ackMode='native';}return;}
  if(!radarCtl.connected){radarCtl.connected=true;radarCtl.wanted=null;}
  if(radarCtl.wanted!==desired){radarCtl.wanted=desired;radarCtl.failed=false;beginRadarRequest(desired);sendRadarRequest();return;}
  if(radarCtl.pending&&now-radarCtl.lastSend>=1050){
    if(radarCtl.attempts<3){sendRadarRequest();return;}
    radarCtl.pending=false;radarCtl.failed=true;
    if(radarCtl.requestMode!=='native'){beginRadarRequest('native');sendRadarRequest();return;}
    radarCtl.ackAt=0;radarCtl.ackMode='native';return;
  }
  if(!radarCtl.pending&&!radarCtl.failed&&radarCtl.ackMode!=='native'&&now-radarCtl.ackAt>=2500){radarCtl.attempts=0;sendRadarRequest();}
}
function onRadarAck(vals){
  const seq=Number(vals?.[0]),mode=vals?.[1];
  if(!Number.isSafeInteger(seq)||seq!==radarCtl.seq||mode!==radarCtl.requestMode||!radarCtl.connected||!['native','cef','off'].includes(mode))return;
  radarCtl.pending=false;radarCtl.attempts=0;radarCtl.ackMode=mode;radarCtl.ackAt=Date.now();schedule();
}
function wantedRadarMode(pos){return !prefs.radar?'off':(NV_ATLAS_AVAILABLE&&prefs.radarMode==='cef'&&poseValid(pos.x,pos.y)?'cef':'native');}

const poseValid=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<20000&&Math.abs(y)<20000;
function positionNow(){
  const t=Date.now(),nativeFresh=t-nativePose.posAt<1600&&poseValid(nativePose.x,nativePose.y);
  return {x:nativeFresh?nativePose.x:meta.x,y:nativeFresh?nativePose.y:meta.y,
    z:nativeFresh?nativePose.z:meta.z,angle:t-nativePose.angleAt<1600&&Number.isFinite(nativePose.angle)?nativePose.angle:(Number.isFinite(meta.angle)?meta.angle:0),
    interior:meta.interior,world:meta.world,label:meta.label};
}
// Native position is provided by authoritative server metadata; no speculative native marker or canvas calls.
function pollRadar(){if(radarCtl.connected&&(radarCtl.pending||radarCtl.ackMode!=='native'))schedule();}
const radarTimer=setInterval(pollRadar,350);
window.addEventListener('pagehide',()=>{clearInterval(radarTimer);if(radarCtl.connected&&radarCtl.requestMode!=='native'){beginRadarRequest('native');sendRadarRequest();}},{once:true});
function nativeGeometry(style){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  if(style>=1&&style<=3){const scale=Math.min(w,h)/1080,rx=Math.floor(135*scale),ry=rx;return {left:Math.floor(190*scale)-rx,bottom:Math.floor(185*scale)-ry,width:rx*2,height:ry*2};}
  if(style===0){
    // Stock GTA Y bounds are invariant, and the bundled widescreen fix uses the height-based X scale.
    // Keep annotations outside the ordinary radar, where the unmodified widescreen variant cannot obscure blips.
    const sx=h/540,sy=h/448;return {left:40*sx,bottom:28*sy,width:94*sx,height:76*sy};
  }
  return null;
}
function renderRadar(){
  const pos=positionNow(),valid=poseValid(pos.x,pos.y),interior=Number(pos.interior)>0||!!pos.label;
  const wanted=wantedRadarMode(pos);syncRadarMode(radarConnected,wanted);
  const geometry=nativeGeometry(meta.nativeRadarStyle),isNative=radarEligible&&prefs.radar&&valid&&wanted==='native'&&!!geometry;
  mmWrap.hidden=!isNative;
  if(!isNative)return;
  const loc=interior?{city:pos.label?'Шахта':'Интерьер',dist:pos.label||('№ '+pos.interior)}:getCityDistrict(pos.x,pos.y);
  if(mmCity.textContent!==loc.city)mmCity.textContent=loc.city;if(mmDist.textContent!==loc.dist)mmDist.textContent=loc.dist;
  mmWrap.dataset.render='native';mmWrap.dataset.nativeStyle=String(meta.nativeRadarStyle);mmFrame.dataset.mode='native';
  mmWrap.style.left=geometry.left+'px';mmWrap.style.bottom=geometry.bottom+'px';mmWrap.style.width=geometry.width+'px';mmFrame.style.height=geometry.height+'px';
}

window.addEventListener('resize',schedule);

function stats(hp, armour, weapon, loaded, all, maxHp, maxArmor) {
  setCircle(0,hp,maxHp);
  setCircle(1,armour,maxArmor);
  if(!Number.isFinite(weapon))return;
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
  if (!counted || !Number.isFinite(all)) {
    ammo.hidden = true;
    wslot.classList.remove('has-ammo');
    return;
  }
  ammo.hidden = false;
  wslot.classList.add('has-ammo');
  const full = Math.max(0, all);
  const a = String(Math.max(0, Math.min(Number.isFinite(loaded)?loaded:0, full)));
  const b = String(full);
  clip.hidden = !magazine;
  asep.hidden = !magazine;
  clip.textContent = a;
  total.textContent = b;
}

const data = { food: -1, voice: 0 };
const meta = { online:0, xpd:0, effectiveExp:1, hp:NaN, armour:NaN, food:NaN, maxHp:100, maxArmor:100, vitalsAt:0, nativeRadarStyle:null, gz:0, x:NaN, y:NaN, wanted:0, z:NaN, angle:NaN, interior:0, world:0, label:'' };
const visibility={general:null,sa:null,vice:null};
let pending = false;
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
  const { id,cash,weapon,loaded,all,voice }=data;
  const authoritative=Date.now()-meta.vitalsAt<3500;
  const vital=(server,native)=>Number.isFinite(server)&&(authoritative||!Number.isFinite(native))?server:native;
  const hp=vital(meta.hp,data.hp),armour=vital(meta.armour,data.armour),food=Number.isFinite(meta.food)?meta.food:data.food;
  const nativeExists=!!document.querySelector('.arizona-hud,.vice-city-hud');
  const modeKnown=visibility.sa!==null||visibility.vice!==null;
  const allowed=modeKnown?Boolean(visibility.sa||visibility.vice):visibility.general!==false;
  radarEligible=allowed&&nativeExists;radarConnected=nativeExists&&Number.isFinite(id)&&id>=0&&id<1000;
  const shown=radarEligible&&[hp,armour,id,cash].every(Number.isFinite)&&id>=0&&id<1000;
  if (shown) {
    stats(hp,armour,weapon,loaded,all,meta.maxHp,meta.maxArmor);
    if (!Number.isFinite(loaded)) { clip.hidden = true; asep.hidden = true; }
    serverFrame(id, food, cash);
    const wl = Math.max(0, Math.min(6, Math.max(Number(data.wanted) || 0, Number(meta.wanted) || 0)));
    for (let si = 0; si < starEls.length; si += 1) starEls[si].classList.toggle('on', si < wl);
    micEl.dataset.state = voice;
  }
  applyMeta();renderRadar();
  hud.hidden=!shown||!prefs.hud;
  document.documentElement.classList.toggle('sparks-live',shown);
}
const mapping = {
  onPedHitpoints: 'hp', onPedArmor: 'armour', onLocalPedId: 'id', onMyId: 'id',
  onLocalPedMoney: 'cash', onPedWeaponId: 'weapon', onPedWeaponAmmoClip: 'loaded',
  onPedWeaponAmmoTotal: 'all', onVoiceState: 'voice', onPedWantedLevel: 'wanted', onLocalPedWanted: 'wanted'
};
for (const [name, key] of Object.entries(mapping)) {
  const previous = api[name];
  api[name] = function (...args) {
    const raw = args[args.length - 1];
    const n = Number(raw);
    const valid=key!=='cash'||(Number.isSafeInteger(n)&&(typeof raw==='number'||(typeof raw==='string'&&/^[+-]?\d+$/.test(raw.trim()))));
    if (valid && Number.isFinite(n) && data[key] !== n) {
      if(key==='id')resetCashSession();
      if(key==='cash')observeCash(n);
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

// Timed extraction is a passive overlay, independent of HUD visibility and focus.
const extract = document.createElement('div');
extract.id = 'sparks-extraction';
extract.style.cssText = 'position:fixed;left:50%;top:50%;width:124px;height:124px;transform:translate(-50%,-50%);pointer-events:none;user-select:none;z-index:6;color:#fff;text-align:center;font-family:Arial,sans-serif;display:none';
extract.innerHTML = '<svg width="124" height="124" viewBox="0 0 124 124" style="position:absolute;inset:0"><circle cx="62" cy="62" r="58" fill="none" stroke="rgba(180,180,180,.55)" stroke-width="2"/><circle data-progress cx="62" cy="62" r="58" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" transform="rotate(-90 62 62)"/></svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-shadow:0 1px 3px #000"><span data-seconds style="font-size:38px;line-height:1;font-weight:700"></span><span style="font-size:14px;line-height:20px">\u0414\u043e\u0431\u044b\u0447\u0430</span></div>';
document.body.appendChild(extract);
const extractArc=extract.querySelector('[data-progress]'), extractSeconds=extract.querySelector('[data-seconds]'), extractLength=2*Math.PI*58;
let extractRaf=0, extractTimeout=0, extractDeadline=0, extractTotal=0;
function stopExtraction(){
  if(extractRaf) cancelAnimationFrame(extractRaf);
  if(extractTimeout) clearTimeout(extractTimeout);
  extractRaf=extractTimeout=extractDeadline=extractTotal=0;
  extract.style.display='none';
}
function renderExtraction(){
  const remaining=Math.max(0,extractDeadline-performance.now());
  if(!remaining){stopExtraction();return;}
  const ratio=Math.max(0,Math.min(1,remaining/extractTotal));
  extractArc.style.strokeDasharray=String(extractLength);
  extractArc.style.strokeDashoffset=String(extractLength*(1-ratio));
  extractSeconds.textContent=String(Math.ceil(remaining/1000));
  extractRaf=requestAnimationFrame(renderExtraction);
}
function setExtraction(total, remaining){
  stopExtraction();
  if(!Number.isFinite(total)||!Number.isFinite(remaining)||total<=0||remaining<=0||remaining>total)return;
  extractTotal=total;extractDeadline=performance.now()+remaining;
  extract.style.display='block';renderExtraction();
  extractTimeout=setTimeout(stopExtraction,remaining);
}
window.addEventListener('pagehide',stopExtraction);
const dispatch = window.executeEvent;
if (typeof dispatch === 'function') {
  window.executeEvent = function (name, payload) {
    if(name==='event.nevada.extraction'){
      try{const a=typeof payload==='string'?JSON.parse(payload):payload;setExtraction(Number(a[0]),Number(a[1]));}catch(_){stopExtraction();}return;
    }
    if (name === 'event.nevada.iceFreeze') {
      try {
        const [ms] = typeof payload === 'string' ? JSON.parse(payload) : payload;
        setIceFx(Number(ms) || 0);
      } catch (_) { setIceFx(0); }
      return;
    }
    if(name==='event.nevada.radarModeAck'){
      try{const a=typeof payload==='string'?JSON.parse(payload):payload;onRadarAck(Array.isArray(a?.[0])?a[0]:a);}catch(_){}return;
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
          if(vals.length>=6)meta.wanted=Number(vals[5])||0;
          if(vals.length>=10){const oldInterior=meta.interior,oldWorld=meta.world;
            meta.z=Number(vals[6]);meta.angle=Number(vals[7]);meta.interior=Number(vals[8])||0;meta.world=Number(vals[9])||0;
            meta.label=typeof vals[10]==='string'?vals[10].slice(0,64):'';
            if(oldInterior!==meta.interior||oldWorld!==meta.world){nativePose.posAt=0;nativePose.angleAt=0;displayPose.worldKey='';}
          }
          if(vals.length>=17){
            const exp=Number(vals[11]),hp=Number(vals[12]),arm=Number(vals[13]),food=Number(vals[14]),mh=Number(vals[15]),ma=Number(vals[16]);
            meta.effectiveExp=Number.isFinite(exp)&&exp>=1?exp:1;
            if([hp,arm,food,mh,ma].every(Number.isFinite)&&hp>=0&&arm>=0&&food>=0&&food<=100&&mh>0&&ma>=0){meta.hp=hp;meta.armour=arm;meta.food=food;meta.maxHp=mh;meta.maxArmor=ma;meta.vitalsAt=Date.now();}
          }else meta.effectiveExp=1;
          if(vals.length>=18){const style=vals[17];if(Number.isInteger(style)&&style>=0&&style<=3)meta.nativeRadarStyle=style;}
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
          const v=value===true||value===1||value==='1'||value==='true';
          if(name==='event.hud.updateHudVisible'){visibility.general=v;if(!v){visibility.sa=false;visibility.vice=false;}}
          else if(name==='event.hudSA.updateSanAndreasHudVisible')visibility.sa=v;
          else visibility.vice=v;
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
