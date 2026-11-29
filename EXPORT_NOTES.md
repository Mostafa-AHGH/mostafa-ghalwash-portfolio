# Export status

- 214 Floot project source files were imported into this repository.
- The public portfolio data was exported to `data/portfolio-projects.json`.
- The original Floot project uses Floot-managed Postgres and `@floot/storage`; this repository is not yet a standalone deployment.
- Image objects remain in the original Floot storage. The JSON retains their original `/_cdn/portfolio/...` paths. Copy the five stored image objects to the destination storage and update these paths before switching hosts.
- Authentication secrets and database credentials were intentionally not exported.
- The project detail page still needs its placeholder content replaced with the real project data.
- No production deployment was performed.
