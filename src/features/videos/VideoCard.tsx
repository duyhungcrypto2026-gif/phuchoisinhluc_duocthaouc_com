import { Play } from "lucide-react";
import { useState } from "react";
import type { Video } from "../../../shared/videos";

/** Chỉ tải trình phát YouTube khi người xem bấm phát. */
export function VideoCard({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white">
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`} title={video.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className="aspect-video w-full bg-ink" />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Phát video ${video.title}`} className="group relative block w-full">
          <img src={video.image} alt="" width={800} height={450} loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-ink/20 transition-colors group-hover:bg-ink/35">
            <span className="grid size-16 place-items-center rounded-full bg-accent text-ink">
              <Play className="ml-1 size-7 fill-current" aria-hidden />
            </span>
          </span>
          <span className="absolute bottom-2 right-2 rounded bg-ink/85 px-2 text-sm tabular-nums text-white">{video.duration}</span>
        </button>
      )}
      <h3 className="px-4 py-3 text-xl leading-snug">{video.title}</h3>
    </div>
  );
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((video) => (
        <li key={video.id}>
          <VideoCard video={video} />
        </li>
      ))}
    </ul>
  );
}
