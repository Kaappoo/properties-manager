'use client';

import { useState } from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ShareButtonProps {
  propertyId: string;
}

export default function ShareButton({ propertyId }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/imovel/${propertyId}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Falha ao copiar link:', err);
    }
  };

  return (
    <Button
      onClick={handleShare}
      className={`w-full py-6 rounded-2xl font-semibold border transition-all flex items-center justify-center gap-2 shadow-xl ${
        copied
          ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5'
          : 'bg-white/5 hover:bg-white/10 text-white border-white/10 hover:border-white/20'
      }`}
    >
      {copied ? (
        <>
          <Check className="w-5 h-5 animate-in zoom-in duration-200" />
          Link Copiado!
        </>
      ) : (
        <>
          <Share2 className="w-5 h-5" />
          Gerar Link p/ Cliente
        </>
      )}
    </Button>
  );
}
