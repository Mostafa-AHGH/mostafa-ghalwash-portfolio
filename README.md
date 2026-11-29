# Mostafa Ghalwash Portfolio

A bilingual Arabic / English graphic design portfolio, built with React + Vite and deployed as a static site on GitHub Pages.

## Live deployment

The site is built and deployed automatically by GitHub Actions whenever changes are pushed to `main`.

## Project content

- Portfolio records live in `data/portfolio-projects.json`.
- Project images are stored in `public/projects/<project-slug>/`.
- The private dashboard is available at `/admin` (through the site's hash route).
- The dashboard writes content directly to this repository using a fine-grained GitHub Personal Access Token. The token is kept in memory only and is not saved in browser storage.

## Dashboard connection

Create a fine-grained personal access token that is restricted to this repository, with **Contents: Read and write**. Enter it in the dashboard when managing projects. Never commit the token or share it in chat.

The dashboard can create, edit, publish, unpublish, and delete project records, and upload cover/gallery images. Each saved change creates a GitHub commit; the Pages workflow then rebuilds the public portfolio.

## Local development

```bash
npm install
npm run dev
```

## Deployment

The workflow in `.github/workflows/deploy.yml` builds `dist/` and deploys it to GitHub Pages. Repository Pages source must be set to **GitHub Actions**. Once enabled, the workflow deploys automatically on every push to main.
