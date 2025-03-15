export interface NavigationNode {
  title?: string;
  url?: string;
  tooltip?: string;
  hidden?: boolean;
  icon?: string;
  type?: 'node' | 'divider';
  children?: NavigationNode[];
  id?: string;
}

/**
 * Represents the navigation structure of the application. It contains a list
 * of navigation views as the key. Each view contains a list of nodes.
 *
 * For example, the 'SideNav' view contains a list of nodes that represent
 * the side navigation of the application.
 *
 * If a view starts with '_', it is filtered from the navigation structure.
 */
export interface NavigationResponse {
  [name: string]: NavigationNode[];
}

export interface NavigationViews {
  [name: string]: NavigationNode[];
}

export interface CurrentNode {
  url: string;
  view: string;
  nodes: NavigationNode[];
}

export interface CurrentNodes {
  [view: string]: CurrentNode;
}
