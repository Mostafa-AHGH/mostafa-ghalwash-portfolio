import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProjects } from "../endpoints/projects_GET.schema";
import type { ProjectRecord } from "../endpoints/projects_GET.schema";
import styles from "./_index.module.css";

function ProjectTile({ project, index, lang }: { project: ProjectRecord; index: number; lang: "en" | "ar" }) {
  const isAr = lang === "ar";
  const title = isAr && project.titleAr ? project.titleAr : project.titleEn;
  const description = isAr && project.descriptionAr ? project.descriptionAr : project.descriptionEn;
  const images = (project.gallery ?? []).filter(Boolean).slice(0, 4);
  return <article className={styles.project} style={{ "--card-index": index } as React.CSSProperties}>
    <Link to={`/project/${project.slug}`} className={styles.projectLink} aria-label={`Open ${title}`}>
      <div className={styles.mosaic}>
        {images.length ? images.map((src, i) => <div className={styles.mosaicCell} key={`${src}-${i}`}><img src={src} alt={`${title} — ${i + 1}`} loading="lazy" /><span className={styles.cellScan} /></div>) : <div className={styles.mosaicFallback}><span>{String(index + 1).padStart(2, "0")}</span><strong>{title}</strong><i>✳</i></div>}
        <span className={styles.projectCounter}>{String(index + 1).padStart(2, "0")} <b>/</b> SELECTED</span>
        <span className={styles.openMark}>↗</span>
        <span className={styles.hoverWash} />
      </div>
      <div className={styles.projectInfo}>
        <div className={styles.projectMeta}><span>{project.category}</span><span>{project.year}</span></div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </Link>
  </article>;
}

