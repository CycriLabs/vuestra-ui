import { CreateWidgetDto, WidgetDto } from './widget';

export interface CreateDashboardDto {
  name: string;
  description?: string;
  widgets?: CreateWidgetDto[];
}

export interface DashboardDto {
  id: string;
  name: string;
  description: string;
  widgets: WidgetDto[];
  creator: string;
  createdAt: string;
  updatedAt: string;
}
