/** Codes of rejected definitions (400 `VALIDATION_ERROR`, one detail per violation). */
export type PropertyDefinitionErrorCode =
  | 'PROPERTY_NAME_BLANK'
  | 'PROPERTY_NAME_DUPLICATE'
  | 'PROPERTY_TYPE_CHANGED'
  | 'PROPERTY_TYPE_NOT_SUPPORTED'
  | 'PROPERTY_OPTIONS_INVALID'
  | 'PROPERTY_RANGE_INVALID'
  | 'PROPERTY_DEFAULT_INVALID'
  | 'PROPERTY_ORDER_INVALID';

/**
 * Codes of rejected values; the source is the path of the value, e.g.
 * `layout.floors[0].markers[3].data.desk.properties.monitor`.
 */
export type PropertyValueErrorCode =
  | 'PROPERTY_VALUE_INVALID'
  | 'PROPERTY_OPTION_UNKNOWN'
  | 'PROPERTY_OUT_OF_RANGE'
  | 'PROPERTY_TOO_LONG'
  | 'PROPERTY_REQUIRED';

/** Code of an unparseable `prop.<key>` filter. */
export type PropertyFilterErrorCode = 'PROPERTY_FILTER_INVALID';
