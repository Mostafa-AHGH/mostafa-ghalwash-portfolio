import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { RowsPhotoAlbum } from "react-photo-album";
import "react-photo-album/rows.css";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./project.$slug.module.css";

const targetGalleryRowHeight = (width: number) => width < 560 ? 170 : width < 1000 ? 220 : 260;

export default function ProjectPage({ modal = false }: { modal?: boolean }) {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hasBackground = Boolean((location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation);
  const isModal = modal && hasBackground;
  const project = getPublishedProjects().find(p => p.slug === slug);
  const gallery = project?.gallery ?? [];
  const [dimensions, setDimensions] = useState<Record<string, { width: number; height: number }>>({});
  const pendingDimensions = useRef<Record<string, { width: number; height: number }>>({});
  const dimensionFrame = useRef<number | null>(null);

  useEffect(() => () => {
    if (dimensionFrame.current !== null) window.cancelAnimationFrame(dimensionFrame.current);
  }, []);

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
      window.scrollTo({ top: scrollTop, behavior: "instant" });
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
    pendingDimensions.current[src] = { width, height };
    if (dimensionFrame.current !== null) return;
    dimensionFrame.current = window.requestAnimationFrame(() => {
      dimensionFrame.current = null;
      const updates = pendingDimensions.current;
      pendingDimensions.current = {};
      setDimensions(current => {
        let changed = false;
        const next = { ...current };
        for (const [url, size] of Object.entries(updates)) {
          if (next[url]?.width === size.width && next[url]?.height === size.height) continue;
          next[url] = size;
          changed = true;
        }
        return changed ? next : current;
      });
    });
  };

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.dataset.error = "true";
  };

  const closeControl = <button type="button" className={styles.closeButton} onClick={closeProject} aria-label="Close project">
    <span className={styles.closeLabel}>CLOSE</span><b aria-hidden="true">×</b>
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
      ? <div className={styles.gallery}><RowsPhotoAlbum photos={photos} targetRowHeight={targetGalleryRowHeight} rowConstraints={{ minPhotos: 2, maxPhotos: 4, singleRowMaxHeight: 360 }} breakpoints={[560, 1000, 1400]} spacing={16} componentsProps={{image:{className:styles.galleryImage,onLoad:handleImageLoad,onError:handleImageError,loading:"lazy",decoding:"async"}}}/></div>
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