import React, { useCallback, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./project.$slug.module.css";

export default function ProjectPage({ modal = false }: { modal?: boolean }) {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hasBackground = Boolean((location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation);
  const isModal = modal && hasBackground;
  const project = getPublishedProjects().find(item => item.slug === slug);
  const gallery = project?.gallery ?? [];
  const preview = project
    ? (project.previewImage && gallery.includes(project.previewImage)
      ? project.previewImage
      : gallery[0] || project.previewImage || "")
    : "";
  const previewIndex = preview ? gallery.indexOf(preview) : -1;
  const storyImages = previewIndex >= 0
    ? gallery.filter((_, index) => index !== previewIndex)
    : gallery;
  const isKeyVisual = Boolean(project && /KEY VISUAL|CAMPAIGN/i.test(project.category));
  const isBranding = Boolean(project && /BRAND IDENTITY|BRANDING/i.test(project.category));
  const sequenceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = sequenceRef.current;
    if (!isKeyVisual || !root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const modalScroller = isModal ? root.closest("." + styles.modalScroll) as HTMLElement | null : null;
    let raf = 0;
    const render = () => {
      raf = 0;
      const viewport = window.innerHeight;
      root.querySelectorAll<HTMLElement>("[data-visual-sequence-frame]").forEach(frame => {
        const rect = frame.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + rect.height)));
        const fade = Math.max(0, Math.min(progress / .18, (1 - progress) / .18));
        frame.style.setProperty("--sequence-opacity", String(fade));
        frame.style.setProperty("--sequence-scale", String(.82 + .24 * progress));
      });
    };
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(render);
    };
    render();
    if (modalScroller) modalScroller.addEventListener("scroll", schedule, { passive: true });
    else window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (modalScroller) modalScroller.removeEventListener("scroll", schedule);
      else window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [isKeyVisual, isModal, storyImages.length]);

  const closeProject = useCallback(() => {
    const go = () => {
      delete document.body.dataset.projectModal;
      if (isModal) navigate(-1, { flushSync: true });
      else navigate("/", { flushSync: true });
    };
    const viewDocument = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (isModal && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && viewDocument.startViewTransition) {
      viewDocument.startViewTransition(go);
    } else {
      go();
    }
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
      delete body.dataset.projectModal;
      window.scrollTo({ top: scrollTop, behavior: "instant" });
    };
  }, [isModal, closeProject]);

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.dataset.loaded = "true";
  };
  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.dataset.error = "true";
  };

  const closeControl = <button type="button" className={styles.closeButton} onClick={closeProject} aria-label="Close project">
    <span className={styles.closeLabel}>CLOSE</span><b aria-hidden="true">×</b>
  </button>;

  const header = <header className={isModal ? styles.modalHeader : styles.header}>
    <Link to="/" className={styles.logo} aria-label="Home"><img src={import.meta.env.BASE_URL + "assets/mostafa-logo.svg"} alt="" /></Link>
    <div className={styles.headerRight}>
      {project && <span className={styles.headerMeta}>{project.category} <i>/</i> {project.year}</span>}
      {closeControl}
    </div>
  </header>;

  const caseImage = (src: string, index: number, label: string) => <img
    className={styles.caseImage}
    src={getAssetUrl(src)}
    alt={(project?.titleEn ?? "Project") + " — " + label + " " + (index + 1)}
    loading={index === 0 ? "eager" : "lazy"}
    fetchPriority={index === 0 ? "high" : "low"}
    decoding="async"
    onLoad={handleImageLoad}
    onError={handleImageError}
  />;

  const projectInfo = project ? <section className={styles.caseInfo}>
    <div className={styles.caseInfoBlock}>
      <span>THE PROJECT</span>
      <p>{project.descriptionEn || "A visual project shaped around a clear idea and a distinctive visual direction."}</p>
    </div>
    <div className={styles.caseInfoBlock}>
      <span>MY CONTRIBUTION</span>
      <p>{project.services || "Visual direction, design and execution."}</p>
    </div>
  </section> : null;

  const content = project ? <article className={(isModal ? styles.modalContent : styles.content) + " " + styles.caseContent} data-case-type={isKeyVisual ? "keyvisual" : isBranding ? "branding" : "general"}>
    <section className={styles.caseHero}>
      {preview
        ? <img
            className={styles.caseHeroImage}
            src={getAssetUrl(preview)}
            alt={project.titleEn + " main visual"}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            style={{ viewTransitionName: "project-art-" + project.slug } as unknown as React.CSSProperties}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        : <div className={styles.caseHeroFallback}><span>✳</span>{project.titleEn}</div>}
      {isKeyVisual
        ? <div className={styles.caseHeroIndex}><span>CAMPAIGN VISUALS / {project.year}</span><b>SCROLL TO EXPLORE ↓</b></div>
        : <div className={styles.caseHeroCopy}>
            <span>{project.category} <i>/</i> {project.year}</span>
            <h1>{project.titleEn}</h1>
            <p>{project.descriptionEn}</p>
            <b>SCROLL TO EXPLORE <i>↓</i></b>
          </div>}
    </section>

    {isKeyVisual ? <>
      {storyImages.length > 0 && <div className={styles.caseSequence} ref={sequenceRef}>
        <div className={styles.caseSequenceHeading}><span>THE VISUAL SEQUENCE</span><span>{String(storyImages.length + 1).padStart(2, "0")} FRAMES</span></div>
        {storyImages.map((src, index) => <figure className={styles.caseSequenceFrame} data-visual-sequence-frame key={src + "-" + index} style={{ "--case-index": index } as React.CSSProperties}>
          {caseImage(src, index, "campaign visual")}
          <figcaption><span>{String(index + 2).padStart(2, "0")}</span><span>{project.titleEn} / CAMPAIGN VISUAL</span></figcaption>
        </figure>)}
      </div>}
      {projectInfo}
    </> : <>
      {projectInfo}
      {storyImages.length > 0 && (isBranding
        ? <div className={styles.caseBrandGrid}>
            {storyImages.map((src, index) => <figure className={styles.caseBrandFrame} key={src + "-" + index} style={{ "--case-index": index } as React.CSSProperties}>
              {caseImage(src, index, "brand identity visual")}
              <figcaption>{String(index + 2).padStart(2, "0")} / {project.titleEn}</figcaption>
            </figure>)}
          </div>
        : <div className={styles.caseGallery}>
            {storyImages.map((src, index) => <figure className={styles.caseGalleryFrame} key={src + "-" + index} style={{ "--case-index": index } as React.CSSProperties}>
              {caseImage(src, index, "project visual")}
              <figcaption><span>{String(index + 2).padStart(2, "0")}</span><span>{project.category} / {project.year}</span></figcaption>
            </figure>)}
          </div>)}
    </>}

    <div className={styles.caseEnd}>
      <span>MORE IDEAS. MORE STORIES.</span>
      <button type="button" onClick={closeProject}>BACK TO INDEX <b>↗</b></button>
    </div>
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
