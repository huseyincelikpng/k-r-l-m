import type { TableMap, TableName } from "@/lib/types";
import {
  seedCategories,
  seedCollections,
  seedCosts,
  seedImages,
  seedProducts,
  seedSupplierProducts,
  seedSuppliers,
  seedVariants,
} from "./seed-catalog";
import { seedJournal, seedLegal } from "./seed-editorial";
import { defaultSiteContent } from "@/lib/content";

export type SeedDb = { [K in TableName]: TableMap[K][] };

export function buildSeed(): SeedDb {
  return structuredClone({
    collections: seedCollections,
    categories: seedCategories,
    products: seedProducts,
    product_costs: seedCosts,
    product_variants: seedVariants,
    product_images: seedImages,
    suppliers: seedSuppliers,
    supplier_products: seedSupplierProducts,
    production_files: [],
    production_orders: [],
    orders: [],
    order_items: [],
    payments: [],
    shipments: [],
    returns: [],
    trade_requests: [],
    contact_requests: [],
    journal_posts: seedJournal,
    legal_documents: seedLegal,
    consent_records: [],
    newsletter_subscribers: [],
    audit_logs: [],
    favorites: [],
    profiles: [],
    addresses: [],
    site_settings: [{ key: "site", value: defaultSiteContent }],
  });
}
