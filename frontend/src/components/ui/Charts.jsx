import React, { useState, useId } from 'react';
import { useTheme } from '../../contexts/ThemeContext.jsx';

/* Interactive Bar Chart with Hover Tooltip & Neon Lime Gradient */
export function PerformanceBarChart({ data = [], xKey = 'day', yKey = 'workouts', unit = '', height = 220 }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const gradId = useId();
  const { isDark } = useTheme();

  if (!data || data.length === 0) return null;

  const values = data.map((d) => Number(d[yKey]) || 0);
  const maxVal = Math.max(...values, 4);
  const svgW = 540;
  const svgH = height;
  const padL = 42;
  const padR = 14;
  const padT = 18;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const step = plotW / data.length;
  const barW = Math.max(14, Math.min(34, step * 0.56));

  const hoveredItem = hoverIdx !== null ? data[hoverIdx] : null;
  const gridStroke = isDark ? '#292F29' : '#E2E6E2';
  const labelMuted = isDark ? '#A1A1AA' : '#52525E';
  const labelActive = isDark ? '#B6FF00' : '#4D7C0F';
  const hoverColFill = isDark ? 'rgba(182, 255, 0, 0.06)' : 'rgba(142, 214, 0, 0.09)';

  return (
    <div className="relative w-full h-full flex items-center">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`${gradId}-bar`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B6FF00" />
            <stop offset="100%" stopColor="#8ED600" />
          </linearGradient>
          <linearGradient id={`${gradId}-dim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B6FF00" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#8ED600" stopOpacity="0.48" />
          </linearGradient>
        </defs>

        {/* Horizontal dashed reference lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
          const y = padT + plotH * (1 - pct);
          return (
            <g key={i}>
              <line
                x1={padL}
                y1={y}
                x2={svgW - padR}
                y2={y}
                stroke={gridStroke}
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={padL - 10}
                y={y + 3.5}
                fill="#A1A1AA"
                fontSize="10"
                textAnchor="end"
                className="font-inter counter"
              >
                {Math.round(maxVal * pct).toLocaleString()}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, idx) => {
          const val = Number(d[yKey]) || 0;
          const bH = Math.max((val / maxVal) * plotH, 3);
          const x = padL + idx * step + (step - barW) / 2;
          const y = padT + plotH - bH;
          const isHover = hoverIdx === idx;

          return (
            <g
              key={idx}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect x={padL + idx * step} y={padT} width={step} height={plotH + padB} fill="transparent" />
              {isHover && (
                <rect
                  x={x - 4}
                  y={padT}
                  width={barW + 8}
                  height={plotH}
                  rx="6"
                  fill={hoverColFill}
                />
              )}
              <rect
                x={x}
                y={y}
                width={barW}
                height={bH}
                rx="5"
                fill={isHover ? `url(#${gradId}-bar)` : `url(#${gradId}-dim)`}
                className="transition-all duration-200"
              />
              <text
                x={x + barW / 2}
                y={svgH - 7}
                fill={isHover ? labelActive : labelMuted}
                fontSize="10.5"
                fontWeight={isHover ? '700' : '500'}
                textAnchor="middle"
                className="font-inter"
              >
                {String(d[xKey] || '')}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Floating Tooltip */}
      {hoveredItem && (
        <div
          className={`pointer-events-none absolute top-1 right-2 backdrop-blur-md border rounded-xl px-3 py-2 shadow-xl ${
            isDark
              ? 'bg-[#171C17]/95 border-[#B6FF00]/35 shadow-[0_0_20px_rgba(182,255,0,0.12)]'
              : 'bg-white/95 border-[#E2E6E2]'
          }`}
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">
            {hoveredItem[xKey]}
          </p>
          <p className="text-sm font-space-grotesk font-extrabold text-white counter">
            {Number(hoveredItem[yKey] || 0).toLocaleString()}
            {unit ? <span className="text-[11px] font-semibold text-[#B6FF00] ml-1">{unit}</span> : null}
          </p>
        </div>
      )}
    </div>
  );
}

/* Interactive Area Line Chart with Neon Lime Gradient Fill & Crosshair Tooltip */
export function PerformanceLineChart({ data = [], xKey = 'name', yKey = 'weight', unit = '', height = 220 }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const gradId = useId();
  const { isDark } = useTheme();

  if (!data || data.length === 0) return null;

  const values = data.map((d) => Number(d[yKey]) || 0);
  const rawMax = Math.max(...values);
  const rawMin = Math.min(...values);
  const padRange = Math.max((rawMax - rawMin) * 0.2, 1);
  const maxVal = rawMax + padRange;
  const minVal = Math.max(0, rawMin - padRange);
  const range = maxVal - minVal || 1;

  const svgW = 540;
  const svgH = height;
  const padL = 42;
  const padR = 16;
  const padT = 20;
  const padB = 28;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;

  const pts = data.map((d, idx) => {
    const v = Number(d[yKey]) || 0;
    const x = data.length > 1 ? padL + idx * stepX : padL + plotW / 2;
    const y = padT + plotH - ((v - minVal) / range) * plotH;
    return { x, y, val: v, label: d[xKey] };
  });

  const lineD = pts.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
  const areaD = pts.length > 1
    ? `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${padT + plotH} L ${pts[0].x.toFixed(1)} ${padT + plotH} Z`
    : '';

  const hovered = hoverIdx !== null ? pts[hoverIdx] : null;
  const gridStroke = isDark ? '#292F29' : '#E2E6E2';
  const crosshairStroke = isDark ? '#B6FF00' : '#8ED600';
  const pointFill = isDark ? '#080A08' : '#FFFFFF';
  const labelMuted = isDark ? '#A1A1AA' : '#52525E';
  const labelActive = isDark ? '#B6FF00' : '#4D7C0F';

  return (
    <div className="relative w-full h-full flex items-center">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`${gradId}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B6FF00" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#8ED600" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((pct, i) => {
          const y = padT + plotH * (1 - pct);
          const v = minVal + (maxVal - minVal) * pct;
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke={gridStroke} strokeDasharray="3 4" strokeWidth="1" />
              <text x={padL - 10} y={y + 3.5} fill="#A1A1AA" fontSize="10" textAnchor="end" className="counter">
                {Math.round(v * 10) / 10}
              </text>
            </g>
          );
        })}

        {areaD && <path d={areaD} fill={`url(#${gradId}-area)`} />}

        <path
          d={lineD}
          fill="none"
          stroke={isDark ? '#B6FF00' : '#8ED600'}
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {hovered && (
          <line
            x1={hovered.x}
            y1={padT}
            x2={hovered.x}
            y2={padT + plotH}
            stroke={crosshairStroke}
            strokeOpacity="0.45"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        {pts.map((p, idx) => {
          const active = hoverIdx === idx;
          return (
            <g
              key={idx}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
              {active && <circle cx={p.x} cy={p.y} r="10" fill="rgba(182, 255, 0, 0.22)" />}
              <circle
                cx={p.x}
                cy={p.y}
                r={active ? 5 : 3.5}
                fill={pointFill}
                stroke={active ? '#B6FF00' : '#8ED600'}
                strokeWidth="2.5"
              />
              <text
                x={p.x}
                y={svgH - 7}
                fill={active ? labelActive : labelMuted}
                fontSize="10.5"
                fontWeight={active ? '700' : '500'}
                textAnchor="middle"
              >
                {String(p.label || '')}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className={`pointer-events-none absolute top-1 right-2 backdrop-blur-md border rounded-xl px-3 py-2 shadow-xl ${
            isDark
              ? 'bg-[#171C17]/95 border-[#B6FF00]/35 shadow-[0_0_20px_rgba(182,255,0,0.12)]'
              : 'bg-white/95 border-[#E2E6E2]'
          }`}
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">{hovered.label}</p>
          <p className="text-sm font-space-grotesk font-extrabold text-white counter">
            {hovered.val}
            {unit ? <span className="text-[11px] font-semibold text-[#B6FF00] ml-1">{unit}</span> : null}
          </p>
        </div>
      )}
    </div>
  );
}

/* Interactive Donut Chart with Center Readout */
export function MacroDonutChart({ data = [], centerValue = '', centerLabel = '' }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const { isDark } = useTheme();
  const total = data.reduce((s, d) => s + (Number(d.value) || 0), 0) || 1;
  const cx = 110;
  const cy = 110;
  const r = 74;
  const innerR = 52;

  let currentAngle = 0;
  const slices = data.map((d, idx) => {
    const val = Number(d.value) || 0;
    const angle = (val / total) * 359.9;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const rad1 = ((startAngle - 90) * Math.PI) / 180;
    const rad2 = ((endAngle - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad1);
    const y1 = cy + r * Math.sin(rad1);
    const x2 = cx + r * Math.cos(rad2);
    const y2 = cy + r * Math.sin(rad2);
    const ix1 = cx + innerR * Math.cos(rad2);
    const iy1 = cy + innerR * Math.sin(rad2);
    const ix2 = cx + innerR * Math.cos(rad1);
    const iy2 = cy + innerR * Math.sin(rad1);
    const largeArc = angle > 180 ? 1 : 0;

    return {
      path: `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2} Z`,
      fill: d.fill || (idx === 0 ? '#B6FF00' : idx === 1 ? '#8ED600' : '#3E463E'),
      name: d.name,
      val,
      pct: Math.round((val / total) * 100),
    };
  });

  const active = hoverIdx !== null ? slices[hoverIdx] : null;

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 220 220" className="w-full max-w-[190px] h-auto">
        {slices.map((s, idx) => (
          <path
            key={s.name || idx}
            d={s.path}
            fill={s.fill}
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
            className="cursor-pointer transition-opacity duration-200"
            style={{ opacity: hoverIdx === null || hoverIdx === idx ? 1 : 0.45 }}
          />
        ))}
        <text
          x={cx}
          y={cy - 3}
          textAnchor="middle"
          fill={isDark ? '#FFFFFF' : '#080A08'}
          fontSize="20"
          fontWeight="800"
          className="font-space-grotesk counter"
        >
          {active ? `${active.pct}%` : centerValue}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fill="#A1A1AA"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="1.2"
        >
          {active ? String(active.name || '').toUpperCase() : String(centerLabel || '').toUpperCase()}
        </text>
      </svg>
    </div>
  );
}

/* Circular Completion Progress Ring */
export function CircularProgressRing({ value = 0, max = 100, size = 130, strokeWidth = 10, label = '', sub = '' }) {
  const { isDark } = useTheme();
  const pct = Math.min(100, Math.max(0, Math.round((value / (max || 1)) * 100)));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={isDark ? '#292F29' : '#E2E6E2'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={isDark ? '#B6FF00' : '#8ED600'}
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="text-xl font-space-grotesk font-extrabold text-white counter leading-none">
          {label || `${pct}%`}
        </span>
        {sub && <span className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA] mt-1">{sub}</span>}
      </div>
    </div>
  );
}
