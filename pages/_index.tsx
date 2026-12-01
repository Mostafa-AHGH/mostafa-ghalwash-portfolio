import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { ProjectRecord } from "../app/types";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./_index.module.css";

function ArrowIcon({ direction = "diagonal" }: { direction?: "diagonal" | "left" | "right" | "down" }) {
  const paths = {
    diagonal: "M7 17 17 7M7 7h10v10",
    left: "M19 12H5m0 0 7-7m-7 7 7 7",
    right: "M5 12h14m0 0-7-7m7 7-7 7",
    down: "M12 5v14m0 0 7-7m-7 7-7-7"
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

function ShowreelCard({ project, index }: { project: ProjectRecord; index: number }) {
  const title = project.titleEn;
  const preview = project.previewImage && (project.gallery ?? []).includes(project.previewImage)
    ? project.previewImage : (project.gallery ?? []).find(Boolean);
  const location = useLocation();

  return <article className={`showCard showCard-${index % 4}`} style={{ "--card-index": index } as React.CSSProperties}>
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="showCardLink" aria-label={"Open " + title}>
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
      <div className="socialMobileRail">
        {projects.map((project, index) => <div className="socialMobileItem" key={project.id}>
          <ShowreelCard project={project} index={index} />
        </div>)}
      </div>
      <div className="socialMobileHint"><span>SWIPE TO EXPLORE</span><span>← DRAG →</span></div>
    </div>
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
    let phase = 0;
    let frame = 0;
    const clamp = (value: number) => Math.max(0, Math.min(1, value));
    const render = () => {
      frame = 0;
      const activeIndex = Math.min(sequence.length - 1, Math.floor(phase));
      const visualProgress = clamp(phase - activeIndex);
      const layers = node.querySelectorAll<HTMLElement>("[data-visual-layer]");
      layers.forEach((layer, layerIndex) => {
        const active = layerIndex === activeIndex;
        layer.style.opacity = active ? "1" : "0";
        layer.style.transform = `scale(${.82 + .18 * (active ? visualProgress : 0)})`;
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
      if (window.matchMedia("(max-width:650px)").matches) return;
      const maxPhase = sequence.length + 1;
      const next = Math.max(0, Math.min(maxPhase, phase + event.deltaY / 620));
      if (next === phase) return;
      event.preventDefault();
      phase = next;
      scheduleRender();
    };
    render();
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      node.removeEventListener("wheel", onWheel);
    };
  }, [sequence.length]);
  return <article
    ref={trackRef}
    className="keyVisualTrack"
    data-keyvisual
    style={{ height: "calc(100svh - 82px)", "--key-index": index } as React.CSSProperties}
  >
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="keyVisualPin">
      {sequence.map((image, imageIndex) => (
        <div key={project.id + "-" + imageIndex} className="keyVisualArtwork" data-visual-layer style={{ opacity: 0, transform: "scale(.82)" }}>
          {image ? <img src={getAssetUrl(image)} alt={project.titleEn + " key visual " + (imageIndex + 1)} loading={imageIndex > 0 ? "lazy" : "eager"} decoding="async"/> : <span>VISUAL</span>}
        </div>
      ))}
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

function BrandingGrid({ projects }: { projects: ProjectRecord[] }) {
  const [phase,setPhase] = useState(0);
  const location = useLocation();
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const start = () => {
      if (timer === undefined) timer = window.setInterval(() => setPhase(value => (value + 1) % 3), 5200);
    };
    const stop = () => {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) start();
      else stop();
    }, { threshold: 0.1 });
    observer.observe(root);
    return () => {
      stop();
      observer.disconnect();
    };
  }, []);
  return <div ref={rootRef} className={`brandingGrid brandingGridPhase${phase}`}>
    {projects.map((project,index) => {
      const image = project.previewImage && (project.gallery ?? []).includes(project.previewImage) ? project.previewImage : project.gallery?.[0];
      return <Link key={project.id} to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="brandingTile" data-reveal style={{ "--brand-index": index } as React.CSSProperties}>
        <div className="brandingTileImage">{image ? <img src={getAssetUrl(image)} alt={project.titleEn + " brand identity"} loading="lazy" decoding="async"/> : <span>VISUAL</span>}</div>
        <div className="brandingTileCaption"><span>{String(index+1).padStart(2,"0")} / {project.year}</span><h3>{project.titleEn}</h3><b><ArrowIcon/></b></div>
      </Link>;
    })}
  </div>;
}


