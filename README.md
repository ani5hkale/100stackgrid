# 100StackGrid

100StackGrid is an AI-powered web app generator for turning natural-language ideas into complete, responsive single-page applications.

Users can describe an app, generate it with Google Gemini, preview and modify the result, save projects, download the generated HTML, and deploy it through Netlify Drop. Supabase provides authentication and project storage, while PayU supports credit purchases.

## Environment setup

Copy `.env.example` to `.env.local`, then add your own credentials:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Required variables:

- `GOOGLE_GEMINI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_PAYU_KEY`
- `PAYU_SALT`

Never commit `.env` or `.env.local` files. Rotate credentials that were previously exposed and create new provider keys before deployment.
