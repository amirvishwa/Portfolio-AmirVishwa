export interface MusicProjectEntry {
  id: string;
  index: string;
  title: string;
  sidebarLabel: string;
  category: string;
  creditRole: string;
  creditBy: string;
  youtubeId: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  embedUrl: string;
}

export const MUSIC_PROJECT: MusicProjectEntry = {
  id: 'music-project',
  index: '03',
  title: 'Kadhal Solgiren',
  sidebarLabel: 'Kadhal Solgiren',
  category: 'Music Project',
  creditRole: 'Vocals & Additional Keyboard Programming',
  creditBy: 'Sahaya Amir Vishwa',
  youtubeId: 'U8nf4dw_A4w',
  youtubeUrl: 'https://youtu.be/U8nf4dw_A4w',
  thumbnailUrl: 'https://i.ytimg.com/vi/U8nf4dw_A4w/hqdefault.jpg',
  embedUrl: 'https://www.youtube.com/embed/U8nf4dw_A4w?autoplay=1&rel=0',
};
