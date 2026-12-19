// src/Root.jsx — 电热水袋自动断电原理 · 暖色工程剖面科普风
// 风格：奶白底 + 工程线稿 + 暖色标注 + 剖面动效（非暗底/非纸片）

import * as Remotion from "remotion";
import React from "react";

const {
  AbsoluteFill, Audio: RemotionAudio, Composition, Sequence,
  interpolate, spring: _spring, useCurrentFrame,
  registerRoot, delayRender, continueRender,
} = Remotion;

const spring = (o) => _spring({ fps: 30, ...o });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

if (typeof document !== "undefined" && !document.getElementById("hw")) {
  const st = document.createElement("style");
  st.id = "hw";
  st.textContent = '@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&family=Noto+Serif+SC:wght@700;900&display=swap");';
  document.head.appendChild(st);
}

const F = '"Noto Serif SC","Noto Sans SC",serif';
const FS = '"Noto Sans SC",sans-serif';
const TOTAL = 2100;

const K = {
  bg: "#FBF6EC", bg2: "#F5EDD8",
  ink: "#2C1810", ink2: "#5C4030", ink3: "#8B7355",
  red: "#D94040", redL: "#F0A0A0",
  blue: "#3A7BD5", blueL: "#90C0F0",
  orange: "#E8853A", orangeL: "#F5C080",
  yellow: "#F5C020", yellowL: "#FFF0B0",
  teal: "#2A9080", tealL: "#80D0C0",
  warm: "#FFE8C0", white: "#FFFDF8",
  grid: "rgba(140,110,70,0.10)",
};

/* ====== 音效 ====== */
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

const sndPop = build(0.22, (t) => Math.sin(2 * Math.PI * (500 + 300 * Math.exp(-t * 10)) * t) * 0.3 * Math.exp(-t * 10));
const sndClick = build(0.12, (t) => nz(Math.floor(t * 44100)) * Math.exp(-t * 80) * 0.55);
const sndWhoosh = build(0.5, (t) => nz(Math.floor(t * 22050)) * Math.exp(-t * 6) * 0.18);
const sndBell = build(0.8, (t) => (Math.sin(2 * Math.PI * 880 * t) + Math.sin(2 * Math.PI * 1320 * t) * 0.4) * 0.12 * Math.exp(-t * 5));

/* ====== 纸质纹理 ====== */
const PaperFX = () => (
  <>
    <AbsoluteFill style={{
      pointerEvents: "none", opacity: 0.04, mixBlendMode: "multiply",
      backgroundImage: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\'/></filter><rect width=\'200\' height=\'200\' filter=\'url(%23n)\' opacity=\'0.7\'/></svg>")',
      backgroundSize: "280px 280px",
    }} />
    <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 55%, rgba(120,72,30,0.08) 100%)" }} />
    {/* 工程方格底纹 */}
    <AbsoluteFill style={{
      pointerEvents: "none",
      backgroundImage: `linear-gradient(${K.grid} 1px, transparent 1px), linear-gradient(90deg, ${K.grid} 1px, transparent 1px)`,
      backgroundSize: "60px 60px",
    }} />
  </>
);