function EditorialProjectIndex({ projects }: { projects: ProjectRecord[] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const rootRef = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState("");
  const activeProject = projects.find(project => project.id === activeId) ?? null;
  const activeIndex = activeProject ? projects.findIndex(project => project.id === activeProject.id) : -1;
  const previewImage = activeProject
    ? (activeProject.previewImage && (activeProject.gallery ?? []).includes(activeProject.previewImage)
      ? activeProject.previewImage
      : activeProject.gallery?.[0] || activeProject.previewImage || "")
    : "";

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !projects.length || window.matchMedia("(hover: none)").matches) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-index-row]"));
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - window.innerHeight / 2)
          - Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - window.innerHeight / 2));
      if (visible[0]) setActiveId((visible[0].target as HTMLElement).dataset.projectId || "");
    }, { rootMargin: "-43% 0px -43% 0px", threshold: 0 });
    rows.forEach(row => observer.observe(row));
    return () => observer.disconnect();
  }, [projects]);

  const openProject = (event: React.MouseEvent<HTMLAnchorElement>, project: ProjectRecord) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.matchMedia("(hover: none)").matches && activeId !== project.id) {
      event.preventDefault();
      setActiveId(project.id);
      return;
    }
    event.preventDefault();
    const go = () => {
      document.body.dataset.projectModal = "true";
      navigate("/project/" + project.slug, { state: { backgroundLocation: location }, flushSync: true });
    };
    const viewDocument = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && viewDocument.startViewTransition) {
      viewDocument.startViewTransition(go);
    } else {
      go();
    }
  };

  const movePreview = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(1, rect.width) - .5;
    const y = (event.clientY - rect.top) / Math.max(1, rect.height) - .5;
    event.currentTarget.style.setProperty("--preview-shift-x", Math.max(-9, Math.min(9, x * 18)) + "px");
    event.currentTarget.style.setProperty("--preview-shift-y", Math.max(-9, Math.min(9, y * 18)) + "px");
  };

  return <section ref={rootRef} className="projectIndexSection" id="work">
    <div className="indexHeader" data-reveal>
      <div>
        <span className={styles.eyebrow}>01 / SELECTED WORK</span>
        <h2>A selection of<br/><em>visual stories.</em></h2>
      </div>
      <div className="indexHeaderAside">
        <p>A collection of identities, campaigns, and digital work shaped around different brands, audiences, and ideas.</p>
        <span>SCROLL TO EXPLORE <b>↓</b></span>
      </div>
    </div>

    <div className="indexLayout">
      <div className="indexList" role="list" aria-label="Selected projects">
        {projects.map((project, index) => {
          const active = project.id === activeId;
          return <Link
            key={project.id}
            to={"/project/" + project.slug}
            state={{ backgroundLocation: location }}
            className={"indexRow" + (active ? " is-active" : "")}
            role="listitem"
            aria-current={active ? "true" : undefined}
            data-index-row
            data-project-id={project.id}
            style={{ "--index-row": index } as React.CSSProperties}
            aria-label={"Open " + project.titleEn}
            onPointerEnter={event => { if (event.pointerType !== "touch") setActiveId(project.id); }}
            onFocus={() => { if (!window.matchMedia("(hover: none)").matches) setActiveId(project.id); }}
            onKeyDown={event => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              event.preventDefault();
              const rows = Array.from(rootRef.current?.querySelectorAll<HTMLAnchorElement>("[data-index-row]") ?? []);
              const current = rows.indexOf(event.currentTarget);
              const next = Math.max(0, Math.min(rows.length - 1, current + (event.key === "ArrowDown" ? 1 : -1)));
              rows[next]?.focus();
            }}
            onClick={event => openProject(event, project)}
          >
            <span className="indexRowNumber">{String(index + 1).padStart(2, "0")}</span>
            <span className="indexRowMain">
              <strong>{project.titleEn}</strong>
              <small>{project.category} <i>—</i> {project.year}</small>
            </span>
            <span className="indexRowCategory">{project.category}</span>
            <span className="indexRowArrow"><ArrowIcon /></span>
          </Link>;
        })}
      </div>

      <aside className="indexPreview" aria-live="polite">
        <div className="indexPreviewTopline">
          <span>PROJECT PREVIEW</span>
          <span>{activeProject ? String(activeIndex + 1).padStart(2, "0") : "--"} <i>/</i> {String(projects.length).padStart(2, "0")}</span>
        </div>
        <div className="indexPreviewFrame" onPointerMove={movePreview} onPointerLeave={event => {
          event.currentTarget.style.setProperty("--preview-shift-x", "0px");
          event.currentTarget.style.setProperty("--preview-shift-y", "0px");
        }}>
          {activeProject && previewImage
            ? <img
                key={activeProject.id}
                src={getAssetUrl(previewImage)}
                alt={activeProject.titleEn + " project preview"}
                loading="lazy"
                decoding="async"
                style={{ viewTransitionName: "project-art-" + activeProject.slug } as unknown as React.CSSProperties}
                onLoad={event => { event.currentTarget.dataset.loaded = "true"; }}
                onError={event => { event.currentTarget.dataset.error = "true"; }}
              />
            : <div className="indexPreviewEmpty"><span>✳</span><b>MOVE THROUGH<br/>THE INDEX.</b><small>SELECT A PROJECT TO PREVIEW</small></div>}
          {activeProject && <span className="indexPreviewImageNumber">{String(activeIndex + 1).padStart(2, "0")} / {activeProject.year}</span>}
        </div>
        <div className="indexPreviewCaption">
          <div>
            <span>{activeProject ? activeProject.category : "INTERACTIVE PORTFOLIO"}</span>
            <h3>{activeProject ? activeProject.titleEn : "Discover the work."}</h3>
          </div>
          {activeProject
            ? <Link to={"/project/" + activeProject.slug} state={{ backgroundLocation: location }} onClick={event => openProject(event, activeProject)} aria-label={"Open " + activeProject.titleEn}><ArrowIcon /></Link>
            : <span className="indexPreviewHint">HOVER / SELECT</span>}
        </div>
      </aside>
    </div>

    <div className="indexFooter">
      <span>END OF INDEX</span>
      <span>{String(projects.length).padStart(2, "0")} PROJECTS <i>·</i> ONE CREATIVE PRACTICE</span>
      <a href="#about">MEET THE DESIGNER <b>↘</b></a>
    </div>
  </section>;
}

