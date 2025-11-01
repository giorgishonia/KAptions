-- Create reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
    id BIGSERIAL PRIMARY KEY,
    movie_id BIGINT NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(movie_id, user_id)
);

-- Create library table for tracking watch status
CREATE TABLE IF NOT EXISTS public.library (
    id BIGSERIAL PRIMARY KEY,
    movie_id BIGINT NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('plan_to_watch', 'watching', 'watched', 'paused', 'dropped')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(movie_id, user_id)
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS reviews_movie_id_idx ON public.reviews(movie_id);
CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON public.reviews(user_id);
CREATE INDEX IF NOT EXISTS library_movie_id_idx ON public.library(movie_id);
CREATE INDEX IF NOT EXISTS library_user_id_idx ON public.library(user_id);
CREATE INDEX IF NOT EXISTS library_status_idx ON public.library(status);

-- Enable Row Level Security
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library ENABLE ROW LEVEL SECURITY;

-- Reviews policies
CREATE POLICY "Anyone can view reviews" ON public.reviews
    FOR SELECT USING (true);

CREATE POLICY "Users can create their own reviews" ON public.reviews
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews" ON public.reviews
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews" ON public.reviews
    FOR DELETE USING (auth.uid() = user_id);

-- Library policies
CREATE POLICY "Users can view their own library" ON public.library
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add to their library" ON public.library
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their library" ON public.library
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete from their library" ON public.library
    FOR DELETE USING (auth.uid() = user_id);
