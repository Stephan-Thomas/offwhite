/**
 * Shared SVG icons rendered with currentColor (#9A0D1B).
 */
export function CloseIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function HeartIcon({ width = 16, height = 15, filled = false }) {
  return (
    <svg width={width} height={height} viewBox="0 0 20 18" fill="none" aria-hidden="true">
      <path
        d="M10 16.5C10 16.5 2 11.2 2 5.8C2 3.3 3.9 1.5 6.2 1.5C7.8 1.5 9.2 2.4 10 3.7C10.8 2.4 12.2 1.5 13.8 1.5C16.1 1.5 18 3.3 18 5.8C18 11.2 10 16.5 10 16.5Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill={filled ? 'currentColor' : 'none'}
      />
    </svg>
  );
}

export function ChevronIcon({ direction = 'right', size = 16 }) {
  const path = direction === 'left' ? 'M10 3L5 8L10 13' : 'M6 3L11 8L6 13';
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M14 14L18.5 18.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
