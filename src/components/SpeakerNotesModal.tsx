import React, { useState, useEffect } from 'react';
import { Slide } from '../types';
import { FileText, X, Sparkles, Check } from 'lucide-react';

interface SpeakerNotesModalProps {
  isOpen: boolean;
  slide: Slide | null;
  onSaveNotes: (notes: string) => void;
  onClose: () => void;
}

export const SpeakerNotesModal: React.FC<SpeakerNotesModalProps> = ({
  isOpen,
  slide,
  onSaveNotes,
  onClose
}) => {
  const [notesText, setNotesText] = useState('');

  useEffect(() => {
    if (slide) {
      setNotesText(slide.speakerNotes || '');
    }
  }, [slide]);

  if (!isOpen || !slide) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Speaker Presenter Notes</h2>
              <p className="text-xs text-slate-400">Slide {slide.slideNumber}: {slide.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4">
          <label className="block text-xs font-medium text-slate-300 mb-2">
            Narrative talking points for presenter:
          </label>
          <textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            rows={6}
            placeholder="Write what you plan to say during this slide..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 focus:border-cyan-500 outline-none resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSaveNotes(notesText);
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md"
          >
            <Check className="w-4 h-4" />
            <span>Save Notes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
