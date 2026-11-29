import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { MasonryPhotoAlbum } from "react-photo-album";
import "react-photo-album/masonry.css";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./project.$slug.module.css";

const galleryColumns = (width: number) => width < 560 ? 2 : 3;

export default function ProjectPage({ modal = false }: { modal?: boolean }) {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hasBackground = Boolean((location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation);
  const isModal = modal && hasBackground;
  const project = getPublishedProjects().find(p => p.slug === slug);
  const gallery = project?.gallery ?? [];
  const [dimensions, setDimensions] = useState<Record<string, { width: number; height: number }>>({});

  const closeProject = useCallback(() => {
    if (isModal) navigate(-1);
    else navigate("/");
  }, [isModal, navigate]);

  useEffect(() => {
    if (!isModal) return;
    const scrollTop = window.scrollY;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = scrollbarWidth + "px";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProject();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      window.scrollTo(0, scrollTop);
    };
  }, [isModal, closeProject]);

  const photos = useMemo(() => gallery.map((src, index) => {
    const url = getAssetUrl(src);
    const size = dimensions[url];
    return {
      src: url,
      key: index + "-" + src,
      alt: (project?.titleEn ?? "Project") + " — visual " + (index + 1),
      width: size?.width ?? 4,
      height: size?.height ?? 3,
    };
  }), [gallery, dimensions, project?.titleEn]);

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    image.dataset.loaded = "true";
    const src = image.currentSrc || image.src;
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!src || !width || !height) return;
    setDimensions(current => {
      if (current[src]?.width === width && current[src]?.height === height) return current;
      return { ...current, [src]: { width, height } };
    });
  };

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.dataset.error = "true";
  };

  const closeControl = <button type="button" className={styles.closeButton} onClick={closeProject} aria-label="Close project">
    <span className={styles.closeLabel}>CLOSE</span><kbd>ESC</kbd><b aria-hidden="true">×</b>
  </button>;

  const header = <header className={isModal ? styles.modalHeader : styles.header}>
    <Link to="/" className={styles.logo}>MG<span>®</span></Link>
    <div className={styles.headerRight}>
      {project && <span className={styles.headerMeta}>{project.category} <i>/</i> {project.year}</span>}
      {closeControl}
    </div>
  </header>;

  const content = project ? <article className={isModal ? styles.modalContent : styles.content}>
    <span className={styles.eyebrow}>{project.category} / {project.year}</span>
    <h1>{project.titleEn}</h1>
    {project.titleAr && <h2 dir="rtl" className={styles.titleAr}>{project.titleAr}</h2>}
    {project.descriptionAr && <p className={styles.description} dir="rtl" lang="ar">{project.descriptionAr}</p>}
    <div className={styles.meta}><div><small>OVERVIEW</small><p>{project.descriptionEn}</p></div><div><small>SERVICES</small><p>{project.services || "—"}</p></div></div>
    <div className={styles.galleryHeading}><span>THE VISUALS</span><span>{String(gallery.length).padStart(2,"0")} FRAMES</span></div>
    {gallery.length > 0
      ? <div className={styles.gallery}><MasonryPhotoAlbum photos={photos} columns={galleryColumns} spacing={14} componentsProps={{image:{className:styles.galleryImage,onLoad:handleImageLoad,onError:handleImageError,loading:"lazy",decoding:"async"}}}/></div>
      : <div className={styles.noGallery}>PROJECT VISUALS WILL BE ADDED SOON</div>}
    <div className={styles.next}><span>THANKS FOR LOOKING</span><button type="button" onClick={closeProject}>CLOSE PROJECT <b>×</b></button></div>
  </article> : <div className={styles.message}>PROJECT NOT FOUND</div>;

  if (isModal) {
    return <div className={styles.modalBackdrop} onMouseDown={event => { if (event.target === event.currentTarget) closeProject(); }}>
      <section className={styles.modalWindow} role="dialog" aria-modal="true" aria-label={project?.titleEn || "Project details"} onMouseDown={event => event.stopPropagation()}>
        {header}
        <div className={styles.modalScroll}>{content}</div>
      </section>
    </div>;
  }

  return <main className={styles.page}>
    {header}
    {content}
  </main>;
}