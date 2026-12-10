export type Category = 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear';
export type Visibility = 'public' | 'private' | 'personal';

export interface ClothingItem {
  id: string;
  name?: string;
  nameLower?: string;
  imageUrl: string;
  category: Category;
  color?: string;
  visibility: Visibility;
  season?: string[];
  styleTags?: string[];
  brand?: string;
  createdAt: any;
}

export interface CatalogItem {
  id: string;
  name: string;
  nameLower?: string;
  imageUrl: string;
  category: string;
  color?: string;
  brand?: string;
  price?: number;
  styleTags?: string[];
  searchTags?: string[];
  userId?: string;
  originalId?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  bio?: string;
  avatarSeed?: string;
  followersCount: number;
  followingCount: number;
  saveCount: number;
  stylePreferences?: {
    styles: string[];
    colors: string[];
    occasions: string[];
  };
  createdAt: any;
}

export interface Outfit {
  id: string;
  itemIds: string[];
  occasion?: string;
  weather?: {
    temp?: number;
    condition?: string;
  };
  rating?: 'like' | 'dislike' | 'none';
  createdAt: any;
}
