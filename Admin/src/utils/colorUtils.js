export const COLOR_MAP = {
  red: '#e53e3e', crimson: '#dc143c', maroon: '#800000', wine: '#722f37', rust: '#b7410e',
  pink: '#f687b3', rose: '#f43f5e', magenta: '#d53f8c', hotpink: '#ff69b4', blush: '#ffb6c1',
  'baby pink': '#f4c2c2', 'rani pink': '#db2777',
  blue: '#3b82f6', navy: '#1e3a8a', cobalt: '#0047ab', royal: '#4169e1', sky: '#38bdf8',
  'sky blue': '#38bdf8', 'light blue': '#7dd3fc', 'dark blue': '#1e3a8a', 'pastel blue': '#90caf9',
  'peacock blue': '#0369a1', cyan: '#06b6d4', teal: '#0d9488', aqua: '#00ffff', turquoise: '#40e0d0',
  green: '#22c55e', olive: '#6b8e23', mint: '#3eb489', emerald: '#10b981', forest: '#228b22',
  lime: '#84cc16', sage: '#9dc183', 'dark green': '#166534', 'bottle green': '#064e3b',
  'rama green': '#0d9488', 'parrot green': '#84cc16',
  yellow: '#f59e0b', gold: '#b8860b', amber: '#f59e0b', lemon: '#fff44f', mustard: '#ffdb58',
  orange: '#f97316', coral: '#ff6b6b', salmon: '#fa8072', peach: '#ffcba4',
  purple: '#9333ea', lavender: '#c4b5fd', violet: '#7c3aed', indigo: '#6366f1', mauve: '#9f8fba',
  plum: '#8b008b', lilac: '#c8a2c8', burgundy: '#800020',
  brown: '#92400e', tan: '#d2b48c', beige: '#f5f5dc', caramel: '#c68642', chocolate: '#7b3f00',
  coffee: '#6f4e37', khaki: '#c3b091',
  black: '#111111', charcoal: '#374151', grey: '#9ca3af', gray: '#9ca3af', silver: '#c0c0c0',
  ash: '#b2beb5', steel: '#4682b4', neutral: '#d1d5db',
  white: '#ffffff', cream: '#fffdd0', ivory: '#fffff0', off: '#faf9f6', 'off white': '#faf9f6',
  clear: 'linear-gradient(135deg,#e2e8f0 0%,#cbd5e1 100%)',
  multicolor: 'linear-gradient(135deg,#e53e3e 0%,#f59e0b 25%,#22c55e 50%,#3b82f6 75%,#9333ea 100%)',
  multi: 'linear-gradient(135deg,#e53e3e 0%,#f59e0b 25%,#22c55e 50%,#3b82f6 75%,#9333ea 100%)',
};

export const GARMENT_COLOR_PRESETS = [
  'Black', 'White', 'Red', 'Blue', 'Sky Blue', 'Green',
  'Gray', 'Navy', 'Pink', 'Yellow', 'Gold', 'Brown', 'Maroon', 'Orange',
];

export const isColorAttributeKey = (key = '') => {
  const lower = String(key || '').trim().toLowerCase();
  return lower.includes('color') || lower.includes('colour');
};

export const isDoubleColorKey = (key = '') => {
  const lower = String(key || '').trim().toLowerCase();
  return isColorAttributeKey(lower) && (lower.includes('double') || lower.includes('dual'));
};

export const resolveSingleColor = (name = '') => {
  if (!name) return '#cccccc';
  const str = String(name).trim();
  const hexMatch = str.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
  if (hexMatch) return hexMatch[0];

  const lower = str.toLowerCase();
  if (COLOR_MAP[lower]) return COLOR_MAP[lower];
  const sortedKeys = Object.keys(COLOR_MAP).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    if (lower.includes(key)) return COLOR_MAP[key];
  }
  return '#cccccc';
};

export const parseDoubleColorParts = (val = '') => {
  if (!val) return [];
  return String(val)
    .split(/\s*(?:\/|&|\+|\|)\s*/)
    .map(p => p.trim())
    .filter(Boolean);
};

export const formatColorDisplayLabel = (val = '') => {
  if (!val) return '';
  return String(val)
    .replace(/\s*\(#[0-9a-f]{3,6}\)/gi, '')
    .trim();
};

export const formatColorPartForStorage = (name = '', hex = '') => {
  const cleanName = formatColorDisplayLabel(name);
  const cleanHex = /^#[0-9a-f]{6}$/i.test(String(hex || '').trim()) ? String(hex).trim().toUpperCase() : '';
  if (!cleanName) return cleanHex;
  if (/^#[0-9a-f]{3,6}$/i.test(cleanName)) return cleanName.toUpperCase();
  const mappedHex = COLOR_MAP[cleanName.toLowerCase()];
  if (cleanHex && (!mappedHex || mappedHex.toLowerCase() !== cleanHex.toLowerCase())) {
    return `${cleanName} (${cleanHex})`;
  }
  return cleanName;
};

export const buildDoubleColorValue = (part1Name, part1Hex, part2Name, part2Hex) => {
  const p1 = formatColorPartForStorage(part1Name, part1Hex);
  const p2 = formatColorPartForStorage(part2Name, part2Hex);
  if (p1 && p2) return `${p1} / ${p2}`;
  return p1 || p2 || '';
};

export const resolveColorSwatch = (val = '', fallbackHex = null, key = '') => {
  const parts = parseDoubleColorParts(val);
  if (parts.length >= 2 || isDoubleColorKey(key)) {
    const p1 = parts[0] || val;
    const p2 = parts[1] || parts[0] || val;
    const c1 = resolveSingleColor(p1);
    const c2 = resolveSingleColor(p2);
    return {
      background: `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)`,
      isDouble: true,
      c1,
      c2,
    };
  }
  const single = fallbackHex || resolveSingleColor(val);
  return {
    background: single,
    isDouble: false,
    c1: single,
    c2: single,
  };
};
