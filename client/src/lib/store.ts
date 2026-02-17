import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Item {
  sku: string;
  name: string;
  gender: 'MALE' | 'FEMALE' | 'KIDS';
  color: string;
  size: string;
  quantity: number;
  purchasePrice: number;
}

interface StoreState {
  items: Item[];
  addItem: (item: Item) => void;
  updateStock: (sku: string, quantityDelta: number) => void;
  updateItem: (sku: string, updates: Partial<Item>) => void;
  deleteItem: (sku: string) => void;
  getItem: (sku: string) => Item | undefined;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) =>
        set((state) => {
          const existing = state.items.find((i) => i.sku === newItem.sku);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.sku === newItem.sku
                  ? { ...i, quantity: i.quantity + newItem.quantity, purchasePrice: newItem.purchasePrice } // Update price to latest? Or average? Let's just update to latest for simplicity in mockup
                  : i
              ),
            };
          }
          return { items: [...state.items, newItem] };
        }),
      updateStock: (sku, delta) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.sku === sku ? { ...i, quantity: i.quantity + delta } : i
          ),
        })),
      updateItem: (sku, updates) =>
        set((state) => ({
          items: state.items.map((i) => (i.sku === sku ? { ...i, ...updates } : i)),
        })),
      deleteItem: (sku) =>
        set((state) => ({
          items: state.items.filter((i) => i.sku !== sku),
        })),
      getItem: (sku) => get().items.find((i) => i.sku === sku),
    }),
    {
      name: 'warehouse-storage',
    }
  )
);

export const generateSKU = (name: string, gender: string, color: string, size: string) => {
  return `${name.toUpperCase()}_${gender.toUpperCase()}_${color.toUpperCase()}_${size.toUpperCase()}`.replace(/\s+/g, '');
};

export const playBeep = () => {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
  
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.1);
};
