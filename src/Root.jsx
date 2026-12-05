// src/Root.jsx — 黑洞科普 · 复古科学海报风格
// 风格：暖色纸面 + 扁平几何 + 放射射线 + 复古印刷质感（零暗底、零粒子、零蓝光）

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

if (typeof document !== "undefined" && !document.getElementById("rf")) {
  const st = document.createElement("style");
  st.id = "rf";
  st.textContent = "@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&family=Noto+Serif+SC:wght@400;700;900&display=swap');";
  document.head.appendChild(st);
}

const F = '"Noto Serif SC","Noto Sans SC",serif';
const FS = '"Noto Sans SC","Noto Serif SC",sans-serif';
const clampObj = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const TOTAL = 2250;

/* ========== 复古调色板 ========== */
const P = {
  cream: "#f2e8d5",      // 纸面底色
  cream2: "#e8dcc8",     // 纸面深一档
  brown: "#3b2314",      // 深棕（文字/线条）
  brown2: "#5c3a22",     // 中棕
  orange: "#c45a28",     // 烧橙
  orange2: "#e07840",    // 亮橙
  teal: "#1a7a6a",       // 青绿
  teal2: "#2aa88e",      // 亮青绿
  mustard: "#d4a017",    // 芥末黄
  mustard2: "#e8bc3c",   // 亮黄
  brick: "#8b2500",      // 砖红
  navy: "#1e2d4a",       // 深海军蓝
  peach: "#e8a87c",      // 浅桃
  warmGray: "#a08c70",   // 暖灰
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
const sndPop = build(0.25, (t) => Math.sin(2 * Math.PI * (600 + 400 * Math.exp(-t * 12)) * t) * 0.35 * Math.exp(-t * 12) + Math.sin(2 * Math.PI * 220 * t) * 0.15 * Math.exp(-t * 8));
const sndWhoosh = build(0.6, (t) => nz(Math.floor(t * 22050)) * Math.exp(-t * 6) * 0.22 * (1 + Math.sin(t * 18)));
const sndDrum = build(0.8, (t) => Math.sin(2 * Math.PI * 50 * t) * 0.35 * Math.exp(-t * 4) + nz(Math.floor(t * 8000)) * 0.12 * Math.exp(-t * 6));
const sndTwinkle = build(0.4, (t) => (Math.sin(2 * Math.PI * 1200 * t) + Math.sin(2 * Math.PI * 1800 * t) * 0.5) * 0.15 * Math.exp(-t * 8));

/* ========== 纸面纹理（暖色调噪点，非蓝调） ========== */
const PaperTexture = () => (
  <AbsoluteFill style={{
    pointerEvents: "none",
    opacity: 0.06,
    backgroundImage: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\'/></filter><rect width=\'200\' height=\'200\' filter=\'url(%23n)\' opacity=\'0.8\'/></svg>")',
    backgroundSize: "300px 300px",
    mixBlendMode: "multiply",
  }} />
);

/* ========== 放射太阳射线（复古核心元素） ========== */
const Sunburst = ({ cx = 960, cy = 540, count = 24, color1 = "rgba(196,90,40,0.12)", color2 = "rgba(212,160,23,0.08)", rot = 0, size = 2800 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{
        position: "absolute", left: cx, top: cy, width: 0, height: 0,
      }}>
        {Array.from({ length: count }).map((_, i) => {
          const angle = (i / count) * 360 + rot + f * 0.08;
          return (
            <div key={i} style={{
              position: "absolute",
              left: -size, top: -18,
              width: size * 2, height: 36,
              transform: `rotate(${angle}deg)`,
              transformOrigin: `${size}px 18px`,
              background: `linear-gradient(90deg, transparent 0%, ${i % 2 ? color1 : color2} 30%, ${i % 2 ? color1 : color2} 70%, transparent 100%)`,
              borderRadius: 4,
            }} />
          );
        })}
      </div>
    </div>
  );
};

