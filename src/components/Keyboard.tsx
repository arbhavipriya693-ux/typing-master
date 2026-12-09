import React from 'react';

interface KeyProps {
  label: string;
  subLabel?: string;
  width?: string;
  isPressed?: boolean;
  hasBump?: boolean; // tactile homing bar on F and J
  align?: 'left' | 'center' | 'right';
}

const KeyCap: React.FC<KeyProps> = ({
  label,
  subLabel,
  width = 'w-10 sm:w-12',
  isPressed = false,
  hasBump = false,
  align = 'center',
}) => {
  return (
    <div
      className={`
        relative h-11 sm:h-13 ${width} rounded-md sm:rounded-lg
        flex flex-col justify-between p-1 select-none font-sans
        transition-all duration-75
        ${
          isPressed
            ? 'bg-slate-200 shadow-inner translate-y-[2px] border-slate-400'
            : 'bg-white shadow-[0_2px_0_0_#cbd5e1,0_4px_6px_-1px_rgba(0,0,0,0.08)] border border-slate-200/90 hover:border-slate-300'
        }
      `}
    >
      <div className={`text-[10px] sm:text-xs text-slate-400 font-medium px-0.5 leading-none ${align === 'left' ? 'text-left' : align === 'right' ? 'text-right' : 'text-center'}`}>
        {subLabel || ''}
      </div>

      <div
        className={`
          text-xs sm:text-sm font-semibold text-slate-700 leading-tight
          ${align === 'left' ? 'text-left pl-1' : align === 'right' ? 'text-right pr-1' : 'text-center'}
        `}
      >
        {label}
      </div>

      {/* Tactile homing notch for F and J */}
      {hasBump && (
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-3 sm:w-3.5 h-[2px] bg-slate-400 rounded-full" />
      )}
    </div>
  );
};

interface KeyboardProps {
  activePhysicalKey?: string | null;
  className?: string;
}

