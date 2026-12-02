'use client';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { FIELD_ENTRIES, type FieldEntry } from '@/lib/data/field';
import { C } from '@/lib/theme';

const COLOR: Record<FieldEntry['status'], string> = { verified: C.green, pending: C.amber, flagged: C.red };

export default function FieldMap({ entries = FIELD_ENTRIES }: { entries?: FieldEntry[] }) {
  return (
    <MapContainer center={[20.05, 79.4]} zoom={9} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
      {entries.map((e) => (
        <CircleMarker key={e.id} center={[e.lat, e.lng]} radius={7} pathOptions={{ color: '#fff', weight: 1.5, fillColor: COLOR[e.status], fillOpacity: 0.9 }}>
          <Popup>
            <div style={{ minWidth: 180 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{e.work}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>{e.workId} · {e.district}</div>
              <div style={{ fontSize: 12, color: '#334155' }}>👥 <b>{e.benefitted.toLocaleString('en-IN')}</b> benefitted</div>
              <div style={{ fontSize: 12, color: '#334155' }}>📷 {e.photos} site photos</div>
              <div style={{ fontSize: 11, color: COLOR[e.status], fontWeight: 700, textTransform: 'capitalize', marginTop: 4 }}>● {e.status}</div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
