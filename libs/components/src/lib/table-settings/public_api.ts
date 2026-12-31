// An own entry point, so that the config of an app can provide these without
// adding the components of the table to its initial bundle.
export {
  LocalTableSettingsStorage,
  TABLE_SETTINGS_USER,
  TableSettingsStorage,
  type TableColumnSettings,
} from './table-settings';
