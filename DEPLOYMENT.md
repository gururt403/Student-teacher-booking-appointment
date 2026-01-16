# Vercel Deployment Guide

## Quick Deploy to Vercel

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy from project directory**
```bash
vercel
```

4. **For production deployment**
```bash
vercel --prod
```

### Option 2: Deploy via GitHub

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

2. **Connect to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Click "Deploy"

### Option 3: Deploy via Vercel Dashboard

1. **Prepare your files**
- Ensure all files are in the project directory
- Make sure `vercel.json` is present

2. **Upload to Vercel**
- Go to [vercel.com/new](https://vercel.com/new)
- Click "Browse" and select your project folder
- Click "Deploy"

## Post-Deployment Configuration

### Configure Firebase (Required for Full Functionality)

1. **Update Firebase Configuration**
   - Edit `js/config/firebase-config.js`
   - Replace placeholder values with your Firebase credentials
   - Get credentials from [Firebase Console](https://console.firebase.google.com/)

2. **Enable Firebase Services**
   - Go to Firebase Console
   - Enable Authentication (Email/Password)
   - Create Firestore Database
   - Set up security rules (see below)

### Firebase Security Rules

**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write for authenticated users
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Authentication:**
- Email/Password: ✅ Enabled
- Email Verification: Optional

## Environment Variables (Optional)

If you want to hide Firebase config, create environment variables in Vercel:

1. Go to your project settings in Vercel
2. Navigate to "Environment Variables"
3. Add the following:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - etc.

## Domain Configuration

### Custom Domain

1. **Add Domain in Vercel**
   - Go to Project Settings → Domains
   - Add your custom domain
   - Follow DNS configuration instructions

2. **Update Firebase Auth Domain**
   - Add your Vercel domain to Firebase Auth
   - Console → Authentication → Settings → Authorized Domains

## Troubleshooting

### Issue: "The deferred DOM Node could not be resolved"
✅ **Fixed** - All scripts now use `defer` attribute and proper initialization

### Issue: Firebase not initialized
- Check that `firebase-config.js` has correct credentials
- Verify Firebase services are enabled
- Check browser console for specific errors

### Issue: 404 on page navigation
- Ensure `vercel.json` routes are configured (already done)
- Check file paths are relative (e.g., `../js/` not `/js/`)

### Issue: CORS errors
- Add your Vercel domain to Firebase authorized domains
- Check Firebase CORS settings

## Testing Deployment

After deployment, test these features:

- ✅ Homepage loads
- ✅ Login page accessible
- ✅ Registration works
- ✅ Firebase authentication works
- ✅ Dashboard pages load
- ✅ No console errors

## Monitoring

**Vercel Analytics:**
- Automatically enabled for all deployments
- View in Vercel Dashboard → Analytics

**Firebase Analytics:**
- Optional - enable in Firebase Console
- Provides user behavior insights

## Updates

**To update your deployed site:**

**Via CLI:**
```bash
vercel --prod
```

**Via GitHub:**
```bash
git add .
git commit -m "Update description"
git push
```
Vercel will automatically redeploy.

## Support

- **Vercel Docs:** https://vercel.com/docs
- **Firebase Docs:** https://firebase.google.com/docs
- **Project Issues:** Check GitHub repository

## Deployment Checklist

- [ ] All files committed to Git
- [ ] `vercel.json` configured
- [ ] Firebase config updated with real credentials
- [ ] Firebase Authentication enabled
- [ ] Firestore database created
- [ ] Security rules configured
- [ ] Authorized domains added in Firebase
- [ ] Deployment tested
- [ ] All pages accessible
- [ ] No console errors

---

**Ready to deploy!** 🚀

Your site will be live at: `https://your-project-name.vercel.app`
