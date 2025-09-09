
import React, { useState } from 'react';
import { Item, CoordinationRequest, SuggestCoordinationResponse, ItemType } from './types';
import { AddItemModal } from './components/AddItemModal';
import { SuggestCoordinationModal } from './components/SuggestCoordinationModal';
import { CoordinationResultDisplay } from './components/CoordinationResultDisplay';
import { suggestCoordination } from './services/geminiService';
import { Spinner } from './components/common/Spinner';
import { Icon } from './components/Icon';

type ModalType = 'ADD_ITEM' | 'SUGGEST_COORDINATION' | null;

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

const App: React.FC = () => {
  const [inventory, setInventory] = useState<Item[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [coordinationResult, setCoordinationResult] = useState<SuggestCoordinationResponse | null>(null);

  const handleAddItem = (newItem: Item) => {
    setInventory(prev => [...prev, newItem]);
  };

  const handleSuggestCoordination = async (request: CoordinationRequest) => {
    setIsLoading(true);
    setCoordinationResult(null);
    try {
      const result = await suggestCoordination(request, inventory);
      setCoordinationResult(result);
    } catch (error) {
      console.error("Failed to get coordination suggestions:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const Header: React.FC = () => (
    <header className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
                <div className="flex items-center space-x-2">
                    <Icon name="kimono" className="h-8 w-8 text-kompeki"/>
                    <h1 className="text-2xl font-bold text-sumi">着物コーデ在庫アシスタント</h1>
                </div>
                <div className="flex items-center space-x-2">
                    <button 
                        onClick={() => setActiveModal('SUGGEST_COORDINATION')}
                        className="flex items-center gap-2 bg-kincha text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-kincha/90 transition-all transform hover:scale-105"
                    >
                        <Icon name="suggestion" className="w-5 h-5" />
                        <span>コーデ提案</span>
                    </button>
                    <button 
                        onClick={() => setActiveModal('ADD_ITEM')}
                        className="flex items-center gap-2 bg-kompeki text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:bg-kompeki/90 transition-all transform hover:scale-105"
                    >
                       <Icon name="add" className="w-5 h-5" />
                       <span>アイテム登録</span>
                    </button>
                </div>
            </div>
        </div>
    </header>
  );

  const InventoryGrid: React.FC = () => {
      const categoryOrder: ItemType[] = [
        ItemType.Kimono,
        ItemType.Obi,
        ItemType.Obijime,
        ItemType.Obiage,
        ItemType.Obidome,
        ItemType.Haneri,
        ItemType.Juban,
        ItemType.Zori,
        ItemType.Bag,
        ItemType.Others,
    ];

    const groupedInventory = inventory.reduce((acc, item) => {
      (acc[item.type] = acc[item.type] || []).push(item);
      return acc;
    }, {} as Record<ItemType, Item[]>);


      return(
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h2 className="text-2xl font-bold text-sumi mb-6 flex items-center gap-3">
                <Icon name="inventory" className="w-7 h-7 text-kompeki" />
                あなたの持ち物
            </h2>
            {inventory.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-gray-300 rounded-lg bg-white/50">
                    <Icon name="kimono" className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600">在庫はまだありません</h3>
                    <p className="text-gray-400 mt-2">右上の「アイテム登録」ボタンから最初の着物を追加しましょう！</p>
                </div>
            ) : (
                <div className="space-y-12">
                    {categoryOrder.map(category => {
                        const items = groupedInventory[category];
                        if (!items || items.length === 0) {
                            return null;
                        }
                        return (
                            <section key={category}>
                                <h3 className="text-xl font-semibold text-sumi/80 pb-2 mb-4 border-b-2 border-kompeki/20">
                                    {itemTypeToJapanese[category] || category}
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                                    {items.map(item => (
                                        <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden group transform hover:-translate-y-1 transition-transform duration-300 border border-gray-200">
                                        <div className="aspect-square">
                                            <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="p-3">
                                            <p className="font-bold text-sm text-sumi truncate">{item.name}</p>
                                            <p className="text-xs text-gray-500">{itemTypeToJapanese[item.type] || item.type}</p>
                                        </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </div>
    );
  };
  
  return (
    <div className="min-h-screen bg-sakura/30 font-sans">
      <Header />
      <main>
        {isLoading && (
            <div className="fixed inset-0 bg-white/70 z-50 flex items-center justify-center">
                 <Spinner text="AIが最適なコーディネートを考案中です..." />
            </div>
        )}
        <InventoryGrid />
      </main>
      
      <AddItemModal
        isOpen={activeModal === 'ADD_ITEM'}
        onClose={() => setActiveModal(null)}
        onAddItem={handleAddItem}
      />
      
      <SuggestCoordinationModal
        isOpen={activeModal === 'SUGGEST_COORDINATION'}
        onClose={() => setActiveModal(null)}
        onSubmit={handleSuggestCoordination}
      />

      {coordinationResult && (
        <CoordinationResultDisplay
            result={coordinationResult}
            inventory={inventory}
            onClose={() => setCoordinationResult(null)}
        />
      )}
    </div>
  );
};

export default App;
