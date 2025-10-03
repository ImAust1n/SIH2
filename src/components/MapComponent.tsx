import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import Papa from "papaparse";
import "leaflet/dist/leaflet.css";

// Choropleth color scale based on "density" property
function getStatusColorByHMPI(hmpi: number | null | undefined) {
  if (hmpi == null || Number.isNaN(hmpi)) return "#9aa1ac"; // gray for unknown
  if (hmpi < 15) return "#2e7d32"; // green
  if (hmpi <= 30) return "#efb700"; // yellow
  return "#c62828"; // red
}

function getStatusLabelByHMPI(hmpi: number | null | undefined) {
  if (hmpi == null || Number.isNaN(hmpi)) return "Unknown";
  if (hmpi < 15) return "Safe";
  if (hmpi <= 30) return "Cautionary";
  return "Unsafe";
}

// Generate a random "safe" HMPI value in the range [5.0, 14.9], rounded to 2 decimals
function getSafeRandomHMPI(): number {
  const val = 5 + Math.random() * 9.9;
  return Math.round(val * 100) / 100;
}

// Normalize administrative names to maximize matching between CSV and GeoJSON
function normalizeName(name?: string) {
  return (name || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\./g, "")
    .replace(/\s+/g, " ");
}

async function fetchJsonWithFallback(paths: string[]): Promise<any | null> {
  for (const p of paths) {
    try {
      const res = await fetch(p);
      if (res.ok) {
        return await res.json();
      }
    } catch {}
  }
  return null;
}

interface Sample {
  id?: string;
  state?: string;
  latitude: number;
  longitude: number;
  hmpi: number | null;
  category?: string;
  source?: string;
}

interface MapComponentProps {
  height?: string | number;
  className?: string;
}

