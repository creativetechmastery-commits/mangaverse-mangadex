export interface Chapter {
  id: string;
  number: number;
  title: string;
  releaseDate: string;
  pagesCount: number;
  readProgress?: number; // 0 - 100
  pages: string[];
}

export interface Manga {
  id: string;
  title: string;
  japaneseTitle?: string;
  coverImage: string;
  heroBannerImage?: string;
  latestChapter: number;
  currentChapter?: number; // for continue reading
  readProgress?: number;
  rating: number;
  views: string;
  updatedTimeAgo: string;
  genres: string[];
  status: 'Ongoing' | 'Completed';
  author: string;
  artist?: string;
  synopsis: string;
  rank?: number;
  isHot?: boolean;
  isTrending?: boolean;
  isBookmarked?: boolean;
  chapters: Chapter[];
}

export interface CommunityPost {
  id: string;
  title: string;
  author: string;
  authorAvatar: string;
  authorLevel?: number;
  timeAgo: string;
  commentsCount: number;
  likesCount: number;
  mangaId?: string;
}

export interface Contributor {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  level: number;
  badge?: string;
}

export interface GenreItem {
  name: string;
  iconName: string;
  color: string;
  bgColor: string;
  count: number;
}
