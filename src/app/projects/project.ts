export interface ProjectDraft {
  name: string;
  description: string;
}

export interface Project extends ProjectDraft {
  id: string;
  ownerId: string;
  createdAt: number;
}
