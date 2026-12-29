import { Link } from 'react-router-dom';
import { Monitor } from 'lucide-react';

interface CollegeCareLogoProps {
  size?: 'sm' | 'md' | 'lg';
  to?: string;
  className?: string;
}

export default function CollegeCareLogo({
  size = 'md',
  to = '/',
  className = '',
}: CollegeCareLogoProps) {
  const iconBox =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
        ? 'w-11 h-11 rounded-xl'
        : 'w-9 h-9 rounded-xl';

  const iconSize = size === 'sm' ? 17 : size === 'lg' ? 22 : 19;

  const textSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-2xl'
        : 'text-xl';

  const content = (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`${iconBox} bg-[#6D28D9] text-white inline-flex items-center justify-center shadow-sm shadow-purple-900/20 shrink-0`}
      >
        <Monitor size={iconSize} strokeWidth={2.2} />
      </span>
      <span className={`${textSize} font-bold tracking-tight text-[#4C1D95] leading-none`}>
        College <span className="text-[#6D28D9]">Care</span>
      </span>
    </span>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
