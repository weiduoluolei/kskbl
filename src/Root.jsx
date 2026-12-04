// src/Root.jsx — 第二次世界大战亚洲战场 v2（精细地图 + 修正镜头居中 + 高级光效）
// 合成 id: ShortCircuitVideo（对应 render.yml）

import * as Remotion from "remotion";
import React from "react";

const {
  AbsoluteFill,
  Audio: RemotionAudio,
  Composition,
  Sequence,
  interpolate,
  spring: _spring,
  useCurrentFrame,
  registerRoot,
  delayRender,
  continueRender,
} = Remotion;

const spring = (o) => _spring({ fps: 30, ...o });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

if (typeof document !== "undefined" && !document.getElementById("wf2")) {
  const st = document.createElement("style");
  st.id = "wf2";
  st.textContent = "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&display=swap');";
  document.head.appendChild(st);
}

const F = '"Noto Sans SC","Noto Sans CJK SC",sans-serif';
const TOTAL = 2250;
const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

const C = {
  ocean: "#020814", land: "#0a1828",
  red: "#ff2222", red2: "#ff4422",
  gold: "#ffd76a", amber: "#ff8822", blue: "#4488ff",
  text: "#e8f0ff", sub: "#556688", white: "#fff",
};

/* ========== 音效 ========== */
let AC = null;
const getCtx = () => { if (!AC) { const W = typeof window !== "undefined" ? window : globalThis; AC = W.AudioContext || W.webkitAudioContext; } return AC ? new AC() : null; };
const toWav = (buf) => {
  const nc = buf.numberOfChannels, len = buf.length * nc * 2, ab = new ArrayBuffer(44 + len), dv = new DataView(ab);
  const ws = (o, s) => { for (let k = 0; k < s.length; k++) dv.setUint8(o + k, s.charCodeAt(k)); };
  ws(0, "RIFF"); dv.setUint32(4, 36 + len, true); ws(8, "WAVE"); ws(12, "fmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, nc, true);
  dv.setUint32(24, buf.sampleRate, true); dv.setUint32(28, buf.sampleRate * nc * 2, true);
  dv.setUint16(32, nc * 2, true); dv.setUint16(34, 16, true); ws(36, "data"); dv.setUint32(40, len, true);
  let off = 44; const ch = []; for (let c = 0; c < nc; c++) ch.push(buf.getChannelData(c));
  for (let i = 0; i < buf.length; i++) for (let c = 0; c < nc; c++) { const s = Math.max(-1, Math.min(1, ch[c][i])); dv.setInt16(off, s < 0 ? s * 32768 : s * 32767, true); off += 2; }
  let bin = ""; const bytes = new Uint8Array(ab);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return "data:audio/wav;base64," + btoa(bin);
};
const build = (sec, fn) => { const ctx = getCtx(); if (!ctx) return ""; const sr = ctx.sampleRate; const buf = ctx.createBuffer(1, Math.floor(sr * sec), sr); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = fn(i / sr, i); const uri = toWav(buf); ctx.close(); return uri; };
const nz = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 2 - 1;

const sndDrone = build(3.0, (t) => Math.sin(2 * Math.PI * 42 * t) * 0.12 + Math.sin(2 * Math.PI * 63 * t) * 0.08 + nz(Math.floor(t * 8000)) * 0.03);
const sndHit = build(1.5, (t) => Math.sin(2 * Math.PI * 55 * t) * 0.35 * Math.exp(-t * 3) + nz(Math.floor(t * 11025)) * 0.25 * Math.exp(-t * 5));
const sndBoom = build(2.0, (t) => Math.sin(2 * Math.PI * 38 * t) * 0.4 * Math.exp(-t * 2) + nz(Math.floor(t * 6000)) * 0.15 * Math.exp(-t * 3));

/* ============================================================
   详细地图数据（SVG path，高精度海岸线风格）
   ============================================================ */

const MAP_W = 3200;
const MAP_H = 2400;
const MAP_CX = 1600; // 地图视觉中心X
const MAP_CY = 1100; // 地图视觉中心Y

/* 地区定义：多边形 + 精细路径 + 标签位置 */
const REGIONS = [
  {
    id: "china",
    name: "中国",
    cx: 1580, cy: 1080,
    paths: [
      "M 1180 480 L 1240 380 L 1380 300 L 1540 248 L 1700 220 L 1860 232 L 1990 280 L 2120 372 L 2220 500 L 2290 640 L 2330 800 L 2320 960 L 2260 1100 L 2160 1220 L 2020 1320 L 1860 1390 L 1700 1430 L 1520 1442 L 1360 1410 L 1220 1330 L 1120 1220 L 1060 1080 L 1040 920 L 1070 760 L 1120 620 Z"
    ],
    labelX: 1580, labelY: 1020
  },
  {
    id: "manchuria",
    name: "满洲（东北）",
    cx: 2050, cy: 520,
    paths: [
      "M 1960 280 L 2080 210 L 2220 190 L 2360 215 L 2440 310 L 2470 430 L 2460 550 L 2390 640 L 2260 690 L 2130 680 L 2020 620 L 1960 520 L 1940 410 Z"
    ],
    labelX: 2200, labelY: 460
  },
  {
    id: "japan",
    name: "日本",
    cx: 2620, cy: 720,
    paths: [
      "M 2570 390 L 2610 330 L 2660 355 L 2690 420 L 2705 520 L 2712 620 L 2700 710 L 2672 790 L 2632 850 L 2590 878 L 2542 872 L 2510 835 L 2495 768 L 2492 688 L 2502 580 L 2522 478 Z"
    ],
    labelX: 2608, labelY: 620
  },
  {
    id: "kyushu",
    name: "九州",
    cx: 2510, cy: 895,
    paths: [
      "M 2452 870 L 2510 832 L 2558 862 L 2572 910 L 2552 968 L 2508 985 L 2458 972 L 2422 935 L 2418 895 Z"
    ],
    labelX: 2498, labelY: 910
  },
  {
    id: "korea",
    name: "朝鲜半岛",
    cx: 2420, cy: 700,
    paths: [
      "M 2362 482 L 2408 420 L 2468 438 L 2512 500 L 2538 590 L 2542 680 L 2522 768 L 2482 838 L 2428 878 L 2372 872 L 2332 828 L 2308 755 L 2298 672 L 2308 588 L 2332 512 Z"
    ],
    labelX: 2418, labelY: 670
  },
  {
    id: "taiwan",
    name: "台湾",
    cx: 2308, cy: 1195,
    paths: [
      "M 2272 1142 L 2310 1118 L 2348 1148 L 2362 1210 L 2352 1272 L 2318 1310 L 2282 1318 L 2252 1298 L 2238 1252 L 2242 1195 Z"
    ],
    labelX: 2302, labelY: 1230
  },
  {
    id: "seasia",
    name: "东南亚",
    cx: 1438, cy: 1830,
    paths: [
      "M 1188 1642 L 1262 1688 L 1342 1762 L 1418 1848 L 1472 1938 L 1502 2018 L 1508 2082 L 1482 2138 L 1438 2168 L 1372 2168 L 1308 2132 L 1252 2068 L 1208 1982 L 1172 1882 L 1148 1792 L 1138 1718 L 1142 1668 Z"
    ],
    labelX: 1348, labelY: 1930
  },
  {
    id: "philippines",
    name: "菲律宾",
    cx: 2532, cy: 1780,
    paths: [
      "M 2468 1632 L 2532 1578 L 2598 1618 L 2652 1692 L 2682 1788 L 2682 1898 L 2648 1992 L 2582 2052 L 2512 2042 L 2452 1988 L 2418 1898 L 2398 1798 L 2412 1708 Z"
    ],
    labelX: 2538, labelY: 1828
  },
  {
    id: "indonesia",
    name: "南洋群岛",
    cx: 1730, cy: 2180,
    paths: [
      "M 1088 2108 L 1242 2078 L 1422 2058 L 1618 2058 L 1802 2072 L 1972 2108 L 2102 2158 L 2172 2218 L 2178 2278 L 2122 2332 L 1972 2358 L 1778 2372 L 1558 2378 L 1348 2368 L 1182 2338 L 1062 2288 L 992 2228 L 972 2168 L 1008 2118 Z"
    ],
    labelX: 1662, labelY: 2232
  },
  {
    id: "indochina",
    name: "印度支那",
    cx: 1732, cy: 1708,
    paths: [
      "M 1638 1578 L 1712 1538 L 1788 1572 L 1838 1652 L 1862 1752 L 1858 1852 L 1822 1938 L 1758 1988 L 1682 2002 L 1618 1968 L 1578 1898 L 1558 1818 L 1568 1732 L 1598 1638 Z"
    ],
    labelX: 1722, labelY: 1792
  },
  {
    id: "india",
    name: "英属印度",
    cx: 880, cy: 1530,
    paths: [
      "M 688 1020 L 782 920 L 902 878 L 1022 898 L 1102 978 L 1148 1108 L 1162 1268 L 1138 1428 L 1082 1578 L 982 1698 L 862 1772 L 742 1782 L 642 1732 L 572 1628 L 548 1498 L 572 1358 L 618 1198 Z"
    ],
    labelX: 872, labelY: 1420
  },
  {
    id: "soviet",
    name: "苏联",
    cx: 1700, cy: 230,
    paths: [
      "M 600 180 L 820 120 L 1100 80 L 1420 60 L 1750 68 L 2100 92 L 2450 140 L 2780 220 L 2980 310 L 3020 420 L 2960 510 L 2820 560 L 2620 572 L 2420 548 L 2220 498 L 2020 418 L 1820 328 L 1620 248 L 1400 198 L 1180 178 L 920 188 L 700 210 Z"
    ],
    labelX: 1800, labelY: 270
  },
  {
    id: "australia",
    name: "澳大利亚",
    cx: 2280, cy: 2180,
    paths: [
      "M 1920 2100 L 2040 2028 L 2180 1998 L 2350 2008 L 2500 2058 L 2610 2148 L 2650 2268 L 2610 2358 L 2482 2398 L 2310 2400 L 2140 2372 L 2002 2308 L 1932 2218 Z"
    ],
    labelX: 2280, labelY: 2200
  },
];

/* ========== 征服时间表 ========== */
const CONQUEST = {
  japan: 0, kyushu: 0, korea: 0, taiwan: 0,
  manchuria: 290, china: 530, indochina: 1130,
  seasia: 1250, philippines: 1460, indonesia: 1570,
};

/* ========== 事件 ========== */
const EVENTS = [
  { year: "1931", date: "1931.9.18", title: "九一八事变", desc: "日本关东军悍然入侵中国东北", type: "start", camF: [1580, 1000, 0.58], camT: [2100, 480, 0.92], f: 270 },
  { year: "1937", date: "1937.7.7", title: "七七事变", desc: "全面侵华战争爆发", type: "war", camF: [2100, 480, 0.92], camT: [1750, 720, 0.85], f: 500 },
  { year: "1937", date: "1937.12", title: "南京沦陷", desc: "30万同胞惨遭屠杀，人类文明之殇", type: "atrocity", camF: [1750, 720, 0.85], camT: [1780, 920, 0.95], f: 720 },
  { year: "1938", date: "1938.10", title: "武汉会战", desc: "抗日战争进入战略相持阶段", type: "battle", camF: [1780, 920, 0.95], camT: [1650, 1100, 0.88], f: 920 },
  { year: "1940", date: "1940.6", title: "入侵印度支那", desc: "日本南进扩张", type: "expand", camF: [1650, 1100, 0.88], camT: [1732, 1720, 0.80], f: 1120 },
  { year: "1941", date: "1941.12.7", title: "偷袭珍珠港", desc: "太平洋战争全面爆发", type: "war", camF: [1732, 1720, 0.80], camT: [2620, 680, 0.48], f: 1320 },
  { year: "1942", date: "1942", title: "东南亚沦陷", desc: "新加坡、菲律宾相继失守", type: "expand", camF: [2620, 680, 0.48], camT: [1850, 1900, 0.62], f: 1510 },
  { year: "1942", date: "1942.6", title: "中途岛海战", desc: "太平洋战争重大转折点", type: "turn", camF: [1850, 1900, 0.62], camT: [2800, 250, 0.42], f: 1710 },
  { year: "1945", date: "1945.8.15", title: "日本投降", desc: "法西斯侵略战争彻底失败", type: "end", camF: [2800, 250, 0.42], camT: [1700, 900, 0.38], f: 1910 },
];

const BATTLES = [
  { x: 2130, y: 460, name: "沈阳", f: 290 },
  { x: 1800, y: 680, name: "北平", f: 520 },
  { x: 1780, y: 920, name: "南京", f: 730 },
  { x: 1650, y: 1100, name: "武汉", f: 930 },
  { x: 1732, y: 1720, name: "河内", f: 1135 },
  { x: 1348, y: 1960, name: "新加坡", f: 1525 },
  { x: 2538, y: 1840, name: "马尼拉", f: 1530 },
];

/* ============================================================
   相机（修正居中数学：屏幕中心 = 960,540）
   ============================================================ */
const toXY = (cx, cy, s) => {
  // 将地图坐标投影到屏幕：旋转后平移到屏幕中心
  const rx = cx * 0.951 - cy * 0.309;
  const ry = (cx * 0.309 + cy * 0.951) * 0.616;
  return { x: -rx * s, y: -ry * s, s };
};
const lerpCam = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t });
const camAt = (f) => {
  const INTRO_END = 270;
  if (f < INTRO_END) return lerpCam(toXY(1580, 1200, 0.5), toXY(1750, 950, 0.58), ease(f / INTRO_END));
  for (let i = 0; i < EVENTS.length; i++) {
    const ev = EVENTS[i];
    const nextF = i < EVENTS.length - 1 ? EVENTS[i + 1].f : 2080;
    if (f >= ev.f && f < nextF) {
      const t = ease(Math.min(1, (f - ev.f) / (nextF - ev.f - 20)));
      return lerpCam(toXY(...ev.camF), toXY(...ev.camT), t);
    }
  }
  return lerpCam(toXY(1700, 900, 0.38), toXY(1650, 1050, 0.32), ease(Math.min(1, (f - 2080) / 170)));
};

