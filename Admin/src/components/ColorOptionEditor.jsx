import { ArrowLeftRight, Check } from 'lucide-react';
import {
  GARMENT_COLOR_PRESETS,
  resolveSingleColor,
  parseDoubleColorParts,
  formatColorDisplayLabel,
  buildDoubleColorValue,
  resolveColorSwatch,
} from '../utils/colorUtils';

const ColorSlotPicker = ({ title, name, hex, onSelectPreset, onNameChange, onHexChange }) => {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-neutral-700 uppercase tracking-wide">{title}</span>
        {(name || hex) && (
          <span className="text-[11px] font-semibold text-neutral-700 flex items-center gap-1.5 bg-white px-2 py-0.5 rounded-full border border-neutral-200">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
              style={{ background: hex || resolveSingleColor(name) }}
            />
            {name || hex}
          </span>
        )}
      </div>

      {/* Quick Preset Dots */}
      <div className="flex flex-wrap gap-1.5">
        {GARMENT_COLOR_PRESETS.map((preset) => {
          const presetHex = resolveSingleColor(preset);
          const isSelected = name.toLowerCase() === preset.toLowerCase();
          return (
            <button
              key={preset}
              type="button"
              title={preset}
              onClick={() => onSelectPreset(preset, presetHex)}
              className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold transition-all cursor-pointer ${
                isSelected
                  ? 'border-brand-gold bg-amber-50 text-amber-950 ring-1 ring-brand-gold shadow-xs'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                style={{ background: presetHex }}
              />
              <span>{preset}</span>
            </button>
          );
        })}
      </div>

      {/* Custom Name & Color Picker */}
      <div className="flex items-center gap-2 pt-1 border-t border-neutral-200/70">
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#e53e3e'}
          onChange={(e) => onHexChange(e.target.value)}
          className="w-8 h-8 rounded border border-neutral-300 cursor-pointer p-0.5 bg-white shrink-0"
          title={`Pick ${title} hex`}
        />
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Color name (e.g. Red)"
          className="flex-1 min-w-0 border border-neutral-300 px-2.5 py-1.5 text-xs rounded-md text-neutral-800 bg-white focus:outline-none focus:border-brand-gold"
        />
        <input
          type="text"
          value={hex}
          onChange={(e) => onHexChange(e.target.value)}
          placeholder="#E53E3E"
          className="w-[76px] border border-neutral-300 px-2 py-1.5 text-[11px] rounded-md font-mono text-neutral-700 uppercase bg-white focus:outline-none focus:border-brand-gold"
        />
      </div>
    </div>
  );
};

