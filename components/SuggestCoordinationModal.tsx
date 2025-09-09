
import React, { useState } from 'react';
import { Modal } from './common/Modal';
import { Season, StylePref, TpoTag, CoordinationRequest } from '../types';

interface SuggestCoordinationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: CoordinationRequest) => void;
}

const enumToString = (e: object) => Object.values(e);

export const SuggestCoordinationModal: React.FC<SuggestCoordinationModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [tpo, setTpo] = useState<TpoTag[]>([TpoTag.Dining]);
  const [season, setSeason] = useState<Season>(Season.Awase);
  const [stylePref, setStylePref] = useState<StylePref>(StylePref.Subdued);

  const handleSubmit = () => {
    // FIX: Corrected property name from `stylePref` to `style_pref` to match CoordinationRequest interface.
    onSubmit({ tpo, season, style_pref: stylePref });
    onClose();
  };
  
  const handleTpoToggle = (tag: TpoTag) => {
    setTpo(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="コーディネートを提案">
      <div className="space-y-6">
        <div>
          <label className="block text-lg font-semibold text-sumi mb-2">TPO (複数選択可)</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {enumToString(TpoTag).map(tag => (
              <button
                key={tag}
                onClick={() => handleTpoToggle(tag)}
                className={`p-3 text-center rounded-lg border-2 transition-all ${
                  tpo.includes(tag)
                    ? 'bg-kompeki text-white border-kompeki font-semibold'
                    : 'bg-white text-gray-800 border-gray-200 hover:border-kompeki/50'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-lg font-semibold text-sumi mb-2">季節</label>
          <div className="grid grid-cols-3 gap-2">
            {enumToString(Season).map(s => (
              <button
                key={s}
                onClick={() => setSeason(s)}
                className={`p-3 text-center rounded-lg border-2 transition-all ${
                  season === s
                    ? 'bg-kompeki text-white border-kompeki font-semibold'
                    : 'bg-white text-gray-800 border-gray-200 hover:border-kompeki/50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-lg font-semibold text-sumi mb-2">スタイルの好み</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {enumToString(StylePref).map(style => (
              <button
                key={style}
                onClick={() => setStylePref(style)}
                className={`p-3 text-center rounded-lg border-2 transition-all ${
                  stylePref === style
                    ? 'bg-kompeki text-white border-kompeki font-semibold'
                    : 'bg-white text-gray-800 border-gray-200 hover:border-kompeki/50'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
        
        <div className="pt-4 flex justify-end">
          <button
            onClick={handleSubmit}
            className="px-8 py-3 bg-kincha text-white font-bold rounded-lg shadow-md hover:bg-kincha/90 transition-all"
          >
            提案を見る
          </button>
        </div>
      </div>
    </Modal>
  );
};
