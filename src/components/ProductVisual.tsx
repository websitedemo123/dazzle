import { useState } from 'react';
import { Laptop, Smartphone, Watch, Headphones, Tv, Tablet, Speaker, Glasses } from 'lucide-react';
import type { ProductVisualVariant } from '../types/store';

interface ProductVisualProps {
  variant: ProductVisualVariant;
  imageSrc?: string;
  alt: string;
  className?: string;
}

function SvgHardwareArt({ variant }: { variant: ProductVisualVariant }) {
  switch (variant) {
    case 'smart_tv_svg':
      return (
        <svg viewBox="0 0 280 220" className="w-full h-full max-w-[210px] max-h-[170px]" aria-hidden="true">
          <defs>
            <linearGradient id="tvScreenGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="42%" stopColor="#1D4ED8" />
              <stop offset="72%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect x="18" y="24" width="244" height="148" rx="6" fill="#0B0F19" />
          <rect x="23" y="29" width="234" height="138" rx="3" fill="url(#tvScreenGrad)" />
          <path d="M55 150 C95 75, 145 95, 185 45 C205 90, 225 110, 248 152 Z" fill="#FFFFFF" fillOpacity="0.16" />
          <circle cx="195" cy="72" r="24" fill="#FDBA74" fillOpacity="0.5" />
          <rect x="132" y="172" width="16" height="18" fill="#1E293B" />
          <path d="M88 192 L192 192 L182 186 L98 186 Z" fill="#334155" />
          <rect x="28" y="154" width="44" height="8" rx="2" fill="#000000" fillOpacity="0.45" />
        </svg>
      );
    case 'party_speaker_svg':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full max-w-[180px] max-h-[180px]" aria-hidden="true">
          <defs>
            <linearGradient id="ringGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F97316" />
              <stop offset="50%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          <rect x="68" y="22" width="104" height="192" rx="18" fill="#18181B" />
          <rect x="75" y="30" width="90" height="176" rx="14" fill="#27272A" />
          <circle cx="120" cy="78" r="32" fill="#111827" stroke="url(#ringGlow)" strokeWidth="5" />
          <circle cx="120" cy="78" r="14" fill="#3F3F46" />
          <circle cx="120" cy="154" r="34" fill="#111827" stroke="url(#ringGlow)" strokeWidth="5" />
          <circle cx="120" cy="154" r="15" fill="#3F3F46" />
          <rect x="102" y="24" width="36" height="5" rx="2.5" fill="#F97316" />
          <circle cx="72" cy="204" r="7" fill="#09090B" />
          <circle cx="168" cy="204" r="7" fill="#09090B" />
        </svg>
      );
    case 'tablet_svg':
      return (
        <svg viewBox="0 0 260 220" className="w-full h-full max-w-[200px] max-h-[170px]" aria-hidden="true">
          <defs>
            <linearGradient id="tabScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#0D9488" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </linearGradient>
          </defs>
          <rect x="26" y="34" width="190" height="142" rx="12" fill="#1E293B" />
          <rect x="33" y="41" width="176" height="128" rx="8" fill="url(#tabScreen)" />
          <path d="M33 145 Q95 90 155 125 T209 85 L209 169 L33 169 Z" fill="#FFFFFF" fillOpacity="0.18" />
          <rect x="226" y="54" width="9" height="114" rx="4.5" fill="#334155" />
          <path d="M226 54 L230.5 40 L235 54 Z" fill="#94A3B8" />
        </svg>
      );
    case 'earbuds_svg':
      return (
        <svg viewBox="0 0 240 240" className="w-full h-full max-w-[180px] max-h-[180px]" aria-hidden="true">
          <rect x="58" y="96" width="124" height="104" rx="34" fill="#18181B" />
          <path d="M58 128 Q120 140 182 128" stroke="#3F3F46" strokeWidth="2.5" fill="none" />
          <circle cx="120" cy="148" r="3" fill="#22C55E" />
          <ellipse cx="92" cy="76" rx="18" ry="22" fill="#27272A" />
          <rect x="86" y="88" width="12" height="32" rx="6" fill="#3F3F46" />
          <ellipse cx="148" cy="76" rx="18" ry="22" fill="#27272A" />
          <rect x="142" y="88" width="12" height="32" rx="6" fill="#3F3F46" />
          <circle cx="88" cy="74" r="6" fill="#09090B" />
          <circle cx="152" cy="74" r="6" fill="#09090B" />
        </svg>
      );
    case 'smart_glasses_svg':
      return (
        <svg viewBox="0 0 260 200" className="w-full h-full max-w-[200px] max-h-[150px]" aria-hidden="true">
          <path d="M28 84 L54 66 L190 66" stroke="#18181B" strokeWidth="7" strokeLinecap="round" fill="none" />
          <rect x="44" y="76" width="76" height="54" rx="14" fill="#111827" stroke="#27272A" strokeWidth="5" />
          <rect x="140" y="76" width="76" height="54" rx="14" fill="#111827" stroke="#27272A" strokeWidth="5" />
          <path d="M120 92 Q130 86 140 92" stroke="#18181B" strokeWidth="6" fill="none" />
          <circle cx="54" cy="86" r="3.5" fill="#38BDF8" />
          <path d="M54 88 L88 122" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
          <path d="M150 88 L184 122" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

function FallbackIcon({ variant }: { variant: ProductVisualVariant }) {
  const cls = 'w-12 h-12 text-[#8C7A5B]';
  switch (variant) {
    case 'gaming_laptop':
    case 'ultrabook':
      return <Laptop className={cls} />;
    case 'flagship_phone':
      return <Smartphone className={cls} />;
    case 'smart_watch':
      return <Watch className={cls} />;
    case 'wireless_audio':
    case 'earbuds_svg':
      return <Headphones className={cls} />;
    case 'smart_tv_svg':
      return <Tv className={cls} />;
    case 'tablet_svg':
      return <Tablet className={cls} />;
    case 'party_speaker_svg':
      return <Speaker className={cls} />;
    case 'smart_glasses_svg':
      return <Glasses className={cls} />;
  }
}

export function ProductVisual({ variant, imageSrc, alt, className = '' }: ProductVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgError = Boolean(imageSrc && failedSrc === imageSrc);

  if (imageSrc && !imgError) {
    return (
      <img
        key={imageSrc}
        src={imageSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(imageSrc)}
        className={`object-contain w-full h-full select-none ${className}`}
      />
    );
  }

  const hasSvg =
    variant === 'smart_tv_svg' ||
    variant === 'party_speaker_svg' ||
    variant === 'tablet_svg' ||
    variant === 'earbuds_svg' ||
    variant === 'smart_glasses_svg';

  if (hasSvg) {
    return (
      <div className={`w-full h-full flex items-center justify-center p-3 ${className}`}>
        <SvgHardwareArt variant={variant} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F5F2EB] to-[#EAE4D7] rounded-xl p-4 ${className}`}
    >
      <FallbackIcon variant={variant} />
      <span className="text-[11px] font-medium text-[#6B5D47] text-center line-clamp-1">{alt}</span>
    </div>
  );
}
