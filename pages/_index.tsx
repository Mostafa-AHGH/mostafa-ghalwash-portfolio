import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
        {preview ? <img src={getAssetUrl(preview)} alt={title + " project artwork"} loading={index < 3 ? "eager" : "lazy"} decoding="async" onLoad={e => { e.currentTarget.dataset.loaded = "true"; }} onError={e => { e.currentTarget.dataset.error = "true"; }} /> : <div className="showCardFallback">MG<span>®</span></div>}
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
    updateActiveGroup();
    window.addEventListener("scroll", updateActiveGroup, { passive: true });
    window.addEventListener("resize", updateActiveGroup);
    return () => {
      window.removeEventListener("scroll", updateActiveGroup);
      window.removeEventListener("resize", updateActiveGroup);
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
  const image = project.previewImage && (project.gallery ?? []).includes(project.previewImage) ? project.previewImage : project.gallery?.[0];
  useEffect(() => {
    const update = () => {
      const node = trackRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const range = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / range));
      node.style.setProperty("--scale", String(.82 + progress * .18));
      node.style.setProperty("--detail-opacity", String(Math.max(0, Math.min(1, (progress - .48) / .42))));
      node.style.setProperty("--detail-y", String((1 - progress) * 34) + "px");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <article ref={trackRef} className="keyVisualTrack" data-keyvisual style={{ "--key-index": index } as React.CSSProperties}>
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="keyVisualPin">
      <div className="keyVisualArtwork">{image ? <img src={getAssetUrl(image)} alt={project.titleEn + " key visual"} loading="lazy" decoding="async"/> : <span>MG®</span>}</div>
      <div className="keyVisualShade"/>
      <div className="keyVisualDetails"><span>CAMPAIGN / {project.year}</span><h3>{project.titleEn}</h3><p>{project.descriptionEn}</p><b>EXPLORE CAMPAIGN <ArrowIcon/></b></div>
      <span className="keyVisualCount">{String(index+1).padStart(2,"0")} / KEY VISUAL</span>
    </Link>
  </article>;
}

function BrandingGrid({ projects }: { projects: ProjectRecord[] }) {
  const [phase,setPhase] = useState(0);
  const location = useLocation();
  useEffect(() => {
    const timer = window.setInterval(() => setPhase(value => (value + 1) % 3), 5200);
    return () => window.clearInterval(timer);
  }, []);
  return <div className={`brandingGrid brandingGridPhase${phase}`}>
    {projects.map((project,index) => {
      const image = project.previewImage && (project.gallery ?? []).includes(project.previewImage) ? project.previewImage : project.gallery?.[0];
      return <Link key={project.id} to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="brandingTile" data-reveal style={{ "--brand-index": index } as React.CSSProperties}>
        <div className="brandingTileImage">{image ? <img src={getAssetUrl(image)} alt={project.titleEn + " brand identity"} loading="lazy" decoding="async"/> : <span>MG®</span>}</div>
        <div className="brandingTileCaption"><span>{String(index+1).padStart(2,"0")} / {project.year}</span><h3>{project.titleEn}</h3><b><ArrowIcon/></b></div>
      </Link>;
    })}
  </div>;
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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      ctx.filter = "grayscale(1) contrast(1.08) brightness(.94)";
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
  const socialProjects = projects.filter(p => p.category.toUpperCase().includes("SOCIAL"));
  const keyVisualProjects = projects.filter(p => /KEY VISUAL|CAMPAIGN/i.test(p.category));
  const brandingProjects = projects.filter(p => /BRAND IDENTITY|BRANDING/i.test(p.category));
  const copy = {
work:"WORK", about:"ABOUT", contact:"CONTACT", availability:"AVAILABLE FOR PROJECTS",
    eyebrow:"INDEPENDENT GRAPHIC DESIGNER · EGYPT", heroTop:"I TURN IDEAS INTO", heroAccent:"VISUAL STORIES", heroBottom:"THAT STAY.",
    intro:"I'm Mostafa Ghalwash, a graphic designer working across visual identities, campaigns, and digital experiences. I turn ideas into clear, bold work with a point of view.",
    explore:"EXPLORE THE WORK", reel:"A SELECTION OF THE WORK", selected:"Selected projects", selectedSub:"Every project has a story. Here's a selection of ideas turned into visual experiences.",
    all:"ALL", view:"VIEW PROJECT", aboutEyebrow:"THE THINKING BEHIND THE WORK", aboutTitle:"Design is more than how it looks. It's how an idea speaks.",
    aboutText:"From understanding the brief and shaping a visual direction to refining every detail, I build design that feels clear, cohesive, and purposeful.",
    years:"YEARS EXPERIENCE", projects:"CREATIVE PROJECTS", focus:"AREAS OF FOCUS",
    servicesEyebrow:"WHAT I DO", servicesTitle:"From the first thought to a complete visual presence.",
    service1:"Visual Identity", service1d:"Building cohesive visual systems that give brands a distinct presence.",
    service2:"Campaign Design", service2d:"Visual concepts and campaigns that capture attention and communicate clearly.",
    service3:"Digital Design", service3d:"Social media and digital content designed with a clear purpose.",
    service4:"Art Direction", service4d:"A visual point of view that brings every element together.",
    processEyebrow:"THE APPROACH", processTitle:"Every detail has a reason.",
    step1:"Discover", step1d:"Understand the goal, the audience, and the real challenge.",
    step2:"Direct", step2d:"Shape the visual direction and choose the right language.",
    step3:"Design", step3d:"Turn the direction into a complete visual experience.",
    step4:"Refine", step4d:"Polish every detail until everything feels in place.",
    contactEyebrow:"HAVE AN IDEA?", contactTitle:"LET'S MAKE IT REAL.", contactButton:"START A PROJECT",
    footer:"MADE WITH CURIOSITY & INTENT.", scroll:"SCROLL TO EXPLORE"
  };

  const heroCopyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = heroCopyRef.current;
    if (!host || !window.matchMedia("(min-width: 651px) and (hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lens = document.createElement("div");
    lens.className = styles.heroCopyLens;
    lens.setAttribute("aria-hidden", "true");
    const magnified = host.cloneNode(true) as HTMLDivElement;
    magnified.classList.add(styles.heroCopyLensContent);
    magnified.removeAttribute("id");
    magnified.setAttribute("aria-hidden", "true");
    magnified.setAttribute("inert", "");
    magnified.querySelectorAll<HTMLElement>("*").forEach(node => {
      node.style.animation = "none";
    });
    lens.appendChild(magnified);
    host.appendChild(lens);

    let x = 0, y = 0, targetX = 0, targetY = 0, raf = 0;
    let active = false;
    const radius = 108;
    const zoom = 1.24;

    const placeLens = () => {
      lens.style.left = `${x - radius}px`;
      lens.style.top = `${y - radius}px`;
      magnified.style.left = `${radius - zoom * x}px`;
      magnified.style.top = `${radius - zoom * y}px`;
      magnified.style.transform = `scale(${zoom})`;
    };

    const animate = () => {
      x += (targetX - x) * .24;
      y += (targetY - y) * .24;
      placeLens();
      if (active && (Math.abs(targetX - x) > .12 || Math.abs(targetY - y) > .12)) {
        raf = window.requestAnimationFrame(animate);
      } else {
        raf = 0;
      }
    };

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!active) {
        active = true;
        x = targetX;
        y = targetY;
        lens.style.opacity = "1";
        placeLens();
      }
      if (!raf) raf = window.requestAnimationFrame(animate);
    };

    const onLeave = () => {
      active = false;
      lens.style.opacity = "0";
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      magnified.style.width = `${rect.width}px`;
      magnified.style.height = `${rect.height}px`;
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      observer.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      lens.remove();
    };
  }, []);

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
      <a className={styles.logo} href="#top">MG<span>®</span></a>
      <nav className={styles.nav}><a href="#work">{copy.work}</a><a href="#about">{copy.about}</a><a href="#contact">{copy.contact}</a></nav>
      <div className={styles.headerTools}><span className={styles.availability}><i />{copy.availability}</span></div>
    </header>

    <section className={styles.hero} id="top">
      <div className={styles.heroStage}>
        <div className={styles.heroMeta}>
          <span>MG® / PORTFOLIO 2026</span>
          <span>INDEPENDENT GRAPHIC DESIGNER · EGYPT</span>
        </div>

        <div className={styles.heroPortrait}>
          <div className={styles.heroPortraitOrbit} aria-hidden="true">
            <i /><i /><i /><b>✳</b>
          </div>
          <div className={styles.heroPortraitGlow} />
          <span className={styles.heroPortraitIndex} aria-hidden="true">01</span>
          <CursorColorPortrait src={getAssetUrl("hero/mostafa-hero.webp")} />
          <span className={styles.heroPortraitStamp}>MG<sup>®</sup></span>
          <span className={styles.heroPortraitHint}>HOVER TO REVEAL COLOR <i /></span>
          <span className={styles.heroPortraitSide}>THE HUMAN BEHIND THE VISUALS</span>
        </div>

        <div className={styles.heroCopy} ref={heroCopyRef}>
          <p className={styles.heroEyebrow}><i /> GRAPHIC DESIGNER / VISUAL THINKER</p>
          <h1 className={styles.heroTitle}>
            <span>Ideas</span>
            <span>into <em>impact.</em></span>
          </h1>
          <p className={styles.heroDescription}>
            I'm Mostafa Ghalwash — shaping bold visual identities, campaigns, and digital experiences that give ideas a presence.
          </p>
          <div className={styles.heroActions}>
            <a href="#social-media" className={styles.heroPrimary}>EXPLORE SELECTED WORK <b><ArrowIcon direction="right" /></b></a>
            <a href="#contact" className={styles.heroSecondary}>LET'S TALK <ArrowIcon /></a>
          </div>
        </div>

        <div className={styles.heroBottomLine}>
          <span>BRAND IDENTITY&nbsp; / &nbsp;CAMPAIGNS&nbsp; / &nbsp;DIGITAL DESIGN</span>
          <a href="#work">SCROLL TO DISCOVER <ArrowIcon direction="down" /></a>
        </div>
      </div>
    </section>

    <div className={styles.marquee} aria-hidden="true"><div>{Array.from({ length: 4 }).map((_, i) => <span key={i}>IDEAS INTO IMPACT <b><SparkIcon /></b> STRATEGY / DESIGN / DETAIL <b><SparkIcon /></b> MG® <b><SparkIcon /></b></span>)}</div></div>

    <section className={styles.work} id="social-media">
      <div className={styles.sectionIntro} data-reveal>
        <div><span className={styles.eyebrow}>01 / SOCIAL MEDIA</span><h2>Social stories<sup>{String(socialProjects.length).padStart(2,"0")}</sup></h2></div>
        <p>Campaigns, content systems, and social-first visual directions built to make brands stand out.</p>
      </div>
      {socialProjects.length ? <SocialShowcase projects={socialProjects} /> : <div className="emptyWork" data-reveal>NEW SOCIAL WORK IS ON THE WAY.</div>}
    </section>

    <section className="keyVisualSection" id="key-visuals">
      <div className="workSectionHeading" data-reveal><span className={styles.eyebrow}>02 / KEY VISUALS</span><h2>One idea.<br/><em>One visual world.</em></h2><p>Campaign visuals built around one strong central idea.</p></div>
      {keyVisualProjects.length ? keyVisualProjects.map((project,index)=><KeyVisualCard key={project.id} project={project} index={index}/>) : <div className="emptyWork keyVisualEmpty" data-reveal>KEY VISUAL PROJECTS<br/><span>COMING INTO FOCUS.</span></div>}
    </section>

    <section className="brandingSection" id="branding">
      <div className="workSectionHeading" data-reveal><span className={styles.eyebrow}>03 / BRANDING</span><h2>Built to be<br/><em>recognised.</em></h2><p>Distinct identities, systems, and visual languages with a life beyond the logo.</p></div>
      {brandingProjects.length ? <BrandingGrid projects={brandingProjects}/> : <div className="emptyWork" data-reveal>BRAND IDENTITY PROJECTS<br/><span>COMING INTO FOCUS.</span></div>}
    </section>

    <section className={styles.about} id="about">
      <div className={styles.aboutLabel} data-reveal><span>02 / {copy.about}</span><b>MG®</b></div>
      <div className={styles.aboutMain} data-reveal><p className={styles.eyebrow}>{copy.aboutEyebrow}</p><h2>{copy.aboutTitle}</h2><div className={styles.aboutLower}><p>{copy.aboutText}</p><div className={styles.stats}><div><strong>04<span>+</span></strong><small>{copy.years}</small></div><div><strong>{projects.length.toString().padStart(2, "0")}<span>+</span></strong><small>{copy.projects}</small></div><div><strong>∞</strong><small>{copy.focus}</small></div></div></div></div>
    </section>

    <section className={styles.services}>
      <div className={styles.sectionIntro} data-reveal><div><span className={styles.eyebrow}>03 / {copy.servicesEyebrow}</span><h2>{copy.servicesTitle}</h2></div><span className={styles.sectionMark}><SparkIcon /></span></div>
      <div className={styles.serviceList}>
        {[{n:"01",t:copy.service1,d:copy.service1d},{n:"02",t:copy.service2,d:copy.service2d},{n:"03",t:copy.service3,d:copy.service3d},{n:"04",t:copy.service4,d:copy.service4d}].map(item => <div className={styles.serviceRow} key={item.n} data-reveal><span>{item.n}</span><h3>{item.t}</h3><p>{item.d}</p><b><ArrowIcon /></b></div>)}
      </div>
    </section>

    <section className={styles.process}>
      <div className={styles.processHead} data-reveal><span className={styles.eyebrow}>04 / {copy.processEyebrow}</span><h2>{copy.processTitle}</h2></div>
      <div className={styles.processSteps}>
        {[{n:"01",t:copy.step1,d:copy.step1d},{n:"02",t:copy.step2,d:copy.step2d},{n:"03",t:copy.step3,d:copy.step3d},{n:"04",t:copy.step4,d:copy.step4d}].map(item => <article key={item.n} data-reveal><span>{item.n}</span><h3>{item.t}</h3><p>{item.d}</p></article>)}
      </div>
    </section>

    <footer className={styles.footer} id="contact">
      <div className={styles.footerTop}><span className={styles.eyebrow}>05 / {copy.contactEyebrow}</span><span>LET'S CREATE SOMETHING DISTINCT</span></div>
      <h2>{copy.contactTitle}</h2>
      <a className={styles.contactLink} href="mailto:hello@mostafaghalwash.com">{copy.contactButton}<b><ArrowIcon /></b></a>
      <div className={styles.footerBottom}><a className={styles.logo} href="#top">MG<span>®</span></a><span>© 2026 MOSTAFA GHALWASH</span><span>{copy.footer}</span><Link to="/admin" className={styles.adminLink}>ADMIN <ArrowIcon /></Link></div>
    </footer>
  </main>;
}