const ColorOptionEditor = ({ mode = 'single', value = '', colorHex = null, onChange }) => {
  const selectedValue = String(value || '').trim();

  if (mode === 'double') {
    const parts = parseDoubleColorParts(selectedValue);
    const raw1 = parts[0] || '';
    const raw2 = parts[1] || '';

    const name1 = formatColorDisplayLabel(raw1);
    const name2 = formatColorDisplayLabel(raw2);
    const hex1 = raw1 ? resolveSingleColor(raw1) : (colorHex || '#e53e3e');
    const hex2 = raw2 ? resolveSingleColor(raw2) : '#38bdf8';

    const displayLabel = formatColorDisplayLabel(selectedValue);
    const previewSwatch = resolveColorSwatch(selectedValue || `${hex1} / ${hex2}`, null, 'double color');

    const emitDouble = (n1, h1, n2, h2) => {
      const nextVal = buildDoubleColorValue(n1, h1, n2, h2);
      const validHex1 = /^#[0-9a-f]{6}$/i.test(String(h1 || '')) ? h1 : resolveSingleColor(n1);
      onChange(nextVal, nextVal ? validHex1 : null);
    };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-[11px] font-semibold text-neutral-700">
            Select Garment Double Color <span className="text-neutral-400 font-normal">(Pick Color 1 & Color 2)</span>
          </label>
          <div className="flex items-center gap-2">
            {selectedValue && (
              <span className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/25 shrink-0"
                  style={{ background: previewSwatch.background }}
                />
                {displayLabel}
              </span>
            )}
            {(name1 || name2) && (
              <button
                type="button"
                onClick={() => emitDouble(name2 || hex2, hex2, name1 || hex1, hex1)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md border border-neutral-200 bg-white hover:bg-neutral-50 text-[11px] font-semibold text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
                title="Swap Color 1 and Color 2"
              >
                <ArrowLeftRight size={12} />
                Swap
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ColorSlotPicker
            title="Color 1 (Primary)"
            name={name1}
            hex={hex1}
            onSelectPreset={(presetName, presetHex) => emitDouble(presetName, presetHex, name2 || 'White', hex2 || '#ffffff')}
            onNameChange={(nextName) => {
              const inferredHex = nextName ? resolveSingleColor(nextName) : hex1;
              emitDouble(nextName, inferredHex !== '#cccccc' ? inferredHex : hex1, name2, hex2);
            }}
            onHexChange={(nextHex) => emitDouble(name1 || nextHex.toUpperCase(), nextHex, name2, hex2)}
          />
          <ColorSlotPicker
            title="Color 2 (Secondary)"
            name={name2}
            hex={hex2}
            onSelectPreset={(presetName, presetHex) => emitDouble(name1 || 'Black', hex1 || '#111111', presetName, presetHex)}
            onNameChange={(nextName) => {
              const inferredHex = nextName ? resolveSingleColor(nextName) : hex2;
              emitDouble(name1, hex1, nextName, inferredHex !== '#cccccc' ? inferredHex : hex2);
            }}
            onHexChange={(nextHex) => emitDouble(name1, hex1, name2 || nextHex.toUpperCase(), nextHex)}
          />
        </div>
      </div>
    );
  }

  // Single Color Mode
  const displayName = formatColorDisplayLabel(selectedValue);
  const currentHex = colorHex || (selectedValue ? resolveSingleColor(selectedValue) : '#111111');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-semibold text-neutral-700">Select Garment Color</label>
        {selectedValue && (
          <span className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
              style={{ background: currentHex }}
            />
            {displayName} ({currentHex})
          </span>
        )}
      </div>

      {/* Visual Color Swatches */}
      <div className="flex flex-wrap gap-2 pt-1">
        {GARMENT_COLOR_PRESETS.map((val) => {
          const hex = resolveSingleColor(val);
          const isSelected = displayName.toLowerCase() === val.toLowerCase();
          return (
            <button
              key={val}
              type="button"
              onClick={() => {
                const nextVal = isSelected ? '' : val;
                onChange(nextVal, nextVal ? hex : null);
              }}
              className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                isSelected
                  ? 'border-brand-gold bg-amber-50/60 shadow-sm ring-1 ring-brand-gold'
                  : 'border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 shadow-xs"
                style={{ background: hex }}
              />
              <span className={isSelected ? 'text-amber-950 font-bold' : 'text-neutral-700'}>{val}</span>
              {isSelected && <Check size={12} className="text-amber-700 ml-0.5" />}
            </button>
          );
        })}
      </div>

      {/* Custom Color Name + Hex Code Picker */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-100">
        <label className="text-[11px] font-semibold text-neutral-600 shrink-0">Custom Color:</label>
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(currentHex) ? currentHex : '#8B0000'}
          onChange={(e) => {
            const hex = e.target.value;
            onChange(selectedValue || 'Custom', hex);
          }}
          className="w-8 h-8 rounded border border-neutral-300 cursor-pointer p-0.5 bg-white shrink-0"
        />
        <input
          type="text"
          value={displayName}
          onChange={(e) => {
            const nextName = e.target.value;
            const inferredHex = nextName ? resolveSingleColor(nextName) : null;
            onChange(nextName, inferredHex && inferredHex !== '#cccccc' ? inferredHex : colorHex);
          }}
          placeholder="Color name (e.g. Wine)"
          className="border border-neutral-300 px-2.5 py-1.5 text-xs rounded-md text-neutral-800 w-36 bg-white focus:outline-none focus:border-brand-gold"
        />
        <input
          type="text"
          value={colorHex || ''}
          onChange={(e) => onChange(selectedValue || 'Custom', e.target.value)}
          placeholder="#8B0000"
          className="border border-neutral-300 px-2.5 py-1.5 text-xs rounded-md font-mono text-neutral-800 uppercase w-24 bg-white focus:outline-none focus:border-brand-gold"
        />
      </div>
    </div>
  );
};

export default ColorOptionEditor;
