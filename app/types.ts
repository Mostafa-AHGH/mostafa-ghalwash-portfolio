export type ProjectStatus = "draft" | "published";

export type ProjectRecord = {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: string;
  year: number;
  services: string;
  gallery: string[];
  previewImage?: string;
  status: ProjectStatus;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
};

export type PortfolioFile = {
  exportedFrom?: string;
  updatedAt?: string;
  projects: ProjectRecord[];
};