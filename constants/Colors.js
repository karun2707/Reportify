// ============================================
// REPORTIFY UNIFIED COLOR SYSTEM
// Professional, Accessible, Consistent
// ============================================

const COLORS = {
  // ========== Primary Brand Colors ==========
  primary: '#2563eb',        // Blue-600 - Main brand color (Student/General)
  primaryLight: '#3b82f6',   // Blue-500 - Hover states
  primaryDark: '#1d4ed8',    // Blue-700 - Active states
  primaryLightest: '#dbeafe', // Blue-100 - Backgrounds
  
  // ========== Role-Based Primary Colors ==========
  studentPrimary: '#2563eb',  // Blue - Student portal
  teacherPrimary: '#374151',  // Gray-700 - Teacher portal
  adminPrimary: '#7c3aed',    // Purple-600 - Admin portal
  
  // ========== Secondary & Accent Colors ==========
  secondary: '#f97316',      // Orange-500 - Secondary actions
  accent: '#f59e0b',         // Amber-500 - Highlights
  
  // ========== Semantic Colors ==========
  // Success States
  success: '#16a34a',         // Green-600 - Success actions
  successLight: '#22c55e',    // Green-500 - Hover
  successLightest: '#dcfce7', // Green-100 - Background
  
  // Error/Danger States
  danger: '#dc2626',          // Red-600 - Errors, destructive
  dangerLight: '#ef4444',     // Red-500 - Hover
  dangerLightest: '#fee2e2',  // Red-100 - Background
  error: '#dc2626',           // Alias for danger
  
  // Warning States
  warning: '#f59e0b',         // Amber-500 - Warnings
  warningLight: '#fbbf24',    // Amber-400 - Hover
  warningLightest: '#fef3c7', // Amber-100 - Background
  
  // Info States
  info: '#0891b2',            // Cyan-600 - Information
  infoLight: '#06b6d4',       // Cyan-500 - Hover
  infoLightest: '#cffafe',    // Cyan-100 - Background
  
  // ========== Neutral Colors ==========
  // Grays - Cool Gray Scale
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray300: '#cbd5e1',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray600: '#475569',
  gray700: '#334155',
  gray800: '#1e293b',
  gray900: '#0f172a',
  
  // ========== Basic Colors ==========
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
  
  // ========== Background Colors ==========
  background: '#f8fafc',      // Main app background
  backgroundSecondary: '#f1f5f9', // Secondary backgrounds
  cardBackground: '#ffffff',  // Card backgrounds
  surface: '#ffffff',         // Surface/elevated elements
  
  // ========== Text Colors ==========
  text: '#0f172a',            // Primary text (gray-900)
  textSecondary: '#475569',   // Secondary text (gray-600)
  textTertiary: '#94a3b8',    // Tertiary text (gray-400)
  textInverse: '#ffffff',     // Text on dark backgrounds
  textDisabled: '#cbd5e1',    // Disabled text (gray-300)
  
  // ========== Border Colors ==========
  border: '#e2e8f0',          // Default borders (gray-200)
  borderLight: '#f1f5f9',     // Light borders (gray-100)
  borderDark: '#cbd5e1',      // Dark borders (gray-300)
  
  // ========== Overlay Colors ==========
  overlay: 'rgba(15, 23, 42, 0.5)',    // Semi-transparent overlay
  overlayLight: 'rgba(15, 23, 42, 0.3)', // Light overlay
  backdrop: 'rgba(0, 0, 0, 0.5)',      // Backdrop for modals
  
  // ========== Shadow Colors ==========
  shadow: 'rgba(0, 0, 0, 0.1)',
  shadowDark: 'rgba(0, 0, 0, 0.2)',
  shadowColored: 'rgba(37, 99, 235, 0.2)', // Primary-colored shadow
  
  // ========== Special Purpose Colors ==========
  // Purple tones (for Admin/Analytics)
  purple50: '#f5f3ff',
  purple100: '#ede9fe',
  purple200: '#ddd6fe',
  purple600: '#9333ea',
  purple700: '#7e22ce',
  
  // Blue tones (for Student)
  blue50: '#eff6ff',
  blue100: '#dbeafe',
  blue200: '#bfdbfe',
  blue500: '#3b82f6',
  blue600: '#2563eb',
  blue700: '#1d4ed8',
  
  // Green tones (for Success/Finance)
  green50: '#f0fdf4',
  green100: '#dcfce7',
  green200: '#bbf7d0',
  green500: '#22c55e',
  green600: '#16a34a',
  green700: '#15803d',
  
  // Orange tones (for Warnings/Highlights)
  orange50: '#fff7ed',
  orange100: '#ffedd5',
  orange200: '#fed7aa',
  orange500: '#f97316',
  orange600: '#ea580c',
  
  // Red tones (for Errors/Urgent)
  red50: '#fef2f2',
  red100: '#fee2e2',
  red200: '#fecaca',
  red500: '#ef4444',
  red600: '#dc2626',
  red700: '#b91c1c',
  
  // ========== Status Indicators ==========
  statusActive: '#16a34a',
  statusInactive: '#94a3b8',
  statusPending: '#f59e0b',
  statusCompleted: '#2563eb',
  statusCancelled: '#dc2626',
  
  // ========== Priority Colors ==========
  priorityHigh: '#dc2626',
  priorityMedium: '#f59e0b',
  priorityLow: '#22c55e',
  
  // ========== Chart/Graph Colors (Data Viz) ==========
  chart1: '#2563eb',  // Blue
  chart2: '#7c3aed',  // Purple
  chart3: '#f97316',  // Orange
  chart4: '#16a34a',  // Green
  chart5: '#dc2626',  // Red
  chart6: '#0891b2',  // Cyan
  chart7: '#f59e0b',  // Amber
  chart8: '#ec4899',  // Pink
  
  // ========== Dark Mode Support (Optional) ==========
  darkBackground: '#0f172a',
  darkSurface: '#1e293b',
  darkCard: '#1e293b',
  darkBorder: '#334155',
  darkText: '#f1f5f9',
  darkTextSecondary: '#94a3b8',
};

// ========== Design Tokens ==========
export const SHADOWS = {
  sm: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 5,
  },
  xl: {
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 25,
    elevation: 8,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
};

export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  '2xl': 16,
  '3xl': 24,
  full: 9999,
};

export const TYPOGRAPHY = {
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  weights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
};

export default COLORS;
