import React, { useState, useEffect, useRef } from 'react';
import { PresentationDeck, PresentationTheme, Slide } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Maximize, 
  Clock, 
  FileText, 
  MousePointer, 
  PenTool, 
  RotateCcw,
  Sparkles
} from 'lucide-react';

interface PresenterModeProps {
  deck: PresentationDeck;
  activeSlideIndex: number;
  theme: PresentationTheme;
  onClose: () => void;
}

export const PresenterMode: React.FC<PresenterModeProps> = ({
  deck,
  activeSlideIndex,
  theme,
  onClose
}) => {
  const [currentIndex, setCurrentIndex] = useState(activeSlideIndex);
  const [showNotes, setShowNotes] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [laserActive, setLaserActive] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const currentSlide = deck.slides[currentIndex] || deck.slides[0];

  // Timer interval
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        if (currentIndex < deck.slides.length - 1) {
          setCurrentIndex(idx => idx + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          setCurrentIndex(idx => idx - 1);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, deck.slides.length, onClose]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (laserActive) {
      setMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between overflow-hidden select-none cursor-default"
    >
      {/* Laser Pointer overlay */}
      {laserActive && (
        <div 
          className="fixed w-6 h-6 rounded-full bg-rose-500/80 shadow-[0_0_20px_#f43f5e] pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75"
          style={{ left: mousePos.x, top: mousePos.y }}
        />
      )}

      {/* Top Floating Presenter Bar */}
      <div className="h-14 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-bold text-sm text-slate-200">{deck.title}</span>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(timerSeconds)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Laser Pointer Toggle */}
          <button
            onClick={() => setLaserActive(!laserActive)}
            className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
              laserActive 
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Laser Pointer"
          >
            <MousePointer className="w-4 h-4" />
          </button>

          {/* Speaker Notes Drawer Toggle */}
          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
              showNotes 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Speaker Notes"
          >
            <FileText className="w-4 h-4" />
          </button>

          {/* Close Presenter Mode */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 transition-colors"
            title="Exit Presentation Mode (ESC)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Presentation Stage */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        <div 
          className="w-full max-w-5xl aspect-[16/9] shadow-2xl rounded-2xl border p-12 flex flex-col justify-between transition-all duration-300 relative overflow-hidden"
          style={{
            backgroundColor: theme.colors.bg,
            borderColor: theme.mode === 'dark' ? '#1e293b' : '#e2e8f0',
            color: theme.colors.text
          }}
        >
          {/* Category */}
          {currentSlide.category && (
            <div className="text-xs font-black tracking-widest uppercase mb-1" style={{ color: theme.colors.accent }}>
              {currentSlide.category}
            </div>
          )}

          {/* Title */}
          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              {currentSlide.title}
            </h1>
            {currentSlide.subtitle && (
              <p className="text-base md:text-xl font-medium opacity-80 mt-2">
                {currentSlide.subtitle}
              </p>
            )}
          </div>

          {/* Slide Content Highlights */}
          <div className="my-auto py-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className={currentSlide.imageUrl ? "md:col-span-7 space-y-4" : "md:col-span-12 space-y-4"}>
                {currentSlide.bulletPoints && currentSlide.bulletPoints.length > 0 && (
                  <ul className="space-y-3">
                    {currentSlide.bulletPoints.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm md:text-base">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {currentSlide.cards && currentSlide.cards.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {currentSlide.cards.map((card, cIdx) => (
                      <div key={cIdx} className="p-3.5 rounded-xl border bg-black/20 border-white/10 space-y-1.5">
                        <p className="font-bold text-sm text-cyan-300">{card.title}</p>
                        <p className="text-xs opacity-80 leading-relaxed">{card.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {currentSlide.stats && currentSlide.stats.length > 0 && (
                  <div className="grid grid-cols-3 gap-4">
                    {currentSlide.stats.map((stat, sIdx) => (
                      <div key={sIdx} className="p-3.5 rounded-xl border bg-black/20 border-white/10 text-center">
                        <p className="text-3xl font-black text-cyan-400">{stat.value}</p>
                        <p className="text-[11px] font-semibold opacity-90 mt-1">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {currentSlide.imageUrl && (
                <div className="md:col-span-5 h-48 md:h-64 rounded-2xl overflow-hidden border border-slate-700/60 shadow-2xl relative group">
                  <img
                    src={currentSlide.imageUrl}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                    <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider truncate">
                      {currentSlide.title}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer watermark */}
          <div className="flex items-center justify-between text-xs font-medium opacity-40">
            <span>SlideStudio AI Presentation</span>
            <span>{currentIndex + 1} of {deck.slides.length}</span>
          </div>
        </div>

        {/* Presenter Speaker Notes Drawer (if toggled) */}
        {showNotes && (
          <div className="absolute right-6 top-6 bottom-6 w-80 bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-2xl backdrop-blur-md flex flex-col z-30">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>SPEAKER NOTES</span>
              </span>
              <button onClick={() => setShowNotes(false)} className="text-slate-400 hover:text-white text-xs">
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 text-xs leading-relaxed text-slate-300 font-sans whitespace-pre-wrap">
              {currentSlide.speakerNotes || 'No speaker notes written for this slide. Click Speaker Notes in editor to write notes.'}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Floating Navigation Controls */}
      <div className="h-16 bg-slate-900/80 backdrop-blur-md border-t border-slate-800 px-6 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentIndex(idx => Math.max(0, idx - 1))}
            disabled={currentIndex === 0}
            className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-white border border-slate-700"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold text-slate-300 px-3">
            Slide {currentIndex + 1} / {deck.slides.length}
          </span>
          <button
            onClick={() => setCurrentIndex(idx => Math.min(deck.slides.length - 1, idx + 1))}
            disabled={currentIndex === deck.slides.length - 1}
            className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-white border border-slate-700"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Thumbnail Selector Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-xl py-1">
          {deck.slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentIndex(idx)}
              className={`w-8 h-5 rounded text-[10px] font-bold border transition-all ${
                idx === currentIndex
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px]">Space</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px]">→</kbd> for next
        </div>
      </div>
    </div>
  );
};
