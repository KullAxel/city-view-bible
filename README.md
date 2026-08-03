# City View Bible

A mobile-first Bible study web app demo for [City View Church](https://www.cityviewsd.com) (San Diego).

Use it anytime to read Scripture, or quickly jump to a passage on Sunday when the pastor calls out a reference.

## Demo features

- English **Berean Standard Bible (BSB)** and Spanish **Reina Valera 1909**
- Tap-friendly book / chapter navigation
- Jump box for references like `John 3:16` or `Juan 3:16`
- Bookmarks + remember last place (saved on the phone)
- Installable PWA (“Add to Home Screen”)
- City View–inspired branding

## Free hosting on GitHub Pages

1. Create a GitHub repository and push this project to `main`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push (or run the **Deploy to GitHub Pages** workflow).
4. Share the Pages URL, for example:

   `https://<your-github-username>.github.io/<repo-name>/`

On a phone, open the link, then use **Add to Home Screen** for a one-tap shortcut.

### Sunday walkthrough for leadership

1. Open the demo URL on a phone.
2. Type `John 3:16` (or `Juan 3:16`) and tap **Go**.
3. Switch translation between English and Español.
4. Bookmark the chapter, go Home, then open the bookmark.
5. Optionally install to the home screen.

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Scripture source

Text is loaded from the free [HelloAO Bible API](https://bible.helloao.org/). See in-app **About** for translation license links.

## Not in this demo

- Live sync with the stage / pastor clicker
- Copyrighted translations (NIV, ESV, etc.)
- Custom church domain
- Amharic / Oromo / Swahili (easy to add later via HelloAO)
