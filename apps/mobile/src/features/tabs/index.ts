export { Dock } from './components/Dock';
export { useProductConnections, type ProductId } from './hooks/useProductConnections';
export {
  addToDock,
  DEFAULT_DOCK,
  MAX_DOCK,
  TAB_BY_ID,
  TABS,
  type TabId,
  type TabInfo,
} from './logic/catalog';
export { AddTabScreen } from './screens/AddTabScreen';
export { useDockStore } from './store/dockStore';
