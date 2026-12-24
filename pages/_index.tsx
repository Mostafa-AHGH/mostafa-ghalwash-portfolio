import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { ProjectRecord } from "../app/types";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import siteContent from "../data/site-content.json";
import brandingLogoData from "../data/branding-logos.json";
import styles from "./_index.module.css";
import { attachHeroPointerMotion, attachHeroScrollMotion, attachMagneticInteractions, attachShowcasePointerMotion } from "../app/motion";

function ArrowIcon({ direction = "diagonal" }: { direction?: "diagonal" | "left" | "right" | "down" | "up" }) {
  const paths = {
    diagonal: "M7 17 17 7M7 7h10v10",
    left: "M19 12H5m0 0 7-7m-7 7 7 7",
    right: "M5 12h14m0 0-7-7m7 7-7 7",
    down: "M12 5v14m0 0 7-7m-7 7-7-7",
    up: "M12 19V5m0 0 7 7m-7-7-7 7"
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[direction]} /></svg>;
}
function SparkIcon() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
    <path d="M24 3.5V14 M24 34V44.5 M3.5 24H14 M34 24H44.5"/>
    <path d="M9.5 9.5 17 17 M31 31 38.5 38.5 M38.5 9.5 31 17 M17 31 9.5 38.5"/>
    <path d="M24 7.5V14.5 M24 33.5V40.5 M7.5 24H14.5 M33.5 24H40.5" opacity=".55"/>
  </svg>;
}

type FooterContactIconName = "behance" | "linkedin" | "facebook" | "instagram" | "email" | "whatsapp";

function FooterContactIcon({ name }: { name: FooterContactIconName }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {name === "behance" && <text x="2" y="17.5" fill="currentColor" stroke="none" fontFamily="Arial, sans-serif" fontSize="15" fontWeight="800" letterSpacing="-1.1">Be</text>}
    {name === "linkedin" && <text x="2.5" y="17.5" fill="currentColor" stroke="none" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="800" letterSpacing="-1">in</text>}
    {name === "facebook" && <path d="M13.5 21v-8h2.8l.4-3.1h-3.2V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" fill="currentColor" stroke="none" />}
    {name === "instagram" && <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.6" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </>}
    {name === "email" && <>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
      <path d="m3.5 6 8.5 7 8.5-7" />
    </>}
    {name === "whatsapp" && <>
      <path d="M20.2 3.8A10.6 10.6 0 0 0 3.5 17.1L2.3 21.7l4.8-1.2A10.6 10.6 0 1 0 20.2 3.8Z" />
      <path d="M8.4 7.8c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.8c.2.3 2.5 4 6.1 5.1 3 .9 3.6.7 4.2.6.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.5.2-1.6-.1-.1-.3-.2-.7-.4l-2.2-1.1c-.3-.1-.5-.2-.7.2-.2.3-.8 1.1-1 1.3-.2.2-.4.3-.7.1-.3-.1-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.3-.4.4-.6.1-.2 0-.5 0-.6L8.4 7.8Z" fill="currentColor" stroke="none" />
    </>}
  </svg>;
}

function preloadProjectPage() {
  void import("../pages/project.$slug").catch(() => undefined);
}

function ShowreelCard({ project, index }: { project: ProjectRecord; index: number }) {
  const title = project.titleEn;
  const preview = project.previewImage && (project.gallery ?? []).includes(project.previewImage)
    ? project.previewImage : (project.gallery ?? []).find(Boolean);
  const location = useLocation();

  return <article className={`showCard showCard-${index % 4}`} style={{ "--card-index": index } as React.CSSProperties}>
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="showCardLink" aria-label={"Open " + title} onPointerEnter={preloadProjectPage} onFocus={preloadProjectPage} onTouchStart={preloadProjectPage}>
      <div className="showCardMedia">
        <div className="showCardAura" />
        {preview ? <img src={getAssetUrl(preview)} alt={title + " project artwork"} loading="lazy" decoding="async" fetchPriority="low" onLoad={e => { e.currentTarget.dataset.loaded = "true"; }} onError={e => { e.currentTarget.dataset.error = "true"; }} /> : null}
        <span className="showCardNumber">{String(index + 1).padStart(2, "0")}</span>
        <span className="showCardOpen"><ArrowIcon /></span>
        <span className="showCardHover">EXPLORE PROJECT</span>
      </div>
      <div className="showCardInfo">
        <div><span className="showCardMeta">{project.category} <i>—</i> {project.year}</span><h3>{title}</h3></div>
      </div>
    </Link>
  </article>;
}

function SocialShowcase({ projects }: { projects: ProjectRecord[] }) {
  const groups = Array.from({ length: Math.ceil(projects.length / 3) }, (_, index) => projects.slice(index * 3, index * 3 + 3));
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia("(min-width: 651px)").matches) return;
    const updateActiveGroup = () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-social-group]"));
      const viewportCenter = window.innerHeight * 0.52;
      let active: HTMLElement | null = null;
      let closestDistance = Number.POSITIVE_INFINITY;
      nodes.forEach(node => {
        const rect = node.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
        const distance = Math.abs((rect.top + rect.bottom) / 2 - viewportCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          active = node;
        }
      });
      nodes.forEach(node => node.classList.toggle("is-active", node === active));
    };
    let frame = 0;
    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateActiveGroup();
      });
    };
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [projects.length]);

  return <div ref={rootRef} className="socialShowcase">
    <div className="socialDesktop">
      {groups.map((group, groupIndex) => <div key={groupIndex} className="socialGrid socialGridGroup" data-social-group>
        {group.map((project, index) => <div className="socialGridItem" key={project.id}>
          <ShowreelCard project={project} index={groupIndex * 3 + index} />
        </div>)}
      </div>)}
    </div>
    <div className="socialMobile">
      <div className="socialMobileHint"><span>SWIPE LEFT / RIGHT TO EXPLORE</span><span className="socialSwipeArrows"><b>‹</b><b>›</b></span></div>
      <div className="socialMobileRail">
        {projects.map((project, index) => <div className="socialMobileItem" key={project.id}>
          <ShowreelCard project={project} index={index} />
        </div>)}
      </div>
    </div>
    <div className="socialScrollHint" aria-hidden="true"><span>SCROLL TO EXPLORE</span><i>↓</i></div>
  </div>;
}