export const Keyboard: React.FC<KeyboardProps> = ({
  activePhysicalKey,
  className = '',
}) => {
  const normActive = activePhysicalKey?.toLowerCase() || '';

  return (
    <div
      className={`
        relative bg-slate-100/95 border border-slate-300/80 rounded-2xl p-3 sm:p-5
        shadow-[0_10px_25px_-5px_rgba(0,0,0,0.06),0_4px_6px_-2px_rgba(0,0,0,0.04)]
        w-full max-w-4xl mx-auto backdrop-blur-sm
        ${className}
      `}
      id="qwerty-keyboard"
    >
      {/* Keyboard Case Accent / Status Bar */}
      <div className="flex items-center justify-between px-2 pb-2.5 mb-1.5 border-b border-slate-200/80 text-[11px] font-medium text-slate-500">
        <div className="flex items-center space-x-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="tracking-wide">Standard US QWERTY Layout</span>
        </div>
        <div className="text-slate-400 hidden sm:block">
          Home Row Anchors: <span className="font-semibold text-slate-600">F & J</span> (Notice the tactile ridges)
        </div>
      </div>

      <div className="flex flex-col gap-1.5 sm:gap-2">
        {/* ROW 1: Numbers */}
        <div className="flex justify-between gap-1 sm:gap-1.5">
          <KeyCap label="`" subLabel="~" width="w-8 sm:w-10" isPressed={normActive === '`'} />
          <KeyCap label="1" subLabel="!" isPressed={normActive === '1'} />
          <KeyCap label="2" subLabel="@" isPressed={normActive === '2'} />
          <KeyCap label="3" subLabel="#" isPressed={normActive === '3'} />
          <KeyCap label="4" subLabel="$" isPressed={normActive === '4'} />
          <KeyCap label="5" subLabel="%" isPressed={normActive === '5'} />
          <KeyCap label="6" subLabel="^" isPressed={normActive === '6'} />
          <KeyCap label="7" subLabel="&" isPressed={normActive === '7'} />
          <KeyCap label="8" subLabel="*" isPressed={normActive === '8'} />
          <KeyCap label="9" subLabel="(" isPressed={normActive === '9'} />
          <KeyCap label="0" subLabel=")" isPressed={normActive === '0'} />
          <KeyCap label="-" subLabel="_" isPressed={normActive === '-'} />
          <KeyCap label="=" subLabel="+" isPressed={normActive === '='} />
          <KeyCap label="Backspace" width="w-16 sm:w-20" align="right" isPressed={normActive === 'backspace'} />
        </div>

        {/* ROW 2: Top Row */}
        <div className="flex justify-between gap-1 sm:gap-1.5">
          <KeyCap label="Tab" width="w-12 sm:w-16" align="left" isPressed={normActive === 'tab'} />
          <KeyCap label="Q" isPressed={normActive === 'q'} />
          <KeyCap label="W" isPressed={normActive === 'w'} />
          <KeyCap label="E" isPressed={normActive === 'e'} />
          <KeyCap label="R" isPressed={normActive === 'r'} />
          <KeyCap label="T" isPressed={normActive === 't'} />
          <KeyCap label="Y" isPressed={normActive === 'y'} />
          <KeyCap label="U" isPressed={normActive === 'u'} />
          <KeyCap label="I" isPressed={normActive === 'i'} />
          <KeyCap label="O" isPressed={normActive === 'o'} />
          <KeyCap label="P" isPressed={normActive === 'p'} />
          <KeyCap label="[" subLabel="{" isPressed={normActive === '['} />
          <KeyCap label="]" subLabel="}" isPressed={normActive === ']'} />
          <KeyCap label="\" subLabel="|" width="w-10 sm:w-12" isPressed={normActive === '\\'} />
        </div>

        {/* ROW 3: Home Row */}
        <div className="flex justify-between gap-1 sm:gap-1.5">
          <KeyCap label="Caps" width="w-14 sm:w-18" align="left" isPressed={normActive === 'capslock'} />
          <KeyCap label="A" isPressed={normActive === 'a'} />
          <KeyCap label="S" isPressed={normActive === 's'} />
          <KeyCap label="D" isPressed={normActive === 'd'} />
          <KeyCap label="F" hasBump isPressed={normActive === 'f'} />
          <KeyCap label="G" isPressed={normActive === 'g'} />
          <KeyCap label="H" isPressed={normActive === 'h'} />
          <KeyCap label="J" hasBump isPressed={normActive === 'j'} />
          <KeyCap label="K" isPressed={normActive === 'k'} />
          <KeyCap label="L" isPressed={normActive === 'l'} />
          <KeyCap label=";" subLabel=":" isPressed={normActive === ';'} />
          <KeyCap label="'" subLabel='"' isPressed={normActive === "'"} />
          <KeyCap label="Enter" width="w-16 sm:w-22" align="right" isPressed={normActive === 'enter'} />
        </div>

        {/* ROW 4: Bottom Row */}
        <div className="flex justify-between gap-1 sm:gap-1.5">
          <KeyCap label="Shift" width="w-18 sm:w-24" align="left" isPressed={normActive === 'shift'} />
          <KeyCap label="Z" isPressed={normActive === 'z'} />
          <KeyCap label="X" isPressed={normActive === 'x'} />
          <KeyCap label="C" isPressed={normActive === 'c'} />
          <KeyCap label="V" isPressed={normActive === 'v'} />
          <KeyCap label="B" isPressed={normActive === 'b'} />
          <KeyCap label="N" isPressed={normActive === 'n'} />
          <KeyCap label="M" isPressed={normActive === 'm'} />
          <KeyCap label="," subLabel="<" isPressed={normActive === ','} />
          <KeyCap label="." subLabel=">" isPressed={normActive === '.'} />
          <KeyCap label="/" subLabel="?" isPressed={normActive === '/'} />
          <KeyCap label="Shift" width="w-18 sm:w-24" align="right" isPressed={normActive === 'shift'} />
        </div>

        {/* ROW 5: Bottom Space Row */}
        <div className="flex justify-between gap-1 sm:gap-1.5">
          <KeyCap label="Ctrl" width="w-12 sm:w-16" align="left" isPressed={normActive === 'control'} />
          <KeyCap label="Alt" width="w-12 sm:w-14" align="center" isPressed={normActive === 'alt'} />
          <KeyCap label="Space" width="flex-1" align="center" isPressed={normActive === ' '} />
          <KeyCap label="Alt" width="w-12 sm:w-14" align="center" isPressed={normActive === 'alt'} />
          <KeyCap label="Ctrl" width="w-12 sm:w-16" align="right" isPressed={normActive === 'control'} />
        </div>
      </div>
    </div>
  );
};
