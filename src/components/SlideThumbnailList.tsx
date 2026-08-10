import React from 'react';
import { PresentationDeck, Slide, PresentationTheme } from '../types';
import { Plus, Trash2, Copy, LayoutGrid, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';

interface SlideThumbnailListProps {
  deck: PresentationDeck;
  activeSlideId: string;
  theme: PresentationTheme;
  onSelectSlide: (slideId: string) => void;
  onAddSlide: () => void;
  onDuplicateSlide: (slideId: string) => void;
  onDeleteSlide: (slideId: string) => void;
  onMoveSlide: (slideId: string, direction: 'up' | 'down') => void;
}

export const SlideThumbnailList: React.FC<SlideThumbnailListProps> = ({
  deck,
  activeSlideId,
  theme,
  onSelectSlide,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide
}) => {
  return (
    <aside className="w-56 bg-slate-900 border-r border-slate-800 flex flex-col h-full select-none shrink-0">
      {/* Sidebar Header */}
      <div className="p-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <LayoutGrid className="w-3.5 h-3.5 text-cyan-400" />
          <span>SLIDES ({deck.slides.length})</span>
        </div>
        <button
          onClick={onAddSlide}
          className="flex items-center gap-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-[11px] font-semibold px-2 py-1 rounded transition-colors"
          title="Add new blank slide"
        >
          <Plus className="w-3 h-3" />
          <span>Slide</span>
        </button>
      </div>

      {/* Thumbnails Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {deck.slides.map((slide: Slide, index: number) => {
          const isActive = slide.id === activeSlideId;

          return (
            <div
              key={slide.id}
              className={`group relative rounded-xl border transition-all duration-150 p-2 cursor-pointer ${
                isActive 
                  ? 'border-cyan-500 bg-slate-800/90 shadow-md ring-1 ring-cyan-500/30' 
                  : 'border-slate-800/80 bg-slate-950/60 hover:bg-slate-800/60 hover:border-slate-700'
              }`}
              onClick={() => onSelectSlide(slide.id)}
            >
              {/* Slide Number Header */}
              <div className="flex items-center justify-between mb-1 text-[10px] text-slate-400 font-medium">
                <span className="flex items-center gap-1 font-bold">
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                    isActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="uppercase tracking-wider truncate max-w-[90px]">
                    {slide.layout.replace('-', ' ')}
                  </span>
                </span>

                {/* Quick Slide Controls */}
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                  {index > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveSlide(slide.id, 'up');
                      }}
                      className="p-1 hover:bg-slate-700 text-slate-300 rounded"
                      title="Move slide up"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                  )}
                  {index < deck.slides.length - 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveSlide(slide.id, 'down');
                      }}
                      className="p-1 hover:bg-slate-700 text-slate-300 rounded"
                      title="Move slide down"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateSlide(slide.id);
                    }}
                    className="p-1 hover:bg-slate-700 text-slate-300 rounded"
                    title="Duplicate slide"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  {deck.slides.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSlide(slide.id);
                      }}
                      className="p-1 hover:bg-rose-500/20 text-rose-400 rounded"
                      title="Delete slide"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Mini Slide Preview Box */}
              <div 
                className="w-full aspect-[16/9] rounded-lg p-2 border overflow-hidden relative flex flex-col justify-between"
                style={{ 
                  backgroundColor: theme.colors.bg, 
                  borderColor: isActive ? theme.colors.accent : (theme.mode === 'dark' ? '#1e293b' : '#e2e8f0'),
                  color: theme.colors.text
                }}
              >
                <div>
                  {slide.category && (
                    <div 
                      className="text-[7px] font-bold tracking-widest uppercase mb-0.5 truncate"
                      style={{ color: theme.colors.accent }}
                    >
                      {slide.category}
                    </div>
                  )}
                  <div className="text-[9px] font-bold line-clamp-1 leading-tight">
                    {slide.title || 'Untitled Slide'}
                  </div>
                  {slide.subtitle && (
                    <div className="text-[7px] opacity-70 line-clamp-1 mt-0.5">
                      {slide.subtitle}
                    </div>
                  )}
                </div>

                {/* Micro Visual Skeleton based on layout */}
                <div className="mt-1 flex-1 flex items-center justify-center opacity-60">
                  {slide.layout === '3-column-cards' && (
                    <div className="grid grid-cols-3 gap-1 w-full h-full">
                      <div className="rounded bg-current opacity-20" />
                      <div className="rounded bg-current opacity-20" />
                      <div className="rounded bg-current opacity-20" />
                    </div>
                  )}
                  {slide.layout === 'stat-callouts' && (
                    <div className="flex gap-1 w-full items-center justify-center">
                      <div className="text-[10px] font-black text-cyan-400">75%</div>
                      <div className="text-[10px] font-black text-blue-400">$2M</div>
                    </div>
                  )}
                  {slide.layout === 'split-image-text' && (
                    <div className="grid grid-cols-2 gap-1 w-full h-full">
                      <div className="rounded bg-slate-700/50" />
                      <div className="space-y-0.5">
                        <div className="h-1 bg-current opacity-30 rounded w-full" />
                        <div className="h-1 bg-current opacity-30 rounded w-3/4" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Slide Bottom Action */}
      <div className="p-3 border-t border-slate-800">
        <button
          onClick={onAddSlide}
          className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 rounded-lg border border-slate-700 transition-colors"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>Add New Slide</span>
        </button>
      </div>
    </aside>
  );
};
