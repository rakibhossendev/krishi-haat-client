import { cn } from "@/lib/utils"

interface HeroIllustrationProps {
  className?: string
}

/** Original farm-landscape artwork for the hero (cream/green/yellow palette). */
export function HeroIllustration({ className }: HeroIllustrationProps) {
  return (
    <svg
      viewBox="0 0 640 480"
      className={cn("block aspect-[4/3] w-full", className)}
      role="img"
      aria-label="Illustration of rolling farm fields at sunrise"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EAF3E3" />
          <stop offset="100%" stopColor="#F7F4EA" />
        </linearGradient>
      </defs>

      <rect width="640" height="480" fill="url(#hero-sky)" />

      {/* Sun */}
      <circle cx="488" cy="112" r="76" fill="#F5C518" opacity="0.16" />
      <circle cx="488" cy="112" r="46" fill="#F5C518" />

      {/* Birds */}
      <g
        stroke="#1A1F1C"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      >
        <path d="M104 116 q11 -11 22 0 q11 -11 22 0" />
        <path d="M172 86 q8 -8 16 0 q8 -8 16 0" />
      </g>

      {/* Hills */}
      <path
        d="M0 252 C 120 214 244 228 360 248 C 476 268 560 238 640 224 L640 480 L0 480 Z"
        fill="#8FB996"
      />
      <path
        d="M0 314 C 140 280 300 302 430 318 C 520 329 592 314 640 304 L640 480 L0 480 Z"
        fill="#4CA455"
      />

      {/* Trees on the back hill */}
      <g fill="#2E8B47">
        <circle cx="304" cy="230" r="9" />
        <rect x="302" y="236" width="4" height="10" fill="#1F6B3A" />
        <circle cx="562" cy="230" r="8" />
        <rect x="560" y="235" width="4" height="9" fill="#1F6B3A" />
      </g>

      {/* Farmhouse */}
      <ellipse cx="146" cy="300" rx="46" ry="9" fill="#4CA455" opacity="0.6" />
      <rect x="118" y="264" width="56" height="36" rx="4" fill="#F7F4EA" />
      <path d="M108 268 L146 240 L184 268 Z" fill="#17803C" />
      <rect
        x="139"
        y="278"
        width="16"
        height="22"
        rx="3"
        fill="#17803C"
        opacity="0.85"
      />
      <rect x="126" y="274" width="10" height="10" rx="2" fill="#8FB996" />

      {/* Front field */}
      <path
        d="M0 380 C 160 355 340 375 500 385 C 560 389 610 383 640 378 L640 480 L0 480 Z"
        fill="#17803C"
      />

      {/* Crop rows */}
      <g fill="none" strokeLinecap="round">
        <path
          d="M-20 404 C 130 384 350 398 660 412"
          stroke="#4CA455"
          strokeWidth="6"
          opacity="0.75"
        />
        <path
          d="M-20 432 C 140 408 360 424 660 440"
          stroke="#8FB996"
          strokeWidth="7"
          opacity="0.55"
        />
        <path
          d="M-20 462 C 150 440 370 456 660 470"
          stroke="#E8F2E2"
          strokeWidth="6"
          opacity="0.4"
        />
      </g>
    </svg>
  )
}
