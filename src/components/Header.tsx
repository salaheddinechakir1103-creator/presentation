import React, { useState } from 'react';
import { PresentationDeck, PresentationTheme } from '../types';
import { 
  Sparkles, 
  Play, 
  Download, 
  Palette, 
  Bot, 
  Plus, 
  FileText, 
  Check, 
  Share2, 
  Wand2,
  Presentation
} from 'lucide-react';
import { exportToPowerPoint } from '../lib/exportPptx';
import confetti from 'canvas-confetti';

interface HeaderProps {
  deck: PresentationDeck | null;
  theme: PresentationTheme;
  onOpenGenerator: () => void;
  onOpenThemeModal: () => void;
  onToggleCopilot: () => void;
  onStartPresenter: () => void;
  onUpdateDeckTitle: (title: string) => void;
  isCopilotOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  deck,
  theme,
  onOpenGenerator,
  onOpenThemeModal,
  onToggleCopilot,
  onStartPresenter,
  onUpdateDeckTitle,
  isCopilotOpen
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(deck?.title || '');
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTitleSubmit = () => {
    if (editedTitle.trim() && deck) {
      onUpdateDeckTitle(editedTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const handleExportPptx = async () => {
    if (!deck) return;
    try {
      setIsExporting(true);
      await exportToPowerPoint(deck, theme);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error("Export error:", err);
      alert("Error exporting PowerPoint file. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 text-white px-4 flex items-center justify-between z-30 shrink-0 select-none">
      {/* App Brand & Title */}
      <div className="flex items-center gap-3">
        <div 
          onClick={onOpenGenerator}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Presentation className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                SlideStudio
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Modern Presentation Deck Builder</p>
          </div>
        </div>

        {deck && <div className="h-6 w-px bg-slate-800 mx-2 hidden md:block" />}

        {deck && (
          <div className="hidden md:flex items-center gap-2">
            {isEditingTitle ? (
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onBlur={handleTitleSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
                autoFocus
                className="bg-slate-800 text-white font-semibold text-sm px-2.5 py-1 rounded border border-cyan-500/50 outline-none w-64"
              />
            ) : (
              <button
                onClick={() => {
                  setEditedTitle(deck.title);
                  setIsEditingTitle(true);
                }}
                className="text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-800/80 px-2.5 py-1 rounded transition-colors text-left truncate max-w-xs"
                title="Click to rename presentation"
              >
                {deck.title}
              </button>
            )}
            <span className="text-xs text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full border border-slate-700">
              {deck.slides.length} slides
            </span>
          </div>
        )}
      </div>

      {/* Action Toolbar */}
      <div className="flex items-center gap-2">
        {/* Create New Presentation Button */}
        <button
          onClick={onOpenGenerator}
          className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-md shadow-cyan-500/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>New Presentation</span>
        </button>

        {deck && (
          <>
            {/* Theme Selector Button */}
            <button
              onClick={onOpenThemeModal}
              className="flex items-center gap-1.5 bg-slate-800/90 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-medium px-3 py-2 rounded-lg border border-slate-700/80 transition-all"
              title="Change visual theme"
            >
              <Palette className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Theme: {theme.name.split(' ')[0]}</span>
            </button>

            {/* AI Copilot Toggle Button */}
            <button
              onClick={onToggleCopilot}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border transition-all ${
                isCopilotOpen 
                  ? 'bg-purple-600/30 border-purple-500/50 text-purple-200' 
                  : 'bg-slate-800/90 hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
              title="Toggle AI Presentation Assistant"
            >
              <Bot className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden sm:inline">AI Copilot</span>
            </button>

            {/* Export PowerPoint Button */}
            <button
              onClick={handleExportPptx}
              disabled={isExporting}
              className="flex items-center gap-1.5 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-medium px-3 py-2 rounded-lg transition-all"
              title="Export as Microsoft PowerPoint (.pptx)"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Export .pptx'}</span>
            </button>

            {/* Present Fullscreen Button */}
            <button
              onClick={onStartPresenter}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-md transition-all hover:scale-[1.02]"
              title="Start Fullscreen Presentation Mode"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Present</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};
