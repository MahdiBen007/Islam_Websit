import type { DigitalProductPresetKey } from '@/types/domain';

interface ProductLogoProps {
  productKey: DigitalProductPresetKey;
  size?: 'sm' | 'md';
}

export function ProductLogo({ productKey, size = 'sm' }: ProductLogoProps) {
  const boxClass = size === 'md' ? 'w-6 h-6' : 'w-4 h-4';

  switch (productKey) {
    case 'canva_pro':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-gradient-to-br from-[#00C4CC] to-[#7D2AE8] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c2.95 0 5.6-1.28 7.43-3.31a1 1 0 0 0-1.48-1.34A7.96 7.96 0 0 1 12 20c-4.41 0-8-3.59-8-8s3.59-8 8-8c2.36 0 4.48 1.03 5.95 2.66a1 1 0 1 0 1.48-1.34A9.96 9.96 0 0 0 12 2zm3.2 12.6a3.8 3.8 0 1 1-1.15-5.64 1 1 0 1 0 .9-1.78 5.8 5.8 0 1 0 1.75 8.6 1 1 0 1 0-1.5-1.18z" />
          </svg>
        </span>
      );

    case 'capcut_pro':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#111827] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 7l14 10" />
            <path d="M5 17L19 7" />
            <rect x="3" y="5" width="18" height="14" rx="2" />
          </svg>
        </span>
      );

    case 'chatgpt_plus':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#10A37F] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3a4.5 4.5 0 0 1 3.9 2.25l3.1 5.37a4.5 4.5 0 0 1 0 4.5l-3.1 5.37A4.5 4.5 0 0 1 12 22.74" />
            <path d="M12 21a4.5 4.5 0 0 1-3.9-2.25L5 13.38a4.5 4.5 0 0 1 0-4.5L8.1 3.5A4.5 4.5 0 0 1 12 1.26" />
            <circle cx="12" cy="12" r="2.2" />
          </svg>
        </span>
      );

    case 'gemini_pro':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M12 2c.6 5.1 4.9 9.4 10 10-5.1.6-9.4 4.9-10 10-.6-5.1-4.9-9.4-10-10 5.1-.6 9.4-4.9 10-10z" />
          </svg>
        </span>
      );

    case 'snap_plus':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#FFFC00] text-[#111827] border border-amber-300 shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M12 3c-2.9 0-5 2.1-5 5.1v1.4c-.6.2-1.2.4-1.3.9-.1.5.5.8 1 .9.1.9-.6 2.1-1.9 2.8-.4.2-.6.6-.4 1 .2.5.9.7 1.7.8.3.1.5.4.6.8.1.4.4.7.9.6.8-.1 1.6-.4 2.4-.4.9 0 1.4.8 2 .8s1.1-.8 2-.8c.8 0 1.6.3 2.4.4.5.1.8-.2.9-.6.1-.4.3-.7.6-.8.8-.1 1.5-.3 1.7-.8.2-.4 0-.8-.4-1-1.3-.7-2-1.9-1.9-2.8.5-.1 1.1-.4 1-.9-.1-.5-.7-.7-1.3-.9V8.1C17 5.1 14.9 3 12 3z" />
          </svg>
        </span>
      );

    case 'duolingo_super':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#58CC02] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M12 4c-4.2 0-7.5 2.8-7.5 7.5 0 3.7 2.8 7.5 7.5 8.5 4.7-1 7.5-4.8 7.5-8.5C19.5 6.8 16.2 4 12 4zm-3 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-3 5.3c-.9 0-1.8-.8-1.8-1.5h3.6c0 .7-.9 1.5-1.8 1.5z" />
          </svg>
        </span>
      );

    case 'spotify':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#1DB954] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round">
            <path d="M6 9.5c4-1.2 8.5-.9 12 .9" />
            <path d="M7.2 13c3.3-.9 7-.6 9.8.8" />
            <path d="M8.5 16.3c2.5-.6 5.2-.4 7.3.6" />
          </svg>
        </span>
      );

    case 'youtube_premium':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#FF0000] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M10 8.5v7l6-3.5-6-3.5z" />
          </svg>
        </span>
      );

    case 'adobe_cc':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#FF0000] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M14.2 4H20v16l-5.8-16zM9.8 4H4v16l5.8-16zM12 10.2l3.4 9.8h-2.3l-1-3h-2.4L12 10.2z" />
          </svg>
        </span>
      );

    case 'perplexity_pro':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#1FB8CD] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18M5 8l7 4 7-4M5 16l7-4 7 4M5 8v8M19 8v8" />
          </svg>
        </span>
      );

    case 'claude_pro':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#D97757] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-none stroke-current" strokeWidth="2.1" strokeLinecap="round">
            <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
          </svg>
        </span>
      );

    case 'cursor_pro':
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-[#18181B] text-white shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-current">
            <path d="M5 3l14 9-6.2 1.8L10.5 20 5 3z" />
          </svg>
        </span>
      );

    case 'custom':
    default:
      return (
        <span
          className={`${boxClass} inline-flex items-center justify-center rounded bg-gradient-to-br from-[#12365C] to-[#1769B5] text-[#F5C928] shrink-0 shadow-2xs`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="w-3/4 h-3/4 fill-none stroke-current" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
        </span>
      );
  }
}
