'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { CldUploadWidget } from 'next-cloudinary';
import { ArrowLeft, ArrowRight, ImagePlus, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type UploadResult = { info?: unknown };

// The Cloudinary widget throws when the cloud name is missing; show a hint instead of crashing the page.
const cloudinaryReady = !!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
let warned = false;
function NotConfigured() {
  useEffect(() => {
    if (warned) return;
    warned = true;
    console.warn(
      'Upload de imagens desativado: defina NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME e NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET no .env.',
    );
  }, []);
  return (
    <p className="text-sm text-amber-800 dark:text-amber-200 border border-dashed border-amber-400/40 rounded-lg p-4">
      Envio de fotos ainda não está ativado. Fale com o suporte.
    </p>
  );
}

function urlFrom(result: UploadResult) {
  const info = result.info;
  if (info && typeof info === 'object' && 'secure_url' in info) {
    return String((info as { secure_url: string }).secure_url);
  }
  return null;
}

/** One image (logo, banner…). Empty string means "no image". */
export function SingleImageUpload({
  value,
  onChange,
  label = 'Enviar imagem',
  aspect = 'aspect-video',
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  aspect?: string;
}) {
  if (value) {
    return (
      <div className={`relative w-full max-w-xs ${aspect} rounded-lg overflow-hidden border border-border group bg-foreground/5`}>
        <Image src={value} alt="" fill sizes="320px" className="object-contain" />
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute top-1 right-1 bg-black/70 rounded-full p-2.5 md:p-1.5 text-white opacity-90 hover:opacity-100"
          aria-label="Remover imagem"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }
  if (!cloudinaryReady) return <NotConfigured />;
  return (
    <CldUploadWidget
      uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
      onSuccess={(result) => {
        const url = urlFrom(result);
        if (url) onChange(url);
      }}
    >
      {({ open }) => (
        <Button
          type="button"
          variant="outline"
          onClick={() => open()}
          className={`w-full max-w-xs ${aspect} h-auto md:h-auto flex flex-col items-center justify-center gap-2 border-dashed bg-foreground/5 hover:bg-foreground/10 border-foreground/20`}
        >
          <ImagePlus className="w-6 h-6 text-foreground/70" aria-hidden="true" />
          <span className="text-sm text-foreground/80">{label}</span>
        </Button>
      )}
    </CldUploadWidget>
  );
}

/**
 * Cover photo + gallery. The first photo is the cover (stored in `image`), the
 * rest go to `images`. Photos can be reordered and the cover changed.
 */
export function GalleryUpload({
  cover,
  images,
  onChange,
}: {
  cover: string;
  images: string[];
  onChange: (next: { cover: string; images: string[] }) => void;
}) {
  const all = [cover, ...images].filter(Boolean);
  // onSuccess fires once per uploaded file, possibly before React re-renders,
  // so keep the freshest list in a ref instead of relying on the closure.
  const pending = useRef<string[]>(all);

  const set = (list: string[]) => onChange({ cover: list[0] ?? '', images: list.slice(1) });

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= all.length) return;
    const next = [...all];
    [next[index], next[target]] = [next[target], next[index]];
    set(next);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {all.map((url, i) => (
          <div key={`${url}-${i}`} className="relative aspect-[4/3] rounded-lg overflow-hidden border border-border group bg-foreground/5">
            <Image src={url} alt={`Foto ${i + 1}`} fill sizes="(min-width: 768px) 200px, 50vw" loading={i === 0 ? "eager" : "lazy"} className="object-cover" />
            {i === 0 && (
              <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                Capa
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 p-1.5 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="p-2 md:p-1 rounded bg-black/60 text-white disabled:opacity-30" aria-label="Mover para a esquerda">
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === all.length - 1} className="p-2 md:p-1 rounded bg-black/60 text-white disabled:opacity-30" aria-label="Mover para a direita">
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => set([url, ...all.filter((_, j) => j !== i)])}
                    className="p-2 md:p-1 rounded bg-black/60 text-white"
                    aria-label="Usar como capa"
                    title="Usar como capa"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button type="button" onClick={() => set(all.filter((_, j) => j !== i))} className="p-2 md:p-1 rounded bg-red-500/80 text-foreground" aria-label="Remover foto">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {cloudinaryReady && (
        <CldUploadWidget
          uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
          options={{ multiple: true, maxFiles: 30 }}
          onSuccess={(result) => {
            const url = urlFrom(result);
            if (!url) return;
            pending.current = [...pending.current, url];
            set(pending.current);
          }}
        >
          {({ open }) => (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                pending.current = all;
                open();
              }}
              className="aspect-[4/3] h-auto md:h-auto flex flex-col items-center justify-center gap-2 border-dashed bg-foreground/5 hover:bg-foreground/10 border-foreground/20"
            >
              <ImagePlus className="w-6 h-6 text-foreground/70" aria-hidden="true" />
              <span className="text-sm text-foreground/80">Adicionar fotos</span>
            </Button>
          )}
        </CldUploadWidget>
        )}
      </div>
      {!cloudinaryReady && <NotConfigured />}
      <p className="text-xs text-foreground/70">
        A primeira foto é a capa. Use as setas para ordenar e a estrela para escolher a capa.
      </p>
    </div>
  );
}
