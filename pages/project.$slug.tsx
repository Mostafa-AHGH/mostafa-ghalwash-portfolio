import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProjects } from "../endpoints/projects_GET.schema";
import type { ProjectRecord } from "../endpoints/projects_GET.schema";
import styles from "./project.$slug.module.css";

export default function ProjectPage() {
  const { slug = "" } = useParams();
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    getProjects().then(r => { if (active) setProject(r.projects.find(p => p.slug === slug) ?? null); }).catch(() => { if (active) setProject(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);
  return <main className={styles.page}>
    <header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><Link to="/" className={styles.back}>← BACK TO WORK</Link></header>
    {loading ? <div className={styles.message}>LOADING PROJECT…</div> : !project ? <div className={styles.message}>PROJECT NOT FOUND <Link to="/">RETURN HOME ↗</Link></div> :
      <article className={styles.content}>
        <span className={styles.eyebrow}>{project.category} / {project.year}</span>
        <h1>{project.titleEn}</h1>
        <p className={styles.description}>{project.descriptionEn}</p>
        <div className={styles.meta}><div><small>OVERVIEW</small><p>{project.descriptionEn}</p></div><div><small>SERVICES</small><p>{project.services || "—"}</p></div></div>
        {project.gallery?.length ? <div className={styles.galleryHeading}><span>THE VISUALS</span><span>{String(project.gallery.length).padStart(2, "0")} FRAMES</span></div> : null}
        <div className={styles.gallery}>{(project.gallery ?? []).map((src, i) => <figure key={`${src}-${i}`}><img src={src} alt={`${project.titleEn} — visual ${i + 1}`} loading={i > 2 ? "lazy" : "eager"}/><figcaption>0{i + 1} / {project.category}</figcaption></figure>)}</div>
        {!project.gallery?.length && <div className={styles.noGallery}>PROJECT VISUALS COMING SOON</div>}
        <div className={styles.next}><span>THANKS FOR LOOKING</span><Link to="/">EXPLORE MORE WORK ↗</Link></div>
      </article>}
  </main>;
}
