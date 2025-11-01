-- Create movies table
CREATE TABLE public.movies (
  id BIGSERIAL PRIMARY KEY,
  tmdb_id INTEGER UNIQUE NOT NULL,
  title TEXT NOT NULL,
  poster_path TEXT,
  embed_url TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create subtitles table
CREATE TABLE public.subtitles (
  id BIGSERIAL PRIMARY KEY,
  movie_id BIGINT NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  language_code VARCHAR(10) NOT NULL,
  srt_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(movie_id, language_code)
);

-- Create indexes for better performance
CREATE INDEX idx_movies_tmdb_id ON public.movies(tmdb_id);
CREATE INDEX idx_movies_title ON public.movies(title);
CREATE INDEX idx_movies_created_at ON public.movies(created_at DESC);
CREATE INDEX idx_subtitles_movie_id ON public.subtitles(movie_id);
CREATE INDEX idx_subtitles_language_code ON public.subtitles(language_code);

-- Enable Row Level Security
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subtitles ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (no auth required for this public app)
CREATE POLICY "Movies are viewable by everyone"
  ON public.movies
  FOR SELECT
  USING (true);

CREATE POLICY "Subtitles are viewable by everyone"
  ON public.subtitles
  FOR SELECT
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for movies table
CREATE TRIGGER update_movies_updated_at
  BEFORE UPDATE ON public.movies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for subtitles (if not exists)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('subtitles', 'subtitles', true, 52428800, ARRAY['text/plain', 'application/x-subrip'])
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for public access to subtitles
CREATE POLICY "Subtitle files are publicly accessible"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'subtitles');