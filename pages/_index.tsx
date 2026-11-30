import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { ProjectRecord } from "../app/types";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./_index.module.css";

function ProjectTile({ project, index, lang }: { project: ProjectRecord; index: number; lang: "en" | "ar" }) {
  const isAr = lang === "ar";
  const title = isAr && project.titleAr ? project.titleAr : project.titleEn;
  const description = isAr && project.descriptionAr ? project.descriptionAr : project.descriptionEn;
  const preview = project.previewImage && (project.gallery ?? []).includes(project.previewImage) ? project.previewImage : (project.gallery ?? []).find(Boolean);
  const location = useLocation();

  return <article className={styles.project} data-reveal style={{ "--card-index": index } as React.CSSProperties}>
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className={styles.projectLink} aria-label={"Open " + title}>
      <div className={styles.previewStage}>
        {preview
          ? <>
          <img className={styles.previewImage} src={getAssetUrl(preview)} alt={title + " — project preview"} loading={index < 2 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : undefined} decoding="async" onLoad={event => { event.currentTarget.dataset.loaded = "true"; }} onError={event => { event.currentTarget.dataset.error = "true"; }} />
          <span className={styles.imageLoader} aria-hidden="true" />
          </>
          : <div className={styles.previewFallback}><span>{String(index + 1).padStart(2, "0")}</span><strong>{title}</strong><i>✳︎</i></div>}
        <span className={styles.previewIndex}>{String(index + 1).padStart(2, "0")} <b>/</b> SELECTED WORK</span>
        <span className={styles.previewCategory}>{project.category} <i>·</i> {project.year}</span>
        <span className={styles.previewOpen}><span>{isAr ? "استكشف المشروع" : "EXPLORE PROJECT"}</span><b>↗︎</b></span>
      </div>
      <div className={styles.projectInfo}>
        <div className={styles.projectMeta}><span>{project.category}</span><span>{project.year}</span></div>
        <h3>{title}</h3><p>{description}</p>
      </div>
    </Link>
  </article>;
}

