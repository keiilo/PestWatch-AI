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