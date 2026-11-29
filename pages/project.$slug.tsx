import React from "react";
import { Link, useParams } from "react-router-dom";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./project.$slug.module.css";

export default function ProjectPage() {
  const { slug = "" } = useParams();
  const project = getPublishedProjects().find(p => p.slug === slug);
  if (!project) return <main className={styles.page}><header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><Link to="/" className={styles.back}>← BACK TO WORK</Link></header><div className={styles.message}>PROJECT NOT FOUND <Link to="/">RETURN HOME ↗</Link></div></main>;
  const gallery = [project.coverUrl, ...(project.gallery ?? [])].filter(Boolean);
  return <main className={styles.page}>
    <header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><Link to="/" className={styles.back}>← BACK TO WORK</Link></header>
    <article className={styles.content}>
      <span className={styles.eyebrow}>{project.category} / {project.year}</span>
      <h1>{project.titleEn}</h1>
      {project.titleAr && <h2 dir="rtl" style={{fontFamily:"Cairo",fontSize:"clamp(26px,4vw,48px)",fontWeight:600,margin:"0 0 24px"}}>{project.titleAr}</h2>}
      <p className={styles.description}>{project.descriptionEn}</p>
      {project.descriptionAr && <p className={styles.description} dir="rtl" style={{fontFamily:"Cairo"}}>{project.descriptionAr}</p>}
      <div className={styles.meta}><div><small>OVERVIEW</small><p>{project.descriptionEn}</p></div><div><small>SERVICES</small><p>{project.services || "—"}</p></div></div>
      <div className={styles.galleryHeading}><span>THE VISUALS</span><span>{String(gallery.length).padStart(2,"0")} FRAMES</span></div>
      <div className={styles.gallery}>{gallery.map((src,i)=><figure key={`${src}-${i}`}><img src={getAssetUrl(src)} alt={`${project.titleEn} — visual ${i+1}`} loading={i>2?"lazy":"eager"}/><figcaption>0{i+1} / {project.category}</figcaption></figure>)}</div>
      {!gallery.length&&<div className={styles.noGallery}>PROJECT VISUALS WILL BE ADDED SOON</div>}
      <div className={styles.next}><span>THANKS FOR LOOKING</span><Link to="/">EXPLORE MORE WORK ↗</Link></div>
    </article>
  </main>;
}