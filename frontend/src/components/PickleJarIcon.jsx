export default function PickleJarIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Jar Lid */}
      <rect
        x="8"
        y="3"
        width="16"
        height="4.5"
        rx="1.5"
        fill="#D4A64A"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Jar Neck */}
      <path
        d="M9.5 7.5H22.5V9.5C22.5 10.1 24.5 11.4 24.5 13.5V25C24.5 27.2 22.7 29 20.5 29H11.5C9.3 29 7.5 27.2 7.5 25V13.5C7.5 11.4 9.5 10.1 9.5 9.5V7.5Z"
        fill="#FFF8E7"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {/* Pickle Fill */}
      <path
        d="M9.5 16.5H22.5V24.5C22.5 25.9 21.4 27 20 27H12C10.6 27 9.5 25.9 9.5 24.5V16.5Z"
        fill="#822B21"
      />
      {/* Spice & Label Band */}
      <rect x="10.5" y="18.5" width="11" height="4.5" rx="1" fill="#D4A64A" />
      <circle cx="13" cy="14" r="1.1" fill="#D4A64A" />
      <circle cx="18.5" cy="14.5" r="0.9" fill="#641E16" />
    </svg>
  );
}
