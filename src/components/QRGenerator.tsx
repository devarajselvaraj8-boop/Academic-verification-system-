/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';

interface QRGeneratorProps {
  value: string;
  size?: number;
  className?: string;
}

export default function QRGenerator({ value, size = 120, className = "" }: QRGeneratorProps) {
  // Generate a deterministic grid based on the hash of the verification ID string
  const qrGrid = useMemo(() => {
    // Basic polynomial generator to make a simulated, realistic QR matrix
    const matrixSize = 21; // 21x21 standard QR grid
    const matrix: boolean[][] = Array(matrixSize).fill(null).map(() => Array(matrixSize).fill(false));

    // Calculate simple hash
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = value.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Helper to set standard QR alignment patterns (three outer corners)
    const setFinderPattern = (row: number, col: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (row + r < matrixSize && col + c < matrixSize) {
            matrix[row + r][col + c] = isBorder || isCenter;
          }
        }
      }
    };

    // Finder patterns: Top-Left, Top-Right, Bottom-Left
    setFinderPattern(0, 0);
    setFinderPattern(0, matrixSize - 7);
    setFinderPattern(matrixSize - 7, 0);

    // Timing patterns
    for (let i = 8; i < matrixSize - 8; i++) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    // Small alignment anchor for stability feel in bottom-right corner area
    matrix[15][15] = true;
    matrix[14][14] = true;
    matrix[16][16] = true;

    // Fill remaining cells using deterministic hashing
    for (let r = 0; r < matrixSize; r++) {
      for (let c = 0; c < matrixSize; c++) {
        // Skip finder, timing and bottom-right alignment zones
        const isFinderZone = 
          (r < 8 && c < 8) || 
          (r < 8 && c > matrixSize - 9) || 
          (r > matrixSize - 9 && c < 8);
        const isTimingZone = r === 6 || c === 6;

        if (!isFinderZone && !isTimingZone) {
          const randomVal = Math.sin(hash + (r * 31) + (c * 17)) * 10000;
          matrix[r][c] = (randomVal - Math.floor(randomVal)) > 0.45;
        }
      }
    }

    return { matrix, matrixSize };
  }, [value]);

  const { matrix, matrixSize } = qrGrid;
  const cellSize = size / matrixSize;

  return (
    <div id="qr-wrapper" className={`inline-flex flex-col items-center justify-center p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-sm ${className}`}>
      <svg
        id={`qr-${value}`}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="text-slate-900 overflow-visible"
        aria-label={`Security verification link QR code for: ${value}`}
      >
        {matrix.map((row, r) =>
          row.map((cell, c) => {
            if (!cell) return null;
            return (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.5} // slight overlap to remove visual micro-gaps
                height={cellSize + 0.5}
                fill="currentColor"
                rx={cellSize > 4 ? 0.5 : 0}
              />
            );
          })
        )}
      </svg>
      <div id="qr-serial" className="mt-1.5 font-mono text-[9px] tracking-wider text-slate-500 font-medium">
        SECURE PROOF: {value}
      </div>
    </div>
  );
}
