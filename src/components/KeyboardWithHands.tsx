import React, { useState } from 'react';
import { Keyboard } from './Keyboard';
import { HandsOverlay } from './HandsOverlay';
import { FingerType } from '../types';
import { Eye, EyeOff, Hand } from 'lucide-react';

interface KeyboardWithHandsProps {
  activeFinger?: FingerType | null;
  activeKey?: string | null;
  activePhysicalKey?: string | null;
  targetOffset?: { x: number; y: number };
  isAnimatingPress?: boolean;
  isDemoPlaying?: boolean;
  showControls?: boolean;
}

export const KeyboardWithHands: React.FC<KeyboardWithHandsProps> = ({
  activeFinger = null,
  activeKey = null,
  activePhysicalKey = null,
  targetOffset = { x: 0, y: 0 },
  isAnimatingPress = false,
  isDemoPlaying = false,
  showControls = true,
}) => {
  const [handsVisible, setHandsVisible] = useState<boolean>(true);
  const [opacity, setOpacity] = useState<number>(0.85);

  return (
    <div className="w-full flex flex-col items-center select-none" id="interactive-keyboard-stage">
      {/* Optional Top Mini-Toolbar for Hand Visualization */}
      {showControls && (
        <div className="w-full max-w-4xl flex items-center justify-between px-3 py-1.5 mb-2 text-xs text-slate-500 bg-white/70 border border-slate-200/80 rounded-xl shadow-xs backdrop-blur-xs">
          <div className="flex items-center space-x-2">
            <Hand className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-medium text-slate-700">Touch-Typing Finger Placement</span>
            <span className="hidden sm:inline text-slate-400">| Left: A S D F • Right: J K L ;</span>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <label htmlFor="hand-opacity-slider" className="sr-only">Hand Opacity</label>
              <span className="text-[11px] text-slate-400">Hand Opacity</span>
              <input
                id="hand-opacity-slider"
                type="range"
                min="0.2"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                className="w-16 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                title="Adjust hand transparency"
              />
            </div>

            <button
              onClick={() => setHandsVisible(!handsVisible)}
              className="flex items-center space-x-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded-md transition-colors"
              title={handsVisible ? 'Hide Hands' : 'Show Hands'}
            >
              {handsVisible ? (
                <>
                  <EyeOff className="w-3 h-3" />
                  <span>Hide Hands</span>
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" />
                  <span>Show Hands</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Keyboard with Overlay Stage */}
      <div className="relative w-full max-w-4xl overflow-x-auto pb-1 flex justify-center">
        <div className="relative min-w-[620px] sm:min-w-[740px] md:min-w-full">
          <Keyboard activePhysicalKey={activePhysicalKey} />
          
          {handsVisible && (
            <HandsOverlay
              activeFinger={activeFinger}
              activeKey={activeKey}
              targetOffset={targetOffset}
              isAnimatingPress={isAnimatingPress}
              isDemoPlaying={isDemoPlaying}
              handOpacity={opacity}
            />
          )}
        </div>
      </div>
    </div>
  );
};
