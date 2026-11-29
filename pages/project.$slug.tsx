import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MasonryPhotoAlbum } from "react-photo-album";
import "react-photo-album/masonry.css";
import { getPublishedProjects, getAssetUrl } from "../app/data";
import styles from "./project.$slug.module.css";

const galleryColumns = (width: number) => width < 560 ? 2 : 3;

export default function ProjectPage() {
  const { slug = "" } = useParams();
  const project = getPublishedProjects().find(p => p.slug === slug);
  const gallery = project?.gallery ?? [];
  const [dimensions, setDimensions] = useState<Record<string, { width: number; height: number }>>({});
  const photos = useMemo(() => gallery.map((src, index) => {
    const url = getAssetUrl(src);
    const size = dimensions[url];
    return {
      src: url,
      key: `${index}-${src}`,
      alt: `${project?.titleEn ?? "Project"} — visual ${index + 1}`,
      width: size?.width ?? 4,
      height: size?.height ?? 3,
    };
  }), [gallery, dimensions, project?.titleEn]);

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    const src = image.getAttribute("src") || image.currentSrc || image.src;
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!src || !width || !height) return;
    setDimensions(current => {
      if (current[src]?.width === width && current[src]?.height === height) return current;
      return { ...current, [src]: { width, height } };
    });
  };

  if (!project) return <main className={styles.page}><header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><Link to="/" className={styles.back}>← BACK TO WORK</Link></header><div className={styles.message}>PROJECT NOT FOUND <Link to="/">RETURN HOME ↗</Link></div></main>;

  return <main className={styles.page}>
    <header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><Link to="/" className={styles.back}>← BACK TO WORK</Link></header>
    <article className={styles.content}>
      <span className={styles.eyebrow}>{project.category} / {project.year}</span>
      <h1>{project.titleEn}</h1>
      {project.titleAr && <h2 dir="rtl" style={{fontFamily:"Cairo",fontSize:"clamp(26px,4vw,48px)",fontWeight:600,margin:"0 0 24px"}}>{project.titleAr}</h2>}
      {project.descriptionAr && <p className={styles.description} dir="rtl" style={{fontFamily:"Cairo"}}>{project.descriptionAr}</p>}
      <div className={styles.meta}><div><small>OVERVIEW</small><p>{project.descriptionEn}</p></div><div><small>SERVICES</small><p>{project.services || "—"}</p></div></div>
      <div className={styles.galleryHeading}><span>THE VISUALS</span><span>{String(gallery.length).padStart(2,"0")} FRAMES</span></div>
      {gallery.length > 0
        ? <div className={styles.gallery}><MasonryPhotoAlbum photos={photos} columns={galleryColumns} spacing={14} componentsProps={{image:{className:styles.galleryImage,onLoad:handleImageLoad,loading:"lazy",decoding:"async"}}}/></div>
        : <div className={styles.noGallery}>PROJECT VISUALS WILL BE ADDED SOON</div>}
      <div className={styles.next}><span>THANKS FOR LOOKING</span><Link to="/">EXPLORE MORE WORK ↗</Link></div>
    </article>
  </main>;
}
