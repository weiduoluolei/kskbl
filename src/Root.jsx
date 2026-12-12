// src/Root.jsx — 纸片微缩世界 · 测试视频
// 风格：手工剪纸微缩景观（Paper Diorama）
// 暖色纸面 + 层叠纸片 + 投影 + 视差景深 + 真实空间

import * as Remotion from "remotion";
import React from "react";

const {
  AbsoluteFill, Composition, Sequence, interpolate,
  spring: _spring, useCurrentFrame,
  registerRoot, delayRender, continueRender,
} = Remotion;

const spring = (o) => _spring({ fps: 30, ...o });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

if (typeof document !== "undefined" && !document.getElementById("pdf")) {
  const st = document.createElement("style");
  st.id = "pdf";
  st.textContent = '@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;700;900&display=swap");';
  document.head.appendChild(st);
}

const F = '"Noto Sans SC","Noto Sans CJK SC",sans-serif';
const TOTAL = 750;

/* ====== 纸片配色（温暖、饱和，像真实彩色卡纸） ====== */
const PC = {
  wall: "#F5E6C8", wallD: "#EDDCBA",
  wood: "#8B7355", woodL: "#D2B48C", woodD: "#6B5335",
  red: "#CD5C5C", redL: "#E8A0A0",
  sky: "#87CEEB", skyL: "#B0D4E8",
  sun: "#FFD700", warm: "#FFE4B5",
  green: "#228B22", greenL: "#32CD32", greenD: "#2D8B37",
  g1: "#B8C4D0", g2: "#A0B0C0", g3: "#C0CCD8",
  orange: "#E8A070", teal: "#70B8A0", pink: "#D0A0C0",
  shop: "#D4736A", street: "#7A7A7A", walk: "#A8A8A8",
  cream: "#FFF8DC", white: "#FFFFFF",
};

/* ====== 纸片投影函数 ====== */
const sh = (d) => `drop-shadow(${d * 3}px ${d * 4}px ${d * 8}px rgba(120,72,30,${0.10 + d * 0.03}))`;

/* ====== 全局纸质氛围叠加 ====== */
const PaperFX = () => (
  <>
    {/* 纸纹噪点 */}
    <AbsoluteFill style={{
      pointerEvents: "none", opacity: 0.05, mixBlendMode: "multiply",
      backgroundImage: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.7\' numOctaves=\'3\'/></filter><rect width=\'200\' height=\'200\' filter=\'url(%23n)\' opacity=\'0.7\'/></svg>")',
      backgroundSize: "260px 260px",
    }} />
    {/* 暖光（模拟台灯/日光照在纸模型上） */}
    <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at 72% 28%, rgba(255,240,200,0.13), transparent 62%)" }} />
    {/* 暖色暗角（绝非黑色） */}
    <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 52%, rgba(120,72,30,0.12) 100%)" }} />
    {/* 纸张受光面/背光面 */}
    <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 35%, transparent 65%, rgba(90,55,20,0.04) 100%)" }} />
  </>
);

/* ====== 纸片层包装器（核心：每层都有投影+视差） ====== */
const PL = ({ children, s = 1, t = "" }) => (
  <div style={{ position: "absolute", inset: 0, transform: t, filter: sh(s) }}>{children}</div>
);

/* =============================================
   场景一：纸片卧室
   ============================================= */
