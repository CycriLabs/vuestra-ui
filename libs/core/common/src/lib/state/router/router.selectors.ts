import { getRouterSelectors } from '@ngrx/router-store';
import { selectRouterState } from '../core.state';

export const routerSelectors = getRouterSelectors(selectRouterState);
