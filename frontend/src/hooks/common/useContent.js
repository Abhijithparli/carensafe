import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSiteContent, readCachedContent } from "../../services/Store/storeService";
import { mergeContent } from "../../utils/content";
import { IS_EDITING, markContent } from "../../utils/siteEditor";

export const SITE_CONTENT_KEY = ["site_content"];

// Every edited section by key. Starts from the copy kept in this browser, so returning visitors never see a text change under them.
// Inside the website editor the editor page sends the content (with its unpublished changes) instead.
export const useSiteContent = () =>
  useQuery({
    queryKey: SITE_CONTENT_KEY,
    queryFn: getSiteContent,
    enabled: !IS_EDITING,
    initialData: IS_EDITING ? undefined : readCachedContent,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  });

export const contentKey = (page, section) => `${page.id}.${section}`;

const readSection = (page, name, saved) => {
  const { value } = page.sections[name];
  const content = mergeContent(value, saved);
  return IS_EDITING ? markContent(contentKey(page, name), value, content) : content;
};

/** Texts and pictures of one section, e.g. useContent(HOME, "hero"): the original from src/content + the admin's edits. */
export const useContent = (page, section) => {
  const saved = useSiteContent().data?.[contentKey(page, section)];
  return useMemo(() => readSection(page, section, saved), [page, section, saved]);
};

/** The same for all sections of a page: { hero: {...}, ... } */
export const usePageContent = (page) => {
  const saved = useSiteContent().data;
  return useMemo(
    () => Object.fromEntries(Object.keys(page.sections).map((name) => [name, readSection(page, name, saved?.[contentKey(page, name)])])),
    [page, saved]
  );
};
