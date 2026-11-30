import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import type { ProjectRecord } from "../app/types";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./_index.module.css";

function ShowreelCard({ project, index, lang }: { project: ProjectRecord; index: number; lang: "en" | "ar" }) {
  const isAr = lang === "ar";
  const title = isAr && project.titleAr ? project.titleAr : project.titleEn;
  const description = isAr && project.descriptionAr ? project.descriptionAr : project.descriptionEn;
  const preview = project.previewImage && (project.gallery ?? []).includes(project.previewImage)
    ? project.previewImage : (project.gallery ?? []).find(Boolean);
  const location = useLocation();

  return <article className={`showCard showCard-${index % 4}`} data-reveal style={{ "--card-index": index } as React.CSSProperties}>
    <Link to={"/project/" + project.slug} state={{ backgroundLocation: location }} className="showCardLink" aria-label={"Open " + title}>
      <div className="showCardMedia">
        <div className="showCardAura" />
        {preview ? <img src={getAssetUrl(preview)} alt={title + " project artwork"} loading={index < 3 ? "eager" : "lazy"} decoding="async" onLoad={e => { e.currentTarget.dataset.loaded = "true"; }} onError={e => { e.currentTarget.dataset.error = "true"; }} /> : <div className="showCardFallback">MG<span>®</span></div>}
        <span className="showCardNumber">{String(index + 1).padStart(2, "0")}</span>
        <span className="showCardOpen">↗</span>
        <span className="showCardHover">{isAr ? "استكشف المشروع" : "EXPLORE PROJECT"}</span>
      </div>
      <div className="showCardInfo">
        <div><span className="showCardMeta">{project.category} <i>—</i> {project.year}</span><h3>{title}</h3></div>
        <p>{description}</p>
      </div>
    </Link>
  </article>;
}

