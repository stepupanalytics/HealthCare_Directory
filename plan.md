## Feature 1: Data ingestion (Apify → DB)

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/internal/ingest` | Body `{ datasetId, city, searchQuery }`, shared-secret header. Starts an import job and returns `202` |
| GET | `/api/admin/imports` | List import runs with created / updated / skipped / failed counts |
| GET | `/api/admin/imports/:id` | One run, with its failed and skipped records and their reasons |

**CLI:** `npm run ingest -w @healthcare/backend -- <file.json | --dataset id>`

**Frontend pages**
| URL | What |
|---|---|
| `/admin/imports` | Table of import runs |
| `/admin/imports/[id]` | Records of one run, filterable by result |

**DB:**
- Uses `data_imports` and `imported_records`.
- Upserts `clinics` on `google_place_id` and rewrites `clinic_service_types`.
- Add to `clinics`: `google_rating`, `google_reviews_count`, `google_rating_dist`, `phone_e164`, `last_scraped_at`.

**Done when:** all 5 cities are imported, and running the same file again changes nothing.

---

## Feature 2: Cities

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/cities` | All cities with clinic count |
| GET | `/api/cities/:slug` | City stats (clinic count, average score, % open Saturday), top clinics, neighbourhoods |

**Frontend pages**
| URL | What |
|---|---|
| `/tandarts/[city]` | City page (ISR): top clinics, map, neighbourhood links, stats, FAQ |

**DB:** new `cities` table (`slug`, `name`, `province`, `center`, `clinic_count`) and `clinics.city_id`.

**Done when:** `/tandarts/amsterdam` renders real clinics.

---

## Feature 3: Specialties (service types)

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/service-types` | All specialties, NL + EN names |

**Frontend pages**
| URL | What |
|---|---|
| `/tandarts/[city]/[service]` | City + specialty page, e.g. `/tandarts/utrecht/orthodontist` |

**DB:** `service_types`, `clinic_service_types` (already exist).

**Done when:** each city × specialty page lists only matching clinics.

---

## Feature 4: Ranking score

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/admin/scores/recompute` | Recompute all scores. This also runs automatically after every import |

**Frontend pages**
| URL | What |
|---|---|
| `/hoe-wij-ranken` | Explains the formula, the data sources and the last update date |

**DB:** `clinic_rankings.score` and `score_details`, which holds the breakdown.

**Formula:** `bayes = v/(v+m)·R + m/(v+m)·C`, with m = 25. V1 score = 90% Bayesian rating + 10% profile completeness.

**Done when:** a 5.0 clinic with 3 reviews ranks below a 4.7 clinic with 600.

---

## Feature 5: Search + filters + map

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/clinics/search` | Query params: `q, lat, lng, radius, city, service, openNow, openSat, openEvening, minRating, wheelchair, newPatients, sort (best/distance/rating/reviews), page` |
| GET | `/api/suggest?q=` | Autocomplete: cities, postcodes, clinic names |

**Frontend pages**
| URL | What |
|---|---|
| `/` | Home: search bar (treatment + city/postcode + "near me"), popular cities, popular treatments |
| `/zoeken?...` | Results: list + MapLibre map, filters, sort, pagination. All state is kept in the URL |

**DB:** `clinics` (GIST index on location, trigram index on name), `opening_hours` JSONB for open-now in the Europe/Amsterdam timezone.

**Done when:** "within 5 km, open Saturday, ≥ 4.5, wheelchair" returns correct results in under 300 ms.

---

## Feature 6: Clinic profile

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/clinics/:slug` | Clinic, specialties, hours, accessibility, owner info, score breakdown, 4 nearby clinics |

**Frontend pages**
| URL | What |
|---|---|
| `/tandarts/[city]/[clinic-slug]` | Profile (ISR) with these sections: photo, score + breakdown, rating histogram, hours + open now, map + directions, call / website / booking buttons, accessibility, owner info, nearby clinics, "see reviews on Google", "Is this your clinic?" |

**DB:** `clinics`, `clinic_rankings`, `clinic_profiles`.

**Done when:** every active clinic has a working profile page with JSON-LD `Dentist`.

---

## Feature 7: Enquiry form

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/inquiries` | `{ clinicId, serviceTypeId?, name, email, phone?, message, consent }`. Sends an email to the clinic and a confirmation to the patient |
| GET | `/api/admin/inquiries` | All enquiries with email status |

**Frontend pages**
| URL | What |
|---|---|
| `/tandarts/[city]/[clinic-slug]` (section) | "Request an appointment" form |
| `/admin/inquiries` | Enquiry list |

**DB:** `inquiries` (exists). `email_status = no_clinic_email` when the clinic has no email.

**Done when:** a submitted form reaches the clinic's inbox, and the endpoint is rate-limited and protected by a captcha.

---

## Feature 8: Report incorrect info

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/reports` | `{ clinicId, field, message, email? }` |
| GET | `/api/admin/reports` | Report list |
| PATCH | `/api/admin/reports/:id` | Mark as resolved |

**Frontend pages**
| URL | What |
|---|---|
| `/tandarts/[city]/[clinic-slug]` (modal) | "Report incorrect info" button |
| `/admin/reports` | Report queue |

**DB:** new `reports` table.

**Done when:** a report shows up in admin and can be resolved.

---

