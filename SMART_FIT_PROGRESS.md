# Smart Fit
Base main 2c1eaba. Isolated checkout to preserve the unversioned local site and ERP work. The active storefront uses assets/stock.json and stock-check.js, with language.js. Keep the disabled legacy sheet catalog disabled. Research only public listings and exact model evidence. MAP is not a store price. No runtime inference, database connection or personal data required.

## Catalog and matching, December 14, 2026

Production and checkout both listed 93 entries dated December 12. Splitting the set gives 94 unique model IDs including accessories. All 94 researched. 90 have sourced dimensions (95.7%), including nine curated records. Three held for conflicts (LDNTM545D, LF30S8210S, LRFXC2606S), one accessory without confirmed dimensions (LK60C). Of 128 model-document extracts, 19 models gained installation fields from linked manuals. 49 records have numeric requirements on three axes. This is not installation approval. Check power, service access, plumbing, wall swing, stacking kits and vent routing with the installer.

The browser joins on normalized model plus category. It loads specs only on demand. Missing fields stay unknown. Numeric zero is explicit and na is reserved for inapplicable fields. The half-inch threshold flags tight space, not a manufacturer clearance. Existing inventory browsing stays available. Locking filters Smart Fit recommendations and annotates the original listings. Share previews carry criteria and up to eight model IDs. They re-evaluate current listings and never save over local profiles. No live AI, private ERP fields, database credentials or customer addresses.

## Continuing work

Run from this checkout with Python 3.12, requests and pypdfium2. Run python tools/specs.py --new after stock changes or omit --new to recheck existing sources. Manufacturer HTML, linked PDF text, field evidence and failure logs stay under ~/.smart-fit-research. The 30-day response cache is keyed by URL. Archive this directory separately if migrating. Historical public catalog versions are in Git. Correct reviewed records in tools/reviewed.json using a full record keyed by exact normalized ID, with url and section. Automatic processing preserves reviewed entries and flags conflicts. Review any ambiguous PDF diagrams manually. For old models, staff can queue an array of objects with model, brand, type and optional approved productUrl in ~/.smart-fit-research/requests.json. Only the public catalog feeds the site. No customer-facing lookup server was provisioned. Unlisted shoppers can enter measurements or text the store.

Stock pushes trigger read-only GitHub Actions enrichment and produce an artifact for review. Review the diff before committing assets/specs.json. No permission expansion or automatic publication of unreviewed changes. A future ERP export may supply a public numeric salePrice. Until then price ranking and budget cannot be verified. Inventory availability is as recent as the latest published snapshot.

## Validation

Run node --test tools/fit.test.mjs, python -B tools/test_specs.py and node tools/fit.browser.cjs with Playwright on NODE_PATH and Chrome installed. BASE_URL may point to production. Tests cover exact models, cutouts, missing and zero data, fractions, inventory, delivery, profiles, reload, sharing, comparisons, FAQ, grading, stock search and category dialog. Browser matrix uses 390 px Spanish, 768 and 1440 px English in Chrome with reduced motion. No physical phone or external message sending tests. Keep CNAME and assets/stock.json unchanged.
