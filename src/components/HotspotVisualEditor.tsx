import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Crosshair, Move } from 'lucide-react';
import { clampHotspotRect } from '../engine/logic';
import type { ImageHotspot } from '../engine/types';

interface HotspotVisualEditorProps {
  imageUrl: string;
  hotspots: ImageHotspot[];
  onChange: (next: ImageHotspot[]) => void;
}

type DragState =
  | {
      kind: 'move';
      index: number;
      startClientX: number;
      startClientY: number;
      originX: number;
      originY: number;
      wPct: number;
      hPct: number;
    }
  | {
      kind: 'resize';
      index: number;
      startClientX: number;
      startClientY: number;
      originX: number;
      originY: number;
      originW: number;
      originH: number;
    };

export function HotspotVisualEditor({
  imageUrl,
  hotspots,
  onChange,
}: HotspotVisualEditorProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const movedDuringDragRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    hotspots.length > 0 ? 0 : null,
  );

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (movedDuringDragRef.current) {
      movedDuringDragRef.current = false;
      return;
    }
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const clickXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clickYPct = ((e.clientY - rect.top) / rect.height) * 100;
    const defaultW = 22;
    const defaultH = 26;
    const clamped = clampHotspotRect(
      clickXPct - defaultW / 2,
      clickYPct - defaultH / 2,
      defaultW,
      defaultH,
    );
    const nextSpot: ImageHotspot = {
      id: `hs_${Date.now().toString(36).slice(-4)}_${hotspots.length + 1}`,
      label: `Hotspot ${hotspots.length + 1}`,
      ...clamped,
    };
    const nextList = [...hotspots, nextSpot];
    onChange(nextList);
    setSelectedIndex(nextList.length - 1);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;
    if (Math.abs(dxPct) > 0.5 || Math.abs(dyPct) > 0.5) {
      movedDuringDragRef.current = true;
    }

    const current = hotspots[drag.index];
    if (!current) return;

    let nextRect;
    if (drag.kind === 'move') {
      nextRect = clampHotspotRect(
        drag.originX + dxPct,
        drag.originY + dyPct,
        drag.wPct,
        drag.hPct,
      );
    } else {
      const maxW = 100 - drag.originX;
      const maxH = 100 - drag.originY;
      nextRect = clampHotspotRect(
        drag.originX,
        drag.originY,
        Math.min(maxW, Math.max(6, drag.originW + dxPct)),
        Math.min(maxH, Math.max(6, drag.originH + dyPct)),
      );
    }

    const nextList = [...hotspots];
    nextList[drag.index] = { ...current, ...nextRect };
    onChange(nextList);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div data-testid="hotspot-visual-editor" className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1 font-medium">
          <Crosshair className="h-3 w-3 text-blue-500" aria-hidden="true" />
          Click image to place · Drag box to move
        </span>
        <span className="tabular-nums font-mono">{hotspots.length} placed</span>
      </div>

      <div
        ref={stageRef}
        onClick={handleStageClick}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full aspect-[16/10] rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-900 select-none cursor-crosshair touch-none"
      >
        <img
          src={imageUrl}
          alt="Hotspot placement preview"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none opacity-90"
        />

        {hotspots.map((hs, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <div
              key={hs.id}
              data-testid={`visual-hotspot-${idx}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIndex(idx);
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                movedDuringDragRef.current = false;
                setSelectedIndex(idx);
                dragRef.current = {
                  kind: 'move',
                  index: idx,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  originX: hs.xPct,
                  originY: hs.yPct,
                  wPct: hs.wPct,
                  hPct: hs.hPct,
                };
              }}
              style={{
                left: `${hs.xPct}%`,
                top: `${hs.yPct}%`,
                width: `${hs.wPct}%`,
                height: `${hs.hPct}%`,
              }}
              className={`absolute rounded border-2 transition-colors cursor-grab active:cursor-grabbing flex items-start justify-start p-0.5 ${
                isSelected
                  ? 'border-amber-300 bg-blue-500/35 shadow-[0_0_0_1px_rgba(0,0,0,0.65)]'
                  : 'border-white/85 bg-blue-600/25 hover:bg-blue-500/35'
              }`}
              title={`${hs.label} (${hs.xPct}%, ${hs.yPct}%, ${hs.wPct}×${hs.hPct}%)`}
            >
              <span className="inline-flex items-center gap-0.5 rounded bg-slate-950/85 px-1 py-0.5 text-[9px] font-bold text-white leading-none truncate max-w-full">
                <Move className="h-2.5 w-2.5 shrink-0 opacity-75" aria-hidden="true" />
                {idx + 1}. {hs.label}
              </span>

              {/* Bottom-right corner resize handle */}
              <div
                aria-label={`Resize hotspot ${hs.label}`}
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                  movedDuringDragRef.current = false;
                  setSelectedIndex(idx);
                  dragRef.current = {
                    kind: 'resize',
                    index: idx,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    originX: hs.xPct,
                    originY: hs.yPct,
                    originW: hs.wPct,
                    originH: hs.hPct,
                  };
                }}
                className="absolute -right-1 -bottom-1 h-3 w-3 rounded-xs bg-amber-300 border border-slate-950 cursor-nwse-resize"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