/* ====== 工程标注箭头 ====== */
const Arrow = ({ x1, y1, x2, y2, color = K.ink2, label = "", dash = true, lw = 2 }) => (
  <g>
    <defs>
      <marker id={`ar${x1}${y1}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={5} markerHeight={5} orient="auto">
        <path d="M 0 0 L 10 5 L 0 10 Z" fill={color} />
      </marker>
    </defs>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={lw}
      strokeDasharray={dash ? "6 4" : undefined} markerEnd={`url(#ar${x1}${y1})`} />
    {label && (
      <text x={(x1 + x2) / 2 + 8} y={(y1 + y2) / 2 - 8} fill={color} fontSize={20} fontWeight={700} fontFamily={FS}>{label}</text>
    )}
  </g>
);

/* ====== 电热水袋整体外观 ====== */
const HotWaterBag = ({ x = 960, y = 580, scale = 1, inflate = 0, temp = 20, glow = 0 }) => {
  const f = useCurrentFrame();
  const expand = inflate * 0.06;
  return (
    <g transform={`translate(${x},${y}) scale(${scale * (1 + expand)})`}>
      {/* 袋体 */}
      <ellipse cx={0} cy={0} rx={220} ry={170} fill="#E85050" stroke="#C04040" strokeWidth={3} />
      <ellipse cx={0} cy={0} rx={205} ry={155} fill="#E86060" opacity={0.5} />
      {/* 高光 */}
      <ellipse cx={-55} cy={-68} rx={85} ry={52} fill="rgba(255,255,255,0.12)" />
      {/* 绒布纹理 */}
      <ellipse cx={0} cy={0} rx={220} ry={170} fill="none" stroke="rgba(200,60,60,0.3)" strokeWidth={1} strokeDasharray="4 3" />
      {/* 电源线接口 */}
      <rect x={-28} y={-185} width={56} height={38} rx={6} fill="#666" stroke="#555" strokeWidth={2} />
      <rect x={-16} y={-198} width={32} height={18} rx={4} fill="#888" />
      {/* 温度显示 */}
      {temp > 30 && (
        <g>
          <rect x={-60} y={-125} width={120} height={42} rx={10} fill="rgba(0,0,0,0.28)" />
          <text x={0} y={-95} textAnchor="middle" fill="#FFE080" fontSize={26} fontWeight={900} fontFamily={FS}>{Math.round(temp)}°C</text>
        </g>
      )}
      {/* 热气 */}
      {glow > 0.1 && Array.from({ length: 4 }).map((_, i) => {
        const t = (f * 0.02 + i * 0.25) % 1;
        return (
          <g key={i} opacity={glow * (1 - t) * 0.35}>
            <circle cx={-40 + i * 30 + Math.sin(f * 0.04 + i) * 12} cy={-195 - t * 80} r={10 + t * 16} fill="rgba(255,200,150,0.4)" />
          </g>
        );
      })}
    </g>
  );
};

/* ====== 双金属片核心动画 ====== */
const BimetalStrip = ({ x = 960, y = 520, bend = 0, scale = 1, label = true }) => {
  const maxBend = 22;
  const b = bend * maxBend;
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      {/* 底座 */}
      <rect x={-160} y={80} width={320} height={24} rx={4} fill={K.ink3} stroke={K.ink2} strokeWidth={1.5} />
      <rect x={-20} y={104} width={40} height={50} rx={4} fill={K.ink3} stroke={K.ink2} strokeWidth={1.5} />
      {/* 触点 - 固定端 */}
      <rect x={-20} y={-20} width={12} height={30} rx={3} fill={K.ink2} />
      <circle cx={-14} cy={-22} r={7} fill={K.ink2} />
      {/* 触点 - 活动端 */}
      <circle cx={-14 + b * 1.6} cy={-22} r={7} fill={bend > 0.65 ? K.red : K.ink2} />
      {/* 双金属片（两层） */}
      <path
        d={`M -140,62 Q -70,${62 - b * 0.8} 0,${62 - b} Q 70,${62 - b * 0.8} ${-14 + b * 1.6},-8`}
        fill="none" stroke={K.red} strokeWidth={10} strokeLinecap="round"
      />
      <path
        d={`M -140,70 Q -70,${70 - b * 1.1} 0,${70 - b * 1.3} Q 70,${70 - b * 1.1} ${-14 + b * 1.6},2`}
        fill="none" stroke={K.blue} strokeWidth={10} strokeLinecap="round"
      />
      {/* 标签 */}
      {label && (
        <>
          <text x={-125} y={42} fill={K.red} fontSize={16} fontWeight={700} fontFamily={FS}>膨胀系数大</text>
          <text x={-125} y={92} fill={K.blue} fontSize={16} fontWeight={700} fontFamily={FS}>膨胀系数小</text>
        </>
      )}
    </g>
  );
};

/* =============================================
   场景 1：开场 - 电热水袋
   ============================================= */
const SceneOpen = () => {
  const f = useCurrentFrame();
  const rise = spring({ frame: f - 5, config: { damping: 13, stiffness: 80 }, durationInFrames: 50 });
  const t1 = interpolate(f, [35, 75], [0, 1], clamp);
  const t2 = interpolate(f, [75, 115], [0, 1], clamp);
  const temp = interpolate(f, [60, 280], [20, 65], clamp);
  const glow = interpolate(f, [60, 280], [0, 0.8], clamp);
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <PaperFX />
      {/* 标题 */}
      <div style={{ position: "absolute", top: 60, width: 1920, textAlign: "center", opacity: t1, transform: `translateY(${(1 - t1) * 25}px)` }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 82, color: K.ink, letterSpacing: 6 }}>电热水袋的秘密</div>
        <div style={{ fontFamily: FS, fontSize: 28, color: K.ink2, letterSpacing: 10, marginTop: 10 }}>它为什么能自动断电？</div>
      </div>
      {/* 水袋 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g opacity={rise} transform={`translate(0,${(1 - rise) * 80})`}>
          <HotWaterBag inflate={glow} temp={temp} glow={glow} />
        </g>
        {/* 插座 */}
        <g transform="translate(680,340)">
          <rect x={-40} y={-15} width={80} height={30} rx={6} fill={K.ink3} stroke={K.ink2} strokeWidth={2} />
          <rect x={-15} y={-28} width={10} height={18} rx={2} fill={K.ink2} />
          <rect x={5} y={-28} width={10} height={18} rx={2} fill={K.ink2} />
          <text x={0} y={32} textAnchor="middle" fill={K.ink2} fontSize={16} fontFamily={FS}>电源</text>
        </g>
        {/* 电线 */}
        <path d={`M 700,345 Q 780,400 880,390 Q 900,385 ${960 - 20},${580 - 210}`}
          fill="none" stroke="#555" strokeWidth={6} strokeLinecap="round" opacity={rise} />
      </svg>
      {/* 副标题 */}
      <div style={{ position: "absolute", bottom: 140, width: 1920, textAlign: "center", opacity: t2 }}>
        <div style={{ fontFamily: FS, fontSize: 26, color: K.ink2, letterSpacing: 4 }}>加热 → 膨胀 → 断电，一个精巧的自动控制过程</div>
      </div>
    </AbsoluteFill>
  );
};