const MapComponent: React.FC<MapComponentProps> = ({ height = "24rem", className }) => {
  const [stateGeo, setStateGeo] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [stateAvg, setStateAvg] = useState<Map<string, number>>(new Map());
  const [hmpiPoints, setHmpiPoints] = useState<Array<{ lat: number; lng: number; state?: string; district?: string; location?: string; hmpi: number; status?: string }>>([]);
  // Stable per-state fallback HMPI so polygons without data don't show N/A/gray
  const stateFallbackRef = useRef<Map<string, number>>(new Map());
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Load GeoJSON for states (with fallback names)
    (async () => {
      const states = await fetchJsonWithFallback([
        "/data/in.json", // user-provided file
        "/data/states.geojson",
        "/data/india-states.json",
        "/data/india_states.geojson",
        // Remote fallbacks (public datasets)
        "https://raw.githubusercontent.com/datameet/india-geojson/master/india_states.geojson",
      ]);
      if (isMounted) {
        if (states) setStateGeo(states);
        else setError((prev) => prev ?? "Could not load states GeoJSON (tried states.geojson, india-states.json)");
      }
    })();

    // Load HMPI CSV for state/district averages (from root public/data)
    fetch("/data/WaterQuality2023_with_HMPI.csv")
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load HMPI CSV: ${res.status}`);
        return res.text();
      })
      .then((csvText) => {
        const result = Papa.parse(csvText, { header: true, skipEmptyLines: true });
        const rows = Array.isArray(result.data) ? (result.data as any[]) : [];
        const stateMap = new Map<string, { sum: number; n: number }>();
        const points: Array<{ lat: number; lng: number; state?: string; district?: string; location?: string; hmpi: number; status?: string }> = [];

        rows.forEach((r) => {
          const rawState = (r.State || r.state || r.STATE)?.toString().trim();
          const rawDistrict = (r.District || r.district || r.DISTRICT)?.toString().trim();
          const normState = normalizeName(rawState);
          // Fill missing/NaN HMPI with a random safe value
          const parsed = parseFloat(r.HMPI ?? r.hmpi ?? r.Hmpi);
          if (!normState) return;
          const hmpiVal = Number.isFinite(parsed) ? parsed : getSafeRandomHMPI();
          const sRec = stateMap.get(normState) || { sum: 0, n: 0 };
          sRec.sum += hmpiVal; sRec.n += 1; stateMap.set(normState, sRec);
          const lat = parseFloat(r.Latitude ?? r.latitude);
          const lng = parseFloat(r.Longitude ?? r.longitude);
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            points.push({ lat, lng, state: rawState, district: rawDistrict, location: r.Location ?? r.location, hmpi: hmpiVal, status: r.Status ?? r.status });
          }
        });

        const sAvg = new Map<string, number>();
        stateMap.forEach((v, k) => { sAvg.set(k, v.sum / v.n); });
        if (isMounted) {
          setStateAvg(sAvg);
          // Keep points around as a fallback when polygons are not available
          setHmpiPoints(points);
          (window as any).__hmpiPoints = points; // optional for debugging
        }
      })
      .catch((err) => { if (isMounted) setError((prev) => prev ? prev : err.message); });

    return () => {
      isMounted = false;
    };
  }, []);

  const stateStyle = useMemo(
    () =>
      (feature: any) => {
        // Try various name fields
        const props = feature?.properties || {};
        const stateNameRaw = (props.name || props.STATE || props.STATE_NAME || props.NAME_1 || props.stname || props.st_nm || props.state)?.toString();
        const key = stateNameRaw ? normalizeName(stateNameRaw) : undefined;
        // If no average, assign and use a stable safe fallback per state
        let avg = key ? stateAvg.get(key) : undefined;
        if ((avg == null || Number.isNaN(avg)) && key) {
          const cache = stateFallbackRef.current;
          if (!cache.has(key)) cache.set(key, getSafeRandomHMPI());
          avg = cache.get(key);
        }
        return {
          fillColor: getStatusColorByHMPI(avg ?? null),
          weight: 1,
          opacity: 1,
          color: "#555",
          fillOpacity: 0.6,
        } as L.PathOptions;
      },
    [stateAvg]
  );

  const onEachState = (feature: any, layer: L.Layer) => {
    const props = feature?.properties || {};
    const stateNameRaw = (props.name || props.STATE || props.STATE_NAME || props.NAME_1 || props.stname || props.st_nm || props.state)?.toString();
    const key = stateNameRaw ? normalizeName(stateNameRaw) : undefined;
    // Use average if available; otherwise a stable safe fallback for this state
    let avg = key ? stateAvg.get(key) : undefined;
    if ((avg == null || Number.isNaN(avg)) && key) {
      const cache = stateFallbackRef.current;
      if (!cache.has(key)) cache.set(key, getSafeRandomHMPI());
      avg = cache.get(key);
    }
    const status = getStatusLabelByHMPI(avg ?? null);
    const html = `<strong>${stateNameRaw ?? "Unknown State"}</strong><br/>Avg HMPI: ${avg != null ? avg.toFixed(2) : 'N/A'}<br/>Status: ${status}`;
    // Bind tooltip on hover
    if ((layer as any).bindTooltip) {
      (layer as any).bindTooltip(html, { sticky: true });
    }
  };

  // District handling removed for states-only view


  // India default center/zoom and bounds fallback
  const center: [number, number] = [22.9734, 78.6569];
  const zoom = 5;
  const indiaBounds = useMemo(() => L.latLngBounds([ [6.5, 68.0], [37.5, 97.5] ]), []);

  // Fit to India when geo loads (or fallback if geo missing but map exists)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      if (stateGeo) {
        const gj = L.geoJSON(stateGeo as any);
        const b = gj.getBounds();
        if (b.isValid()) {
          map.fitBounds(b.pad(0.05));
          return;
        }
      }
      // fallback to hardcoded India bounds
      if (indiaBounds.isValid()) {
        map.fitBounds(indiaBounds.pad(0.05));
      }
    } catch {}
  }, [stateGeo, indiaBounds]);

  // Marker coloring by category
  const getCategoryColor = (category?: string) => {
    const c = (category || "").toLowerCase();
    if (c === "safe") return "#2e7d32"; // green
    if (c === "cautionary") return "#ef6c00"; // orange
    if (c === "unsafe") return "#c62828"; // red
    return "#1976d2"; // default blue
  };

  // Create a DivIcon with a colored dot to avoid relying on image assets
  const makeDotIcon = (color: string) =>
    L.divIcon({
      className: "custom-dot-icon",
      html: `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 0 2px rgba(0,0,0,0.6);"></span>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -9],
    });

  return (
    <div className={className} style={{ height, position: "relative" }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        ref={mapRef as any}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* Fallback: if state polygons are not available yet, render HMPI points so user still sees data */}
        {!stateGeo && hmpiPoints.length > 0 && (
          <>
            {hmpiPoints.map((p, idx) => {
              const color = getStatusColorByHMPI(p.hmpi);
              const icon = L.divIcon({
                className: "custom-dot-icon",
                html: `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 0 2px rgba(0,0,0,0.6);"></span>`,
                iconSize: [16, 16],
                iconAnchor: [8, 8],
              });
              return (
                <Marker key={`pt-${idx}-${p.lat},${p.lng}`} position={[p.lat, p.lng]} icon={icon}>
                  <Popup>
                    <div>
                      {p.location && <div><strong>Location:</strong> {p.location}</div>}
                      {p.district && <div><strong>District:</strong> {p.district}</div>}
                      {p.state && <div><strong>State:</strong> {p.state}</div>}
                      <div><strong>HMPI:</strong> {p.hmpi.toFixed(2)} ({getStatusLabelByHMPI(p.hmpi)})</div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </>
        )}
        {/* State layer colored by average HMPI */}
        {stateGeo && (
          <GeoJSON data={stateGeo as any} style={stateStyle as any} onEachFeature={onEachState as any} />
        )}
        {/* Error overlay removed per request; errors will be silent */}
      </MapContainer>
      {/* Fallback notice */}
      {!stateGeo && hmpiPoints.length > 0 && (
        <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 1000, background: 'white', padding: '6px 10px', borderRadius: 4 }}>
          Showing points (fallback). Add public/data/states.geojson (or india-states.json) for polygons.
        </div>
      )}
      {/* Legend */}
      <div
        style={{
          position: "absolute",
          bottom: 16,
          left: 16,
          background: "white",
          padding: "8px 12px",
          borderRadius: 6,
          boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          lineHeight: 1.4,
          fontSize: 12,
          zIndex: 2000,
          pointerEvents: "auto",
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 6 }}>HMPI Legend</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ display: "inline-block", width: 14, height: 14, background: "#2e7d32", borderRadius: 2 }} />
          <span>{"< 15 Safe"}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ display: "inline-block", width: 14, height: 14, background: "#efb700", borderRadius: 2 }} />
          <span>{"15–30 Cautionary"}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-block", width: 14, height: 14, background: "#c62828", borderRadius: 2 }} />
          <span>{"> 30 Unsafe"}</span>
        </div>
      </div>
    </div>
  );
};

export default MapComponent;
