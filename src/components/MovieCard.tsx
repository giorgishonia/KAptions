import { Link } from "react-router-dom";
import { Movie, TMDB_IMAGE_BASE } from "@/types/movie";
import { LanguageBadge } from "./LanguageBadge";
import { Star, Play } from "lucide-react";
import { useState } from "react";

interface MovieCardProps {
  movie: Movie;
}

export const MovieCard = ({ movie }: MovieCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const posterUrl = movie.poster_path 
    ? `${TMDB_IMAGE_BASE}/w342${movie.poster_path}`
    : "/placeholder.svg";
  
  const year = movie.metadata.release_date 
    ? new Date(movie.metadata.release_date).getFullYear()
    : null;
  
  const hasGeorgian = movie.subtitles?.some(sub => sub.language_code === "ka");
  const uniqueLanguages = [...new Set(movie.subtitles?.map(sub => sub.language_code) || [])];
  
  return (
    <Link 
      to={`/movie/${movie.tmdb_id}`}
      className="group relative overflow-hidden rounded-xl transition-all duration-500 hover:scale-[1.08] hover:shadow-2xl hover:shadow-primary/20 hover:z-10"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-gradient-to-br from-primary/5 to-secondary/5 backdrop-blur-sm">
        <img 
          src={posterUrl}
          alt={movie.title}
          className={`h-full w-full object-cover transition-all duration-700 group-hover:scale-125 group-hover:brightness-75 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
        />
        
        {/* Shimmer loading effect */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
        )}
        
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-300" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-50 group-hover:scale-100">
          <div className="bg-primary/90 backdrop-blur-sm rounded-full p-6 shadow-2xl ring-4 ring-primary/30 group-hover:ring-primary/50 transition-all">
            <Play className="w-8 h-8 text-primary-foreground fill-current" />
          </div>
        </div>
        
        {/* Languages badges */}
        <div className="absolute top-3 right-3 flex flex-wrap gap-1 justify-end transform translate-y-0 group-hover:-translate-y-1 transition-transform duration-300">
          {uniqueLanguages.slice(0, 3).map(code => (
            <LanguageBadge 
              key={code} 
              code={code} 
              variant={code === "ka" ? "ka" : code === "en" ? "en" : "default"}
              className="shadow-lg backdrop-blur-sm"
            />
          ))}
        </div>
        
        {/* Info section - always visible at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-0 transition-all duration-300">
          <h3 className="font-bold text-white text-sm line-clamp-2 mb-2 drop-shadow-lg group-hover:text-lg transition-all duration-300">
            {movie.title}
          </h3>
          <div className="flex items-center gap-3 text-xs text-white/90">
            {year && (
              <span className="px-2 py-1 bg-white/10 backdrop-blur-sm rounded-full font-medium">
                {year}
              </span>
            )}
            {movie.metadata.vote_average && (
              <div className="flex items-center gap-1 px-2 py-1 bg-amber-500/20 backdrop-blur-sm rounded-full">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-amber-100">
                  {movie.metadata.vote_average.toFixed(1)}
                </span>
              </div>
            )}
          </div>
          {hasGeorgian && (
            <div className="mt-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-500/20 backdrop-blur-sm rounded-full text-xs text-emerald-100 font-medium">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                Georgian Available
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};
