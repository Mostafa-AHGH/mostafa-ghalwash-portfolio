import type { PortfolioFile, ProjectRecord } from "./types";

export const REPOSITORY = {
  owner: "Mostafa-AHGH",
  name: "mostafa-ghalwash-portfolio",
  branch: "main",
  dataPath: "data/portfolio-projects.json",
};

const API = "https://api.github.com";
const API_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};

type GitHubContent = {
  sha: string;
  content: string;
  encoding: string;
};

function urlFor(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

async function request<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    headers: {
      ...API_HEADERS,
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof body.message === "string" ? body.message : `GitHub returned ${response.status}`;
    if (response.status === 401 || response.status === 403) {
      throw new Error(`GitHub rejected this token or its permissions. Check that it is active and has Contents: Read and write for this repository. (${detail})`);
    }
    if (response.status === 409 || response.status === 422) {
      throw new Error(`GitHub could not save this change. Refresh the project list and try again. (${detail})`);
    }
    throw new Error(detail);
  }
  return body as T;
}

function decodeBase64Utf8(value: string) {
  const binary = atob(value.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function encodeBase64Utf8(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

async function fileToBase64(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

const IMAGE_TYPES = {
  "image/jpeg": { extension: "jpg", matches: (bytes: Uint8Array) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  "image/png": { extension: "png", matches: (bytes: Uint8Array) => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a },
  "image/webp": { extension: "webp", matches: (bytes: Uint8Array) => String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP" },
  "image/gif": { extension: "gif", matches: (bytes: Uint8Array) => ["GIF87a", "GIF89a"].includes(String.fromCharCode(...bytes.slice(0, 6))) },
} as const;

async function validateImageFile(file: File): Promise<keyof typeof IMAGE_TYPES> {
  if (!file.size || file.size > 8 * 1024 * 1024) {
    throw new Error("Choose a non-empty image file that is 8 MB or smaller.");
  }
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const detected = (Object.keys(IMAGE_TYPES) as (keyof typeof IMAGE_TYPES)[])
    .find(type => IMAGE_TYPES[type].matches(header));
  if (!detected || (file.type && file.type !== detected)) {
    throw new Error("The selected file is not a valid JPG, PNG, WEBP or GIF image. Please choose the original image file.");
  }
  return detected;
}

async function validatePdfFile(file: File) {
  if (!file.size || file.size > 10 * 1024 * 1024) {
    throw new Error("The CV must be a non-empty PDF file that is 10 MB or smaller.");
  }
  const header = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (header !== "%PDF-") {
    throw new Error("The selected file does not contain a valid PDF signature.");
  }
}

export async function readPortfolio(token: string): Promise<{ projects: ProjectRecord[]; sha: string }> {
  const path = `/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/${urlFor(REPOSITORY.dataPath)}?ref=${REPOSITORY.branch}`;
  const file = await request<GitHubContent>(token, path);
  if (!file.content) throw new Error("The portfolio JSON is empty or larger than GitHub's inline file limit.");
  const parsed = JSON.parse(decodeBase64Utf8(file.content)) as PortfolioFile;
  if (!Array.isArray(parsed.projects)) throw new Error("The portfolio JSON does not contain a projects array.");
  return { projects: parsed.projects, sha: file.sha };
}

export async function writePortfolio(token: string, sha: string, projects: ProjectRecord[]) {
  const path = `/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/${urlFor(REPOSITORY.dataPath)}`;
  const content: PortfolioFile = {
    exportedFrom: "GitHub Portfolio Dashboard",
    updatedAt: new Date().toISOString(),
    projects,
  };
  const result = await request<{ content?: { sha?: string } }>(token, path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Update portfolio projects from dashboard",
      content: encodeBase64Utf8(JSON.stringify(content, null, 2) + "\n"),
      sha,
      branch: REPOSITORY.branch,
    }),
  });
  if (!result.content?.sha) throw new Error("GitHub saved the commit but did not return the updated file SHA.");
  return result.content.sha;
}

export async function uploadProjectImage(
  token: string,
  slug: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const imageType = await validateImageFile(file);
  const originalName = file.name.replace(/\\.[^.]*$/, "");
  const safeName = (originalName.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(-80) || "image") + `.${IMAGE_TYPES[imageType].extension}`;
  const unique = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;
  const safeSlug = slug.normalize("NFKD").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 64) || "new-project";
  const path = `public/projects/${safeSlug}/${unique}`;
  const url = `${API}/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/${urlFor(path)}`;
  const content = await fileToBase64(file);
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Accept", "application/vnd.github+json");
    xhr.setRequestHeader("X-GitHub-Api-Version", "2022-11-28");
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.upload.addEventListener("progress", event => {
      if (event.lengthComputable) onProgress?.(Math.min(99, Math.round(event.loaded / event.total * 100)));
    });
    xhr.addEventListener("load", () => {
      let body: { message?: string } = {};
      try { body = JSON.parse(xhr.responseText); } catch { /* handled below */ }
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(body.message || `GitHub returned ${xhr.status}`));
      }
    });
    xhr.addEventListener("error", () => reject(new Error("Network error while uploading image to GitHub.")));
    xhr.addEventListener("abort", () => reject(new Error("Image upload was cancelled.")));
    xhr.send(JSON.stringify({
      message: `Upload portfolio image: ${unique}`,
      content,
      branch: REPOSITORY.branch,
    }));
  });
  return `projects/${safeSlug}/${unique}`;
}

