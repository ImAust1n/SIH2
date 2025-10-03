import React, { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, GeoJSON, Tooltip, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import Papa from 'papaparse';

// Choropleth color scale based on "density" property
function getColor(d) {
  return d > 800 ? '#800026' :
         d > 600 ? '#BD0026' :
         d > 400 ? '#E31A1C' :
         d > 300 ? '#FC4E2A' :
         d > 200 ? '#FD8D3C' :
         d > 100 ? '#FEB24C' :
         d > 50  ? '#FED976' :
                    '#FFEDA0';
}

const MapComponent = () => {
  const [geoData, setGeoData] = useState(null);
  const [samples, setSamples] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    // Load GeoJSON for states
    fetch('/data/india-states.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load GeoJSON: ${res.status}`);
        return res.json();
      })
      .then((data) => { if (isMounted) setGeoData(data); })
      .catch((err) => { if (isMounted) setError(err.message); });

    // Load CSV for water sample points
    fetch('/data/sample_hmpi.csv')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load CSV: ${res.status}`);
        return res.text();
      })
      .then((csvText) => {
        const result = Papa.parse(csvText, { header: true, skipEmptyLines: true });
        const rows = Array.isArray(result.data) ? result.data : [];
        const cleaned = rows
          .map((r) => ({
            id: r.id?.toString()?.trim(),
            state: r.state?.trim(),
            latitude: parseFloat(r.latitude),
            longitude: parseFloat(r.longitude),
            hmpi: r.hmpi !== undefined && r.hmpi !== '' ? Number(r.hmpi) : null,
            category: r.category?.trim(),
            source: r.source?.trim(),
          }))
          .filter((r) => Number.isFinite(r.latitude) && Number.isFinite(r.longitude));
        if (isMounted) setSamples(cleaned);
      })
      .catch((err) => { if (isMounted) setError((prev) => prev ? prev : err.message); });

    return () => { isMounted = false; };
  }, []);

  const style = useMemo(() => (feature) => ({
    fillColor: getColor(feature?.properties?.density ?? 0),
    weight: 1,
    opacity: 1,
    color: '#555',
    fillOpacity: 0.7,
  }), []);

  const onEachFeature = (feature, layer) => {
    const { name, density } = feature.properties || {};
    if (name) {
      layer.bindPopup(`<strong>${name}</strong><br/>Density: ${density ?? 'N/A'}`);
    }
  };

  // India center and zoom
  const center = [22.9734, 78.6569];
  const zoom = 5;

  // Marker coloring by category
  const getCategoryColor = (category) => {
    const c = (category || '').toLowerCase();
    if (c === 'safe') return '#2e7d32'; // green
    if (c === 'cautionary') return '#ef6c00'; // orange
    if (c === 'unsafe') return '#c62828'; // red
    return '#1976d2'; // default blue
  };

  // Create a DivIcon with a colored dot to avoid relying on image assets
  const makeDotIcon = (color) => L.divIcon({
    className: 'custom-dot-icon',
    html: `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 0 2px rgba(0,0,0,0.6);"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -9],
  });

  return (
    <div className="map-container" style={{ height: '100vh', width: '100vw' }}>
      <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {geoData && (
          <GeoJSON data={geoData} style={style} onEachFeature={onEachFeature}>
            {/* Optional: Use Tooltip for hover labels */}
            <Tooltip sticky>State</Tooltip>
          </GeoJSON>
        )}
        {Array.isArray(samples) && samples.map((s) => {
          const color = getCategoryColor(s.category);
          const icon = makeDotIcon(color);
          return (
            <Marker key={s.id || `${s.latitude},${s.longitude}`} position={[s.latitude, s.longitude]} icon={icon}>
              <Popup>
                <div>
                  <div><strong>State:</strong> {s.state || 'N/A'}</div>
                  <div><strong>HMPI:</strong> {s.hmpi ?? 'N/A'}</div>
                  <div><strong>Category:</strong> {s.category || 'N/A'}</div>
                  <div><strong>Source:</strong> {s.source || 'N/A'}</div>
                </div>
              </Popup>
            </Marker>
          );
        })}
        {error && (
          <div style={{ position: 'absolute', top: 10, left: 10, background: 'white', padding: '6px 10px', borderRadius: 4, zIndex: 1000 }}>
            Failed to load GeoJSON: {error}
          </div>
        )}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
