import React, { useEffect, useRef, useState } from 'react';
import { LocateFixed, Maximize2, ExternalLink } from 'lucide-react';
import { NeighboringTempleWithDistance } from '../utils/neighboringTemples';
import { SupportedLanguage, getLocalizedDeityName } from '../utils/translations';

interface LiveTempleMapProps {
  userLat: number;
  userLng: number;
  userLocationLabel: string;
  temples: NeighboringTempleWithDistance[];
  selectedTempleId: string | null;
  selectionSeq: number;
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

export const LiveTempleMap: React.FC<LiveTempleMapProps> = ({
  userLat,
  userLng,
  userLocationLabel,
  temples,
  selectedTempleId,
  selectionSeq,
  onSelectTemple,
  language,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const markersByIdRef = useRef<Record<string, any>>({});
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
      zoom: 11,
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

  // Render all temple markers + user pin simultaneously; auto-fit bounds when browsing list
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    const L = window.L;
    if (!leafletReady || !map || !layer || !L) return;

    layer.clearLayers();
    markersByIdRef.current = {};

    // User location marker
    const userIcon = L.divIcon({
      className: 'jyotirveda-user-pin',
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:#10b981;border:3px solid #ffffff;box-shadow:0 0 0 5px rgba(16,185,129,0.28);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    const userMarker = L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 200 });
    userMarker.bindPopup(
      `<div style="font-family:system-ui,sans-serif;min-width:150px;">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#059669;">Your Selected Location</div>
        <div style="font-size:13px;font-weight:700;margin-top:2px;">${escapeHtml(userLocationLabel)}</div>
      </div>`
    );
    userMarker.addTo(layer);

    // Temple markers for every listed temple
    temples.forEach((temple) => {
      const isSelected = temple.id === selectedTempleId && selectionSeq > 0;
      const pinColor = isSelected ? '#ea580c' : '#d97706';
      const ringShadow = isSelected
        ? '0 0 0 6px rgba(234,88,12,0.28), 0 6px 14px rgba(0,0,0,0.35)'
        : '0 3px 8px rgba(0,0,0,0.28)';
      const scale = isSelected ? 1.18 : 1;

      const templeIcon = L.divIcon({
        className: 'jyotirveda-temple-pin',
        html: `<div style="transform:scale(${scale});transition:transform 0.2s ease;display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px;background:${pinColor};border:2.5px solid #ffffff;box-shadow:${ringShadow};cursor:pointer;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L9 7h6l-3-5z"/>
            <path d="M5 10h14"/>
            <path d="M6 10v10h12V10"/>
            <path d="M10 20v-5a2 2 0 0 1 4 0v5"/>
          </svg>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -14],
      });

      const title = isKannada && temple.kannadaName ? temple.kannadaName : temple.name;
      const deityText = getLocalizedDeityName(temple.deity, language);
      const googleDirectionsHref =
        temple.directionsUrl ||
        `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${temple.lat},${temple.lng}&travelmode=driving`;

      const marker = L.marker([temple.lat, temple.lng], {
        icon: templeIcon,
        zIndexOffset: isSelected ? 500 : 100,
      });

      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;min-width:210px;max-width:260px;line-height:1.4;">
          <div style="font-size:10px;font-weight:700;color:#d97706;text-transform:uppercase;letter-spacing:0.05em;">
            ${temple.distanceKm} km · ${escapeHtml(temple.compassDirection)} · ${escapeHtml(temple.town)}
          </div>
          <div style="font-size:13.5px;font-weight:800;margin-top:3px;color:inherit;">
            ${escapeHtml(title)}
          </div>
          <div style="font-size:11.5px;margin-top:4px;opacity:0.9;">
            <strong>Deity:</strong> ${escapeHtml(deityText)}
          </div>
          <div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(161,161,170,0.28);display:flex;align-items:center;justify-content:space-between;">
            <a href="${escapeHtml(googleDirectionsHref)}" target="_blank" rel="noopener noreferrer"
              style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:8px;background:#ea580c;color:#ffffff;font-size:11px;font-weight:700;text-decoration:none;">
              Google Maps Directions &#8599;
            </a>
          </div>
        </div>`
      );

      marker.on('click', () => {
        onSelectTempleRef.current(temple.id, true);
      });

      marker.addTo(layer);
      markersByIdRef.current[temple.id] = marker;
    });

    // Auto-fit all temple pins on initial load or when radius/search/location changes
    if (selectionSeq === 0) {
      const points: [number, number][] = [
        [userLat, userLng],
        ...temples.map((t) => [t.lat, t.lng] as [number, number]),
      ];
      if (points.length === 1) {
        map.setView(points[0], 11);
      } else {
        const bounds = L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
      }
      lastHandledSeqRef.current = 0;
    }
  }, [leafletReady, temples, userLat, userLng, userLocationLabel, selectedTempleId, selectionSeq, isKannada, language]);

  // Smooth pan + open popup ONLY when user clicks a temple card or pin
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!leafletReady || !map || !selectedTempleId || selectionSeq === 0) return;
    if (lastHandledSeqRef.current === selectionSeq) return;
    lastHandledSeqRef.current = selectionSeq;

    const target = temples.find((t) => t.id === selectedTempleId);
    const marker = markersByIdRef.current[selectedTempleId];
    if (!target || !marker) return;

    map.panTo([target.lat, target.lng], { animate: true, duration: 0.55 });
    if (map.getZoom() < 11) {
      map.flyTo([target.lat, target.lng], 12, { duration: 0.55 });
    }
    window.setTimeout(() => {
      if (markersByIdRef.current[selectedTempleId]) {
        markersByIdRef.current[selectedTempleId].openPopup();
      }
    }, 100);
  }, [leafletReady, selectedTempleId, selectionSeq, temples]);

