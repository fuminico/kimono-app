import React, { useState, useCallback, useRef } from 'react';
import { Modal } from './common/Modal';
import { Spinner } from './common/Spinner';
import { analyzeItem } from '../services/geminiService';
import { Item, ItemType, KimonoKind, ObiKind, Season, Formality, Pattern, TpoTag, Material } from '../types';
import { Icon } from './Icon';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: Item) => void;
}

const enumToString = (e: object) => Object.values(e);

const itemTypeToJapanese: Record<string, string> = {
    "kimono": "着物",
    "obi": "帯",
    "obijime": "帯締",
    "obiage": "帯揚",
    "obidome": "帯留",
    "haneri": "半襟",
    "zori": "草履",
    "bag": "バッグ",
    "juban": "長襦袢",
    "others": "その他",
};


export const AddItemModal: React.FC<AddItemModalProps> = ({ isOpen, onClose, onAddItem }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<Partial<Item> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClose = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setHint('');
    setIsLoading(false);
    setAnalysisResult(null);
    onClose();
  }, [onClose]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setAnalysisResult(null);
    }
    // Reset the input value to allow selecting the same file again
    if (e.target) {
        e.target.value = '';
    }
  };

  const triggerFileInput = (capture: boolean) => {
      if (fileInputRef.current) {
          if (capture) {
              fileInputRef.current.setAttribute('capture', 'environment');
          } else {
              fileInputRef.current.removeAttribute('capture');
          }
          fileInputRef.current.click();
      }
  };


  const handleAnalyze = async () => {
    if (!imageFile) return;
    setIsLoading(true);
    try {
      const result = await analyzeItem(imageFile, hint);
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed:", error);
      // You could add error state handling here
      alert(error instanceof Error ? error.message : "解析中にエラーが発生しました。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (field: keyof Item, value: any) => {
    if (analysisResult) {
      setAnalysisResult({ ...analysisResult, [field]: value });
    }
  };
  
  const handleMultiSelectChange = (field: keyof Item, value: string) => {
    if (analysisResult) {
        const currentValues = (analysisResult[field] as string[] || []) as string[];
        const newValues = currentValues.includes(value)
            ? currentValues.filter(v => v !== value)
            : [...currentValues, value];
        setAnalysisResult({ ...analysisResult, [field]: newValues });
    }
  };


  const handleSave = () => {
    if (analysisResult) {
      onAddItem(analysisResult as Item);
      handleClose();
    }
  };

  const renderForm = () => {
    if (!analysisResult) return null;

    const renderSelect = (label: string, field: keyof Item, options: string[], translationMap?: Record<string, string>) => (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <select
          value={analysisResult[field] as string || ''}
          onChange={(e) => handleFormChange(field, e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-kompeki focus:border-kompeki"
        >
          {options.map(opt => <option key={opt} value={opt}>{translationMap ? translationMap[opt] || opt : opt}</option>)}
        </select>
      </div>
    );
    
    const renderMultiSelect = (label: string, field: keyof Item, options: string[]) => (
        <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {options.map(opt => (
                <button
                key={opt}
                onClick={() => handleMultiSelectChange(field, opt)}
                className={`text-sm p-2 border rounded-md transition-colors ${
                    (analysisResult[field] as string[] || []).includes(opt)
                    ? 'bg-kompeki text-white border-kompeki'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
                >
                {opt}
                </button>
            ))}
            </div>
        </div>
    );

    return (
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2 text-sumi">解析結果の確認・修正</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">名前</label>
                <input
                type="text"
                value={analysisResult.name || ''}
                onChange={(e) => handleFormChange('name', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-kompeki focus:border-kompeki"
                />
            </div>
            {renderSelect("種類", 'type', enumToString(ItemType), itemTypeToJapanese)}
        </div>

        {analysisResult.type === ItemType.Kimono && renderSelect("着物の種類", 'kimono_kind', enumToString(KimonoKind))}
        {analysisResult.type === ItemType.Obi && renderSelect("帯の種類", 'obi_kind', enumToString(ObiKind))}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderSelect("季節", 'season', enumToString(Season))}
            {renderSelect("格", 'formality', enumToString(Formality))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderSelect("柄", 'pattern', enumToString(Pattern))}
            {renderSelect("素材", 'material', ['正絹', '麻', '綿', '化繊', '混'])}
        </div>

        {renderMultiSelect("TPOタグ", 'use_tags', enumToString(TpoTag))}
        
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-kincha text-white font-bold rounded-lg shadow-md hover:bg-kincha/90 transition-all"
          >
            保存する
          </button>
        </div>
      </div>
    );
  };
  
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="新しいアイテムを登録">
      <div className="space-y-4">
        <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
            {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="mx-auto max-h-48 rounded-md" />
            ) : (
                <div className="text-gray-500 py-8">
                    <Icon name="kimono" className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p className="font-semibold">画像をアップロード</p>
                    <p className="text-sm">下のボタンから選択してください</p>
                </div>
            )}
        </div>

        <div className="grid grid-cols-2 gap-4">
            <button 
                onClick={() => triggerFileInput(false)}
                className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-white border border-kompeki text-kompeki font-semibold rounded-lg shadow-sm hover:bg-kompeki/10 transition-all"
            >
                ファイルを選択
            </button>
            <button 
                onClick={() => triggerFileInput(true)}
                className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-white border border-kompeki text-kompeki font-semibold rounded-lg shadow-sm hover:bg-kompeki/10 transition-all"
            >
                カメラで撮影
            </button>
        </div>
        
        <input 
            ref={fileInputRef} 
            id="file-upload" 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange} 
            className="hidden" 
        />
        
        <div>
          <label htmlFor="hint" className="block text-sm font-medium text-gray-700">ヒント (任意)</label>
          <input
            type="text"
            id="hint"
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder="例: 小紋・単衣・普段用かも"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-kompeki focus:border-kompeki"
          />
        </div>
        
        <button
          onClick={handleAnalyze}
          disabled={!imageFile || isLoading}
          className="w-full flex justify-center items-center gap-2 px-4 py-3 bg-kompeki text-white font-bold rounded-lg shadow-md hover:bg-kompeki/90 disabled:bg-gray-400 transition-all"
        >
          AIで解析する
        </button>
        
        {isLoading && <Spinner text="AIが画像を解析中です..." />}
        {analysisResult && renderForm()}
      </div>
    </Modal>
  );
};