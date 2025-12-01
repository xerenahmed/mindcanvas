import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Topic, TopicStatus, TopicColor } from '../types';

interface CanvasState {
  topics: Topic[];
  canvasOffset: { x: number; y: number };
  zoom: number;
  maxZIndex: number;

  // Actions
  setTopics: (topics: Topic[]) => void;
  addTopic: (topic: Topic) => void;
  updateTopic: (id: string, updates: Partial<Topic>) => void;
  deleteTopic: (id: string) => void;
  setCanvasOffset: (offset: { x: number; y: number }) => void;
  setZoom: (zoom: number) => void;
  bringToFront: (id: string) => void;
  clearCanvas: () => void;
}

export const useCanvasStore = create<CanvasState>()(
  persist(
    (set, get) => ({
      topics: [],
      canvasOffset: { x: 0, y: 0 },
      zoom: 1,
      maxZIndex: 1,

      setTopics: (topics) => set({ topics }),

      addTopic: (topic) => set((state) => ({
        topics: [...state.topics, topic],
        maxZIndex: Math.max(state.maxZIndex, topic.zIndex) + 1
      })),

      updateTopic: (id, updates) => set((state) => ({
        topics: state.topics.map(t => t.id === id ? { ...t, ...updates } : t)
      })),

      deleteTopic: (id) => set((state) => ({
        topics: state.topics.filter(t => t.id !== id)
      })),

      setCanvasOffset: (offset) => set({ canvasOffset: offset }),

      setZoom: (zoom) => set({ zoom }),

      bringToFront: (id) => set((state) => {
        const newMax = state.maxZIndex + 1;
        return {
          maxZIndex: newMax,
          topics: state.topics.map(t => t.id === id ? { ...t, zIndex: newMax } : t)
        };
      }),

      clearCanvas: () => set({ topics: [], maxZIndex: 1 }),
    }),
    {
      name: 'mindcanvas-storage',
    }
  )
);
