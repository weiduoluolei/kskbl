// src/Root.jsx — 第二次世界大战亚洲战场 · 日本军国主义侵略扩张动态演示
// 合成 id: ShortCircuitVideo（对应 render.yml）

import * as Remotion from "remotion";
import React from "react";

const {
  AbsoluteFill, Composition, Sequence, interpolate,
  spring: _spring, useCurrentFrame,
  registerRoot, delayRender, continueRender,
} = Remotion;

const spring = (o) => _spring({ fps: 30, ...o });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

if (typeof document !== "undefined" && !document.getElementById("wf")) {
  const st = document.createElement("style");
  st.id = "wf";
  st.textContent = "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&display=swap');";
  document.head.appendChild(st);
}

const F = '"Noto Sans SC","Noto Sans CJK SC",sans-serif';
const TOTAL = 2250;
const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

const C = {
  ocean: "#020814", land: "#0a1828", landStroke: "#1a3060",
  red: "#ff2222", red2: "#ff4422", redDark: "#2a0808",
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

/* ========== 领土数据（多边形坐标） ========== */
const TERRS = [
  { id: "china", name: "中国", pts: [[380,750],[420,520],[550,350],[780,230],[1050,185],[1300,265],[1480,410],[1540,620],[1530,830],[1400,965],[1200,1050],[950,1085],[700,1045],[500,950],[385,845]], cx: 950, cy: 630 },
  { id: "manchuria", name: "满洲", pts: [[1230,185],[1370,135],[1510,180],[1555,290],[1545,410],[1480,500],[1350,515],[1240,465],[1185,355],[1190,245]], cx: 1370, cy: 320 },
  { id: "japan", name: "日本", pts: [[1735,295],[1795,238],[1845,315],[1862,445],[1852,575],[1818,665],[1768,710],[1718,698],[1692,632],[1690,510],[1705,398],[1722,318]], cx: 1770, cy: 475 },
  { id: "japan2", name: "九州", pts: [[1642,655],[1690,620],[1725,658],[1728,712],[1702,755],[1662,758],[1632,730],[1625,682]], cx: 1678, cy: 692 },
  { id: "korea", name: "朝鲜", pts: [[1562,345],[1622,290],[1675,332],[1695,425],[1690,525],[1658,598],[1602,612],[1562,558],[1542,472],[1538,392]], cx: 1618, cy: 465 },
  { id: "taiwan", name: "台湾", pts: [[1538,772],[1572,748],[1598,780],[1608,828],[1595,875],[1562,885],[1535,868],[1522,832],[1525,792]], cx: 1562, cy: 828 },
  { id: "seasia", name: "东南亚", pts: [[758,1135],[845,1180],[945,1278],[1032,1400],[1072,1518],[1075,1598],[1042,1658],[982,1668],[922,1618],[862,1518],[808,1398],[762,1288],[740,1215]], cx: 912, cy: 1402 },
  { id: "philippines", name: "菲律宾", pts: [[1628,1205],[1692,1158],[1748,1210],[1772,1302],[1772,1405],[1738,1498],[1685,1538],[1628,1518],[1592,1452],[1568,1365],[1582,1278],[1608,1228]], cx: 1672, cy: 1365 },
  { id: "indonesia", name: "南洋群岛", pts: [[702,1598],[825,1555],[978,1528],[1142,1535],[1285,1560],[1405,1602],[1462,1658],[1472,1718],[1415,1762],[1285,1785],[1118,1792],[938,1778],[802,1748],[712,1702],[672,1652],[675,1615]], cx: 1072, cy: 1662 },
  { id: "indochina", name: "印度支那", pts: [[1078,1178],[1148,1148],[1208,1195],[1235,1278],[1238,1375],[1215,1458],[1168,1508],[1108,1515],[1065,1472],[1048,1402],[1048,1318],[1065,1238]], cx: 1138, cy: 1338 },
];

/* ========== 征服时间表 ========== */
const CONQUEST = {
  japan: 0, japan2: 0, korea: 0, taiwan: 0,
  manchuria: 290, china: 530, indochina: 1130,
  seasia: 1250, philippines: 1460, indonesia: 1570,
};

/* ========== 事件数据 ========== */
const EVENTS = [
  { year: "1931", date: "1931.9.18", title: "九一八事变", desc: "日本关东军悍然入侵中国东北", type: "start",
    camF: [950, 600, 0.62], camT: [1370, 320, 0.95], f: 270 },
  { year: "1937", date: "1937.7.7", title: "七七事变", desc: "全面侵华战争爆发，中华民族奋起抵抗", type: "war",
    camF: [1370, 320, 0.95], camT: [1100, 450, 0.88], f: 500 },
  { year: "1937", date: "1937.12", title: "南京沦陷", desc: "30万同胞惨遭屠杀，人类文明之殇", type: "atrocity",
    camF: [1100, 450, 0.88], camT: [1120, 580, 1.0], f: 720 },
  { year: "1938", date: "1938.10", title: "武汉会战", desc: "抗日战争进入战略相持阶段", type: "battle",
    camF: [1120, 580, 1.0], camT: [1020, 740, 0.92], f: 920 },
  { year: "1940", date: "1940.6", title: "入侵印度支那", desc: "日本南进，切断中国外援通道", type: "expand",
    camF: [1020, 740, 0.92], camT: [1138, 1338, 0.82], f: 1120 },
  { year: "1941", date: "1941.12.7", title: "偷袭珍珠港", desc: "太平洋战争爆发，战火席卷太平洋", type: "war",
    camF: [1138, 1338, 0.82], camT: [1780, 380, 0.52], f: 1320 },
  { year: "1942", date: "1942", title: "东南亚沦陷", desc: "新加坡、菲律宾相继失守", type: "expand",
    camF: [1780, 380, 0.52], camT: [1200, 1450, 0.68], f: 1510 },
  { year: "1942", date: "1942.6", title: "中途岛海战", desc: "太平洋战争重大转折点", type: "turn",
    camF: [1200, 1450, 0.68], camT: [1800, 150, 0.48], f: 1710 },
  { year: "1945", date: "1945.8.15", title: "日本投降", desc: "法西斯侵略战争彻底失败", type: "end",
    camF: [1800, 150, 0.48], camT: [1100, 550, 0.42], f: 1910 },
];

/* ========== 战役标记 ========== */
const BATTLES = [
  { x: 1370, y: 320, name: "沈阳", f: 290 },
  { x: 1150, y: 430, name: "北平", f: 520 },
  { x: 1150, y: 570, name: "南京", f: 730 },
  { x: 1020, y: 730, name: "武汉", f: 930 },
  { x: 1138, y: 1338, name: "河内", f: 1135 },
  { x: 912, y: 1450, name: "新加坡", f: 1525 },
  { x: 1672, y: 1365, name: "马尼拉", f: 1530 },
];

/* ========== 相机 ========== */
const toXY = (cx, cy, s) => {
  const dx = cx - 1000, dy = cy - 1000;
  const sx = (dx * 0.951 + dy * 0.309) * s;
  const sy = ((-dx * 0.309 + dy * 0.951) * 0.616) * s;
  return { x: -sx, y: -sy, s };
};
const camAt = (f) => {
  const INTRO_END = 270;
  if (f < INTRO_END) {
    const t = ease(f / INTRO_END);
    return lerpCam(toXY(950, 700, 0.5), toXY(1100, 550, 0.62), t);
  }
  for (let i = 0; i < EVENTS.length; i++) {
    const ev = EVENTS[i];
    const nextF = i < EVENTS.length - 1 ? EVENTS[i + 1].f : 2080;
    if (f >= ev.f && f < nextF) {
      const t = ease(Math.min(1, (f - ev.f) / (nextF - ev.f - 20)));
      return lerpCam(toXY(...ev.camF), toXY(...ev.camT), t);
    }
  }
  return lerpCam(toXY(1100, 550, 0.42), toXY(1000, 650, 0.36), ease(Math.min(1, (f - 2080) / 170)));
};
const lerpCam = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t });

