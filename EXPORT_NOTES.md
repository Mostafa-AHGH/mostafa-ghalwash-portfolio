# Migration status

- Original Floot source preserved in Git history.
- A standalone React + Vite static site now lives in this repository.
- The site reads project records from data/portfolio-projects.json.
- Dashboard writes project JSON and image files directly to this GitHub repository using a fine-grained token entered by the owner. The token is held in browser memory only.
- GitHub Actions builds and deploys the site to GitHub Pages after each push to main.
- Legacy Floot API endpoints remain in the repository but are no longer imported by the public pages or dashboard.
- Previous Floot-hosted images are not copied. Add them again through the dashboard when ready.
- GitHub Pages has not yet been enabled for this repository; enable it with the GitHub Actions source after verifying the workflow.
- No production publish was manually triggered.
