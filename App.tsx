import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Eraser, CheckCircle2, Cloud, Type } from 'lucide-react';
import TopicCard from './components/TopicCard';
import PixelCat from './components/PixelCat';
import { fetchJiraIssues } from './services/jiraService';
import { Topic, TopicStatus, TopicColor } from './types';
import { useCanvasStore } from './store/canvasStore';

// Simple ID generator
const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  // Zustand store
  const {
    topics,
    canvasOffset,
    zoom,
    maxZIndex,
    addTopic: storeAddTopic,
    updateTopic,
    deleteTopic,
    setCanvasOffset,
    setZoom,
    bringToFront,
    clearCanvas: storeClearCanvas
  } = useCanvasStore();

  // Canvas panning state (local - doesn't need persistence)
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Refs for wheel handler (to avoid stale closures)
  const zoomRef = useRef(zoom);
  const canvasOffsetRef = useRef(canvasOffset);
  zoomRef.current = zoom;
  canvasOffsetRef.current = canvasOffset;

  // Decorative cats
  const [cats, setCats] = useState<Array<{ x: number; y: number; variant: number; flipped: boolean }>>([]);

  // Zoom constants
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 2;

  // Initial Welcome Topic - only on first visit (no persisted data)
  useEffect(() => {
    const hasVisited = localStorage.getItem('mindcanvas-storage');
    if (topics.length === 0 && !hasVisited) {
      storeAddTopic({
        id: generateId(),
        x: window.innerWidth / 2 - 160,
        y: window.innerHeight / 3,
        title: "Welcome to MindCanvas",
        content: "Double click to edit title or content.\nUse the input below to log your daily progress updates!",
        status: TopicStatus.ACTIVE,
        logs: [
          { id: '1', text: 'Created this card to track my ideas.', timestamp: Date.now() - 100000 },
          { id: '2', text: 'Started exploring the new features.', timestamp: Date.now() }
        ],
        color: TopicColor.WHITE,
        zIndex: 1,
        createdAt: Date.now(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Generate random cats on mount
  useEffect(() => {
    const numCats = 5 + Math.floor(Math.random() * 4); // 5-8 cats
    const newCats = Array.from({ length: numCats }, () => ({
      x: (Math.random() - 0.5) * 3000,
      y: (Math.random() - 0.5) * 3000,
      variant: Math.floor(Math.random() * 3),
      flipped: Math.random() > 0.5,
    }));
    setCats(newCats);
  }, []);

  const addTopic = useCallback(() => {
    // Place new topic in center of visible area (accounting for canvas offset)
    const newTopic: Topic = {
      id: generateId(),
      x: window.innerWidth / 2 - 160 - canvasOffset.x + (Math.random() * 40 - 20),
      y: window.innerHeight / 2 - 100 - canvasOffset.y + (Math.random() * 40 - 20),
      title: "",
      content: "",
      status: TopicStatus.ACTIVE,
      logs: [],
      color: TopicColor.WHITE,
      zIndex: maxZIndex + 1,
      createdAt: Date.now(),
      source: 'manual'
    };
    storeAddTopic(newTopic);
  }, [maxZIndex, canvasOffset, storeAddTopic]);

  const addLabel = useCallback(() => {
    const newLabel: Topic = {
      id: generateId(),
      x: window.innerWidth / 2 - 80 - canvasOffset.x,
      y: window.innerHeight / 2 - 20 - canvasOffset.y,
      title: "Section",
      content: "",
      status: TopicStatus.ACTIVE,
      logs: [],
      color: TopicColor.WHITE,
      zIndex: maxZIndex + 1,
      createdAt: Date.now(),
      source: 'manual',
      isLabel: true
    };
    storeAddTopic(newLabel);
  }, [maxZIndex, canvasOffset, storeAddTopic]);

  const handleJiraImport = async () => {
    const issues = await fetchJiraIssues();

    // Grid layout constants (for new cards only)
    const CARD_WIDTH = 320;
    const CARD_HEIGHT = 300;
    const GAP = 24;
    const COLS = 3;

    // Build map of existing Jira cards by key
    const existingByKey = new Map<string, Topic>();
    topics.forEach(t => {
      if (t.jiraKey) existingByKey.set(t.jiraKey, t);
    });

    // Separate new issues from existing ones
    const newIssues = issues.filter(issue => !existingByKey.has(issue.key));

    // Update existing cards (status only)
    issues.forEach(issue => {
      const existing = existingByKey.get(issue.key);
      if (existing) {
        const newStatus = issue.status.toLowerCase() === 'done'
          ? TopicStatus.COMPLETED
          : TopicStatus.ACTIVE;

        // Only update if status changed
        if (existing.status !== newStatus) {
          updateTopic(existing.id, {
            status: newStatus,
            logs: [{
              id: generateId(),
              text: `Status synced from Jira: ${issue.status}`,
              timestamp: Date.now()
            }, ...existing.logs]
          });
        }
      }
    });

    // Create new cards in grid layout
    const gridWidth = COLS * CARD_WIDTH + (COLS - 1) * GAP;
    const startX = (window.innerWidth / 2) - (gridWidth / 2) - canvasOffset.x;
    const startY = (window.innerHeight / 2 - 150) - canvasOffset.y;

    newIssues.forEach((issue, index) => {
      const col = index % COLS;
      const row = Math.floor(index / COLS);

      storeAddTopic({
        id: generateId(),
        x: startX + col * (CARD_WIDTH + GAP),
        y: startY + row * (CARD_HEIGHT + GAP),
        title: issue.summary,
        content: issue.description,
        status: issue.status.toLowerCase() === 'done' ? TopicStatus.COMPLETED : TopicStatus.ACTIVE,
        logs: [{
          id: generateId(),
          text: `Imported from Jira: ${issue.key}`,
          timestamp: Date.now()
        }],
        color: TopicColor.BLUE,
        zIndex: maxZIndex + index + 1,
        createdAt: Date.now(),
        externalLink: issue.link,
        source: 'jira',
        jiraKey: issue.key
      });
    });
  };

  const clearCanvas = () => {
    if (confirm("Are you sure you want to clear the canvas? This cannot be undone.")) {
      storeClearCanvas();
    }
  };

  // Canvas panning handlers
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only pan if clicking directly on canvas (not on a card or toolbar)
    if (e.target === e.currentTarget) {
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        offsetX: canvasOffset.x,
        offsetY: canvasOffset.y
      };
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    setCanvasOffset({
      x: panStartRef.current.offsetX + dx,
      y: panStartRef.current.offsetY + dy
    });
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
  };

  // Non-passive wheel handler to prevent browser zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e: WheelEvent) => {
      // Pinch zoom (ctrlKey is true for trackpad pinch gestures on macOS)
      if (e.ctrlKey) {
        e.preventDefault();
        e.stopPropagation();
        const delta = -e.deltaY * 0.01;
        const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoomRef.current + delta));
        setZoom(newZoom);
      } else {
        // Regular pan
        setCanvasOffset({
          x: canvasOffsetRef.current.x - e.deltaX,
          y: canvasOffsetRef.current.y - e.deltaY
        });
      }
    };

    // Add non-passive listener to allow preventDefault
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, [setZoom, setCanvasOffset]);

  const completedCount = topics.filter(t => t.status === TopicStatus.COMPLETED).length;

  return (
    <div
      ref={canvasRef}
      className={`w-screen h-screen bg-dot-pattern relative overflow-hidden select-none font-sans ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleCanvasMouseMove}
      onMouseUp={handleCanvasMouseUp}
      onMouseLeave={handleCanvasMouseUp}
      style={{
        backgroundPosition: `${canvasOffset.x}px ${canvasOffset.y}px`
      }}
    >
      {/* Canvas Layer with offset and zoom */}
      <div
        style={{
          transform: `translate(${canvasOffset.x}px, ${canvasOffset.y}px) scale(${zoom})`,
          transformOrigin: 'center center'
        }}
      >
        {/* Decorative cats (behind topics) */}
        {cats.map((cat, i) => (
          <PixelCat key={`cat-${i}`} x={cat.x} y={cat.y} variant={cat.variant} flipped={cat.flipped} />
        ))}

        {/* Topics */}
        {topics.map(topic => (
          <TopicCard
            key={topic.id}
            topic={topic}
            onUpdate={updateTopic}
            onDelete={deleteTopic}
            onBringToFront={bringToFront}
            zoom={zoom}
          />
        ))}
      </div>

      {/* Floating Toolbar */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-slate-200 pointer-events-auto transition-all hover:shadow-2xl hover:scale-105">
        
        <button
          onClick={addTopic}
          className="bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-xl transition-colors shadow-lg flex items-center gap-2 group"
          title="Add New Topic"
        >
          <Plus size={20} />
          <span className="font-medium pr-1">New Topic</span>
        </button>

        <button
          onClick={addLabel}
          className="p-3 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-xl transition-colors"
          title="Add Label"
        >
          <Type size={20} />
        </button>

        <div className="w-px h-8 bg-slate-200 mx-1"></div>

        <button
          onClick={handleJiraImport}
          className="p-3 hover:bg-blue-50 text-slate-500 hover:text-[#0052CC] rounded-xl transition-colors"
          title="Import from Jira"
        >
          <Cloud size={20} />
        </button>

        <button 
          onClick={clearCanvas}
          className="p-3 hover:bg-red-50 text-slate-500 hover:text-red-500 rounded-xl transition-colors"
          title="Clear Canvas"
        >
          <Eraser size={20} />
        </button>
        
        <div className="w-px h-8 bg-slate-200 mx-1"></div>
        
        <div className="px-3 flex flex-col items-end min-w-[100px]">
          <div className="text-xs text-slate-500 font-semibold uppercase tracking-wide">
            Workspace
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <CheckCircle2 size={14} className="text-emerald-500" />
            <span>{completedCount} / {topics.length} done</span>
          </div>
        </div>
      </div>

      {/* Brand */}
      <div className="absolute top-6 left-6 pointer-events-none select-none">
        <h1 className="font-black text-white text-2xl tracking-tight mb-1">MindCanvas</h1>
        <p className="text-slate-400 text-sm font-medium">oOoOoOoOoOoOoOoOoOoOo</p>
      </div>

    </div>
  );
};

export default App;
