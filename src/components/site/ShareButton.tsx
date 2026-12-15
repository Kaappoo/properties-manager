'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

/**
 * Native share sheet on phones/tablets, copy link on desktop (macOS Safari supports
 * navigator.share, but its sheet has no "Copy" option).
 */
export default function ShareButton({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (window.matchMedia('(pointer: coarse)').matches && navigator.share) {
          try {
            await navigator.share({ title, url });
            return;
          } catch {
            /* user cancelled */
            return;
          }
        }
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[var(--radius)] border border-border font-medium hover:bg-muted transition-colors"
    >
      {copied ? <Check className="w-4 h-4 text-[#25D366]" /> : <Share2 className="w-4 h-4" />}
      {copied ? 'Link copiado!' : 'Compartilhar'}
    </button>
  );
}
