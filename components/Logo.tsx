export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dk-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f585a7" />
          <stop offset="100%" stopColor="#d13f72" />
        </linearGradient>
        <linearGradient id="dk-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2d39b" />
          <stop offset="100%" stopColor="#d9a64e" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="#fff0f4" />
      {/* steam hearts */}
      <path
        d="M32 15.5c-1.1-1.9-4.2-1.5-4.2 1 0 2 2.6 3.6 4.2 4.9 1.6-1.3 4.2-2.9 4.2-4.9 0-2.5-3.1-2.9-4.2-1z"
        fill="url(#dk-g)"
      />
      <path d="M22.5 19c1.2 1.3 1.2 2.7 0 4M41.5 19c-1.2 1.3-1.2 2.7 0 4" stroke="#f585a7" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {/* cloche dome */}
      <path d="M13 41c0-10.5 8.5-17 19-17s19 6.5 19 17z" fill="url(#dk-g)" />
      <path d="M19 37c1.2-5 5-8.6 10-9.6" stroke="#fff" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="32" cy="23.2" r="2.4" fill="url(#dk-gold)" />
      {/* platter */}
      <rect x="9" y="41" width="46" height="4.2" rx="2.1" fill="url(#dk-gold)" />
      <path d="M17 48.5h30" stroke="#e8b6c8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const mark = size === "lg" ? "h-16 w-16" : size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const text = size === "lg" ? "text-4xl" : size === "sm" ? "text-2xl" : "text-[1.7rem]";
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={mark} />
      <span className="flex flex-col leading-none">
        <span className={`font-script ${text} text-blush-600`}>Dastarkhwan</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-mauve-500">
          <span className="font-urdu" dir="rtl" lang="ur">دسترخوان</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold tracking-wide">recipe diary</span>
        </span>
      </span>
    </span>
  );
}
