import { create } from 'zustand';

export interface SharedTrashItem {
  id: string;
  name: string;
  dateModified: string;
  size: string;
  kind: string;
  content: string;
}

const INITIAL_TRASH_ITEMS: SharedTrashItem[] = [
  {
    id: 'tr1',
    name: 'Old_Draft_Notes.txt',
    dateModified: 'Oct 12, 2026, 3:00 PM',
    size: '12 KB',
    kind: 'Plain text',
    content: 'Eski taslak notlar ve arşivlenmiş stüdyo fikirleri — güvenle temizlenebilir.',
  },
];

interface TrashStoreState {
  items: SharedTrashItem[];
  emptyTrash: () => void;
  restoreItem: (id: string) => void;
}

export const useTrashStore = create<TrashStoreState>((set) => ({
  items: INITIAL_TRASH_ITEMS,
  emptyTrash: () => set({ items: [] }),
  restoreItem: (id: string) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
}));
