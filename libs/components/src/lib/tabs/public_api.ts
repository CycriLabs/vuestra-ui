import { TabContent } from '@angular/aria/tabs';
import { UITab } from './tab';
import { UITabGroup } from './tab-group';
import { UITabLink, UITabNavBar } from './tab-nav-bar';

export { TabContent } from '@angular/aria/tabs';
export { UITab } from './tab';
export { UITabGroup } from './tab-group';
export { UITabLink, UITabNavBar } from './tab-nav-bar';

export const TabImports = [UITabGroup, UITab, TabContent];
export const TabNavImports = [UITabNavBar, UITabLink];
