import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Movie } from "@/types/movie";
import { ensureMovieInDatabase } from "@/services/movieService";

export type WatchStatus = "plan_to_watch" | "watching" | "watched" | "paused" | "dropped";

export interface LibraryEntry {
  id: number;
  movie_id: number;
  user_id: string;
  status: WatchStatus;
  created_at: string;
  updated_at: string;
}

export interface LibraryEntryWithMovie extends LibraryEntry {
  movie: Movie;
}

// Get all library entries for the current user
export const useLibrary = (status?: WatchStatus) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["library", user?.id, status],
    queryFn: async () => {
      if (!user) return [];

      let query = supabase
        .from("library")
        .select(`
          *,
          movies (
            *,
            subtitles (*)
          )
        `)
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (status) {
        query = query.eq("status", status);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Transform the data to match our expected structure
      return (data || []).map((entry: any) => ({
        ...entry,
        movie: {
          ...entry.movies,
          subtitles: entry.movies.subtitles || [],
        },
      })) as LibraryEntryWithMovie[];
    },
    enabled: !!user,
  });
};

// Get library entry for a specific movie (movieId is TMDB ID)
export const useLibraryEntry = (tmdbId: number) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["library-entry", tmdbId, user?.id],
    queryFn: async () => {
      if (!user) return null;

      // First get the database movie ID from TMDB ID
      const { data: movie } = await supabase
        .from("movies")
        .select("id")
        .eq("tmdb_id", tmdbId)
        .maybeSingle();

      if (!movie) return null;

      const { data, error } = await supabase
        .from("library")
        .select("*")
        .eq("movie_id", movie.id)
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as LibraryEntry | null;
    },
    enabled: !!user,
  });
};

// Add or update movie in library
export const useUpsertLibraryEntry = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      movieId,
      status,
    }: {
      movieId: number;
      status: WatchStatus;
    }) => {
      if (!user) throw new Error("User must be logged in");

      // Ensure movie exists in database (movieId is TMDB ID)
      const dbMovieId = await ensureMovieInDatabase(movieId);

      // First, try to get existing entry
      const { data: existingEntry } = await supabase
        .from("library")
        .select("id")
        .eq("movie_id", dbMovieId)
        .eq("user_id", user.id)
        .maybeSingle();

      // If exists, update it
      if (existingEntry) {
        const { data, error } = await supabase
          .from("library")
          .update({
            status,
            updated_at: new Date().toISOString(),
          })
          .eq("movie_id", dbMovieId)
          .eq("user_id", user.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // Otherwise, create new entry
        const { data, error } = await supabase
          .from("library")
          .insert({
            movie_id: dbMovieId,
            user_id: user.id,
            status,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["library", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["library-entry", variables.movieId, user?.id] });
    },
  });
};

// Remove movie from library (movieId is TMDB ID)
export const useRemoveFromLibrary = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (tmdbId: number) => {
      if (!user) throw new Error("User must be logged in");

      // Get the database movie ID from TMDB ID
      const { data: movie } = await supabase
        .from("movies")
        .select("id")
        .eq("tmdb_id", tmdbId)
        .maybeSingle();

      if (!movie) throw new Error("Movie not found in database");

      const { error } = await supabase
        .from("library")
        .delete()
        .eq("movie_id", movie.id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: (_, movieId) => {
      queryClient.invalidateQueries({ queryKey: ["library", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["library-entry", movieId, user?.id] });
    },
  });
};
