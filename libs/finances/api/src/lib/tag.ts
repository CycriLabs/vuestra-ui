export interface CreateTagDto {
  name: string;
  color: string;
}

export interface TagDto {
  id: string;
  name: string;
  color: string;
  creator: string;
  created: string;
  updated: string;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
}

export interface AddTagDto {
  tagId: string;
}
