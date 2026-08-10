import { PresentationTheme } from '../types';

export const PRESENTATION_THEMES: PresentationTheme[] = [
  {
    id: 'modern-dark',
    name: 'Obsidian Cyan (Modern Dark)',
    description: 'Sleek dark background with electric cyan and neon blue accents',
    mode: 'dark',
    bgClass: 'bg-slate-950 text-slate-100',
    cardBgClass: 'bg-slate-900/80 border-slate-800 text-slate-100 backdrop-blur-md',
    textPrimaryClass: 'text-white',
    textSecondaryClass: 'text-slate-300',
    textMutedClass: 'text-slate-400',
    accentGradientClass: 'from-cyan-500 via-blue-500 to-indigo-600',
    accentBgClass: 'bg-cyan-500',
    accentTextClass: 'text-cyan-400',
    borderClass: 'border-slate-800',
    badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    fontFamily: 'sans-serif',
    colors: {
      bg: '#090d16',
      card: '#131c2e',
      text: '#ffffff',
      accent: '#06b6d4',
      accentSecondary: '#3b82f6'
    }
  },
  {
    id: 'canva-purple',
    name: 'Canva Gradient Violet',
    description: 'Vibrant purple & magenta modern pitch deck style',
    mode: 'dark',
    bgClass: 'bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 text-slate-100',
    cardBgClass: 'bg-purple-900/20 border-purple-800/40 text-purple-100 backdrop-blur-md',
    textPrimaryClass: 'text-white',
    textSecondaryClass: 'text-purple-200',
    textMutedClass: 'text-purple-300/70',
    accentGradientClass: 'from-purple-500 via-fuchsia-500 to-pink-500',
    accentBgClass: 'bg-purple-600',
    accentTextClass: 'text-fuchsia-400',
    borderClass: 'border-purple-800/40',
    badgeClass: 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30',
    fontFamily: 'sans-serif',
    colors: {
      bg: '#12072b',
      card: '#221142',
      text: '#ffffff',
      accent: '#c084fc',
      accentSecondary: '#ec4899'
    }
  },
  {
    id: 'minimal-swiss',
    name: 'Minimalist Swiss White',
    description: 'Crisp light background with refined typography and indigo accents',
    mode: 'light',
    bgClass: 'bg-stone-50 text-stone-900',
    cardBgClass: 'bg-white border-stone-200 text-stone-800 shadow-sm',
    textPrimaryClass: 'text-stone-900',
    textSecondaryClass: 'text-stone-600',
    textMutedClass: 'text-stone-500',
    accentGradientClass: 'from-indigo-600 to-violet-600',
    accentBgClass: 'bg-indigo-600',
    accentTextClass: 'text-indigo-600',
    borderClass: 'border-stone-200',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    fontFamily: 'sans-serif',
    colors: {
      bg: '#fafaf9',
      card: '#ffffff',
      text: '#1c1917',
      accent: '#4f46e5',
      accentSecondary: '#7c3aed'
    }
  },
  {
    id: 'corporate-navy',
    name: 'Executive Navy & Gold',
    description: 'Deep navy canvas with gold and crisp white for executive decks',
    mode: 'dark',
    bgClass: 'bg-slate-900 text-slate-50',
    cardBgClass: 'bg-slate-800/90 border-amber-500/20 text-slate-100 shadow-lg',
    textPrimaryClass: 'text-white',
    textSecondaryClass: 'text-slate-300',
    textMutedClass: 'text-slate-400',
    accentGradientClass: 'from-amber-400 via-amber-500 to-yellow-600',
    accentBgClass: 'bg-amber-500',
    accentTextClass: 'text-amber-400',
    borderClass: 'border-slate-800',
    badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    fontFamily: 'sans-serif',
    colors: {
      bg: '#0f172a',
      card: '#1e293b',
      text: '#ffffff',
      accent: '#f59e0b',
      accentSecondary: '#eab308'
    }
  },
  {
    id: 'emerald-clean',
    name: 'Sage Emerald Fresh',
    description: 'Clean mint and emerald palette, perfect for sustainability & health',
    mode: 'light',
    bgClass: 'bg-emerald-950/5 text-slate-900',
    cardBgClass: 'bg-white border-emerald-100 text-slate-800 shadow-sm',
    textPrimaryClass: 'text-slate-900',
    textSecondaryClass: 'text-slate-600',
    textMutedClass: 'text-slate-500',
    accentGradientClass: 'from-emerald-600 to-teal-600',
    accentBgClass: 'bg-emerald-600',
    accentTextClass: 'text-emerald-600',
    borderClass: 'border-emerald-200/60',
    badgeClass: 'bg-emerald-100/80 text-emerald-800 border-emerald-300',
    fontFamily: 'sans-serif',
    colors: {
      bg: '#f0fdf4',
      card: '#ffffff',
      text: '#0f172a',
      accent: '#059669',
      accentSecondary: '#0d9488'
    }
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon Dark',
    description: 'Bold midnight canvas with intense electric blue and orange high-contrast elements',
    mode: 'dark',
    bgClass: 'bg-zinc-950 text-zinc-100',
    cardBgClass: 'bg-zinc-900/90 border-orange-500/30 text-zinc-100 shadow-md',
    textPrimaryClass: 'text-white',
    textSecondaryClass: 'text-zinc-300',
    textMutedClass: 'text-zinc-400',
    accentGradientClass: 'from-orange-500 via-amber-500 to-rose-500',
    accentBgClass: 'bg-orange-500',
    accentTextClass: 'text-orange-400',
    borderClass: 'border-zinc-800',
    badgeClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    fontFamily: 'sans-serif',
    colors: {
      bg: '#09090b',
      card: '#18181b',
      text: '#ffffff',
      accent: '#f97316',
      accentSecondary: '#f43f5e'
    }
  }
];

export function getThemeById(id: string): PresentationTheme {
  return PRESENTATION_THEMES.find(t => t.id === id) || PRESENTATION_THEMES[0];
}
