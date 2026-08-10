import React from 'react';
import { PresentationTheme } from '../types';
import { PRESENTATION_THEMES } from '../data/themes';
import { Check, X, Palette, Sparkles } from 'lucide-react';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  activeThemeId: string;
  onSelectTheme: (themeId: string) => void;
  onClose: () => void;
}

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  activeThemeId,
  onSelectTheme,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Presentation Theme Studio</h2>
              <p className="text-xs text-slate-400">Choose a modern color palette and typography style</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Theme Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-6 overflow-y-auto pr-1">
          {PRESENTATION_THEMES.map((theme: PresentationTheme) => {
            const isSelected = theme.id === activeThemeId;
            return (
              <div
                key={theme.id}
                onClick={() => {
                  onSelectTheme(theme.id);
                  onClose();
                }}
                className={`p-4 rounded-xl cursor-pointer border transition-all duration-200 relative ${
                  isSelected 
                    ? 'border-cyan-500 ring-2 ring-cyan-500/30 bg-slate-800' 
                    : 'border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-800/80'
                }`}
              >
                {/* Active Indicator */}
                {isSelected && (
                  <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow-md">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                )}

                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold text-sm text-white">{theme.name}</span>
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                    theme.mode === 'dark' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-800'
                  }`}>
                    {theme.mode}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mb-3">{theme.description}</p>

                {/* Preview Mini Card */}
                <div 
                  className={`h-24 rounded-lg p-3 flex flex-col justify-between border ${
                    theme.mode === 'dark' ? 'border-slate-800' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: theme.colors.bg, color: theme.colors.text }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider opacity-80" style={{ color: theme.colors.accent }}>
                      PREVIEW
                    </span>
                    <div className="flex gap-1">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.colors.accent }} />
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.colors.accentSecondary }} />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold truncate">Modern Title Header</p>
                    <p className="text-[10px] opacity-70 truncate">Sleek bullet point item overview</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
