// TMDB API Service
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || '8d6d91941230817f7807d643736e8a49';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export interface TMDBMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  media_type?: string;
}

export interface TMDBResponse {
  page: number;
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

class TMDBService {
  private async fetch<T>(endpoint: string, params: Record<string, string | number> = {}): Promise<T> {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', TMDB_API_KEY);
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.statusText}`);
    }
    return response.json();
  }

  // Trending Movies
  async getTrending(timeWindow: 'day' | 'week' = 'week', page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>(`/trending/movie/${timeWindow}`, { page });
  }

  // Popular Movies
  async getPopular(page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/movie/popular', { page });
  }

  // Top Rated Movies
  async getTopRated(page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/movie/top_rated', { page });
  }

  // Now Playing
  async getNowPlaying(page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/movie/now_playing', { page });
  }

  // Upcoming Movies
  async getUpcoming(page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/movie/upcoming', { page });
  }

  // Search Movies
  async searchMovies(query: string, page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/search/movie', { query, page });
  }

  // Discover Movies with filters
  async discoverMovies(params: {
    page?: number;
    sort_by?: string;
    with_genres?: string;
    year?: number;
    'vote_average.gte'?: number;
    'vote_count.gte'?: number;
  } = {}): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/discover/movie', params);
  }

  // Get Movie Details
  async getMovieDetails(movieId: number): Promise<TMDBMovie & {
    runtime: number;
    genres: TMDBGenre[];
    production_companies: any[];
    budget: number;
    revenue: number;
    status: string;
  }> {
    return this.fetch(`/movie/${movieId}`);
  }

  // Get Movie by Genre
  async getMoviesByGenre(genreId: number, page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>('/discover/movie', {
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc'
    });
  }

  // Get Genres List
  async getGenres(): Promise<{ genres: TMDBGenre[] }> {
    return this.fetch<{ genres: TMDBGenre[] }>('/genre/movie/list');
  }

  // Get Similar Movies
  async getSimilarMovies(movieId: number, page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>(`/movie/${movieId}/similar`, { page });
  }

  // Get Recommended Movies
  async getRecommendedMovies(movieId: number, page: number = 1): Promise<TMDBResponse> {
    return this.fetch<TMDBResponse>(`/movie/${movieId}/recommendations`, { page });
  }
}

export const tmdbService = new TMDBService();

// Helper function to generate VidSrc embed URL
export const getVidSrcEmbedUrl = (tmdbId: number): string => {
  return `https://vidsrc.xyz/embed/movie/${tmdbId}`;
};

// Helper function to convert TMDB movie to our Movie type
export const convertTMDBMovie = (tmdbMovie: TMDBMovie) => {
  return {
    id: tmdbMovie.id,
    tmdb_id: tmdbMovie.id,
    title: tmdbMovie.title,
    poster_path: tmdbMovie.poster_path,
    embed_url: getVidSrcEmbedUrl(tmdbMovie.id),
    metadata: {
      overview: tmdbMovie.overview,
      release_date: tmdbMovie.release_date,
      vote_average: tmdbMovie.vote_average,
      vote_count: tmdbMovie.vote_count,
      original_language: tmdbMovie.original_language,
      backdrop_path: tmdbMovie.backdrop_path,
      popularity: tmdbMovie.popularity,
      genre_ids: tmdbMovie.genre_ids,
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    subtitles: [],
  };
};
