export interface CreateTimeLogDto {
  businessIdentifier: string;
  businessType: string;
  businessModule: string;
  startTime: string;
  endTime: string;
  description?: string;
}

export interface TimeLogDto {
  id: string;
  userId: string;
  businessIdentifier: string;
  businessType: string;
  businessModule: string;
  startTime: string;
  endTime: string;
  description?: string;
  creator: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateTimeLogDto {
  businessIdentifier?: string | null;
  businessType?: string | null;
  businessModule?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  description?: string | null;
}
