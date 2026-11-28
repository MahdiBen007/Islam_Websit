import {
  Cpu,
  GraduationCap,
  Palette,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
  Video,
} from 'lucide-react';
import type { EventIconKey } from '@/types/domain';

export const EVENT_ICON_OPTIONS: Array<{
  key: EventIconKey;
  labelAr: string;
  labelEn: string;
}> = [
  { key: 'sparkles', labelAr: 'فعالية عامة', labelEn: 'General' },
  { key: 'code', labelAr: 'برمجة', labelEn: 'Coding' },
  { key: 'cpu', labelAr: 'ذكاء اصطناعي', labelEn: 'AI & Tech' },
  { key: 'palette', labelAr: 'تصميم', labelEn: 'Design' },
  { key: 'video', labelAr: 'محتوى مرئي', labelEn: 'Media' },
  { key: 'rocket', labelAr: 'ريادة أعمال', labelEn: 'Startup' },
  { key: 'graduation', labelAr: 'ورشة علمية', labelEn: 'Academic' },
  { key: 'trophy', labelAr: 'مسابقة / هاكاثون', labelEn: 'Hackathon' },
];

const ICON_MAP = {
  sparkles: Sparkles,
  code: Terminal,
  cpu: Cpu,
  palette: Palette,
  video: Video,
  rocket: Rocket,
  graduation: GraduationCap,
  trophy: Trophy,
} as const;

interface EventAvatarProps {
  icon?: EventIconKey;
  logoDataUrl?: string | null;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function EventAvatar({
  icon = 'sparkles',
  logoDataUrl,
  title = 'Event',
  size = 'md',
  className = '',
}: EventAvatarProps) {
  const sizeClass =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const iconSize =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  if (logoDataUrl) {
    return (
      <div
        className={`${sizeClass} rounded-lg bg-white border border-[#C5D8EE] p-0.5 flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      >
        <img src={logoDataUrl} alt={title} className="w-full h-full object-contain rounded-md" />
      </div>
    );
  }

  const IconComponent = ICON_MAP[icon] ?? Sparkles;

  return (
    <div
      className={`${sizeClass} rounded-lg bg-gradient-to-br from-[#12365C] to-[#1769B5] text-[#F5C928] flex items-center justify-center shrink-0 shadow-2xs ${className}`}
      aria-hidden="true"
    >
      <IconComponent className={iconSize} />
    </div>
  );
}
