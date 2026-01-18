# Netlify Deployment Guide

This guide will help you deploy PDF2Anki AI to Netlify.

## Prerequisites

1. A Netlify account (free tier works fine)
2. Your OpenAI API key
3. Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Steps

### 1. Push to Git Repository

First, ensure your code is in a Git repository:

```bash
git init
git add .
git commit -m "Initial commit - Netlify deployment ready"
git remote add origin <your-repo-url>
git push -u origin main
```

### 2. Deploy to Netlify

#### Option A: Deploy via Netlify UI

1. Go to [Netlify](https://app.netlify.com) and log in
2. Click "Add new site" → "Import an existing project"
3. Connect your Git provider (GitHub, GitLab, or Bitbucket)
4. Select your repository
5. Configure build settings:
   - **Build command**: `cd netlify/functions && npm install`
   - **Publish directory**: `public`
6. Click "Deploy site"

#### Option B: Deploy via Netlify CLI

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Login to Netlify:
   ```bash
   netlify login
   ```

3. Initialize and deploy:
   ```bash
   netlify init
   netlify deploy --prod
   ```

### 3. Configure Environment Variables

1. In Netlify Dashboard, go to your site
2. Navigate to **Site settings** → **Environment variables**
3. Add the following variable:
   - **Key**: `OPENAI_API_KEY`
   - **Value**: Your OpenAI API key
4. Click "Save"

### 4. Update Function Settings (if needed)

The serverless function should work automatically, but you can verify:

1. Go to **Site settings** → **Functions**
2. Ensure the function directory is set to `netlify/functions`
3. The function will be available at: `https://your-site.netlify.app/.netlify/functions/process-pdf`

## Project Structure

```
PDF2Anki-AI/
├── public/                    # Static frontend files
│   ├── index.html            # Main HTML file
│   ├── styles.css            # Styling
│   └── app.js                # Frontend JavaScript
├── netlify/
│   └── functions/            # Serverless functions
│       ├── process-pdf.js    # PDF processing function
│       └── package.json      # Function dependencies
├── netlify.toml              # Netlify configuration
└── DEPLOYMENT.md             # This file
```

## Important Notes

1. **OpenAI API Key**: Make sure to add your OpenAI API key as an environment variable in Netlify. Never commit it to your repository.

2. **File Size Limits - WORKAROUND IMPLEMENTED**: 
   - ✅ **No file size limits!** The app now uses client-side PDF processing
   - PDFs are processed entirely in the browser using PDF.js
   - Text is extracted client-side and divided into sections (1000 characters each)
   - Each section is sent separately to the serverless function (one section per request)
   - This avoids both the 6MB payload limit and timeout issues
   - The function processes one section per call (~2-3 seconds, well under timeout)
   - Results are combined client-side
   - **Any size PDF can be processed** - it just takes longer for larger files
   - The only limit is the browser's memory when loading very large PDFs

3. **Function Timeout**: The function is currently limited to processing the first section of the PDF (1000 characters) to avoid timeout issues. You can increase this by:
   - Processing multiple sections in separate function calls
   - Using Netlify Background Functions
   - Upgrading to a paid Netlify plan

4. **CORS**: CORS is configured in the serverless function to allow requests from your Netlify domain.

## Testing Locally

Before deploying, you can test locally using Netlify CLI:

```bash
# Install dependencies
cd netlify/functions
npm install
cd ../..

# Run local dev server
netlify dev
```

This will start a local server at `http://localhost:8888` that mimics the Netlify environment.

## Troubleshooting

### Function not found
- Ensure `netlify/functions/process-pdf.js` exists
- Check that the function directory in `netlify.toml` matches your structure
- Verify the function exports a `handler` function

### Environment variable not working
- Make sure the variable name is exactly `OPENAI_API_KEY`
- Redeploy the site after adding environment variables
- Check function logs in Netlify Dashboard → Functions → View logs

### CORS errors
- Ensure the function includes CORS headers in the response
- Check that the frontend is calling the correct function URL

### Timeout errors
- Reduce the amount of text processed
- Consider processing PDFs in smaller chunks
- Upgrade to a paid Netlify plan for longer timeouts

## Updating the Deployment

After making changes:

1. Commit and push to your repository
2. Netlify will automatically redeploy (if auto-deploy is enabled)
3. Or manually trigger a deploy in the Netlify Dashboard

## Support

For issues or questions:
- Check Netlify documentation: https://docs.netlify.com
- Check function logs in Netlify Dashboard
- Review the console for frontend errors
