# 🚀 SynergyHub Deployment Guide

Since the application is built with Next.js, the easiest and most optimized platform for deployment is [Vercel](https://vercel.com). Below is a step-by-step guide to get SynergyHub live in production.

## 1. Local Pre-flight Check

Before deploying, make sure your app builds successfully locally. Open your terminal and run:

```bash
cd main
npm run build
```
*(Note: TypeScript and ESLint errors are currently ignored during build in `next.config.ts`, so this process should complete smoothly.)*

---

## 2. Pushing to GitHub

Ensure all your latest changes (including the updated `README.md` and deleted AI chatbot files) are committed and pushed to your GitHub repository:

```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

---

## 3. Deploying to Vercel

1. Log in to [Vercel](https://vercel.com) and click **Add New... > Project**.
2. **Import** your SynergyHub GitHub repository.
3. ⚠️ **CRITICAL STEP - Root Directory**: 
   Since our Next.js app is located in the `main/` folder, you **must** edit the "Root Directory" setting.
   - Click **Edit** next to Root Directory.
   - Select `main` and save.
4. Vercel will automatically detect the framework as **Next.js**.

---

## 4. Environment Variables Configuration

Before clicking "Deploy", you need to configure your environment variables. Copy the keys from your local `main/.env.local` into Vercel's **Environment Variables** section.

⚠️ **Important Production Changes**:
- **`NEXTAUTH_URL`**: Change this from `http://localhost:3000` to your actual Vercel production URL (e.g., `https://synergyhub-yourname.vercel.app`). *If you don't know the exact URL yet, you can use Vercel's auto-generated URL and update this variable later in Settings.*
- **`NEXTAUTH_SECRET`**: Keep this as a secure random string. (You can generate a new secure one using `openssl rand -base64 32` in a terminal).
- **`MONGODB_URI`**: Ensure this points to your production MongoDB Atlas cluster, not a local database.

---

## 5. Update Google OAuth Settings

If you are using Google Login, Google will block authentication on your production domain until you whitelist it.

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Navigate to **APIs & Services > Credentials**.
3. Edit your OAuth 2.0 Client ID for this project.
4. Under **Authorized JavaScript origins**, add your new production URL:
   `https://synergyhub-yourname.vercel.app`
5. Under **Authorized redirect URIs**, add the production callback URL:
   `https://synergyhub-yourname.vercel.app/api/auth/callback/google`
6. Save the changes (it may take a few minutes to propagate).

---

## 6. Deploy!

Click the **Deploy** button in Vercel. 

Wait a few minutes for the build to complete. Once finished, Vercel will give you a live URL where your site is hosted. You can visit it and test the authentication and database connections to ensure everything works!