function KeyVisualCard({ project, index }: { project: ProjectRecord; index: number }) {
  const location = useLocation();
  const trackRef = useRef<HTMLElement | null>(null);
  const images = [...(project.gallery ?? [])];
  if (project.previewImage && !images.includes(project.previewImage)) images.unshift(project.previewImage);
  const sequence = images.length ? images : [""];
  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    // Compact screens use a native horizontal rail; campaign details are its final slide.
    if (window.matchMedia("(max-width: 900px)").matches) {
      node.querySelectorAll<HTMLElement>("[data-visual-layer]").forEach(layer => {
        layer.style.opacity = "1";
        layer.style.transform = "none";
      });
      return;
    }
    let phase = 1;
    let frame = 0;
    let wheelLocked = false;
    let wheelUnlockTimer: number | undefined;
    const clamp = (value: number) => Math.max(0, Math.min(1, value));
    const render = () => {
      frame = 0;
      const layers = node.querySelectorAll<HTMLElement>("[data-visual-layer]");
      layers.forEach((layer, layerIndex) => {
        const offset = phase - (layerIndex + 1);
        let y = 100;
        if (layerIndex === sequence.length - 1 && phase >= sequence.length) {
          y = 0;
        } else if (offset >= 0 && offset <= 1) {
          y = -offset * 100;
        } else if (offset < 0 && offset >= -1) {
          y = -offset * 100;
        } else if (offset > 1) {
          y = -100;
        }
        layer.style.opacity = "1";
        layer.style.transform = `translate3d(0, ${y}%, 0)`;
      });
      const details = clamp(phase - sequence.length);
      node.style.setProperty("--detail-opacity", String(details));
      node.style.setProperty("--detail-y", String((1 - details) * 22) + "px");
    };
    const scheduleRender = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(render);
    };
    const onWheel = (event: WheelEvent) => {
      if (window.matchMedia("(max-width:650px)").matches || event.deltaY === 0) return;
      const direction = event.deltaY > 0 ? 1 : -1;
      const maxPhase = sequence.length + 1;
      const next = Math.max(1, Math.min(maxPhase, phase + direction));
      if (next === phase || wheelLocked) return;
      event.preventDefault();
      phase = next;
      wheelLocked = true;
      scheduleRender();
      wheelUnlockTimer = window.setTimeout(() => {
        wheelLocked = false;
        wheelUnlockTimer = undefined;
      }, 520);
    };
    const onScroll = () => {
      if (!window.matchMedia("(max-width:900px), (pointer:coarse)").matches) return;
      const rect = node.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      const distance = Math.max(1, node.offsetHeight - window.innerHeight);
      const progress = clamp(-rect.top / distance);
      const nextPhase = 1 + progress * sequence.length;
      if (Math.abs(nextPhase - phase) > .005) {
        phase = nextPhase;
        scheduleRender();
      }
    };
    render();
    node.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (wheelUnlockTimer !== undefined) window.clearTimeout(wheelUnlockTimer);
      node.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sequence.length]);

  return <article
    ref={trackRef}
    className="keyVisualTrack"
    data-keyvisual
    style={{ height: "calc(100svh + 180px)", "--key-index": index, "--key-scroll-length": sequence.length + 1 } as React.CSSProperties}
  >
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="keyVisualPin" onPointerEnter={preloadProjectPage} onFocus={preloadProjectPage} onTouchStart={preloadProjectPage}>
      <div className="keyVisualSwipeHint" aria-hidden="true"><span>SWIPE LEFT / RIGHT — DETAILS ON LAST SLIDE</span><i><b>‹</b><b>›</b></i></div>
      <div className="keyVisualSlides">
        {sequence.map((image, imageIndex) => (
          <div key={project.id + "-" + imageIndex} className="keyVisualArtwork" data-visual-layer style={{ opacity: 0, transform: "translate3d(0, 100%, 0)" }}>
            {image ? <div className="keyVisualFrame"><img src={getAssetUrl(image)} alt={project.titleEn + " key visual " + (imageIndex + 1)} loading={imageIndex > 0 ? "lazy" : "eager"} decoding="async"/></div> : <div className="keyVisualFrame keyVisualFrameFallback">VISUAL</div>}
          </div>
        ))}
        <div className="keyVisualDetailsSlide" aria-label="Campaign details">
          <div className="keyVisualDetailsContent">
            <span>CAMPAIGN / {project.year}</span>
            <h3>{project.titleEn}</h3>
            <p>{project.descriptionEn}</p>
            <b>EXPLORE CAMPAIGN <ArrowIcon/></b>
          </div>
        </div>
      </div>
      <div className="keyVisualShade"/>
      <div className="keyVisualDetails">
        <span>CAMPAIGN / {project.year}</span>
        <h3>{project.titleEn}</h3>
        <p>{project.descriptionEn}</p>
        <b>EXPLORE CAMPAIGN <ArrowIcon/></b>
      </div>
      <span className="keyVisualCount">{String(index + 1).padStart(2,"0")} / KEY VISUAL</span>
    </Link>
  </article>;
}

