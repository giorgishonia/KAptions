export interface Movie {
  id: number;
  tmdb_id: number;
  title: string;
  poster_path: string | null;
  embed_url: string | null;
  metadata: {
    overview?: string;
    release_date?: string;
    vote_average?: number;
    vote_count?: number;
    original_language?: string;
    backdrop_path?: string;
    popularity?: number;
    genre_ids?: number[];
  };
  created_at: string;
  updated_at: string;
  subtitles?: Subtitle[];
}

export interface Subtitle {
  id: number;
  movie_id: number;
  language_code: string;
  srt_path: string;
  public_url: string;
  created_at: string;
}

export const LANGUAGE_MAP: Record<string, string> = {
  ka: "ქართული",
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
  ru: "Русский",
  ja: "日本語",
  zh: "中文",
  ko: "한국어",
};

export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
