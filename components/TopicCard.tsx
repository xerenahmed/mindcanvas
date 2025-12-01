import React, { useState, useRef, useEffect } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { Trash2, CheckCircle, Circle, GripHorizontal, Send, History, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { Topic, TopicStatus, TopicColor, TopicLog } from '../types';

interface TopicCardProps {
  topic: Topic;
  onUpdate: (id: string, updates: Partial<Topic>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  zoom: number;
}

const colorClasses: Record<TopicColor, string> = {
  [TopicColor.WHITE]: 'bg-white border-slate-200',
  [TopicColor.BLUE]: 'bg-blue-50 border-blue-200',
  [TopicColor.GREEN]: 'bg-emerald-50 border-emerald-200',
  [TopicColor.YELLOW]: 'bg-amber-50 border-amber-200',
  [TopicColor.RED]: 'bg-rose-50 border-rose-200',
  [TopicColor.PURPLE]: 'bg-purple-50 border-purple-200',
};

const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  onUpdate,
  onDelete,
  onBringToFront,
  zoom
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [logInput, setLogInput] = useState("");
  const controls = useDragControls();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [topic.content, isEditing]);

  const toggleStatus = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus = topic.status === TopicStatus.ACTIVE 
      ? TopicStatus.COMPLETED 
      : TopicStatus.ACTIVE;
    
    onUpdate(topic.id, { status: newStatus });
  };

  const addLog = () => {
    if (!logInput.trim()) return;
    
    const newLog: TopicLog = {
      id: Math.random().toString(36).substr(2, 9),
      text: logInput.trim(),
      timestamp: Date.now()
    };

    onUpdate(topic.id, {
      logs: [newLog, ...(topic.logs || [])]
    });
    setLogInput("");
  };

  const handleDragEnd = (_: any, info: any) => {
    onUpdate(topic.id, {
      x: topic.x + info.offset.x / zoom,
      y: topic.y + info.offset.y / zoom
    });
  };

  const isCompleted = topic.status === TopicStatus.COMPLETED;
  const isCollapsed = topic.collapsed ?? false;

  const toggleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate(topic.id, { collapsed: !isCollapsed });
  };

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(new Date(timestamp));
  };

  // Label-only card (like Figma frame titles)
  if (topic.isLabel) {
    return (
      <motion.div
        drag
        dragControls={controls}
        dragMomentum={false}
        dragListener={true}
        initial={{ x: topic.x, y: topic.y, scale: 0.9, opacity: 0 }}
        animate={{ x: topic.x, y: topic.y, scale: 1, opacity: 1, zIndex: topic.zIndex }}
        onDragEnd={handleDragEnd}
        onMouseDown={() => onBringToFront(topic.id)}
        className="absolute cursor-grab active:cursor-grabbing group"
        onDoubleClick={() => setIsEditing(true)}
      >
        {isEditing ? (
          <input
            autoFocus
            className="text-3xl font-bold bg-transparent outline-none text-white/90 placeholder:text-white/40"
            value={topic.title}
            onChange={(e) => onUpdate(topic.id, { title: e.target.value })}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
            placeholder="Label"
          />
        ) : (
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-white/80 select-none">
              {topic.title || 'Label'}
            </h2>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(topic.id);
              }}
              className="p-1.5 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 text-white/40 hover:text-red-400 transition-all"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      drag
      dragControls={controls}
      dragMomentum={false}
      dragListener={false} // Only drag via handle
      initial={{ x: topic.x, y: topic.y, scale: 0.9, opacity: 0 }}
      animate={{
        x: topic.x,
        y: topic.y,
        scale: 1,
        opacity: isCompleted ? 0.9 : 1,
        zIndex: topic.zIndex
      }}
      onDragEnd={handleDragEnd}
      onMouseDown={() => onBringToFront(topic.id)}
      className={`absolute w-80 rounded-xl shadow-lg border backdrop-blur-sm flex flex-col transition-colors duration-200 overflow-hidden ${colorClasses[topic.color]} ${isCompleted ? 'grayscale-[0.5]' : ''}`}
    >
      {/* Header / Drag Handle */}
      <div
        className={`flex items-center justify-between p-3 cursor-grab active:cursor-grabbing group bg-white/40 ${isCollapsed ? '' : 'border-b border-black/5'}`}
        onPointerDown={(e) => controls.start(e)}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
           <button
            onClick={toggleStatus}
            onPointerDown={(e) => e.stopPropagation()}
            className={`transition-colors shrink-0 ${isCompleted ? 'text-emerald-600' : 'text-slate-400 hover:text-emerald-500'}`}
            title={isCompleted ? "Mark as Active" : "Mark as Completed"}
          >
            {isCompleted ? <CheckCircle size={18} /> : <Circle size={18} />}
          </button>
          <GripHorizontal size={16} className="text-slate-400 shrink-0" />
          {isCollapsed && (
            <span className={`text-sm font-medium text-slate-700 truncate ${isCompleted ? 'line-through text-slate-400' : ''}`}>
              {topic.title || 'Untitled Topic'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={toggleCollapse}
            onPointerDown={(e) => e.stopPropagation()}
            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition-colors"
            title={isCollapsed ? "Expand" : "Collapse"}
          >
            {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
          {topic.externalLink && (
            <a
              href={topic.externalLink}
              target="_blank"
              rel="noreferrer"
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 text-[#0052CC] bg-blue-50 hover:bg-blue-100 rounded transition-colors"
              title="Open in Jira"
            >
              <ExternalLink size={14} />
            </a>
          )}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(topic.id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 hover:bg-red-100 rounded text-red-400 hover:text-red-500"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - hidden when collapsed */}
      {!isCollapsed && (
        <div className="p-4 min-h-[100px]" onDoubleClick={() => setIsEditing(true)}>
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <input
                autoFocus
                className="font-bold text-lg bg-transparent outline-none placeholder:text-slate-400 text-slate-800"
                value={topic.title}
                onChange={(e) => onUpdate(topic.id, { title: e.target.value })}
                placeholder="Topic Title"
              />
              <textarea
                ref={textareaRef}
                className="w-full bg-transparent outline-none resize-none text-sm text-slate-600 custom-scrollbar"
                value={topic.content}
                onChange={(e) => onUpdate(topic.id, { content: e.target.value })}
                placeholder="Add details..."
                onBlur={() => setIsEditing(false)}
                rows={3}
              />
            </div>
          ) : (
            <div className={isCompleted ? 'opacity-70' : ''}>
              <h3 className={`font-bold text-lg mb-1 text-slate-800 leading-tight ${isCompleted ? 'line-through decoration-slate-400' : ''}`}>
                {topic.title || <span className="text-slate-400 italic font-normal">Untitled Topic</span>}
              </h3>
              <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                {topic.content || <span className="text-slate-300 italic">Double-click to add details...</span>}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Progress Log Section - hidden when collapsed */}
      {!isCollapsed && (
        <div className="border-t border-black/5 bg-black/5 p-3">
          <div className="flex items-center gap-1 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <History size={12} />
            <span>Activity Log</span>
          </div>

          {/* Log List */}
          <div className="flex flex-col gap-2 max-h-32 overflow-y-auto custom-scrollbar mb-2 pr-1">
            {(!topic.logs || topic.logs.length === 0) && (
              <div className="text-xs text-slate-400 italic py-1">No updates yet.</div>
            )}
            {topic.logs?.map((log) => (
              <div key={log.id} className="bg-white/60 rounded p-2 text-xs backdrop-blur-sm shadow-sm">
                <div className="text-slate-700 leading-snug">{log.text}</div>
                <div className="text-[10px] text-slate-400 mt-1 text-right">{formatDate(log.timestamp)}</div>
              </div>
            ))}
          </div>

          {/* Add Log Input */}
          <div className="relative group">
            <input
              type="text"
              value={logInput}
              onChange={(e) => setLogInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addLog()}
              onPointerDown={(e) => e.stopPropagation()}
              placeholder="Log an update..."
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 pr-8 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 transition-colors"
            />
            <button
              onClick={addLog}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-500 transition-colors"
            >
              <Send size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Color Picker Footer - hidden when collapsed */}
      {!isCollapsed && (
        <div className="px-4 pb-3 pt-2 flex gap-1 justify-end opacity-0 hover:opacity-100 transition-opacity bg-white/40 border-t border-black/5">
          {(Object.values(TopicColor) as TopicColor[]).map((color) => (
            <button
              key={color}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onUpdate(topic.id, { color })}
              className={`w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center transition-transform hover:scale-110`}
              style={{ backgroundColor: `var(--tw-${color.replace('bg-', '')})` }}
            >
              <div className={`w-full h-full rounded-full ${color === topic.color ? 'ring-2 ring-offset-1 ring-slate-400' : ''} ${color.replace('bg-', 'bg-')}`} />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default TopicCard;