export default function HomePage() {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [filter, setFilter] = useState("ALL");
  const railRef = useRef<HTMLDivElement | null>(null);
  const [railIndex, setRailIndex] = useState(0);
  const projects = getPublishedProjects();
  const isAr = lang === "ar";
  const categories = useMemo(() => ["ALL", ...Array.from(new Set(projects.map(p => p.category).filter(Boolean)))], [projects]);
  const visibleProjects = useMemo(() => filter === "ALL" ? projects : projects.filter(p => p.category === filter), [filter, projects]);
  const copy = isAr ? {
    work:"الأعمال", about:"عني", contact:"تواصل", availability:"متاح لمشاريع جديدة",
    eyebrow:"مصمم جرافيك مستقل · مصر", heroTop:"أحوّل الأفكار إلى", heroAccent:"تجارب بصرية", heroBottom:"تسيب أثر.",
    intro:"أنا مصطفى غلواش، مصمم جرافيك بشتغل على الهويات البصرية والحملات والتجارب الرقمية. بحوّل الأفكار لشغل واضح، جريء، وليه شخصية.",
    explore:"استكشف الأعمال", reel:"مختارات من الشغل", selected:"مشاريع مختارة", selectedSub:"كل مشروع له حكايته. دي عينة من الأفكار اللي اتحولت لتجارب بصرية.",
    all:"الكل", view:"شوف المشروع", aboutEyebrow:"خلف كل تفصيلة فكرة", aboutTitle:"التصميم مش مجرد شكل حلو. هو الطريقة اللي الفكرة بتتكلم بيها.",
    aboutText:"بشتغل من أول فهم الفكرة وبناء الاتجاه البصري، لحد تنفيذ كل تفصيلة. بهتم إن التصميم يكون واضح، متماسك، ويخدم هدف حقيقي.",
    years:"سنوات خبرة", projects:"مشروع إبداعي", focus:"مجالات تركيزي",
    servicesEyebrow:"إيه اللي بقدمه", servicesTitle:"من الفكرة لحد حضور بصري متكامل.",
    service1:"هوية بصرية", service1d:"بناء شخصية بصرية متماسكة تخلي البراند معروف وله حضور.",
    service2:"حملات إعلانية", service2d:"أفكار وحملات بصرية تشد الانتباه وتوصل الرسالة.",
    service3:"تصميم رقمي", service3d:"تصميمات سوشيال ومحتوى رقمي معمول لهدف واضح.",
    service4:"اتجاه فني", service4d:"توجيه بصري يربط كل العناصر في تجربة واحدة.",
    processEyebrow:"طريقة الشغل", processTitle:"كل تفصيلة وراها قرار.",
    step1:"نفهم", step1d:"نحدد الهدف والجمهور والتحدي الحقيقي.",
    step2:"نوجّه", step2d:"نرسم الاتجاه البصري ونختار اللغة المناسبة.",
    step3:"نصمّم", step3d:"نحوّل الاتجاه لتجربة بصرية متكاملة.",
    step4:"نصقل", step4d:"نراجع التفاصيل لحد ما كل حاجة تبقى في مكانها.",
    contactEyebrow:"عندك فكرة؟", contactTitle:"خلينا نطلعها للنور.", contactButton:"ابدأ مشروعك",
    footer:"مصنوع بفضول وهدف واضح.", scroll:"انزل واكتشف"
  } : {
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

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) { nodes.forEach(n => n.classList.add(styles.revealed)); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add(styles.revealed); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: "0px 0px -5% 0px" });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [filter, lang]);

  return <main className={styles.page} dir={isAr ? "rtl" : "ltr"}>
    <div className={styles.grain} aria-hidden="true" />
    <header className={styles.header}>
      <a className={styles.logo} href="#top">MG<span>®</span></a>
      <nav className={styles.nav}><a href="#work">{copy.work}</a><a href="#about">{copy.about}</a><a href="#contact">{copy.contact}</a></nav>
      <div className={styles.headerTools}><span className={styles.availability}><i />{copy.availability}</span><button className={styles.language} onClick={() => setLang(isAr ? "en" : "ar")}>{isAr ? "EN ↗" : "عربي ↗"}</button></div>
    </header>

    <section className={styles.hero} id="top">
      <div className={styles.heroBackdrop}>
        <img src={getAssetUrl("hero/mostafa-hero.webp")} alt="Mostafa Ghalwash" fetchPriority="high" loading="eager" />
      </div>
      <div className={styles.heroTopline}><span>MG® — PORTFOLIO 2026</span><span>{copy.eyebrow}</span></div>
      <div className={styles.heroContent}>
        <p className={styles.heroKicker}><i /> {copy.eyebrow}</p>
        <h1><span>{copy.heroTop}</span><strong>{copy.heroAccent}</strong><em>{copy.heroBottom}</em></h1>
        <div className={styles.heroFoot}>
          <p>{copy.intro}</p>
          <a href="#work" className={styles.heroCta}>{copy.explore}<b>↘</b></a>
        </div>
      </div>
      <div className={styles.heroSideNote}><span>01 — 04</span><span>BRANDING / CAMPAIGNS / DIGITAL</span></div>
      <a href="#work" className={styles.scrollCue}><span>{copy.scroll}</span><i>↓</i></a>
    </section>

    <div className={styles.marquee} aria-hidden="true"><div>{Array.from({ length: 4 }).map((_, i) => <span key={i}>IDEAS INTO IMPACT <b>✳</b> STRATEGY / DESIGN / DETAIL <b>✳</b> MG® <b>✳</b></span>)}</div></div>

    <section className={styles.work} id="work">
      <div className={styles.sectionIntro} data-reveal><div><span className={styles.eyebrow}>01 / {copy.reel}</span><h2>{copy.selected}<sup>{String(projects.length).padStart(2, "0")}</sup></h2></div><p>{copy.selectedSub}</p></div>
      <div className="showreelToolbar">
        <div className={styles.filters}>{categories.map(category => <button key={category} className={filter === category ? styles.filterActive : ""} onClick={() => { setFilter(category); if (railRef.current) railRef.current.scrollTo({ left: 0, behavior: "smooth" }); }}>{category === "ALL" ? copy.all : category}</button>)}</div>
        <div className="showreelControls"><span>{String(railIndex + 1).padStart(2, "0")} <i>/</i> {String(visibleProjects.length).padStart(2, "0")}</span><button aria-label="Previous project" onClick={() => railRef.current?.scrollBy({ left: -Math.max(320, railRef.current.clientWidth * .72), behavior: "smooth" })}>←</button><button aria-label="Next project" onClick={() => railRef.current?.scrollBy({ left: Math.max(320, railRef.current.clientWidth * .72), behavior: "smooth" })}>→</button></div>
      </div>
      <div className="showreelStage">
        <div className="showreelTopline"><span>MG® — SELECTED WORK</span><span>SCROLL TO EXPLORE</span></div>
        <div className="showreelRail" ref={railRef} key={filter}>
          {visibleProjects.map((project, index) => <div className="showreelItem" data-card key={project.id}><ShowreelCard project={project} index={index} lang={lang} /></div>)}
          <div className="showreelEnd"><span>THAT'S THE WORK.</span><b>MG®</b><span>MORE STORIES TO COME ↗</span></div>
        </div>
        <div className="showreelProgress"><span style={{ transform: `scaleX(${visibleProjects.length > 1 ? railIndex / (visibleProjects.length - 1) : 1})` }} /></div>
      </div>
      {visibleProjects.length === 0 && <p className={styles.empty}>{isAr ? "مفيش مشاريع منشورة في التصنيف ده." : "NO PROJECTS IN THIS CATEGORY YET."}</p>}
    </section>

    <section className={styles.about} id="about">
      <div className={styles.aboutLabel} data-reveal><span>02 / {copy.about}</span><b>MG®</b></div>
      <div className={styles.aboutMain} data-reveal><p className={styles.eyebrow}>{copy.aboutEyebrow}</p><h2>{copy.aboutTitle}</h2><div className={styles.aboutLower}><p>{copy.aboutText}</p><div className={styles.stats}><div><strong>04<span>+</span></strong><small>{copy.years}</small></div><div><strong>{projects.length.toString().padStart(2, "0")}<span>+</span></strong><small>{copy.projects}</small></div><div><strong>∞</strong><small>{copy.focus}</small></div></div></div></div>
    </section>

    <section className={styles.services}>
      <div className={styles.sectionIntro} data-reveal><div><span className={styles.eyebrow}>03 / {copy.servicesEyebrow}</span><h2>{copy.servicesTitle}</h2></div><span className={styles.sectionMark}>✳</span></div>
      <div className={styles.serviceList}>
        {[{n:"01",t:copy.service1,d:copy.service1d},{n:"02",t:copy.service2,d:copy.service2d},{n:"03",t:copy.service3,d:copy.service3d},{n:"04",t:copy.service4,d:copy.service4d}].map(item => <div className={styles.serviceRow} key={item.n} data-reveal><span>{item.n}</span><h3>{item.t}</h3><p>{item.d}</p><b>↗</b></div>)}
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
      <a className={styles.contactLink} href="mailto:hello@mostafaghalwash.com">{copy.contactButton}<b>↗</b></a>
      <div className={styles.footerBottom}><a className={styles.logo} href="#top">MG<span>®</span></a><span>© 2026 MOSTAFA GHALWASH</span><span>{copy.footer}</span><Link to="/admin" className={styles.adminLink}>ADMIN ↗</Link></div>
    </footer>
  </main>;
}
