import React, { useState } from 'react';
import { Play, X } from 'lucide-react';
import { MUSIC_PROJECT } from '../../data/music';
import { soundEngine } from '../soundEngine';

interface YouTubeProjectPlayerProps {
  onBeforePlay?: () => void;
  aspectClass?: string;
}

export const YouTubeProjectPlayer: React.FC<YouTubeProjectPlayerProps> = ({
  onBeforePlay,
  aspectClass = 'aspect-video',
}) => {
  const [playingEmbed, setPlayingEmbed] = useState(false);

  const startEmbed = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.nativeEvent.stopPropagation();
    soundEngine.playClick();
    onBeforePlay?.();
    setPlayingEmbed(true);
  };

  const stopEmbed = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.nativeEvent.stopPropagation();
    soundEngine.playClick();
    setPlayingEmbed(false);
  };

  return (
    <div
      className={`relative w-full ${aspectClass} bg-[#0c0d10] border border-[#808080] overflow-hidden`}
    >
      {playingEmbed ? (
        <>
          <iframe
            src={MUSIC_PROJECT.embedUrl}
            title={`${MUSIC_PROJECT.title} — ${MUSIC_PROJECT.creditRole}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
          />
          <button
            type="button"
            onClick={stopEmbed}
            aria-label="Close embedded player"
            className="os-touch-target absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-1 bg-black/80 text-white text-[11px] font-sans border border-white/25 hover:bg-black cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Thumbnail</span>
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={startEmbed}
          aria-label={`Play ${MUSIC_PROJECT.title} video`}
          className="group relative w-full h-full block cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#000080]"
        >
          <img
            src={MUSIC_PROJECT.thumbnailUrl}
            alt={`${MUSIC_PROJECT.title} — ${MUSIC_PROJECT.creditRole}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
            <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-black/85 group-hover:bg-[#b91c1c] text-white border border-white/30 shadow-lg transition-colors font-sans text-xs uppercase tracking-[0.14em] font-semibold">
              <Play className="w-4 h-4 fill-current" />
              <span>Play Video</span>
            </span>
          </div>
          <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 text-white/90 font-sans text-[10px] tracking-wider uppercase">
            YouTube
          </span>
        </button>
      )}
    </div>
  );
};
