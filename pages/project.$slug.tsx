import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, EffectCoverflow, Keyboard } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import { getPublishedProjects, getAssetUrl } from "../app/data";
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
  const swiperRef = useRef<SwiperInstance | null>(null);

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
      ? <div className={styles.galleryCarousel}>
        <Swiper
          className={styles.gallerySwiper}
          modules={[EffectCoverflow, Keyboard, A11y]}
          effect="coverflow"
          centeredSlides
          slidesPerView="auto"
          spaceBetween={-28}
          loop={gallery.length >= 4}
          rewind={gallery.length > 1 && gallery.length < 4}
          grabCursor
          slideToClickedSlide
          watchSlidesProgress
          keyboard={{ enabled: true, onlyInViewport: true }}
          speed={650}
          coverflowEffect={{ rotate: 12, stretch: -22, depth: 150, modifier: 1.05, slideShadows: false }}
          onSwiper={(swiper) => { swiperRef.current = swiper; setCurrentSlide(swiper.realIndex); }}
          onSlideChange={(swiper) => setCurrentSlide(swiper.realIndex)}
        >
          {gallery.map((src, index) => (
            <SwiperSlide key={index + "-" + src} className={styles.gallerySlide}>
              <div className={styles.galleryCard}>
                <span className={styles.galleryNumber}>{String(index + 1).padStart(2, "0")}</span>
                <img
                  className={styles.galleryImage}
                  src={getAssetUrl(src)}
                  alt={(project?.titleEn ?? "Project") + " — visual " + (index + 1)}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
                <span className={styles.galleryCardShine} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className={styles.carouselControls}>
          <span className={styles.carouselHint}>DRAG TO EXPLORE</span>
          <div className={styles.carouselProgress} aria-hidden="true"><span style={{ transform: `scaleX(${(currentSlide + 1) / gallery.length})` }} /></div>
          <span className={styles.carouselCount}>{String(currentSlide + 1).padStart(2, "0")} <i>/</i> {String(gallery.length).padStart(2, "0")}</span>
          <div className={styles.carouselArrows}>
            <button type="button" onClick={() => swiperRef.current?.slidePrev()} aria-label="Previous image">←</button>
            <button type="button" onClick={() => swiperRef.current?.slideNext()} aria-label="Next image">→</button>
          </div>
        </div>
      </div>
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