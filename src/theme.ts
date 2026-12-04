// Deep-green theme with a white rounded content sheet (see ScreenSheet).
// Screens and components must use these tokens, never raw color values.
export const colors = {
  white: '#FFFFFF',
  bg: '#FFFFFF',
  /** Page background behind cards. */
  surface: '#F1F7F5',
  card: '#FFFFFF',
  text: '#12332C',
  muted: '#6F8580',
  /** Deep green: headers, app bars, selected chips. */
  header: '#0E5A4C',
  /** Lighter green on the header: search pill. */
  headerSoft: '#2F7C6C',
  /** Soft mint text and highlights on the header. */
  accent: '#8FD9C3',
  /** Buttons, links, active tabs. */
  primary: '#0F6A57',
  primaryDark: '#0A4A3D',
  primaryLight: '#DCEFE8',
  primaryDisabled: '#A8CFC4',
  heroBg: '#D3EAE2',
  tintBg: '#E6F3EE',
  placeholder: '#B5D6CB',
  border: '#DCE8E3',
  error: '#D32F2F',
  errorLight: '#FBE5E5',
  /** Waiting / needs a decision. */
  warning: '#9A6200',
  warningLight: '#FBF1DC',
  /** Text and icons on top of primary / header / error backgrounds. */
  onPrimary: '#FFFFFF',
  /** Softer text on the header, e.g. search placeholder. */
  onHeaderMuted: '#BFE0D6',
  /** Small red labels, e.g. "Out of stock". */
  badge: '#E5484D',
  overlay: 'rgba(0,0,0,0.5)',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
