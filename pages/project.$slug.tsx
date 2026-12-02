import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, EffectCoverflow, Keyboard, Mousewheel } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import { getPublishedProjects, getAssetUrl, getResponsiveAssetSrcSet } from "../app/data";
import styles from "./project.$slug.module.css";

export default function ProjectPage({ modal = false }: { modal?: boolean }) {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hasBackground = Boolean((location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation);
  const isModal = modal && hasBackground;
  const project = getPublishedProjects().find(p => p.slug === slug);
  const gallery = project?.gallery ?? [];
  const [currentSlide, setCurrentSlide] = useState(0);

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

  const content = project ? <article className={isModal ? styles.modalContent : styles.content}>
    <span className={styles.eyebrow}>{project.category} / {project.year}</span>
    <h1>{project.titleEn}</h1>
    {project.titleAr && <h2 dir="rtl" className={styles.titleAr}>{project.titleAr}</h2>}
    {project.descriptionAr && <p className={styles.description} dir="rtl" lang="ar">{project.descriptionAr}</p>}
    <div className={styles.meta}><div><small>THE PROJECT</small><p>{project.descriptionEn}</p></div><div><small>MY CONTRIBUTION</small><p>{project.services || "—"}</p></div></div>
    <div className={styles.galleryHeading}><span>SELECTED VISUALS</span><span>{String(gallery.length).padStart(2,"0")} FRAMES</span></div>
    {gallery.length > 0
      ? <div className={styles.galleryCarousel}>
        <span className={`${styles.gallerySpark} ${styles.gallerySparkPrimary}`} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 1.5 14.5 9.5 22.5 12 14.5 14.5 12 22.5 9.5 14.5 1.5 12 9.5 9.5 12 1.5Z"/></svg></span>
        <span className={`${styles.gallerySpark} ${styles.gallerySparkSecondary}`} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 2 14 9.5 22 12 14 14 12 22 10 14 2 12 10 9.5 12 2Z"/></svg></span>
        <Swiper
          className={styles.gallerySwiper}
          modules={[EffectCoverflow, Keyboard, Mousewheel, A11y]}
          effect="coverflow"
          centeredSlides
          observer
          observeParents
          slidesPerView="auto"
          spaceBetween={-28}
          loop={false}
          rewind={false}
          mousewheel={{ enabled: true, sensitivity: 1.4, thresholdDelta: 20, thresholdTime: 80, releaseOnEdges: true }}
          grabCursor
          slideToClickedSlide
          watchSlidesProgress
          keyboard={{ enabled: true, onlyInViewport: true }}
          speed={520}
          coverflowEffect={{ rotate: 30, stretch: -58, depth: 270, modifier: 1.15, scale: 0.92, slideShadows: false }}
          onSwiper={(swiper) => {
            window.requestAnimationFrame(() => {
              if (!swiper.destroyed) {
                swiper.update();
                setCurrentSlide(swiper.realIndex);
              }
            });
          }}
          onSlideChange={(swiper) => setCurrentSlide(swiper.realIndex)}
        >
          {gallery.map((src, index) => (
            <SwiperSlide key={index + "-" + src} className={styles.gallerySlide}>
                <img
                  className={styles.galleryImage}
                  src={getAssetUrl(src)}
                  srcSet={getResponsiveAssetSrcSet(src, [960, 1600]) || undefined}
                  sizes="(max-width: 900px) 94vw, 88vw"
                  alt={(project?.titleEn ?? "Project") + " — visual " + (index + 1)}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "low"}
                  decoding="async"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
            </SwiperSlide>
          ))}
        </Swiper>
        <div className={styles.carouselControls}>
          <span className={styles.carouselHint}>SCROLL OR DRAG TO EXPLORE</span>
          <div className={styles.carouselProgress} aria-hidden="true"><span style={{ transform: `scaleX(${(currentSlide + 1) / gallery.length})` }} /></div>
          <span className={styles.carouselCount}>{String(currentSlide + 1).padStart(2, "0")} <i>/</i> {String(gallery.length).padStart(2, "0")}</span>
        </div>
      </div>
      : <div className={styles.noGallery}>PROJECT VISUALS WILL BE ADDED SOON</div>}
    <div className={styles.next}><span>MORE IDEAS. MORE STORIES.</span><button type="button" onClick={closeProject}>BACK TO WORK <b>×</b></button></div>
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