## Feature 9: Compare clinics

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/clinics/compare?ids=a,b,c` | Up to 3 clinics side by side |

**Frontend pages**
| URL | What |
|---|---|
| `/vergelijken?ids=a,b,c` | Comparison table: score, rating, reviews, hours, specialties, accessibility |

**Done when:** you can add clinics to compare from search and the profile, and the table renders.

---

## Feature 10: Saved clinics

**APIs:** none (localStorage).

**Frontend pages**
| URL | What |
|---|---|
| `/opgeslagen` | Saved clinics, with a heart button on cards and profiles |

**Done when:** saved clinics survive a page reload.

---

## Feature 11: Emergency dentists

**APIs:** reuses `/api/clinics/search?city=&openNow=true&service=spoedtandarts`.

**Frontend pages**
| URL | What |
|---|---|
| `/spoedtandarts/[city]` | Clinics open now or at the weekend, or with an emergency service, in a phone-first layout |

**Done when:** the page shows clinics open right now, with a call button.

---

## Feature 12: Auth (super admin + clinic owners)

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Business admin sign-up |
| POST | `/api/auth/verify-email` | Email verification code |
| POST | `/api/auth/login` | Sets an httpOnly session cookie |
| POST | `/api/auth/logout` | |
| GET | `/api/auth/me` | Current user + role |
| POST | `/api/auth/forgot-password` / `/api/auth/reset-password` | |

**Frontend pages**
| URL | What |
|---|---|
| `/inloggen` | Login |
| `/registreren` | Sign-up |
| `/wachtwoord-vergeten` | Password reset |
| `/admin/login` | Super admin login |

**DB:** `super_admins`, `business_admins` (exist), plus a new `sessions` table.

**Done when:** each role can only reach its own routes.

---

## Feature 13: Claim your listing

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/claims` | `{ clinicId, message }` (logged-in business admin) |
| GET | `/api/claims/mine` | My claims and their status |
| GET | `/api/admin/claims` | Pending claims |
| POST | `/api/admin/claims/:id/approve` | Approve. Writes `clinic_access_history` |
| POST | `/api/admin/claims/:id/reject` | Reject |
| POST | `/api/admin/clinics/:id/revoke-access` | Remove an owner |

**Frontend pages**
| URL | What |
|---|---|
| `/voor-praktijken` | Pitch page for clinics + claim CTA |
| `/voor-praktijken/claim/[clinic-slug]` | Claim form |
| `/admin/claims` | Approval queue |

**DB:** `clinic_claims`, `clinic_access_history` (exist).

**Done when:** a claim goes from pending to approved, and the owner then sees the clinic in their dashboard.

---

## Feature 14: Owner dashboard (light)

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/owner/clinics` | Clinics I manage |
| GET | `/api/owner/clinics/:id` | Clinic + profile |
| PATCH | `/api/owner/clinics/:id/profile` | Accepts new patients, languages, insurers, emergency service, description, price note |
| GET | `/api/owner/clinics/:id/inquiries` | Enquiries for my clinic |

**Frontend pages**
| URL | What |
|---|---|
| `/dashboard` | My clinics |
| `/dashboard/[clinicId]` | Edit profile |
| `/dashboard/[clinicId]/aanvragen` | Enquiries |

**DB:** new `clinic_profiles` table. Owner data is never overwritten by an import.

**Done when:** an owner's edit appears on the public profile right away (via revalidation).

---

## Feature 15: Admin: clinic management + duplicates

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/clinics` | Search, filter by city or status |
| PATCH | `/api/admin/clinics/:id` | Edit fields, change status (active / hidden / closed) |
| GET | `/api/admin/duplicates` | Pairs within 30 m with name similarity > 0.6 |
| POST | `/api/admin/duplicates/merge` | `{ keepId, removeId }` |

**Frontend pages**
| URL | What |
|---|---|
| `/admin` | Overview (counts, latest imports, pending claims) |
| `/admin/clinics` | Clinic list |
| `/admin/clinics/[id]` | Edit clinic |
| `/admin/duplicates` | Merge queue |

**Done when:** an admin can hide, edit or merge a clinic, and the public site updates.

---

## Feature 16: Clinic images

**APIs:** an internal job only, run after each import. It copies the cover photo + up to 5 photos to Cloudflare R2.

**Frontend pages:** shown on the profile and on cards (Next/Image).

**DB:** new `clinic_images` table (`clinic_id`, `source_url`, `stored_url`, `position`).

**Done when:** no page loads images from Google URLs.

---

## Feature 17: SEO + i18n

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/revalidate` (Next.js route) | Secret-protected; called after an import or owner edit with tags such as `city:amsterdam` |

**Frontend pages / files**
| URL | What |
|---|---|
| `/sitemap.xml` | All cities, city × specialty pages, clinics |
| `/robots.txt` | |
| `/en/...` | English version of every public page (next-intl) |
| OG images | Per city and per clinic |

Every page also gets JSON-LD (`Dentist`, `ItemList`), hreflang tags and a canonical URL.

**Done when:** Lighthouse SEO ≥ 95 on city and profile pages.

---

## Feature 18: Legal + static pages

**APIs**
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/contact` | Contact and removal requests |

**Frontend pages**
| URL | What |
|---|---|
| `/privacy` | GDPR privacy policy |
| `/voorwaarden` | Terms |
| `/contact` | Contact + "remove my listing" form |
| `/over-ons` | About |

**Done when:** all pages are live before launch, with a cookie notice.

---

## Build order and dates

| Dates | Features |
|---|---|
| 5 – 8 Dec | 1 Ingestion, 2 Cities, 3 Specialties, 4 Ranking |
| 8 – 13 Dec | 5 Search, 6 Clinic profile |
| 14 – 20 Dec | 7 Enquiry, 8 Report, 9 Compare, 10 Saved, 11 Emergency, 17 SEO + i18n |
| 21 – 27 Dec | 12 Auth, 13 Claim, 14 Owner dashboard, 15 Admin, 16 Images, 18 Legal. **Feature freeze 27 Dec** |
| 28 – 31 Dec | Production deploy, final import, Search Console, go live |

**If late, cut in this order:** 9 Compare → 14 Owner dashboard → 11 Emergency → English translation.
