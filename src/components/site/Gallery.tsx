'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Building, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import SoldRibbon from './SoldRibbon';

/** Main photo + thumbnails, with a full-screen viewer (keyboard & swipe friendly). */
export default function Gallery({ images, title, sold = false, soldRibbon = false }: { images: string[]; title: string; sold?: boolean; soldRibbon?: boolean }) {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const count = images.length;
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    const opener = openerRef.current;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [fullscreen, go]);

  if (count === 0) {
    return (
      <div className="relative overflow-hidden aspect-[16/10] rounded-[var(--radius)] bg-muted flex flex-col items-center justify-center text-muted-foreground">
        <Building className="w-12 h-12 mb-2" />
        <span className="text-sm">Fotos em breve</span>
        {soldRibbon && <SoldRibbon size="lg" />}
      </div>
    );
  }

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => setTouchX(e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      setTouchX(null);
    },
  };

  const arrows = (big = false) =>
    count > 1 && (
      <>
        <button
          type="button"
          onClick={() => go(-1)}
          className={`absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 text-white hover:bg-black/70 ${big ? 'p-3' : 'p-2.5'}`}
          aria-label="Foto anterior"
        >
          <ChevronLeft className={big ? 'w-6 h-6' : 'w-5 h-5'} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 text-white hover:bg-black/70 ${big ? 'p-3' : 'p-2.5'}`}
          aria-label="Próxima foto"
        >
          <ChevronRight className={big ? 'w-6 h-6' : 'w-5 h-5'} />
        </button>
      </>
    );

  return (
    <div className="min-w-0 space-y-3">
      <div className="relative aspect-[16/10] rounded-[var(--radius)] overflow-hidden bg-muted group" {...swipe}>
        <Image
          src={images[index]}
          alt={`${title} - foto ${index + 1} de ${count}`}
          fill
          preload={index === 0}
          loading={index === 0 ? "eager" : undefined}
          sizes="(max-width: 1024px) 100vw, 66vw"
          className={`object-cover ${sold ? 'grayscale' : ''}`}
        />
        {soldRibbon && <SoldRibbon size="lg" />}
        {arrows()}
        <button
          ref={openerRef}
          type="button"
          onClick={() => setFullscreen(true)}
          aria-label={`Ver fotos em tela cheia (foto ${index + 1} de ${count})`}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 min-h-11 rounded-full bg-black/60 text-white text-sm font-medium px-4 hover:bg-black/80 tabular-nums"
        >
          <Expand className="w-4 h-4" /> {index + 1}/{count}
        </button>
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 snap-x" role="tablist" aria-label="Fotos">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Ver foto ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`relative h-16 w-24 md:h-20 md:w-28 shrink-0 snap-start rounded-[calc(var(--radius)*0.6)] overflow-hidden border-2 transition-opacity ${i === index ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}
            >
              <Image src={src} alt="" fill sizes="112px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col" role="dialog" aria-modal="true" aria-label="Fotos em tela cheia">
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm">
              {index + 1} / {count}
            </span>
            <button ref={closeRef} type="button" onClick={() => setFullscreen(false)} className="p-2.5 rounded-full hover:bg-white/10" aria-label="Fechar">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="relative flex-1" {...swipe}>
            <Image src={images[index]} alt={`${title} - foto ${index + 1}`} fill sizes="100vw" className="object-contain" />
            {arrows(true)}
          </div>
        </div>
      )}
    </div>
  );
}
