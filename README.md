# Project Showcase

Lightweight static site that lists GitHub repositories for a user.

Usage

- Set your GitHub username in the `data-github` attribute on the `<body>` tag in `index.html`, or type it in the input and press "Load projects".
- Open `index.html` in a browser or deploy to GitHub Pages.

Deploy to GitHub Pages (recommended)

1. Create a new repository on GitHub (e.g., `project-showcase`).
2. Push these files to the repository's `main` branch.
3. Add the following GitHub Actions workflow file at `.github/workflows/deploy.yml` (already included in this scaffold) to automatically publish on push to `main`.
4. In the repository Settings → Pages, ensure the source is set to "GitHub Actions".
5. If you want to use your custom domain, create a `CNAME` file containing `tebohomkhuma.co.za` and add it to the repo root before pushing.

Local preview

Open `index.html` directly in your browser, or run a simple static server:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Node (recommended for development)

```bash
npm install
npm run start
# then open http://localhost:3000
```

Customization

- Edit `styles.css` to change colors and layout.
- Extend `script.js` to filter repos, show topics, or fetch README snippets.
