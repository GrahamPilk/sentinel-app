import * as Haptics from 'expo-haptics';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { moveItem, packGrid, type Placed, type Span } from '../utils/gridPack';

export type SortableItem = { key: string; span: Span };

type SortableGridProps<T extends SortableItem> = {
  items: readonly T[];
  columns: number;
  /** Height of one row in points. */
  rowHeight: number;
  gap: number;
  /** Dragging only works in edit mode. */
  editing: boolean;
  onReorder: (keys: string[]) => void;
  renderItem: (item: T, state: { dragging: boolean }) => ReactNode;
  /** Long-press before dragging starts, so scrolling still works. */
  dragDelay?: number;
  /** Tells a parent scroll view to hold still while something is being dragged. */
  onDragChange?: (dragging: boolean) => void;
  testID?: string;
};

type Rect = { x: number; y: number; w: number; h: number };

const spring = { damping: 22, stiffness: 260, mass: 0.7 };

function toRects(placed: Placed[], cell: number, rowHeight: number, gap: number): Rect[] {
  return placed.map((p) => ({
    x: p.col * (cell + gap),
    y: p.row * (rowHeight + gap),
    w: p.w * cell + (p.w - 1) * gap,
    h: p.h * rowHeight + (p.h - 1) * gap,
  }));
}

/**
 * A grid you can rearrange like a phone home screen: in edit mode, hold an item, drag it, and
 * the rest slide out of the way. Items can span several columns and rows; the layout packs
 * them in order (gridPack). The parent owns the order and gets the new one on drop.
 */
export function SortableGrid<T extends SortableItem>({
  items,
  columns,
  rowHeight,
  gap,
  editing,
  onReorder,
  renderItem,
  dragDelay = 180,
  onDragChange,
  testID,
}: SortableGridProps<T>) {
  const [width, setWidth] = useState(0);
  // The order shown while dragging; it becomes the real order on drop.
  const [order, setOrder] = useState(() => items.map((i) => i.key));
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const itemKeys = items.map((i) => i.key).join('|');

  // When the items change from outside (added, removed, saved), show their order again.
  const [syncedKeys, setSyncedKeys] = useState(itemKeys);
  if (draggingKey === null && syncedKeys !== itemKeys) {
    setSyncedKeys(itemKeys);
    setOrder(itemKeys ? itemKeys.split('|') : []);
  }

  const byKey = useMemo(() => new Map(items.map((i) => [i.key, i])), [items]);
  const shown = order.map((k) => byKey.get(k)).filter((i): i is T => i !== undefined);
  const cell = width > 0 ? (width - gap * (columns - 1)) / columns : 0;
  const { placed, rows } = packGrid(
    shown.map((i) => i.span),
    columns,
  );
  const rects = toRects(placed, cell, rowHeight, gap);
  const height = rows > 0 ? rows * rowHeight + (rows - 1) * gap : 0;

  // Read by the drag handler without re-creating gestures on every render.
  const live = useRef({ order, rects, shown });
  useLayoutEffect(() => {
    live.current = { order, rects, shown };
  });

  const moveTo = (key: string, centerX: number, centerY: number) => {
    const { order: current, rects: currentRects } = live.current;
    const from = current.indexOf(key);
    const to = currentRects.findIndex(
      (r, index) =>
        index !== from &&
        centerX >= r.x &&
        centerX <= r.x + r.w &&
        centerY >= r.y &&
        centerY <= r.y + r.h,
    );
    if (from === -1 || to === -1) return;
    void Haptics.selectionAsync();
    setOrder(moveItem(current, from, to));
  };

  return (
    <View
      testID={testID}
      style={{ height }}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0
        ? shown.map((item, index) => (
            <SortableCell
              key={item.key}
              rect={rects[index]!}
              editing={editing}
              dragDelay={dragDelay}
              onStart={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setDraggingKey(item.key);
                onDragChange?.(true);
              }}
              onMove={(cx, cy) => moveTo(item.key, cx, cy)}
              onDrop={() => {
                setDraggingKey(null);
                onDragChange?.(false);
                const next = live.current.order;
                if (next.join('|') !== itemKeys) onReorder(next);
              }}
            >
              {renderItem(item, { dragging: draggingKey === item.key })}
            </SortableCell>
          ))
        : null}
    </View>
  );
}

type CellProps = {
  rect: Rect;
  editing: boolean;
  dragDelay: number;
  onStart: () => void;
  onMove: (centerX: number, centerY: number) => void;
  onDrop: () => void;
  children: ReactNode;
};

function SortableCell({ rect, editing, dragDelay, onStart, onMove, onDrop, children }: CellProps) {
  const x = useSharedValue(rect.x);
  const y = useSharedValue(rect.y);
  const w = useSharedValue(rect.w);
  const h = useSharedValue(rect.h);
  const lift = useSharedValue(0);
  const dragging = useRef(false);
  const origin = useRef({ x: rect.x, y: rect.y });

  useEffect(() => {
    if (dragging.current) {
      w.set(withSpring(rect.w, spring));
      h.set(withSpring(rect.h, spring));
      return;
    }
    x.set(withSpring(rect.x, spring));
    y.set(withSpring(rect.y, spring));
    w.set(withSpring(rect.w, spring));
    h.set(withSpring(rect.h, spring));
  }, [rect.x, rect.y, rect.w, rect.h, x, y, w, h]);

  const rectRef = useRef(rect);
  useLayoutEffect(() => {
    rectRef.current = rect;
  });

  const pan = usePanGesture({
    enabled: editing,
    activateAfterLongPress: dragDelay,
    runOnJS: true,
    onActivate: () => {
      dragging.current = true;
      origin.current = { x: x.get(), y: y.get() };
      lift.set(withTiming(1, { duration: 140 }));
      onStart();
    },
    onUpdate: (e) => {
      const nx = origin.current.x + e.translationX;
      const ny = origin.current.y + e.translationY;
      x.set(nx);
      y.set(ny);
      onMove(nx + w.get() / 2, ny + h.get() / 2);
    },
    onFinalize: () => {
      if (!dragging.current) return;
      dragging.current = false;
      lift.set(withTiming(0, { duration: 160 }));
      x.set(withSpring(rectRef.current.x, spring));
      y.set(withSpring(rectRef.current.y, spring));
      onDrop();
    },
  });

  const style = useAnimatedStyle(() => ({
    left: x.value,
    top: y.value,
    width: w.value,
    height: h.value,
    zIndex: lift.value > 0 ? 10 : 1,
    transform: [{ scale: 1 + lift.value * 0.04 }],
    opacity: 1 - lift.value * 0.08,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.cell, style]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  cell: { position: 'absolute' },
});
