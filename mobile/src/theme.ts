import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

// ---------------------------------------------------------------------------------------
// Mga kulay. Pareho ang mga pangalan ng light at dark para iisang `colors.x` ang gamit sa code.
// ---------------------------------------------------------------------------------------

const lightColors = {
  primary: '#1F4E3A',
  primaryPressed: '#173D2D',
  primaryTint: '#E8F1EA',
  accent: '#7A4FA3',
  accentTint: '#EFE8F5',
  background: '#FFFFFF',
  // Background ng mga card, sheet at button na outline (puti sa light, madilim sa dark)
  surface: '#FFFFFF',
  field: '#F5F7F4',
  border: '#E3E8E2',
  text: '#1B2A22',
  textMuted: '#6B7770',
  // Laging puti (hal. text sa berdeng button)
  white: '#FFFFFF',
  successBg: '#E3F1E6',
  successText: '#1F6B3A',
  warningBg: '#FCEBD3',
  warningText: '#9A5B13',
  dangerBg: '#FBE3E3',
  dangerText: '#B3261E',
  // Mapusyaw na lila (Login/Register background at "data is safe" card)
  lavender: '#F3EDF9',
  // Bilog sa likod ng larawan sa Home hero
  heroCircle: '#E4D8EF',
  // Itim na overlay sa mga modal
  overlay: 'rgba(0,0,0,0.4)',
};

export type Colors = typeof lightColors;

const darkColors: Colors = {
  primary: '#2F8A5B',
  primaryPressed: '#25734B',
  primaryTint: '#18261E',
  accent: '#B794E0',
  accentTint: '#2A2237',
  background: '#0E1210',
  surface: '#161C19',
  field: '#1C2420',
  border: '#2A3530',
  text: '#E6ECE8',
  textMuted: '#99A69F',
  white: '#FFFFFF',
  successBg: '#173023',
  successText: '#7CD49A',
  warningBg: '#382A14',
  warningText: '#F0B46A',
  dangerBg: '#3A1D1C',
  dangerText: '#F28B82',
  lavender: '#211B2B',
  heroCircle: '#2E2440',
  overlay: 'rgba(0,0,0,0.6)',
};

export type Scheme = 'light' | 'dark';
export type Appearance = 'system' | 'light' | 'dark';

let activeScheme: Scheme = 'light';
let activePalette: Colors = lightColors;

function setActiveScheme(scheme: Scheme) {
  activeScheme = scheme;
  activePalette = scheme === 'dark' ? darkColors : lightColors;
}

// Laging ang kulay ng kasalukuyang tema ang ibinibigay ng `colors.x`.
export const colors: Colors = new Proxy({} as Colors, {
  get: (_target, key: string) => activePalette[key as keyof Colors],
});

// Getter: kapag ini-spread (hal. `...card`), ang kasalukuyang kulay ang nakukuha.
export const severityStyles = {
  get none() {
    return { bg: colors.successBg, text: colors.successText, label: 'None' };
  },
  get low() {
    return { bg: colors.successBg, text: colors.successText, label: 'Low' };
  },
  get moderate() {
    return { bg: colors.warningBg, text: colors.warningText, label: 'Moderate' };
  },
  get high() {
    return { bg: colors.dangerBg, text: colors.dangerText, label: 'High' };
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const fontSize = {
  small: 12,
  body: 14,
  large: 16,
  heading: 18,
  title: 26,
};

// ---- Pinag-isang istilo ng scan flow (Scan, Result, Damage Assessment, IPM) ----

// Iisang taas ng litrato sa lahat ng screen ng scan flow.
export const PHOTO_HEIGHT = 240;

// Pinakamaliit na touch target (Figma notes: "at least 44 px").
export const TOUCH_TARGET = 44;

// Iisang typography scale.
export const text = {
  // Pangunahing heading ng screen (pangalan ng peste, "Pest Not Recognized", at iba pa)
  get heading() {
    return { fontSize: 22, fontWeight: '700' as const, color: colors.text, lineHeight: 28 };
  },
  // Pamagat ng card o seksyon
  get section() {
    return { fontSize: 16, fontWeight: '700' as const, color: colors.text };
  },
  get body() {
    return { fontSize: 14, color: colors.text, lineHeight: 21 };
  },
  get caption() {
    return { fontSize: 12, color: colors.textMuted, lineHeight: 17 };
  },
};

// Iisang istilo ng card. May kulay na background lang kapag status ang ipinapakita.
export const card = {
  get backgroundColor() {
    return colors.surface;
  },
  borderWidth: 1,
  get borderColor() {
    return colors.border;
  },
  borderRadius: radius.lg,
  padding: 16,
  gap: 10,
};

// Pare-parehong padding ng laman ng screen.
export const screenPadding = { padding: 20, paddingBottom: 40, gap: 14 } as const;

// ---------------------------------------------------------------------------------------
// Theme provider: System / Light / Dark (naaalala ang pinili)
// ---------------------------------------------------------------------------------------

// v2: binalewala ang lumang naka-save na "system" (sumusunod sa dark mode ng phone),
// kaya Light ang simula ng lahat; ang bagong pipiliin sa Profile ay naaalala pa rin
const STORAGE_KEY = 'pestwatch_appearance_v2';

type ThemeValue = { scheme: Scheme; appearance: Appearance; setAppearance: (a: Appearance) => void };

// Laging Light pagbukas ng app (kahit naka-dark mode ang phone), hangga't hindi pinipili
// ng user ang Dark o System sa Profile > Appearance
const DEFAULT_APPEARANCE: Appearance = 'light';

const ThemeContext = createContext<ThemeValue>({
  scheme: 'light',
  appearance: DEFAULT_APPEARANCE,
  setAppearance: () => undefined,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [appearance, setAppearanceState] = useState<Appearance>(DEFAULT_APPEARANCE);

  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setAppearanceState(saved);
        }
      })
      .catch(() => undefined);
  }, []);

  const setAppearance = useCallback((next: Appearance) => {
    setAppearanceState(next);
    SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const scheme: Scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;

  // Itakda ang aktibong palette bago mag-render ang mga anak, para tama ang `colors.x`.
  if (activeScheme !== scheme) {
    setActiveScheme(scheme);
  }

  const value = useMemo(() => ({ scheme, appearance, setAppearance }), [scheme, appearance, setAppearance]);

  return React.createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): ThemeValue {
  return useContext(ThemeContext);
}

// Ang palette ng kasalukuyang tema. Gamitin sa loob ng component (hal. kulay ng icon),
// para mag-update ang component kapag nagpalit ng tema (kasama ang React Compiler).
export function useColors(): Colors {
  const { scheme } = useContext(ThemeContext);
  return scheme === 'dark' ? darkColors : lightColors;
}

// Gumagawa ng hook na muling bumubuo ng styles kapag nagpalit ng tema.
// Paggamit: const useStyles = makeStyles(() => StyleSheet.create({...}));
//           sa loob ng component: const styles = useStyles();
export function makeStyles<T>(factory: () => T): () => T {
  return function useStyles() {
    const { scheme } = useContext(ThemeContext);
    // `scheme` ang dahilan para muling buuin ang styles (binabasa ng factory ang `colors`)
    return useMemo(factory, [scheme]);
  };
}
