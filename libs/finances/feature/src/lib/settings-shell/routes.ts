import { CategoriesManagement } from './categories-management';
import { ExchangeRatesManagement } from './exchange-rates-management';
import { InstitutionsManagement } from './institutions-management';
import { MerchantsManagement } from './merchants-management';
import { PortfolioManagement } from './portfolio-management';
import { RulesManagement } from './rules-management';
import { SecuritiesManagement } from './securities-management';
import { SettingsOverview } from './settings-overview';
import { SettingsShell } from './settings-shell';
import { TagsManagement } from './tags-management';

export const routes = [
  {
    path: 'settings',
    component: SettingsShell,
    title: 'finances.settings',
    children: [
      {
        path: '',
        component: SettingsOverview,
      },
      {
        path: 'categories',
        component: CategoriesManagement,
        title: 'finances.sec-settings.categories',
      },
      {
        path: 'portfolio',
        component: PortfolioManagement,
        title: 'finances.sec-settings.portfolio',
      },
      {
        path: 'securities',
        component: SecuritiesManagement,
        title: 'finances.sec-settings.securities',
      },
      {
        path: 'exchange-rates',
        component: ExchangeRatesManagement,
        title: 'finances.sec-settings.exchange-rates',
      },
      {
        path: 'institutions',
        component: InstitutionsManagement,
        title: 'finances.sec-settings.institutions',
      },
      {
        path: 'merchants',
        component: MerchantsManagement,
        title: 'finances.sec-settings.merchants',
      },
      {
        path: 'tags',
        component: TagsManagement,
        title: 'finances.sec-settings.tags',
      },
      {
        path: 'rules',
        component: RulesManagement,
        title: 'finances.sec-settings.rules',
      },
    ],
  },
];