function shakeAt(f) {
  const events = EVENTS.map((e) => ({ f: e.f + 30, p: e.type === "atrocity" ? 55 : e.type === "turn" ? 45 : 30, d: 35 }));
  let sx = 0, sy = 0;
  for (const s of events) {
    const dt = f - s.f;
    if (dt >= 0 && dt < s.d) {
      const decay = Math.pow(1 - dt / s.d, 1.5) * s.p;
      sx += Math.sin(f * 2.5 + s.f * 0.3) * decay;
      sy += Math.cos(f * 3.1 + s.f * 0.4) * decay * 0.6;
    }
  }
  return { sx, sy };
}

/* ========== 字幕 ========== */
const SUBS = [
  { t: "1931年9月18日，九一八事变爆发", s: 15, e: 135 },
  { t: "日本关东军悍然侵占中国东北", s: 135, e: 260 },
  { t: "1937年7月7日，七七事变", s: 280, e: 395 },
  { t: "全面侵华战争爆发", s: 395, e: 505 },
  { t: "1937年12月，南京沦陷", s: 520, e: 635 },
  { t: "30万同胞惨遭屠杀，人类文明之殇", s: 635, e: 745 },
  { t: "1938年10月，武汉会战结束", s: 760, e: 875 },
  { t: "抗日战争进入战略相持阶段", s: 875, e: 955 },
  { t: "1940年，日本入侵印度支那", s: 970, e: 1085 },
  { t: "南进扩张，切断中国外援通道", s: 1085, e: 1185 },
  { t: "1941年12月7日，偷袭珍珠港", s: 1200, e: 1315 },
  { t: "太平洋战争全面爆发", s: 1315, e: 1395 },
  { t: "1942年，东南亚相继沦陷", s: 1410, e: 1525 },
  { t: "新加坡、菲律宾落入敌手", s: 1525, e: 1610 },
  { t: "1942年6月，中途岛海战", s: 1630, e: 1745 },
  { t: "太平洋战争迎来重大转折", s: 1745, e: 1825 },
  { t: "1945年8月15日，日本宣布投降", s: 1845, e: 1965 },
  { t: "世界反法西斯战争取得伟大胜利", s: 1965, e: 2075 },
  { t: "铭记历史 · 珍爱和平", s: 2075, e: 2175 },
  { t: "感谢观看", s: 2175, e: 2250 },
];

