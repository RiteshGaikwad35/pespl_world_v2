import { useData } from "./data";
import {
  getBlogPosts,
  getHomeData,
  getProduct,
  getSiteSettings,
  listProducts,
  listPublished,
  type PublishedTable,
} from "./public-data";

export const useSiteSettings = () => useData("site-settings", getSiteSettings);
export const useHomeData = () => useData("home", getHomeData);
export const useProducts = () => useData("products", listProducts);
export const useProduct = (slug: string) => useData(`product:${slug}`, () => getProduct(slug));
export const usePublished = (table: PublishedTable) =>
  useData(`published:${table}`, () => listPublished(table));
export const useBlogPosts = () => useData("blog-posts", getBlogPosts);
