# Git Setup Instructions

## Step 1: Configure Git Identity

Run these commands (replace with your actual name and email):

```bash
git config --global user.name "Heath Sheridan"
git config --global user.email "your-email@example.com"
```

Or if you only want to set it for this repository:

```bash
git config user.name "Heath Sheridan"
git config user.email "your-email@example.com"
```

## Step 2: Complete the Git Setup

After configuring your identity, run:

```bash
cd /Users/heath.sheridan/Documents/Cursor
git add .
git commit -m "Initial commit - Prize Catalogue PoC"
```

## Step 3: Push to GitHub

```bash
git remote add origin https://github.com/heathsheridan/prize-catalogue.git
git branch -M main
git push -u origin main
```

If you get an authentication error, you may need to:
- Use a Personal Access Token instead of password
- Or set up SSH keys

## Step 4: Deploy to Vercel

1. Go to https://vercel.com
2. Sign up/Login (use GitHub account)
3. Click "Add New Project"
4. Import your `prize-catalogue` repository
5. Click "Deploy"

