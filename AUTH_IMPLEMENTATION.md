# OAuth Authentication Implementation

## Overview
Replaced email/password authentication with OAuth providers (Google and Discord) for a better user experience and enhanced security.

## Changes Made

### 1. Updated AuthContext (`src/contexts/AuthContext.tsx`)
**Removed:**
- `signIn(email, password)` - Email/password sign in
- `signUp(email, password)` - Email/password sign up

**Added:**
- `signInWithOAuth(provider: 'google' | 'discord')` - OAuth sign in

**Features:**
- Automatic redirect to OAuth provider
- Seamless return to app after authentication
- Session management remains unchanged

### 2. Updated AuthDialog (`src/components/AuthDialog.tsx`)
**Completely redesigned:**
- Removed email/password forms
- Removed tabs for sign in/sign up (OAuth handles both)
- Added styled Google sign-in button with official branding
- Added styled Discord sign-in button with official branding
- Modern, clean UI with hover effects
- Loading states during authentication

**UI Improvements:**
- Large, prominent buttons for better UX
- Official brand colors and logos
- Smooth hover animations
- Clear call-to-action
- Terms of Service disclaimer

### 3. Authentication Flow

**Old Flow:**
1. User opens auth dialog
2. Switches between sign in/sign up tabs
3. Enters email and password
4. Submits form
5. May need to verify email

**New Flow:**
1. User clicks "Sign In" button
2. Selects Google or Discord
3. Redirects to provider
4. Authenticates with provider
5. Automatically returns to app, logged in

## Benefits

### Security
- ✅ No password storage required
- ✅ OAuth providers handle security
- ✅ 2FA supported by providers
- ✅ Reduced attack surface

### User Experience
- ✅ One-click sign in
- ✅ No password to remember
- ✅ Faster registration
- ✅ Familiar OAuth flow
- ✅ Cross-device authentication

### Developer Experience
- ✅ Less authentication code to maintain
- ✅ No email verification flow needed
- ✅ No password reset flow needed
- ✅ Built-in profile data from providers

## Provider Setup Required

### Google OAuth
1. Create project in Google Cloud Console
2. Enable OAuth 2.0
3. Configure redirect URIs
4. Get Client ID and Secret
5. Add to Supabase

### Discord OAuth
1. Create application in Discord Developer Portal
2. Configure OAuth2 settings
3. Add redirect URIs
4. Get Client ID and Secret
5. Add to Supabase

**See [OAUTH_SETUP.md](./OAUTH_SETUP.md) for complete setup instructions.**

## User Profile Data

OAuth providers give us access to:
- User email
- Profile picture (avatar)
- Display name
- Provider-specific metadata

Access in your app:
```typescript
const { user } = useAuth();
console.log(user?.email);
console.log(user?.user_metadata.avatar_url);
console.log(user?.user_metadata.full_name);
```

## Migration Notes

### For Existing Users (if any)
If you had users with email/password:
1. They'll need to sign in with OAuth
2. Match by email address if needed
3. Consider data migration strategy

### Database Changes
No database schema changes required:
- Supabase auth handles OAuth users
- Library and reviews work the same
- User IDs remain consistent

## Testing

### Local Testing
1. Configure OAuth apps for localhost
2. Add `http://localhost:5173` to redirect URLs
3. Test both Google and Discord flows
4. Verify user creation in Supabase

### Production Testing
1. Configure OAuth apps for production domain
2. Update redirect URLs
3. Test authentication flow
4. Monitor Supabase auth logs

## Fallback Options

If you need to re-enable email/password:
1. Revert `AuthContext.tsx` changes
2. Revert `AuthDialog.tsx` changes
3. Enable email provider in Supabase

## Future Enhancements

Potential additions:
- More OAuth providers (GitHub, Twitter, etc.)
- Magic link authentication
- Phone number authentication
- Session management improvements
- Remember me functionality

## Troubleshooting

### Common Issues

**"Redirect URL not allowed"**
- Check OAuth app configuration
- Verify Supabase redirect URLs
- Ensure exact URL match

**"Invalid client"**
- Verify Client ID and Secret
- Check they're correctly added to Supabase
- Regenerate if needed

**User not created**
- Check Supabase auth logs
- Verify email confirmation settings
- Check database policies

## Code Examples

### Sign In with Google
```typescript
const { signInWithOAuth } = useAuth();
await signInWithOAuth('google');
```

### Sign In with Discord
```typescript
const { signInWithOAuth } = useAuth();
await signInWithOAuth('discord');
```

### Sign Out
```typescript
const { signOut } = useAuth();
await signOut();
```

### Check Authentication Status
```typescript
const { user, loading } = useAuth();

if (loading) return <Spinner />;
if (!user) return <AuthDialog />;
return <UserProfile user={user} />;
```

## Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Discord OAuth Documentation](https://discord.com/developers/docs/topics/oauth2)
- [OAuth 2.0 Specification](https://oauth.net/2/)
