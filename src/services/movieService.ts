import { supabase } from "@/integrations/supabase/client";
import { tmdbService } from "./tmdb";
import { Movie } from "@/types/movie";

/**
 * Ensures a movie exists in Supabase database.
 * If the movie doesn't exist, it fetches from TMDB and creates it.
 * Returns the movie's database ID.
 */
export async function ensureMovieInDatabase(tmdbId: number): Promise<number> {
  // First check if movie already exists
  const { data: existingMovie, error: fetchError } = await supabase
    .from("movies")
    .select("id, tmdb_id")
    .eq("tmdb_id", tmdbId)
    .maybeSingle();

  if (existingMovie) {
    return existingMovie.id;
  }

  // Movie doesn't exist, fetch from TMDB and create it
  try {
    const tmdbMovie = await tmdbService.getMovieDetails(tmdbId);
    
    const { data: newMovie, error: insertError } = await supabase
      .from("movies")
      .insert({
        tmdb_id: tmdbMovie.id,
        title: tmdbMovie.title,
        poster_path: tmdbMovie.poster_path,
        embed_url: `https://vidsrc.xyz/embed/movie/${tmdbMovie.id}`,
        metadata: {
          overview: tmdbMovie.overview,
          release_date: tmdbMovie.release_date,
          vote_average: tmdbMovie.vote_average,
          vote_count: tmdbMovie.vote_count,
          original_language: tmdbMovie.original_language,
          backdrop_path: tmdbMovie.backdrop_path,
          popularity: tmdbMovie.popularity,
          genre_ids: tmdbMovie.genre_ids || [],
          runtime: tmdbMovie.runtime,
          genres: tmdbMovie.genres?.map(g => ({ id: g.id, name: g.name })) || [],
        },
      })
      .select("id")
      .single();

    if (insertError) {
      console.error("Error inserting movie:", insertError);
      throw insertError;
    }

    return newMovie.id;
  } catch (error) {
    console.error("Error ensuring movie in database:", error);
    throw error;
  }
}

/**
 * Gets a movie from database or TMDB, ensuring it exists in DB if needed
 */
export async function getOrCreateMovie(tmdbId: number): Promise<Movie> {
  const { data: movie, error } = await supabase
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
    .eq("tmdb_id", tmdbId)
    .maybeSingle();

  if (movie) {
    return movie as unknown as Movie;
  }

  // Create movie in database and fetch it
  const movieId = await ensureMovieInDatabase(tmdbId);
  
  const { data: newMovie, error: fetchError } = await supabase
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
    .eq("id", movieId)
    .single();

  if (fetchError) throw fetchError;
  return newMovie as unknown as Movie;
}
