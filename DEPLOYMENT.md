# Deployment Guide - Vercel

## Quick Deploy (No Global Install Needed)

### Option 1: Deploy via npx (Easiest - No Installation)

1. **Deploy directly using npx** (no global install needed):
   ```bash
   cd /Users/heath.sheridan/Documents/Cursor
   npx vercel
   ```

2. Follow the prompts:
   - Set up and deploy? **Yes**
   - Which scope? (select your account)
   - Link to existing project? **No**
   - Project name: `prize-catalogue-poc` (or your choice)
   - Directory: `./` (current directory)
   - Override settings? **No**

3. Your app will be live at a URL like: `https://prize-catalogue-poc.vercel.app`

### Option 2: Deploy via GitHub + Vercel Dashboard (Recommended for Team)

1. **Initialize Git** (if not done):
   ```bash
   cd /Users/heath.sheridan/Documents/Cursor
   git init
   git add .
   git commit -m "Initial commit - Prize Catalogue PoC"
   ```

2. **Create a GitHub repository**:
   - Go to https://github.com/new
   - Create a new repository (e.g., `prize-catalogue-poc`)
   - **Don't** initialize with README (you already have files)

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/prize-catalogue-poc.git
   git branch -M main
   git push -u origin main
   ```

4. **Deploy to Vercel**:
   - Go to https://vercel.com
   - Sign up/Login (can use GitHub account)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings
   - Click "Deploy"

5. **Automatic deployments**:
   - Every push to `main` branch will auto-deploy
   - You can share the Vercel URL with your team

## Environment Variables

Currently, no environment variables are needed. If you add any later:
- Go to Vercel Dashboard → Your Project → Settings → Environment Variables
- Add variables for Production, Preview, and Development

## Custom Domain (Optional)

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

## Build Settings

Vercel will automatically:
- Detect Next.js framework
- Run `npm install`
- Run `npm run build`
- Deploy the output

No additional configuration needed!

## Troubleshooting

If build fails:
1. Test locally first: `npm run build`
2. Check Vercel build logs in the dashboard
3. Ensure all dependencies are in `package.json` (not just `node_modules`)

If you get esbuild errors with global install:
- Use `npx vercel` instead (no global install needed)
- Or use the GitHub + Dashboard method
