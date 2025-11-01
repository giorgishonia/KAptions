# OAuth Configuration Guide

This guide will help you set up Google and Discord OAuth authentication in your Supabase project.

## Prerequisites

- A Supabase project
- Access to Google Cloud Console (for Google OAuth)
- Access to Discord Developer Portal (for Discord OAuth)

## 1. Configure Google OAuth

### Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Select **Web application**
6. Add your Supabase callback URL to **Authorized redirect URIs**:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
7. Save and copy your **Client ID** and **Client Secret**

### Step 2: Add Google Provider in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **Google** and enable it
4. Enter your **Client ID** and **Client Secret**
5. Click **Save**

## 2. Configure Discord OAuth

### Step 1: Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application**
3. Give it a name and create
4. Go to **OAuth2** section
5. Add your Supabase callback URL to **Redirects**:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
6. Copy your **Client ID** and **Client Secret**

### Step 2: Add Discord Provider in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication** > **Providers**
3. Find **Discord** and enable it
4. Enter your **Client ID** and **Client Secret**
5. Click **Save**

## 3. Configure Redirect URLs

### Site URL Configuration

1. In Supabase Dashboard, go to **Authentication** > **URL Configuration**
2. Set **Site URL** to your application URL:
   - Development: `http://localhost:5173`
   - Production: `https://yourdomain.com`

### Redirect URLs

Add all allowed redirect URLs:
- `http://localhost:5173`
- `http://localhost:5173/**`
- `https://yourdomain.com`
- `https://yourdomain.com/**`

## 4. Test Authentication

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Click on the Sign In button
3. Try signing in with Google or Discord
4. You should be redirected back to your app after authentication

## Troubleshooting

### Common Issues

1. **"Redirect URL not allowed"**
   - Make sure the redirect URL is added in both Google/Discord console and Supabase

2. **"Invalid client"**
   - Double-check your Client ID and Client Secret are correct

3. **CORS errors**
   - Ensure your site URL is properly configured in Supabase

4. **User not created**
   - Check your Supabase database policies allow user insertion

### Development vs Production

Remember to update your OAuth redirect URLs when deploying to production:
- Update Google OAuth redirect URIs
- Update Discord OAuth redirect URIs
- Update Supabase Site URL and Redirect URLs

## Security Best Practices

1. **Never commit OAuth secrets** to version control
2. Use environment variables for sensitive data
3. Enable email confirmation for new users (optional)
4. Set up rate limiting in Supabase
5. Regularly rotate OAuth secrets

## Additional Configuration (Optional)

### Email Confirmation

If you want to require email confirmation:
1. Go to **Authentication** > **Settings**
2. Enable **Enable email confirmations**

### Custom Email Templates

Customize the email templates sent to users:
1. Go to **Authentication** > **Email Templates**
2. Edit the templates as needed

### User Metadata

You can access OAuth provider data in your app:
```typescript
const { user } = useAuth();
console.log(user?.user_metadata); // Contains provider-specific data
console.log(user?.app_metadata);
```

## Testing OAuth Locally

For local development, make sure to:
1. Add `http://localhost:5173` to allowed redirect URLs
2. Test with both providers
3. Check browser console for any errors

## Production Checklist

Before going to production:
- [ ] Google OAuth credentials configured with production URLs
- [ ] Discord OAuth application configured with production URLs
- [ ] Supabase Site URL set to production domain
- [ ] All production redirect URLs added
- [ ] OAuth secrets stored securely
- [ ] Test authentication flow in production
- [ ] Monitor authentication logs in Supabase

## Support

If you encounter issues:
- Check [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- Review [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- Review [Discord OAuth Documentation](https://discord.com/developers/docs/topics/oauth2)
