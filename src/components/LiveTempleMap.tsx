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

// Geo projection bounds spanning the Indian subcontinent
const MIN_LNG = 67.5;
const MAX_LNG = 98.0;
const MIN_LAT = 6.2;
const MAX_LAT = 37.4;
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

// Accurate India mainland geo-outline [lat, lng]
const INDIA_OUTLINE_COORDS: [number, number][] = [
  [37.0, 74.7], [36.8, 76.2], [35.5, 77.9], [34.2, 79.1], [32.6, 78.9],
  [31.3, 79.0], [30.1, 80.3], [28.7, 80.1], [27.9, 81.6], [27.2, 83.6],
  [26.5, 85.4], [26.6, 87.9], [27.9, 88.6], [27.1, 89.2], [26.8, 91.8],
  [27.8, 92.0], [28.9, 94.8], [28.1, 97.3], [27.2, 95.8], [25.6, 94.7],
  [23.8, 93.3], [22.0, 93.0], [23.8, 92.2], [23.6, 91.2], [25.1, 92.3],
  [25.2, 90.0], [26.2, 89.8], [25.3, 88.8], [23.5, 88.7], [21.7, 89.1],
  [21.6, 87.9], [20.7, 87.0], [19.8, 86.0], [19.2, 84.9], [17.7, 83.3],
  [16.3, 81.9], [15.8, 80.3], [13.9, 80.2], [13.1, 80.3], [11.9, 79.8],
  [10.3, 79.8], [9.2, 79.3], [8.8, 78.2], [8.1, 77.5], [8.5, 76.9],
  [9.9, 76.2], [11.2, 75.8], [12.9, 74.8], [13.9, 74.5], [15.4, 73.8],
  [17.0, 73.3], [19.0, 72.8], [20.4, 72.8], [21.6, 72.6], [21.0, 71.7],
  [20.8, 70.4], [22.2, 69.0], [22.9, 70.1], [23.2, 68.6], [24.2, 68.8],
  [24.7, 71.1], [26.9, 69.6], [28.0, 70.5], [29.9, 73.9], [31.5, 74.5],
  [32.6, 74.8], [33.8, 74.0], [34.6, 73.8], [35.9, 74.3],
];

// Stylized internal state/regional divider polylines for crisp geographical orientation
const REGIONAL_BORDERS: [number, number][][] = [
  // North-West / Rajasthan - Gujarat boundary
  [[24.5, 71.2], [24.2, 73.8], [26.5, 76.8], [28.6, 77.2], [30.4, 77.5]],
  // Uttar Pradesh / Gangetic Plains arc
  [[28.6, 77.2], [26.8, 78.5], [25.3, 82.9], [25.6, 85.1], [24.5, 87.8]],
  // Deccan / Maharashtra - Karnataka boundary
  [[20.2, 72.9], [20.5, 75.8], [19.1, 77.3], [17.3, 77.1], [15.8, 74.2]],
  // Karnataka - Kerala / Tamil Nadu southern ridges
  [[12.5, 74.9], [11.7, 76.3], [12.7, 77.7], [13.5, 78.7], [13.9, 80.2]],
  // Kerala Western Ghats strip
  [[11.7, 76.3], [10.4, 76.8], [8.5, 77.3]],
  // Telangana / Andhra & Odisha divide
  [[19.1, 77.3], [19.4, 80.5], [17.7, 83.2]],
  [[17.3, 77.1], [16.1, 78.9], [15.5, 80.2]],
];

