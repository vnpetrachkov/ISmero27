interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-6 h-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Split shield: attacker (red) left vs defender (emerald) right */}
      <path
        d="M14 2.5L4.5 6.3V13.4C4.5 19.2 8.5 24.3 14 25.8V2.5Z"
        fill="#ef4444"
        fillOpacity="0.92"
      />
      <path
        d="M14 2.5L23.5 6.3V13.4C23.5 19.2 19.5 24.3 14 25.8V2.5Z"
        fill="#10b981"
        fillOpacity="0.92"
      />
      <path d="M14 2.5V25.8" className="stroke-white dark:stroke-[#0f172a]" strokeWidth="1.75" />
      <path
        d="M14 2.5L4.5 6.3V13.4C4.5 19.2 8.5 24.3 14 25.8C19.5 24.3 23.5 19.2 23.5 13.4V6.3L14 2.5Z"
        className="stroke-slate-900/20 dark:stroke-slate-200/35"
        strokeWidth="1"
      />
    </svg>
  );
}