/* =============================================
   场景 2：你的猜想 - 膨胀顶开
   ============================================= */
const SceneTheory = () => {
  const f = useCurrentFrame();
  const expand = interpolate(f, [50, 180], [0, 1], clamp);
  const pop = spring({ frame: f - 20, config: { damping: 13, stiffness: 80 }, durationInFrames: 45 });
  return (
    <AbsoluteFill style={{ background: K.bg2 }}>
      <PaperFX />
      <div style={{ position: "absolute", top: 50, width: 1920, textAlign: "center", opacity: pop }}>
        <div style={{
          fontFamily: FS, fontWeight: 900, fontSize: 36, color: K.orange, letterSpacing: 4,
          background: "rgba(232,133,58,0.1)", display: "inline-block", padding: "10px 32px", borderRadius: 12,
          border: `2px solid ${K.orange}`,
        }}>💡 你的猜想：膨胀顶开断电</div>
      </div>
      <svg width={1920} height={900} style={{ position: "absolute", top: 150 }}>
        {/* 袋体（膨胀中） */}
        <ellipse cx={700} cy={450} rx={200 + expand * 30} ry={155 + expand * 22} fill="#E86060" stroke="#C04040" strokeWidth={3} />
        <ellipse cx={655} cy={395} rx={80} ry={48} fill="rgba(255,255,255,0.1)" />
        {/* 内部液体 */}
        <ellipse cx={700} cy={455} rx={185 + expand * 25} ry={138 + expand * 18} fill="rgba(200,60,60,0.3)" />
        {/* 热气 */}
        {expand > 0.2 && Array.from({ length: 5 }).map((_, i) => {
          const t = (f * 0.015 + i * 0.2) % 1;
          return <circle key={i} cx={640 + i * 32 + Math.sin(f * 0.05 + i) * 8} cy={310 - t * 90} r={8 + t * 14} fill="rgba(255,180,120,0.3)" />;
        })}
        {/* 被顶起的开关 */}
        <g transform={`translate(700,${262 - expand * 55})`}>
          <rect x={-35} y={-15} width={70} height={30} rx={6} fill={expand > 0.6 ? K.red : K.ink3} stroke={K.ink2} strokeWidth={2} />
          <text x={0} y={5} textAnchor="middle" fill="#fff" fontSize={14} fontWeight={700} fontFamily={FS}>开关</text>
          {/* 断开动画 */}
          {expand > 0.65 && (
            <g>
              <line x1={35} y1={0} x2={65} y2={-20} stroke={K.red} strokeWidth={3} strokeDasharray="5 3" />
              <text x={58} y={-30} fill={K.red} fontSize={16} fontWeight={700} fontFamily={FS}>断电！</text>
            </g>
          )}
        </g>
        {/* 膨胀箭头 */}
        {expand > 0.3 && (
          <>
            <Arrow x1={900} y1={450} x2={970} y2={450} color={K.orange} label="膨胀" />
            <Arrow x1={700} y1={340} x2={700} y2={290} color={K.orange} label="顶起" />
          </>
        )}
      </svg>
      {/* 说明 */}
      <div style={{ position: "absolute", bottom: 110, width: 1920, textAlign: "center", opacity: interpolate(f, [80, 120], [0, 1], clamp) }}>
        <div style={{ fontFamily: FS, fontSize: 28, color: K.ink2, lineHeight: 1.8 }}>
          袋体膨胀，把加热器顶起来 → 触点分离 → 断电
        </div>
        <div style={{ fontFamily: FS, fontSize: 24, color: K.orange, marginTop: 12, fontWeight: 700 }}>
          方向正确！但实际的主角是——双金属片
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* =============================================
   场景 3：内部剖面
   ============================================= */
const SceneCutaway = () => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [20, 80], [0, 1], clamp);
  const label = (i) => {
    const s = 100 + i * 32;
    return { o: interpolate(f, [s, s + 16], [0, 1], clamp), y: interpolate(f, [s, s + 16], [12, 0], clamp) };
  };
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <PaperFX />
      <div style={{ position: "absolute", top: 50, width: 1920, textAlign: "center" }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: K.ink, letterSpacing: 4, opacity: interpolate(f, [0, 20], [0, 1], clamp) }}>剖面结构</div>
      </div>
      <svg width={1920} height={880} style={{ position: "absolute", top: 140 }}>
        {/* 袋体剖面（半切） */}
        <path d="M 500,300 Q 500,140 750,130 Q 1000,120 1100,300 Q 1120,480 950,560 Q 750,620 580,540 Q 480,480 500,300 Z"
          fill="#E86060" stroke="#C04040" strokeWidth={3} opacity={0.7 * reveal} />
        {/* 内部液体 */}
        <path d="M 520,310 Q 520,160 750,152 Q 980,142 1080,310 Q 1098,470 940,545 Q 750,600 590,528 Q 500,470 520,310 Z"
          fill="rgba(180,80,80,0.22)" opacity={reveal} />
        {/* 液面 */}
        <path d="M 520,310 Q 750,275 1080,310" fill="none" stroke="rgba(180,80,80,0.3)" strokeWidth={2} opacity={reveal} />
        {/* 加热管 */}
        <rect x={700} y={440} width={160} height={18} rx={9} fill="#FF6040" stroke="#CC4030" strokeWidth={2} opacity={reveal} />
        {reveal > 0.5 && Array.from({ length: 6 }).map((_, i) => {
          const t = (f * 0.02 + i * 0.17) % 1;
          return <circle key={i} cx={715 + i * 26} cy={435 - t * 120} r={5 + t * 10} fill="rgba(255,100,60,0.22)" opacity={reveal} />;
        })}
        {/* 温控器 */}
        <g transform="translate(800,320)" opacity={reveal}>
          <rect x={-45} y={-25} width={90} height={50} rx={8} fill={K.yellow} stroke={K.orange} strokeWidth={2.5} />
          <text x={0} y={5} textAnchor="middle" fill={K.ink} fontSize={16} fontWeight={900} fontFamily={FS}>温控器</text>
          {/* 电线 */}
          <path d="M 845,320 Q 920,320 960,340" fill="none" stroke="#555" strokeWidth={3} />
          <path d="M 845,320 Q 920,300 960,280" fill="none" stroke="#555" strokeWidth={3} />
        </g>
        {/* 标注 */}
        {[
          ["袋体（绒布外壳）", 340, 230, 440, 260],
          ["储热液体", 1150, 350, 1090, 350],
          ["加热管", 1200, 450, 870, 450],
          ["温控器（核心！）", 1180, 310, 850, 320],
          ["电源插口", 830, 145, 800, 180],
        ].map(([txt, tx, ty, ax, ay], i) => {
          const { o, y } = label(i);
          return (
            <g key={i} opacity={o}>
              <line x1={tx} y1={ty + y} x2={ax} y2={ay} stroke={K.ink2} strokeWidth={1.5} strokeDasharray="5 4" />
              <circle cx={ax} cy={ay} r={4} fill={K.ink2} />
              <text x={tx + 8} y={ty + y + 5} fill={K.ink} fontSize={21} fontWeight={700} fontFamily={FS}>{txt}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* =============================================
   场景 4：双金属片原理
   ============================================= */
const SceneBimetal = () => {
  const f = useCurrentFrame();
  const bend = interpolate(f, [60, 200], [0, 1], clamp);
  const labelO = interpolate(f, [30, 65], [0, 1], clamp);
  const tempO = interpolate(f, [80, 120], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: K.bg2 }}>
      <PaperFX />
      <div style={{ position: "absolute", top: 50, width: 1920, textAlign: "center" }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: K.ink, letterSpacing: 4, opacity: labelO }}>核心原理：双金属片</div>
        <div style={{ fontFamily: FS, fontSize: 26, color: K.ink2, letterSpacing: 4, marginTop: 8, opacity: labelO }}>两种金属，热胀冷缩的程度不同</div>
      </div>
      <svg width={1920} height={750} style={{ position: "absolute", top: 180 }}>
        {/* 温度计 */}
        <g opacity={tempO}>
          <rect x={260} y={80} width={28} height={440} rx={14} fill="rgba(255,255,255,0.6)" stroke={K.ink2} strokeWidth={2} />
          <circle cx={274} cy={545} r={32} fill={K.red} stroke={K.ink2} strokeWidth={2} />
          <rect x={266} y={520 - bend * 360} width={16} height={bend * 360} rx={8} fill={K.red} />
          {[100, 180, 260, 340, 420].map((y, i) => (
            <g key={i}>
              <line x1={288} y1={y} x2={300} y2={y} stroke={K.ink2} strokeWidth={1.5} />
              <text x={308} y={y + 5} fill={K.ink2} fontSize={16} fontFamily={FS}>{40 + i * 20}°C</text>
            </g>
          ))}
          {/* 当前温度 */}
          <rect x={320} y={520 - bend * 360 - 12} width={100} height={30} rx={8} fill={K.orange} />
          <text x={370} y={520 - bend * 360 + 8} textAnchor="middle" fill="#fff" fontSize={18} fontWeight={900} fontFamily={FS}>
            {Math.round(20 + bend * 55)}°C
          </text>
        </g>
        {/* 双金属片（大图） */}
        <BimetalStrip x={1020} y={340} bend={bend} scale={1.8} />
        {/* 说明框 */}
        <g opacity={tempO}>
          <rect x={500} y={580} width={920} height={100} rx={14} fill={K.warm} stroke={K.orange} strokeWidth={2} />
          <text x={960} y={622} textAnchor="middle" fill={K.ink} fontSize={22} fontWeight={700} fontFamily={FS}>
            温度升高 → 上层金属膨胀更多 → 向下弯曲
          </text>
          <text x={960} y={658} textAnchor="middle" fill={K.ink2} fontSize={20} fontFamily={FS}>
            弯曲到一定程度，触点弹开，电路断开！
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* =============================================
   场景 5：断电全过程
   ============================================= */
const SceneProcess = () => {
  const f = useCurrentFrame();
  const phase = Math.min(3, Math.floor(f / 75));
  const bend = interpolate(f, [20, 225], [0, 1], clamp);
  const circuitOpen = bend > 0.62;
  const sparkO = circuitOpen ? interpolate(f, [f - 185, f - 175], [0.6, 0], clamp) : 0;

  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <PaperFX />
      <div style={{ position: "absolute", top: 50, width: 1920, textAlign: "center" }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: K.ink, letterSpacing: 4 }}>自动断电全过程</div>
      </div>
      {/* 步骤标签 */}
      <div style={{ position: "absolute", top: 120, width: 1920, display: "flex", justifyContent: "center", gap: 20 }}>
        {["加热升温", "金属膨胀", "触点弹开", "电路断开"].map((s, i) => (
          <div key={i} style={{
            padding: "10px 24px", borderRadius: 10,
            fontFamily: FS, fontWeight: 700, fontSize: 22,
            background: i <= phase ? `${K.orange}18` : "transparent",
            border: `2px solid ${i <= phase ? K.orange : "rgba(0,0,0,0.1)"}`,
            color: i <= phase ? K.orange : K.ink3,
          }}>{i + 1}. {s}</div>
        ))}
      </div>
      <svg width={1920} height={780} style={{ position: "absolute", top: 195 }}>
        {/* 电路图 */}
        {/* 电池 */}
        <rect x={320} y={350} width={70} height={110} rx={6} fill={K.ink3} stroke={K.ink2} strokeWidth={2} />
        <text x={355} y={415} textAnchor="middle" fill="#fff" fontSize={18} fontWeight={700} fontFamily={FS}>电池</text>
        {/* 电线 */}
        <path d="M 390,405 L 520,405 L 520,300 L 700,300" fill="none" stroke={K.ink2} strokeWidth={3} />
        <path d="M 700,300 L 1100,300" fill="none" stroke={K.ink2} strokeWidth={3} />
        <path d="M 1100,300 L 1260,300 L 1260,405 L 1390,405" fill="none" stroke={K.ink2} strokeWidth={3} />
        <path d="M 1390,405 L 1390,560 L 1100,560 L 1100,650" fill="none" stroke={K.ink2} strokeWidth={3} />
        <path d="M 1100,650 L 700,650 L 700,560 L 390,560" fill="none" stroke={K.ink2} strokeWidth={3} />
        <path d="M 390,560 L 390,405" fill="none" stroke={K.ink2} strokeWidth={3} />
        {/* 加热管 */}
        <rect x={820} y={282} width={160} height={36} rx={18} fill={circuitOpen ? "#888" : "#FF6040"} stroke={K.ink2} strokeWidth={2} />
        <text x={900} y={308} textAnchor="middle" fill="#fff" fontSize={16} fontWeight={700} fontFamily={FS}>加热管</text>
        {!circuitOpen && Array.from({ length: 5 }).map((_, i) => {
          const t = (f * 0.03 + i * 0.2) % 1;
          return <circle key={i} cx={835 + i * 32} cy={270 - t * 60} r={4 + t * 8} fill="rgba(255,100,60,0.25)" />;
        })}
        {/* 双金属片开关 */}
        <BimetalStrip x={900} y={545} bend={bend} scale={0.9} label={false} />
        {/* 电流流动 */}
        {!circuitOpen && [0, 1, 2].map((i) => {
          const t = ((f * 0.02 + i * 0.33) % 1);
          return (
            <circle key={i}
              cx={390 + t * 1520 > 1260 ? 390 : 390 + t * 1520}
              cy={405 + (t > 0.35 && t < 0.65 ? (t - 0.35) * 290 : t < 0.35 ? 0 : -290 * (t - 0.65) / 0.35)}
              r={5} fill={K.yellow} opacity={0.7} />
          );
        })}
        {/* 断开火花 */}
        {circuitOpen && (
          <g opacity={sparkO}>
            <circle cx={886} cy={523} r={14} fill="#fff" />
            <circle cx={886} cy={523} r={24} fill="rgba(255,200,100,0.3)" />
          </g>
        )}
        {/* 状态文字 */}
        <text x={960} y={720} textAnchor="middle" fill={circuitOpen ? K.red : K.teal} fontSize={28} fontWeight={900} fontFamily={FS}>
          {circuitOpen ? "⚡ 触点弹开，电路断开，自动断电！" : "⚡ 电流流通，加热管工作中..."}
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/* =============================================
   场景 6：安全装置 + 总结
   ============================================= */
const SceneEnd = () => {
  const f = useCurrentFrame();
  const t1 = spring({ frame: f - 10, config: { damping: 13, stiffness: 80 }, durationInFrames: 45 });
  const t2 = interpolate(f, [100, 145], [0, 1], clamp);
  const t3 = interpolate(f, [180, 225], [0, 1], clamp);
  const t4 = interpolate(f, [260, 305], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: K.bg2 }}>
      <PaperFX />
      <div style={{ position: "absolute", top: 60, width: 1920, textAlign: "center", opacity: t1 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 58, color: K.ink, letterSpacing: 5 }}>总结</div>
      </div>
      {/* 三层保护 */}
      <div style={{ position: "absolute", top: 180, width: 1920, display: "flex", justifyContent: "center", gap: 36 }}>
        {[
          { icon: "🛡", t: "第一道防线", d: "双金属片温控器\n到温自动断电", c: K.teal },
          { icon: "⚡", t: "第二道防线", d: "温度保险丝\n超温永久熔断", c: K.orange },
          { icon: "🔌", t: "第三道防线", d: "过压保护\n电压异常切断", c: K.blue },
        ].map((s, i) => {
          const t = spring({ frame: f - 25 - i * 30, config: { damping: 12, stiffness: 100 }, durationInFrames: 25 });
          return (
            <div key={i} style={{
              width: 360, padding: "32px 28px", borderRadius: 18, textAlign: "center",
              background: K.white, border: `2.5px solid ${s.c}40`,
              boxShadow: `0 6px 0 ${s.c}18`,
              opacity: t, transform: `translateY(${(1 - t) * 35}px) scale(${0.88 + t * 0.12})`,
            }}>
              <div style={{ fontSize: 48 }}>{s.icon}</div>
              <div style={{ fontFamily: FS, fontWeight: 900, fontSize: 28, color: s.c, marginTop: 10 }}>{s.t}</div>
              <div style={{ fontFamily: FS, fontSize: 22, color: K.ink2, marginTop: 10, lineHeight: 1.7, whiteSpace: "pre-line" }}>{s.d}</div>
            </div>
          );
        })}
      </div>
      {/* 核心原理 */}
      <div style={{ position: "absolute", top: 560, width: 1920, textAlign: "center", opacity: t2 }}>
        <div style={{
          display: "inline-block", padding: "22px 52px", borderRadius: 16,
          background: "rgba(232,133,58,0.08)", border: `2.5px solid ${K.orange}`,
        }}>
          <div style={{ fontFamily: F, fontWeight: 900, fontSize: 38, color: K.ink, letterSpacing: 3 }}>
            双金属片受热弯曲 → 触点弹开 → 自动断电
          </div>
        </div>
      </div>
      {/* 你的猜想总结 */}
      <div style={{ position: "absolute", top: 700, width: 1920, textAlign: "center", opacity: t3 }}>
        <div style={{ fontFamily: FS, fontSize: 28, color: K.ink2, letterSpacing: 3, lineHeight: 1.9 }}>
          你的猜想（膨胀顶开）方向正确！<br />
          实际工程中，用<b style={{ color: K.teal }}>双金属片</b>实现同样的目的——更精确、更可靠
        </div>
      </div>
      {/* 谢谢观看 */}
      <div style={{ position: "absolute", bottom: 100, width: 1920, textAlign: "center", opacity: t4 }}>
        <div style={{
          display: "inline-block", padding: "16px 48px", borderRadius: 12,
          background: K.ink, color: K.cream || "#FFF5E0",
          fontFamily: FS, fontWeight: 900, fontSize: 36, letterSpacing: 12,
        }}>谢 谢 观 看</div>
      </div>
    </AbsoluteFill>
  );
};

/* =============================================
   字幕
   ============================================= */
const SUBS = [
  { t: "电热水袋加热后，为什么能自动断电？", s: 15, e: 150 },
  { t: "加热过程中，袋体确实在膨胀", s: 150, e: 275 },
  { t: "有人猜：膨胀把开关顶开就断电了？", s: 275, e: 405 },
  { t: "方向对了！但真正的主角是双金属片", s: 405, e: 525 },
  { t: "先看看电热水袋的内部结构", s: 545, e: 670 },
  { t: "加热管 + 温控器 + 储热液体", s: 670, e: 775 },
  { t: "核心：双金属片温控器", s: 795, e: 930 },
  { t: "两种金属叠在一起，热胀冷缩程度不同", s: 930, e: 1065 },
  { t: "温度越高，弯曲越大", s: 1065, e: 1155 },
  { t: "弯曲到临界点，触点弹开！", s: 1155, e: 1265 },
  { t: "加热升温 → 金属膨胀 → 触点弹开", s: 1285, e: 1415 },
  { t: "电路断开，自动断电！", s: 1415, e: 1520 },
  { t: "第一道防线：双金属片温控器", s: 1545, e: 1675 },
  { t: "第二道防线：温度保险丝", s: 1675, e: 1795 },
  { t: "第三道防线：过压保护", s: 1795, e: 1895 },
  { t: "双金属片弯曲 → 断电，简单而精巧", s: 1895, e: 1995 },
  { t: "谢谢观看！", s: 1995, e: 2100 },
];

const SubBar = () => {
  const f = useCurrentFrame();
  const c = SUBS.find((s) => f >= s.s && f < s.e);
  if (!c) return null;
  const fi = interpolate(f, [c.s, c.s + 10], [0, 1], clamp);
  const fo = interpolate(f, [c.e - 10, c.e], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", bottom: 42, left: 100, right: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{
        background: "rgba(44,24,16,0.82)", color: "#FFF5E0",
        borderRadius: 12, padding: "18px 42px",
        opacity: Math.min(fi, fo),
        border: "2px solid rgba(255,200,120,0.25)",
        boxShadow: "3px 4px 0 rgba(44,24,16,0.15)",
        maxWidth: "82%",
      }}>
        <div style={{ fontFamily: FS, fontWeight: 700, fontSize: 38, textAlign: "center", lineHeight: 1.5, letterSpacing: 2 }}>{c.t}</div>
      </div>
    </div>
  );
};

