export function Logo({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="vg" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0%" stopColor="oklch(0.82 0.13 70)" />
          <stop offset="55%" stopColor="oklch(0.7 0.2 22)" />
          <stop offset="100%" stopColor="oklch(0.5 0.18 350)" />
        </linearGradient>
      </defs>
      <path
        d="M20 34c-7-5.4-13-10.6-13-17.2C7 11.4 11 8 15.4 8c2.7 0 4.6 1.3 5.6 3.1C22 9.3 23.9 8 26.6 8 31 8 35 11.4 35 16.8 35 23.4 27 28.6 20 34Z"
        fill="url(#vg)"
      />
    </svg>
  );
}