const SubBar = () => {
  const f = useCurrentFrame();
  const c = SUBS.find((s) => f >= s.s && f < s.e);
  if (!c) return null;
  const fi = interpolate(f, [c.s, c.s + 10], [0, 1], clamp);
  const fo = interpolate(f, [c.e - 10, c.e], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", bottom: 56, left: 80, right: 80, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ background: "rgba(0,0,0,0.82)", borderRadius: 18, padding: "22px 52px", opacity: Math.min(fi, fo), border: "1px solid rgba(120,80,80,0.2)", maxWidth: "85%" }}>
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 42, color: "#fff", textAlign: "center", lineHeight: 1.55, letterSpacing: 2 }}>{c.t}</div>
      </div>
    </div>
  );
};

/* ============================================================
   3D 地图舞台（修正镜头居中 + 高级光效）
   ============================================================ */
const MapStage = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const shake = shakeAt(f);
  const beat = Math.pow(1 - (((f % 28) + 28) % 28) / 28, 2.0);
  const beat2 = Math.pow(1 - (((f % 42) + 42) % 42) / 42, 1.8);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* 背景海面 */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #081228 0%, #020814 70%)" }} />

      {/* 地图容器：居中 + 旋转 + 缩放 */}
      <div style={{
        position: "absolute",
        left: 960 + cam.x + shake.sx,
        top: 540 + cam.y + shake.sy,
        width: 0,
        height: 0,
      }}>
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          width={MAP_W * 1.2}
          height={MAP_H * 1.2}
          style={{
            position: "absolute",
            left: -MAP_W * 0.6,
            top: -MAP_H * 0.6,
            transform: `scale(${cam.s})`,
            transformOrigin: "center center",
          }}
        >
          <defs>
            {/* 辉光滤镜 */}
            <filter id="glowR" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={8 + beat * 6} result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="glowB" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation={6 + beat2 * 4} result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="bigGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="18" />
            </filter>
            {/* 渐变 */}
            <radialGradient id="rg"><stop offset="0%" stopColor="#ff2222" stopOpacity="0.22" /><stop offset="100%" stopColor="#ff2222" stopOpacity="0" /></radialGradient>
            <radialGradient id="rg2"><stop offset="0%" stopColor="#ff4422" stopOpacity="0.15" /><stop offset="100%" stopColor="#ff4422" stopOpacity="0" /></radialGradient>
            <pattern id="grid" width="160" height="160" patternUnits="userSpaceOnUse">
              <path d="M160 0 L0 0 0 160" fill="none" stroke="rgba(30,60,120,0.08)" strokeWidth="1" />
            </pattern>
          </defs>

          {/* 海底网格 */}
          <rect width={MAP_W} height={MAP_H} fill="url(#grid)" />

          {/* 海洋深度等高线 */}
          {[400, 800, 1200, 1600, 2000].map((y, i) => (
            <ellipse key={`oc${i}`} cx={MAP_CX} cy={y} rx={MAP_W * 0.45 - i * 200} ry={180 + i * 40}
              fill="none" stroke="rgba(20,50,100,0.06)" strokeWidth={1.5} />
          ))}

          {/* 领土渲染 */}
          {REGIONS.map((r) => {
            const cf = CONQUEST[r.id] || 99999;
            const conquered = f >= cf;
            const conv = conquered ? Math.min(1, (f - cf) / 30) : 0;
            const mainPath = r.paths[0];
            const strokeColor = conquered ? "#ff4422" : "#4488ff";
            const glowFilter = conquered ? "url(#glowR)" : "url(#glowB)";

            return (
              <g key={r.id}>
                {/* 大面积辉光层（被滤镜模糊） */}
                <path d={mainPath}
                  fill={conquered ? `rgba(255,40,20,${conv * 0.08})` : "rgba(20,40,80,0.4)"}
                  stroke={strokeColor}
                  strokeWidth={conquered ? 12 + beat * 8 : 8 + beat2 * 5}
                  strokeLinejoin="round"
                  opacity={conquered ? conv * 0.22 : 0.18}
                  filter="url(#bigGlow)"
                />
                {/* 主轮廓（带辉光滤镜） */}
                <path d={mainPath}
                  fill={conquered ? `rgba(255,35,18,${conv * 0.14})` : "rgba(12,28,52,0.8)"}
                  stroke={strokeColor}
                  strokeWidth={conquered ? 3 + beat * 2.5 : 2.2 + beat2 * 1.5}
                  strokeLinejoin="round"
                  filter={glowFilter}
                  opacity={conquered ? conv : 0.85}
                />
                {/* 内部细线 */}
                <path d={mainPath}
                  fill="none"
                  stroke={conquered ? `rgba(255,100,60,${conv * 0.18 * beat})` : "rgba(80,150,255,0.1)"}
                  strokeWidth={conquered ? 18 + beat * 12 : 6}
                  strokeLinejoin="round"
                  opacity={conquered ? 0.25 : 0.08}
                />
                {/* 征服时的脉冲扩散环 */}
                {conquered && f < cf + 70 && (
                  <>
                    <path d={mainPath}
                      fill="none" stroke="#ff4422"
                      strokeWidth={8 + (f - cf) * 0.3}
                      strokeLinejoin="round"
                      opacity={Math.max(0, 1 - (f - cf) / 70) * 0.35}
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* 征服扩散光晕 */}
          {Object.entries(CONQUEST).map(([id, cf]) => {
            if (f < cf || f > cf + 80) return null;
            const t = REGIONS.find((x) => x.id === id);
            if (!t) return null;
            const prog = (f - cf) / 80;
            return (
              <g key={`glow${id}`}>
                <circle cx={t.cx} cy={t.cy} r={100 + prog * 450} fill="url(#rg)" opacity={0.55 * (1 - prog)} />
                <circle cx={t.cx} cy={t.cy} r={60 + prog * 280} fill="url(#rg2)" opacity={0.7 * (1 - prog)} />
              </g>
            );
          })}

          {/* 海上航线虚线 */}
          {EVENTS.slice(0, -1).map((ev, i) => {
            const next = EVENTS[i + 1];
            const prog = interpolate(f, [ev.f + 20, next.f], [0, 1], clamp);
            if (prog <= 0) return null;
            const fromId = i === 0 ? "manchuria" : i < 4 ? "china" : i < 5 ? "indochina" : i < 7 ? "seasia" : "japan";
            const toId = i < 4 ? "china" : i < 5 ? "indochina" : i < 7 ? "seasia" : "japan";
            const from = REGIONS.find((t) => t.id === fromId);
            const to = REGIONS.find((t) => t.id === toId);
            if (!from || !to) return null;
            const x2 = from.cx + (to.cx - from.cx) * prog;
            const y2 = from.cy + (to.cy - from.cy) * prog;
            return (
              <g key={`route${i}`}>
                <line x1={from.cx} y1={from.cy} x2={x2} y2={y2}
                  stroke="rgba(255,60,30,0.25)" strokeWidth={3}
                  strokeDasharray="16 22" strokeDashoffset={-f * 1.5} />
                <circle cx={x2} cy={y2} r={4} fill="rgba(255,80,40,0.5)" />
              </g>
            );
          })}

          {/* 战役脉冲点 */}
          {BATTLES.map((b, i) => {
            if (f < b.f) return null;
            const pop = spring({ frame: f - b.f, config: { damping: 10, stiffness: 140 }, durationInFrames: 18 });
            const pulse = 0.5 + 0.5 * Math.sin(f * 0.12 + i * 1.3);
            return (
              <g key={`bt${i}`} opacity={Math.min(1, pop * 1.5)}>
                {/* 脉冲环 */}
                <circle cx={b.x} cy={b.y} r={14 + pulse * 10} fill="none" stroke="#ff4422" strokeWidth={2} opacity={0.4} />
                <circle cx={b.x} cy={b.y} r={22 + pulse * 16} fill="none" stroke="#ff4422" strokeWidth={1} opacity={0.18} />
                {/* 核心点 */}
                <circle cx={b.x} cy={b.y} r={6} fill="#ff4422" filter="url(#glowR)" />
                {/* 标签 */}
                <text x={b.x + 18} y={b.y + 6} fill="#ffcc99" fontSize={22} fontWeight={700} fontFamily={F}>{b.name}</text>
              </g>
            );
          })}

          {/* 地区名 */}
          {REGIONS.map((r) => {
            const cf = CONQUEST[r.id] || 99999;
            const conquered = f >= cf;
            return (
              <text key={`lb${r.id}`}
                x={r.labelX} y={r.labelY}
                textAnchor="middle"
                fill={conquered ? "rgba(255,120,80,0.4)" : "rgba(120,160,220,0.28)"}
                fontSize={28} fontWeight={700} fontFamily={F}
              >{r.name}</text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ========== 事件卡片 ========== */
const EventCard = () => {
  const f = useCurrentFrame();
  const ev = EVENTS.find((e) => f >= e.f && f < e.f + 180);
  if (!ev) return null;
  const lf = f - ev.f;
  const inO = interpolate(lf, [0, 18], [0, 1], clamp);
  const outO = interpolate(lf, [160, 180], [1, 0], clamp);
  const inY = interpolate(lf, [0, 18], [35, 0], clamp);
  const typeColor = { start: C.red, war: C.amber, atrocity: C.red, battle: C.blue, expand: C.amber, turn: C.gold, end: C.gold }[ev.type] || C.text;
  return (
    <div style={{ position: "absolute", left: 80, top: 70, opacity: Math.min(inO, outO), transform: `translateY(${inY}px)`, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 112, color: C.white, lineHeight: 1, textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>{ev.year}</div>
        <div style={{ fontFamily: F, fontSize: 24, fontWeight: 700, color: "#0a1226", background: `linear-gradient(90deg,${typeColor},#fff)`, padding: "7px 18px", borderRadius: 999 }}>{ev.date}</div>
      </div>
      <div style={{ marginTop: 14, fontFamily: F, fontWeight: 900, fontSize: 52, color: typeColor, letterSpacing: 3, textShadow: "0 5px 25px rgba(0,0,0,0.85)" }}>{ev.title}</div>
      <div style={{ marginTop: 10, fontFamily: F, fontSize: 28, color: C.text, letterSpacing: 2, opacity: 0.85, textShadow: "0 3px 16px rgba(0,0,0,0.9)" }}>{ev.desc}</div>
    </div>
  );
};

const Watermark = () => (
  <>
    <div style={{ position: "absolute", top: 28, right: 50, fontFamily: F, fontSize: 20, color: "rgba(255,255,255,0.18)", letterSpacing: 2 }}>@卫多洛雷</div>
    <div style={{ position: "absolute", bottom: 28, left: 50, fontFamily: F, fontSize: 20, color: "rgba(255,255,255,0.18)", letterSpacing: 2 }}>@卫多洛雷</div>
    <div style={{ position: "absolute", top: 28, left: 50, fontFamily: F, fontSize: 18, color: "rgba(255,255,255,0.12)", letterSpacing: 2 }}>1931—1945</div>
    <div style={{ position: "absolute", bottom: 28, right: 50, fontFamily: F, fontSize: 18, color: "rgba(255,255,255,0.12)", letterSpacing: 2 }}>亚洲战场</div>
  </>
);

const TimelineBar = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 5, background: "rgba(255,255,255,0.06)" }}>
      <div style={{ height: "100%", width: `${(f / TOTAL) * 100}%`, background: "linear-gradient(90deg,#ff4422,#ffd76a)" }} />
    </div>
  );
};

const SceneIntro = () => {
  const f = useCurrentFrame();
  const t1 = interpolate(f, [15, 55], [0, 1], clamp);
  const t2 = interpolate(f, [55, 95], [0, 1], clamp);
  const t3 = interpolate(f, [95, 140], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 36, color: C.red, letterSpacing: 20, opacity: t1, transform: `translateY(${interpolate(f, [15, 55], [25, 0], clamp)}px)` }}>1931 — 1945</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 110, color: C.white, letterSpacing: 10, marginTop: 20, opacity: t2, textShadow: "0 0 50px rgba(255,60,30,0.3), 0 15px 50px rgba(0,0,0,0.8)", transform: `translateY(${interpolate(f, [55, 95], [30, 0], clamp)}px)` }}>亚洲战场</div>
      <div style={{ fontFamily: F, fontWeight: 700, fontSize: 38, color: C.gold, letterSpacing: 12, marginTop: 24, opacity: t3 }}>日本军国主义的侵略与覆灭</div>
    </AbsoluteFill>
  );
};

const SceneOutro = () => {
  const f = useCurrentFrame();
  const t1 = interpolate(f, [2085, 2125], [0, 1], clamp);
  const t2 = interpolate(f, [2135, 2180], [0, 1], clamp);
  const t3 = interpolate(f, [2190, 2230], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 62, color: C.gold, letterSpacing: 8, opacity: t1, textShadow: "0 0 40px rgba(255,200,80,0.3)", transform: `scale(${interpolate(f, [2085, 2125], [0.9, 1], clamp)})` }}>铭记历史 · 珍爱和平</div>
      <div style={{ fontFamily: F, fontWeight: 700, fontSize: 34, color: C.text, letterSpacing: 10, marginTop: 30, opacity: t2 }}>世界反法西斯战争胜利 80 周年</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: "rgba(255,255,255,0.8)", letterSpacing: 22, marginTop: 50, opacity: t3 }}>谢 谢 观 看</div>
    </AbsoluteFill>
  );
};

