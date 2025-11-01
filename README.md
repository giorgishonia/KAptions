# Georgian VidSrc Stream

A modern movie streaming platform powered by TMDB API and VidSrc, featuring Georgian subtitles support.

## Features

- 🎬 **Comprehensive Movie Database**: Access thousands of movies via TMDB API
- 🔥 **Multiple Sections**:
  - Trending Movies (Daily/Weekly)
  - Popular Movies
  - Top Rated Movies
  - Now Playing in Theaters
  - Upcoming Releases
- 🎭 **Genre Filtering**: Browse movies by genre with an interactive filter bar
- 🔍 **Advanced Search**: Real-time movie search powered by TMDB
- 📺 **Seamless Streaming**: VidSrc integration for reliable playback
- 🌐 **Multi-language Subtitles**: Support for Georgian and multiple languages
- 🔐 **OAuth Authentication**: Sign in with Google or Discord
- ⭐ **User Reviews & Ratings**: Rate and review movies
- 📚 **Personal Library**: Save movies to your watchlist
- 🎨 **Modern UI**: Built with shadcn/ui and Tailwind CSS
- 🌍 **Internationalization**: Multi-language interface support

## Project Info

**URL**: https://lovable.dev/projects/7708981b-ebe3-402c-b20a-b1702965de8d

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/7708981b-ebe3-402c-b20a-b1702965de8d) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Technologies

This project is built with:

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **API Integration**: TMDB API v3
- **Video Streaming**: VidSrc embed player
- **Backend**: Supabase (PostgreSQL database, authentication, storage)
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Internationalization**: i18next
- **Form Handling**: React Hook Form + Zod validation

## Setup & Installation

### Prerequisites

- Node.js 18+ and npm
- TMDB API key (get one at [themoviedb.org](https://www.themoviedb.org/settings/api))
- Supabase account (optional, for user features)

### Installation Steps

```sh
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your API keys to .env
# VITE_TMDB_API_KEY=your_tmdb_api_key_here

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Required: TMDB API Key
VITE_TMDB_API_KEY=your_tmdb_api_key

# Required for user features: Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### OAuth Configuration

To enable Google and Discord authentication, follow the [OAuth Setup Guide](./OAUTH_SETUP.md):
1. Configure Google OAuth in Google Cloud Console
2. Configure Discord OAuth in Discord Developer Portal
3. Add credentials to Supabase Dashboard
4. Configure redirect URLs

See [OAUTH_SETUP.md](./OAUTH_SETUP.md) for detailed instructions.

## API Integration

### TMDB API

The app uses TMDB API to fetch:
- Trending movies (daily/weekly)
- Popular movies
- Top-rated movies
- Now playing movies
- Upcoming movies
- Movie search
- Movie details
- Genre lists

### VidSrc Integration

Movies are streamed using VidSrc embed player:
```
https://vidsrc.xyz/embed/movie/{tmdb_id}
```

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── ui/           # shadcn/ui components
│   ├── MovieCard.tsx
│   ├── MovieSection.tsx
│   └── ...
├── hooks/            # Custom React hooks
│   ├── useMovies.ts  # TMDB API hooks
│   └── ...
├── pages/            # Route pages
│   ├── Index.tsx     # Home page with all sections
│   ├── MovieDetail.tsx
│   ├── MoviePlayer.tsx
│   └── ...
├── services/         # External services
│   └── tmdb.ts       # TMDB API service
├── types/            # TypeScript type definitions
└── lib/              # Utility functions
```

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/7708981b-ebe3-402c-b20a-b1702965de8d) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
