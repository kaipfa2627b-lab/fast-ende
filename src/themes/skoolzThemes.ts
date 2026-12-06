export const NeonCyan = '#00F0FF';
export const NeonMagenta = '#FF2E93';
export const NeonViolet = '#9D4EDD';
export const NeonAmber = '#FFB703';
export const NeonEmerald = '#2EE59D';
export const NeonLime = '#A8FF3E';

export const HighlightColors: Record<'yellow' | 'mint' | 'teal' | 'pink', string> = {
  yellow: '#FEF08A',
  mint: '#BBF7D0',
  teal: '#99F6E4',
  pink: '#FBCFE8',
};

export interface AuraToneSpec {
  key: 'SPECTRUM' | 'MAGENTA' | 'AMBER' | 'EMERALD' | 'CYAN' | 'VIOLET';
  label: string;
  primaryColor: string;
  secondaryColor: string;
}

export const AuraTones: AuraToneSpec[] = [
  { key: 'SPECTRUM', label: 'Spektrum', primaryColor: NeonCyan, secondaryColor: NeonMagenta },
  { key: 'MAGENTA', label: 'Magenta', primaryColor: NeonMagenta, secondaryColor: NeonViolet },
  { key: 'AMBER', label: 'Amber', primaryColor: NeonAmber, secondaryColor: NeonMagenta },
  { key: 'EMERALD', label: 'Smaragd', primaryColor: NeonEmerald, secondaryColor: NeonCyan },
  { key: 'CYAN', label: 'Cyan', primaryColor: NeonCyan, secondaryColor: NeonViolet },
  { key: 'VIOLET', label: 'Violett', primaryColor: NeonViolet, secondaryColor: NeonMagenta },
];

export function auraToneByKey(key: string): AuraToneSpec {
  return AuraTones.find((t) => t.key === key) ?? AuraTones[0];
}

export interface SkoolzThemeSpec {
  id: string;
  name: string;
  subtitle: string;
  isDark: boolean;
  canvas: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  onAccent: string;
  bezel: string;
  watchFace: string;
  swatches: [string, string, string, string];
  tabletTag: string;
  phoneTag: string;
  watchTag: string;
}

