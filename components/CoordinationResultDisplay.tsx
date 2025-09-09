
import React, { useState, useEffect } from 'react';
import { SuggestCoordinationResponse, Item, ItemType, SuggestedItemSet } from '../types';
import { Icon } from './Icon';

interface CoordinationResultDisplayProps {
  result: SuggestCoordinationResponse;
  inventory: Item[];
  onClose: () => void;
}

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
    "others": "他",
};

const ItemLayer: React.FC<{ item?: Item; className: string; label: string; itemType?: ItemType; }> = ({ item, className, label, itemType }) => {
    const [isPortrait, setIsPortrait] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsPortrait(false);
        if (!item || !item.images[0]) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        const img = new Image();
        img.src = item.images[0];
        img.onload = () => {
            if (itemType === ItemType.Obi) {
                setIsPortrait(img.naturalHeight > img.naturalWidth);
            }
            setIsLoading(false);
        };
        img.onerror = () => {
            console.error("Failed to load image for orientation check:", item.images[0]);
            setIsLoading(false);
        };
    }, [item, itemType]);

    if (!item) {
        return (
            <div className={`${className} bg-gray-200/50 border border-dashed border-gray-400 flex items-center justify-center`}>
                <span className="text-xs text-gray-500">{label}</span>
            </div>
        );
    }

    const shouldRotate = itemType === ItemType.Obi && isPortrait;

    const innerStyle: React.CSSProperties = {
        backgroundImage: `url(${item.images[0]})`,
        transition: 'transform 0.2s ease-in-out',
    };

    if (shouldRotate && !isLoading) {
        // Scale factor chosen to ensure the rotated portrait image covers the landscape container
        innerStyle.transform = 'rotate(90deg) scale(2.5)';
    }

    return (
        <div title={item.name} className={`${className} overflow-hidden`}>
            <div
                style={innerStyle}
                className="w-full h-full bg-cover bg-center"
            />
        </div>
    );
};

const CoordinationDoll: React.FC<{ items: SuggestedItemSet; inventory: Item[] }> = ({ items, inventory }) => {
    const findItem = (id?: string) => id ? inventory.find(i => i.id === id) : undefined;
    
    const itemSet = {
        kimono: findItem(items.kimono),
        obi: findItem(items.obi),
        obijime: findItem(items.obijime),
        obiage: findItem(items.obiage),
        zori: findItem(items.zori),
        bag: findItem(items.bag),
    };

    return (
        <div className="flex flex-col items-center justify-center">
            <div className="relative w-48 h-64 md:w-52 md:h-72 bg-gray-100 rounded-md overflow-hidden shadow-inner">
                <ItemLayer item={itemSet.kimono} className="absolute inset-0 z-10" label="着物" itemType={ItemType.Kimono} />
                <ItemLayer item={itemSet.obiage} className="absolute top-[38%] left-[10%] w-[80%] h-[6%] z-20 rounded shadow-md" label="帯揚" itemType={ItemType.Obiage} />
                <ItemLayer item={itemSet.obi} className="absolute top-[40%] left-0 w-full h-[25%] shadow-xl z-30" label="帯" itemType={ItemType.Obi} />
                <ItemLayer item={itemSet.obijime} className="absolute top-1/2 -translate-y-1/2 left-[5%] w-[90%] h-[4%] z-40 rounded shadow-md" label="帯締" itemType={ItemType.Obijime}/>
            </div>
            <div className="flex gap-4 mt-4">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-md overflow-hidden border shadow-md">
                        <ItemLayer item={itemSet.zori} className="w-full h-full" label="草履" itemType={ItemType.Zori} />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">草履</p>
                </div>
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-md overflow-hidden border shadow-md">
                        <ItemLayer item={itemSet.bag} className="w-full h-full" label="バッグ" itemType={ItemType.Bag} />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">バッグ</p>
                </div>
            </div>
        </div>
    );
};


export const CoordinationResultDisplay: React.FC<CoordinationResultDisplayProps> = ({ result, inventory, onClose }) => {
  const findItem = (id: string) => inventory.find(item => item.id === id);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4" onClick={onClose}>
        <div 
            className="bg-sakura/50 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col animate-fade-in-up" 
            onClick={(e) => e.stopPropagation()}
        >
            <header className="flex items-center justify-between p-4 border-b border-gray-200/50 flex-shrink-0">
                <h2 className="text-xl font-bold text-sumi flex items-center gap-2">
                    <Icon name="suggestion" className="w-6 h-6 text-kincha" />
                    コーディネート提案
                </h2>
                <button onClick={onClose} className="text-gray-400 hover:text-sumi transition-colors" aria-label="Close">
                    <Icon name="close" className="w-6 h-6" />
                </button>
            </header>
            <main className="p-6 overflow-y-auto space-y-8">
                {result.candidates.map((candidate, index) => (
                    <div key={index} className="bg-white/80 p-5 rounded-xl shadow-md border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-bold text-kompeki">提案 {index + 1}</h3>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-kincha">{candidate.score}<span className="text-sm font-normal">点</span></p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                           <CoordinationDoll items={candidate.items} inventory={inventory} />

                           <div className="space-y-3 text-sm flex flex-col">
                                <div className="bg-green-50 p-3 rounded-lg">
                                    <h4 className="font-semibold text-green-800 mb-2 flex items-center gap-1.5"><Icon name="check" className="w-4 h-4"/> 良い点</h4>
                                    <ul className="list-disc list-inside text-green-700 space-y-1">
                                        {candidate.reasons.map((reason, i) => <li key={i}>{reason}</li>)}
                                    </ul>
                                </div>
                                <div className={`${candidate.conflicts[0] === '—' ? 'bg-gray-50' : 'bg-yellow-50'} p-3 rounded-lg`}>
                                     <h4 className={`font-semibold mb-2 flex items-center gap-1.5 ${candidate.conflicts[0] === '—' ? 'text-gray-800' : 'text-yellow-800'}`}>
                                        {candidate.conflicts[0] !== '—' && <Icon name="warn" className="w-4 h-4"/>}
                                        懸念点
                                    </h4>
                                    <ul className="list-disc list-inside text-yellow-700 space-y-1">
                                        {candidate.conflicts.map((conflict, i) => <li key={i}>{conflict}</li>)}
                                    </ul>
                                </div>

                                {candidate.alternatives.length > 0 && candidate.alternatives[0].with && (
                                     <div className="mt-4 bg-blue-50 p-3 rounded-lg">
                                        <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-1.5"><Icon name="arrow-path" className="w-4 h-4"/> 代替案</h4>
                                        {candidate.alternatives.map((alt, i) => {
                                            const newItem = findItem(alt.with);
                                            if (!newItem) return null;
                                            return (
                                                <div key={i} className="flex items-center gap-2">
                                                    <p className="text-sm text-blue-700">{itemTypeToJapanese[newItem.type] || newItem.type}を</p>
                                                    <div className="w-12 h-12 rounded-md overflow-hidden shadow-sm border border-gray-200" title={newItem.name}>
                                                        <img src={newItem.images[0]} alt={newItem.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <p className="text-sm text-blue-700">に変更</p>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </main>
        </div>
        <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
