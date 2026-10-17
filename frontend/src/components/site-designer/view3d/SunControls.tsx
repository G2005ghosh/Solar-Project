import React from 'react';
import { Sun, Clock, Compass, Play, Pause, FastForward, RotateCcw } from 'lucide-react';

interface SunControlsProps {
  azimuth: number;
  elevation: number;
  onAzimuthChange: (val: number) => void;
  onElevationChange: (val: number) => void;
  isRevolving?: boolean;
  onToggleRevolving?: () => void;
  revolvingSpeed?: number;
  onSpeedChange?: (speed: number) => void;
}

export const SunControls: React.FC<SunControlsProps> = ({
  azimuth,
  elevation,
  onAzimuthChange,
  onElevationChange,
  isRevolving = false,
  onToggleRevolving,
  revolvingSpeed = 1,
  onSpeedChange
}) => {
  // Convert elevation & azimuth to approx solar time of day
  const getTimeString = (az: number) => {
    // 90 deg = 06:00 AM, 180 deg = 12:00 PM, 270 deg = 06:00 PM
    const progress = (az - 90) / 180; // 0 to 1
    const totalMinutes = 6 * 60 + progress * (12 * 60); // 360 to 1080
    const hours24 = Math.floor(totalMinutes / 60);
    const mins = Math.floor(totalMinutes % 60);
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const timeFormatted = `${hours12.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')} ${period}`;

    if (az < 120) return `${timeFormatted} (Early Morning)`;
    if (az < 155) return `${timeFormatted} (Mid Morning)`;
    if (az <= 205) return `${timeFormatted} (Solar Noon Peak)`;
    if (az <= 245) return `${timeFormatted} (Afternoon)`;
    return `${timeFormatted} (Golden Hour / Evening)`;
  };

  const setPresetTime = (az: number, el: number) => {
    onAzimuthChange(az);
    onElevationChange(el);
  };

  const getAzimuthLabel = (az: number) => {
    if (az === 180) return 'South (180° - Maximum Indian Irradiance)';
    if (az < 180) return `South-East (${az}°)`;
    return `South-West (${az}°)`;
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 text-slate-200 shadow-2xl space-y-3.5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-xs font-bold text-white tracking-wide uppercase">Sun & Shadow Simulation</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono bg-amber-500/10 text-amber-300 px-2.5 py-1 rounded-full border border-amber-500/20">
          <Clock className="w-3 h-3" />
          <span>{getTimeString(azimuth)}</span>
        </div>
      </div>

      {/* Revolving Sun Play / Pause Animation & Speed Toolbar */}
      <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleRevolving}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md ${
            isRevolving
              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 animate-pulse'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isRevolving ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isRevolving ? 'Pause Solar Path' : 'Revolve 3D Sun'}</span>
        </button>

        {onSpeedChange && (
          <div className="flex items-center gap-1 bg-slate-900 px-1.5 py-1 rounded-lg border border-slate-800">
            {[1, 2, 4].map(spd => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold transition-colors ${
                  revolvingSpeed === spd
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setPresetTime(180, 55)}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          title="Reset to Solar Noon Peak"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Time-of-Day Presets */}
      <div className="grid grid-cols-3 gap-1.5 pt-1">
        <button
          type="button"
          onClick={() => setPresetTime(105, 25)}
          className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all border ${
            azimuth < 135
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
              : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          🌅 Morning
        </button>
        <button
          type="button"
          onClick={() => setPresetTime(180, 58)}
          className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all border ${
            azimuth >= 165 && azimuth <= 195
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
              : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          ☀️ Solar Noon
        </button>
        <button
          type="button"
          onClick={() => setPresetTime(245, 30)}
          className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all border ${
            azimuth > 225
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
              : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'
          }`}
        >
          🌇 Afternoon
        </button>
      </div>

      <div>
        <div className="flex justify-between text-[11px] font-medium text-slate-300 mb-1.5">
          <span className="flex items-center gap-1 text-slate-400">
            <Sun className="w-3 h-3 text-amber-400" /> Sun Altitude / Elevation:
          </span>
          <span className="font-mono font-bold text-amber-400">{elevation}°</span>
        </div>
        <input
          type="range"
          min="15"
          max="80"
          value={elevation}
          onChange={(e) => onElevationChange(Number(e.target.value))}
          className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-mono">
          <span>Low Horizon (15°)</span>
          <span>Zenith Peak (80°)</span>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-[11px] font-medium text-slate-300 mb-1.5">
          <span className="flex items-center gap-1 text-slate-400">
            <Compass className="w-3 h-3 text-blue-400" /> Solar Azimuth:
          </span>
          <span className="font-mono font-bold text-blue-400">{azimuth}°</span>
        </div>
        <input
          type="range"
          min="90"
          max="270"
          value={azimuth}
          onChange={(e) => onAzimuthChange(Number(e.target.value))}
          className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
        />
        <div className="text-[10px] text-slate-400 mt-1 font-mono text-center">
          {getAzimuthLabel(azimuth)}
        </div>
      </div>
    </div>
  );
};

export default SunControls;