function BrandingLogosCarousel({ logos }: { logos: string[] }) {
  const items = logos.filter(Boolean);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; currentX: number; groupWidth: number } | null>(null);
  if (!items.length) return <div className="emptyWork" data-reveal>BRAND LOGOS COMING SOON.</div>;
  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const track = trackRef.current;
    const group = track?.querySelector<HTMLElement>(".brandingLogoGroup");
    if (!track || !group) return;
    const transform = window.getComputedStyle(track).transform;
    const matrix = transform && transform !== "none" ? new DOMMatrixReadOnly(transform) : null;
    const currentX = matrix?.m41 ?? 0;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, currentX, groupWidth: group.getBoundingClientRect().width };
    track.style.animationPlayState = "paused";
    track.style.animation = "none";
    track.style.transform = `translate3d(${currentX}px,0,0)`;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || drag.pointerId !== event.pointerId) return;
    const x = drag.currentX + event.clientX - drag.startX;
    track.style.transform = `translate3d(${x}px,0,0)`;
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || drag.pointerId !== event.pointerId) return;
    const matrix = new DOMMatrixReadOnly(window.getComputedStyle(track).transform);
    const x = matrix.m41;
    const width = drag.groupWidth || 1;
    const progress = ((-x % width) + width) % width / width;
    track.style.transform = "";
    track.style.animation = "";
    track.style.animationDelay = `-${progress * 38}s`;
    track.style.animationPlayState = "running";
    dragRef.current = null;
  };
  return <div className="brandingLogoCarousel" aria-label="Brand identity logos">
    <div ref={trackRef} className="brandingLogoTrack" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
      {[0, 1].map(copy => <div className="brandingLogoGroup" key={copy} aria-hidden={copy === 1}>
        {items.map((logo, index) => <div className="brandingLogoItem" key={copy + "-" + index}>
          <img src={getAssetUrl(logo)} alt="" draggable={false} loading={copy === 0 ? "lazy" : "eager"} decoding="async"/>
        </div>)}
      </div>)}
    </div>
  </div>;
}


const JOURNEY_STEPS = [
  { id: "top", label: "INTRO" },
  { id: "work-journey", label: "EXPLORE" },
  { id: "social-media", label: "SOCIAL" },
  { id: "key-visuals", label: "CAMPAIGNS" },
  { id: "branding", label: "BRANDING" },
  { id: "about", label: "ABOUT" },
  { id: "contact", label: "CONTACT" }
];

function JourneyRail({ activeIndex }: { activeIndex: number }) {
  return <nav className={styles.journeyRail} aria-label="Portfolio journey">
    <span className={styles.journeyRailCaption}>THE JOURNEY</span>
    {JOURNEY_STEPS.map((step, index) => <a
      key={step.id}
      href={"#" + step.id}
      className={`${styles.journeyRailItem} ${activeIndex === index ? styles.journeyRailItemActive : ""}`}
      aria-label={step.label}
      aria-current={activeIndex === index ? "location" : undefined}
    >
      <span className={styles.journeyRailNumber}>{String(index + 1).padStart(2, "0")}</span>
      <span className={styles.journeyRailDot} />
      <span className={styles.journeyRailLabel}>{step.label}</span>
    </a>)}
  </nav>;
}

function JourneyLauncher({
  socialProject,
  keyVisualProject,
  brandingLogo
}: {
  socialProject?: ProjectRecord;
  keyVisualProject?: ProjectRecord;
  brandingLogo?: string;
}) {
  const previewOf = (project?: ProjectRecord) => {
    if (!project) return "";
    const gallery = project.gallery ?? [];
    if (project.previewImage && gallery.includes(project.previewImage)) return project.previewImage;
    return gallery.find(Boolean) || project.previewImage || "";
  };
  const chapters = [
    {
      id: "01",
      category: "SOCIAL MEDIA",
      title: "Social stories",
      description: "Explore the ideas, formats, and visuals built to make people stop and look.",
      href: "#social-media",
      image: previewOf(socialProject),
      alt: socialProject?.titleEn || "Social media design projects",
      meta: "DIGITAL / CONTENT",
      logo: false
    },
    {
      id: "02",
      category: "KEY VISUALS",
      title: "Campaign worlds",
      description: "Follow each campaign from its central visual idea into a complete visual world.",
      href: "#key-visuals",
      image: previewOf(keyVisualProject),
      alt: keyVisualProject?.titleEn || "Key visual campaign projects",
      meta: "CONCEPT / CAMPAIGN",
      logo: false
    },
    {
      id: "03",
      category: "BRANDING",
      title: "Built to be remembered",
      description: "See the marks and visual identities that give different brands their own voice.",
      href: "#branding",
      image: brandingLogo || "",
      alt: "Brand identity logo",
      meta: "IDENTITY / SYSTEMS",
      logo: true
    }
  ];
  return <section className={styles.journeyLauncher} id="work-journey" aria-labelledby="journey-title">
    <div className={styles.journeyLauncherTop}>
      <span>THE WORK / THREE CREATIVE DIRECTIONS</span>
      <span>CHOOSE YOUR ENTRY POINT <i>↘</i></span>
    </div>
    <div className={styles.journeyLauncherIntro}>
      <div>
        <span className={styles.eyebrow}>A PORTFOLIO IN THREE CHAPTERS</span>
        <h2 id="journey-title">Where do you want to <em>begin?</em></h2>
      </div>
      <p>Every project starts with a different challenge. Pick a direction and explore the thinking behind the visuals.</p>
    </div>
    <div className={styles.journeyChapterGrid}>
      {chapters.map(chapter => <a className={styles.journeyChapter} href={chapter.href} key={chapter.id} aria-label={`Explore ${chapter.category}`}>
        <div className={`${styles.journeyChapterVisual} ${chapter.logo ? styles.journeyChapterLogo : ""}`}>
          {chapter.image ? <img src={getAssetUrl(chapter.image)} alt={chapter.alt} loading="lazy" decoding="async" /> : <span className={styles.journeyChapterFallback}>{chapter.id}</span>}
          <span className={styles.journeyChapterIndex}>{chapter.id}</span>
          <span className={styles.journeyChapterArrow}><ArrowIcon direction="diagonal" /></span>
        </div>
        <div className={styles.journeyChapterInfo}>
          <div><span>{chapter.category}</span><i>{chapter.meta}</i></div>
          <h3>{chapter.title}</h3>
          <p>{chapter.description}</p>
          <b>ENTER CHAPTER <ArrowIcon direction="right" /></b>
        </div>
      </a>)}
    </div>
    <div className={styles.journeyLauncherFoot}><span>NO FIXED ROUTE. JUST GOOD WORK.</span><span>01 — 03</span></div>
  </section>;
}

