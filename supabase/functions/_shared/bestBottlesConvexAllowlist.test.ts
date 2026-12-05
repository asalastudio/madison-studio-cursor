import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  BEST_BOTTLES_CATALOG_QUERY_PATHS,
  BEST_BOTTLES_IMAGE_MUTATION_PATHS,
  bestBottlesConvexPathAllowed,
} from "./bestBottlesConvexAllowlist";

const INCIDENT_PATHS = [
  "debts:list",
  "invoices:list",
  "transactions:list",
  "parkingLot:list",
  "deliverables:list",
  "grace:list",
  "responseTemplates:createTemplate",
];

const CALL_SITES = [
  "src/integrations/convex/bestBottles.ts",
  "supabase/functions/_shared/bestBottlesRenderingContract.ts",
  "supabase/functions/push-shopify-product-images/index.ts",
  "supabase/functions/backfill-bestbottles-convex-images/index.ts",
  "supabase/functions/bestbottles-convex/index.ts",
];

describe("bestBottlesConvexAllowlist", () => {
  it("allows the catalog queries Madison already reads", () => {
    for (const path of BEST_BOTTLES_CATALOG_QUERY_PATHS) {
      assert.equal(bestBottlesConvexPathAllowed("query", path), true, path);
      assert.equal(bestBottlesConvexPathAllowed("mutation", path), false, path);
    }
  });

  it("allows only the image-sync mutation, and only as a mutation", () => {
    for (const path of BEST_BOTTLES_IMAGE_MUTATION_PATHS) {
      assert.equal(bestBottlesConvexPathAllowed("mutation", path), true, path);
      assert.equal(bestBottlesConvexPathAllowed("query", path), false, path);
    }
  });

  it("rejects the functions that hit the live Best Bottles deployment", () => {
    for (const path of INCIDENT_PATHS) {
      assert.equal(bestBottlesConvexPathAllowed("query", path), false, path);
      assert.equal(bestBottlesConvexPathAllowed("mutation", path), false, path);
    }
  });

  it("rejects lookalikes, mutations, and non-catalog modules", () => {
    for (const path of [
      "products:setImageUrl",
      "products:setGraceSku",
      "products:getBySku ",
      " products:getBySku",
      "products:getBySku\n",
      "products:getBySku:extra",
      "grace:askGrace",
      "grace:searchCatalog",
      "captureInbox:list",
      "clients:list",
      "",
      "products",
      "query",
    ]) {
      assert.equal(bestBottlesConvexPathAllowed("query", path), false, path);
      assert.equal(bestBottlesConvexPathAllowed("mutation", path), false, path);
    }
  });

  it("keeps Madison's Best Bottles callers on catalog paths and off the incident functions", () => {
    const productPath = /"(products:[a-z][A-Za-z0-9]*)"/g;
    const allowed = new Set<string>([
      ...BEST_BOTTLES_CATALOG_QUERY_PATHS,
      ...BEST_BOTTLES_IMAGE_MUTATION_PATHS,
    ]);
    for (const file of CALL_SITES) {
      const source = readFileSync(file, "utf8");
      const found = [...source.matchAll(productPath)].map((match) => match[1]);
      assert.ok(found.length > 0, `${file} should name at least one products path`);
      for (const path of found) {
        assert.equal(allowed.has(path), true, `${file} uses ${path}`);
      }
      for (const path of INCIDENT_PATHS) {
        assert.equal(source.includes(path), false, `${file} contains ${path}`);
      }
    }
  });
});