export async function uploadSiteAsset(
  token: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) throw new Error("Choose a PDF file for the CV.");
  await validatePdfFile(file);
  const originalName = file.name.replace(/\.pdf$/i, "");
  const safeName = (originalName.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(-64) || "Mostafa-CV") + ".pdf";
  const unique = `Mostafa-CV-${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;
  const path = `public/assets/${unique}`;
  const url = `${API}/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/${urlFor(path)}`;
  const content = await fileToBase64(file);
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Accept", "application/vnd.github+json");
    xhr.setRequestHeader("X-GitHub-Api-Version", "2022-11-28");
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.upload.addEventListener("progress", event => { if (event.lengthComputable) onProgress?.(Math.min(99, Math.round(event.loaded / event.total * 100))); });
    xhr.addEventListener("load", () => {
      let body: { message?: string } = {};
      try { body = JSON.parse(xhr.responseText); } catch { /* handled below */ }
      if (xhr.status >= 200 && xhr.status < 300) { onProgress?.(100); resolve(); }
      else reject(new Error(body.message || `GitHub returned ${xhr.status}`));
    });
    xhr.addEventListener("error", () => reject(new Error("Network error while uploading the CV to GitHub.")));
    xhr.addEventListener("abort", () => reject(new Error("CV upload was cancelled.")));
    xhr.send(JSON.stringify({ message: `Upload portfolio CV: ${safeName}`, content, branch: REPOSITORY.branch }));
  });
  return `assets/${unique}`;
}

export type SiteContent = Record<string, string>;

export async function readSiteContent(token: string): Promise<{ content: SiteContent; sha: string }> {
  const path = `/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/data/site-content.json?ref=${REPOSITORY.branch}`;
  const file = await request<GitHubContent>(token, path);
  if (!file.content) throw new Error("The site content file is empty or unavailable.");
  const content = JSON.parse(decodeBase64Utf8(file.content)) as SiteContent;
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    throw new Error("The site content file has an invalid format.");
  }
  return { content, sha: file.sha };
}

export async function writeSiteContent(token: string, sha: string, content: SiteContent) {
  const path = `/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/data/site-content.json`;
  const result = await request<{ content?: { sha?: string } }>(token, path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Update website text content from dashboard",
      content: encodeBase64Utf8(JSON.stringify(content, null, 2) + "\n"),
      sha,
      branch: REPOSITORY.branch,
    }),
  });
  if (!result.content?.sha) throw new Error("GitHub saved the content but did not return the updated file SHA.");
  return result.content.sha;
}

export async function checkRepositoryAccess(token: string) {
  await request(token, `/repos/${REPOSITORY.owner}/${REPOSITORY.name}`);
  return readPortfolio(token);
}

export async function readBrandingLogos(token: string): Promise<{ logos: string[]; sha: string }> {
  const path = `/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/data/branding-logos.json?ref=${REPOSITORY.branch}`;
  const file = await request<GitHubContent>(token, path);
  if (!file.content) throw new Error("The brand logos file is empty or unavailable.");
  const parsed = JSON.parse(decodeBase64Utf8(file.content)) as { logos?: unknown };
  if (!Array.isArray(parsed.logos) || !parsed.logos.every((logo) => typeof logo === "string")) {
    throw new Error("The brand logos file has an invalid format.");
  }
  return { logos: parsed.logos, sha: file.sha };
}

export async function writeBrandingLogos(token: string, sha: string, logos: string[]) {
  const path = `/repos/${REPOSITORY.owner}/${REPOSITORY.name}/contents/data/branding-logos.json`;
  const result = await request<{ content?: { sha?: string } }>(token, path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Update brand logo showcase from dashboard",
      content: encodeBase64Utf8(JSON.stringify({ logos }, null, 2) + "\n"),
      sha,
      branch: REPOSITORY.branch,
    }),
  });
  if (!result.content?.sha) throw new Error("GitHub saved the logos but did not return the updated file SHA.");
  return result.content.sha;
}
