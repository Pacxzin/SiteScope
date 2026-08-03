/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 40 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block select-none ${className}`}
    >
      {/* 3x3 Grid of atomic design tokens.
          Rows:
            y=6:   x=6, x=20, x=34
            y=20:  x=6, x=20, x=34
            y=34:  x=6, x=20, x=34 (where x=34 is the extracted token)
      */}

      {/* Structural alignment blueprint lines - ultra thin */}
      <line
        x1="10"
        y1="10"
        x2="38"
        y2="38"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="2 2"
        className="opacity-20"
      />
      <circle
        cx="24"
        cy="24"
        r="14"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
        className="opacity-15"
      />

      {/* Row 1 */}
      <rect x="6" y="6" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="20" y="6" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="34" y="6" width="8" height="8" rx="1.5" fill="currentColor" />

      {/* Row 2 */}
      <rect x="6" y="20" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="20" y="20" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="34" y="20" width="8" height="8" rx="1.5" fill="currentColor" />

      {/* Row 3 */}
      <rect x="6" y="34" width="8" height="8" rx="1.5" fill="currentColor" />
      <rect x="20" y="34" width="8" height="8" rx="1.5" fill="currentColor" />

      {/* Extracted Token (Bottom Right, shifted down and right with an action indicator vector) */}
      {/* Vector path linking original grid center to extracted node */}
      <path
        d="M34 34L39 39"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* The actual extracted design system node (Token) */}
      <rect
        x="38"
        y="38"
        width="8"
        height="8"
        rx="2"
        fill="currentColor"
        className="animate-pulse"
      />
    </svg>
  );
};
