export const colors = {
  
  background: "#FAFAF8",   // الخلفية الرئيسية
  surface:    "#FFFFFF",   // الكروت والـ panels

 
  primary:    "#1B2A41",   // Navy — الأزرار الرئيسية، الـ sidebar
  accent:     "#C5A572",   // Champagne Gold — الـ highlights والـ CTAs

 
  text: {
    primary:   "#1A1A1A",  // العناوين والنصوص الأساسية
    secondary: "#5E6470",  // النصوص الثانوية والـ labels
    muted:     "#9CA3AF",  // الـ placeholders والـ hints
    inverse:   "#FFFFFF",  // النص فوق الخلفيات الداكنة
  },

 
  border: {
    light:   "rgba(27, 42, 65, 0.08)",
    default: "rgba(27, 42, 65, 0.12)",
    medium:  "rgba(27, 42, 65, 0.20)",
  },

 
  overlay: {
    light:  "rgba(10, 18, 35, 0.35)",
    medium: "rgba(10, 18, 35, 0.55)",
    dark:   "rgba(10, 18, 35, 0.75)",
  },

 
  success: "#22C55E",   // Verified badge
  error:   "#EF4444",   // Wishlist active / errors
  warning: "#F59E0B",

  
  accentTint: {
    soft:   "rgba(197, 165, 114, 0.08)",
    light:  "rgba(197, 165, 114, 0.12)",
    medium: "rgba(197, 165, 114, 0.20)",
    border: "rgba(197, 165, 114, 0.30)",
  },

 
  primaryTint: {
    soft:   "rgba(27, 42, 65, 0.06)",
    light:  "rgba(27, 42, 65, 0.08)",
    medium: "rgba(27, 42, 65, 0.12)",
  },
} as const;


export const fonts = {
  serif:      "Georgia, 'Times New Roman', serif",  // العناوين
  sans:       "system-ui, sans-serif",               // النصوص العادية
} as const;


export const radius = {
  sm:   "8px",
  md:   "12px",
  lg:   "16px",
  xl:   "20px",
  full: "9999px",
} as const;


export const shadows = {
  card:   "0 2px 12px rgba(27, 42, 65, 0.06)",
  modal:  "0 8px 32px rgba(27, 42, 65, 0.12)",
  button: "0 4px 16px rgba(197, 165, 114, 0.25)",
} as const;