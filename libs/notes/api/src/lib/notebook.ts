export interface NotebookDto {
  id: string;
  name: string;
  color: string | null;
  icon: string | null;
  parentId: string | null;
  orderIndex: number;
  noteCount: number;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateNotebookDto {
  name: string;
  color?: string | null;
  icon?: string | null;
  parentId?: string | null;
  orderIndex?: number;
}

export interface UpdateNotebookDto {
  name?: string;
  color?: string;
  icon?: string;
  orderIndex?: number;
  parentId?: string;
  clearParent?: boolean;
}
