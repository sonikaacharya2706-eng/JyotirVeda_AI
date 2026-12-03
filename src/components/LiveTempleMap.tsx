import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LocateFixed, ZoomIn, ZoomOut, Maximize2, Compass } from 'lucide-react';
import { NeighboringTempleWithDistance } from '../utils/neighboringTemples';
import { SupportedLanguage } from '../utils/translations';

interface LiveTempleMapProps {
  userLat: number;
  userLng: number;
  userLocationLabel: string;
  temples: NeighboringTempleWithDistance[];
  selectedTempleId: string | null;
  hoveredTempleId: string | null;
  selectionSeq: number;
  selectedDistance: number;
  onSelectTemple: (templeId: string, fromMapPin: boolean) => void;
  language: SupportedLanguage;
}

// Calibrated India political map bounding box: 68.0°E–97.5°E, 6.5°N–37.5°N
const MIN_LNG = 68.0;
const MAX_LNG = 97.5;
const MIN_LAT = 6.5;
const MAX_LAT = 37.5;
const SVG_W = 600;
const SVG_H = 660;

function project(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * SVG_W;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * SVG_H;
  return { x, y };
}

function buildGeoPath(coords: [number, number][], closed = false): string {
  if (coords.length === 0) return '';
  const cmds = coords.map(([lat, lng], idx) => {
    const { x, y } = project(lat, lng);
    return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return closed ? `${cmds.join(' ')} Z` : cmds.join(' ');
}

// Detailed India Mainland Perimeter [lat, lng] (J&K, Ladakh, Gujarat, Peninsula, Bengal, Sikkim, Arunachal, NE)
const INDIA_MAINLAND_COORDS: [number, number][] = [
  [37.1, 74.6], [36.9, 75.8], [35.9, 77.2], [35.4, 78.1], [34.4, 79.4], [33.4, 78.9],
  [32.6, 79.2], [31.5, 78.7], [30.9, 79.1], [30.1, 80.3], [29.1, 80.1], [28.4, 81.2],
  [27.7, 82.8], [27.3, 84.4], [26.6, 86.2], [26.5, 87.9], [27.1, 88.1], [28.1, 88.2],
  [28.0, 88.9], [27.1, 88.9], [26.8, 89.8], [26.9, 91.6], [27.8, 91.8], [28.2, 93.4],
  [29.2, 95.3], [28.2, 97.3], [27.3, 96.4], [26.6, 95.2], [25.6, 94.7], [24.2, 94.2],
  [23.8, 93.3], [22.0, 93.0], [23.8, 92.2], [23.7, 91.2], [24.9, 92.2], [25.2, 90.0],
  [26.1, 89.8], [25.4, 88.8], [24.1, 88.8], [22.4, 89.0], [21.6, 88.2], [21.5, 87.3],
  [20.6, 86.9], [19.7, 85.8], [18.9, 84.6], [17.7, 83.3], [16.5, 82.1], [15.7, 80.2],
  [13.9, 80.2], [13.0, 80.3], [11.8, 79.8], [10.3, 79.8], [9.2, 79.3], [8.8, 78.2],
  [8.1, 77.5], [8.5, 76.9], [9.9, 76.2], [11.3, 75.7], [12.9, 74.8], [14.1, 74.4],
  [15.4, 73.8], [17.0, 73.3], [19.0, 72.8], [20.4, 72.8], [21.6, 72.6], [21.1, 72.1],
  [22.2, 72.2], [21.6, 71.9], [20.8, 70.5], [22.2, 69.0], [22.9, 70.1], [22.7, 69.3],
  [23.3, 68.4], [24.1, 68.7], [24.6, 71.1], [25.9, 70.3], [27.0, 69.6], [27.9, 70.5],
  [29.8, 73.7], [31.3, 74.5], [32.6, 74.8], [33.5, 74.0], [34.5, 73.8], [35.8, 73.2],
  [36.7, 73.9],
];

// Political Internal State & Union Territory Boundary Polylines matching attached reference map
const STATE_BOUNDARIES: [number, number][][] = [
  // Jammu & Kashmir / Ladakh -> Himachal Pradesh & Punjab
  [[32.6, 74.9], [32.7, 76.0], [32.4, 77.5], [32.7, 78.8]],
  // Ladakh - J&K internal divide
  [[34.8, 75.5], [34.1, 76.1], [33.4, 75.8], [32.9, 76.4]],
  // Himachal Pradesh - Uttarakhand - UP
  [[32.4, 76.0], [31.5, 76.3], [30.4, 77.5], [31.1, 78.7]],
  // Punjab - Haryana - Rajasthan
  [[32.4, 75.7], [31.5, 76.3], [30.4, 76.8], [29.9, 74.5], [29.8, 73.9]],
  [[30.7, 77.5], [30.1, 77.5], [29.2, 77.2], [28.5, 77.4], [27.9, 76.7], [28.4, 75.4], [29.6, 74.6]],
  // Delhi NCR enclosure
  [[28.8, 77.0], [28.8, 77.4], [28.4, 77.3], [28.5, 76.9], [28.8, 77.0]],
  // Uttarakhand - Uttar Pradesh
  [[30.4, 77.5], [29.9, 78.1], [29.2, 79.0], [28.9, 80.1]],
  // Rajasthan - Gujarat & Madhya Pradesh
  [[24.7, 71.1], [24.6, 72.5], [24.2, 73.8], [23.3, 74.3], [24.3, 74.9], [24.6, 76.6], [26.4, 76.9], [27.2, 77.8], [27.9, 76.9]],
  // Gujarat - Maharashtra / Daman & Diu boundary
  [[23.3, 74.3], [22.1, 74.4], [21.3, 73.9], [20.4, 72.8]],
  // Uttar Pradesh - Madhya Pradesh - Bihar - Jharkhand
  [[27.2, 77.8], [26.5, 78.6], [25.6, 78.3], [24.6, 78.6], [25.2, 79.9], [24.6, 81.4], [24.2, 82.9], [24.9, 83.5], [25.7, 84.3], [26.8, 84.2]],
  // Madhya Pradesh - Chhattisgarh - Maharashtra
  [[21.3, 73.9], [21.4, 75.6], [21.1, 77.8], [21.6, 79.8], [22.1, 81.0], [23.8, 81.9], [24.2, 82.9]],
  // Chhattisgarh - Jharkhand - Odisha - Telangana - Andhra
  [[24.2, 82.9], [23.5, 83.8], [22.5, 84.1], [21.5, 83.2], [19.8, 82.5], [18.5, 81.6], [17.8, 81.3], [18.9, 80.3], [20.2, 80.5], [21.6, 80.5]],
  // Bihar - Jharkhand
  [[25.1, 83.6], [24.6, 84.7], [24.4, 86.2], [25.1, 87.6]],
  // West Bengal - Bihar/Jharkhand/Odisha & Sikkim border
  [[26.6, 87.9], [26.1, 87.9], [25.4, 87.8], [24.3, 87.5], [23.2, 86.2], [22.2, 86.7], [21.6, 87.4]],
  [[27.1, 88.1], [27.1, 88.9]],
  // Assam, Arunachal, Meghalaya, Nagaland, Manipur, Mizoram, Tripura
  [[27.0, 91.8], [27.3, 93.8], [27.7, 95.8], [27.1, 95.9]],
  [[25.8, 90.0], [25.9, 92.2], [25.2, 92.4]],
  [[26.8, 94.8], [26.0, 94.2], [25.2, 94.6], [25.3, 93.5], [24.1, 93.4]],
  [[25.1, 92.4], [24.6, 93.2], [23.8, 92.9], [23.9, 92.2]],
  [[24.2, 92.2], [23.8, 91.5]],
  // Maharashtra - Goa - Karnataka - Telangana
  [[21.6, 79.8], [20.2, 80.3], [18.9, 80.2], [19.1, 78.2], [18.3, 77.4], [17.5, 76.2], [16.5, 74.8], [15.8, 74.1]],
  // Goa tiny border
  [[15.7, 73.7], [15.5, 74.3], [14.9, 74.0]],
  // Telangana - Andhra Pradesh
  [[18.0, 81.1], [17.3, 80.5], [16.6, 79.6], [16.1, 78.4], [15.9, 77.4], [16.7, 77.4], [17.5, 77.5]],
  // Karnataka - Andhra Pradesh / Tamil Nadu / Kerala
  [[16.1, 77.4], [14.9, 76.9], [14.1, 77.5], [13.5, 78.4], [12.9, 78.2], [12.3, 77.5], [11.7, 76.8], [11.6, 76.2], [12.7, 75.1]],
  // Tamil Nadu - Andhra Pradesh / Kerala
  [[13.5, 78.4], [13.5, 80.2]],
  [[11.6, 76.2], [10.9, 76.7], [10.1, 77.2], [9.2, 77.3], [8.3, 77.2]],
];

// Lakshadweep Islands clusters [lat, lng]
const LAKSHADWEEP_ISLANDS: [number, number, number][] = [
  [11.7, 72.7, 2.2], [11.2, 72.8, 2.0], [10.8, 72.2, 2.3], [10.6, 72.6, 2.0],
  [10.1, 73.6, 2.2], [8.3, 73.0, 2.4],
];

// Andaman & Nicobar Islands polygons/clusters [lat, lng]
const ANDAMAN_NICOBAR_ISLANDS: [number, number][][] = [
  [[13.5, 92.9], [13.2, 93.0], [12.8, 92.8], [13.1, 92.7]], // North Andaman
  [[12.7, 92.8], [12.4, 92.9], [12.0, 92.7], [12.4, 92.6]], // Middle Andaman
  [[11.9, 92.7], [11.6, 92.8], [11.4, 92.6], [11.8, 92.5]], // South Andaman
  [[10.8, 92.5], [10.6, 92.6], [10.5, 92.4]], // Little Andaman
  [[9.2, 92.8], [9.1, 92.9], [9.0, 92.7]], // Car Nicobar
  [[7.3, 93.7], [7.0, 93.9], [6.8, 93.7], [7.2, 93.6]], // Great Nicobar
];

export const LiveTempleMap: React.FC<LiveTempleMapProps> = ({
  userLat,
  userLng,
  userLocationLabel,
  temples,
  selectedTempleId,
  hoveredTempleId,
  selectionSeq,
  selectedDistance,
  onSelectTemple,
  language,
}) => {
  const isKannada = language === 'kn';
  const svgRef = useRef<SVGSVGElement | null>(null);
  const lastFittedKeyRef = useRef<string>('');
  const lastSeqRef = useRef<number>(0);

  const [cam, setCam] = useState<{ cx: number; cy: number; zoom: number }>({
    cx: SVG_W / 2,
    cy: SVG_H / 2,
    zoom: 1.0,
  });
  const [dragState, setDragState] = useState<{
    startX: number;
    startY: number;
    origCx: number;
    origCy: number;
  } | null>(null);

  const mainlandPath = useMemo(() => buildGeoPath(INDIA_MAINLAND_COORDS, true), []);
  const statePaths = useMemo(
    () => STATE_BOUNDARIES.map((line) => buildGeoPath(line, false)),
    []
  );
  const andamanPaths = useMemo(
    () => ANDAMAN_NICOBAR_ISLANDS.map((poly) => buildGeoPath(poly, true)),
    []
  );

  const userPoint = useMemo(() => project(userLat, userLng), [userLat, userLng]);

  // Visual geographic radius ring around user's selected city
  const radiusSvg = useMemo(() => {
    const rLatPx = (selectedDistance / 111) * (SVG_H / (MAX_LAT - MIN_LAT));
    const rLngPx =
      (selectedDistance / (111 * Math.cos((userLat * Math.PI) / 180))) *
      (SVG_W / (MAX_LNG - MIN_LNG));
    return { rx: Math.max(4, rLngPx), ry: Math.max(4, rLatPx) };
  }, [selectedDistance, userLat]);

  const computeAutoFitCamera = () => {
    const pts = [
      userPoint,
      ...temples.map((t) => project(t.lat, t.lng)),
      { x: userPoint.x - radiusSvg.rx * 0.72, y: userPoint.y - radiusSvg.ry * 0.72 },
      { x: userPoint.x + radiusSvg.rx * 0.72, y: userPoint.y + radiusSvg.ry * 0.72 },
    ];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    const spanX = Math.max(26, maxX - minX);
    const spanY = Math.max(28, maxY - minY);
    const fitZoomX = (SVG_W * 0.76) / spanX;
    const fitZoomY = (SVG_H * 0.76) / spanY;
    const clampedZoom = Math.min(12, Math.max(1.0, Math.min(fitZoomX, fitZoomY)));

    return {
      cx: Math.min(SVG_W, Math.max(0, (minX + maxX) / 2)),
      cy: Math.min(SVG_H, Math.max(0, (minY + maxY) / 2)),
      zoom: clampedZoom,
    };
  };

  useEffect(() => {
    const rangeKey = `${userLat.toFixed(2)},${userLng.toFixed(2)}|${selectedDistance}|${temples
      .map((t) => t.id)
      .join(',')}`;
    if (selectionSeq === 0 && lastFittedKeyRef.current !== rangeKey) {
      lastFittedKeyRef.current = rangeKey;
      lastSeqRef.current = 0;
      setCam(computeAutoFitCamera());
    }
  }, [userLat, userLng, selectedDistance, temples, selectionSeq]);

  useEffect(() => {
    if (selectionSeq === 0 || !selectedTempleId || lastSeqRef.current === selectionSeq) return;
    lastSeqRef.current = selectionSeq;
    const target = temples.find((t) => t.id === selectedTempleId);
    if (!target) return;
    const pt = project(target.lat, target.lng);
    setCam((prev) => ({
      cx: pt.x,
      cy: pt.y,
      zoom: Math.max(prev.zoom, selectedDistance <= 120 ? 3.2 : 2.1),
    }));
  }, [selectionSeq, selectedTempleId, temples, selectedDistance]);

  const viewBox = useMemo(() => {
    const vw = SVG_W / cam.zoom;
    const vh = SVG_H / cam.zoom;
    const x = cam.cx - vw / 2;
    const y = cam.cy - vh / 2;
    return `${x.toFixed(2)} ${y.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`;
  }, [cam]);

  const handleZoomBy = (factor: number) => {
    setCam((prev) => ({
      ...prev,
      zoom: Math.min(14, Math.max(1, Number((prev.zoom * factor).toFixed(2)))),
    }));
  };

  const handleResetView = () => {
    setCam(computeAutoFitCamera());
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-pin="true"]')) return;
    setDragState({
      startX: e.clientX,
      startY: e.clientY,
      origCx: cam.cx,
      origCy: cam.cy,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dxSvg = ((e.clientX - dragState.startX) / rect.width) * (SVG_W / cam.zoom);
    const dySvg = ((e.clientY - dragState.startY) / rect.height) * (SVG_H / cam.zoom);
    setCam((prev) => ({
      ...prev,
      cx: Math.min(SVG_W + 60, Math.max(-60, dragState.origCx - dxSvg)),
      cy: Math.min(SVG_H + 60, Math.max(-60, dragState.origCy - dySvg)),
    }));
  };

  const handlePointerUp = () => {
    setDragState(null);
  };

  const activeBadgeTemple = useMemo(() => {
    const focusId = hoveredTempleId || (selectionSeq > 0 ? selectedTempleId : null);
    if (!focusId) return null;
    return temples.find((t) => t.id === focusId) || null;
  }, [hoveredTempleId, selectedTempleId, selectionSeq, temples]);

  const invScale = 1 / cam.zoom;

  return (
    <div className="relative h-[320px] sm:h-[380px] lg:h-[510px] w-full rounded-2xl overflow-hidden border border-slate-300 dark:border-[#3D3731] bg-slate-100 dark:bg-[#181614] shadow-inner select-none">
      {/* 100% Offline Plain White India Political Map SVG (68°E–97.5°E, 6.5°N–37.5°N) */}
      <svg
        ref={svgRef}
        viewBox={viewBox}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={(e) => {
          e.preventDefault();
          handleZoomBy(e.deltaY < 0 ? 1.18 : 0.85);
        }}
        className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
        role="img"
        aria-label="India Political Map with Temple Pinpoints"
      >
        <defs>
          <radialGradient id="offlineMapRadiusGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(234, 88, 12, 0.14)" />
            <stop offset="75%" stopColor="rgba(234, 88, 12, 0.06)" />
            <stop offset="100%" stopColor="rgba(234, 88, 12, 0.01)" />
          </radialGradient>
        </defs>

        {/* India Mainland — Plain White (#FFFFFF) Fill with Crisp Dark Slate Border (#334155) */}
        <path
          d={mainlandPath}
          fill="#FFFFFF"
          stroke="#334155"
          strokeWidth="1.25"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Lakshadweep Islands (Plain White Fill) */}
        {LAKSHADWEEP_ISLANDS.map(([lat, lng, r], idx) => {
          const p = project(lat, lng);
          return (
            <circle
              key={`lak-${idx}`}
              cx={p.x}
              cy={p.y}
              r={r * invScale}
              fill="#FFFFFF"
              stroke="#334155"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        {/* Andaman & Nicobar Islands (Plain White Fill) */}
        {andamanPaths.map((d, idx) => (
          <path
            key={`andaman-${idx}`}
            d={d}
            fill="#FFFFFF"
            stroke="#334155"
            strokeWidth="1"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {/* Crisp Indian State Boundary Strokes (#334155, strokeWidth="1", No Colored State Fills) */}
        {statePaths.map((d, idx) => (
          <path
            key={`state-${idx}`}
            d={d}
            fill="none"
            stroke="#334155"
            strokeWidth="1"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {/* Visual Distance Radius Ring around Selected City */}
        <ellipse
          cx={userPoint.x}
          cy={userPoint.y}
          rx={radiusSvg.rx}
          ry={radiusSvg.ry}
          fill="url(#offlineMapRadiusGrad)"
          stroke="#ea580c"
          strokeOpacity="0.65"
          strokeWidth="1.25"
          strokeDasharray="5 4"
          vectorEffect="non-scaling-stroke"
        />

        {/* Distinct Marker for User's Current Selected City */}
        <g
          transform={`translate(${userPoint.x.toFixed(1)}, ${userPoint.y.toFixed(1)}) scale(${invScale})`}
          className="pointer-events-none"
        >
          <circle r="13" fill="rgba(37, 99, 235, 0.22)" stroke="#1d4ed8" strokeWidth="1.5" />
          <circle r="6" fill="#2563eb" stroke="#ffffff" strokeWidth="2.2" />
          <text
            y="-14"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#1e293b"
          >
            {userLocationLabel.split(',')[0]}
          </text>
        </g>

        {/* Vibrant Saffron/Red Temple Pinpoint Markers ((lat, lng) calibrated) */}
        {temples.map((temple) => {
          const pt = project(temple.lat, temple.lng);
          const isActiveSelected = temple.id === selectedTempleId && selectionSeq > 0;
          const isHovered = temple.id === hoveredTempleId;
          const isHighlighted = isActiveSelected || isHovered;
          const title = isKannada && temple.kannadaName ? temple.kannadaName : temple.name;
          const shortTitle = title.length > 26 ? `${title.slice(0, 24)}…` : title;

          return (
            <g
              key={temple.id}
              data-pin="true"
              transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) scale(${invScale})`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTemple(temple.id, true);
              }}
              className="cursor-pointer"
            >
              {isHighlighted && (
                <circle
                  r="14"
                  fill="rgba(220, 38, 38, 0.22)"
                  stroke="#dc2626"
                  strokeWidth="1.8"
                />
              )}
              <circle
                r={isHighlighted ? 9.5 : 7}
                fill={isHighlighted ? '#dc2626' : '#ea580c'}
                stroke={isHighlighted ? '#fef08a' : '#ffffff'}
                strokeWidth={isHighlighted ? 2.4 : 1.8}
              />
              <path d="M0,-3.5 L3,2.5 L-3,2.5 Z" fill="#ffffff" opacity="0.95" />

              {/* Pinpoint Tooltip Badge (Temple Name + Distance) */}
              {isHighlighted && (
                <g transform="translate(0, -18)" className="pointer-events-none">
                  <rect
                    x="-92"
                    y="-24"
                    width="184"
                    height="22"
                    rx="7"
                    fill="#1E1B18"
                    stroke="#EA580C"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    {shortTitle} ({temple.distanceKm} km)
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Top-left Map Range Badge */}
      <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-slate-900/85 text-amber-100 border border-amber-500/35 text-[10px] font-bold flex items-center gap-1.5 backdrop-blur-xs">
        <Compass className="w-3 h-3 text-amber-400" />
        <span>India Map · {selectedDistance} km Radius</span>
      </div>

      {/* Top-right Zoom & Fit Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleZoomBy(1.35)}
          className="w-8 h-8 rounded-lg bg-white/95 hover:bg-amber-50 text-slate-800 border border-slate-300 shadow-sm flex items-center justify-center cursor-pointer"
          title="Zoom in map"
          aria-label="Zoom in map"
        >
          <ZoomIn className="w-3.5 h-3.5 text-amber-700" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomBy(0.74)}
          className="w-8 h-8 rounded-lg bg-white/95 hover:bg-amber-50 text-slate-800 border border-slate-300 shadow-sm flex items-center justify-center cursor-pointer"
          title="Zoom out map"
          aria-label="Zoom out map"
        >
          <ZoomOut className="w-3.5 h-3.5 text-amber-700" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="px-2.5 h-8 rounded-lg bg-white/95 hover:bg-amber-50 text-slate-800 border border-slate-300 shadow-sm text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          title="Fit all listed temple pins"
        >
          <Maximize2 className="w-3 h-3 text-amber-700" />
          <span className="hidden sm:inline">Fit ({temples.length})</span>
        </button>
      </div>

      {/* Active Pin Details Pill */}
      {activeBadgeTemple && (
        <div className="hidden sm:flex absolute bottom-3 right-3 z-10 px-3 py-1.5 rounded-xl bg-slate-900/90 text-white border border-orange-500/50 text-[11px] items-center gap-2 max-w-[230px] shadow-md pointer-events-none">
          <LocateFixed className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="truncate font-semibold">
            {isKannada && activeBadgeTemple.kannadaName
              ? activeBadgeTemple.kannadaName
              : activeBadgeTemple.name}
          </span>
          <span className="font-mono text-[10px] text-amber-300 shrink-0">
            {activeBadgeTemple.distanceKm}km
          </span>
        </div>
      )}

      {/* Bottom Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-xs text-[10px] sm:text-[11px] text-amber-50 flex items-center gap-2.5 shadow-md pointer-events-none">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 border border-white inline-block" />
          <span>City</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-600 border border-white inline-block" />
          <span>Temples ({temples.length})</span>
        </span>
        {(selectionSeq > 0 || hoveredTempleId) && (
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-yellow-200 ring-2 ring-red-400/50 inline-block" />
            <span>Selected</span>
          </span>
        )}
      </div>
    </div>
  );
};
