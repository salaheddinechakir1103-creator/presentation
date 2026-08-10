import React, { useState, useEffect } from 'react';
import { PresentationDeck, Slide, PresentationOptions } from './types';
import { PRESENTATION_THEMES, getThemeById } from './data/themes';
import { Header } from './components/Header';
import { SlideThumbnailList } from './components/SlideThumbnailList';
import { SlideCanvas } from './components/SlideCanvas';
import { GeneratorModal } from './components/GeneratorModal';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { SpeakerNotesModal } from './components/SpeakerNotesModal';
import { AICopilotDrawer } from './components/AICopilotDrawer';
import { PresenterMode } from './components/PresenterMode';
import { Sparkles, Presentation as PresIcon, Plus } from 'lucide-react';

// Sample Default Deck on startup so user sees live presentation immediately
const DEFAULT_INITIAL_DECK: PresentationDeck = {
  id: 'deck-default-1',
  title: 'AI Presentation Generator',
  subtitle: 'Create Modern PowerPoint & Canva Style Decks with Gemini AI',
  topic: 'AI Presentation Generator',
  themeId: 'modern-dark',
  createdAt: new Date().toISOString(),
  slides: [
    {
      id: 'slide-1',
      slideNumber: 1,
      layout: 'title-hero',
      title: 'AI Presentation Generator',
      subtitle: 'Transform any topic into a modern, professional slide deck in seconds',
      category: 'WELCOME',
      bulletPoints: [
        'Instant AI generation with structured slide layouts and narrative flow',
        'Direct inline text editing with live PowerPoint (.pptx) export',
        'Fullscreen interactive Presenter Mode with timer and speaker notes'
      ],
      speakerNotes: 'Welcome everyone! Today we are introducing SlideStudio AI, the next generation tool for crafting modern presentations.',
      imagePrompt: 'Modern glowing AI studio canvas with presentation slides'
    },
    {
      id: 'slide-2',
      slideNumber: 2,
      layout: '3-column-cards',
      title: 'Key Product Advantages',
      subtitle: 'Why professionals and creators choose SlideStudio AI',
      category: 'CORE FEATURES',
      cards: [
        {
          id: 'card-1',
          title: 'Smart Layout Variety',
          description: 'Automatic layout selection including stat callouts, timelines, comparison grids, and 3-column cards.',
          badge: 'POWERFUL',
          icon: 'Zap'
        },
        {
          id: 'card-2',
          title: 'PowerPoint Export',
          description: 'Download native .pptx presentation files ready for Microsoft PowerPoint, Google Slides, or Canva.',
          badge: 'NATIVE .PPTX',
          icon: 'Rocket'
        },
        {
          id: 'card-3',
          title: 'AI Copilot Assistant',
          description: 'Chat with Gemini to add slides, simplify bullet points, translate content, or generate speaker notes.',
          badge: 'GEMINI 3.6',
          icon: 'Brain'
        }
      ],
      speakerNotes: 'Focus on these three pillars: versatile layouts, native PowerPoint compatibility, and interactive AI assistance.'
    },
    {
      id: 'slide-3',
      slideNumber: 3,
      layout: 'stat-callouts',
      title: 'Proven Impact & Metrics',
      subtitle: 'Quantifiable efficiency gains for executive teams',
      category: 'RESULTS',
      stats: [
        { id: 'stat-1', value: '10x', label: 'Faster Slide Creation', change: '85% Time Saved' },
        { id: 'stat-2', value: '100%', label: 'Editable PPTX Compatibility', change: 'PowerPoint Ready' },
        { id: 'stat-3', value: '15+', label: 'Slide Deck Layout Styles', change: 'Zero AI Slop' }
      ],
      speakerNotes: 'Highlight how much time users save compared to building slide decks manually from scratch.'
    },
    {
      id: 'slide-4',
      slideNumber: 4,
      layout: 'conclusion-cta',
      title: 'Ready to Create Your Presentation?',
      subtitle: 'Click "New Presentation" above to enter any topic and generate your deck!',
      category: 'GET STARTED',
      speakerNotes: 'Invite the user to test entering their own topic or click the New Presentation button.'
    }
  ]
};

