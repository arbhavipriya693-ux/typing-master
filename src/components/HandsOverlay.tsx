import React from 'react';
import { motion } from 'motion/react';
import { FingerType } from '../types';

interface HandsOverlayProps {
  activeFinger?: FingerType | null;
  activeKey?: string | null;
  targetOffset?: { x: number; y: number };
  isAnimatingPress?: boolean;
  isDemoPlaying?: boolean;
  handOpacity?: number;
}

export const HandsOverlay: React.FC<HandsOverlayProps> = ({
  activeFinger = null,
  targetOffset = { x: 0, y: 0 },
  isAnimatingPress = false,
  isDemoPlaying = false,
  handOpacity = 0.82,
}) => {
  // Compute finger transform based on active finger and offset
  const getFingerTransform = (finger: FingerType) => {
    if (activeFinger !== finger) {
      return { x: 0, y: 0, scale: 1 };
    }

    if (isDemoPlaying || isAnimatingPress) {
      return {
        x: targetOffset.x,
        y: targetOffset.y + 4, // slight dip into key
        scale: 0.96,
      };
    }

    // Subtle guide position during practice
    return {
      x: targetOffset.x * 0.85,
      y: targetOffset.y * 0.85,
      scale: 0.98,
    };
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none z-10 overflow-hidden flex items-end justify-center pb-2 select-none"
      style={{ opacity: handOpacity }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 920 380"
        className="w-full h-full max-w-4xl"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Natural Translucent Skin Gradient - Left Hand */}
          <linearGradient id="skinGradLeft" x1="280" y1="360" x2="260" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e2d2c1" stopOpacity="0.88" />
            <stop offset="60%" stopColor="#ebded0" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#f5ebe0" stopOpacity="0.9" />
          </linearGradient>

          {/* Natural Translucent Skin Gradient - Right Hand */}
          <linearGradient id="skinGradRight" x1="640" y1="360" x2="660" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e2d2c1" stopOpacity="0.88" />
            <stop offset="60%" stopColor="#ebded0" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#f5ebe0" stopOpacity="0.9" />
          </linearGradient>

          {/* Active Finger Accent Glow/Tint (Subtle natural warmth, NOT neon glowing) */}
          <linearGradient id="activeFingerGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d1e7dd" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#c5dfd4" stopOpacity="0.9" />
          </linearGradient>

          {/* Subtle natural shadow under fingers */}
          <filter id="handShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0f172a" floodOpacity="0.12" />
          </filter>
        </defs>

        {/* ========================================================= */}
        {/* LEFT HAND (Home row rest: Pinky=A, Ring=S, Middle=D, Index=F, Thumb=Space) */}
        {/* ========================================================= */}
        <g id="left-hand" filter="url(#handShadow)">
          {/* Left Wrist & Palm */}
          <path
            d="M 180 380 C 185 310, 195 260, 215 220 C 235 185, 290 185, 340 215 C 370 235, 380 275, 385 380 Z"
            fill="url(#skinGradLeft)"
            stroke="#d4c3b0"
            strokeWidth="1.5"
          />

          {/* Left Palm crease lines (natural anatomical detail) */}
          <path
            d="M 235 245 Q 275 255 315 235"
            stroke="#c8b5a0"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M 250 270 Q 290 280 330 260"
            stroke="#c8b5a0"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.5"
          />

          {/* Left Pinky (Resting on 'A' ~ x:225, y:145) */}
          <motion.g
            animate={getFingerTransform('left-pinky')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 205 210 C 205 180, 212 145, 222 125 C 228 112, 238 112, 242 125 C 248 145, 246 185, 240 215 Z"
              fill={activeFinger === 'left-pinky' ? 'url(#activeFingerGrad)' : 'url(#skinGradLeft)'}
              stroke={activeFinger === 'left-pinky' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'left-pinky' ? '2' : '1.5'}
            />
            {/* Knuckle & nail */}
            <ellipse cx="231" cy="122" rx="4.5" ry="3.5" fill="#fdfaf7" opacity="0.6" />
            <path d="M 224 148 Q 231 146 238 148" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Left Ring Finger (Resting on 'S' ~ x:265, y:135) */}
          <motion.g
            animate={getFingerTransform('left-ring')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 242 205 C 244 170, 252 135, 260 110 C 266 98, 276 98, 280 110 C 286 135, 284 175, 276 205 Z"
              fill={activeFinger === 'left-ring' ? 'url(#activeFingerGrad)' : 'url(#skinGradLeft)'}
              stroke={activeFinger === 'left-ring' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'left-ring' ? '2' : '1.5'}
            />
            <ellipse cx="270" cy="107" rx="5" ry="3.5" fill="#fdfaf7" opacity="0.6" />
            <path d="M 262 138 Q 270 136 278 138" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Left Middle Finger (Resting on 'D' ~ x:305, y:125) */}
          <motion.g
            animate={getFingerTransform('left-middle')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 280 200 C 283 160, 292 120, 302 98 C 308 86, 320 86, 324 98 C 330 120, 326 165, 318 200 Z"
              fill={activeFinger === 'left-middle' ? 'url(#activeFingerGrad)' : 'url(#skinGradLeft)'}
              stroke={activeFinger === 'left-middle' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'left-middle' ? '2' : '1.5'}
            />
            <ellipse cx="313" cy="95" rx="5" ry="4" fill="#fdfaf7" opacity="0.6" />
            <path d="M 304 130 Q 313 128 322 130" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Left Index Finger (Resting on 'F' anchor ~ x:345, y:135) */}
          <motion.g
            animate={getFingerTransform('left-index')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 322 205 C 326 168, 336 130, 344 112 C 350 100, 362 100, 366 112 C 372 132, 368 172, 356 210 Z"
              fill={activeFinger === 'left-index' ? 'url(#activeFingerGrad)' : 'url(#skinGradLeft)'}
              stroke={activeFinger === 'left-index' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'left-index' ? '2' : '1.5'}
            />
            <ellipse cx="355" cy="109" rx="5" ry="3.5" fill="#fdfaf7" opacity="0.6" />
            <path d="M 346 142 Q 355 140 364 142" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Left Thumb (Hovering over Space ~ x:385, y:205) */}
          <motion.g
            animate={getFingerTransform('left-thumb')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 355 235 C 365 220, 385 190, 402 188 C 412 188, 418 196, 414 208 C 402 225, 382 250, 365 265 Z"
              fill={activeFinger === 'left-thumb' ? 'url(#activeFingerGrad)' : 'url(#skinGradLeft)'}
              stroke={activeFinger === 'left-thumb' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'left-thumb' ? '2' : '1.5'}
            />
            <ellipse cx="408" cy="195" rx="4" ry="3.5" fill="#fdfaf7" opacity="0.6" />
          </motion.g>
        </g>

        {/* ========================================================= */}
        {/* RIGHT HAND (Home row rest: Index=J, Middle=K, Ring=L, Pinky=;, Thumb=Space) */}
        {/* ========================================================= */}
        <g id="right-hand" filter="url(#handShadow)">
          {/* Right Wrist & Palm */}
          <path
            d="M 535 380 C 540 275, 550 235, 580 215 C 630 185, 685 185, 705 220 C 725 260, 735 310, 740 380 Z"
            fill="url(#skinGradRight)"
            stroke="#d4c3b0"
            strokeWidth="1.5"
          />

          {/* Right Palm crease lines */}
          <path
            d="M 605 235 Q 645 255 685 245"
            stroke="#c8b5a0"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M 590 260 Q 630 280 670 270"
            stroke="#c8b5a0"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.5"
          />

          {/* Right Thumb (Hovering over Space ~ x:535, y:205) */}
          <motion.g
            animate={getFingerTransform('right-thumb')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 555 265 C 538 250, 518 225, 506 208 C 502 196, 508 188, 518 188 C 535 190, 555 220, 565 235 Z"
              fill={activeFinger === 'right-thumb' ? 'url(#activeFingerGrad)' : 'url(#skinGradRight)'}
              stroke={activeFinger === 'right-thumb' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'right-thumb' ? '2' : '1.5'}
            />
            <ellipse cx="512" cy="195" rx="4" ry="3.5" fill="#fdfaf7" opacity="0.6" />
          </motion.g>

          {/* Right Index Finger (Resting on 'J' anchor ~ x:575, y:135) */}
          <motion.g
            animate={getFingerTransform('right-index')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 564 210 C 552 172, 548 132, 554 112 C 558 100, 570 100, 576 112 C 584 130, 594 168, 598 205 Z"
              fill={activeFinger === 'right-index' ? 'url(#activeFingerGrad)' : 'url(#skinGradRight)'}
              stroke={activeFinger === 'right-index' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'right-index' ? '2' : '1.5'}
            />
            <ellipse cx="565" cy="109" rx="5" ry="3.5" fill="#fdfaf7" opacity="0.6" />
            <path d="M 556 142 Q 565 140 574 142" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Right Middle Finger (Resting on 'K' ~ x:615, y:125) */}
          <motion.g
            animate={getFingerTransform('right-middle')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 602 200 C 594 165, 590 120, 596 98 C 600 86, 612 86, 618 98 C 628 120, 637 160, 640 200 Z"
              fill={activeFinger === 'right-middle' ? 'url(#activeFingerGrad)' : 'url(#skinGradRight)'}
              stroke={activeFinger === 'right-middle' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'right-middle' ? '2' : '1.5'}
            />
            <ellipse cx="607" cy="95" rx="5" ry="4" fill="#fdfaf7" opacity="0.6" />
            <path d="M 598 130 Q 607 128 616 130" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Right Ring Finger (Resting on 'L' ~ x:655, y:135) */}
          <motion.g
            animate={getFingerTransform('right-ring')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 644 205 C 636 175, 634 135, 640 110 C 644 98, 654 98, 660 110 C 668 135, 676 170, 678 205 Z"
              fill={activeFinger === 'right-ring' ? 'url(#activeFingerGrad)' : 'url(#skinGradRight)'}
              stroke={activeFinger === 'right-ring' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'right-ring' ? '2' : '1.5'}
            />
            <ellipse cx="650" cy="107" rx="5" ry="3.5" fill="#fdfaf7" opacity="0.6" />
            <path d="M 642 138 Q 650 136 658 138" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>

          {/* Right Pinky (Resting on ';' ~ x:695, y:145) */}
          <motion.g
            animate={getFingerTransform('right-pinky')}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <path
              d="M 680 215 C 674 185, 672 145, 678 125 C 682 112, 692 112, 698 125 C 708 145, 715 180, 715 210 Z"
              fill={activeFinger === 'right-pinky' ? 'url(#activeFingerGrad)' : 'url(#skinGradRight)'}
              stroke={activeFinger === 'right-pinky' ? '#10b981' : '#d4c3b0'}
              strokeWidth={activeFinger === 'right-pinky' ? '2' : '1.5'}
            />
            <ellipse cx="689" cy="122" rx="4.5" ry="3.5" fill="#fdfaf7" opacity="0.6" />
            <path d="M 682 148 Q 689 146 696 148" stroke="#cca88a" strokeWidth="1" opacity="0.5" />
          </motion.g>
        </g>
      </svg>
    </div>
  );
};
