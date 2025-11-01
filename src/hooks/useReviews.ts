import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ensureMovieInDatabase } from "@/services/movieService";

export interface Review {
  id: number;
  movie_id: number;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewWithUser extends Review {
  user_email?: string;
}

// Get all reviews for a movie (movieId is TMDB ID)
export const useMovieReviews = (tmdbId: number) => {
  return useQuery({
    queryKey: ["reviews", tmdbId],
    queryFn: async () => {
      // First get the database movie ID from TMDB ID
      const { data: movie } = await supabase
        .from("movies")
        .select("id")
        .eq("tmdb_id", tmdbId)
        .maybeSingle();

      // If movie doesn't exist in DB yet, return empty array
      if (!movie) return [];

      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("movie_id", movie.id)
        .order("created_at", { ascending: false });

      // Return empty array if no reviews found
      if (error && error.code === "PGRST116") return [];
      if (error) throw error;
      return data as Review[];
    },
  });
};

// Get user's review for a specific movie (movieId is TMDB ID)
export const useUserReview = (tmdbId: number) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["review", tmdbId, user?.id],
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
        .from("reviews")
        .select("*")
        .eq("movie_id", movie.id)
        .eq("user_id", user.id)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data as Review | null;
    },
    enabled: !!user,
  });
};

// Create or update a review
export const useUpsertReview = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      movieId,
      rating,
      comment,
    }: {
      movieId: number;
      rating: number;
      comment: string;
    }) => {
      if (!user) throw new Error("User must be logged in");

      // Ensure movie exists in database (movieId is TMDB ID)
      const dbMovieId = await ensureMovieInDatabase(movieId);

      // First, try to get existing review
      const { data: existingReview } = await supabase
        .from("reviews")
        .select("id")
        .eq("movie_id", dbMovieId)
        .eq("user_id", user.id)
        .maybeSingle();

      // If exists, update it
      if (existingReview) {
        const { data, error } = await supabase
          .from("reviews")
          .update({
            rating,
            comment,
            updated_at: new Date().toISOString(),
          })
          .eq("movie_id", dbMovieId)
          .eq("user_id", user.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        // Otherwise, create new review
        const { data, error } = await supabase
          .from("reviews")
          .insert({
            movie_id: dbMovieId,
            user_id: user.id,
            rating,
            comment,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", variables.movieId] });
      queryClient.invalidateQueries({ queryKey: ["review", variables.movieId, user?.id] });
    },
  });
};

// Delete a review (movieId is TMDB ID)
export const useDeleteReview = () => {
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
        .from("reviews")
        .delete()
        .eq("movie_id", movie.id)
        .eq("user_id", user.id);

      if (error) throw error;
    },
    onSuccess: (_, tmdbId) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", tmdbId] });
      queryClient.invalidateQueries({ queryKey: ["review", tmdbId, user?.id] });
    },
  });
};

// Calculate average rating for a movie
export const useMovieRating = (movieId: number) => {
  const { data: reviews } = useMovieReviews(movieId);

  if (!reviews || reviews.length === 0) {
    return { averageRating: 0, totalReviews: 0 };
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  return { averageRating, totalReviews: reviews.length };
};
