'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ShareButtonProps {
  /** Public URL to share, absolute or relative to the current site. */
  url: string;
  title: string;
  label?: string;
}

export default function ShareButton({ url: path, title, label = 'Enviar link para cliente' }: ShareButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [failedUrl, setFailedUrl] = useState('');

  const handleShare = async () => {
    const url = new URL(path, window.location.origin).href;
    // Phones/tablets: open the native share sheet (WhatsApp, e-mail…). Desktop: copy the
    // link — macOS Safari supports navigator.share, but its sheet has no "Copy" option.
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus('copied');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (err) {
      console.error('Falha ao copiar link:', err);
      setFailedUrl(url);
      setStatus('error');
    }
  };

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={handleShare}
        className={`w-full ${status === 'copied' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20' : 'border-border bg-foreground/5 text-foreground hover:bg-foreground/10'}`}
      >
        {status === 'copied' ? (
          <>
            <Check className="w-4 h-4" aria-hidden="true" />
            Link copiado
          </>
        ) : (
          <>
            <Share2 className="w-4 h-4" aria-hidden="true" />
            {label}
          </>
        )}
      </Button>
      <p className="sr-only" aria-live="polite">
        {status === 'copied' ? 'Link copiado para a área de transferência.' : ''}
      </p>
      {status === 'error' && (
        <p role="alert" className="mt-2 text-xs text-foreground/70 break-all">
          Não foi possível copiar. Copie o link: {failedUrl}
        </p>
      )}
    </div>
  );
}
