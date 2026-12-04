import React, { useEffect, useRef, useState } from 'react';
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
  onMapError?: () => void;
  language: SupportedLanguage;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    L?: any;
    gm_authFailure?: () => void;
  }
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let gmapsScriptPromise: Promise<any> | null = null;
function loadGoogleMapsSdk(apiKey: string): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  const g = (window as unknown as { google?: any }).google;
  if (g?.maps?.Map) {
    return Promise.resolve(g.maps);
  }
  if (gmapsScriptPromise) return gmapsScriptPromise;

  gmapsScriptPromise = new Promise((resolve, reject) => {
    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      prevAuthFailure?.();
      gmapsScriptPromise = null;
      reject(new Error('Google Maps authentication failed'));
    };

    const existing = document.querySelector('script[data-gmaps-sdk="true"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => {
        const loadedG = (window as unknown as { google?: any }).google;
        if (loadedG?.maps?.Map) resolve(loadedG.maps);
        else reject(new Error('Google Maps unavailable'));
      });
      existing.addEventListener('error', () => {
        gmapsScriptPromise = null;
        reject(new Error('Failed to load Google Maps script'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-gmaps-sdk', 'true');
    script.onload = () => {
      const loadedG = (window as unknown as { google?: any }).google;
      if (loadedG?.maps?.Map) {
        resolve(loadedG.maps);
      } else {
        gmapsScriptPromise = null;
        reject(new Error('Google Maps failed to initialize'));
      }
    };
    script.onerror = () => {
      gmapsScriptPromise = null;
      reject(new Error('Network error loading Google Maps script'));
    };
    document.head.appendChild(script);
  });

  return gmapsScriptPromise;
}

let leafletScriptPromise: Promise<any> | null = null;
function loadLeafletWithGoogleTiles(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.L?.map) {
    return Promise.resolve(window.L);
  }
  if (leafletScriptPromise) return leafletScriptPromise;

  leafletScriptPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-leaflet-css="true"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.setAttribute('data-leaflet-css', 'true');
      document.head.appendChild(link);
    }

    const existing = document.querySelector('script[data-leaflet-js="true"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.L?.map) resolve(window.L);
        else reject(new Error('Leaflet unavailable'));
      });
      existing.addEventListener('error', () => {
        leafletScriptPromise = null;
        reject(new Error('Failed to load Leaflet script'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.setAttribute('data-leaflet-js', 'true');
    script.onload = () => {
      if (window.L?.map) {
        resolve(window.L);
      } else {
        leafletScriptPromise = null;
        reject(new Error('Leaflet initialized incorrectly'));
      }
    };
    script.onerror = () => {
      leafletScriptPromise = null;
      reject(new Error('Network error loading interactive map library'));
    };
    document.head.appendChild(script);
  });

  return leafletScriptPromise;
}

export const LiveTempleMap: React.FC<LiveTempleMapProps> = ({
  userLat,
  userLng,
  userLocationLabel,
  temples,
  selectedTempleId,
  hoveredTempleId,
  selectionSeq,
  onSelectTemple,
  onMapError,
  language,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const onSelectTempleRef = useRef(onSelectTemple);
  const onMapErrorRef = useRef(onMapError);
  onSelectTempleRef.current = onSelectTemple;
  onMapErrorRef.current = onMapError;

  const googleMapsApiKey =
    ((import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GOOGLE_MAPS_API_KEY || '').trim();

  const [isReady, setIsReady] = useState(false);

  const engineRef = useRef<{
    type: 'gmaps' | 'leaflet';
    map: any;
    infoWindow?: any;
    markers: Map<string, { marker: any; temple: NeighboringTempleWithDistance }>;
  } | null>(null);

  // Initialize underlying map once while mounted online
  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    const initMap = async () => {
      try {
        if (googleMapsApiKey) {
          const gmaps = await loadGoogleMapsSdk(googleMapsApiKey);
          if (cancelled || !containerRef.current) return;

          const map = new gmaps.Map(containerRef.current, {
            center: { lat: userLat, lng: userLng },
            zoom: 9,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
          });
          const infoWindow = new gmaps.InfoWindow();
          engineRef.current = {
            type: 'gmaps',
            map,
            infoWindow,
            markers: new Map(),
          };
          setIsReady(true);
          return;
        }

        // Interactive Google Maps road tile layer via Leaflet when VITE_GOOGLE_MAPS_API_KEY is absent
        const L = await loadLeafletWithGoogleTiles();
        if (cancelled || !containerRef.current) return;

        const map = L.map(containerRef.current, {
          center: [userLat, userLng],
          zoom: 9,
          zoomControl: true,
          attributionControl: true,
        });

        let loadedTiles = 0;
        let erroredTiles = 0;
        const tileLayer = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
          subdomains: ['0', '1', '2', '3'],
          maxZoom: 19,
          attribution: 'Map data &copy; Google',
        });
        tileLayer.on('tileload', () => {
          loadedTiles += 1;
        });
        tileLayer.on('tileerror', () => {
          erroredTiles += 1;
          if (loadedTiles === 0 && erroredTiles >= 4 && !cancelled) {
            onMapErrorRef.current?.();
          }
        });
        tileLayer.addTo(map);

        engineRef.current = {
          type: 'leaflet',
          map,
          markers: new Map(),
        };
        setIsReady(true);
        window.setTimeout(() => {
          if (!cancelled) {
            try {
              map.invalidateSize();
            } catch {
              /* ignore */
            }
          }
        }, 120);
      } catch (err) {
        console.warn('[LiveTempleMap] Falling back to offline radar:', err);
        if (!cancelled) {
          onMapErrorRef.current?.();
        }
      }
    };

    void initMap();

    return () => {
      cancelled = true;
      setIsReady(false);
      const current = engineRef.current;
      engineRef.current = null;
      if (!current) return;
      if (current.type === 'gmaps') {
        current.markers.forEach(({ marker }) => marker.setMap(null));
        current.markers.clear();
      } else {
        try {
          current.map.remove();
        } catch {
          /* ignore */
        }
      }
    };
  }, [googleMapsApiKey]);

  // Plot all temple pins within radius + user's city pin and fitBounds whenever radius/list changes
  useEffect(() => {
    const engine = engineRef.current;
    if (!isReady || !engine) return;

    const isKannada = language === 'kn';
    const buildPopupHtml = (t: NeighboringTempleWithDistance) => {
      const title = escapeHtml(isKannada && t.kannadaName ? t.kannadaName : t.name);
      const deity = escapeHtml(t.deity);
      const meta = escapeHtml(`${t.distanceKm} km · ${t.compassDirection} · ${t.town}`);
      return `<div style="min-width:170px;max-width:230px;font-family:system-ui,sans-serif;line-height:1.35;">
        <div style="font-size:11px;font-weight:700;color:#b45309;">${meta}</div>
        <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:2px;">${title}</div>
        <div style="font-size:11px;color:#475569;margin-top:2px;">${deity}</div>
      </div>`;
    };

    if (engine.type === 'gmaps') {
      const g = (window as unknown as { google?: any }).google;
      const gmaps = g?.maps;
      if (!gmaps) return;

      engine.markers.forEach(({ marker }) => marker.setMap(null));
      engine.markers.clear();

      const bounds = new gmaps.LatLngBounds();

      const userMarker = new gmaps.Marker({
        position: { lat: userLat, lng: userLng },
        map: engine.map,
        title: userLocationLabel || 'Your City',
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#2563eb',
          fillOpacity: 1,
          strokeColor: '#fbbf24',
          strokeWeight: 3,
        },
        zIndex: 999,
      });
      userMarker.addListener('click', () => {
        engine.infoWindow.setContent(
          `<div style="font-family:system-ui,sans-serif;font-size:12px;font-weight:700;color:#1e3a8a;">${escapeHtml(
            userLocationLabel || 'Selected City'
          )}</div>`
        );
        engine.infoWindow.open(engine.map, userMarker);
      });
      engine.markers.set('__user__', {
        marker: userMarker,
        temple: temples[0],
      });
      bounds.extend({ lat: userLat, lng: userLng });

      temples.forEach((t) => {
        const isHighlighted = t.id === selectedTempleId || t.id === hoveredTempleId;
        const marker = new gmaps.Marker({
          position: { lat: t.lat, lng: t.lng },
          map: engine.map,
          title: isKannada && t.kannadaName ? t.kannadaName : t.name,
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            scale: isHighlighted ? 9 : 6.5,
            fillColor: isHighlighted ? '#f59e0b' : '#ea580c',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          },
          zIndex: isHighlighted ? 500 : 100,
        });
        marker.addListener('click', () => {
          engine.infoWindow.setContent(buildPopupHtml(t));
          engine.infoWindow.open(engine.map, marker);
          onSelectTempleRef.current(t.id, true);
        });
        engine.markers.set(t.id, { marker, temple: t });
        bounds.extend({ lat: t.lat, lng: t.lng });
      });

      if (temples.length > 0) {
        engine.map.fitBounds(bounds, 40);
      } else {
        engine.map.setCenter({ lat: userLat, lng: userLng });
        engine.map.setZoom(11);
      }
      return;
    }

    // Leaflet engine with Google tiles
    const L = window.L;
    if (!L) return;

    engine.markers.forEach(({ marker }) => {
      try {
        marker.remove();
      } catch {
        /* ignore */
      }
    });
    engine.markers.clear();

    const latLngList: [number, number][] = [[userLat, userLng]];

    const userPin = L.circleMarker([userLat, userLng], {
      radius: 8,
      color: '#fbbf24',
      weight: 3,
      fillColor: '#2563eb',
      fillOpacity: 1,
    })
      .bindPopup(
        `<div style="font-family:system-ui,sans-serif;font-size:12px;font-weight:700;color:#1e3a8a;">${escapeHtml(
          userLocationLabel || 'Selected City'
        )}</div>`
      )
      .addTo(engine.map);
    engine.markers.set('__user__', { marker: userPin, temple: temples[0] });

    temples.forEach((t) => {
      const isHighlighted = t.id === selectedTempleId || t.id === hoveredTempleId;
      const pin = L.circleMarker([t.lat, t.lng], {
        radius: isHighlighted ? 9 : 6.5,
        color: '#ffffff',
        weight: 2,
        fillColor: isHighlighted ? '#f59e0b' : '#ea580c',
        fillOpacity: 0.95,
      })
        .bindPopup(buildPopupHtml(t))
        .on('click', () => {
          onSelectTempleRef.current(t.id, true);
        })
        .addTo(engine.map);
      engine.markers.set(t.id, { marker: pin, temple: t });
      latLngList.push([t.lat, t.lng]);
    });

    if (latLngList.length > 1) {
      const bounds = L.latLngBounds(latLngList);
      engine.map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    } else {
      engine.map.setView([userLat, userLng], 11);
    }
  }, [isReady, temples, userLat, userLng, userLocationLabel, language]);

  // Update pin highlight styling smoothly on hover/selection without refitting bounds
  useEffect(() => {
    const engine = engineRef.current;
    if (!isReady || !engine) return;

    const gmaps = (window as unknown as { google?: any }).google?.maps;
    engine.markers.forEach((entry, id) => {
      if (id === '__user__') return;
      const isHighlighted = id === selectedTempleId || id === hoveredTempleId;
      if (engine.type === 'gmaps' && gmaps) {
        entry.marker.setIcon({
          path: gmaps.SymbolPath.CIRCLE,
          scale: isHighlighted ? 9 : 6.5,
          fillColor: isHighlighted ? '#f59e0b' : '#ea580c',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        });
        entry.marker.setZIndex(isHighlighted ? 500 : 100);
      } else if (engine.type === 'leaflet') {
        entry.marker.setStyle({
          radius: isHighlighted ? 9 : 6.5,
          fillColor: isHighlighted ? '#f59e0b' : '#ea580c',
        });
        if (isHighlighted && typeof entry.marker.bringToFront === 'function') {
          entry.marker.bringToFront();
        }
      }
    });
  }, [isReady, selectedTempleId, hoveredTempleId]);

  // When a user clicks a temple card/pin explicitly, pan smoothly and open popup
  useEffect(() => {
    const engine = engineRef.current;
    if (!isReady || !engine || selectionSeq <= 0 || !selectedTempleId) return;

    const entry = engine.markers.get(selectedTempleId);
    if (!entry) return;

    if (engine.type === 'gmaps') {
      const t = entry.temple;
      const title = escapeHtml(language === 'kn' && t.kannadaName ? t.kannadaName : t.name);
      engine.map.panTo({ lat: t.lat, lng: t.lng });
      engine.infoWindow.setContent(
        `<div style="min-width:170px;font-family:system-ui,sans-serif;line-height:1.35;">
          <div style="font-size:11px;font-weight:700;color:#b45309;">${escapeHtml(`${t.distanceKm} km · ${t.compassDirection} · ${t.town}`)}</div>
          <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:2px;">${title}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(t.deity)}</div>
        </div>`
      );
      engine.infoWindow.open(engine.map, entry.marker);
    } else if (engine.type === 'leaflet') {
      engine.map.panTo([entry.temple.lat, entry.temple.lng], { animate: true });
      entry.marker.openPopup();
    }
  }, [isReady, selectionSeq, selectedTempleId, language]);

  return (
    <div className="relative w-full h-[340px] lg:h-[520px] rounded-xl overflow-hidden border border-stone-200 dark:border-[#3D3731] bg-stone-100 dark:bg-[#181614]">
      <div ref={containerRef} className="w-full h-full z-0" />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-stone-100/85 dark:bg-[#181614]/90 text-xs font-semibold text-stone-600 dark:text-[#C7C0B6]">
          Loading interactive temple map...
        </div>
      )}
    </div>
  );
};
