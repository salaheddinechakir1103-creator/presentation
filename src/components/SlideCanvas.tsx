import React, { useState } from 'react';
import { Slide, SlideLayout, PresentationTheme, CardItem, StatItem, TimelineItem, ComparisonItem } from '../types';
import { 
  Sparkles, 
  Wand2, 
  FileText, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown, 
  Rocket, 
  Shield, 
  Zap, 
  Target, 
  Users, 
  DollarSign, 
  Database, 
  Brain, 
  Globe, 
  Lock, 
  Cpu, 
  Quote as QuoteIcon,
  Layout,
  RefreshCw
} from 'lucide-react';

interface SlideCanvasProps {
  slide: Slide;
  theme: PresentationTheme;
  totalSlides: number;
  onUpdateSlide: (updated: Slide) => void;
  onOpenSpeakerNotes: () => void;
  onAskCopilotForSlide: (slide: Slide) => void;
}

const LAYOUT_OPTIONS: { id: SlideLayout; label: string }[] = [
  { id: 'title-hero', label: 'Title Hero' },
  { id: '3-column-cards', label: '3 Cards' },
  { id: 'stat-callouts', label: 'Big Stats' },
  { id: 'split-image-text', label: 'Split Image & Text' },
  { id: 'bullet-checklist', label: 'Checklist / Bullets' },
  { id: 'timeline-roadmap', label: 'Timeline' },
  { id: 'comparison-table', label: 'Comparison' },
  { id: 'quote-highlight', label: 'Quote' },
  { id: 'conclusion-cta', label: 'Conclusion CTA' },
];

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slide,
  theme,
  totalSlides,
  onUpdateSlide,
  onOpenSpeakerNotes,
  onAskCopilotForSlide
}) => {
  const [editingField, setEditingField] = useState<string | null>(null);

  // Helper to render dynamic Lucide icon
  const renderIcon = (iconName?: string) => {
    const props = { className: "w-5 h-5 text-cyan-400" };
    switch ((iconName || '').toLowerCase()) {
      case 'rocket': return <Rocket {...props} />;
      case 'shield': return <Shield {...props} />;
      case 'zap': return <Zap {...props} />;
      case 'target': return <Target {...props} />;
      case 'users': return <Users {...props} />;
      case 'trendingup': return <TrendingUp {...props} />;
      case 'dollarsign': return <DollarSign {...props} />;
      case 'database': return <Database {...props} />;
      case 'brain': return <Brain {...props} />;
      case 'globe': return <Globe {...props} />;
      case 'lock': return <Lock {...props} />;
      case 'cpu': return <Cpu {...props} />;
      default: return <Sparkles {...props} />;
    }
  };

  // Helper updates
  const updateSlideField = (field: keyof Slide, value: any) => {
    onUpdateSlide({
      ...slide,
      [field]: value
    });
  };

  const handleLayoutChange = (newLayout: SlideLayout) => {
    updateSlideField('layout', newLayout);
  };

  return (
    <div className="flex-1 bg-slate-950 flex flex-col items-center justify-between p-4 overflow-y-auto min-h-0">
      {/* Top Layout Quick Selector */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-3 text-xs bg-slate-900/90 border border-slate-800 rounded-xl p-2 shrink-0">
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-cyan-400" />
          <span className="font-bold text-slate-300">Layout:</span>
          <select
            value={slide.layout}
            onChange={(e) => handleLayoutChange(e.target.value as SlideLayout)}
            className="bg-slate-800 text-cyan-300 border border-slate-700 font-semibold px-2.5 py-1 rounded-md outline-none cursor-pointer"
          >
            {LAYOUT_OPTIONS.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSpeakerNotes}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium"
            title="Edit Presenter Speaker Notes"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>Speaker Notes {slide.speakerNotes ? '✓' : ''}</span>
          </button>
          <button
            onClick={() => onAskCopilotForSlide(slide)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-purple-900/40 hover:bg-purple-900/60 text-purple-200 border border-purple-700/50 font-medium"
            title="Ask AI to improve or rewrite slide"
          >
            <Wand2 className="w-3.5 h-3.5 text-purple-400" />
            <span>AI Edit</span>
          </button>
        </div>
      </div>

      {/* Main 16:9 Canvas Slide Container */}
      <div className="w-full max-w-4xl aspect-[16/9] shadow-2xl rounded-2xl border overflow-hidden relative flex flex-col justify-between p-8 transition-all duration-300 select-text"
        style={{
          backgroundColor: theme.colors.bg,
          borderColor: theme.mode === 'dark' ? '#1e293b' : '#e2e8f0',
          color: theme.colors.text
        }}
      >
        {/* Slide Header Section */}
        <div className="relative z-10">
          {/* Category Badge */}
          <div className="flex items-center justify-between mb-2">
            <input
              type="text"
              value={slide.category || ''}
              onChange={(e) => updateSlideField('category', e.target.value)}
              placeholder="+ ADD CATEGORY BADGE"
              className="text-xs font-black tracking-widest uppercase bg-transparent outline-none border-b border-transparent hover:border-slate-500/30 focus:border-cyan-500 w-auto"
              style={{ color: theme.colors.accent }}
            />
            <span className="text-xs font-bold opacity-40">
              {slide.slideNumber} / {totalSlides}
            </span>
          </div>

          {/* Title */}
          <textarea
            value={slide.title}
            onChange={(e) => updateSlideField('title', e.target.value)}
            rows={slide.layout === 'title-hero' ? 2 : 1}
            placeholder="Slide Title..."
            className={`w-full bg-transparent font-black tracking-tight border-b border-transparent hover:border-slate-500/20 focus:border-cyan-500 outline-none resize-none leading-tight ${
              slide.layout === 'title-hero' ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl'
            }`}
            style={{ color: theme.colors.text }}
          />

          {/* Subtitle */}
          {(slide.subtitle !== undefined || slide.layout === 'title-hero') && (
            <textarea
              value={slide.subtitle || ''}
              onChange={(e) => updateSlideField('subtitle', e.target.value)}
              rows={1}
              placeholder="Subtitle or key focus phrase..."
              className="w-full bg-transparent text-sm md:text-base font-medium opacity-80 border-b border-transparent hover:border-slate-500/20 focus:border-cyan-500 outline-none resize-none mt-1"
            />
          )}
        </div>

        {/* Dynamic Slide Body Content Based On Layout */}
        <div className="my-auto py-3 relative z-10 flex-1 flex flex-col justify-center">

          {/* LAYOUT 1: TITLE HERO */}
          {slide.layout === 'title-hero' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-xl border bg-black/10 backdrop-blur-sm"
                  style={{ borderColor: `${theme.colors.accent}40` }}>
                  <Sparkles className="w-6 h-6 shrink-0 text-cyan-400 mt-0.5" />
                  <p className="text-sm md:text-base font-medium leading-relaxed">
                    {slide.bulletPoints?.[0] || 'Key takeaway presentation overview.'}
                  </p>
                </div>

                {slide.bulletPoints && slide.bulletPoints.length > 1 && (
                  <div className="grid grid-cols-1 gap-2">
                    {slide.bulletPoints.slice(1).map((pt, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-2 text-xs md:text-sm opacity-90">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Side Visual Hero Photo */}
              <div className="md:col-span-5 h-44 md:h-52 relative rounded-xl overflow-hidden border border-slate-700/60 shadow-xl group">
                <img
                  src={slide.imageUrl || "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80"}
                  alt={slide.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider truncate">
                    {slide.title}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* LAYOUT 2: 3 COLUMN CARDS */}
          {slide.layout === '3-column-cards' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(slide.cards || [
                { id: '1', title: 'Pillar 1', description: 'Core strategic advantage' },
                { id: '2', title: 'Pillar 2', description: 'Scalable infrastructure' },
                { id: '3', title: 'Pillar 3', description: 'High return on investment' }
              ]).map((card: CardItem, cIdx: number) => (
                <div
                  key={card.id || cIdx}
                  className="p-4 rounded-xl border flex flex-col justify-between space-y-2 shadow-sm transition-transform hover:scale-[1.01]"
                  style={{
                    backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.05)' : '#ffffff',
                    borderColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e2e8f0'
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-lg bg-cyan-500/10">
                      {renderIcon(card.icon)}
                    </div>
                    {card.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                        {card.badge}
                      </span>
                    )}
                  </div>

                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => {
                      const updatedCards = [...(slide.cards || [])];
                      updatedCards[cIdx] = { ...card, title: e.target.value };
                      updateSlideField('cards', updatedCards);
                    }}
                    className="font-bold text-sm bg-transparent outline-none border-b border-transparent focus:border-cyan-500"
                  />

                  <textarea
                    value={card.description}
                    onChange={(e) => {
                      const updatedCards = [...(slide.cards || [])];
                      updatedCards[cIdx] = { ...card, description: e.target.value };
                      updateSlideField('cards', updatedCards);
                    }}
                    rows={3}
                    className="text-xs opacity-80 bg-transparent outline-none resize-none leading-relaxed"
                  />
                </div>
              ))}
            </div>
          )}

          {/* LAYOUT 3: STAT CALLOUTS */}
          {slide.layout === 'stat-callouts' && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {(slide.stats || [
                { id: '1', value: '$12.5M', label: 'Total Addressable Market', change: '+45%' },
                { id: '2', value: '98.4%', label: 'Customer Satisfaction Score', change: '+12%' },
                { id: '3', value: '3.2x', label: 'Faster Time to Market', change: 'Top Tier' }
              ]).map((stat: StatItem, sIdx: number) => (
                <div
                  key={stat.id || sIdx}
                  className="p-4 rounded-xl border flex flex-col justify-center space-y-1"
                  style={{
                    backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#ffffff',
                    borderColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e2e8f0'
                  }}
                >
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => {
                      const updatedStats = [...(slide.stats || [])];
                      updatedStats[sIdx] = { ...stat, value: e.target.value };
                      updateSlideField('stats', updatedStats);
                    }}
                    className="font-black text-3xl md:text-4xl bg-transparent outline-none tracking-tight"
                    style={{ color: theme.colors.accent }}
                  />

                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      const updatedStats = [...(slide.stats || [])];
                      updatedStats[sIdx] = { ...stat, label: e.target.value };
                      updateSlideField('stats', updatedStats);
                    }}
                    className="font-semibold text-xs opacity-90 bg-transparent outline-none"
                  />

                  {stat.change && (
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {stat.change}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* LAYOUT 4: SPLIT IMAGE & TEXT */}
          {slide.layout === 'split-image-text' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-3">
                {(slide.bulletPoints || ['Key market insight point 1', 'Strategic advantage point 2']).map((pt, pIdx) => (
                  <div key={pIdx} className="flex items-start gap-2 text-xs md:text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-cyan-400 mt-0.5" />
                    <textarea
                      value={pt}
                      onChange={(e) => {
                        const newPts = [...(slide.bulletPoints || [])];
                        newPts[pIdx] = e.target.value;
                        updateSlideField('bulletPoints', newPts);
                      }}
                      rows={2}
                      className="w-full bg-transparent outline-none resize-none"
                    />
                  </div>
                ))}
              </div>

              {/* Modern Graphic Photo Banner */}
              <div className="relative group rounded-xl overflow-hidden border border-slate-700 shadow-xl h-48 md:h-56">
                <img
                  src={slide.imageUrl || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80"}
                  alt={slide.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-3">
                  <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider truncate">
                    {slide.imagePrompt || slide.title}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* LAYOUT 5: BULLET CHECKLIST */}
          {(slide.layout === 'bullet-checklist' || slide.layout === 'chart-data') && (
            <div className="space-y-3 max-w-3xl">
              {(slide.bulletPoints || [
                'Accelerated growth through AI workflow automation',
                'Seamless cross-platform data integration',
                'Enterprise grade security and privacy standards'
              ]).map((pt, pIdx) => (
                <div 
                  key={pIdx}
                  className="p-3 rounded-xl border flex items-center gap-3 bg-slate-900/30 border-slate-800"
                >
                  <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 font-bold text-xs">
                    {pIdx + 1}
                  </div>
                  <input
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const newPts = [...(slide.bulletPoints || [])];
                      newPts[pIdx] = e.target.value;
                      updateSlideField('bulletPoints', newPts);
                    }}
                    className="w-full bg-transparent text-xs md:text-sm font-medium outline-none"
                  />
                  <button
                    onClick={() => {
                      const newPts = (slide.bulletPoints || []).filter((_, idx) => idx !== pIdx);
                      updateSlideField('bulletPoints', newPts);
                    }}
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <button
                onClick={() => {
                  const newPts = [...(slide.bulletPoints || []), 'New key point item...'];
                  updateSlideField('bulletPoints', newPts);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 py-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Bullet Point</span>
              </button>
            </div>
          )}

          {/* LAYOUT 6: TIMELINE ROADMAP */}
          {slide.layout === 'timeline-roadmap' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
              {(slide.timeline || [
                { id: '1', phase: 'PHASE 1', title: 'Discovery & Design', description: 'Architecture & prototype testing', date: 'Q1 2026' },
                { id: '2', phase: 'PHASE 2', title: 'Global Launch', description: 'Scale infrastructure across markets', date: 'Q2 2026' },
                { id: '3', phase: 'PHASE 3', title: 'Ecosystem Growth', description: 'Partner integrations & AI features', date: 'Q3 2026' }
              ]).map((tItem: TimelineItem, tIdx: number) => (
                <div
                  key={tItem.id || tIdx}
                  className="p-4 rounded-xl border flex flex-col justify-between space-y-2 relative"
                  style={{
                    backgroundColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#ffffff',
                    borderColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e2e8f0'
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold text-cyan-400">
                    <span>{tItem.phase}</span>
                    <span>{tItem.date}</span>
                  </div>
                  <input
                    type="text"
                    value={tItem.title}
                    onChange={(e) => {
                      const updated = [...(slide.timeline || [])];
                      updated[tIdx] = { ...tItem, title: e.target.value };
                      updateSlideField('timeline', updated);
                    }}
                    className="font-bold text-sm bg-transparent outline-none"
                  />
                  <textarea
                    value={tItem.description}
                    onChange={(e) => {
                      const updated = [...(slide.timeline || [])];
                      updated[tIdx] = { ...tItem, description: e.target.value };
                      updateSlideField('timeline', updated);
                    }}
                    rows={2}
                    className="text-xs opacity-80 bg-transparent outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* LAYOUT 7: QUOTE HIGHLIGHT */}
          {slide.layout === 'quote-highlight' && (
            <div className="p-6 rounded-2xl border bg-black/20 backdrop-blur-md border-cyan-500/30 flex flex-col justify-center items-center text-center space-y-4 max-w-2xl mx-auto">
              <QuoteIcon className="w-8 h-8 text-cyan-400 opacity-80" />
              <textarea
                value={slide.quote?.text || 'Innovation distinguishes between a leader and a follower. Building the future starts today.'}
                onChange={(e) => updateSlideField('quote', { ...slide.quote, text: e.target.value })}
                rows={3}
                className="w-full bg-transparent text-lg md:text-xl font-serif italic text-center outline-none resize-none leading-relaxed"
              />
              <div className="flex flex-col items-center text-xs">
                <input
                  type="text"
                  value={slide.quote?.author || 'Executive Strategic Leader'}
                  onChange={(e) => updateSlideField('quote', { ...slide.quote, author: e.target.value })}
                  className="font-bold text-center bg-transparent outline-none text-cyan-400"
                />
                <input
                  type="text"
                  value={slide.quote?.role || 'Global Director'}
                  onChange={(e) => updateSlideField('quote', { ...slide.quote, role: e.target.value })}
                  className="opacity-70 text-center bg-transparent outline-none"
                />
              </div>
            </div>
          )}

          {/* LAYOUT 8: CONCLUSION CTA */}
          {slide.layout === 'conclusion-cta' && (
            <div className="text-center py-6 space-y-4">
              <div className="inline-flex p-4 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-xl shadow-cyan-500/20">
                <Rocket className="w-8 h-8" />
              </div>
              <p className="text-base md:text-lg font-bold max-w-xl mx-auto">
                Ready to transform your vision into reality? Let's build together.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <span className="px-5 py-2.5 rounded-xl font-bold text-xs bg-cyan-500 text-slate-950 shadow-lg">
                  Get Started Today
                </span>
                <span className="px-5 py-2.5 rounded-xl font-bold text-xs border border-slate-700 bg-slate-900/50">
                  contact@slidestudio.ai
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Footer Brand watermark */}
        <div className="relative z-10 flex items-center justify-between pt-3 border-t text-[10px] font-medium opacity-50"
          style={{ borderColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}>
          <span>SlideStudio AI Presentation Deck</span>
          <span>{slide.title}</span>
        </div>
      </div>

      {/* Bottom Footer Action Controls */}
      <div className="w-full max-w-4xl flex items-center justify-between mt-3 text-xs text-slate-400">
        <span>Click any text to edit inline directly</span>
        <span>Keyboard: Arrow Keys in Presenter Mode</span>
      </div>
    </div>
  );
};