export default function HomePage() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [filter, setFilter] = useState("ALL");
  const [pointer, setPointer] = useState({ x: 50, y: 20 });
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const isAr = lang === "ar";
  useEffect(() => {
    let active = true;
    getProjects({ cache: "no-store" }).then(result => { if (active) setProjects(result.projects); }).catch(() => { if (active) setProjects([]); }).finally(() => { if (active) setProjectsLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) { nodes.forEach(node => node.classList.add(styles.revealed)); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add(styles.revealed); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [projects, filter, lang]);
  const categories = useMemo(() => ["ALL", ...Array.from(new Set(projects.map(p => p.category).filter(Boolean)))], [projects]);
  const visibleProjects = useMemo(() => filter === "ALL" ? projects : projects.filter(p => p.category === filter), [filter, projects]);
  const copy = isAr ? {
    navWork: "الأعمال", navAbout: "عني", navContact: "تواصل", kicker: "مصمم جرافيك مستقل · مصر",
    heroA: "أصمم أفكار", heroB: "تستحق أن", heroC: "تُرى.", intro: "أحوّل الأفكار إلى تجارب بصرية واضحة، جريئة، ومبنية عشان تسيب أثر.",
    selected: "أعمال مختارة", selectedSub: "كل مشروع عالم بصري مستقل. اسحب بعينك وسيب التفاصيل تتكلم.",
    railHint: "المشاريع بتتحرك لوحدها — مرّر عليها عشان توقف الحركة", about: "التصميم بالنسبة لي مش تجميل للفكرة؛ هو الطريقة اللي الفكرة بتتكلم بيها.",
    aboutSub: "بشتغل على الهويات البصرية، الحملات، وتصميمات الديجيتال، من أول الفكرة لحد آخر تفصيلة.",
    contact: "عندك فكرة؟ خلينا نطلعها للنور.", email: "ابدأ مشروعك", footer: "مصنوع بفضول وهدف واضح."
  } : {
    navWork: "WORK", navAbout: "ABOUT", navContact: "CONTACT", kicker: "INDEPENDENT GRAPHIC DESIGNER · EGYPT",
    heroA: "I DESIGN IDEAS", heroB: "WORTH BEING", heroC: "SEEN.", intro: "I turn ideas into clear, bold visual experiences built to leave a mark.",
    selected: "SELECTED WORK", selectedSub: "Every project is its own visual world. Let the details do the talking.",
    railHint: "PROJECTS MOVE ON THEIR OWN — HOVER TO PAUSE", about: "Design is not decoration for an idea. It is how the idea speaks.",
    aboutSub: "I work across visual identities, campaigns, and digital experiences — from the first thought to the final detail.",
    contact: "HAVE AN IDEA? LET'S MAKE IT REAL.", email: "START A PROJECT", footer: "MADE WITH CURIOSITY & INTENT."
  };
  const railProjects = [...visibleProjects, ...visibleProjects];
  return <main className={styles.page} dir={isAr ? "rtl" : "ltr"} onMouseMove={e => setPointer({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 })} style={{ "--px": `${pointer.x}%`, "--py": `${pointer.y}%` } as React.CSSProperties}>
    <div className={styles.noise} />
    <header className={styles.header}>
      <a className={styles.logo} href="#top" aria-label="Mostafa Ghalwash home">MG<span>®</span></a>
      <nav className={styles.nav}><a href="#work">{copy.navWork}</a><a href="#about">{copy.navAbout}</a><a href="#contact">{copy.navContact}</a></nav>
      <div className={styles.headerRight}><button className={styles.lang} onClick={() => setLang(isAr ? "en" : "ar")}>{isAr ? "EN ↗" : "عربي ↗"}</button><span className={styles.available}><i /> {isAr ? "متاح لمشاريع جديدة" : "AVAILABLE FOR PROJECTS"}</span></div>
    </header>

    <section className={styles.hero} id="top">
      <div className={styles.heroMeta}><span>01 / 04</span><span>{copy.kicker}</span></div>
      <h1><span className={styles.heroLine}>{copy.heroA}</span><br/><span className={styles.outlineLine}>{copy.heroB}</span><br/><em>{copy.heroC}</em></h1>
      <div className={styles.heroBottom}><p>{copy.intro}</p><a href="#work" className={styles.scroll}>SCROLL TO EXPLORE <b>↓</b></a></div>
      <div className={styles.heroStamp}><span>VISUAL</span><span>THINKER</span><strong>✳</strong></div>
      <div className={styles.heroIndex}>MG® — 2026</div>
    </section>

    <div className={styles.ticker} aria-hidden="true"><div>{Array.from({ length: 4 }).map((_, i) => <span key={i}>STRATEGY <b>✳</b> DESIGN <b>✳</b> IMPACT <b>✳</b> {isAr ? "فكرة · شكل · أثر" : "IDEA · FORM · IMPACT"} <b>✳</b></span>)}</div></div>

    <section className={styles.work} id="work">
      <div className={styles.sectionHead} data-reveal><div><span className={styles.eyebrow}>02 / THE PORTFOLIO</span><h2>{copy.selected}<sup>({String(projects.length).padStart(2, "0")})</sup></h2></div><p>{copy.selectedSub}</p></div>
      <div className={styles.filterRow}><div className={styles.filters}>{categories.map(c => <button key={c} className={filter === c ? styles.activeFilter : ""} onClick={() => setFilter(c)}>{c}</button>)}</div><span className={styles.railHint}><i />{copy.railHint}</span></div>
      <div className={styles.railViewport}>
        {projectsLoading ? <p className={styles.emptyState}>{isAr ? "جاري تحميل المشاريع..." : "LOADING PROJECTS..."}</p> : visibleProjects.length === 0 ? <p className={styles.emptyState}>{isAr ? "مفيش مشاريع منشورة حاليًا." : "NO PUBLISHED PROJECTS YET."}</p> :
          <div className={styles.railTrack} key={filter}>
            {railProjects.map((project, i) => <ProjectTile key={`${project.id}-${i}`} project={project} index={i % visibleProjects.length} lang={lang} />)}
          </div>}
      </div>
      <div className={styles.railFooter}><span>DRAG YOUR ATTENTION ↔</span><span>{String(visibleProjects.length).padStart(2, "0")} PROJECTS / IN MOTION</span></div>
    </section>

    <section className={styles.about} id="about" data-reveal><div className={styles.aboutLabel}>03 / A LITTLE ABOUT ME</div><div className={styles.aboutBody}><h2>{copy.about}</h2><p>{copy.aboutSub}</p><div className={styles.stats}><div><strong>04<span>+</span></strong><small>{isAr ? "سنوات خبرة" : "YEARS OF EXPERIENCE"}</small></div><div><strong>30<span>+</span></strong><small>{isAr ? "مشروع إبداعي" : "CREATIVE PROJECTS"}</small></div><div><strong>∞</strong><small>{isAr ? "أفكار لسه جاية" : "IDEAS TO COME"}</small></div></div></div></section>

    <footer className={styles.footer} id="contact"><span className={styles.eyebrow}>04 / LET'S TALK</span><h2>{copy.contact}</h2><a className={styles.contactLink} href="mailto:hello@mostafaghalwash.com">{copy.email} <b>↗</b></a><div className={styles.footerBottom}><a className={styles.logo} href="#top">MG<span>®</span></a><span>© 2026 MOSTAFA GHALWASH</span><span>{copy.footer}</span><Link to="/admin" className={styles.adminLink}>ADMIN ↗</Link></div></footer>
  </main>;
}