const Ambient = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 18 }).map((_, i) => {
        const x = ((Math.sin(f * 0.01 + i * 13.7) * 0.5 + 0.5) * 1920);
        const y = ((f * (0.35 + (i % 3) * 0.2) + i * 230) % 1250) - 80;
        const r = 1.5 + (i % 3) * 2;
        const col = i % 3 === 0 ? "rgba(255,80,40,0.4)" : i % 3 === 1 ? "rgba(255,200,100,0.3)" : "rgba(80,140,255,0.3)";
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%", background: col, opacity: 0.12 + 0.18 * Math.abs(Math.sin(f * 0.06 + i * 1.9)) }} />;
      })}
    </>
  );
};

/* ========== 主合成 ========== */
const WWIIAsia = () => {
  const f = useCurrentFrame();
  const [handle] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    let done = false;
    const fin = () => { if (!done) { done = true; continueRender(handle); } };
    if (typeof document !== "undefined" && document.fonts && document.fonts.ready) document.fonts.ready.then(fin).catch(fin); else fin();
    const t = setTimeout(fin, 5000);
    return () => clearTimeout(t);
  }, [handle]);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #0a1020 0%, #020814 70%)", fontFamily: F }}>
      {sndDrone && <Sequence from={0} durationInFrames={TOTAL}><RemotionAudio src={sndDrone} volume={0.15} loop /></Sequence>}
      {sndHit && <><RemotionAudio src={sndHit} startFrom={300} volume={0.7} /><RemotionAudio src={sndHit} startFrom={530} volume={0.7} /><RemotionAudio src={sndBoom} startFrom={750} volume={0.85} /><RemotionAudio src={sndHit} startFrom={950} volume={0.6} /><RemotionAudio src={sndHit} startFrom={1150} volume={0.6} /><RemotionAudio src={sndBoom} startFrom={1350} volume={0.8} /><RemotionAudio src={sndHit} startFrom={1540} volume={0.6} /><RemotionAudio src={sndHit} startFrom={1740} volume={0.6} /><RemotionAudio src={sndBoom} startFrom={1940} volume={0.85} /></>}

      <MapStage />
      <Ambient />
      <EventCard />
      {f < 260 && <SceneIntro />}
      {f >= 2080 && <SceneOutro />}
      <SubBar />
      <Watermark />
      <TimelineBar />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 50%, rgba(1,3,10,0.65) 100%)" }} />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [TOTAL - 25, TOTAL - 3], [0, 1], clamp), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const RemotionRoot = () => (
  <Composition id="ShortCircuitVideo" component={WWIIAsia} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);

registerRoot(RemotionRoot);