import React, { useState } from 'react';
import { PresentationDeck, Slide } from '../types';
import { Bot, Send, Sparkles, X, Plus, Wand2, Globe, FileText, CheckCircle } from 'lucide-react';

interface AICopilotDrawerProps {
  isOpen: boolean;
  deck: PresentationDeck;
  activeSlide: Slide;
  onClose: () => void;
  onAddSlideFromAI: (newSlide: Slide) => void;
  onUpdateSlideFromAI: (updatedSlide: Slide) => void;
}

export const AICopilotDrawer: React.FC<AICopilotDrawerProps> = ({
  isOpen,
  deck,
  activeSlide,
  onClose,
  onAddSlideFromAI,
  onUpdateSlideFromAI
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    { role: 'assistant', text: `Hi! I am your AI Presentation Assistant. How would you like me to enhance "${deck.title}" or Slide ${activeSlide.slideNumber}?` }
  ]);

  if (!isOpen) return null;

  const handleSendPrompt = async (actionType: 'add_slide' | 'modify_slide' | 'chat', customPrompt?: string) => {
    const textToSend = customPrompt || promptInput;
    if (!textToSend.trim() || isLoading) return;

    setPromptInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: textToSend }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionType,
          userPrompt: textToSend,
          currentSlide: activeSlide,
          presentationTitle: deck.title,
          presentationTopic: deck.topic
        })
      });

      const data = await response.json();

      if (data.error) {
        setChatHistory(prev => [...prev, { role: 'assistant', text: `Error: ${data.error}` }]);
      } else if (actionType === 'add_slide' && data.slide) {
        onAddSlideFromAI(data.slide);
        setChatHistory(prev => [...prev, { role: 'assistant', text: `✓ Added new slide "${data.slide.title}" to your presentation!` }]);
      } else if (actionType === 'modify_slide' && data.slide) {
        onUpdateSlideFromAI(data.slide);
        setChatHistory(prev => [...prev, { role: 'assistant', text: `✓ Updated Slide ${activeSlide.slideNumber} based on your instructions!` }]);
      } else {
        setChatHistory(prev => [...prev, { role: 'assistant', text: data.message || 'Done!' }]);
      }
    } catch (err: any) {
      setChatHistory(prev => [...prev, { role: 'assistant', text: 'Failed to contact AI Copilot. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full z-20 shrink-0 select-none">
      {/* Drawer Header */}
      <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white">AI Presentation Copilot</h3>
            <p className="text-[10px] text-slate-400">Gemini Powered Assistant</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Action Shortcut Chips */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/40 space-y-1.5">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Quick Magic Actions</p>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => handleSendPrompt('modify_slide', 'Rewrite this slide to be more concise and high impact.')}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] p-2 rounded-lg border border-slate-700 text-left transition-colors"
          >
            <Wand2 className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="truncate">Make Concise</span>
          </button>

          <button
            onClick={() => handleSendPrompt('modify_slide', 'Translate this slide into French.')}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] p-2 rounded-lg border border-slate-700 text-left transition-colors"
          >
            <Globe className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">Translate French</span>
          </button>

          <button
            onClick={() => handleSendPrompt('add_slide', 'Add a slide about key risk factors and mitigation strategy.')}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] p-2 rounded-lg border border-slate-700 text-left transition-colors"
          >
            <Plus className="w-3 h-3 text-purple-400 shrink-0" />
            <span className="truncate">+ Risk Factors</span>
          </button>

          <button
            onClick={() => handleSendPrompt('modify_slide', 'Generate detailed speaker talking points for this slide.')}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] p-2 rounded-lg border border-slate-700 text-left transition-colors"
          >
            <FileText className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="truncate">Speaker Notes</span>
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl text-xs leading-relaxed ${
              msg.role === 'user'
                ? 'bg-cyan-600/20 border border-cyan-500/30 text-cyan-100 ml-4'
                : 'bg-slate-800/80 border border-slate-700/80 text-slate-200 mr-2'
            }`}
          >
            {msg.text}
          </div>
        ))}
        {isLoading && (
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-purple-300 text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 animate-spin text-purple-400" />
            <span>AI is updating presentation...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="p-3 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt('modify_slide');
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Ask AI to edit or add slides..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !promptInput.trim()}
            className="p-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-lg shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </aside>
  );
};