export default function App() {
  const [deck, setDeck] = useState<PresentationDeck | null>(DEFAULT_INITIAL_DECK);
  const [activeSlideId, setActiveSlideId] = useState<string>('slide-1');
  const [activeThemeId, setActiveThemeId] = useState<string>('modern-dark');
  
  // Quick topic generator input state
  const [quickTopic, setQuickTopic] = useState('');
  const [isQuickLoading, setIsQuickLoading] = useState(false);

  // UI Modals & Drawers
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isSpeakerNotesOpen, setIsSpeakerNotesOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isPresenterMode, setIsPresenterMode] = useState(false);

  // Active theme object
  const activeTheme = getThemeById(activeThemeId);

  // Active slide object
  const activeSlideIndex = deck?.slides.findIndex(s => s.id === activeSlideId) ?? 0;
  const activeSlide = deck?.slides[activeSlideIndex >= 0 ? activeSlideIndex : 0] || null;

  // Handle Quick Topic Generate directly from top bar
  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTopic.trim() || isQuickLoading) return;

    setIsQuickLoading(true);
    try {
      await handleGeneratePresentation({
        topic: quickTopic.trim(),
        slideCount: 6,
        tone: 'Startup Pitch',
        targetAudience: 'General Audience',
        language: 'Auto-detect',
        themeId: activeThemeId
      });
      setQuickTopic('');
    } catch (err: any) {
      alert('خطأ في توليد العرض: ' + (err.message || 'يرجى المحاولة مرة أخرى'));
    } finally {
      setIsQuickLoading(false);
    }
  };

  // Handle Generate Presentation API call
  const handleGeneratePresentation = async (options: PresentationOptions) => {
    const response = await fetch('/api/generate-presentation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || 'Failed to generate presentation');
    }

    const newDeck: PresentationDeck = await response.json();
    setDeck(newDeck);
    if (newDeck.slides.length > 0) {
      setActiveSlideId(newDeck.slides[0].id);
    }
    if (options.themeId) {
      setActiveThemeId(options.themeId);
    }
  };

  // Update Slide inline
  const handleUpdateSlide = (updatedSlide: Slide) => {
    if (!deck) return;
    const newSlides = deck.slides.map(s => s.id === updatedSlide.id ? updatedSlide : s);
    setDeck({
      ...deck,
      slides: newSlides
    });
  };

  // Add Blank Slide
  const handleAddSlide = () => {
    if (!deck) return;
    const newSlideNumber = deck.slides.length + 1;
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      slideNumber: newSlideNumber,
      layout: '3-column-cards',
      title: `Slide ${newSlideNumber} Title`,
      subtitle: 'Add subtitle or key message here',
      category: 'NEW SECTION',
      cards: [
        { id: 'c1', title: 'Point 1', description: 'Description of key point 1' },
        { id: 'c2', title: 'Point 2', description: 'Description of key point 2' },
        { id: 'c3', title: 'Point 3', description: 'Description of key point 3' }
      ]
    };
    setDeck({
      ...deck,
      slides: [...deck.slides, newSlide]
    });
    setActiveSlideId(newSlide.id);
  };

  // Duplicate Slide
  const handleDuplicateSlide = (slideId: string) => {
    if (!deck) return;
    const targetIdx = deck.slides.findIndex(s => s.id === slideId);
    if (targetIdx < 0) return;

    const sourceSlide = deck.slides[targetIdx];
    const duplicated: Slide = {
      ...sourceSlide,
      id: `slide-dup-${Date.now()}`,
      title: `${sourceSlide.title} (Copy)`,
      slideNumber: sourceSlide.slideNumber + 1
    };

    const newSlides = [...deck.slides];
    newSlides.splice(targetIdx + 1, 0, duplicated);

    // Recalculate slide numbers
    const renumbered = newSlides.map((s, idx) => ({ ...s, slideNumber: idx + 1 }));

    setDeck({
      ...deck,
      slides: renumbered
    });
    setActiveSlideId(duplicated.id);
  };

  // Delete Slide
  const handleDeleteSlide = (slideId: string) => {
    if (!deck || deck.slides.length <= 1) return;
    const filtered = deck.slides.filter(s => s.id !== slideId);
    const renumbered = filtered.map((s, idx) => ({ ...s, slideNumber: idx + 1 }));

    setDeck({
      ...deck,
      slides: renumbered
    });

    if (activeSlideId === slideId) {
      setActiveSlideId(renumbered[0].id);
    }
  };

  // Move Slide up/down
  const handleMoveSlide = (slideId: string, direction: 'up' | 'down') => {
    if (!deck) return;
    const index = deck.slides.findIndex(s => s.id === slideId);
    if (index < 0) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= deck.slides.length) return;

    const newSlides = [...deck.slides];
    const [moved] = newSlides.splice(index, 1);
    newSlides.splice(targetIndex, 0, moved);

    const renumbered = newSlides.map((s, idx) => ({ ...s, slideNumber: idx + 1 }));

    setDeck({
      ...deck,
      slides: renumbered
    });
  };

  // Update Deck Title
  const handleUpdateDeckTitle = (newTitle: string) => {
    if (!deck) return;
    setDeck({
      ...deck,
      title: newTitle
    });
  };

  // Save Speaker Notes
  const handleSaveSpeakerNotes = (notesText: string) => {
    if (!activeSlide) return;
    handleUpdateSlide({
      ...activeSlide,
      speakerNotes: notesText
    });
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden font-sans antialiased">
      {/* Top Header Navigation */}
      <Header
        deck={deck}
        theme={activeTheme}
        onOpenGenerator={() => setIsGeneratorOpen(true)}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
        onStartPresenter={() => setIsPresenterMode(true)}
        onUpdateDeckTitle={handleUpdateDeckTitle}
        isCopilotOpen={isCopilotOpen}
      />

      {/* Quick Topic Generator Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2 flex items-center justify-between gap-3 shrink-0 z-10">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse shrink-0" />
          <span className="hidden sm:inline">أدخل أي موضوع لتوليد عرض تقديمي محترف بالصور:</span>
        </div>
        <form onSubmit={handleQuickSubmit} className="flex-1 max-w-xl flex items-center gap-2">
          <input
            type="text"
            value={quickTopic}
            onChange={(e) => setQuickTopic(e.target.value)}
            placeholder="أدخل الموضوع هنا (مثال: التجارة الإلكترونية، الذكاء الاصطناعي، التسويق الرقمي...)"
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={isQuickLoading || !quickTopic.trim()}
            className="px-4 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1.5 shrink-0 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isQuickLoading ? 'جاري التوليد...' : 'توليد العرض بالصور'}</span>
          </button>
        </form>
      </div>

      {/* Main Studio Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {deck && (
          <SlideThumbnailList
            deck={deck}
            activeSlideId={activeSlideId}
            theme={activeTheme}
            onSelectSlide={(id) => setActiveSlideId(id)}
            onAddSlide={handleAddSlide}
            onDuplicateSlide={handleDuplicateSlide}
            onDeleteSlide={handleDeleteSlide}
            onMoveSlide={handleMoveSlide}
          />
        )}

        {activeSlide ? (
          <SlideCanvas
            slide={activeSlide}
            theme={activeTheme}
            totalSlides={deck?.slides.length || 1}
            onUpdateSlide={handleUpdateSlide}
            onOpenSpeakerNotes={() => setIsSpeakerNotesOpen(true)}
            onAskCopilotForSlide={(slide) => {
              setIsCopilotOpen(true);
            }}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="p-4 rounded-full bg-slate-900 border border-slate-800 text-cyan-400">
              <PresIcon className="w-12 h-12" />
            </div>
            <h2 className="text-xl font-bold">No Presentation Open</h2>
            <button
              onClick={() => setIsGeneratorOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-lg"
            >
              Create New Presentation
            </button>
          </div>
        )}

        {/* AI Copilot Side Drawer */}
        {deck && activeSlide && (
          <AICopilotDrawer
            isOpen={isCopilotOpen}
            deck={deck}
            activeSlide={activeSlide}
            onClose={() => setIsCopilotOpen(false)}
            onAddSlideFromAI={(newSlide) => {
              if (!deck) return;
              const renumbered = [...deck.slides, newSlide].map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
              setDeck({ ...deck, slides: renumbered });
              setActiveSlideId(newSlide.id);
            }}
            onUpdateSlideFromAI={handleUpdateSlide}
          />
        )}
      </div>

      {/* Modals */}
      <GeneratorModal
        isOpen={isGeneratorOpen}
        onGenerate={handleGeneratePresentation}
        onClose={() => setIsGeneratorOpen(false)}
      />

      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        activeThemeId={activeThemeId}
        onSelectTheme={(themeId) => setActiveThemeId(themeId)}
        onClose={() => setIsThemeModalOpen(false)}
      />

      <SpeakerNotesModal
        isOpen={isSpeakerNotesOpen}
        slide={activeSlide}
        onSaveNotes={handleSaveSpeakerNotes}
        onClose={() => setIsSpeakerNotesOpen(false)}
      />

      {/* Fullscreen Presenter Mode */}
      {isPresenterMode && deck && (
        <PresenterMode
          deck={deck}
          activeSlideIndex={activeSlideIndex}
          theme={activeTheme}
          onClose={() => setIsPresenterMode(false)}
        />
      )}
    </div>
  );
}
