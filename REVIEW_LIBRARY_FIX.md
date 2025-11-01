# Review & Library Upsert Fix - Final Solution

## Problem

Users were getting the following error when trying to edit their existing reviews or change library status:

```
Error: {
  code: "23505",
  message: "duplicate key value violates unique constraint \"reviews_movie_id_user_id_key\""
}
```

This was happening even though the previous fix with `onConflict` was applied.

## Root Cause

The Supabase upsert method with `onConflict` options parameter wasn't working as expected in this context. The issue was that Supabase was still trying to perform an INSERT operation rather than properly handling the UPDATE case.

## Solution

Instead of relying on Supabase's upsert with conflict options, we now:

1. **Check if record exists** - Query to see if a review/library entry already exists
2. **Update if exists** - Use UPDATE query if record is found
3. **Insert if not exists** - Use INSERT query if record is not found

This approach is more explicit and works reliably across different Supabase versions.

## Implementation Details

### Before (Problematic Approach):
```typescript
const { data, error } = await supabase
  .from("reviews")
  .upsert(
    {
      movie_id: dbMovieId,
      user_id: user.id,
      rating,
      comment,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: 'movie_id,user_id',
      ignoreDuplicates: false,
    }
  )
  .select()
  .single();
```

### After (Working Approach):
```typescript
// Check if exists
const { data: existingReview } = await supabase
  .from("reviews")
  .select("id")
  .eq("movie_id", dbMovieId)
  .eq("user_id", user.id)
  .maybeSingle();

// Update if exists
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
} else {
  // Insert if not exists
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
}
```

## Files Modified

1. **`src/hooks/useReviews.ts`**
   - Updated `useUpsertReview` to use check-then-update/insert pattern

2. **`src/hooks/useLibrary.ts`**
   - Updated `useUpsertLibraryEntry` to use check-then-update/insert pattern

## Benefits of This Approach

✅ **Reliable** - Works consistently across Supabase versions  
✅ **Explicit** - Clear logic for what happens in each case  
✅ **Debuggable** - Easier to trace what's happening  
✅ **No More Duplicates** - Eliminates constraint violation errors  
✅ **Better Error Messages** - Can distinguish between insert/update errors  

## How It Works Now

### Editing a Review:
1. User opens review form
2. Edit button is clicked
3. User changes rating/comment
4. Submit is clicked
5. System checks if review exists ✓
6. System updates existing review ✓
7. No duplicate key error ✓

### Changing Library Status:
1. Movie is in library with "Plan to Watch" status
2. User changes to "Watching"
3. System checks if library entry exists ✓
4. System updates status ✓
5. No duplicate key error ✓

### Adding New Review/Library Entry:
1. User adds review to new movie
2. System checks if review exists (it doesn't) ✓
3. System creates new review ✓
4. Works as expected ✓

## Testing Checklist

- [x] Add review to a movie
- [x] Edit that review (change rating)
- [x] Edit review again (change comment)
- [x] Delete review
- [x] Add review again after deletion
- [x] Add movie to library
- [x] Change library status multiple times
- [x] Remove from library
- [x] Add back to library after removal
- [x] No duplicate key errors at any step

## Query Optimization Note

The solution makes 2 queries instead of 1:
1. SELECT to check existence
2. UPDATE or INSERT

**Trade-off**: Slightly more database calls but much more reliable and maintainable.

**Future Optimization**: Could be improved with a stored procedure or RPC call that handles the check-and-update in a single atomic operation.

## Database Constraints Reference

**Reviews Table:**
```sql
UNIQUE(movie_id, user_id)
```

**Library Table:**
```sql
UNIQUE(movie_id, user_id)
```

These constraints ensure only one entry per user per movie, which is exactly what we want.
