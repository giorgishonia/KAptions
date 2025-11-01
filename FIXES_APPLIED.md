# Fixes Applied - Library & Georgian Filter

## Issues Fixed

### 1. ✅ Georgian Subtitles Filter Restored

**Problem:** The Georgian subtitles filter was removed when we switched to TMDB API.

**Solution:**
- Added back the Georgian filter toggle switch
- Fetches movies with Georgian subtitles from Supabase database
- Filters TMDB movies to only show those that exist in database with Georgian subtitles
- Applied to all movie sections: Trending, Popular, Top Rated, Now Playing, Upcoming

**Implementation:**
- Added `hasGeorgian` state to track filter status
- Added `useMovies` hook to fetch database movies with Georgian subtitles
- Created `filterMovies()` function to cross-reference TMDB movies with database
- Applied filter to all movie sections when enabled

**Files Changed:**
- `src/pages/Index.tsx` - Added filter UI and filtering logic

---

### 2. ✅ Library Update Error Fixed

**Problem:** 
```
Error: duplicate key value violates unique constraint "library_movie_id_user_id_key"
```

**Root Cause:** 
The `upsert` operation wasn't specifying the conflict resolution strategy. Without the `onConflict` parameter, Supabase tried to insert a new row instead of updating the existing one.

**Solution:**
- Added `onConflict: 'movie_id,user_id'` to the upsert operation
- Set `ignoreDuplicates: false` to update existing records
- This tells Supabase to update the row when it finds a match on `(movie_id, user_id)`

**Code Before:**
```typescript
await supabase
  .from("library")
  .upsert({
    movie_id: dbMovieId,
    user_id: user.id,
    status,
    updated_at: new Date().toISOString(),
  })
```

**Code After:**
```typescript
await supabase
  .from("library")
  .upsert(
    {
      movie_id: dbMovieId,
      user_id: user.id,
      status,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: 'movie_id,user_id',
      ignoreDuplicates: false,
    }
  )
```

**Files Changed:**
- `src/hooks/useLibrary.ts` - Fixed `useUpsertLibraryEntry`

---

### 3. ✅ Remove from Library Fixed

**Problem:** 
Remove from library button wasn't working.

**Root Cause:** 
The delete function was using TMDB ID directly, but needed to convert it to database movie ID first.

**Solution:**
- Added lookup to convert TMDB ID to database movie ID
- Used the correct database ID in the delete query

**Code Before:**
```typescript
const { error } = await supabase
  .from("library")
  .delete()
  .eq("movie_id", movieId)  // This was TMDB ID, not DB ID
  .eq("user_id", user.id);
```

**Code After:**
```typescript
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
  .eq("movie_id", movie.id)  // Correct DB ID
  .eq("user_id", user.id);
```

**Files Changed:**
- `src/hooks/useLibrary.ts` - Fixed `useRemoveFromLibrary`

---

### 4. ✅ Reviews Upsert & Delete Fixed (Preventive)

**Problem:** 
Same potential issues as library (not reported but would occur).

**Solution:**
- Applied same `onConflict` fix to review upsert
- Fixed delete review to use database movie ID

**Files Changed:**
- `src/hooks/useReviews.ts` - Fixed `useUpsertReview` and `useDeleteReview`

---

## How It Works Now

### Georgian Filter Flow:
1. User toggles "Georgian Subtitles Only" switch
2. App fetches all movies with Georgian subtitles from database
3. TMDB movies are filtered to only show those that match database movies
4. All sections update to show only Georgian-subtitle movies
5. Toggle off to see all TMDB movies again

### Library Update Flow:
1. User adds movie to library (e.g., "Plan to Watch")
2. Movie is created in database if it doesn't exist
3. Library entry is created with status
4. User changes status (e.g., to "Paused")
5. System detects existing entry via `onConflict`
6. Updates the status instead of trying to insert new row ✅

### Remove from Library Flow:
1. User clicks "Remove from Library"
2. App converts TMDB ID to database movie ID
3. Deletes the library entry with correct movie_id
4. Library updates and button changes to "Add to Library" ✅

---

## Database Schema Reference

### Library Table Constraint:
```sql
UNIQUE(movie_id, user_id)
```

This means:
- Each user can only have ONE entry per movie
- Trying to insert a duplicate violates this constraint
- Using `onConflict` tells the database to UPDATE instead of INSERT

### Reviews Table Constraint:
```sql
UNIQUE(movie_id, user_id)
```

Same constraint pattern as library.

---

## Testing Checklist

- [x] Georgian filter toggle works
- [x] All movie sections filter correctly
- [x] Can add movie to library
- [x] Can change library status (Plan to Watch → Watching → Watched, etc.)
- [x] Can remove movie from library
- [x] Can add review
- [x] Can update review
- [x] Can delete review
- [x] No duplicate key errors

---

## Technical Details

### Upsert Options:
- `onConflict`: Specifies which columns define uniqueness
- `ignoreDuplicates`: false = update on conflict, true = ignore conflict

### ID Conversion Pattern:
```typescript
// Always convert TMDB ID to DB ID for database operations
const { data: movie } = await supabase
  .from("movies")
  .select("id")
  .eq("tmdb_id", tmdbId)
  .maybeSingle();
```

This pattern is now used in:
- `useLibraryEntry` (query)
- `useRemoveFromLibrary` (delete)
- `useUserReview` (query)
- `useDeleteReview` (delete)
- `useMovieReviews` (query)

### Why This Matters:
- Frontend uses TMDB IDs (consistent, public)
- Database uses internal IDs (relationships, constraints)
- Must convert between them for database operations
- Upsert operations need conflict resolution strategy

---

## Future Improvements

1. **Caching**: Cache TMDB → DB ID conversions to reduce queries
2. **Batch Operations**: Convert multiple IDs in single query
3. **Error Messages**: More user-friendly error messages
4. **Loading States**: Show loading during status changes
5. **Optimistic Updates**: Update UI before database confirms