/* =============================================
   主合成
   ============================================= */
const HotWaterBagVideo = () => {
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
    <AbsoluteFill style={{ background: K.bg, fontFamily: F }}>
      {sndPop && <RemotionAudio src={sndPop} startFrom={15} volume={0.45} />}
      {sndWhoosh && <RemotionAudio src={sndWhoosh} startFrom={280} volume={0.35} />}
      {sndBell && <RemotionAudio src={sndBell} startFrom={550} volume={0.35} />}
      {sndClick && <RemotionAudio src={sndClick} startFrom={800} volume={0.5} />}
      {sndClick && <RemotionAudio src={sndClick} startFrom={1160} volume={0.55} />}
      {sndBell && <RemotionAudio src={sndBell} startFrom={1290} volume={0.4} />}
      {sndBell && <RemotionAudio src={sndBell} startFrom={1550} volume={0.3} />}

      <Sequence from={0} durationInFrames={285}><SceneOpen /></Sequence>
      <Sequence from={285} durationInFrames={260}><SceneTheory /></Sequence>
      <Sequence from={545} durationInFrames={250}><SceneCutaway /></Sequence>
      <Sequence from={795} durationInFrames={490}><SceneBimetal /></Sequence>
      <Sequence from={1285} durationInFrames={260}><SceneProcess /></Sequence>
      <Sequence from={1545} durationInFrames={555}><SceneEnd /></Sequence>

      <PaperFX />
      <SubBar />
    </AbsoluteFill>
  );
};

export const RemotionRoot = () => (
  <Composition id="ShortCircuitVideo" component={HotWaterBagVideo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);

registerRoot(RemotionRoot);