import React, { useEffect, useRef, useState } from 'react';
import { LocateFixed, Maximize2 } from 'lucide-react';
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

declare global {
  interface Window {
    L?: any;
  }
}

let leafletLoaderPromise: Promise<any> | null = null;

function loadLeafletFromCdn(): Promise<any> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.L) {
    return Promise.resolve(window.L);
  }
  if (leafletLoaderPromise) {
    return leafletLoaderPromise;
  }

  leafletLoaderPromise = new Promise((resolve, reject) => {
    const existingCss = document.querySelector('link[data-leaflet-css="true"]');
    if (!existingCss) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.setAttribute('data-leaflet-css', 'true');
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector('script[data-leaflet-js="true"]') as HTMLScriptElement | null;
    if (existingScript) {
      if (window.L) {
        resolve(window.L);
        return;
      }
      existingScript.addEventListener('load', () => resolve(window.L));
      existingScript.addEventListener('error', (err) => reject(err));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.setAttribute('data-leaflet-js', 'true');
    script.onload = () => {
      if (window.L) resolve(window.L);
      else reject(new Error('Leaflet failed to initialize'));
    };
    script.onerror = (err) => {
      leafletLoaderPromise = null;
      reject(err);
    };
    document.head.appendChild(script);
  });

  return leafletLoaderPromise;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getZoomForDistance(km: number): number {
  if (km <= 15) return 12;
  if (km <= 50) return 10;
  if (km <= 100) return 9;
  if (km <= 250) return 7;
  if (km <= 500) return 6;
  return 5;
}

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
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const markersByIdRef = useRef<Record<string, any>>({});
  const lastFittedRangeKeyRef = useRef<string>('');
  const lastHandledSeqRef = useRef<number>(0);
  const onSelectTempleRef = useRef(onSelectTemple);
  onSelectTempleRef.current = onSelectTemple;

  const [leafletReady, setLeafletReady] = useState<boolean>(
    typeof window !== 'undefined' && Boolean(window.L)
  );
  const [loadFailed, setLoadFailed] = useState<boolean>(false);

  const isKannada = language === 'kn';

  useEffect(() => {
    let cancelled = false;
    loadLeafletFromCdn()
      .then(() => {
        if (!cancelled) setLeafletReady(true);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Initialize single Leaflet map once ready
  useEffect(() => {
    if (!leafletReady || !mapContainerRef.current || !window.L || mapInstanceRef.current) {
      return;
    }

    const L = window.L;
    const map = L.map(mapContainerRef.current, {
      center: [userLat, userLng],
      zoom: getZoomForDistance(selectedDistance),
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current = {};
    };
  }, [leafletReady]);

  // Render all temple pins + distinct blue/gold user city pinpoint
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    const L = window.L;
    if (!leafletReady || !map || !layer || !L) return;

    layer.clearLayers();
    markersByIdRef.current = {};

    // Distinct Blue / Gold pinpoint for the user's selected city
    const userIcon = L.divIcon({
      className: 'jyotirveda-user-city-pin',
      html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:24px;height:24px;">
        <span style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(245,158,11,0.28);border:2px solid #f59e0b;"></span>
        <span style="position:relative;width:16px;height:16px;border-radius:9999px;background:#2563eb;border:2.5px solid #fef3c7;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></span>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const userMarker = L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 250 });
    userMarker.bindTooltip(
      `<div style="font-family:system-ui,sans-serif;font-size:11px;font-weight:700;">
        ${escapeHtml(userLocationLabel)} (Selected City)
      </div>`,
      { direction: 'top', offset: [0, -10] }
    );
    userMarker.addTo(layer);

    // Pinpoint marker for every listed temple in range/search
    temples.forEach((temple) => {
      const isActiveSelected = temple.id === selectedTempleId && selectionSeq > 0;
      const isHovered = temple.id === hoveredTempleId;
      const isHighlighted = isActiveSelected || isHovered;
      const pinColor = isHighlighted ? '#ea580c' : '#d97706';
      const borderColor = isHighlighted ? '#fde68a' : '#ffffff';
      const ringShadow = isHighlighted
        ? '0 0 0 6px rgba(245,158,11,0.36), 0 6px 14px rgba(0,0,0,0.4)'
        : '0 3px 8px rgba(0,0,0,0.28)';
      const scale = isHighlighted ? 1.22 : 1;

      const templeIcon = L.divIcon({
        className: 'jyotirveda-temple-pin',
        html: `<div style="transform:scale(${scale});transition:transform 0.16s ease;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${pinColor};border:2.5px solid ${borderColor};box-shadow:${ringShadow};cursor:pointer;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L9 7h6l-3-5z"/>
            <path d="M5 10h14"/>
            <path d="M6 10v10h12V10"/>
            <path d="M10 20v-5a2 2 0 0 1 4 0v5"/>
          </svg>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const title = isKannada && temple.kannadaName ? temple.kannadaName : temple.name;
      const cityLabel = `${temple.town}${temple.state ? `, ${temple.state}` : ''}`;

      const marker = L.marker([temple.lat, temple.lng], {
        icon: templeIcon,
        zIndexOffset: isHighlighted ? 600 : 120,
      });

      // Simple tooltip showing ONLY temple name & city (no directions link)
      marker.bindTooltip(
        `<div style="font-family:system-ui,sans-serif;line-height:1.35;max-width:230px;">
          <div style="font-size:12px;font-weight:700;">${escapeHtml(title)}</div>
          <div style="font-size:10.5px;opacity:0.8;">${escapeHtml(cityLabel)}</div>
        </div>`,
        { direction: 'top', offset: [0, -12] }
      );

      marker.on('click', () => {
        onSelectTempleRef.current(temple.id, true);
      });

      marker.addTo(layer);
      markersByIdRef.current[temple.id] = marker;

      if (isHighlighted) {
        window.setTimeout(() => {
          marker.openTooltip();
        }, 30);
      }
    });

    // Auto-fit bounds whenever radius/search/location changes (or initial load)
    const rangeKey = `${userLat.toFixed(3)},${userLng.toFixed(3)}|${selectedDistance}|${temples.map((t) => t.id).join(',')}`;
    if (selectionSeq === 0 && lastFittedRangeKeyRef.current !== rangeKey) {
      lastFittedRangeKeyRef.current = rangeKey;
      lastHandledSeqRef.current = 0;

      const points: [number, number][] = [
        [userLat, userLng],
        ...temples.map((t) => [t.lat, t.lng] as [number, number]),
      ];

      if (points.length === 1) {
        map.setView(points[0], getZoomForDistance(selectedDistance));
      } else {
        const bounds = L.latLngBounds(points);
        const maxZoomCap = selectedDistance <= 50 ? 12 : selectedDistance <= 100 ? 11 : 10;
        map.fitBounds(bounds, { padding: [38, 38], maxZoom: maxZoomCap });
      }
    }
  }, [
    leafletReady,
    temples,
    userLat,
    userLng,
    userLocationLabel,
    selectedTempleId,
    hoveredTempleId,
    selectionSeq,
    selectedDistance,
    isKannada,
  ]);

  // Smoothly pan to clicked temple card and show tooltip
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!leafletReady || !map || !selectedTempleId || selectionSeq === 0) return;
    if (lastHandledSeqRef.current === selectionSeq) return;
    lastHandledSeqRef.current = selectionSeq;

    const target = temples.find((t) => t.id === selectedTempleId);
    const marker = markersByIdRef.current[selectedTempleId];
    if (!target || !marker) return;

    map.panTo([target.lat, target.lng], { animate: true, duration: 0.45 });
    window.setTimeout(() => {
      if (markersByIdRef.current[selectedTempleId]) {
        markersByIdRef.current[selectedTempleId].openTooltip();
      }
    }, 80);
  }, [leafletReady, selectedTempleId, selectionSeq, temples]);

  const handleFitAllPins = () => {
    const map = mapInstanceRef.current;
    const L = window.L;
    if (!map || !L) return;
    const points: [number, number][] = [
      [userLat, userLng],
      ...temples.map((t) => [t.lat, t.lng] as [number, number]),
    ];
    if (points.length === 1) {
      map.setView(points[0], getZoomForDistance(selectedDistance));
      return;
    }
    const bounds = L.latLngBounds(points);
    const maxZoomCap = selectedDistance <= 50 ? 12 : selectedDistance <= 100 ? 11 : 10;
    map.fitBounds(bounds, { padding: [38, 38], maxZoom: maxZoomCap });
  };

  if (loadFailed) {
    return (
      <div className="h-[360px] lg:h-[500px] rounded-2xl border border-stone-200 bg-stone-50 flex flex-col items-center justify-center p-6 text-center space-y-2">
        <LocateFixed className="w-8 h-8 text-amber-600" />
        <div className="text-xs font-semibold text-stone-700">
          Map tiles offline — {temples.length} Kshetras plotted around {userLocationLabel} ({selectedDistance} km)
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[360px] sm:h-[420px] lg:h-[510px] w-full rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 shadow-inner">
      {!leafletReady && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-stone-50/90 text-xs text-stone-600">
          <div className="w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
          <span>Loading pinpoint map...</span>
        </div>
      )}

      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top-right Fit All Controls Overlay */}
      <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleFitAllPins}
          className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-amber-50 text-stone-800 border border-stone-200 shadow-sm text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          title="Fit all listed temple pins in viewport"
        >
          <Maximize2 className="w-3 h-3 text-amber-600" />
          <span>Fit All ({temples.length})</span>
        </button>
      </div>

      {/* Bottom Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-[400] px-3 py-1.5 rounded-xl bg-stone-950/85 backdrop-blur-xs text-[11px] text-amber-100 flex items-center gap-3 shadow-md pointer-events-none">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-amber-400 inline-block" />
          <span>Your City</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 border border-white inline-block" />
          <span>Temples ({temples.length})</span>
        </span>
        {(selectionSeq > 0 || hoveredTempleId) && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 border border-amber-200 ring-2 ring-amber-400/50 inline-block" />
            <span>Active</span>
          </span>
        )}
      </div>
    </div>
  );
};
