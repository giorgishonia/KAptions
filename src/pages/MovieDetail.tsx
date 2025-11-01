import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMovie } from "@/hooks/useMovies";
import { useMovieRating } from "@/hooks/useReviews";
import { Header } from "@/components/Header";
import { LanguageBadge } from "@/components/LanguageBadge";
import { LibraryStatusButton } from "@/components/LibraryStatusButton";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewsList } from "@/components/ReviewsList";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TMDB_IMAGE_BASE } from "@/types/movie";
import { ArrowLeft, Play, Star, Calendar, Clock } from "lucide-react";
import { useState } from "react";

const MovieDetail = () => {
  const { t } = useTranslation("common");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: movie, isLoading, error } = useMovie(Number(id));
  const { averageRating, totalReviews } = useMovieRating(Number(id));
  const [selectedLang, setSelectedLang] = useState<string>("");
  
  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-32 mb-6" />
            <Skeleton className="h-[400px] w-full rounded-lg mb-6" />
            <Skeleton className="h-12 w-full max-w-2xl mb-4" />
            <Skeleton className="h-32 w-full max-w-4xl" />
          </div>
        </div>
      </>
    );
  }
  
  if (error || !movie) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center animate-fade-in">
            <h1 className="text-2xl font-bold mb-4">{t("movie_not_found")}</h1>
            <Button onClick={() => navigate("/")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t("back_to_home")}
            </Button>
          </div>
        </div>
      </>
    );
  }
  
  const backdropUrl = movie.metadata.backdrop_path
    ? `${TMDB_IMAGE_BASE}/w1280${movie.metadata.backdrop_path}`
    : null;
  
  const posterUrl = movie.poster_path
    ? `${TMDB_IMAGE_BASE}/w342${movie.poster_path}`
    : "/placeholder.svg";
  
  const year = movie.metadata.release_date
    ? new Date(movie.metadata.release_date).getFullYear()
    : null;
  
  // Determine default subtitle
  const preferredSub = movie.subtitles?.find(s => s.language_code === "ka") 
    || movie.subtitles?.find(s => s.language_code === "en")
    || movie.subtitles?.[0];
  
  const currentLang = selectedLang || preferredSub?.language_code || "";
  
  const handlePlay = () => {
    navigate(`/movie/${id}/play${currentLang ? `?lang=${currentLang}` : ""}`);
  };
  
  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Backdrop Banner */}
        <div className="relative md:h-[400px] w-full overflow-hidden">
          {backdropUrl && (
            <>
              <img 
                src={backdropUrl}
                alt={movie.title}
                className="h-full w-full object-cover bg-right scale-110 animate-fade-in"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
              <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />
            </>
          )}
          
          <div className="absolute inset-0 container mx-auto px-4 flex items-end pb-8">
            <Button 
              variant="ghost" 
              onClick={() => navigate("/")}
              className="absolute top-4 left-4 backdrop-blur-sm bg-background/30 hover:bg-background/50"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              {t("back")}
            </Button>
          </div>
        </div>
        
        {/* Content */}
        <div className="container mx-auto px-4 -mt-40 relative z-10 pb-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Poster */}
            <div className="flex-shrink-0 animate-slide-in-left">
              <img 
                src={posterUrl}
                alt={movie.title}
                className="w-full lg:w-80 rounded-2xl shadow-2xl ring-1 ring-border hover:scale-105 transition-transform duration-300"
              />
            </div>
            
            {/* Details */}
            <div className="flex-1 space-y-6 animate-slide-in-right">
              <div className="space-y-4">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  {movie.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                  {year && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-card/50 backdrop-blur-sm rounded-lg">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="font-medium">{year}</span>
                    </div>
                  )}
                  {movie.metadata.vote_average && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-card/50 backdrop-blur-sm rounded-lg">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="font-medium">{movie.metadata.vote_average.toFixed(1)}/10</span>
                      <span className="text-xs opacity-70">TMDB</span>
                    </div>
                  )}
                  {totalReviews > 0 && (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-card/50 backdrop-blur-sm rounded-lg">
                      <Star className="w-4 h-4 fill-primary text-primary" />
                      <span className="font-medium">{averageRating.toFixed(1)}/5</span>
                      <span className="text-xs opacity-70">({totalReviews} {t("ratings")})</span>
                    </div>
                  )}
                  {movie.metadata.original_language && (
                    <span className="uppercase text-xs px-3 py-1.5 bg-secondary/50 rounded-lg font-semibold">
                      {movie.metadata.original_language}
                    </span>
                  )}
                </div>
              </div>
              
              {movie.metadata.overview && (
                <p className="text-lg text-foreground/90 leading-relaxed bg-card/30 p-6 rounded-xl backdrop-blur-sm border border-border/50">
                  {movie.metadata.overview}
                </p>
              )}
              
              {/* Subtitles */}
              {movie.subtitles && movie.subtitles.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    {t("available_subtitles")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.subtitles.map(sub => (
                      <button
                        key={sub.id}
                        onClick={() => setSelectedLang(sub.language_code)}
                        className={`transition-all duration-200 ${
                          currentLang === sub.language_code ? "scale-110 ring-2 ring-primary" : "hover:scale-105"
                        }`}
                      >
                        <LanguageBadge 
                          code={sub.language_code}
                          variant={sub.language_code === "ka" ? "ka" : sub.language_code === "en" ? "en" : "default"}
                          className="shadow-lg"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                  onClick={handlePlay}
                  size="lg"
                  className="bg-primary hover:bg-primary/90 shadow-xl hover:shadow-2xl hover:shadow-primary/50 transition-all duration-300 text-lg px-8 group"
                >
                  <Play className="w-5 h-5 mr-2 fill-current group-hover:scale-125 transition-transform" />
                  {t("play_movie")}
                </Button>
                
                <LibraryStatusButton movieId={Number(id)} />
              </div>
              
              {movie.subtitles && movie.subtitles.length === 0 && (
                <p className="text-sm text-muted-foreground px-4 py-2 bg-card/30 rounded-lg inline-block">
                  No subtitles yet.
                </p>
              )}
            </div>
          </div>
          
          {/* Reviews Section */}
          <div className="mt-16 space-y-8">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Star className="w-8 h-8 text-primary" />
              {t("reviews")}
            </h2>
            
            <Tabs defaultValue="all" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="all">{t("all")} {t("reviews")}</TabsTrigger>
                <TabsTrigger value="your">{t("your_rating")}</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all" className="space-y-6">
                <ReviewsList movieId={Number(id)} />
              </TabsContent>
              
              <TabsContent value="your" className="space-y-6">
                <ReviewForm movieId={Number(id)} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </>
  );
};

export default MovieDetail;
