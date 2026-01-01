import Link from "next/link";
import { Star, Eye, Clock } from "lucide-react";
import Image from "next/image";

export default function AnimeCard({ anime }) {
  const { id, title, poster_url, rating, episodes, status, genre } = anime;

  return (
    <Link href={`/anime/${id}`}>
      <div className="anime-card group">
        {/* Poster Image */}
        <div className="relative aspect-[3/4] overflow-hidden">
          <Image
            src={poster_url || "/images/placeholder-anime.jpg"}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-110"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Rating Badge */}
          <div className="absolute top-2 left-2 glass-dark px-2 py-1 rounded-lg">
            <div className="flex items-center space-x-1 text-yellow-400">
              <Star size={12} fill="currentColor" />
              <span className="text-xs font-medium">{rating}</span>
            </div>
          </div>

          {/* Status Badge */}
          <div className="absolute top-2 right-2 glass-dark px-2 py-1 rounded-lg">
            <span className="text-xs text-green-400">{status}</span>
          </div>

          {/* Hover Info */}
          <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="font-semibold mb-2 line-clamp-2">{title}</h3>

            <div className="flex items-center justify-between text-sm text-white/80">
              <div className="flex items-center space-x-1">
                <Eye size={14} />
                <span>{episodes} эп.</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock size={14} />
                <span>24 мин.</span>
              </div>
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-1 mt-2">
              {genre?.slice(0, 2).map((g, index) => (
                <span
                  key={index}
                  className="text-xs bg-purple-500/50 px-2 py-1 rounded-full"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
