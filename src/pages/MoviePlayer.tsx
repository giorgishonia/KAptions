import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useMovie } from "@/hooks/useMovies";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { LanguageBadge } from "@/components/LanguageBadge";
import { LANGUAGE_MAP } from "@/types/movie";
import { useState, useEffect, useRef } from "react";

const MoviePlayer = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: movie, isLoading } = useMovie(Number(id));
  
  const [selectedLang, setSelectedLang] = useState<string>("");
  const headerRef = useRef<HTMLDivElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState<number>(0);
  
  useEffect(() => {
    if (movie && movie.subtitles) {
      const urlLang = searchParams.get("lang");
      const preferred = movie.subtitles.find(s => s.language_code === "ka")
        || movie.subtitles.find(s => s.language_code === "en")
        || movie.subtitles[0];
      
      setSelectedLang(urlLang || preferred?.language_code || "");
    }
  }, [movie, searchParams]);

  // Measure the sticky header so we can size the player to fill the remaining viewport height
  useEffect(() => {
    function updateHeaderHeight() {
      const h = headerRef.current?.offsetHeight ?? 0;
      setHeaderHeight(h);
    }

    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);
    return () => window.removeEventListener("resize", updateHeaderHeight);
  }, []);
  
  if (isLoading || !movie) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }
  
  const currentSub = movie.subtitles?.find(s => s.language_code === selectedLang);
  const playerUrl = currentSub
    ? `https://vidsrc-embed.ru/embed/movie/${movie.tmdb_id}?sub.url=${encodeURIComponent(currentSub.public_url)}`
    : `https://vidsrc-embed.ru/embed/movie/${movie.tmdb_id}`;
  
  const handleLanguageChange = (lang: string) => {
    setSelectedLang(lang);
    setSearchParams({ lang });
  };
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
  {/* Top Bar */}
  <div ref={headerRef} className="sticky top-0 z-50 bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate(`/movie/${id}`)}
              className="flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="font-semibold text-lg line-clamp-1 min-w-0">{movie.title}</h1>
          </div>
          
          {/* Language Switcher */}
          {movie.subtitles && movie.subtitles.length > 0 && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-sm text-muted-foreground mr-2 hidden sm:inline">
                {selectedLang === "ka" ? "Playing with ქართული" : "Subtitles"}:
              </span>
              {movie.subtitles.map(sub => (
                <button
                  key={sub.id}
                  onClick={() => handleLanguageChange(sub.language_code)}
                  className={`transition-all ${
                    selectedLang === sub.language_code ? "scale-110" : "opacity-60 hover:opacity-100"
                  }`}
                  aria-label={`Switch to ${LANGUAGE_MAP[sub.language_code] || sub.language_code}`}
                >
                  <LanguageBadge 
                    code={sub.language_code}
                    variant={sub.language_code === "ka" ? "ka" : sub.language_code === "en" ? "en" : "default"}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Player */}
      <div
        className="bg-black w-full"
        // Calculate remaining height after header; add a sensible minHeight to avoid tiny embeds
        style={{ height: `calc(100vh - ${headerHeight}px)`, minHeight: 360 }}
      >
        <iframe
          src={playerUrl}
          className="w-full h-full"
          style={{ display: 'block', border: '0' }}
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          title={movie.title}
        />
      </div>
    </div>
  );
};

export default MoviePlayer;