const HERO_LINES = [
  { first: "Ideas", second: "into", accent: "impact." },
  { first: "Building", second: "brands with", accent: "purpose." },
  { first: "Turning briefs", second: "into visual", accent: "stories." },
  { first: "Designing", second: "to make brands", accent: "matter." },
  { first: "Concept first.", second: "Design that", accent: "connects." }
];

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
    <span>{second}{typed.length > firstEnd && typed.length <= secondEnd && <i className={styles.typingCursor} aria-hidden="true" />} {accent && <em>{accent}</em>}{typed.length > secondEnd && <i className={styles.typingCursor} aria-hidden="true" />}</span>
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
      const scale = Math.min(width / photo.naturalWidth, height / photo.naturalHeight);
      const dw = photo.naturalWidth * scale;
      const dh = photo.naturalHeight * scale;
      const dx = (width - dw) / 2;
      const dy = height - dh;
      ctx.clearRect(0, 0, width, height);
      ctx.filter = "grayscale(1) blur(5px) contrast(1.08) brightness(.94)";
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

  return <canvas ref={canvasRef} className={styles.heroPortraitImage} role="img" aria-label="Mostafa Ghalwash" />;
}

export default function HomePage() {
  const projects = getPublishedProjects();
  const copy = {
work:"WORK", about:"ABOUT", contact:"CONTACT", availability:"AVAILABLE FOR PROJECTS",
    eyebrow:"INDEPENDENT GRAPHIC DESIGNER · EGYPT", heroTop:"I TURN IDEAS INTO", heroAccent:"VISUAL STORIES", heroBottom:"THAT STAY.",
    intro:"I’m Mostafa Ghalwash, a graphic designer with 3 years of experience across branding, visual identity, advertising, and digital content. I turn briefs into clear visual directions — balancing the idea, the audience, and the details that make a brand recognisable.",
    explore:"EXPLORE THE WORK", reel:"A SELECTION OF MY WORK", selected:"Selected projects", selectedSub:"A mix of identities, campaigns, and digital work shaped around different brands, audiences, and ideas.",
    all:"ALL", view:"VIEW PROJECT", aboutEyebrow:"A LITTLE ABOUT MY APPROACH", aboutTitle:"Good design starts before the first pixel.",
    aboutText:"I’m a graphic designer with 3 years of experience working across different industries, from real estate and construction to food, technology, media, and cosmetics. I enjoy exploring different visual styles, but I don’t believe in forcing one look onto every brand. I start by understanding the brief, the audience, and what the business needs to communicate — then turn that into a clear visual direction. I care about the thinking behind the work as much as the craft, consistency, and details that bring it to life.",
    years:"YEARS OF EXPERIENCE", projects:"SELECTED PROJECTS", focus:"INDUSTRIES WORKED ACROSS",
    servicesEyebrow:"WHAT I BRING TO THE TABLE", servicesTitle:"One brief. The right visual language.",
    service1:"Brand Identity & Visual Systems", service1d:"Creating distinctive identities and flexible visual systems that stay consistent across every touchpoint.",
    service2:"Campaigns & Advertising", service2d:"Turning a message into a strong visual idea, then shaping it into clear, memorable campaign creative.",
    service3:"Social Media & Digital Content", service3d:"Designing platform-aware content that connects with its audience while keeping the brand recognisable.",
    service4:"Art Direction", service4d:"Setting the visual tone and bringing composition, imagery, typography, and details together as one story.",
    processEyebrow:"HOW I WORK", processTitle:"Think it through. Make it matter.",
    step1:"Understand", step1d:"Get to the heart of the brief, the audience, and the message that needs to land.",
    step2:"Find the angle", step2d:"Explore the right concept, visual style, and creative direction for the brand.",
    step3:"Build", step3d:"Translate the idea into considered layouts, imagery, typography, and a coherent visual system.",
    step4:"Refine", step4d:"Fine-tune the details, strengthen consistency, and make sure every element earns its place.",
    contactEyebrow:"HAVE A PROJECT IN MIND?", contactTitle:"LET’S GIVE IT A POINT OF VIEW.", contactButton:"TELL ME ABOUT IT",
    footer:"THOUGHT THROUGH. BUILT WITH INTENT.", scroll:"SCROLL TO EXPLORE"
  };

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) { nodes.forEach(n => n.classList.add("revealed", styles.revealed)); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("revealed", styles.revealed); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: "0px 0px -5% 0px" });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [projects.length]);

  return <main className={styles.page} dir="ltr">
    <div className={styles.grain} aria-hidden="true" />
    <header className={styles.header}>
      <a className={styles.logo} href="#top" aria-label="Mostafa Ghalwash — Home"><img src={getAssetUrl("assets/mostafa-logo.svg")} alt="Mostafa Ghalwash" /></a>
      <nav className={styles.nav}><a href="#work">{copy.work}</a><a href="#about">{copy.about}</a><a href="#contact">{copy.contact}</a></nav>
      <div className={styles.headerTools}><span className={styles.availability}><i />{copy.availability}</span></div>
    </header>

    <section className={styles.hero} id="top">
      <div className={styles.heroStage}>
        <div className={styles.heroMeta}>
          <span>PORTFOLIO 2026</span>
          <span>INDEPENDENT GRAPHIC DESIGNER · EGYPT</span>
        </div>

        <div className={styles.heroPortrait}>
          <div className={styles.heroPortraitOrbit} aria-hidden="true">
            <i /><i /><i /><b>✳</b>
          </div>
          <div className={styles.heroPortraitGlow} />
          <span className={styles.heroPortraitIndex} aria-hidden="true">01</span>
          <CursorColorPortrait src={getAssetUrl("hero/mostafa-hero.webp")} />
          
          <span className={styles.heroPortraitHint}>HOVER TO REVEAL COLOR <i /></span>
          <span className={styles.heroPortraitSide}>THE THINKING BEHIND THE VISUALS</span>
        </div>

        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}><i /> GRAPHIC DESIGNER / VISUAL PROBLEM SOLVER</p>
          <HeroTypewriter />
          <p className={styles.heroDescription}>
            I’m Mostafa Ghalwash — a graphic designer with 3 years of experience turning briefs into distinctive brand identities, campaign visuals, and digital content.
          </p>
          <div className={styles.heroActions}>
            <a href="#work" className={styles.heroPrimary}>EXPLORE SELECTED WORK <b><ArrowIcon direction="right" /></b></a>
            <a href="#contact" className={styles.heroSecondary}>LET'S TALK <ArrowIcon /></a>
          </div>
        </div>

        <div className={styles.heroBottomLine}>
          <span>BRAND IDENTITY&nbsp; / &nbsp;CAMPAIGNS&nbsp; / &nbsp;DIGITAL DESIGN</span>
          <a href="#work">SCROLL TO DISCOVER <ArrowIcon direction="down" /></a>
        </div>
      </div>
    </section>

    <div className={styles.marquee} aria-hidden="true"><div>{Array.from({ length: 4 }).map((_, i) => <span key={i}>THINKING INTO VISUALS <b><SparkIcon /></b> CONCEPT / CRAFT / DETAIL</span>)}</div></div>

    <EditorialProjectIndex projects={projects} />

    <section className={styles.about} id="about">
      <div className={styles.aboutLabel} data-reveal><span>04 / {copy.about}</span><b>✳</b></div>
      <div className={styles.aboutMain} data-reveal><p className={styles.eyebrow}>{copy.aboutEyebrow}</p><h2>{copy.aboutTitle}</h2><div className={styles.aboutLower}><p>{copy.aboutText}</p><div className={styles.stats}><div><strong>04<span>+</span></strong><small>{copy.years}</small></div><div><strong>{projects.length.toString().padStart(2, "0")}<span>+</span></strong><small>{copy.projects}</small></div><div><strong>∞</strong><small>{copy.focus}</small></div></div></div></div>
    </section>

    <section className={styles.services}>
      <div className={styles.sectionIntro} data-reveal><div><span className={styles.eyebrow}>05 / {copy.servicesEyebrow}</span><h2>{copy.servicesTitle}</h2></div><span className={styles.sectionMark}><SparkIcon /></span></div>
      <div className={styles.serviceList}>
        {[{n:"01",t:copy.service1,d:copy.service1d},{n:"02",t:copy.service2,d:copy.service2d},{n:"03",t:copy.service3,d:copy.service3d},{n:"04",t:copy.service4,d:copy.service4d}].map(item => <div className={styles.serviceRow} key={item.n} data-reveal><span>{item.n}</span><h3>{item.t}</h3><p>{item.d}</p><b><ArrowIcon /></b></div>)}
      </div>
    </section>

    <section className={styles.process}>
      <div className={styles.processHead} data-reveal><span className={styles.eyebrow}>06 / {copy.processEyebrow}</span><h2>{copy.processTitle}</h2></div>
      <div className={styles.processSteps}>
        {[{n:"01",t:copy.step1,d:copy.step1d},{n:"02",t:copy.step2,d:copy.step2d},{n:"03",t:copy.step3,d:copy.step3d},{n:"04",t:copy.step4,d:copy.step4d}].map(item => <article key={item.n} data-reveal><span>{item.n}</span><h3>{item.t}</h3><p>{item.d}</p></article>)}
      </div>
    </section>

    <footer className={styles.footer} id="contact">
      <div className={styles.footerTop}><span className={styles.eyebrow}>07 / {copy.contactEyebrow}</span><span>LET’S MAKE SOMETHING THAT FEELS RIGHT</span></div>
      <h2>{copy.contactTitle}</h2>
      <a className={styles.contactLink} href="mailto:hello@mostafaghalwash.com">{copy.contactButton}<b><ArrowIcon /></b></a>
      <div className={styles.footerBottom}><a className={styles.logo} href="#top" aria-label="Mostafa Ghalwash — Home"><img src={getAssetUrl("assets/mostafa-logo.svg")} alt="Mostafa Ghalwash" /></a><span>© 2026 MOSTAFA GHALWASH</span><span>{copy.footer}</span><Link to="/admin" className={styles.adminLink}>ADMIN <ArrowIcon /></Link></div>
    </footer>
  </main>;
}
