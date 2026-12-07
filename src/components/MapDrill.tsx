'use client';
import 'leaflet/dist/leaflet.css';
import * as React from 'react';
import * as L from 'leaflet';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import type { PathOptions } from 'leaflet';
import { DISTRICT_CENTER, METRICS, metricRange, shade, type MetricKey } from '@/lib/data/geo';
import type { District } from '@/lib/data/types';

type FC = { type: 'FeatureCollection'; features: any[] };

function Fitter({ blocks, selectedId }: { blocks: FC | null; selectedId: string | null }) {
  const map = useMap();
  React.useEffect(() => {
    if (!blocks) return;
    map.invalidateSize();
    const feats = selectedId ? blocks.features.filter((f) => f.properties.id === selectedId) : blocks.features;
    try { map.fitBounds(L.geoJSON({ type: 'FeatureCollection', features: feats } as any).getBounds(), { padding: [20, 20], animate: !!selectedId }); }
    catch { map.setView(DISTRICT_CENTER, 8.5); }
  }, [selectedId, blocks, map]);
  return null;
}

/** Real block boundaries (LGD sub-districts, Chandrapur) shaded by the chosen metric. */
export default function MapDrill({ metricKey, selectedId, onSelect, rows, dataKey }: {
  metricKey: MetricKey; selectedId: string | null; onSelect: (id: string | null) => void;
  rows: District[]; dataKey: string;
}) {
  const blockById = (id: string) => rows.find((d) => d.id === id);
  const [blocks, setBlocks] = React.useState<FC | null>(null);
  React.useEffect(() => { fetch('/geo/chandrapur_blocks.geojson').then((r) => r.json()).then(setBlocks).catch(() => {}); }, []);

  const metric = METRICS.find((m) => m.key === metricKey)!;
  const [lo, hi] = metricRange(metric, rows);

  const style = (feature: any): PathOptions => {
    const d = blockById(feature.properties.id);
    const sel = selectedId === feature.properties.id;
    if (!d) return { fillColor: '#f1f5f9', fillOpacity: 0.5, color: '#cbd5e1', weight: 1 };
    const t = (metric.value(d) - lo) / (hi - lo || 1);
    return { fillColor: shade(0.12 + 0.88 * t), fillOpacity: selectedId && !sel ? 0.35 : 0.85, color: sel ? '#f97316' : '#ffffff', weight: sel ? 3.5 : 1.4 };
  };

  return (
    <MapContainer center={DISTRICT_CENTER} zoom={8.5} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors · boundaries: LGD sub-districts' />
      {blocks && (
        <GeoJSON key={`${dataKey}-${metricKey}-${selectedId ?? 'all'}`} data={blocks as any} style={style as any}
          onEachFeature={(feature: any, layer) => {
            const id = feature.properties.id as string;
            const d = blockById(id);
            layer.bindTooltip(d ? `<b>${d.name}</b> ${d.nameMr}<br>${metric.label}: ${metric.fmt(metric.value(d))}` : `<b>${feature.properties.name}</b>`, { sticky: true, className: 'kd-tip' });
            layer.on({
              click: () => onSelect(selectedId === id ? null : id),
              mouseover: (e) => (e.target as L.Path).setStyle({ weight: 3, color: '#f97316' }),
              mouseout: (e) => (e.target as L.Path).setStyle(style(feature)),
            });
          }} />
      )}
      <Fitter blocks={blocks} selectedId={selectedId} />
    </MapContainer>
  );
}
