import { getInitials } from '@/lib/utils';

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-xl',
  xl: 'w-20 h-20 text-2xl',
};

export default function Avatar({
  name,
  size = 'md',
  className = '',
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <div
      className={`${sizes[size]} rounded-full bg-brand-subtle text-brand font-semibold flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      {getInitials(name || '?')}
    </div>
  );
}
