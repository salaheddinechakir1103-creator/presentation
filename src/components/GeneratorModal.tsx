import React, { useState } from 'react';
import { PresentationOptions } from '../types';
import { PRESENTATION_TEMPLATES, PromptTemplate } from '../data/templates';
import { 
  Sparkles, 
  X, 
  Rocket, 
  Layers, 
  Users, 
  Globe, 
  Palette, 
  Brain, 
  ChevronRight,
  TrendingUp,
  Leaf,
  Cpu,
  CheckCircle2,
  Presentation
} from 'lucide-react';

interface GeneratorModalProps {
  isOpen: boolean;
  onGenerate: (options: PresentationOptions) => Promise<void>;
  onClose: () => void;
  isInitial?: boolean;
}

export const GeneratorModal: React.FC<GeneratorModalProps> = ({
  isOpen,
  onGenerate,
  onClose,
  isInitial = false
}) => {
  const [topic, setTopic] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [slideCount, setSlideCount] = useState<number>(8);
  const [tone, setTone] = useState<PresentationOptions['tone']>('Startup Pitch');
  const [targetAudience, setTargetAudience] = useState('Investors & Leadership Team');
  const [language, setLanguage] = useState<PresentationOptions['language']>('Auto-detect');
  const [selectedThemeId, setSelectedThemeId] = useState('modern-dark');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);

  if (!isOpen) return null;

  const handleApplyTemplate = (template: PromptTemplate) => {
    setTopic(template.options.topic);
    setAdditionalDetails(template.options.additionalDetails || '');
    setSlideCount(template.options.slideCount);
    setTone(template.options.tone);
    setTargetAudience(template.options.targetAudience);
    setLanguage(template.options.language);
    if (template.options.themeId) setSelectedThemeId(template.options.themeId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setGenerationStep(1);

    const stepInterval = setInterval(() => {
      setGenerationStep(s => (s < 4 ? s + 1 : s));
    }, 1200);

    try {
      await onGenerate({
        topic: topic.trim(),
        additionalDetails: additionalDetails.trim(),
        slideCount,
        tone,
        targetAudience,
        language,
        themeId: selectedThemeId
      });
      clearInterval(stepInterval);
      onClose();
    } catch (err) {
      clearInterval(stepInterval);
      alert('Failed to generate presentation. Please check your topic and try again.');
    } finally {
      setIsSubmitting(false);
      setGenerationStep(0);
    }
  };

  const STEPS_TEXT = [
    'Analyzing topic and key concepts...',
    'Structuring slide hierarchy & narrative flow...',
    'Designing visual layouts & data callouts...',
    'Generating presenter talking points & speaker notes...'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
              <Presentation className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Create AI Presentation Deck</h2>
              <p className="text-xs text-slate-400">Transform any topic into a modern, professional slide deck</p>
            </div>
          </div>
          {!isInitial && (
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Loading Overlay */}
        {isSubmitting ? (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin" />
              <Sparkles className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto" />
            </div>

            <div className="space-y-2 max-w-sm">
              <h3 className="text-base font-bold text-white">Generating Your Presentation</h3>
              <p className="text-xs text-cyan-400 font-semibold min-h-[20px]">
                {STEPS_TEXT[generationStep - 1] || STEPS_TEXT[0]}
              </p>
            </div>

            <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-500"
                style={{ width: `${(generationStep / 4) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="overflow-y-auto py-4 space-y-6 flex-1 pr-1">
            {/* Quick Templates Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Quick Prompt Templates
                </span>
                <span className="text-[11px] text-slate-500">Click to load</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {PRESENTATION_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="p-2.5 rounded-xl border border-slate-800/80 bg-slate-950/60 hover:bg-slate-800/80 hover:border-slate-700 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs text-slate-200 group-hover:text-cyan-400 truncate">
                        {tpl.title}
                      </span>
                      <ChevronRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400" />
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{tpl.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Form Inputs */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Topic Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-200">
                  Presentation Topic or Prompt <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. E-Commerce growth strategy in Morocco, AI in Healthcare 2026, SaaS Product Pitch..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 outline-none"
                />
              </div>

              {/* Additional Context */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-200">
                  Key Figures, Outline, or Specific Takeaways (Optional)
                </label>
                <textarea
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  rows={3}
                  placeholder="Mention key stats, products, competitors, or specific takeaways you want included..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 outline-none resize-none"
                />
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Number of Slides */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-200">
                    Slide Count ({slideCount} slides)
                  </label>
                  <input
                    type="range"
                    min={3}
                    max={15}
                    value={slideCount}
                    onChange={(e) => setSlideCount(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>3 slides</span>
                    <span>8 slides</span>
                    <span>15 slides</span>
                  </div>
                </div>

                {/* Tone */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-200">
                    Presentation Tone
                  </label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="Startup Pitch">Startup Pitch / Investment</option>
                    <option value="Professional">Corporate Professional</option>
                    <option value="Creative & Modern">Creative & Modern</option>
                    <option value="Educational">Educational & Research</option>
                    <option value="Minimalist">Minimalist Executive</option>
                    <option value="Tech & AI">Tech & Engineering</option>
                  </select>
                </div>

                {/* Language */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-200">
                    Language
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="Auto-detect">Auto-detect from Topic</option>
                    <option value="English">English</option>
                    <option value="Arabic">Arabic / Moroccan Darija</option>
                    <option value="French">French</option>
                    <option value="Spanish">Spanish</option>
                    <option value="German">German</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!topic.trim() || isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Presentation Deck</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
