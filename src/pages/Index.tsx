import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { 
  useTMDBTrending, 
  useTMDBPopular, 
  useTMDBTopRated, 
  useTMDBNowPlaying,
  useTMDBUpcoming,
  useTMDBSearch,
  useTMDBGenres,
  useTMDBByGenre,
  useGeorgianMovieIds,
  useGeorgianMovies
} from "@/hooks/useMovies";
import { Header } from "@/components/Header";
import { SearchBar } from "@/components/SearchBar";
import { MovieSection } from "@/components/MovieSection";
import { 
  TrendingUp, 
  Film, 
  Calendar, 
  Flame,
  Trophy,
  Sparkles
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const Index = () => {
  const { t, i18n } = useTranslation("common");
  const [searchQuery, setSearchQuery] = useState("");
  const [trendingWindow, setTrendingWindow] = useState<'day' | 'week'>('week');
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  
  // Automatically enable Georgian filter when language is set to Georgian
  const [hasGeorgian, setHasGeorgian] = useState(i18n.language === "ka");
  
  // Update hasGeorgian when language changes
  useEffect(() => {
    setHasGeorgian(i18n.language === "ka");
  }, [i18n.language]);
  
  // Fetch TMDB data
  const { data: trendingMovies, isLoading: loadingTrending } = useTMDBTrending(trendingWindow);
  const { data: popularMovies, isLoading: loadingPopular } = useTMDBPopular();
  const { data: topRatedMovies, isLoading: loadingTopRated } = useTMDBTopRated();
  const { data: nowPlayingMovies, isLoading: loadingNowPlaying } = useTMDBNowPlaying();
  const { data: upcomingMovies, isLoading: loadingUpcoming } = useTMDBUpcoming();
  const { data: searchResults, isLoading: loadingSearch } = useTMDBSearch(searchQuery);
  const { data: genres } = useTMDBGenres();
  const { data: genreMovies, isLoading: loadingGenre } = useTMDBByGenre(selectedGenre || 0);
  
  // Fetch TMDB IDs with Georgian subtitles from database
  const { data: georgianMovieIds, isLoading: loadingGeorgian } = useGeorgianMovieIds();
  
  // Fetch all Georgian movies from database
  const { data: georgianMovies, isLoading: loadingGeorgianMovies } = useGeorgianMovies();

  // Show search results if there's a search query
  const showSearchResults = searchQuery && searchQuery.length > 0;
  
  // Filter movies based on Georgian subtitle preference
  const filterMovies = (movies: any[] | undefined) => {
    if (!hasGeorgian || !movies || !georgianMovieIds) return movies;
    
    console.log("=== FILTERING MOVIES ===");
    console.log("Georgian Movie IDs:", georgianMovieIds);
    console.log("Total movies to filter:", movies.length);
    
    const filtered = movies.filter(movie => {
      const movieId = movie.id || movie.tmdb_id;
      const isGeorgian = georgianMovieIds.includes(movieId);
      
      console.log(`Movie: ${movie.title} | ID: ${movieId} (type: ${typeof movieId}) | Georgian: ${isGeorgian}`);
      
      return isGeorgian;
    });
    
    console.log(`Filtered result: ${movies.length} -> ${filtered.length} movies`);
    console.log("=== END FILTERING ===");
    return filtered;
  };
  
  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 bg-gradient-hero noise-texture" />
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          </div>
          <div className="container mx-auto px-4 py-24 relative">
            <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in">
              <h1 className="text-6xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-foreground to-accent bg-clip-text text-transparent leading-tight">
                {t("main_title")}
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {t("main_subtitle")}
              </p>
              <div className="pt-4">
                <SearchBar onSearch={setSearchQuery} placeholder={t("search")} />
              </div>
            </div>
          </div>
        </div>
        
        {/* Filters */}
        <div className="border-b border-border bg-card/30 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4">
            {/* Georgian Subtitles Toggle */}
            <div className="flex items-center gap-4 mb-4">
              {hasGeorgian && (
                <div className="flex items-center gap-3 px-4 py-2 bg-primary/10 rounded-xl border border-primary/30 hover:border-primary/50 transition-all duration-200">
                  <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                  <span className="font-medium text-sm text-primary">
                    {t("georgian_subtitles_only")}
                  </span>
                </div>
              )}
            </div>
            
            {/* Genre Filter Bar */}
            {genres && genres.length > 0 && !showSearchResults && (
              <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex gap-2 pb-2">
                  <Badge
                    variant={selectedGenre === null ? "default" : "outline"}
                    className="cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setSelectedGenre(null)}
                  >
                    All Genres
                  </Badge>
                  {genres.map((genre) => (
                    <Badge
                      key={genre.id}
                      variant={selectedGenre === genre.id ? "default" : "outline"}
                      className="cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => setSelectedGenre(genre.id)}
                    >
                      {genre.name}
                    </Badge>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            )}
          </div>
        </div>
        
        {/* Main Content */}
        <div className="container mx-auto px-4 py-12">
          {showSearchResults ? (
            // Search Results
            <MovieSection
              title={`Search Results for "${searchQuery}"`}
              movies={filterMovies(searchResults)}
              isLoading={loadingSearch}
              icon={<Film className="w-8 h-8" />}
            />
          ) : hasGeorgian ? (
            // Show only Georgian movies from database when Georgian filter is active
            <MovieSection
              title="Georgian Subtitled Movies"
              movies={georgianMovies}
              isLoading={loadingGeorgianMovies}
              icon={<Sparkles className="w-8 h-8 text-primary" />}
              description="All movies with Georgian subtitles available"
            />
          ) : selectedGenre ? (
            // Genre-specific movies
            <MovieSection
              title={genres?.find(g => g.id === selectedGenre)?.name || "Movies"}
              movies={filterMovies(genreMovies)}
              isLoading={loadingGenre}
              icon={<Film className="w-8 h-8" />}
              description="Movies in this genre"
            />
          ) : (
            // All Sections
            <>
              {/* Trending Section with Day/Week Toggle */}
              <div className="mb-16">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Flame className="w-8 h-8 text-orange-500" />
                    <div>
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                        Trending Now
                      </h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        What everyone's watching
                      </p>
                    </div>
                  </div>
                  <Tabs value={trendingWindow} onValueChange={(v) => setTrendingWindow(v as 'day' | 'week')}>
                    <TabsList>
                      <TabsTrigger value="day">Today</TabsTrigger>
                      <TabsTrigger value="week">This Week</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <MovieSection
                  title=""
                  movies={filterMovies(trendingMovies)}
                  isLoading={loadingTrending || (hasGeorgian && loadingGeorgian)}
                />
              </div>

              {/* Popular Movies */}
              <MovieSection
                title="Popular Movies"
                movies={filterMovies(popularMovies)}
                isLoading={loadingPopular || (hasGeorgian && loadingGeorgian)}
                icon={<TrendingUp className="w-8 h-8" />}
                description="Most popular movies right now"
              />

              {/* Top Rated Movies */}
              <MovieSection
                title="Top Rated"
                movies={filterMovies(topRatedMovies)}
                isLoading={loadingTopRated || (hasGeorgian && loadingGeorgian)}
                icon={<Trophy className="w-8 h-8 text-yellow-500" />}
                description="Highest rated movies of all time"
              />

              {/* Now Playing in Theaters */}
              <MovieSection
                title="Now Playing"
                movies={filterMovies(nowPlayingMovies)}
                isLoading={loadingNowPlaying || (hasGeorgian && loadingGeorgian)}
                icon={<Film className="w-8 h-8 text-blue-500" />}
                description="Currently in theaters"
              />

              {/* Upcoming Movies */}
              <MovieSection
                title="Coming Soon"
                movies={filterMovies(upcomingMovies)}
                isLoading={loadingUpcoming || (hasGeorgian && loadingGeorgian)}
                icon={<Calendar className="w-8 h-8 text-green-500" />}
                description="Upcoming releases to look forward to"
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Index;