export default function HomePage() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [filter, setFilter] = useState("ALL");
  const projects = getPublishedProjects();
  const isAr = lang === "ar";
  const copy = isAr ? {
    navWork:"الأعمال",navAbout:"عني",navContact:"تواصل",kicker:"مصمم جرافيك مستقل · مصر",
    heroA:"أصمم أفكار",heroB:"تستحق أن",heroC:"تُرى.",intro:"أحوّل الأفكار إلى تجارب بصرية واضحة، جريئة، ومبنية عشان تسيب أثر.",
    selected:"أعمال مختارة",selectedSub:"كل مشروع عالم بصري مستقل. اسحب بعينك وسيب التفاصيل تتكلم.",
    railHint:"قف بالماوس وحرّك العجلة للتصفح بالعرض",about:"التصميم بالنسبة لي مش تجميل للفكرة؛ هو الطريقة اللي الفكرة بتتكلم بيها.",
    aboutSub:"بشتغل على الهويات البصرية، الحملات، وتصميمات الديجيتال، من أول الفكرة لحد آخر تفصيلة.",
    contact:"عندك فكرة؟ خلينا نطلعها للنور.",email:"ابدأ مشروعك",footer:"مصنوع بفضول وهدف واضح."
  } : {
    navWork:"WORK",navAbout:"ABOUT",navContact:"CONTACT",kicker:"INDEPENDENT GRAPHIC DESIGNER · EGYPT",
    heroA:"I DESIGN IDEAS",heroB:"WORTH BEING",heroC:"SEEN.",intro:"I turn ideas into clear, bold visual experiences built to leave a mark.",
    selected:"SELECTED WORK",selectedSub:"Every project is its own visual world. Let the details do the talking.",
    railHint:"HOVER HERE + SCROLL TO EXPLORE",about:"Design is not decoration for an idea. It is how the idea speaks.",
    aboutSub:"I work across visual identities, campaigns, and digital experiences — from the first thought to the final detail.",
    contact:"HAVE AN IDEA? LET'S MAKE IT REAL.",email:"START A PROJECT",footer:"MADE WITH CURIOSITY & INTENT."
  };
  const categories = useMemo(() => ["ALL", ...Array.from(new Set(projects.map(p => p.category).filter(Boolean)))], [projects]);
  const visibleProjects = useMemo(() => filter === "ALL" ? projects : projects.filter(p => p.category === filter), [filter, projects]);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) { nodes.forEach(n => n.classList.add(styles.revealed)); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add(styles.revealed); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    nodes.forEach(n => observer.observe(n));
    return () => observer.disconnect();
  }, [filter, lang]);

  const railRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (railRef.current) railRef.current.scrollTo({ left: 0, behavior: "smooth" }); }, [filter]);
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const handleWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      const atStart = rail.scrollLeft <= 1;
      const atEnd = rail.scrollLeft >= maxScroll - 1;
      const canScrollRail = maxScroll > 1 && (delta > 0 ? !atEnd : delta < 0 ? !atStart : false);
      if (!canScrollRail) return;
      event.preventDefault();
      event.stopPropagation();
      rail.scrollLeft += delta * 1.35;
    };
    rail.addEventListener("wheel", handleWheel, { passive: false });
    return () => rail.removeEventListener("wheel", handleWheel);
  }, [visibleProjects.length, filter]);

  return <main className={styles.page} dir={isAr ? "rtl" : "ltr"} onPointerMove={e => { const rect = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--px", (e.clientX - rect.left) + "px"); e.currentTarget.style.setProperty("--py", (e.clientY - rect.top) + "px"); }}>
    <div className={styles.noise}/>
    <header className={styles.header}><a className={styles.logo} href="#top">MG<span>®</span></a><nav className={styles.nav}><a href="#work">{copy.navWork}</a><a href="#about">{copy.navAbout}</a><a href="#contact">{copy.navContact}</a></nav><div className={styles.headerRight}><button className={styles.lang} onClick={()=>setLang(isAr?"en":"ar")}>{isAr?"EN ↗︎":"عربي ↗︎"}</button><span className={styles.available}><i/> {isAr?"متاح لمشاريع جديدة":"AVAILABLE FOR PROJECTS"}</span></div></header>
    <section className={styles.hero} id="top">
      <div className={styles.heroMeta}><span>01 / 04</span><span>{copy.kicker}</span></div>
      <div className={styles.heroComposition}>
        <div className={styles.heroCopy}>
          <h1><span className={styles.heroLine}>{copy.heroA}</span><br/><span className={styles.outlineLine}>{copy.heroB}</span><br/><em>{copy.heroC}</em></h1>
          <div className={styles.heroBottom}>
            <p>{copy.intro}</p>
            <a href="#work" className={styles.scroll}>SCROLL TO EXPLORE <b>↓︎</b></a>
          </div>
        </div>
        <figure className={styles.heroPortrait} data-reveal>
          <div className={styles.heroPhotoFallback} aria-hidden="true">MG<span>®</span></div>
          <img
            className={styles.heroPortraitImage}
            src={getAssetUrl("hero/mostafa-hero.jpg")}
            alt={isAr ? "مصطفى غلواش — مصمم جرافيك" : "Mostafa Ghalwash — Graphic Designer"}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onLoad={event => { event.currentTarget.dataset.loaded = "true"; }}
            onError={event => { event.currentTarget.dataset.error = "true"; }}
          />
          <span className={styles.heroImageLoader} aria-hidden="true" />
          <figcaption className={styles.heroPhotoCaption}>
            <span>{isAr ? "مصطفى غلواش" : "MOSTAFA GHALWASH"}</span>
            <i>{isAr ? "مصمم جرافيك مستقل" : "INDEPENDENT GRAPHIC DESIGNER"}</i>
          </figcaption>
        </figure>
      </div>
      <div className={styles.heroIndex}>MG® — 2026</div>
    </section>
    <div className={styles.ticker} aria-hidden="true"><div>{Array.from({length:4}).map((_,i)=><span key={i}>STRATEGY <b>✳︎</b> DESIGN <b>✳︎</b> IMPACT <b>✳︎</b> {isAr?"فكرة · شكل · أثر":"IDEA · FORM · IMPACT"} <b>✳︎</b></span>)}</div></div>
    <section className={styles.work} id="work"><span className={styles.workGlowMark} aria-hidden="true">✧</span><div className={styles.sectionHead} data-reveal><div><span className={styles.eyebrow}>02 / THE PORTFOLIO</span><h2>{copy.selected}<sup>({String(projects.length).padStart(2,"0")})</sup></h2></div><p>{copy.selectedSub}</p></div><div className={styles.filterRow}><div className={styles.filters}>{categories.map(c=><button key={c} className={filter===c?styles.activeFilter:""} onClick={()=>setFilter(c)}>{c}</button>)}</div><span className={styles.railHint}><i/>{copy.railHint}</span></div><div className={styles.railViewport} ref={railRef} dir="ltr">{visibleProjects.length===0?<p className={styles.emptyState}>{isAr?"مفيش مشاريع منشورة حاليًا.":"NO PUBLISHED PROJECTS YET."}</p>:<div className={styles.railTrack} key={filter}>{visibleProjects.map((p,i)=><ProjectTile key={p.id} project={p} index={i} lang={lang}/>)}</div>}</div><div className={styles.railFooter}><span>SCROLL HORIZONTALLY ↔︎</span><span>{String(visibleProjects.length).padStart(2,"0")} PROJECTS / {filter}</span></div></section>
    <section className={styles.about} id="about" data-reveal><div className={styles.aboutLabel}>03 / A LITTLE ABOUT ME</div><div className={styles.aboutBody}><h2>{copy.about}</h2><p>{copy.aboutSub}</p><div className={styles.stats}><div><strong>04<span>+</span></strong><small>{isAr?"سنوات خبرة":"YEARS OF EXPERIENCE"}</small></div><div><strong>30<span>+</span></strong><small>{isAr?"مشروع إبداعي":"CREATIVE PROJECTS"}</small></div><div><strong>∞</strong><small>{isAr?"أفكار لسه جاية":"IDEAS TO COME"}</small></div></div></div></section>
    <footer className={styles.footer} id="contact"><span className={styles.eyebrow}>04 / LET'S TALK</span><h2>{copy.contact}</h2><a className={styles.contactLink} href="mailto:hello@mostafaghalwash.com">{copy.email} <b>↗︎</b></a><div className={styles.footerBottom}><a className={styles.logo} href="#top">MG<span>®</span></a><span>© 2026 MOSTAFA GHALWASH</span><span>{copy.footer}</span><Link to="/admin" className={styles.adminLink}>ADMIN ↗︎</Link></div></footer>
  </main>;
}