const REFERENCE_REGIONS: { label: string; lat: number; lng: number }[] = [
  { label: 'Delhi', lat: 28.61, lng: 77.21 },
  { label: 'Varanasi', lat: 25.32, lng: 82.99 },
  { label: 'Mumbai', lat: 19.07, lng: 72.88 },
  { label: 'Hyderabad', lat: 17.38, lng: 78.48 },
  { label: 'Udupi', lat: 13.34, lng: 74.74 },
  { label: 'Bengaluru', lat: 12.97, lng: 77.59 },
  { label: 'Chennai', lat: 13.08, lng: 80.27 },
  { label: 'Kochi', lat: 9.98, lng: 76.30 },
  { label: 'Kolkata', lat: 22.57, lng: 88.36 },
  { label: 'Ahmedabad', lat: 23.02, lng: 72.57 },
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

  // Camera view state centered in SVG pixel coords [0..600 x 0..660]
  const [cam, setCam] = useState<{ cx: number; cy: number; zoom: number }>({
    cx: SVG_W / 2,
    cy: SVG_H / 2,
    zoom: 1.05,
  });
  const [dragState, setDragState] = useState<{
    startX: number;
    startY: number;
    origCx: number;
    origCy: number;
  } | null>(null);

  const indiaOutlinePath = useMemo(() => buildGeoPath(INDIA_OUTLINE_COORDS, true), []);
  const regionalBorderPaths = useMemo(
    () => REGIONAL_BORDERS.map((line) => buildGeoPath(line, false)),
    []
  );

  const userPoint = useMemo(() => project(userLat, userLng), [userLat, userLng]);

  // Geographic radius circle in SVG coordinate units (~1 deg lat = 111 km)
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

  // Auto-fit view whenever radius / search / location changes (selectionSeq === 0)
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

  // Smoothly focus/pan camera when user explicitly clicks a temple card or pin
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
    <div className="relative h-[300px] sm:h-[380px] lg:h-[510px] w-full rounded-2xl overflow-hidden border border-stone-200 dark:border-[#3D3731] bg-gradient-to-b from-amber-50/60 via-stone-100 to-sky-50/60 dark:from-[#181614] dark:via-[#1E1B18] dark:to-[#141210] shadow-inner select-none">
      {/* Offline Self-Contained SVG India & Regional Map */}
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
        aria-label="Offline India & Regional Temple Pinpoint Map"
      >
        <defs>
          <radialGradient id="offlineMapRadiusGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(245, 158, 11, 0.22)" />
            <stop offset="75%" stopColor="rgba(234, 88, 12, 0.09)" />
            <stop offset="100%" stopColor="rgba(234, 88, 12, 0.02)" />
          </radialGradient>
        </defs>

        {/* Latitude / Longitude Graticule Lines */}
        {[10, 15, 20, 25, 30, 35].map((lat) => {
          const { y } = project(lat, MIN_LNG);
          return (
            <line
              key={`lat-${lat}`}
              x1={0}
              y1={y}
              x2={SVG_W}
              y2={y}
              stroke="rgba(180, 140, 90, 0.14)"
              strokeWidth={0.8 * invScale}
              strokeDasharray={`${3 * invScale} ${4 * invScale}`}
            />
          );
        })}
        {[70, 75, 80, 85, 90, 95].map((lng) => {
          const { x } = project(MIN_LAT, lng);
          return (
            <line
              key={`lng-${lng}`}
              x1={x}
              y1={0}
              x2={x}
              y2={SVG_H}
              stroke="rgba(180, 140, 90, 0.14)"
              strokeWidth={0.8 * invScale}
              strokeDasharray={`${3 * invScale} ${4 * invScale}`}
            />
          );
        })}

        {/* India Mainland Polygon */}
        <path
          d={indiaOutlinePath}
          className="fill-amber-100/75 stroke-amber-700/65 dark:fill-[#27231F] dark:stroke-amber-500/45"
          strokeWidth={1.6 * invScale}
          strokeLinejoin="round"
        />

        {/* Regional State Divider Paths */}
        {regionalBorderPaths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="none"
            className="stroke-amber-800/30 dark:stroke-amber-400/25"
            strokeWidth={1.0 * invScale}
            strokeDasharray={`${3 * invScale} ${3 * invScale}`}
          />
        ))}

        {/* Major Reference City Subtle Labels (visible cleanly without clutter) */}
        {REFERENCE_REGIONS.map((city) => {
          const p = project(city.lat, city.lng);
          return (
            <g key={city.label} transform={`translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) scale(${invScale})`}>
              <circle r="1.8" className="fill-stone-400/60 dark:fill-stone-500/70" />
              <text
                x="4"
                y="2.5"
                fontSize="8.5"
                fontWeight="600"
                className="fill-stone-500/80 dark:fill-stone-400/70 pointer-events-none"
              >
                {city.label}
              </text>
            </g>
          );
        })}

        {/* Visual Distance Radius Circle around Selected City */}
        <ellipse
          cx={userPoint.x}
          cy={userPoint.y}
          rx={radiusSvg.rx}
          ry={radiusSvg.ry}
          fill="url(#offlineMapRadiusGrad)"
          stroke="#ea580c"
          strokeOpacity="0.65"
          strokeWidth={1.4 * invScale}
          strokeDasharray={`${5 * invScale} ${4 * invScale}`}
        />

        {/* Distinct Blue / Gold Pinpoint for User's Selected City */}
        <g
          transform={`translate(${userPoint.x.toFixed(1)}, ${userPoint.y.toFixed(1)}) scale(${invScale})`}
          className="pointer-events-none"
        >
          <circle r="13" fill="rgba(37, 99, 235, 0.22)" stroke="#f59e0b" strokeWidth="1.5" />
          <circle r="6.5" fill="#2563eb" stroke="#fef3c7" strokeWidth="2.2" />
          <text
            y="-14"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            className="fill-blue-900 dark:fill-amber-200"
          >
            {userLocationLabel.split(',')[0]}
          </text>
        </g>

        {/* Clickable Temple Pinpoints from exact (lat, lng) */}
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
              className="cursor-pointer group"
            >
              {isHighlighted && (
                <circle
                  r="14"
                  fill="rgba(245, 158, 11, 0.34)"
                  stroke="#f59e0b"
                  strokeWidth="1.8"
                />
              )}
              <circle
                r={isHighlighted ? 9.5 : 7}
                fill={isHighlighted ? '#ea580c' : '#d97706'}
                stroke={isHighlighted ? '#fef3c7' : '#ffffff'}
                strokeWidth={isHighlighted ? 2.4 : 1.8}
              />
              {/* Tiny Temple Shikhara Dot */}
              <path
                d="M0,-3.5 L3,2.5 L-3,2.5 Z"
                fill="#ffffff"
                opacity="0.95"
              />

              {/* Name & Distance Badge Tooltip directly over active/hovered pin */}
              {isHighlighted && (
                <g transform="translate(0, -18)" className="pointer-events-none">
                  <rect
                    x="-92"
                    y="-24"
                    width="184"
                    height="22"
                    rx="7"
                    fill="#1E1B18"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="-10"
                    textAnchor="middle"
                    fill="#F5F2EB"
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

      {/* Top-left Offline Ready Badge */}
      <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-stone-950/80 text-amber-200 border border-amber-500/35 text-[10px] font-bold flex items-center gap-1.5 backdrop-blur-xs">
        <Compass className="w-3 h-3 text-amber-400" />
        <span>100% Offline SVG Map · {selectedDistance} km Ring</span>
      </div>

      {/* Top-right Zoom & Fit Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleZoomBy(1.35)}
          className="w-8 h-8 rounded-lg bg-white/95 dark:bg-[#27231F] hover:bg-amber-50 text-stone-800 dark:text-[#F5F2EB] border border-stone-200 dark:border-[#3D3731] shadow-sm flex items-center justify-center cursor-pointer"
          title="Zoom in map"
          aria-label="Zoom in map"
        >
          <ZoomIn className="w-3.5 h-3.5 text-amber-600" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomBy(0.74)}
          className="w-8 h-8 rounded-lg bg-white/95 dark:bg-[#27231F] hover:bg-amber-50 text-stone-800 dark:text-[#F5F2EB] border border-stone-200 dark:border-[#3D3731] shadow-sm flex items-center justify-center cursor-pointer"
          title="Zoom out map"
          aria-label="Zoom out map"
        >
          <ZoomOut className="w-3.5 h-3.5 text-amber-600" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="px-2.5 h-8 rounded-lg bg-white/95 dark:bg-[#27231F] hover:bg-amber-50 text-stone-800 dark:text-[#F5F2EB] border border-stone-200 dark:border-[#3D3731] shadow-sm text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          title="Fit all listed temple pins"
        >
          <Maximize2 className="w-3 h-3 text-amber-600" />
          <span className="hidden sm:inline">Fit ({temples.length})</span>
        </button>
      </div>

      {/* Active Pin Info Pill (Bottom-Right when a card/pin is hovered or selected) */}
      {activeBadgeTemple && (
        <div className="hidden sm:flex absolute bottom-3 right-3 z-10 px-3 py-1.5 rounded-xl bg-stone-950/90 text-amber-50 border border-amber-500/40 text-[11px] items-center gap-2 max-w-[230px] shadow-md pointer-events-none">
          <LocateFixed className="w-3.5 h-3.5 text-amber-400 shrink-0" />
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
      <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1.5 rounded-xl bg-stone-950/85 backdrop-blur-xs text-[10px] sm:text-[11px] text-amber-100 flex items-center gap-2.5 shadow-md pointer-events-none">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-amber-400 inline-block" />
          <span>City</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 border border-white inline-block" />
          <span>Temples ({temples.length})</span>
        </span>
        {(selectionSeq > 0 || hoveredTempleId) && (
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 border border-amber-200 ring-2 ring-amber-400/50 inline-block" />
            <span>Active</span>
          </span>
        )}
      </div>
    </div>
  );
};
