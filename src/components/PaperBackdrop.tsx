import React from 'react';
import { AbsoluteFill } from 'remotion';
import { THEME } from '../styles/theme';

export const PaperBackdrop: React.FC<{
  children?: React.ReactNode;
  showLedgerGrid?: boolean;
}> = ({ children, showLedgerGrid = true }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.paperBg,
        overflow: 'hidden',
      }}
    >
      {showLedgerGrid && (
        <svg
          width="1920"
          height="1080"
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <defs>
            <pattern
              id="ledgerGrid"
              width="64"
              height="64"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 64 0 L 0 0 0 64"
                fill="none"
                stroke={THEME.ledgerLine}
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="1920" height="1080" fill="url(#ledgerGrid)" />
        </svg>
      )}

      {/* Warm paper vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, rgba(242,231,211,0) 55%, rgba(92,68,42,0.22) 100%)',
          pointerEvents: 'none',
        }}
      />

      {children}
    </AbsoluteFill>
  );
};