  const handleFitAllPins = () => {
    const map = mapInstanceRef.current;
    const L = window.L;
    if (!map || !L) return;
    map.closePopup();
    const points: [number, number][] = [
      [userLat, userLng],
      ...temples.map((t) => [t.lat, t.lng] as [number, number]),
    ];
    if (points.length === 1) {
      map.setView(points[0], 11);
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  };

  if (loadFailed) {
    const selected = temples.find((t) => t.id === selectedTempleId) || temples[0];
    const osmUrl = selected
      ? `https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lng}#map=13/${selected.lat}/${selected.lng}`
      : `https://www.openstreetmap.org/?mlat=${userLat}&mlon=${userLng}#map=11/${userLat}/${userLng}`;
    return (
      <div className="h-[360px] lg:h-[480px] rounded-2xl border border-stone-200 bg-stone-50 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <LocateFixed className="w-8 h-8 text-amber-600" />
        <div className="text-xs text-stone-600 max-w-xs">
          Live OpenStreetMap tiles could not load in the current network context. Open the plotted Kshetra directly:
        </div>
        <a
          href={osmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
        >
          <span>Open Interactive Map</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="relative h-[360px] sm:h-[420px] lg:h-[500px] w-full rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 shadow-inner">
      {!leafletReady && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-stone-50/90 text-xs text-stone-600">
          <div className="w-6 h-6 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
          <span>Loading live temple map pins...</span>
        </div>
      )}

      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top-right Fit All Controls Overlay */}
      <div className="absolute top-3 right-3 z-[400] flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleFitAllPins}
          className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-amber-50 text-stone-800 border border-stone-200 shadow-sm text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          title="Fit all listed temple pins on map"
        >
          <Maximize2 className="w-3 h-3 text-amber-600" />
          <span>Fit All ({temples.length})</span>
        </button>
      </div>

      {/* Bottom Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-[400] px-3 py-1.5 rounded-xl bg-stone-950/85 backdrop-blur-xs text-[11px] text-amber-100 flex items-center gap-3 shadow-md pointer-events-none">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white inline-block" />
          <span>You</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 border border-white inline-block" />
          <span>Temples ({temples.length})</span>
        </span>
        {selectionSeq > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 border border-white ring-2 ring-orange-400/50 inline-block" />
            <span>Selected</span>
          </span>
        )}
      </div>
    </div>
  );
};
