import React from 'react';
import { Download, Play, Video as VideoIcon } from 'lucide-react';

interface VideoPlayerProps {
  blobUrl: string | null;
  loading: boolean;
  statusMessage?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ blobUrl, loading, statusMessage }) => {
  if (loading) {
    return (
      <div className="w-full aspect-video bg-neutral-900 rounded-xl border border-neutral-800 flex flex-col items-center justify-center relative overflow-hidden group">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-tr from-neutral-900 via-neutral-800 to-neutral-900 animate-pulse" />
        
        <div className="relative z-10 flex flex-col items-center gap-4 p-6 text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            <VideoIcon className="w-6 h-6 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div>
            <h3 className="text-xl font-medium text-white mb-2">Generating Video</h3>
            <p className="text-sm text-neutral-400 max-w-xs mx-auto animate-pulse">
              {statusMessage || "Dreaming up pixels..."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!blobUrl) {
    return (
      <div className="w-full aspect-video bg-neutral-900 rounded-xl border border-neutral-800 flex flex-col items-center justify-center text-neutral-500 border-dashed border-2">
        <VideoIcon className="w-12 h-12 mb-4 opacity-50" />
        <p>No video generated yet</p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-4 animate-in fade-in duration-500">
      <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-neutral-800 group">
        <video 
          src={blobUrl} 
          controls 
          className="w-full h-full object-contain"
          loop
          autoPlay
        />
      </div>
      
      <div className="flex justify-end">
        <a 
          href={blobUrl} 
          download="veo-generation.mp4"
          className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg text-sm font-medium transition-colors"
        >
          <Download className="w-4 h-4" />
          Download MP4
        </a>
      </div>
    </div>
  );
};

export default VideoPlayer;