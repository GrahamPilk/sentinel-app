import { deleteHabit, useHabitsStore } from '@/features/habits';
import { removeWidget, useHomeStore } from '@/features/home';
import { deleteTask, useTasksStore } from '@/features/tasks';

import { reinsert } from '../logic/undo';
import { useUndoStore } from '../store/undoStore';

// Break-it check A4: complete, remove and delete, then undo right away. Each comes back once.

const undo = () => useUndoStore.getState().undo();

beforeEach(() => {
  useUndoStore.setState({ pending: null });
  useTasksStore.setState({ tasks: [] });
  useHabitsStore.setState({ habits: [] });
});

describe('reinsert', () => {
  const a = { id: 'a' };
  const b = { id: 'b' };
  const c = { id: 'c' };

  it('puts an item back at its old place', () => {
    expect(reinsert([a, c], b, 1)).toEqual([a, b, c]);
  });
  it('clamps an index that no longer exists', () => {
    expect(reinsert([a], b, 5)).toEqual([a, b]);
    expect(reinsert([a], b, -2)).toEqual([b, a]);
  });
  it('never adds a second copy', () => {
    expect(reinsert([a, b], b, 0)).toEqual([a, b]);
  });
});

describe('A4 undo right after', () => {
  it('brings a deleted task back exactly once, in the same place', () => {
    const { add } = useTasksStore.getState();
    add('One');
    add('Two');
    add('Three');
    const before = useTasksStore.getState().tasks;

    deleteTask(before[1]!.id);
    expect(useTasksStore.getState().tasks.map((t) => t.title)).toEqual(['One', 'Three']);

    undo();
    undo(); // a double tap
    expect(useTasksStore.getState().tasks).toEqual(before);
  });

  it('brings a deleted habit back with its history, exactly once', () => {
    useHabitsStore.getState().add('Read');
    const habit = useHabitsStore.getState().habits[0]!;
    useHabitsStore.getState().toggle(habit.id, new Date(2026, 11, 20, 9));
    const before = useHabitsStore.getState().habits;

    deleteHabit(habit.id);
    expect(useHabitsStore.getState().habits).toHaveLength(0);
    undo();
    undo();
    expect(useHabitsStore.getState().habits).toEqual(before);
  });

  it('un-completing a habit right away leaves it as it was', () => {
    useHabitsStore.getState().add('Stretch');
    const id = useHabitsStore.getState().habits[0]!.id;
    const today = new Date(2026, 11, 21, 8);
    useHabitsStore.getState().toggle(id, today);
    expect(useHabitsStore.getState().habits[0]!.done).toEqual(['2026-12-21']);
    useHabitsStore.getState().toggle(id, today);
    expect(useHabitsStore.getState().habits[0]!.done).toEqual([]);
    useHabitsStore.getState().toggle(id, today);
    expect(useHabitsStore.getState().habits[0]!.done).toEqual(['2026-12-21']);
  });

  it('brings a removed widget back exactly once, in the same place', () => {
    const before = useHomeStore.getState().items;
    const target = before[2]!;
    removeWidget(target.id);
    expect(useHomeStore.getState().items).toHaveLength(before.length - 1);
    undo();
    undo();
    expect(useHomeStore.getState().items).toEqual(before);
  });

  it('does not duplicate a widget that was added back by hand before Undo', () => {
    const before = useHomeStore.getState().items;
    const target = before[0]!;
    removeWidget(target.id);
    useHomeStore.getState().add(target.kind);
    undo();
    expect(useHomeStore.getState().items.filter((i) => i.kind === target.kind)).toHaveLength(1);
  });

  it('only the latest delete can be undone', () => {
    const { add } = useTasksStore.getState();
    add('First');
    add('Second');
    const [first, second] = useTasksStore.getState().tasks;
    deleteTask(first!.id);
    deleteTask(second!.id);
    undo();
    expect(useTasksStore.getState().tasks.map((t) => t.title)).toEqual(['Second']);
  });

  it('deleting something that is already gone offers nothing', () => {
    deleteTask('missing');
    expect(useUndoStore.getState().pending).toBeNull();
  });
});
