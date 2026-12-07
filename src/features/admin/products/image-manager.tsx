'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { uploadFiles } from '@/lib/api/client';
import { errorMessage } from '@/lib/api/errors';

export interface ImageItem { url: string; alt?: string | null; attributeValueId?: string | null }

export function ImageManager({ value, onChange, colors }: { value: ImageItem[]; onChange: (v: ImageItem[]) => void; colors: { id: string; value: string }[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const move = (i: number, d: -1 | 1) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x!);
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {value.map((img, i) => (
          <div key={img.url + i} className="space-y-1">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-md border bg-muted">
              <Image src={img.url} alt="" fill sizes="160px" className="object-cover" />
              {i === 0 && <span className="absolute left-1 top-1 rounded bg-background px-1 text-[10px]">Cover</span>}
              <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid size-6 place-items-center rounded bg-background disabled:opacity-40" aria-label="Move left"><ArrowLeft className="size-3" /></button>
                <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-6 place-items-center rounded bg-background text-destructive" aria-label="Remove image"><X className="size-3" /></button>
                <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid size-6 place-items-center rounded bg-background disabled:opacity-40" aria-label="Move right"><ArrowRight className="size-3" /></button>
              </div>
            </div>
            {colors.length > 0 && (
              <select aria-label="Image colour" className="h-7 w-full rounded border bg-background text-xs" value={img.attributeValueId ?? ''} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, attributeValueId: e.target.value || null } : x)))}>
                <option value="">All colours</option>
                {colors.map((c) => <option key={c.id} value={c.id}>{c.value}</option>)}
              </select>
            )}
          </div>
        ))}
        <button type="button" disabled={uploading} onClick={() => input.current?.click()} className="grid aspect-[4/5] place-items-center rounded-md border border-dashed text-xs text-muted-foreground hover:bg-muted/50">
          <span className="flex flex-col items-center gap-1"><ImagePlus className="size-5" />{uploading ? 'Uploading…' : 'Add images'}</span>
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (!files.length) return;
          setUploading(true);
          try {
            const uploaded = await uploadFiles(files);
            onChange([...value, ...uploaded.map((u) => ({ url: u.url, alt: null, attributeValueId: null }))]);
          } catch (err) {
            toast.error(errorMessage(err));
          } finally {
            setUploading(false);
          }
        }}
      />
      <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB each. The first image is the cover; tag images with a colour to show them when that colour is selected.</p>
    </div>
  );
}
