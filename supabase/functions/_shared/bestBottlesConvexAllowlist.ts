/**
 * Paths Madison may send to the Best Bottles Convex deployment.
 *
 * `bestbottles-convex` used to forward any `{ path, args }` to `/api/query`.
 * These sets are the catalog reads the Studio client and product-truth
 * resolver already use, plus the one image-sync mutation the publish and
 * backfill functions already call by name. Anything else — including other
 * apps' functions and every other mutation — is rejected before fetch.
 */

export const BEST_BOTTLES_CATALOG_QUERY_PATHS = [
  "products:getByFamily",
  "products:getBySku",
  "products:getByWebsiteSku",
  "products:getCatalogGroups",
  "products:getCatalogProductIndexPage",
  "products:getCatalogProducts",
  "products:getProductGroup",
  "products:getProductGroupsByFamily",
  "products:listAll",
  "products:searchProducts",
] as const;

/** Image URL sync only. The public proxy never calls `/api/mutation`. */
export const BEST_BOTTLES_IMAGE_MUTATION_PATHS = [
  "products:setVariantImages",
] as const;

export type BestBottlesConvexEndpoint = "query" | "mutation";

const QUERY_PATHS = new Set<string>(BEST_BOTTLES_CATALOG_QUERY_PATHS);
const MUTATION_PATHS = new Set<string>(BEST_BOTTLES_IMAGE_MUTATION_PATHS);

export function bestBottlesConvexPathAllowed(
  endpoint: BestBottlesConvexEndpoint,
  path: string,
): boolean {
  if (endpoint === "query") return QUERY_PATHS.has(path);
  if (endpoint === "mutation") return MUTATION_PATHS.has(path);
  return false;
}