export const SkoolzThemes: SkoolzThemeSpec[] = [
  {
    id: 'neon-smoke',
    name: 'Neon-Smoke (Disign)',
    subtitle: 'Obsidian & Regenbogen-Smoke · Glaskarten mit Neon-Akzent',
    isDark: true,
    canvas: '#07070D',
    surface: 'rgba(14, 14, 24, 0.72)',
    surfaceMuted: 'rgba(22, 22, 36, 0.80)',
    text: '#F6F7FB',
    textMuted: '#B7BCD0',
    border: 'rgba(0, 240, 255, 0.30)',
    accent: '#00F0FF',
    accentHover: '#FF2E93',
    accentSoft: '#143546',
    onAccent: '#07070D',
    bezel: '#1F2230',
    watchFace: '#07070D',
    swatches: ['#07070D', '#13131F', '#00F0FF', '#FF2E93'],
    tabletTag: 'Neon-Smoke Glas',
    phoneTag: '2. Ebene Studio',
    watchTag: 'OLED Neon-Glow',
  },
  {
    id: 'pearl-teal',
    name: 'Pearl & Teal',
    subtitle: 'Heller Standard · Reines Weiß mit Mineral-Teal',
    isDark: false,
    canvas: '#F6F7F9',
    surface: '#FFFFFF',
    surfaceMuted: '#ECEFF3',
    text: '#18181B',
    textMuted: '#52525B',
    border: '#E4E4E7',
    accent: '#0F766E',
    accentHover: '#115E59',
    accentSoft: '#CCFBF1',
    onAccent: '#FFFFFF',
    bezel: '#27272A',
    watchFace: '#0C0D10',
    swatches: ['#F6F7F9', '#FFFFFF', '#0F766E', '#18181B'],
    tabletTag: 'Klares Glas & Pearl',
    phoneTag: 'Tageslicht-Scanner',
    watchTag: 'Kontrast-Zifferblatt',
  },
  {
    id: 'paper-terracotta',
    name: 'Warm Paper & Terrakotta',
    subtitle: 'Sanftes Papier · Warme Lernatmosphäre',
    isDark: false,
    canvas: '#FBF8F3',
    surface: '#FFFFFF',
    surfaceMuted: '#F4EDE4',
    text: '#292524',
    textMuted: '#57534E',
    border: '#E7E0D6',
    accent: '#C2410C',
    accentHover: '#9A3412',
    accentSoft: '#FFEDD5',
    onAccent: '#FFFFFF',
    bezel: '#292524',
    watchFace: '#12100E',
    swatches: ['#FBF8F3', '#FFFFFF', '#C2410C', '#292524'],
    tabletTag: 'Lesefreundliches Papier',
    phoneTag: 'Warme Scan-Karten',
    watchTag: 'Terrakotta-Akzente',
  },
  {
    id: 'mist-sage',
    name: 'Mist & Salbei',
    subtitle: 'Ruhiges Graugrün · Fokus ohne Ablenkung',
    isDark: false,
    canvas: '#F3F6F4',
    surface: '#FFFFFF',
    surfaceMuted: '#E6ECE8',
    text: '#1C2420',
    textMuted: '#4B5952',
    border: '#D6E0DA',
    accent: '#15803D',
    accentHover: '#166534',
    accentSoft: '#DCFCE7',
    onAccent: '#FFFFFF',
    bezel: '#232B26',
    watchFace: '#0D110E',
    swatches: ['#F3F6F4', '#FFFFFF', '#15803D', '#1C2420'],
    tabletTag: 'Salbei-Ruhemodus',
    phoneTag: 'Klare Dokumentkarten',
    watchTag: 'Fokus-Ring Salbei',
  },
  {
    id: 'alabaster-berry',
    name: 'Alabaster & Beere',
    subtitle: 'Crisp Alabaster · Kräftiges Rubin-Highlight',
    isDark: false,
    canvas: '#FAF7F9',
    surface: '#FFFFFF',
    surfaceMuted: '#F2EAF0',
    text: '#231920',
    textMuted: '#5D4C57',
    border: '#E6D9E2',
    accent: '#BE185D',
    accentHover: '#9D174D',
    accentSoft: '#FCE7F3',
    onAccent: '#FFFFFF',
    bezel: '#2B2127',
    watchFace: '#120C10',
    swatches: ['#FAF7F9', '#FFFFFF', '#BE185D', '#231920'],
    tabletTag: 'Beeren-Akzentglas',
    phoneTag: 'Markante Buttons',
    watchTag: 'Spicker-Highlight',
  },
  {
    id: 'sand-amber',
    name: 'Warm Sand & Bernstein',
    subtitle: 'Warmes Elfenbein · Goldener Schulakzent',
    isDark: false,
    canvas: '#FAF7F0',
    surface: '#FFFFFF',
    surfaceMuted: '#F1EBDD',
    text: '#262219',
    textMuted: '#5E5544',
    border: '#E4DCC9',
    accent: '#B45309',
    accentHover: '#92400E',
    accentSoft: '#FEF3C7',
    onAccent: '#FFFFFF',
    bezel: '#2B261E',
    watchFace: '#12100B',
    swatches: ['#FAF7F0', '#FFFFFF', '#B45309', '#262219'],
    tabletTag: 'Tageslicht-Gold',
    phoneTag: 'Bernstein-Badges',
    watchTag: 'Sand-Kontrast',
  },
  {
    id: 'ice-pine',
    name: 'Frostweiß & Kiefer',
    subtitle: 'Ultra-helles Studio-Weiß · Dunkles Kiefern-Teal',
    isDark: false,
    canvas: '#F4F7F6',
    surface: '#FFFFFF',
    surfaceMuted: '#E7EEEC',
    text: '#141D1B',
    textMuted: '#475753',
    border: '#D5E0DD',
    accent: '#047857',
    accentHover: '#065F46',
    accentSoft: '#D1FAE5',
    onAccent: '#FFFFFF',
    bezel: '#1E2624',
    watchFace: '#0A0F0D',
    swatches: ['#F4F7F6', '#FFFFFF', '#047857', '#141D1B'],
    tabletTag: 'Studio-Frostweiß',
    phoneTag: 'Smaragd-Karten',
    watchTag: 'Klares OLED-Teal',
  },
  {
    id: 'obsidian-lime',
    name: 'Obsidian & Limette',
    subtitle: 'Smoked-Glass Architektur · Reines Neutral-Grau & Lime',
    isDark: true,
    canvas: '#101113',
    surface: '#191B1E',
    surfaceMuted: '#24272B',
    text: '#F4F4F5',
    textMuted: '#A1A1AA',
    border: '#2E3238',
    accent: '#84CC16',
    accentHover: '#65A30D',
    accentSoft: '#222E14',
    onAccent: '#090A0B',
    bezel: '#27272A',
    watchFace: '#09090B',
    swatches: ['#101113', '#191B1E', '#84CC16', '#F4F4F5'],
    tabletTag: 'Smoked Obsidian',
    phoneTag: 'Nacht-Scanner Lime',
    watchTag: 'OLED Limetten-Ring',
  },
  {
    id: 'graphite-copper',
    name: 'Graphit & Kupfer',
    subtitle: 'Studio Dark · Warmes Graphit mit Kupfer-Gold',
    isDark: true,
    canvas: '#121110',
    surface: '#1C1A18',
    surfaceMuted: '#282522',
    text: '#FAF6F0',
    textMuted: '#A8A29E',
    border: '#35312C',
    accent: '#D97706',
    accentHover: '#B45309',
    accentSoft: '#332312',
    onAccent: '#0D0B09',
    bezel: '#292524',
    watchFace: '#0C0A09',
    swatches: ['#121110', '#1C1A18', '#D97706', '#FAF6F0'],
    tabletTag: 'Graphit-Atelier',
    phoneTag: 'Kupfer-Buttons',
    watchTag: 'Warm-Gold Zifferblatt',
  },
  {
    id: 'charcoal-emerald',
    name: 'Charcoal & Smaragd',
    subtitle: 'Neutral-Anthrazit · Tiefes Klinik-Smaragd',
    isDark: true,
    canvas: '#0E1211',
    surface: '#161C1A',
    surfaceMuted: '#212926',
    text: '#F0F4F2',
    textMuted: '#9CA8A3',
    border: '#2B3632',
    accent: '#10B981',
    accentHover: '#059669',
    accentSoft: '#112E24',
    onAccent: '#06100C',
    bezel: '#1E2422',
    watchFace: '#080A09',
    swatches: ['#0E1211', '#161C1A', '#10B981', '#F0F4F2'],
    tabletTag: 'Anthrazit & Smaragd',
    phoneTag: 'Nachtmodus Pflege',
    watchTag: 'Vital-Smaragd',
  },
  {
    id: 'onyx-crimson',
    name: 'Onyx & Karmin',
    subtitle: 'Mattschwarz · Edles Karminrot ohne Blauanteil',
    isDark: true,
    canvas: '#110E0F',
    surface: '#1B1618',
    surfaceMuted: '#272022',
    text: '#FAF3F4',
    textMuted: '#A89C9F',
    border: '#362D2F',
    accent: '#E11D48',
    accentHover: '#BE123C',
    accentSoft: '#38131D',
    onAccent: '#FFFFFF',
    bezel: '#262022',
    watchFace: '#0A0809',
    swatches: ['#110E0F', '#1B1618', '#E11D48', '#FAF3F4'],
    tabletTag: 'Mattschwarz & Karmin',
    phoneTag: 'Signalfarbe Notfall',
    watchTag: 'Tarn-Stealth Karmin',
  },
];

export function getSkoolzTheme(id?: string | null): SkoolzThemeSpec {
  return SkoolzThemes.find((t) => t.id === id) ?? SkoolzThemes[0];
}
