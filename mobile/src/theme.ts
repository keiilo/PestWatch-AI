// Mga kulay na tinantya mula sa Figma. Palitan ng eksaktong hex mula sa Dev Mode.
export const colors = {
  primary: '#1F4E3A',
  primaryPressed: '#173D2D',
  primaryTint: '#E8F1EA',
  accent: '#7A4FA3',
  accentTint: '#EFE8F5',
  background: '#FFFFFF',
  field: '#F5F7F4',
  border: '#E3E8E2',
  text: '#1B2A22',
  textMuted: '#6B7770',
  white: '#FFFFFF',
  successBg: '#E3F1E6',
  successText: '#1F6B3A',
  warningBg: '#FCEBD3',
  warningText: '#9A5B13',
  dangerBg: '#FBE3E3',
  dangerText: '#B3261E',
};

export const severityStyles = {
  none: { bg: colors.successBg, text: colors.successText, label: 'None' },
  low: { bg: colors.successBg, text: colors.successText, label: 'Low' },
  moderate: { bg: colors.warningBg, text: colors.warningText, label: 'Moderate' },
  high: { bg: colors.dangerBg, text: colors.dangerText, label: 'High' },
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
  heading: { fontSize: 22, fontWeight: '700', color: colors.text, lineHeight: 28 },
  // Pamagat ng card o seksyon
  section: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 14, color: colors.text, lineHeight: 21 },
  caption: { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
} as const;

// Iisang istilo ng card. May kulay na background lang kapag status ang ipinapakita.
export const card = {
  backgroundColor: colors.white,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.lg,
  padding: 16,
  gap: 10,
} as const;

// Pare-parehong padding ng laman ng screen.
export const screenPadding = { padding: 20, paddingBottom: 40, gap: 14 } as const;