/* ========== 装饰性几何图案 ========== */
const RetroFrame = ({ color = P.brown, inset = 30, dash = false }) => (
  <div style={{
    position: "absolute", inset, border: `4px solid ${color}`, borderRadius: 12,
    borderStyle: dash ? "dashed" : "solid",
    pointerEvents: "none", opacity: 0.35,
  }} />
);

const CornerDeco = ({ color = P.orange }) => (
  <>
    {[[30, 30], [1860, 30], [30, 1020], [1860, 1020]].map(([x, y], i) => (
      <div key={i} style={{
        position: "absolute", left: x, top: y, width: 32, height: 32,
        borderLeft: `4px solid ${color}`, borderTop: `4px solid ${color}`,
        transform: `rotate(${i * 90}deg)`, opacity: 0.45,
      }} />
    ))}
  </>
);

const HalftoneDots = ({ color = "rgba(196,90,40,0.12)", size = 14, spacing = 22 }) => (
  <AbsoluteFill style={{
    backgroundImage: `radial-gradient(circle, ${color} 1.5px, transparent 1.5px)`,
    backgroundSize: `${spacing}px ${spacing}px`,
    pointerEvents: "none",
  }} />
);

/* ========== 复古徽章 ========== */
const RetroBadge = ({ text, color = P.orange, textColor = P.cream, size = 36 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{
      display: "inline-block",
      padding: "10px 32px",
      background: color,
      color: textColor,
      fontFamily: FS,
      fontWeight: 900,
      fontSize: size,
      letterSpacing: 4,
      borderRadius: 6,
      border: `3px solid ${P.brown}`,
      boxShadow: `4px 4px 0 ${P.brown}`,
    }}>{text}</div>
  );
};

