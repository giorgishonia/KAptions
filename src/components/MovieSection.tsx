import { Movie } from "@/types/movie";
import { MovieCard } from "./MovieCard";
import { Button } from "./ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { useState } from "react";

interface MovieSectionProps {
  title: string;
  movies?: Movie[];
  isLoading?: boolean;
  onLoadMore?: () => void;
  showLoadMore?: boolean;
  icon?: React.ReactNode;
  description?: string;
}

export const MovieSection = ({
  title,
  movies,
  isLoading,
  onLoadMore,
  showLoadMore = false,
  icon,
  description,
}: MovieSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayMovies = isExpanded ? movies : movies?.slice(0, 12);

  if (isLoading) {
    return (
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-6">
          {icon && <div className="text-primary">{icon}</div>}
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (!movies || movies.length === 0) {
    return null;
  }

  return (
    <section className="mb-16 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {icon && <div className="text-primary">{icon}</div>}
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>
        </div>
        {movies.length > 12 && (
          <Button
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            className="gap-2"
          >
            {isExpanded ? "Show Less" : "View All"}
            <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {displayMovies?.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {showLoadMore && onLoadMore && (
        <div className="mt-8 text-center">
          <Button
            onClick={onLoadMore}
            variant="outline"
            size="lg"
            className="px-8 hover:scale-105 transition-transform duration-200 border-2"
          >
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Load More
          </Button>
        </div>
      )}
    </section>
  );
};
