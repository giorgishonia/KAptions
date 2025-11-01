import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Movie } from "@/types/movie";
import { tmdbService, convertTMDBMovie } from "@/services/tmdb";

export const useMovies = (offset = 0, limit = 24, searchQuery = "", hasGeorgian = false) => {
  return useQuery({
    queryKey: ["movies", offset, limit, searchQuery, hasGeorgian],
    queryFn: async () => {
      let query = supabase
        .from("movies")
        .select(`
          id,
          tmdb_id,
          title,
          poster_path,
          embed_url,
          metadata,
          created_at,
          updated_at,
          subtitles:subtitles(
            id,
            language_code,
            public_url,
            created_at
          )
        `)
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (searchQuery) {
        query = query.ilike("title", `%${searchQuery}%`);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      
      let movies = data as unknown as Movie[];
      
      if (hasGeorgian) {
        movies = movies.filter(movie => 
          movie.subtitles?.some(sub => sub.language_code === "ka")
        );
      }
      
      return movies;
    },
  });
};

// Hook to get all Georgian movies from the database
export const useGeorgianMovies = () => {
  return useQuery({
    queryKey: ["georgian-movies"],
    queryFn: async () => {
      const { data: movies, error } = await supabase
        .from("movies")
        .select(`
          id,
          tmdb_id,
          title,
          poster_path,
          embed_url,
          metadata,
          created_at,
          updated_at,
          subtitles:subtitles(
            id,
            language_code,
            public_url,
            created_at
          )
        `)
        .order("created_at", { ascending: false });
      
      if (error) {
        console.error("Error fetching Georgian movies:", error);
        throw error;
      }
      
      // Filter to only movies with Georgian subtitles
      const georgianMovies = (movies || []).filter((movie: any) =>
        movie.subtitles?.some((sub: any) => sub.language_code === "ka")
      );
      
      console.log("Georgian movies from DB:", georgianMovies.length);
      return georgianMovies as Movie[];
    },
  });
};

// Hook for TMDB Trending Movies
export const useTMDBTrending = (timeWindow: 'day' | 'week' = 'week', page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-trending", timeWindow, page],
    queryFn: async () => {
      const response = await tmdbService.getTrending(timeWindow, page);
      return response.results.map(convertTMDBMovie);
    },
  });
};

// Hook for TMDB Popular Movies
export const useTMDBPopular = (page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-popular", page],
    queryFn: async () => {
      const response = await tmdbService.getPopular(page);
      return response.results.map(convertTMDBMovie);
    },
  });
};

// Hook for TMDB Top Rated Movies
export const useTMDBTopRated = (page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-top-rated", page],
    queryFn: async () => {
      const response = await tmdbService.getTopRated(page);
      return response.results.map(convertTMDBMovie);
    },
  });
};

// Hook for TMDB Now Playing Movies
export const useTMDBNowPlaying = (page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-now-playing", page],
    queryFn: async () => {
      const response = await tmdbService.getNowPlaying(page);
      return response.results.map(convertTMDBMovie);
    },
  });
};

// Hook for TMDB Upcoming Movies
export const useTMDBUpcoming = (page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-upcoming", page],
    queryFn: async () => {
      const response = await tmdbService.getUpcoming(page);
      return response.results.map(convertTMDBMovie);
    },
  });
};

// Hook for TMDB Search
export const useTMDBSearch = (query: string, page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-search", query, page],
    queryFn: async () => {
      if (!query) return [];
      const response = await tmdbService.searchMovies(query, page);
      return response.results.map(convertTMDBMovie);
    },
    enabled: !!query,
  });
};

// Hook for TMDB Movies by Genre
export const useTMDBByGenre = (genreId: number, page: number = 1) => {
  return useQuery({
    queryKey: ["tmdb-genre", genreId, page],
    queryFn: async () => {
      const response = await tmdbService.getMoviesByGenre(genreId, page);
      return response.results.map(convertTMDBMovie);
    },
    enabled: !!genreId,
  });
};

// Hook for TMDB Genres List
export const useTMDBGenres = () => {
  return useQuery({
    queryKey: ["tmdb-genres"],
    queryFn: async () => {
      const response = await tmdbService.getGenres();
      return response.genres;
    },
  });
};

// Hook to get all TMDB IDs with Georgian subtitles
export const useGeorgianMovieIds = () => {
  return useQuery({
    queryKey: ["georgian-movie-ids"],
    queryFn: async () => {
      try {
        // First, get all movie IDs from the movies table
        const { data: allMovies, error: moviesError } = await supabase
          .from("movies")
          .select("id, tmdb_id");
        
        if (moviesError) {
          console.error("Error fetching movies:", moviesError);
          throw moviesError;
        }
        
        console.log("Total movies in database:", allMovies?.length);
        
        if (!allMovies || allMovies.length === 0) {
          return [];
        }
        
        // Now get all subtitles with Georgian language code
        const { data: georgianSubtitles, error: subError } = await supabase
          .from("subtitles")
          .select("movie_id")
          .eq("language_code", "ka");
        
        if (subError) {
          console.error("Error fetching Georgian subtitles:", subError);
          throw subError;
        }
        
        console.log("Georgian subtitles found for movie IDs:", georgianSubtitles?.map(s => s.movie_id));
        
        // Get set of movie IDs that have Georgian subtitles
        const georgianMovieDbIds = new Set(georgianSubtitles?.map(s => s.movie_id) || []);
        
        // Map back to TMDB IDs
        const georgianMovieIds = allMovies
          .filter(movie => georgianMovieDbIds.has(movie.id))
          .map(movie => movie.tmdb_id);
        
        console.log("Georgian movie TMDB IDs:", georgianMovieIds);
        return georgianMovieIds;
      } catch (error) {
        console.error("Error in useGeorgianMovieIds:", error);
        throw error;
      }
    },
  });
};

export const useMovie = (id: number) => {
  return useQuery({
    queryKey: ["movie", id],
    queryFn: async () => {
      // First, try to get from Supabase (for movies with Georgian subtitles)
      const { data, error } = await supabase
        .from("movies")
        .select(`
          id,
          tmdb_id,
          title,
          poster_path,
          embed_url,
          metadata,
          created_at,
          updated_at,
          subtitles:subtitles(
            id,
            language_code,
            public_url,
            srt_path,
            created_at
          )
        `)
        .eq("tmdb_id", id)
        .maybeSingle();
      
      // If found in Supabase, return it
      if (data && !error) {
        return data as unknown as Movie;
      }
      
      // Otherwise, fetch from TMDB API
      const tmdbMovie = await tmdbService.getMovieDetails(id);
      return convertTMDBMovie(tmdbMovie);
    },
    enabled: !!id,
  });
};
