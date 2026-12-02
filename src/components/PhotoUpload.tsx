'use client';
import * as React from 'react';
import { Icon } from '@/lib/icons';

interface Shot { url: string; name: string }

/** Client-side photo capture/upload demo — geo-tagged site photos for a field visit.
 *  (No backend in this MVP; previews use object URLs. Wire to MECDM/file storage for live.) */
export default function PhotoUpload() {
  const [photos, setPhotos] = React.useState<Shot[]>([]);
  const [drag, setDrag] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const camRef = React.useRef<HTMLInputElement>(null);

  const add = (files: FileList | null) => {
    if (!files?.length) return;
    const next = Array.from(files).filter((f) => f.type.startsWith('image/')).map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
    setPhotos((p) => [...next, ...p].slice(0, 12));
  };
  const remove = (url: string) => setPhotos((p) => { const t = p.find((x) => x.url === url); if (t) URL.revokeObjectURL(t.url); return p.filter((x) => x.url !== url); });

  React.useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${drag ? 'border-brand-500 bg-brand-50' : 'border-line bg-bg'}`}>
        <span className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon name="download" size={20} /></span>
        <div className="text-[13px] font-semibold text-ink">Drop site photos here</div>
        <div className="mt-0.5 text-[11px] text-muted">JPG / PNG · geo-tagged at capture · up to 12</div>
        <div className="mt-3 flex gap-2">
          <button onClick={() => fileRef.current?.click()} className="btn-ghost px-3 py-1.5 text-[12px]"><Icon name="download" size={14} /> Choose files</button>
          <button onClick={() => camRef.current?.click()} className="btn-primary px-3 py-1.5 text-[12px]"><Icon name="mappin" size={14} /> Capture</button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
        {/* capture attr opens the camera on mobile */}
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => add(e.target.files)} />
      </div>

      {photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((p) => (
            <div key={p.url} className="group relative aspect-square overflow-hidden rounded-lg ring-1 ring-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
              <button onClick={() => remove(p.url)} className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-slate-900/70 text-white opacity-0 transition-opacity group-hover:opacity-100" aria-label="Remove">
                <Icon name="close" size={12} />
              </button>
              <span className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-900/70 to-transparent px-1.5 py-1 text-[9px] font-medium text-white">📍 geo-tagged</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
