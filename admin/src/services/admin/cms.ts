import { ApiError, apiRequest } from "@/lib/api-client";
import type {
  ContentRevision,
  AdsSettings,
  FooterSettings,
  HeaderSettings,
  HomepageSection,
  ManagedPage,
  MediaAsset,
  PaginatedResult,
  PublishStatus,
  SeoGlobalSettings,
} from "@/lib/domain/types";
import {
  DEFAULT_SEO_PAGES,
  DEFAULT_SEO_SITEMAP,
  type PageSeoRecord,
  type SeoSitemapSettings,
} from "@/lib/domain/seo-management";
import {
  demoFooter,
  demoHeader,
  demoHomepageSections,
  demoPages,
  demoRevisions,
  demoSeo,
} from "@/services/demo/seed";
import { cloneSeed } from "@/services/demo/delay";

type ContentItem<T> = {
  key: string;
  value: T;
  status: PublishStatus;
  updatedAt: string | null;
};
type ContentResponse<T> = { ok: true; data: { item: ContentItem<T> } };

async function getContent<T>(key: string): Promise<ContentItem<T>> {
  const response = await apiRequest<ContentResponse<T>>(`/admin/content/${encodeURIComponent(key)}`);
  return response.data.item;
}

async function saveContent<T>(key: string, value: T, status: PublishStatus): Promise<void> {
  await apiRequest(`/admin/content/${encodeURIComponent(key)}`, {
    method: "PUT",
    body: JSON.stringify({ value, status }),
  });
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

/* Homepage */
export async function getHomepage(): Promise<{ sections: HomepageSection[]; status: PublishStatus; updatedAt: string | null }> {
  try {
    const item = await getContent<{ sections: HomepageSection[] }>("homepage");
    return { sections: item.value.sections, status: item.status, updatedAt: item.updatedAt };
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return { sections: cloneSeed(demoHomepageSections), status: "DRAFT", updatedAt: null };
  }
}

export async function saveHomepage(sections: HomepageSection[], status: PublishStatus): Promise<void> {
  await saveContent("homepage", { sections: cloneSeed(sections) }, status);
}

/* Homepage ads */
export async function getAds(): Promise<AdsSettings> {
  try {
    const item = await getContent<Omit<AdsSettings, "status" | "updatedAt">>("ads");
    return { ...item.value, status: item.status, updatedAt: item.updatedAt };
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return { enabled: false, autoRotate: true, intervalSeconds: 5, items: [], status: "DRAFT", updatedAt: null };
  }
}

export async function saveAds(settings: Omit<AdsSettings, "status" | "updatedAt">, status: PublishStatus): Promise<void> {
  await saveContent("ads", settings, status);
}

/* Header */
export async function getHeader(): Promise<HeaderSettings> {
  try {
    const item = await getContent<HeaderSettings>("header");
    return { ...item.value, status: item.status };
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return { ...cloneSeed(demoHeader), status: "DRAFT" };
  }
}

export async function saveHeader(next: HeaderSettings, status: PublishStatus): Promise<void> {
  await saveContent("header", { ...cloneSeed(next), status }, status);
}

/* Footer */
export async function getFooter(): Promise<FooterSettings> {
  try {
    const item = await getContent<FooterSettings>("footer");
    return { ...item.value, status: item.status };
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return { ...cloneSeed(demoFooter), status: "DRAFT" };
  }
}

export async function saveFooter(next: FooterSettings, status: PublishStatus): Promise<void> {
  await saveContent("footer", { ...cloneSeed(next), status }, status);
}

/* Managed pages */
export async function listPages(): Promise<ManagedPage[]> {
  const response = await apiRequest<{
    ok: true;
    data: { items: Array<ContentItem<ManagedPage>> };
  }>("/admin/content?prefix=page%3A");
  if (!response.data.items.length) {
    return cloneSeed(demoPages).map((page) => ({ ...page, status: "DRAFT", updatedAt: null }));
  }
  return response.data.items.map((item) => ({ ...item.value, status: item.status, updatedAt: item.updatedAt }));
}

export async function getPage(key: string): Promise<ManagedPage | null> {
  try {
    const item = await getContent<ManagedPage>(`page:${key}`);
    return { ...item.value, status: item.status, updatedAt: item.updatedAt };
  } catch (error) {
    if (!isNotFound(error)) throw error;
    const page = demoPages.find((item) => item.key === key);
    return page ? { ...cloneSeed(page), status: "DRAFT", updatedAt: null } : null;
  }
}

export async function savePage(page: ManagedPage, status: PublishStatus): Promise<void> {
  await saveContent(`page:${page.key}`, { ...cloneSeed(page), status }, status);
}

export async function savePageCardImage(
  pageKey: string,
  sectionId: string,
  cardId: string,
  imageUrl: string,
): Promise<void> {
  await apiRequest(`/admin/content/${encodeURIComponent(`page:${pageKey}`)}/card-image`, {
    method: "PATCH",
    body: JSON.stringify({ sectionId, cardId, imageUrl }),
  });
}

export async function listRevisions(entityId: string): Promise<ContentRevision[]> {
  const key = entityId.startsWith("page:") ? entityId : `page:${entityId}`;
  try {
    const response = await apiRequest<{ ok: true; data: { items: ContentRevision[] } }>(
      `/admin/content/${encodeURIComponent(key)}/revisions`,
    );
    return response.data.items;
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return cloneSeed(demoRevisions).filter((revision) => revision.entityId === entityId);
  }
}

/* SEO */
export async function getSeoSettings(): Promise<SeoGlobalSettings> {
  try {
    const item = await getContent<SeoGlobalSettings>("seo");
    return item.value;
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return cloneSeed(demoSeo);
  }
}

export async function saveSeoSettings(next: SeoGlobalSettings): Promise<void> {
  await saveContent("seo", next, "PUBLISHED");
}

export async function getSeoPages(): Promise<PageSeoRecord[]> {
  try {
    const item = await getContent<PageSeoRecord[]>("seo-pages");
    return item.value;
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return cloneSeed(DEFAULT_SEO_PAGES);
  }
}

export async function saveSeoPages(pages: PageSeoRecord[]): Promise<void> {
  await saveContent("seo-pages", cloneSeed(pages), "PUBLISHED");
}

export async function getSeoSitemap(): Promise<SeoSitemapSettings> {
  try {
    const item = await getContent<SeoSitemapSettings>("seo-sitemap");
    return item.value;
  } catch (error) {
    if (!isNotFound(error)) throw error;
    return cloneSeed(DEFAULT_SEO_SITEMAP);
  }
}

export async function saveSeoSitemap(settings: SeoSitemapSettings): Promise<void> {
  await saveContent("seo-sitemap", cloneSeed(settings), "PUBLISHED");
}

/* Local image media */
export async function listMedia(params: { page: number; pageSize: number; search?: string }): Promise<PaginatedResult<MediaAsset>> {
  const query = new URLSearchParams({ page: String(params.page), limit: String(params.pageSize) });
  if (params.search?.trim()) query.set("q", params.search.trim());
  const response = await apiRequest<{
    ok: true;
    data: { items: MediaAsset[]; pagination: { page: number; limit: number; total: number } };
  }>(`/admin/media?${query}`);
  return {
    items: response.data.items,
    total: response.data.pagination.total,
    page: response.data.pagination.page,
    pageSize: response.data.pagination.limit,
  };
}

export async function uploadMedia(file: File): Promise<MediaAsset> {
  const response = await apiRequest<{ ok: true; data: { item: MediaAsset } }>("/admin/media", {
    method: "POST",
    headers: {
      "Content-Type": file.type,
      "X-File-Name": encodeURIComponent(file.name),
    },
    body: file,
  });
  return response.data.item;
}

export async function deleteMedia(id: string): Promise<void> {
  await apiRequest(`/admin/media/${encodeURIComponent(id)}`, { method: "DELETE" });
}