/* ========== 场景 1：封面海报 ========== */
const SceneCover = () => {
  const f = useCurrentFrame();
  const rise = spring({ frame: f - 8, config: { damping: 13, stiffness: 80 }, durationInFrames: 50 });
  const subO = interpolate(f, [60, 100], [0, 1], clampObj);
  const decoO = interpolate(f, [30, 70], [0, 1], clampObj);
  return (
    <AbsoluteFill style={{ background: P.cream }}>
      <Sunburst cx={960} cy={520} count={32} color1="rgba(196,90,40,0.10)" color2="rgba(212,160,23,0.07)" />
      <HalftoneDots />
      <RetroFrame />
      <CornerDeco />
      {/* 中央黑洞图形 */}
      <svg width={500} height={500} style={{ position: "absolute", left: 710, top: 260, opacity: decoO }}>
        <circle cx={250} cy={250} r={160} fill={P.navy} />
        <circle cx={250} cy={250} r={160} fill="none" stroke={P.orange} strokeWidth={12} />
        <circle cx={250} cy={250} r={130} fill="none" stroke={P.mustard} strokeWidth={4} strokeDasharray="16 12" />
        <circle cx={250} cy={250} r={100} fill="none" stroke={P.teal} strokeWidth={3} strokeDasharray="8 8" />
        {/* 吸积盘 */}
        <ellipse cx={250} cy={250} rx={210} ry={35} fill="none" stroke={P.orange2} strokeWidth={8} opacity={0.7} />
        <ellipse cx={250} cy={250} rx={195} ry={28} fill="none" stroke={P.mustard2} strokeWidth={5} opacity={0.5} />
      </svg>
      {/* 标题 */}
      <div style={{
        position: "absolute", top: 780, width: 1920, textAlign: "center",
        opacity: rise, transform: `translateY(${(1 - rise) * 50}px)`,
      }}>
        <div style={{
          fontFamily: F, fontWeight: 900, fontSize: 120, color: P.brown, letterSpacing: 20,
        }}>黑洞</div>
        <div style={{ marginTop: 12, opacity: subO }}>
          <RetroBadge text="BLACK HOLE" color={P.orange} size={28} />
        </div>
        <div style={{ fontFamily: FS, fontSize: 30, color: P.brown2, marginTop: 24, letterSpacing: 10, opacity: subO }}>
          宇宙中最神秘的存在
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ========== 场景 2：什么是黑洞 ========== */
const SceneWhat = () => {
  const f = useCurrentFrame();
  const t1 = spring({ frame: f - 5, config: { damping: 13, stiffness: 80 }, durationInFrames: 45 });
  return (
    <AbsoluteFill style={{ background: P.cream2 }}>
      <Sunburst cx={1400} cy={450} count={20} color1="rgba(26,122,106,0.08)" color2="rgba(196,90,40,0.06)" />
      <HalftoneDots color="rgba(58,35,20,0.08)" spacing={18} />
      <RetroFrame color={P.teal} />
      {/* 左侧图解 */}
      <svg width={800} height={700} style={{ position: "absolute", left: 100, top: 180 }}>
        {/* 引力井 */}
        {[0, 1, 2, 3, 4].map((i) => {
          const r = 280 - i * 52;
          const o = 0.25 + i * 0.15;
          return <ellipse key={i} cx={350} cy={350} rx={r} ry={r * 0.55} fill="none" stroke={P.navy} strokeWidth={2.5} opacity={o} />;
        })}
        {/* 中心黑洞 */}
        <ellipse cx={350} cy={350} rx={45} ry={25} fill={P.navy} />
        <ellipse cx={350} cy={350} rx={45} ry={25} fill="none" stroke={P.orange} strokeWidth={3} />
        {/* 吸积盘 */}
        <ellipse cx={350} cy={350} rx={280} ry={48} fill="none" stroke={P.orange2} strokeWidth={6} opacity={0.6} strokeDasharray="20 10" />
        {/* 标注 */}
        <text x={350} y={260} textAnchor="middle" fill={P.brown} fontSize={22} fontWeight={700} fontFamily={FS}>事件视界</text>
        <line x1={350} y1={275} x2={350} y2={318} stroke={P.brown} strokeWidth={2} strokeDasharray="6 4" />
        <text x={350} y={440} textAnchor="middle" fill={P.brown} fontSize={22} fontWeight={700} fontFamily={FS}>奇点</text>
        <line x1={350} y1={420} x2={350} y2={380} stroke={P.brown} strokeWidth={2} strokeDasharray="6 4" />
        {/* 引力箭头 */}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const x1 = 350 + Math.cos(a) * 260;
          const y1 = 350 + Math.sin(a) * 145;
          const x2 = 350 + Math.cos(a) * 80;
          const y2 = 350 + Math.sin(a) * 44;
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={P.teal} strokeWidth={2.5} opacity={0.4}
              markerEnd="url(#arrT)" />
          );
        })}
        <defs>
          <marker id="arrT" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={5} markerHeight={5} orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill={P.teal} />
          </marker>
        </defs>
      </svg>
      {/* 右侧文字 */}
      <div style={{ position: "absolute", right: 120, top: 260, width: 800, opacity: t1, transform: `translateX(${(1 - t1) * 40}px)` }}>
        <RetroBadge text="定义" color={P.teal} size={28} />
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 52, color: P.brown, marginTop: 24, lineHeight: 1.6 }}>
          引力强到连光都无法逃脱
        </div>
        <div style={{ fontFamily: FS, fontSize: 30, color: P.brown2, marginTop: 24, lineHeight: 2.0 }}>
          当恒星质量足够大，死亡时物质坍缩到极小体积，
          引力变得极其强大，形成一个连光都跑不掉的"深渊"。
        </div>
        <div style={{ marginTop: 28, fontFamily: FS, fontSize: 26, color: P.orange, fontWeight: 700, lineHeight: 2.0, background: "rgba(196,90,40,0.08)", padding: "16px 24px", borderRadius: 8, border: `2px dashed ${P.orange}` }}>
          事件视界 = 不归点，跨过就回不来了
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ========== 场景 3：恒星坍缩 ========== */
const SceneCollapse = () => {
  const f = useCurrentFrame();
  const collapse = interpolate(f, [40, 160], [0, 1], clampObj);
  const starR = 140 * (1 - collapse * 0.72);
  const ringR = 140 + collapse * 60;
  return (
    <AbsoluteFill style={{ background: P.cream }}>
      <Sunburst cx={960} cy={480} count={28} color1="rgba(212,160,23,0.10)" color2="rgba(196,90,40,0.07)" rot={f * 0.15} />
      <HalftoneDots color="rgba(196,90,40,0.07)" spacing={20} />
      <RetroFrame color={P.orange} dash />
      <div style={{ position: "absolute", top: 60, width: 1920, textAlign: "center" }}>
        <RetroBadge text="恒星的死亡" color={P.orange} size={32} />
      </div>
      <svg width={1920} height={800} style={{ position: "absolute", top: 160 }}>
        {/* 阶段标签 */}
        {["大质量恒星", "核心坍缩", "超新星爆发", "黑洞诞生"].map((s, i) => {
          const x = 300 + i * 420;
          const active = collapse >= i * 0.25 && collapse < (i + 1) * 0.25 + 0.05;
          return (
            <text key={i} x={x} y={680} textAnchor="middle"
              fill={active ? P.orange : P.warmGray} fontSize={24} fontWeight={700} fontFamily={FS}>
              {s}
            </text>
          );
        })}
        {/* 阶段圆圈 */}
        {[0, 1, 2, 3].map((i) => {
          const x = 300 + i * 420;
          const r = i < 2 ? starR + (2 - i) * 25 : i === 2 ? ringR * 0.5 : 55;
          const fill = i === 3 ? P.navy : i === 2 ? P.orange : P.mustard;
          const active = collapse >= i * 0.22;
          return (
            <g key={i} opacity={active ? 1 : 0.3}>
              <circle cx={x} cy={360} r={r} fill={fill} opacity={active ? 0.75 : 0.3} />
              <circle cx={x} cy={360} r={r} fill="none" stroke={P.brown} strokeWidth={3} opacity={0.6} />
              {i === 2 && active && (
                <>
                  {Array.from({ length: 10 }).map((_, j) => {
                    const a = (j / 10) * Math.PI * 2 + f * 0.02;
                    const d = r + 30 + Math.sin(f * 0.1 + j) * 15;
                    return <circle key={j} cx={x + Math.cos(a) * d} cy={360 + Math.sin(a) * d} r={4} fill={P.orange2} />;
                  })}
                </>
              )}
              {i === 3 && active && (
                <>
                  <ellipse cx={x} cy={360} rx={90} ry={18} fill="none" stroke={P.mustard2} strokeWidth={4} opacity={0.6} />
                  <ellipse cx={x} cy={360} rx={115} ry={25} fill="none" stroke={P.orange2} strokeWidth={3} opacity={0.4} />
                </>
              )}
            </g>
          );
        })}
        {/* 箭头 */}
        {[0, 1, 2].map((i) => (
          <text key={`a${i}`} x={510 + i * 420} y={372} textAnchor="middle" fill={P.brown2} fontSize={38} fontWeight={700}>→</text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/* ========== 场景 4：事件视界 ========== */
const SceneHorizon = () => {
  const f = useCurrentFrame();
  const enter = spring({ frame: f - 15, config: { damping: 12, stiffness: 75 }, durationInFrames: 50 });
  const ballT = Math.min(1, Math.max(0, (f - 60) / 200));
  return (
    <AbsoluteFill style={{ background: P.cream2 }}>
      <Sunburst cx={960} cy={540} count={20} color1="rgba(30,45,74,0.08)" color2="rgba(196,90,40,0.06)" rot={-f * 0.1} />
      <HalftoneDots color="rgba(58,35,20,0.06)" spacing={16} />
      <RetroFrame color={P.navy} />
      <div style={{ position: "absolute", top: 55, width: 1920, textAlign: "center" }}>
        <RetroBadge text="事件视界" color={P.navy} size={32} />
      </div>
      {/* 黑洞 + 光球 */}
      <svg width={1920} height={850} style={{ position: "absolute", top: 170 }}>
        {/* 吸积盘 */}
        <ellipse cx={960} cy={400} rx={320} ry={55} fill="none" stroke={P.orange2} strokeWidth={8} opacity={0.5} strokeDasharray="24 12" />
        <ellipse cx={960} cy={400} rx={280} ry={45} fill="none" stroke={P.mustard2} strokeWidth={5} opacity={0.4} />
        {/* 黑洞 */}
        <circle cx={960} cy={400} r={130} fill={P.navy} />
        <circle cx={960} cy={400} r={130} fill="none" stroke={P.orange} strokeWidth={5} />
        <circle cx={960} cy={400} r={160} fill="none" stroke={P.orange} strokeWidth={2} strokeDasharray="12 8" opacity={0.4} />
        {/* 光球被吞噬 */}
        {ballT > 0 && (
          <g>
            <circle
              cx={960 - 350 + ballT * 350}
              cy={400}
              r={22 - ballT * 10}
              fill={P.mustard2}
              opacity={ballT > 0.7 ? (1 - ballT) * 3.3 : 1}
            />
            {/* 光线弯曲 */}
            {ballT > 0.3 && Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              const d = 30 + ballT * 50;
              return (
                <line key={i}
                  x1={960 - 350 + ballT * 350 + Math.cos(a) * d}
                  y1={400 + Math.sin(a) * d * 0.5}
                  x2={960 - 350 + ballT * 350 + Math.cos(a) * d * 1.5}
                  y2={400 + Math.sin(a) * d * 0.75}
                  stroke={P.mustard2} strokeWidth={2} opacity={1 - ballT} />
              );
            })}
          </g>
        )}
        {/* 标注 */}
        <text x={960} y={280} textAnchor="middle" fill={P.brown} fontSize={24} fontWeight={700} fontFamily={FS}>事件视界</text>
        <line x1={960} y1={295} x2={960} y2={252} stroke={P.brown} strokeWidth={2} strokeDasharray="6 4" />
        <text x={960} y={560} textAnchor="middle" fill={P.brown} fontSize={24} fontWeight={700} fontFamily={FS}>奇点</text>
        <line x1={960} y1={535} x2={960} y2={548} stroke={P.brown} strokeWidth={2} strokeDasharray="6 4" />
      </svg>
      {/* 说明 */}
      <div style={{
        position: "absolute", bottom: 100, width: 1920, textAlign: "center",
        opacity: enter,
      }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 42, color: P.brown, letterSpacing: 4 }}>
          光线一旦越过事件视界，就永远回不来了
        </div>
        <div style={{ fontFamily: FS, fontSize: 26, color: P.brown2, marginTop: 14, letterSpacing: 3 }}>
          因为逃逸速度超过了光速 —— 宇宙的终极速度极限
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ========== 场景 5：面条化效应 ========== */
const SceneSpaghetti = () => {
  const f = useCurrentFrame();
  const stretch = interpolate(f, [60, 180], [0, 1], clampObj);
  const enter = spring({ frame: f - 5, config: { damping: 13, stiffness: 80 }, durationInFrames: 45 });
  return (
    <AbsoluteFill style={{ background: P.cream }}>
      <Sunburst cx={1300} cy={500} count={16} color1="rgba(212,160,23,0.08)" color2="rgba(139,37,0,0.05)" />
      <HalftoneDots color="rgba(139,37,0,0.07)" spacing={18} />
      <RetroFrame color={P.brick} dash />
      <div style={{ position: "absolute", top: 55, width: 1920, textAlign: "center" }}>
        <RetroBadge text="面条化效应" color={P.brick} size={32} />
      </div>
      <svg width={1200} height={750} style={{ position: "absolute", left: 360, top: 170 }}>
        {/* 黑洞 */}
        <circle cx={950} cy={375} r={100} fill={P.navy} />
        <circle cx={950} cy={375} r={100} fill="none" stroke={P.orange} strokeWidth={4} />
        {/* 拉伸的人形（简笔几何） */}
        <g transform={`translate(${stretch * 280},0)`}>
          {/* 身体拉伸 */}
          <ellipse cx={500} cy={375} rx={80 + stretch * 200} ry={30 - stretch * 12} fill={P.peach} stroke={P.brown} strokeWidth={3} />
          {/* 头 */}
          <circle cx={500 - 80 - stretch * 200} cy={375} r={28} fill={P.peach} stroke={P.brown} strokeWidth={3} />
          {/* 手臂 */}
          <line x1={500 - stretch * 60} y1={355} x2={500 + 60 + stretch * 160} y2={330 - stretch * 20}
            stroke={P.brown} strokeWidth={4} strokeLinecap="round" />
          <line x1={500 - stretch * 60} y1={395} x2={500 + 60 + stretch * 160} y2={420 + stretch * 20}
            stroke={P.brown} strokeWidth={4} strokeLinecap="round" />
          {/* 腿 */}
          <line x1={500 - 40 - stretch * 40} y1={395} x2={500 - 80 - stretch * 80} y2={460}
            stroke={P.brown} strokeWidth={4} strokeLinecap="round" />
          <line x1={500 - 40 - stretch * 40} y1={395} x2={500 - 50 - stretch * 60} y2={470}
            stroke={P.brown} strokeWidth={4} strokeLinecap="round" />
        </g>
        {/* 引力箭头 */}
        {Array.from({ length: 5 }).map((_, i) => {
          const y = 280 + i * 48;
          return (
            <line key={i} x1={200} y1={y} x2={200 + stretch * 400} y2={y}
              stroke={P.teal} strokeWidth={2} opacity={0.4} strokeDasharray="8 6" />
          );
        })}
        {/* 标注 */}
        <text x={950} y={520} textAnchor="middle" fill={P.brown} fontSize={22} fontWeight={700} fontFamily={FS}>黑洞</text>
        <text x={300} y={220} fill={P.teal} fontSize={22} fontWeight={700} fontFamily={FS}>引力差</text>
      </svg>
      {/* 说明 */}
      <div style={{ position: "absolute", bottom: 80, width: 1920, textAlign: "center", opacity: enter }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 40, color: P.brown, letterSpacing: 3 }}>
          引力差把你拉成一根"面条"
        </div>
        <div style={{ fontFamily: FS, fontSize: 26, color: P.brown2, marginTop: 12 }}>
          靠近黑洞时，脚受到的引力远大于头，身体被无限拉长
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ========== 场景 6：爱因斯坦与时空弯曲 ========== */
const SceneEinstein = () => {
  const f = useCurrentFrame();
  const enter = spring({ frame: f - 10, config: { damping: 13, stiffness: 80 }, durationInFrames: 50 });
  const warp = interpolate(f, [50, 150], [0, 1], clampObj);
  return (
    <AbsoluteFill style={{ background: P.cream2 }}>
      <Sunburst cx={960} cy={400} count={36} color1="rgba(212,160,23,0.07)" color2="rgba(26,122,106,0.05)" />
      <HalftoneDots color="rgba(58,35,20,0.06)" spacing={20} />
      <RetroFrame color={P.teal} />
      <div style={{ position: "absolute", top: 55, width: 1920, textAlign: "center" }}>
        <RetroBadge text="广义相对论" color={P.teal} size={32} />
      </div>
      {/* 时空网格弯曲 */}
      <svg width={1920} height={700} style={{ position: "absolute", top: 170 }}>
        {/* 网格 */}
        {Array.from({ length: 15 }).map((_, i) => {
          const y = 80 + i * 40;
          return (
            <path key={`h${i}`}
              d={`M 200 ${y} Q 960 ${y + (i > 5 && i < 9 ? warp * (120 - Math.abs(i - 7) * 30) : 0)} 1720 ${y}`}
              fill="none" stroke={P.warmGray} strokeWidth={1.5} opacity={0.35} />
          );
        })}
        {Array.from({ length: 25 }).map((_, i) => {
          const x = 220 + i * 60;
          return (
            <path key={`v${i}`}
              d={`M ${x} 80 Q ${x + (x > 800 && x < 1120 ? warp * (x - 960) * 0.15 : 0)} 400 ${x} 720`}
              fill="none" stroke={P.warmGray} strokeWidth={1.5} opacity={0.35} />
          );
        })}
        {/* 质量中心 */}
        <circle cx={960} cy={400} r={55} fill={P.navy} />
        <circle cx={960} cy={400} r={55} fill="none" stroke={P.orange} strokeWidth={4} />
        <text x={960} y={410} textAnchor="middle" fill={P.cream} fontSize={24} fontWeight={700} fontFamily={FS}>质量</text>
        {/* E=mc² */}
        <rect x={220} y={100} width={340} height={110} rx={12} fill={P.cream} stroke={P.brown} strokeWidth={3} />
        <text x={390} y={172} textAnchor="middle" fill={P.brown} fontSize={52} fontWeight={900} fontFamily={F}>E = mc²</text>
      </svg>
      {/* 说明 */}
      <div style={{ position: "absolute", bottom: 80, width: 1920, textAlign: "center", opacity: enter }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 42, color: P.brown, letterSpacing: 4 }}>
          质量告诉时空如何弯曲，时空告诉物质如何运动
        </div>
        <div style={{ fontFamily: FS, fontSize: 26, color: P.brown2, marginTop: 14 }}>
          黑洞就是时空弯曲到极致的产物
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ========== 场景 7：结尾 ========== */
const SceneEnd = () => {
  const f = useCurrentFrame();
  const t1 = spring({ frame: f - 10, config: { damping: 12, stiffness: 75 }, durationInFrames: 50 });
  const t2 = interpolate(f, [110, 155], [0, 1], clampObj);
  const t3 = interpolate(f, [175, 215], [0, 1], clampObj);
  return (
    <AbsoluteFill style={{ background: P.cream }}>
      <Sunburst cx={960} cy={440} count={40} color1="rgba(196,90,40,0.08)" color2="rgba(212,160,23,0.06)" rot={f * 0.12} />
      <HalftoneDots />
      <RetroFrame />
      <CornerDeco color={P.orange} />
      {/* 黑洞图标 */}
      <svg width={300} height={300} style={{ position: "absolute", left: 810, top: 140, opacity: t1 }}>
        <circle cx={150} cy={150} r={100} fill={P.navy} />
        <circle cx={150} cy={150} r={100} fill="none" stroke={P.orange} strokeWidth={5} />
        <ellipse cx={150} cy={150} rx={135} ry={22} fill="none" stroke={P.mustard2} strokeWidth={5} opacity={0.6} />
      </svg>
      <div style={{
        position: "absolute", top: 490, width: 1920, textAlign: "center",
        opacity: t1, transform: `translateY(${(1 - t1) * 30}px)`,
      }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 56, color: P.brown, letterSpacing: 8 }}>
          宇宙远比我们想象的更奇妙
        </div>
      </div>
      <div style={{
        position: "absolute", top: 600, width: 1920, textAlign: "center", opacity: t2,
      }}>
        <div style={{ fontFamily: FS, fontSize: 32, color: P.brown2, letterSpacing: 6 }}>
          保持好奇 · 探索不止
        </div>
      </div>
      <div style={{
        position: "absolute", top: 720, width: 1920, textAlign: "center", opacity: t3,
      }}>
        <RetroBadge text="谢谢观看" color={P.brown} size={36} />
      </div>
    </AbsoluteFill>
  );
};

/* ========== 字幕（复古暖色风格） ========== */
const SUBS = [
  { t: "黑洞，宇宙中最神秘的存在", s: 15, e: 155 },
  { t: "它是恒星死亡后留下的终极残骸", s: 155, e: 285 },
  { t: "引力强到连光都无法逃脱", s: 305, e: 445 },
  { t: "事件视界就是不归点", s: 445, e: 545 },
  { t: "大质量恒星死亡时，核心坍缩", s: 565, e: 695 },
  { t: "超新星爆发后，黑洞诞生", s: 695, e: 795 },
  { t: "一旦越过事件视界，永远回不来", s: 815, e: 955 },
  { t: "因为逃逸速度超过了光速", s: 955, e: 1055 },
  { t: "靠近黑洞会被引力差拉成面条", s: 1075, e: 1215 },
  { t: "脚受到的引力远大于头", s: 1215, e: 1315 },
  { t: "爱因斯坦：质量弯曲时空", s: 1335, e: 1475 },
  { t: "黑洞就是时空弯曲到极致", s: 1475, e: 1575 },
  { t: "E = mc²，能量与质量等价", s: 1575, e: 1675 },
  { t: "黑洞，时间与空间的终极边界", s: 1695, e: 1835 },
  { t: "宇宙远比我们想象的更奇妙", s: 1835, e: 1975 },
  { t: "保持好奇 · 探索不止", s: 1975, e: 2105 },
  { t: "谢谢观看", s: 2105, e: 2250 },
];

const SubBar = () => {
  const f = useCurrentFrame();
  const c = SUBS.find((s) => f >= s.s && f < s.e);
  if (!c) return null;
  const fi = interpolate(f, [c.s, c.s + 10], [0, 1], clampObj);
  const fo = interpolate(f, [c.e - 10, c.e], [1, 0], clampObj);
  return (
    <div style={{ position: "absolute", bottom: 48, left: 100, right: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{
        background: P.brown, color: P.cream,
        borderRadius: 10, padding: "20px 44px",
        opacity: Math.min(fi, fo),
        border: `3px solid ${P.mustard}`,
        boxShadow: `5px 5px 0 rgba(58,35,20,0.25)`,
        maxWidth: "82%",
      }}>
        <div style={{ fontFamily: FS, fontWeight: 700, fontSize: 40, textAlign: "center", lineHeight: 1.55, letterSpacing: 2 }}>
          {c.t}
        </div>
      </div>
    </div>
  );
};

/* ========== 复古边框装饰 ========== */
const RetroDeco = () => {
  const f = useCurrentFrame();
  return (
    <>
      {/* 顶部装饰线 */}
      <div style={{ position: "absolute", top: 18, left: 80, right: 80, height: 4, background: P.brown, opacity: 0.18, borderRadius: 2 }} />
      <div style={{ position: "absolute", top: 28, left: 80, right: 80, height: 2, background: P.orange, opacity: 0.15, borderRadius: 1 }} />
      {/* 底部装饰线 */}
      <div style={{ position: "absolute", bottom: 18, left: 80, right: 80, height: 2, background: P.orange, opacity: 0.15, borderRadius: 1 }} />
    </>
  );
};

/* ========== 主合成 ========== */
const BlackHoleVideo = () => {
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
    <AbsoluteFill style={{ background: P.cream, fontFamily: F }}>
      {sndPop && <RemotionAudio src={sndPop} startFrom={20} volume={0.5} />}
      {sndWhoosh && <RemotionAudio src={sndWhoosh} startFrom={100} volume={0.4} />}
      {sndDrum && <RemotionAudio src={sndDrum} startFrom={310} volume={0.5} />}
      {sndDrum && <RemotionAudio src={sndDrum} startFrom={570} volume={0.5} />}
      {sndPop && <RemotionAudio src={sndPop} startFrom={820} volume={0.4} />}
      {sndPop && <RemotionAudio src={sndPop} startFrom={1080} volume={0.4} />}
      {sndTwinkle && <RemotionAudio src={sndTwinkle} startFrom={1340} volume={0.4} />}
      {sndDrum && <RemotionAudio src={sndDrum} startFrom={1700} volume={0.5} />}
      {sndTwinkle && <RemotionAudio src={sndTwinkle} startFrom={1840} volume={0.35} />}

      <Sequence from={0} durationInFrames={285}><SceneCover /></Sequence>
      <Sequence from={285} durationInFrames={280}><SceneWhat /></Sequence>
      <Sequence from={565} durationInFrames={250}><SceneCollapse /></Sequence>
      <Sequence from={815} durationInFrames={260}><SceneHorizon /></Sequence>
      <Sequence from={1075} durationInFrames={260}><SceneSpaghetti /></Sequence>
      <Sequence from={1335} durationInFrames={360}><SceneEinstein /></Sequence>
      <Sequence from={1695} durationInFrames={555}><SceneEnd /></Sequence>

      <PaperTexture />
      <RetroDeco />
      <SubBar />
    </AbsoluteFill>
  );
};

export const RemotionRoot = () => (
  <Composition id="ShortCircuitVideo" component={BlackHoleVideo} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);

registerRoot(RemotionRoot);