const SceneBedroom = () => {
  const f = useCurrentFrame();
  const cx = interpolate(f, [0, 250], [0, -100], clamp);
  const sway = Math.sin(f * 0.05) * 8;
  const glow = 0.10 + 0.05 * Math.sin(f * 0.08);

  return (
    <AbsoluteFill style={{ background: PC.wall }}>
      {/* --- 后层：墙面+壁纸纹 --- */}
      <PL s={0} t={`translateX(${cx * 0.15}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          <defs>
            <pattern id="wp1" width="52" height="52" patternUnits="userSpaceOnUse">
              <circle cx="26" cy="26" r="2.2" fill="rgba(180,150,110,0.10)" />
            </pattern>
          </defs>
          <rect x="-200" width="2520" height="1080" fill={PC.wall} />
          <rect x="-200" width="2520" height="1080" fill="url(#wp1)" />
          {/* 顶部装饰线 */}
          <rect x="-200" width="2520" height="14" fill={PC.woodL} />
          <rect x="-200" y="14" width="2520" height="3" fill={PC.wood} opacity="0.35" />
          {/* 踢脚线 */}
          <rect x="-200" y="768" width="2520" height="32" fill={PC.wood} />
          <rect x="-200" y="800" width="2520" height="4" fill={PC.woodD} opacity="0.5" />
        </svg>
      </PL>

      {/* --- 中后层：窗户+窗帘 --- */}
      <PL s={1} t={`translateX(${cx * 0.42}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          {/* 窗框 */}
          <rect x="650" y="100" width="420" height="520" fill={PC.wood} rx="5" />
          <rect x="670" y="120" width="380" height="480" fill={PC.sky} rx="2" />
          <rect x="670" y="120" width="380" height="235" fill={PC.skyL} rx="2" />
          {/* 窗外太阳 */}
          <circle cx="900" cy="210" r="48" fill={PC.sun} opacity="0.5" />
          {/* 窗格 */}
          <rect x="852" y="120" width="10" height="480" fill={PC.wood} />
          <rect x="670" y="352" width="380" height="10" fill={PC.wood} />
          {/* 窗台 */}
          <rect x="628" y="615" width="464" height="18" fill={PC.woodL} rx="3" />
          <rect x="628" y="633" width="464" height="4" fill={PC.wood} opacity="0.3" />
          {/* 窗帘（纸片弯曲） */}
          <path d={`M632,92 Q${618 + sway},300 632,618 L692,618 Q${678 + sway * 0.5},300 692,92 Z`} fill="#D4A574" opacity="0.82" />
          <path d={`M1035,92 Q${1048 - sway},300 1035,618 L976,618 Q${990 - sway * 0.5},300 976,92 Z`} fill="#D4A574" opacity="0.82" />
          {/* 光束 */}
          <polygon points="682,622 588,1080 1172,1080 1046,622" fill="rgba(255,248,220,0.065)" />
        </svg>
      </PL>

      {/* --- 中前层：地板+地毯 --- */}
      <PL s={0.5} t={`translateX(${cx * 0.68}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          <rect x="-200" y="804" width="2520" height="276" fill={PC.woodL} />
          {/* 木板缝隙 */}
          {[848, 896, 944, 992, 1040].map(y => (
            <line key={y} x1="-200" y1={y} x2="2320" y2={y} stroke={PC.wood} strokeWidth="1.2" opacity="0.22" />
          ))}
          {/* 竖向拼缝 */}
          {[180, 480, 780, 1080, 1380, 1680, 1980].map(x => (
            <line key={x} x1={x} y1="804" x2={x} y2="1080" stroke={PC.wood} strokeWidth="0.8" opacity="0.12" />
          ))}
          {/* 地毯 */}
          <ellipse cx="960" cy="915" rx="310" ry="62" fill="#C4A882" opacity="0.38" />
          <ellipse cx="960" cy="915" rx="248" ry="48" fill="#DEB887" opacity="0.48" />
          <ellipse cx="960" cy="915" rx="175" ry="32" fill={PC.woodL} opacity="0.35" />
        </svg>
      </PL>

      {/* --- 前层：家具+小物件 --- */}
      <PL s={1.5} t={`translateX(${cx * 1.05}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          {/* ===== 床 ===== */}
          <rect x="1280" y="310" width="420" height="240" fill={PC.wood} rx="8" />
          <rect x="1296" y="326" width="388" height="196" fill={PC.woodD} rx="5" opacity="0.25" />
          {/* 折痕 */}
          <line x1="1490" y1="312" x2="1490" y2="548" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          {/* 床垫 */}
          <rect x="1300" y="440" width="380" height="180" fill={PC.cream} rx="5" />
          {/* 被子 */}
          <rect x="1300" y="488" width="380" height="128" fill={PC.red} rx="3" />
          <rect x="1300" y="488" width="380" height="10" fill={PC.redL} rx="3" opacity="0.4" />
          {/* 枕头 */}
          <rect x="1350" y="450" width="140" height="54" fill="#FFF0E0" rx="16" />
          <rect x="1358" y="458" width="124" height="38" fill="white" rx="12" opacity="0.45" />
          {/* 床脚 */}
          <rect x="1295" y="616" width="390" height="10" fill={PC.woodD} rx="2" />

          {/* ===== 书桌 ===== */}
          <rect x="180" y="510" width="380" height="16" fill={PC.wood} rx="2" />
          <rect x="195" y="526" width="12" height="190" fill={PC.woodD} />
          <rect x="530" y="526" width="12" height="190" fill={PC.woodD} />
          {/* 抽屉柜 */}
          <rect x="340" y="526" width="115" height="115" fill={PC.woodL} rx="3" />
          <rect x="350" y="536" width="95" height="42" fill={PC.wood} rx="2" />
          <rect x="350" y="588" width="95" height="42" fill={PC.wood} rx="2" />
          <circle cx="398" cy="558" r="4.5" fill={PC.woodD} />
          <circle cx="398" cy="610" r="4.5" fill={PC.woodD} />

          {/* ===== 书架 ===== */}
          <rect x="720" y="220" width="190" height="335" fill={PC.wood} rx="4" />
          <rect x="730" y="310" width="170" height="5" fill={PC.woodD} />
          <rect x="730" y="405" width="170" height="5" fill={PC.woodD} />
          <rect x="730" y="500" width="170" height="5" fill={PC.woodD} />
          {/* 书本 */}
          {[[735,238,22,72,"#CD5C5C"],[760,245,18,65,"#4682B4"],[781,232,25,78,"#6B8E23"],[809,240,20,70,"#DAA520"],[832,236,24,74,"#8B4513"],
            [738,325,20,80,"#20B2AA"],[761,332,22,73,"#DC143C"],[786,328,18,77,"#FF8C00"]].map(([x,y,w,h,c],i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill={c} rx="1" />
          ))}
          <circle cx="770" cy="478" r="16" fill={PC.green} />
          <rect x="815" y="458" width="30" height="42" fill="#CD853F" rx="2" />

          {/* ===== 台灯 ===== */}
          <rect x="278" y="458" width="8" height="52" fill="#666" />
          <path d="M256,458 L312,458 L302,415 L266,415 Z" fill="#CD853F" />
          <circle cx="282" cy="413" r="5" fill={PC.warm} />
          <circle cx="282" cy="435" r="38" fill={`rgba(255,228,181,${glow})`} />

          {/* ===== 绿植 ===== */}
          <rect x="580" y="482" width="36" height="38" fill="#CD853F" rx="3" />
          <circle cx="598" cy="448" r="25" fill={PC.green} />
          <circle cx="580" cy="468" r="18" fill={PC.greenL} />
          <circle cx="618" cy="462" r="16" fill={PC.green} opacity="0.8" />

          {/* ===== 桌上书本 ===== */}
          <rect x="195" y="488" width="60" height="22" fill="#4682B4" rx="2" />
          <rect x="200" y="475" width="52" height="14" fill="#CD5C5C" rx="2" />
        </svg>
      </PL>
    </AbsoluteFill>
  );
};

/* =============================================
   场景二：纸片城市大街
   ============================================= */
const SceneCity = () => {
  const f = useCurrentFrame();
  const cx = interpolate(f, [0, 250], [0, -155], clamp);
  const drift = f * 0.35;

  return (
    <AbsoluteFill style={{ background: PC.sky }}>
      {/* --- 天空层 --- */}
      <PL s={0} t={`translateX(${cx * 0.1}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          <defs>
            <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7EC8E3" /><stop offset="100%" stopColor={PC.skyL} />
            </linearGradient>
          </defs>
          <rect x="-200" width="2520" height="730" fill="url(#sg)" />
          {/* 太阳 */}
          <circle cx="1700" cy="128" r="78" fill={PC.sun} opacity="0.7" />
          <circle cx="1700" cy="128" r="58" fill="#FFF4C0" opacity="0.55" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2 + f * 0.004;
            return <line key={i} x1={1700 + Math.cos(a) * 88} y1={128 + Math.sin(a) * 88} x2={1700 + Math.cos(a) * 122} y2={128 + Math.sin(a) * 122} stroke={PC.sun} strokeWidth="3" opacity="0.28" strokeLinecap="round" />;
          })}
          {/* 云朵 */}
          <g transform={`translate(${(drift % 2500) - 300},0)`}>
            <ellipse cx="300" cy="168" rx="92" ry="30" fill={PC.white} opacity="0.8" />
            <ellipse cx="352" cy="155" rx="72" ry="26" fill={PC.white} opacity="0.8" />
          </g>
          <g transform={`translate(${((drift * 0.65 + 1100) % 2500) - 300},0)`}>
            <ellipse cx="500" cy="112" rx="82" ry="28" fill={PC.white} opacity="0.6" />
            <ellipse cx="548" cy="102" rx="62" ry="22" fill={PC.white} opacity="0.6" />
          </g>
        </svg>
      </PL>

      {/* --- 远景楼群 --- */}
      <PL s={0.5} t={`translateX(${cx * 0.35}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          {[[140,310,185,510,PC.g1],[375,245,205,575,PC.g2],[630,365,155,455,PC.g3],[1195,275,195,545,PC.g1],[1435,345,165,475,PC.g2],[1645,295,185,525,PC.g1]].map(([x,y,w,h,c],i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={c} />
              {Array.from({ length: Math.floor((h - 30) / 52) }).map((_, j) =>
                Array.from({ length: Math.floor((w - 30) / 52) }).map((_, k) => (
                  <rect key={`${j}-${k}`} x={x + 14 + k * 52} y={y + 18 + j * 52} width={30} height={30} fill={PC.white} opacity="0.3" />
                ))
              )}
            </g>
          ))}
        </svg>
      </PL>

      {/* --- 近景楼+商铺 --- */}
      <PL s={1.2} t={`translateX(${cx * 0.7}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          {/* 彩色建筑 */}
          <rect x="820" y="175" width="220" height="655" fill={PC.orange} />
          {Array.from({ length: 9 }).map((_, i) => Array.from({ length: 3 }).map((_, j) => (
            <rect key={`${i}-${j}`} x={845 + j * 63} y={208 + i * 64} width={43} height={43} fill="#FFF0D0" opacity="0.5" />
          )))}
          <path d="M812,418 L1048,418 L1038,383 L822,383 Z" fill="#8B4513" />

          <rect x="1090" y="215" width="200" height="615" fill={PC.teal} />
          {Array.from({ length: 8 }).map((_, i) => Array.from({ length: 2 }).map((_, j) => (
            <rect key={`${i}-${j}`} x={1115 + j * 83} y={248 + i * 68} width={48} height={43} fill="#D0F0E0" opacity="0.45" />
          )))}

          {/* 商铺 1 */}
          <rect x="200" y="515" width="320" height="315" fill={PC.shop} />
          <path d="M188,515 L532,515 L518,476 L202,476 Z" fill="#8B4513" />
          <rect x="210" y="476" width="310" height="8" fill="#A0522D" />
          <rect x="230" y="562" width="115" height="138" fill={PC.sky} opacity="0.42" rx="2" />
          <rect x="375" y="562" width="110" height="138" fill={PC.sky} opacity="0.42" rx="2" />
          <rect x="328" y="612" width="66" height="218" fill={PC.woodD} rx="2" />
          <circle cx="382" cy="715" r="4" fill={PC.sun} />
          <rect x="232" y="524" width="256" height="32" fill={PC.woodL} rx="3" />

          {/* 商铺 2 */}
          <rect x="1348" y="478" width="282" height="352" fill={PC.pink} />
          <path d="M1338,478 L1642,478 L1628,443 L1352,443 Z" fill="#8B4513" />
          <rect x="1378" y="516" width="96" height="118" fill={PC.sky} opacity="0.42" rx="2" />
          <rect x="1510" y="516" width="86" height="118" fill={PC.sky} opacity="0.42" rx="2" />
          <rect x="1428" y="578" width="66" height="252" fill={PC.woodD} rx="2" />
        </svg>
      </PL>

      {/* --- 街面+前景 --- */}
      <PL s={2} t={`translateX(${cx * 1.12}px)`}>
        <svg width="2120" height="1080" viewBox="0 0 2120 1080">
          {/* 人行道 */}
          <rect x="-200" y="810" width="2520" height="52" fill={PC.walk} />
          <rect x="-200" y="860" width="2520" height="3" fill="#999" />
          {/* 马路 */}
          <rect x="-200" y="863" width="2520" height="217" fill={PC.street} />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={100 + i * 200} y="966" width="92" height="5" fill={PC.sun} opacity="0.45" rx="2" />
          ))}

          {/* 行道树 */}
          <rect x="1538" y="582" width="28" height="228" fill="#8B4513" rx="3" />
          <circle cx="1552" cy="532" r="82" fill={PC.green} />
          <circle cx="1510" cy="572" r="58" fill={PC.greenL} />
          <circle cx="1598" cy="558" r="62" fill={PC.green} opacity="0.82" />

          {/* 路灯 */}
          <rect x="1795" y="422" width="10" height="388" fill="#555" />
          <circle cx="1800" cy="412" r="18" fill={PC.warm} opacity="0.6" />
          <circle cx="1800" cy="412" r="28" fill="rgba(255,228,181,0.10)" />

          {/* 小汽车 */}
          <rect x="848" y="845" width="212" height="50" fill="#CD5C5C" rx="10" />
          <rect x="888" y="815" width="132" height="35" fill="#CD5C5C" rx="8" />
          <rect x="903" y="820" width="46" height="24" fill={PC.sky} rx="3" />
          <rect x="958" y="820" width="46" height="24" fill={PC.sky} rx="3" />
          <circle cx="893" cy="900" r="16" fill="#333" /><circle cx="893" cy="900" r="9" fill="#666" />
          <circle cx="1023" cy="900" r="16" fill="#333" /><circle cx="1023" cy="900" r="9" fill="#666" />
          <rect x="1055" y="862" width="10" height="14" fill={PC.warm} rx="2" />

          {/* 行人 */}
          <rect x="618" y="756" width="18" height="52" fill="#4682B4" rx="3" />
          <circle cx="627" cy="740" r="12" fill="#FFDAB9" />
          <rect x="613" y="808" width="7" height="48" fill="#333" rx="2" />
          <rect x="632" y="808" width="7" height="48" fill="#333" rx="2" />

          {/* 消防栓 */}
          <rect x="1678" y="786" width="18" height="32" fill="#DC143C" rx="3" />
          <rect x="1674" y="781" width="26" height="8" fill="#DC143C" rx="2" />
          <circle cx="1687" cy="792" r="3.5" fill={PC.sun} />
        </svg>
      </PL>
    </AbsoluteFill>
  );
};

/* =============================================
   场景三：纸片公园广场
   ============================================= */
const ScenePark = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 250], [1.06, 1.0], clamp);

  return (
    <AbsoluteFill style={{ background: PC.sky, transform: `scale(${zoom})` }}>
      {/* --- 天空 --- */}
      <PL s={0}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6BB8E0" /><stop offset="100%" stopColor="#B0D4E8" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#pg)" />
          <circle cx="380" cy="145" r="72" fill={PC.sun} opacity="0.65" />
          <circle cx="380" cy="145" r="52" fill="#FFF4C0" opacity="0.5" />
          <g transform={`translate(${(f * 0.2) % 2200 - 300},0)`}>
            <ellipse cx="500" cy="128" rx="88" ry="28" fill={PC.white} opacity="0.78" />
            <ellipse cx="548" cy="116" rx="68" ry="24" fill={PC.white} opacity="0.78" />
          </g>
          <g transform={`translate(${(f * 0.14 + 900) % 2200 - 300},0)`}>
            <ellipse cx="650" cy="88" rx="76" ry="26" fill={PC.white} opacity="0.58" />
          </g>
          {/* 小鸟 */}
          <path d={`M${680 + f * 0.4},${155 + Math.sin(f * 0.06) * 14} l8,-8 l8,8`} fill="none" stroke="#555" strokeWidth="2" opacity="0.45" />
          <path d={`M${712 + f * 0.4},${172 + Math.sin(f * 0.06 + 1) * 11} l6,-6 l6,6`} fill="none" stroke="#555" strokeWidth="1.5" opacity="0.35" />
        </svg>
      </PL>

      {/* --- 远景山丘 --- */}
      <PL s={0.5}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <ellipse cx="580" cy="720" rx="660" ry="285" fill={PC.green} opacity="0.45" />
          <ellipse cx="1420" cy="748" rx="590" ry="255" fill={PC.greenD} opacity="0.40" />
          <rect y="738" width="1920" height="342" fill={PC.greenL} opacity="0.38" />
        </svg>
      </PL>

      {/* --- 树木+喷泉 --- */}
      <PL s={1.2}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* 树 */}
          {[290, 680, 1190, 1660].map((x, i) => (
            <g key={i}>
              <rect x={x - 11} y={618 - (i % 2) * 38} width="22" height="182" fill="#8B4513" rx="3" />
              <circle cx={x} cy={598 - (i % 2) * 38} r={62 + i * 4} fill={i % 2 ? PC.green : PC.greenL} />
              <circle cx={x - 33} cy={622 - (i % 2) * 38} r={42} fill={PC.green} opacity="0.68" />
              <circle cx={x + 33} cy={612 - (i % 2) * 38} r={46} fill={PC.greenL} opacity="0.58" />
            </g>
          ))}
          {/* 喷泉 */}
          <ellipse cx="960" cy="818" rx="138" ry="32" fill="#B0B0B0" />
          <rect x="922" y="758" width="76" height="64" fill="#A0A0A0" rx="5" />
          <ellipse cx="960" cy="753" rx="58" ry="16" fill="#B8B8B8" />
          {/* 喷泉水柱 */}
          {Array.from({ length: 5 }).map((_, i) => {
            const spread = (i - 2) * 28;
            const rise = 38 + Math.sin(f * 0.1 + i) * 14;
            return (
              <path key={i} d={`M960,753 Q${960 + spread},${753 - rise} ${960 + spread * 1.5},${758}`}
                fill="none" stroke="#66BBDD" strokeWidth="3" opacity="0.55" />
            );
          })}
          <ellipse cx="960" cy="822" rx="68" ry="10" fill="#66BBDD" opacity="0.25" />
        </svg>
      </PL>

      {/* --- 前景：长椅+花+小径 --- */}
      <PL s={2}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {/* 小径 */}
          <path d="M0,975 Q480,915 960,955 T1920,935" fill="none" stroke="#C4A882" strokeWidth="48" opacity="0.30" />
          {/* 长椅 */}
          <rect x="548" y="828" width="205" height="12" fill={PC.wood} rx="2" />
          <rect x="563" y="840" width="10" height="54" fill={PC.woodD} />
          <rect x="728" y="840" width="10" height="54" fill={PC.woodD} />
          <rect x="553" y="798" width="8" height="34" fill={PC.wood} rx="2" />
          <rect x="738" y="798" width="8" height="34" fill={PC.wood} rx="2" />
          <rect x="553" y="798" width="192" height="8" fill={PC.wood} rx="2" />
          {/* 花朵 */}
          {[[195,918,"#FF69B4"],[225,932,"#FFD700"],[258,915,"#FF6347"],[1548,908,"#FF69B4"],[1578,928,"#9370DB"],[1608,912,"#FF6347"],[1638,932,"#FFD700"]].map(([x, y, c], i) => (
            <g key={i}>
              <rect x={x - 1.5} y={y} width="3" height="24" fill={PC.green} />
              <circle cx={x} cy={y} r="8" fill={c} />
              <circle cx={x} cy={y} r="3" fill={PC.sun} />
            </g>
          ))}
          {/* 灌木 */}
          <circle cx="145" cy="888" r="33" fill={PC.green} opacity="0.55" />
          <circle cx="1805" cy="898" r="38" fill={PC.green} opacity="0.48" />
        </svg>
      </PL>
    </AbsoluteFill>
  );
};

/* =============================================
   字幕
   ============================================= */
const SUBS = [
  { t: "用纸片搭建一个微缩卧室", s: 15, e: 130 },
  { t: "每一层纸片，都有自己的影子", s: 130, e: 245 },
  { t: "镜头穿过层层纸片，城市在眼前展开", s: 265, e: 390 },
  { t: "每一个窗户、每一辆车都是剪纸", s: 390, e: 495 },
  { t: "公园里，光影与层次构成真实空间", s: 515, e: 640 },
  { t: "这就是纸片微缩景观的质感", s: 640, e: 750 },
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
        background: "rgba(85,52,22,0.80)", color: "#FFF5E0",
        borderRadius: 12, padding: "18px 42px",
        opacity: Math.min(fi, fo),
        border: "2px solid rgba(255,200,120,0.28)",
        boxShadow: "3px 4px 0 rgba(85,52,22,0.2)",
        maxWidth: "82%",
      }}>
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 38, textAlign: "center", lineHeight: 1.5, letterSpacing: 2 }}>{c.t}</div>
      </div>
    </div>
  );
};

/* =============================================
   主合成
   ============================================= */
const PaperDiorama = () => {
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
    <AbsoluteFill style={{ background: PC.wall, fontFamily: F }}>
      <Sequence from={0} durationInFrames={250}><SceneBedroom /></Sequence>
      <Sequence from={250} durationInFrames={250}><SceneCity /></Sequence>
      <Sequence from={500} durationInFrames={250}><ScenePark /></Sequence>
      <PaperFX />
      <SubBar />
    </AbsoluteFill>
  );
};

export const RemotionRoot = () => (
  <Composition id="ShortCircuitVideo" component={PaperDiorama} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
);

registerRoot(RemotionRoot);