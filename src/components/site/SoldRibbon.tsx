/**
 * Diagonal "Vendido" band across the top-right corner of a property image.
 * The parent must be `relative overflow-hidden`.
 */
export default function SoldRibbon({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <span
        className={`absolute right-0 top-0 block origin-center translate-x-[29%] rotate-45 bg-red-600 text-center font-bold uppercase text-white shadow-lg ring-1 ring-white/30 ${
          lg ? 'w-64 translate-y-[110%] py-2 text-base tracking-[0.25em]' : 'w-48 translate-y-[90%] py-1.5 text-xs tracking-[0.2em]'
        }`}
      >
        Vendido
      </span>
    </div>
  );
}
