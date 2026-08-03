# City View Bible

A mobile-first Bible study web app for [City View Church](https://www.cityviewsd.com) (San Diego).

**Live demo:** https://kullaxel.github.io/city-view-bible/

## Features

- Read Scripture in English (**BSB**) and Spanish (**Reina Valera 1909**)
- Jump to references like `John 3:16` / `Juan 3:16`
- **Study this chapter** → quote, freeform, and questions notes
- Account / My Work: streaks, note counts, chapter coverage
- **Share to community** to publish a study publicly
- AI “Understand” note type is shown but disabled for a future version
- Installable PWA

## Supabase setup (required for cloud sync + church community)

Without Supabase, studies still work **locally on each phone**. With Supabase, people can sign in, sync, and share publicly.

1. Create a free project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** → paste and run [`supabase/schema.sql`](supabase/schema.sql)
3. In **Project Settings → API**, copy:
   - Project URL
   - `anon` `public` key
4. Locally, create `.env.local`:

```bash
cp .env.example .env.local
# then edit values
```

5. For GitHub Pages, add repository secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

```bash
gh secret set VITE_SUPABASE_URL --body "https://YOUR_PROJECT.supabase.co"
gh secret set VITE_SUPABASE_ANON_KEY --body "YOUR_ANON_KEY"
```

6. In Supabase **Authentication → URL configuration**, add redirect/site URL:

`https://kullaxel.github.io/city-view-bible/`

7. Push to `main` (or re-run the deploy workflow).

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Sunday / leadership walkthrough

1. Open the live URL on a phone
2. Jump to a passage (e.g. `John 3:16`)
3. Tap **Study this chapter**
4. Create a Quote + Freeform note
5. Tap **Share to community**
6. Open **Community** and **Account** tabs

## Scripture source

[HelloAO Free Use Bible API](https://bible.helloao.org/)
