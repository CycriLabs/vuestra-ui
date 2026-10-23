import { OrganizationDto } from '@eam-js/persons/api';

/**
 * Organizations shown until the overview is attached to the API
 * (CycriLabs/eam-js#484).
 */
export const MOCK_ORGANIZATIONS: OrganizationDto[] = [
  {
    id: '6df97007-7b67-45ed-b83b-60b2dc96d092',
    name: 'CycriLabs GmbH',
    email: 'office@cycrilabs.com',
    address: {
      country: 'DE',
      region: 'Baden-Württemberg',
      zipCode: '76131',
      city: 'Karlsruhe',
      street: 'Kaiserstraße',
      houseNumber: '1',
      created: '2026-10-17T09:12:00',
      updated: '2026-10-17T09:12:00',
    },
    status: 'ACTIVE',
    myRole: 'OWNER',
    employeeCount: 12,
    created: '2026-10-17T09:12:00',
    updated: '2026-10-17T09:12:00',
  },
  {
    id: '2b1f7c55-0c55-4b5a-9a43-8f0a3e3d4c21',
    name: 'Vuestra Consulting AG',
    email: null,
    address: null,
    status: 'ACTIVE',
    myRole: 'EMPLOYEE',
    employeeCount: 48,
    created: '2026-09-02T14:30:00',
    updated: '2026-09-02T14:30:00',
  },
  {
    id: '9a8e1d34-5f6b-4c2a-8e7d-1b2c3d4e5f60',
    name: 'Old Ventures KG',
    email: 'contact@old-ventures.example',
    address: {
      country: 'DE',
      region: '',
      zipCode: '10115',
      city: 'Berlin',
      street: '',
      houseNumber: '',
      created: '2025-01-10T08:00:00',
      updated: '2025-01-10T08:00:00',
    },
    status: 'ARCHIVED',
    myRole: 'ADMIN',
    employeeCount: 3,
    created: '2025-01-10T08:00:00',
    updated: '2026-06-30T17:45:00',
  },
];
