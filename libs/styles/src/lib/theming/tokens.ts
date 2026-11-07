import type {
  AvatarTokens,
  ButtonTokens,
  CalendarTokens,
  CardTokens,
  ChatTokens,
  CheckboxTokens,
  CommandBarTokens,
  DatePickerCalendarTokens,
  DatePickerTokens,
  DialogTokens,
  InputTokens,
  MenuTokens,
  NotificationBoxTokens,
  PaginatorTokens,
  PopoverTokens,
  ProgressTokens,
  RadioTokens,
  SelectTokens,
  SelectButtonTokens,
  SidePanelTokens,
  SidebarTokens,
  SkeletonTokens,
  SwitchTokens,
  TableTokens,
  TabsTokens,
  TagTokens,
  ToastTokens,
  TooltipTokens,
} from './component-tokens';

export const SHADES = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;

export type Shade = (typeof SHADES)[number];

export type ColorScale = Record<Shade, string>;

/**
 * A token value: either plain CSS (`'oklch(97% 0 0)'`, `'0.5rem'`) or CSS
 * containing references in braces, which resolve to custom properties:
 *
 * - `{pink.700}`, `{white}`: primitive colors
 * - `{primary.200}`: shades of the semantic color scales
 * - `{primary}`, `{mutedForeground}`: color scheme tokens
 * - `{radius}`, `{radius.md}`: the base radius and Tailwind's radius sizes
 */
export type TokenValue = string;

/** A color scale, or a reference to a whole primitive palette (`'{sky}'`). */
export type ScaleValue = ColorScale | `{${string}}`;

export const COLOR_SCALES = [
  'primary',
  'secondary',
  'success',
  'warning',
  'destructive',
  'info',
] as const;

export type ColorScaleName = (typeof COLOR_SCALES)[number];

export interface ColorSchemeTokens {
  /** The page behind cards and panels; one step darker than `background`. */
  canvas: TokenValue;
  /** Surfaces: app chrome, panels, inputs. */
  background: TokenValue;
  foreground: TokenValue;
  primary: TokenValue;
  primaryForeground: TokenValue;
  /** Text in the primary color on the page: links, `text-primary`. */
  primaryText: TokenValue;
  /** A light tint of primary (dark: a deep one) for highlights and tags. */
  primarySoft: TokenValue;
  /** Text on `primarySoft`. */
  primarySoftForeground: TokenValue;
  primarySoftBorder: TokenValue;
  secondary: TokenValue;
  secondaryForeground: TokenValue;
  /**
   * Text in the secondary color on the page (`text-secondary`); `secondary`
   * itself is a background shade, too light or too dark for text.
   */
  secondaryText: TokenValue;
  secondarySoftBorder: TokenValue;
  muted: TokenValue;
  mutedForeground: TokenValue;
  accent: TokenValue;
  accentForeground: TokenValue;
  card: TokenValue;
  cardForeground: TokenValue;
  popover: TokenValue;
  popoverForeground: TokenValue;
  border: TokenValue;
  input: TokenValue;
  ring: TokenValue;
  /** Background of selected rows, days and list items. */
  selected: TokenValue;
  success: TokenValue;
  successForeground: TokenValue;
  successText: TokenValue;
  successSoft: TokenValue;
  successSoftForeground: TokenValue;
  successSoftBorder: TokenValue;
  warning: TokenValue;
  warningForeground: TokenValue;
  warningText: TokenValue;
  warningSoft: TokenValue;
  warningSoftForeground: TokenValue;
  warningSoftBorder: TokenValue;
  destructive: TokenValue;
  destructiveForeground: TokenValue;
  destructiveText: TokenValue;
  destructiveSoft: TokenValue;
  destructiveSoftForeground: TokenValue;
  destructiveSoftBorder: TokenValue;
  info: TokenValue;
  infoForeground: TokenValue;
  infoText: TokenValue;
  infoSoft: TokenValue;
  infoSoftForeground: TokenValue;
  infoSoftBorder: TokenValue;
}

export interface ColorScheme<T> {
  light: T;
  dark: T;
}

export type SemanticTokens = Record<ColorScaleName, ScaleValue> & {
  /** Base radius; Tailwind's `--radius-xs` to `--radius-4xl` derive from it. */
  radius: TokenValue;
  /** Base of Tailwind's spacing scale (`p-4` is `4 * spacing`). */
  spacing: TokenValue;
  font: {
    sans: TokenValue;
  };
  colorScheme: ColorScheme<ColorSchemeTokens>;
};

/**
 * Design tokens per component, keyed by the component name. They are
 * rendered as `--<component>-<token>` on the component's host class
 * `vx-<component>`. Further components add their tokens via module
 * augmentation:
 *
 * ```ts
 * declare module '@vuestra/styles' {
 *   interface ComponentTokenMap {
 *     floorPlan: { gridColor: TokenValue };
 *   }
 * }
 * ```
 */
export interface ComponentTokenMap {
  button: ButtonTokens;
  input: InputTokens;
  select: SelectTokens;
  checkbox: CheckboxTokens;
  dialog: DialogTokens;
  popover: PopoverTokens;
  tooltip: TooltipTokens;
  card: CardTokens;
  tag: TagTokens;
  switch: SwitchTokens;
  radio: RadioTokens;
  selectButton: SelectButtonTokens;
  tabs: TabsTokens;
  menu: MenuTokens;
  sidebar: SidebarTokens;
  sidePanel: SidePanelTokens;
  table: TableTokens;
  paginator: PaginatorTokens;
  calendar: CalendarTokens;
  datePicker: DatePickerTokens;
  datePickerCalendar: DatePickerCalendarTokens;
  notificationBox: NotificationBoxTokens;
  chat: ChatTokens;
  toast: ToastTokens;
  avatar: AvatarTokens;
  progress: ProgressTokens;
  skeleton: SkeletonTokens;
  commandBar: CommandBarTokens;
}

export type ComponentTokens<T> = Partial<T> & {
  colorScheme?: Partial<ColorScheme<Partial<T>>>;
};

export type ComponentsTokens = {
  [K in keyof ComponentTokenMap]?: ComponentTokens<ComponentTokenMap[K]>;
};

export interface ThemePreset {
  primitive: Record<string, ColorScale | TokenValue>;
  semantic: SemanticTokens;
  components: ComponentsTokens;
}

export type DeepPartial<T> = T extends string
  ? T
  : { [K in keyof T]?: DeepPartial<T[K]> };

export type PresetOverride = DeepPartial<ThemePreset>;