function JourneyNext({ chapter, title, href }: { chapter: string; title: string; href: string }) {
  return <a className={styles.journeyNext} href={href}>
    <span className={styles.journeyNextEyebrow}>KEEP THE STORY MOVING <i>／</i> {chapter}</span>
    <span className={styles.journeyNextBody}><small>NEXT CHAPTER</small><strong>{title}</strong></span>
    <span className={styles.journeyNextArrow}><ArrowIcon direction="right" /></span>
  </a>;
}


const HERO_LINES = (siteContent.heroPhrases || "").split("\n").map(line => {
  const parts = line.split("|").map(part => part.trim());
  return { first: parts[0] || "", second: parts[1] || "", accent: parts[2] || "" };
}).filter(line => line.first.length > 0 && line.second.length > 0 && line.accent.length > 0);

function HeroTypewriter() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const phrase = HERO_LINES[phraseIndex];
    const full = phrase.first + " " + phrase.second + " " + phrase.accent;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setTyped(full); return; }
    let delay = deleting ? 34 : 68;
    if (!deleting && typed === full) delay = 1750;
    else if (deleting && typed === "") delay = 360;
    const timer = window.setTimeout(() => {
      if (!deleting && typed === full) setDeleting(true);
      else if (deleting && typed === "") {
        setDeleting(false);
        setPhraseIndex(index => (index + 1) % HERO_LINES.length);
      } else setTyped(deleting ? full.slice(0, typed.length - 1) : full.slice(0, typed.length + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phraseIndex, typed, deleting]);
  const phrase = HERO_LINES[phraseIndex];
  const firstEnd = phrase.first.length;
  const secondEnd = firstEnd + 1 + phrase.second.length;
  const first = typed.slice(0, firstEnd);
  const second = typed.length > firstEnd ? typed.slice(firstEnd + 1, secondEnd) : "";
  const accent = typed.length > secondEnd ? typed.slice(secondEnd + 1) : "";
  return <h1 className={styles.heroTitle} aria-label={phrase.first + " " + phrase.second + " " + phrase.accent}>
    <span>{first}{typed.length <= firstEnd && <i className={styles.typingCursor} aria-hidden="true" />}</span>
    <span>{second}{typed.length > firstEnd && typed.length <= secondEnd && <i className={styles.typingCursor} aria-hidden="true" />}</span>
    <span><em>{accent}</em>{typed.length > secondEnd && <i className={styles.typingCursor} aria-hidden="true" />}</span>
  </h1>;
}
function CursorColorPortrait({ src }: { src: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reveal = document.createElement("canvas");
    const revealCtx = reveal.getContext("2d", { alpha: true });
    if (!revealCtx) return;
    const photo = new Image();
    photo.decoding = "async";
    photo.src = src;
    let width = 0, height = 0, dpr = 1, raf = 0, active = false;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let disposed = false;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      reveal.width = canvas.width;
      reveal.height = canvas.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      revealCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const draw = () => {
      if (disposed || !photo.complete || !photo.naturalWidth || !width || !height) return;
      const scale = Math.min(width / photo.naturalWidth, height / photo.naturalHeight) * 0.82;
      const dw = photo.naturalWidth * scale;
      const dh = photo.naturalHeight * scale;
      const dx = (width - dw) / 2;
      const dy = (height - dh) / 2;
      ctx.clearRect(0, 0, width, height);
      ctx.filter = window.matchMedia("(hover: none), (pointer: coarse)").matches ? "none" : "grayscale(1) blur(5px) contrast(1.08) brightness(.94)";
      ctx.drawImage(photo, dx, dy, dw, dh);
      ctx.filter = "none";
      if (active) {
        revealCtx.clearRect(0, 0, width, height);
        revealCtx.globalCompositeOperation = "source-over";
        revealCtx.filter = "none";
        revealCtx.drawImage(photo, dx, dy, dw, dh);
        const radius = Math.min(width, height) * .205;
        revealCtx.globalCompositeOperation = "destination-in";
        const gradient = revealCtx.createRadialGradient(x, y, radius * .48, x, y, radius * 1.32);
        gradient.addColorStop(0, "rgba(255,255,255,1)");
        gradient.addColorStop(.58, "rgba(255,255,255,.98)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        revealCtx.fillStyle = gradient;
        revealCtx.fillRect(0, 0, width, height);
        revealCtx.globalCompositeOperation = "source-over";
        ctx.drawImage(reveal, 0, 0, reveal.width, reveal.height, 0, 0, width, height);
      }
    };

    const animate = () => {
      const dx = targetX - x, dy = targetY - y;
      x += dx * .22;
      y += dy * .22;
      draw();
      if (active && (Math.abs(dx) > .15 || Math.abs(dy) > .15)) raf = window.requestAnimationFrame(animate);
      else raf = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!active) {
        active = true;
        x = targetX;
        y = targetY;
      }
      if (!raf) raf = window.requestAnimationFrame(animate);
    };
    const onLeave = () => {
      active = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      draw();
    };
    photo.onload = resize;
    photo.onerror = () => { canvas.dataset.error = "true"; };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    if (photo.complete && photo.naturalWidth) resize();
    return () => {
      disposed = true;
      if (raf) window.cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [src]);

  return <canvas ref={canvasRef} className={styles.heroPortraitImage} data-hero-parallax role="img" aria-label="Mostafa Ghalwash" />;
}


const DECK_SLIDES = [
  { id: "cover", label: "INTRO", number: "01" },
  { id: "social", label: "SOCIAL", number: "02" },
  { id: "campaigns", label: "CAMPAIGNS", number: "03" },
  { id: "branding", label: "BRANDING", number: "04" },
  { id: "profile", label: "PROFILE", number: "05" },
  { id: "contact", label: "CONTACT", number: "06" }
] as const;

function DeckProjectCard({ project, index, kind }: { project: ProjectRecord; index: number; kind: "social" | "campaign" }) {
  const location = useLocation();
  const gallery = project.gallery ?? [];
  const preview = project.previewImage && gallery.includes(project.previewImage)
    ? project.previewImage
    : gallery.find(Boolean) || project.previewImage || "";
  return <article className={styles.deckProjectCard} data-motion-item style={{ "--motion-delay": `${150 + Math.min(index, 10) * 48}ms` } as React.CSSProperties}>
    <Link
      to={"/project/" + project.slug}
      state={{ backgroundLocation: location }}
      className={styles.deckProjectLink}
      aria-label={"Open " + project.titleEn}
      onPointerEnter={preloadProjectPage}
      onFocus={preloadProjectPage}
      onTouchStart={preloadProjectPage}
    >
      <div className={styles.deckProjectVisual}>
        {preview ? <img src={getAssetUrl(preview)} alt={project.titleEn + " project artwork"} loading={index < 3 ? "eager" : "lazy"} decoding="async" /> : <span className={styles.deckProjectFallback}>{String(index + 1).padStart(2, "0")}</span>}
        <span className={styles.deckProjectIndex}>{String(index + 1).padStart(2, "0")} / {kind === "social" ? "SOCIAL" : "CAMPAIGN"}</span>
        <span className={styles.deckProjectArrow}><ArrowIcon direction="diagonal" /></span>
      </div>
      <div className={styles.deckProjectInfo}>
        <span>{project.category} <i>／</i> {project.year}</span>
        <h3>{project.titleEn}</h3>
        <div><b>{kind === "social" ? "VIEW PROJECT" : "VIEW CAMPAIGN"}</b><ArrowIcon direction="right" /></div>
      </div>
    </Link>
  </article>;
}


export default function HomePage() {
  const projects = getPublishedProjects();
  const socialProjects = projects.filter(project => project.category.toUpperCase().includes("SOCIAL"));
  const keyVisualProjects = projects.filter(project => /KEY VISUAL|CAMPAIGN/i.test(project.category));
  const identityProjects = projects.filter(project => /BRAND IDENTITY|BRANDING/i.test(project.category));
  const brandingLogos = brandingLogoData.logos.filter(Boolean);
  const copy = siteContent;
  const location = useLocation();
  const storedEmail = (copy.contactEmailUrl || "").trim().replace(/^mailto:/i, "");
  const emailAddress = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storedEmail) ? storedEmail : "mostafaghlwash1@gmail.com";
  const emailHref = "mailto:" + emailAddress;
  const footerContacts: { label: string; detail: string; href: string; icon: FooterContactIconName }[] = [
    { label: "BEHANCE", detail: "VIEW PORTFOLIO", href: copy.socialBehanceUrl, icon: "behance" },
    { label: "LINKEDIN", detail: "PROFESSIONAL PROFILE", href: copy.socialLinkedInUrl, icon: "linkedin" },
    { label: "FACEBOOK", detail: "FOLLOW", href: copy.socialFacebookUrl, icon: "facebook" },
    { label: "INSTAGRAM", detail: "FOLLOW", href: copy.socialInstagramUrl, icon: "instagram" },
    { label: "EMAIL", detail: emailAddress, href: emailHref, icon: "email" },
    { label: "WHATSAPP", detail: copy.whatsappNumber || "SEND A MESSAGE", href: copy.contactWhatsappUrl || copy.contactButtonUrl, icon: "whatsapp" }
  ].filter(item => item.href && item.href.trim());

  const [activeSlide, setActiveSlide] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<"down" | "up">("down");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const lastWheelRef = useRef(0);

  const goToSlide = (index: number) => {
    const next = Math.max(0, Math.min(DECK_SLIDES.length - 1, index));
    if (next === activeSlide) return;
    setScrollDirection(next > activeSlide ? "down" : "up");
    setActiveSlide(next);
  };

  const moveProjectRail = (id: string, direction: -1 | 1) => {
    const rail = document.getElementById(id);
    if (!rail) return;
    rail.scrollBy({
      left: direction * Math.max(240, rail.clientWidth * 0.72),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
      else await document.exitFullscreen?.();
    } catch {
      // Full-screen mode is an optional browser capability.
    }
  };

  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-portfolio-motion-root]");
    if (!root) return;
    const detachMagnetic = attachMagneticInteractions(root);
    const detachHeroPointer = attachHeroPointerMotion(root);
    return () => {
      detachMagnetic();
      detachHeroPointer();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("presentation-mode");
    document.body.classList.add("presentation-mode");
    const updateFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", updateFullscreen);
    return () => {
      document.documentElement.classList.remove("presentation-mode");
      document.body.classList.remove("presentation-mode");
      document.removeEventListener("fullscreenchange", updateFullscreen);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName))) return;
      if (target instanceof Element && target.closest("[data-deck-rail]")) return;
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        goToSlide(activeSlide + 1);
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        goToSlide(activeSlide - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goToSlide(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goToSlide(DECK_SLIDES.length - 1);
      } else if (event.key === "Escape" && document.fullscreenElement) {
        void document.exitFullscreen?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSlide]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const handleWheel = (event: WheelEvent) => {
      const target = event.target;
      const rail = target instanceof Element ? target.closest<HTMLElement>("[data-deck-rail]") : null;
      if (rail) {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && Math.abs(event.deltaY) > 2) {
          rail.scrollLeft += event.deltaY;
          event.preventDefault();
        }
        return;
      }
      if (Math.abs(event.deltaY) < 12) return;
      event.preventDefault();
      const now = Date.now();
      if (now - lastWheelRef.current < 680) return;
      lastWheelRef.current = now;
      goToSlide(activeSlide + (event.deltaY > 0 ? 1 : -1));
    };
    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", handleWheel);
  }, [activeSlide]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest("a,button,[data-deck-rail]")) return;
    pointerStartRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    pointerStartRef.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      goToSlide(activeSlide + (dx < 0 ? 1 : -1));
    }
  };

  const services = [
    { title: copy.service1, description: "Distinctive identities and flexible visual systems." },
    { title: copy.service2, description: "Strong ideas shaped into memorable campaign creative." },
    { title: copy.service3, description: "Platform-aware content with a consistent brand voice." },
    { title: "Visual Direction", description: "Composition, imagery, typography, and visual consistency." }
  ];
  const process = [
    { number: "01", title: copy.step1 },
    { number: "02", title: copy.step2 },
    { number: "03", title: copy.step3 },
    { number: "04", title: copy.step4 }
  ];

  return <main className={styles.deckPage} dir="ltr" data-portfolio-motion-root>
    <div className={styles.grain} aria-hidden="true" />
    <header className={styles.deckHeader}>
      <button className={styles.deckLogo} type="button" onClick={() => goToSlide(0)} aria-label="Back to introduction">
        <img src={getAssetUrl("assets/mostafa-logo.svg")} alt="Mostafa Ghalwash" />
      </button>
      <span className={styles.deckHeaderMeta}>PORTFOLIO <i>／</i> 2026</span>
      <nav className={styles.deckHeaderNav} aria-label="Presentation sections">
        <button type="button" onClick={() => goToSlide(1)}>WORK</button>
        <button type="button" onClick={() => goToSlide(4)}>ABOUT</button>
        <button type="button" onClick={() => goToSlide(5)}>CONTACT</button>
      </nav>
      <div className={styles.deckHeaderActions}>
        <a href={copy.cvUrl ? getAssetUrl(copy.cvUrl) : undefined} download="Mostafa-Ghalwash-CV.pdf" aria-disabled={!copy.cvUrl}>DOWNLOAD CV <ArrowIcon direction="diagonal" /></a>
      </div>
    </header>

    <div
      className={styles.deckViewport}
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { pointerStartRef.current = null; }}
      aria-live="polite"
    >
      {activeSlide === 0 && <section className={`${styles.deckSlide} ${styles.deckCover}`} id="top" key="cover" aria-label="Introduction" data-motion-slide="cover" data-scroll-direction={scrollDirection}>
        <div className={styles.deckSlideMeta} data-motion="top"><span>INDEPENDENT GRAPHIC DESIGNER <i>／</i> EGYPT</span><span>01 — 06 <b>INTRODUCTION</b></span></div>
        <div className={styles.deckCoverGrid}>
          <div className={styles.deckCoverCopy} data-motion="left">
            <p className={styles.heroEyebrow}><i /> {copy.heroRole}</p>
            <HeroTypewriter />
            <p className={styles.deckCoverDescription}>{copy.intro}</p>
            <div className={styles.deckCoverActions}>
              <button type="button" className={styles.deckPrimaryButton} data-magnetic onClick={() => goToSlide(1)}>EXPLORE SELECTED WORK <ArrowIcon direction="right" /></button>
              <button type="button" className={styles.deckTextButton} data-magnetic onClick={() => goToSlide(5)}>LET'S TALK <ArrowIcon direction="diagonal" /></button>
            </div>
          </div>
          <div className={styles.deckPortrait} data-motion="right" aria-label="Portrait of Mostafa Ghalwash">
            <div className={styles.heroPortraitOrbit} aria-hidden="true"><i /><i /><i /><b><SparkIcon /></b></div>
            <div className={styles.heroPortraitGlow} />
            <span className={styles.deckPortraitIndex}>01</span>
            <CursorColorPortrait src={getAssetUrl("hero/hero-pic.jpg")} />
            <span className={styles.deckPortraitHint}>HOVER TO REVEAL COLOR</span>
          </div>
        </div>
        <div className={styles.deckCoverFooter} data-motion="bottom">
          <span>{copy.heroSpecialties}</span>
          <span><b>03+</b> YEARS <i>·</i> <b>35+</b> PROJECTS</span>
          <span>USE ← → TO NAVIGATE</span>
        </div>
      </section>}

      {activeSlide === 1 && <section className={styles.deckSlide} key="social" aria-label="Social media projects" data-motion-slide="social" data-scroll-direction={scrollDirection}>
        <div className={styles.deckSlideHeading} data-motion="left">
          <div><span className={styles.deckEyebrow}>02 / SELECTED WORK</span><h1>SOCIAL <em>MEDIA</em></h1><p>{copy.socialDescription}</p></div>
          <div className={styles.deckSlideTools}><span>{String(socialProjects.length).padStart(2, "0")} PROJECTS</span><button type="button" onClick={() => moveProjectRail("deck-social-rail", -1)} aria-label="Scroll projects left"><ArrowIcon direction="left" /></button><button type="button" onClick={() => moveProjectRail("deck-social-rail", 1)} aria-label="Scroll projects right"><ArrowIcon direction="right" /></button></div>
        </div>
        <div className={styles.deckProjectRail} data-motion="right" id="deck-social-rail" data-deck-rail tabIndex={0} aria-label="Social media projects, horizontally scrollable">
          {socialProjects.map((project, index) => <DeckProjectCard key={project.id} project={project} index={index} kind="social" />)}
        </div>
        <div className={styles.deckSlideFoot} data-motion="bottom"><span>DRAG OR SHIFT THE WHEEL TO BROWSE ALL PROJECTS</span><span>01 — {String(socialProjects.length).padStart(2, "0")}</span></div>
      </section>}

      {activeSlide === 2 && <section className={styles.deckSlide} key="campaigns" aria-label="Key visual campaigns" data-motion-slide="campaigns" data-scroll-direction={scrollDirection}>
        <div className={styles.deckSlideHeading} data-motion="right">
          <div><span className={styles.deckEyebrow}>03 / CONCEPT-LED ADVERTISING</span><h1>KEY <em>VISUALS</em></h1><p>{copy.keyVisualDescription}</p></div>
          <div className={styles.deckSlideTools}><span>{String(keyVisualProjects.length).padStart(2, "0")} CAMPAIGNS</span><button type="button" onClick={() => moveProjectRail("deck-campaign-rail", -1)} aria-label="Scroll campaigns left"><ArrowIcon direction="left" /></button><button type="button" onClick={() => moveProjectRail("deck-campaign-rail", 1)} aria-label="Scroll campaigns right"><ArrowIcon direction="right" /></button></div>
        </div>
        <div className={styles.deckProjectRail} data-motion="depth" id="deck-campaign-rail" data-deck-rail tabIndex={0} aria-label="Key visual campaigns, horizontally scrollable">
          {keyVisualProjects.map((project, index) => <DeckProjectCard key={project.id} project={project} index={index} kind="campaign" />)}
        </div>
        <div className={styles.deckSlideFoot} data-motion="left"><span>SELECT A CAMPAIGN TO OPEN ITS FULL VISUAL STORY</span><span>01 — {String(keyVisualProjects.length).padStart(2, "0")}</span></div>
      </section>}

      {activeSlide === 3 && <section className={styles.deckSlide} key="branding" aria-label="Brand identities" data-motion-slide="branding" data-scroll-direction={scrollDirection}>
        <div className={styles.deckSlideHeading} data-motion="top">
          <div><span className={styles.deckEyebrow}>04 / IDENTITY SYSTEMS</span><h1>BUILT TO BE <em>RECOGNISED.</em></h1><p>{copy.brandingDescription}</p></div>
          <span className={styles.deckLogoCount}>{String(brandingLogos.length).padStart(2, "0")} BRAND MARKS</span>
        </div>
        <div className={styles.deckLogoWall} data-motion="depth">
          {brandingLogos.map((logo, index) => <div className={styles.deckLogoTile} key={logo}>
            <img src={getAssetUrl(logo)} alt={`Brand identity mark ${index + 1}`} loading="lazy" decoding="async" data-motion="zoom" style={{ "--motion-delay": `${130 + Math.min(index, 12) * 42}ms` } as React.CSSProperties} />
          </div>)}
          {identityProjects.map(project => <Link
            className={styles.deckIdentityProject}
            data-motion="right"
            key={project.id}
            to={"/project/" + project.slug}
            state={{ backgroundLocation: location }}
            onPointerEnter={preloadProjectPage}
          >
            <span>FEATURED IDENTITY <i>／</i> {project.year}</span>
            <strong>{project.titleEn}</strong>
            <b>OPEN PROJECT <ArrowIcon direction="diagonal" /></b>
          </Link>)}
        </div>
        <div className={styles.deckSlideFoot} data-motion="bottom"><span>BRAND MARKS / VISUAL PERSONALITIES / CONSISTENCY</span><span>11+ IDENTITIES</span></div>
      </section>}

      {activeSlide === 4 && <section className={styles.deckSlide} key="profile" aria-label="About, capabilities, and process" data-motion-slide="profile" data-scroll-direction={scrollDirection}>
        <div className={styles.deckSlideHeading} data-motion="left">
          <div><span className={styles.deckEyebrow}>05 / THE THINKING BEHIND THE VISUALS</span><h1>DESIGN WITH <em>INTENT.</em></h1></div>
          <span className={styles.deckLogoCount}>ABOUT / CAPABILITIES / PROCESS</span>
        </div>
        <div className={styles.deckProfileGrid}>
          <div className={styles.deckProfileIntro} data-motion="left">
            <span>THE APPROACH</span>
            <h2>{copy.aboutTitle}</h2>
            <p>{copy.aboutText}</p>
            <div className={styles.deckStats}>
              <div><strong>03<span>+</span></strong><small>{copy.years}</small></div>
              <div><strong>35<span>+</span></strong><small>{copy.projects}</small></div>
            </div>
          </div>
          <div className={styles.deckCapabilities} data-motion="right">
            <div className={styles.deckCapabilitiesHead}><span>WHAT I DO</span><span>01 — 04</span></div>
            <div className={styles.deckServiceGrid}>
              {services.map((service, index) => <article className={styles.deckServiceCard} data-motion="bottom" style={{ "--motion-delay": `${170 + index * 90}ms` } as React.CSSProperties} key={service.title}>
                <span>{String(index + 1).padStart(2, "0")}</span><h3>{service.title}</h3><p>{service.description}</p>
              </article>)}
            </div>
          </div>
        </div>
        <div className={styles.deckProcess} data-motion="bottom">
          <span>HOW I WORK</span>
          <div>{process.map(step => <div key={step.number} data-motion="left" style={{ "--motion-delay": `${240 + Number(step.number) * 70}ms` } as React.CSSProperties}><i>{step.number}</i><b>{step.title}</b></div>)}</div>
        </div>
      </section>}

      {activeSlide === 5 && <section className={`${styles.deckSlide} ${styles.deckContact}`} key="contact" aria-label="Contact" data-motion-slide="contact" data-scroll-direction={scrollDirection}>
        <div className={styles.deckSlideMeta} data-motion="top"><span>06 / HAVE A PROJECT IN MIND?</span><span>LET'S MAKE SOMETHING THAT FEELS RIGHT</span></div>
        <div className={styles.deckContactGrid}>
          <div className={styles.deckContactMain} data-motion="left">
            <span className={styles.deckEyebrow}>AVAILABLE FOR SELECTED PROJECTS</span>
            <h1>LET'S GIVE IT A <em>POINT OF VIEW.</em></h1>
            <p>Have an idea, a brief, or a brand that needs a stronger visual direction? Let's talk.</p>
            <a className={styles.deckContactCta} href={copy.contactWhatsappUrl || copy.contactButtonUrl} target="_blank" rel="noopener noreferrer">START A CONVERSATION <ArrowIcon direction="diagonal" /></a>
          </div>
          <div className={styles.deckContactLinks} data-motion="right">
            <span>FIND ME / SAY HELLO</span>
            {footerContacts.map(item => <a key={item.label} href={item.href} target={item.href.startsWith("mailto:") ? undefined : "_blank"} rel={item.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}>
              <i><FooterContactIcon name={item.icon} /></i><b>{item.label}</b><small>{item.detail}</small><ArrowIcon direction="diagonal" />
            </a>)}
          </div>
        </div>
        <div className={styles.deckContactFooter} data-motion="bottom">
          <a className={styles.deckContactLogo} href="#top" onClick={event => { event.preventDefault(); goToSlide(0); }}><img src={getAssetUrl("assets/mostafa-logo.svg")} alt="Mostafa Ghalwash" /></a>
          <span>{copy.copyright}</span><span>{copy.footer}</span>
        </div>
      </section>}
    </div>

    <footer className={styles.deckControls}>
      <div className={styles.deckProgressTrack} aria-label="Presentation progress"><span style={{ width: ((activeSlide + 1) / DECK_SLIDES.length * 100) + "%" }} /></div>
      <nav className={styles.deckSlideTabs} aria-label="Go to presentation slide">
        {DECK_SLIDES.map((slide, index) => <button
          key={slide.id}
          type="button"
          className={activeSlide === index ? styles.deckSlideTabActive : ""}
          onClick={() => goToSlide(index)}
          aria-current={activeSlide === index ? "step" : undefined}
        >
          <i>{slide.number}</i><span>{slide.label}</span>
        </button>)}
      </nav>
      <div className={styles.deckControlActions}>
        <button type="button" onClick={() => goToSlide(activeSlide - 1)} disabled={activeSlide === 0} aria-label="Previous slide"><ArrowIcon direction="left" /></button>
        <span>{String(activeSlide + 1).padStart(2, "0")} <i>/</i> {String(DECK_SLIDES.length).padStart(2, "0")}</span>
        <button type="button" onClick={() => goToSlide(activeSlide + 1)} disabled={activeSlide === DECK_SLIDES.length - 1} aria-label="Next slide"><ArrowIcon direction="right" /></button>
        <button type="button" className={styles.deckPresentButton} onClick={() => void toggleFullscreen()} aria-label={isFullscreen ? "Exit presentation mode" : "Enter full screen"} title={isFullscreen ? "Exit presentation mode" : "Enter full screen"}>
          {isFullscreen ? "EXIT" : "PRESENT"}
        </button>
      </div>
    </footer>
  </main>;
}