/* ========== 震动 ========== */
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

/* ========== 3D 地图舞台 ========== */
const MapStage = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const shake = shakeAt(f);
  const beat = Math.pow(1 - ((f % 24) + 24) % 24 / 24, 2.2);
  const tx = 960 + cam.x + shake.sx;
  const ty = 540 + cam.y + shake.sy;

  return (
    <div style={{ position: "absolute", inset: 0, perspective: "1800px", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${tx}px,${ty}px) scale(${cam.s})`, transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transform: "rotateX(52deg) rotateZ(-18deg)", transformStyle: "preserve-3d" }}>
          <svg viewBox="0 0 2000 2000" width={2600} height={2600} style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)" }}>
            <defs>
              <pattern id="g1" width="120" height="120" patternUnits="userSpaceOnUse">
                <path d="M120 0 L0 0 0 120" fill="none" stroke="rgba(30,60,120,0.12)" strokeWidth="1" />
              </pattern>
              <radialGradient id="rg">
                <stop offset="0%" stopColor="#ff2222" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#ff2222" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="2000" height="2000" fill="url(#g1)" />
            {/* 领土 */}
            {TERRS.map((t) => {
              const cf = CONQUEST[t.id] || 99999;
              const conquered = f >= cf;
              const conv = conquered ? Math.min(1, (f - cf) / 25) : 0;
              const pts = t.pts.map((p) => p.join(",")).join(" ");
              const glowW = 1.5 + 3 * beat;
              const glowO = 0.25 + 0.55 * beat;
              return (
                <g key={t.id}>
                  <polygon points={pts} fill={conquered ? `rgba(255,35,18,${conv * 0.18})` : "rgba(10,24,40,0.75)"} stroke="none" />
                  <polygon points={pts} fill="none" stroke={conquered ? `rgba(255,60,30,${glowO})` : `rgba(68,136,255,${glowO})`} strokeWidth={glowW * 2.8} strokeLinejoin="round" opacity={0.07 + 0.06 * beat} />
                  <polygon points={pts} fill="none" stroke={conquered ? `rgba(255,70,35,${0.4 + 0.5 * beat})` : `rgba(80,150,255,${0.3 + 0.5 * beat})`} strokeWidth={glowW} strokeLinejoin="round" />
                  {conquered && <polygon points={pts} fill="none" stroke={`rgba(255,100,50,${conv * 0.3 * beat})`} strokeWidth={glowW * 4} strokeLinejoin="round" />}
                </g>
              );
            })}
            {/* 征服扩散光晕 */}
            {Object.entries(CONQUEST).map(([id, cf]) => {
              if (f < cf || f > cf + 80) return null;
              const t = TERRS.find((x) => x.id === id);
              if (!t) return null;
              const prog = (f - cf) / 80;
              return <circle key={`glow${id}`} cx={t.cx} cy={t.cy} r={80 + prog * 350} fill="url(#rg)" opacity={0.6 * (1 - prog)} />;
            })}
            {/* 战役标记 */}
            {BATTLES.map((b, i) => {
              if (f < b.f) return null;
              const pop = spring({ frame: f - b.f, config: { damping: 10, stiffness: 140 }, durationInFrames: 18 });
              const pulse = 0.5 + 0.5 * Math.sin(f * 0.15 + i * 1.5);
              return (
                <g key={i} opacity={Math.min(1, pop * 1.5)}>
                  <circle cx={b.x} cy={b.y} r={8 + 6 * pulse} fill="none" stroke="#ff4422" strokeWidth={2} opacity={0.5} />
                  <circle cx={b.x} cy={b.y} r={5} fill="#ff4422" />
                  <text x={b.x + 16} y={b.y + 5} fill="#ffaa88" fontSize={20} fontWeight={700} fontFamily={F}>{b.name}</text>
                </g>
              );
            })}
            {/* 入侵路线 */}
            {EVENTS.slice(0, -1).map((ev, i) => {
              const next = EVENTS[i + 1];
              const prog = interpolate(f, [ev.f + 20, next.f], [0, 1], clamp);
              if (prog <= 0) return null;
              const from = TERRS.find((t) => t.id === (i === 0 ? "manchuria" : i < 4 ? "china" : i < 5 ? "indochina" : i < 7 ? "seasia" : "japan"));
              const to = TERRS.find((t) => t.id === (i < 4 ? "china" : i < 5 ? "indochina" : i < 7 ? "seasia" : "japan"));
              if (!from || !to) return null;
              return (
                <line key={i} x1={from.cx} y1={from.cy} x2={from.cx + (to.cx - from.cx) * prog} y2={from.cy + (to.cy - from.cy) * prog}
                  stroke="rgba(255,60,30,0.2)" strokeWidth={3} strokeDasharray="12 18" strokeDashoffset={-f * 1.2} />
              );
            })}
            {/* 领土标签 */}
            {TERRS.map((t) => (
              <text key={`lb${t.id}`} x={t.cx} y={t.cy} textAnchor="middle" fill="rgba(140,170,210,0.35)" fontSize={22} fontWeight={700} fontFamily={F} style={{ pointerEvents: "none" }}>{t.name}</text>
            ))}
          </svg>
        </div>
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

/* ========== 水印 ========== */
const Watermark = () => (
  <>
    <div style={{ position: "absolute", top: 28, right: 50, fontFamily: F, fontSize: 20, color: "rgba(255,255,255,0.18)", letterSpacing: 2 }}>@卫多洛雷</div>
    <div style={{ position: "absolute", bottom: 28, left: 50, fontFamily: F, fontSize: 20, color: "rgba(255,255,255,0.18)", letterSpacing: 2 }}>@卫多洛雷</div>
    <div style={{ position: "absolute", top: 28, left: 50, fontFamily: F, fontSize: 18, color: "rgba(255,255,255,0.12)", letterSpacing: 2 }}>1931—1945</div>
    <div style={{ position: "absolute", bottom: 28, right: 50, fontFamily: F, fontSize: 18, color: "rgba(255,255,255,0.12)", letterSpacing: 2 }}>亚洲战场</div>
  </>
);

/* ========== 时间轴 ========== */
const TimelineBar = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 5, background: "rgba(255,255,255,0.06)" }}>
      <div style={{ height: "100%", width: `${(f / TOTAL) * 100}%`, background: "linear-gradient(90deg,#ff4422,#ffd76a)" }} />
    </div>
  );
};

/* ========== 开场 ========== */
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

/* ========== 结尾 ========== */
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

/* ========== 粒子氛围 ========== */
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
      {sndDrone && <Sequence from={0} durationInFrames={TOTAL}><Audio src={sndDrone} volume={0.15} loop /></Sequence>}
      {sndHit && <><Audio src={sndHit} startFrom={300} volume={0.7} /><Audio src={sndHit} startFrom={530} volume={0.7} /><Audio src={sndBoom} startFrom={750} volume={0.85} /><Audio src={sndHit} startFrom={950} volume={0.6} /><Audio src={sndHit} startFrom={1150} volume={0.6} /><Audio src={sndBoom} startFrom={1350} volume={0.8} /><Audio src={sndHit} startFrom={1540} volume={0.6} /><Audio src={sndHit} startFrom={1740} volume={0.6} /><Audio src={sndBoom} startFrom={1940} volume={0.85} /></>}

      <MapStage />
      <Ambient />
      <EventCard />
      {f < 260 && <SceneIntro />}
      {f >= 2080 && <SceneOutro />}
      <SubBar />
      <Watermark />
      <TimelineBar />
      {/* 暗角 */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 50%, rgba(1,3,10,0.65) 100%)" }} />
      {/* 结尾淡出 */}
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [TOTAL - 25, TOTAL - 3], [0, 1], clamp), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const RemotionRoot = () => (
  <Composition id="ShortCircuitVideo" component={WWIIAsia} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);

registerRoot(RemotionRoot);