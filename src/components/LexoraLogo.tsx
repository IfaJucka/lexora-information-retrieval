interface LexoraLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export function LexoraLogo({
  size = 'md',
  showTagline = false,
  className = '',
}: LexoraLogoProps) {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;
  const wordSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-3xl'
        : 'text-[1.45rem]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          className="fill-[#542C2A] dark:fill-[#7D3B38]"
        />
        <rect
          x="0.75"
          y="0.75"
          width="34.5"
          height="34.5"
          rx="7.25"
          stroke="rgba(255,252,246,0.14)"
          strokeWidth="1.5"
        />
        {/* Open book pages */}
        <path
          d="M9 11.2C9 10.2611 9.76112 9.5 10.7 9.5H16.2C17.1941 9.5 18 10.3059 18 11.3V26C18 25.0059 17.1941 24.2 16.2 24.2H10.7C9.76112 24.2 9 23.4389 9 22.5V11.2Z"
          stroke="#FFFCF6"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        <path
          d="M27 11.2C27 10.2611 26.2389 9.5 25.3 9.5H19.8C18.8059 9.5 18 10.3059 18 11.3V26C18 25.0059 18.8059 24.2 19.8 24.2H25.3C26.2389 24.2 27 23.4389 27 22.5V11.2Z"
          stroke="#FFFCF6"
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        {/* Subtle magnifier lens resting on the right page */}
        <circle cx="22.8" cy="15.8" r="2.4" stroke="#E8C2B0" strokeWidth="1.45" />
        <path
          d="M24.6 17.6L26.7 19.7"
          stroke="#E8C2B0"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold tracking-[-0.02em] text-maroon ${wordSize}`}
        >
          Lexora
        </span>
        {showTagline && (
          <span className="mt-1 text-[0.7rem] font-medium tracking-[0.06em] uppercase text-muted">
            Discover Knowledge Differently.
          </span>
        )}
      </span>
    </span>
  );
}
