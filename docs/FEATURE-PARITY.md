# Feature parity and safe adaptations

## One-tap categories and matched transfers - 2026-11-30

Both source trees now let a reviewer approve by tapping a category, with a short undo, and automatically pair and clear both sides of a transfer between the user's own accounts. Finance pairs rows its ingest already flags as transfers, keeps its existing private rule for issuer payments without a synced counterpart (they stay as spending until a matching card credit appears), holds a still-unpaired side in a "waiting" list for up to seven days and returns it to Review afterwards. Its category options come from this merchant's approved history, then recent usage.

BAS pairs Transfers-category rows and rows Plaid labels as transfers, using provider account references it now stores. A label alone still never recategorizes a row; only a matched pair is moved to Transfers. Chips use the adopter's most-used categories because BAS has no merchant memory. BAS has no waiting list: an unpaired side simply remains in Needs review. Undo uses the existing displayed-snapshot contract rather than a time window. No private data, account names, rules or fixtures were copied.

Validation: Finance 108 tests plus its synthetic four-width browser Review check and an isolated frontend build. BAS 108 tests, both browser suites, formatting and release-content checks. Physical-phone acceptance remains open.

## Approved Quick Review implementation - 2026-11-14

Both source trees implement the approved summary-first Review: one selected purchase, direct Approve, an editor with cancel/save/Save & approve, compact next purchases and explicit handling of failed status reads. Saving alone does not approve. The normal application setup needs no new secret, dependency or schema.

Finance preserves account and transfer editing, explicit refund links, category splitting, shared-expense recovery and confirmed rejection. Ordinary approval avoids an unnecessary metadata patch. Bulk confirmation now binds its displayed IDs so later arrivals cannot be silently included. BAS independently adapts the pattern inside Activity's Needs review view with source labels, signed amounts and categories. Its new authenticated review endpoint compares the displayed record atomically; changed/pending/removed records are rejected. All activity category changes no longer approve an unreviewed record.

The generic public counterpart to bounded confirmation is its required per-record snapshot, not a new bulk capability. BAS account selection, bulk/ignore-ledger operations and advanced split/refund/sharing adapters remain existing gaps, not synchronized features. Its demo process/database and screenshots are independent; no private history, identifiers, credentials, deployment files or Git metadata are copied.

Validation: 95 Finance tests, an isolated frontend build, four-width Review/sharing/failure checks and the existing 20 route/viewport/freshness checks. BAS passes 102 tests, independent four-width Review checks and its existing 20 page/viewport/auth/freshness checks. Public formatting, exact screenshot allowlist, release-content checks, Gitleaks and manual review accompany source publication. Release status: the personal Home/Review implementation is activated after owner authorization; BAS is a separate source release, not a hosted finance runtime. Physical-phone acceptance remains open. The targeted `follow-redirects` 1.16.3 patch is included independently in both lockfiles; BAS's production dependency audit now passes. See the current Quick Review implementation record linked from the design index.

## Earlier Quick Review design refinement - 2026-11-14

Both repositories contain an independently branded [working quick-review concept](design/quick-review.html), their own invented before/after captures and a [portable check script and scope record](design/QUICK-REVIEW.md). The summary leads with amount, merchant, category and account. Ordinary Approve advances the demo directly; Edit supports Save changes or Save & approve. Bulk and rejection retain confirmation, and linking/sharing remain explicit separate flows.

That earlier commit was design parity only; the approved source implementation is recorded above. At that point neither runtime Review implementation changed; public advanced split/refund/sharing gaps remain open. The generic fixtures contain no account history or provider identity. Each prototype passed four-width, edit/cancel/approval/cent/transfer/bulk/refund/rejection checks with zero HTTP requests or browser exceptions. No setup variables, production build, migration, provider call or deployment is introduced.

## Selected A daily overview implementation — 2026-11-14

The selected Home arrangement is now implemented in both source trees: compact period measures, review beside the monthly budget, cash planning and Goals before detailed activity/analytics, and named links to account/assistant tools. Existing navigation is preserved. This is Home presentation parity, not completion of the platform-wide screen plan.

Finance retains its liquid-cash-flow bridge, observed checking/freshness, targeted-category budget totals, existing no-pay plan/forecast, goal holds and wealth definitions. BAS independently adapts the same layout with its own net cash flow, income as the third metric, manual cash-plan form and individual investment values. It adds a read-only three-amount Goals summary and a focused Needs review activity view with explicit category confirmation. No connected balance or combined net worth is invented for BAS; existing advanced-provider, sharing and analytics gaps remain open.

Validation: 94 Finance tests plus an isolated frontend build; 99 BAS tests including goal-summary privacy/no-write assertions; 20 route/viewport checks per application plus same-fixture synthetic before/after captures. Public formatting, exact screenshot allowlist, release-content/credential checks, Gitleaks and manual source/image review accompany its separate source publication. No migration, new runtime dependency, provider/model call or production activation is part of this implementation. The previously recorded public dependency advisory was subsequently repaired by the targeted release patch recorded above.

## Whole-platform design exploration — 2026-11-14

Both repositories now contain three independently branded, invented-data Home concepts, desktop/phone comparison boards, a feature-by-feature [platform proposal](design/PLATFORM-OVERHAUL.md), evidence links to inspected Mobbin screens and a portable static capture command. BAS uses its own synthetic demo baseline and explicitly labels advanced concepts as planned. No financial runtime, schema, provider behavior, auth or deployment changes.

This is design-package parity only. BAS retains manual cash planning, Goals and saved history; connected balance automation, advanced wealth/analytics, richer transaction metadata and external sharing remain scoped gaps. The full platform plan is specified; only Home has rendered directions in this session. Existing September blanket Planned rows are flagged as historical rather than represented as the current source inventory.

Validation: 24 concept/viewport checks across the two repositories; isolated baseline captures; temporary frontend build; 98 public regression tests; syntax and execution checks for both static capture scripts; public formatting, exact screenshot allowlist, credential/Gitleaks scans and manual public source/image review. See [evidence and commands](design/PLATFORM-VALIDATION.md). An existing public dependency advisory remains documented; no runtime dependency change or runtime release is included. No new setup variables, migrations or paid provider calls are needed for this static package. Source branches do not constitute deployment or physical-phone acceptance.

## Reliability and evidence preservation — 2026-10-12

| Capability | Companion assessment | BAS implementation and remaining gap |
| --- | --- | --- |
| Latest selected period | Both interfaces need cancellation and protection from old results | Independent request guard, period loading/error panels, explicit retry, stale authorization protection and logout cancellation |
| Preserve provider evidence | Both adapters must distinguish missing data from valid zero | Preserve last-known investment value, currency and successful timestamp; mark it stale and reject malformed/duplicate account lists. BAS exposes account values, not position/activity analytics |
| Distinct provider transactions | Provider identity must take priority over content similarity | Existing provider-ID upserts retained; identical-content/replay regression added |
| Credential boundaries | Credentials and internal settings must stay outside assistant context | Existing aggregate-only assistant has no SQL tool or settings access; secret-exclusion tests retained. The companion hardens its separate tool architecture independently |
| Dependency maintenance | Each dependency tree needs its own compatible security repair | SDK pinned to 12.2.22 with Axios 1.20.0; zero known dependency vulnerabilities after the update. Companion dependencies are patched independently |
| Spending presentation | Complete category totals and period bounds are shared requirements | BAS uses complete budget/category lists and has no donut or mover widget requiring the companion's visualization repair |
| External split concurrency | Uncertain external actions must retain their original identity | Existing shared-expense adapter gap remains open. BAS has no corresponding external split state machine; a future adapter must use adopter-owned credentials, explicit confirmation and retry-safe identity |

Validation: 85 BAS tests pass, including provider replay, missing/foreign balances, valid zeroes and request cancellation. A separate synthetic browser process verifies delayed periods, stale authorization, logout cancellation, failure/retry and 20 page/viewport combinations at 320, 390, 768 and 1280px without page errors or document overflow. The companion independently validates its affected code with 83 tests and an isolated build. Public release checks cover formatting, allowed files, secret scanning and manual review; see [verification](VALIDATION.md) for commands and limits.

No private data, configuration, deployment artifacts or Git history is included. No new settings or schema migration is needed in BAS; demo remains credential-free. Existing Goals and encrypted assistant history remain available. The companion's broader accounting changes and populated-editor work are separate backlog, not synchronized features. BAS bank-balance/forecast, shared-expense and advanced analytics gaps remain open. Publication does not imply hosted deployment, live-provider acceptance or physical-phone validation.

Reviewed 2026-09-11. These repositories share a product direction, not identical code. “Available” describes source capability; it does not prove live-provider or device acceptance.

| Capability | Personal app | Public starter | Status / next action |
|---|---|---|---|
| Emerald/slate mobile styling | Existing system with light/auto/dark modes | Matching dark tokens, cards, controls, phone screenshots | Dark visual language aligned; public light/auto modes remain a gap |
| Budget and transaction review | Rich categorization and approval workflow | Configurable categories, monthly budgets, manual entry, review | Available with different scope; preserve totals in future ports |
| Plaid | Personal ingestion and reconciliation | Configurable adapter and synthetic demo | Basic capability available; advanced reconciliation remains a gap |
| SnapTrade | Wealth, holdings, account activity | Configurable connection and holdings adapter | Basic capability available; private analytics not yet generalized |
| AI / chatbot | Richer personal analytics tools | Read-only summaries, optional local Ollama | Available with reduced data scope; no private prompts or context copied |
| Goywise / shared expenses | OAuth, prepare/commit, stable purchase identity and Review UI | Not implemented | Existing parity gap: next adapter port must use adopter-owned OAuth, fictional participants, integer cents, explicit commit and retry-safe action identity |
| Home-screen app | Mobile web UI | Manifest, icons, iPhone/Android setup instructions | Public install metadata available; secure remote hosting and physical-phone validation remain separate gates |
| UI redesign | Detailed synthetic preview: 19 screens, 66 feature contracts and 12 chart contracts | Same generic preview and specification | Design parity only; runtime implementation remains pending |
| Saved AI conversations | Browser-local demo plus authenticated server-history design | Same generic demo and provider-neutral persistence design | Production persistence not implemented in either runtime by this design update |

## Per-change record

For each future feature, record: user-visible behavior; private implementation; public generic implementation; privacy adaptation; tests in each repo; setup/docs updates; release status. Link only public artifacts in this public document. Keep private implementation paths and commit details in private notes.

## Validation for this styling/workflow update

Public release checks cover formatting, tests, allowed files, and credential-pattern detection. Screenshots must be reviewed manually and captured only from the synthetic demo. Existing integration tests use mocks; they do not establish provider acceptance. The initial parity gaps above are explicit backlog, not completed features.

## Overhaul execution plan

The [implementation plan](design/IMPLEMENTATION-PLAN.md) schedules M0–M6 with an early shell/Home/history trial and a complete-overhaul checkpoint. Both runtimes remain unmodified by this planning update. Each milestone must carry its generic counterpart, tests, setup changes and explicit gaps.

## BAS public identity and mobile presentation

Public project renamed **BAS — Budget Automation Studio**, with an original fish mark, matching home-screen icons, updated mobile runtime typography/navigation/summary cards and refreshed synthetic screenshots. The personal app keeps its Finance name and the shared emerald/slate design direction. Product naming is intentionally different; advanced overhaul/history milestones remain planned.

## Private mobile UI release — 2026-09-11

Private runtime now implements the five-destination shell, More directory, analytics tab links, the updated real-data cash-flow card and a native modal AI panel with visual-viewport sizing, focus return and no automatic keyboard opening. Existing financial pages/charts and backend calculations remain in place. This is the first UI release, not completion of all 66 overhaul contracts or durable server history.

BAS already has the matching card/typography/five-tab mobile presentation for its smaller feature set. Its dedicated chat page now responds to keyboard viewport changes without stealing focus. Private analytics shortcuts have no BAS counterpart until the documented analytics backlog is implemented. Native modal versus dedicated chat page is an intentional architectural difference. Physical-phone keyboard acceptance and server history remain open in both projects.

## Compact Home header — 2026-09-12

Both runtime Home screens omit the introductory marketing text and start with period selection and the financial summary. A visually hidden Home heading preserves accessibility. Other pages and financial calculations are unchanged. This presentation-only change needs no setup changes or data migration. Validation: production frontend build, mobile browser layout checks, and the public formatting, test and release checks.

## Saved assistant history — 2026-09-12

Both runtimes now save encrypted server conversations, show a paginated history library and support New chat, rename, pin, archive/restore and confirmed deletion. Accepted questions and generation status survive navigation; restarts mark unfinished work interrupted without automatic replay. Idempotency, revision conflicts, ownership, failed generation and late results after deletion have isolated regression coverage. Browser checks cover saved replies after reload and a 390px mobile layout.

The private app uses a separate chat database and verified owner identity with bounded recent model context. BAS uses its local workspace database and password session, with its existing aggregate-only adapter: saved older messages are not model context. Synthetic demo startup retains its encryption key across restarts. No provider integrations or financial calculations are copied between projects. See [setup and recovery](CHAT-HISTORY.md).

This closes basic durable-history parity, not all of M2: search, scheduled retention, legacy browser-history import, conversation URLs, multi-process leases and key rotation tooling remain planned. Existing browser-only conversations are not retroactively recovered. Physical-phone acceptance remains open. Validation: private regression suite and isolated frontend build; public tests, formatting, release allowlist, secret scan and manual public-source review. Private production activation is recorded separately; public publication is a source release.

## Fish bookmark and home-screen icon — 2026-09-12

Both apps now use the existing BAS fish artwork for browser bookmarks and installed home-screen shortcuts, with SVG/PNG favicons, a 180px Apple touch icon, and 192px/512px manifest icons. The personal app retains its Finance display name. Private icon URLs are versioned so the new artwork is fetched; BAS already used these fish assets and gains a PNG favicon fallback. Only approved public artwork was reused. Validation covers the production build, icon dimensions/byte identity and served HTML/manifest/icon references. Actual phone icon refresh still depends on the device; recreate an existing shortcut if it retains the old artwork.

## Opaque home-screen icon correction — 2026-09-12

Both apps now render home-screen PNGs from a square fish SVG with an opaque dark background. The former transparent rounded corners could appear white when the phone applied its own icon mask. The phone now supplies the corner shape; versioned icon and manifest URLs request fresh artwork. Validation checks exact sizes, absence of PNG alpha, dark edge pixels, public asset routes and deployed private icon bytes. Existing iPhone shortcuts may need to be recreated to replace their cached icon.

## Cloud AI setup — 2026-09-12

BAS now supports OpenAI, Anthropic and Google Gemini with a server-side API key and default model, alongside local Ollama and deterministic summaries. `npm run setup:ai` provides a hidden-key terminal prompt and preserves existing authentication, vault and financial-provider settings. Connect shows the configured provider/model; saved replies retain their original provider label. Safe errors distinguish access, quota, model and connectivity failures. No automatic retries or background model calls are introduced.

The private app already has an Anthropic API-key integration; its setup is now documented explicitly. Shared capability: cloud AI authenticated by an operator-supplied server key and durable chat history. Intentional architecture difference: private chat retains its existing read-only tools and recent conversation context; public chat receives only the new question and allowlisted monthly aggregates. Private three-provider selection remains absent because switching its tool-enabled agent requires separate adapter/tool-contract validation; this entry does not claim interchangeable-provider parity. The generic public setup is fully implemented without copying private settings, prompts, data or deployment files.

Validation: 59 public tests pass, including mocked cloud request/response contracts, no-network demo mode, secret exclusion, saved cloud replies/errors and configuration-file preservation. The hidden-key wizard and 390px mobile cloud chat were checked using synthetic settings and a mocked adapter. Formatting, release allowlist, secret scanning and manual public diff review passed before publication. Private changes are documentation and a blank environment example, checked against its existing key loader; no private runtime/provider change or production deployment is needed. Cloud account/billing acceptance requires the adopter's own credentials and is not established by mocks.

## Purchase goals and long-term funds — 2026-09-16

Both runtimes now implement the approved mobile Goals interface: separate purchase/wishlist and long-term views, target/date/link/notes, funding order, individual monthly contributions within a combined limit, manual reservations, release/reassignment, completion/archive/restore, and an audit history. Source capability is implemented; production activation is a separate step.

Both use a generic integer-cent reservation ledger with atomic and idempotent commands, revision conflicts, explicit protected bills/buffer, freshness checks, full-or-wait monthly allocations, a goal/month retry identity, and no historical catch-up burst. Recording a purchase preserves a cash payment hold until explicit settlement; transaction links never create a second expense. Provider changes remain visible for review. Actual income, spending, balances, and net worth remain unchanged by virtual saving.

Privacy adaptation: the portable core and UI contain no private fixtures or provider configuration. BAS uses adopter-confirmed cash observations because its transaction adapter does not provide cash balances or account payment types. Finance offers its existing depository balance feed and subtracts primary-checking reservations from its paycheck scenarios. BAS does not claim that private forecast capability; adding its own cash-provider adapter or paycheck forecasting remains an explicit gap. Both support manual observations and the same reservation rules.

Setup and limits are in [Goals](GOALS.md): one backing cash source, monthly day 1–28/time zone, 36-hour cash freshness, 35-day protected-money review, optional automatic processing while the server runs, payment-hold confirmation, and explicit refunds/correction limitations. Fresh installs have no goal amounts, monthly cap, or automatic allocation enabled; demo fixtures are invented and automatic saving is off.

Validation: Finance passes 63 regression tests, including its cash/transaction adapter, plus a production frontend build into an isolated temporary directory. BAS passes 82 tests, including authenticated session/origin/HTTP checks. Both interfaces pass synthetic browser checks at 320, 390, 768 and 1280 pixels with no horizontal overflow or page errors; dark-mode screenshots were reviewed. Purchase holds survive reload. A simulated read failure after a successful save confirms the UI retries the exact command without duplication. Public formatting, release allowlist/credential scanning of all 78 staged files, and manual review of the added source, documentation and invented fixtures pass. No screenshots or private runtime data are included in the release. Physical-phone and live-bank acceptance are not established by these checks.

Publication: the validated Goals counterpart is released on the BAS main branch. This is a source release for adopter-owned instances, not a hosted BAS deployment. The personal companion records its own production activation separately; no personal deployment files, credentials or runtime data are included here.

## Income uncertainty and daily financial checks — 2026-10-17

Implemented the shared cash-planning capability: no extrapolated payroll in the baseline, finite confirmed-income events, integer-cent projections, bills due today, same-day timing risk, 7/14/30-day bill totals, explicit reserves, missing/stale-cash states and no allocation recommendation when obligation coverage is incomplete. Hypothetical income never alters transactions or establishes continued employment income.

Finance uses its existing checking feed, recurring estimates, card balances and goal reservations, plus a read-only daily report and an in-thread daily follow-up after existing ingestion. BAS uses an authenticated read-only preview with adopter-confirmed cash, dated bills and one-off income. BAS also has a read-only daily CLI and an explicit opt-in cached Plaid sync command with overlap/cursor safeguards; the adopter owns the scheduler and credentials. The private provider mapping, historical financial data, infrastructure and automation prompt were not copied.

Remaining adaptation gap: BAS has no automatic bank-balance feed or recurring-bill classifier. Its manual input path implements the same planning rules without claiming automatic data-discovery parity. Both projections are partial; bill coverage, actual due dates, bank holds, ongoing transfers and provider freshness require review. The existing broader analytics gaps remain open.

Validation: private 94 tests, isolated frontend build, read-only live monitor receipt verification and synthetic mobile browser checks; public 95 tests including daily CLI setup, cached provider sync, cursor concurrency, authentication/origin checks and no-write preview behavior. Both browser suites cover 320/390/768/1280px widths. Public formatting, release allowlist, credential-pattern scan and manual source review passed. No private financial screenshot is included. Production activation, source publication and physical-phone acceptance remain separate.

Publication: the cash-planning and daily-check implementation is released in BAS source with successful CI, formatting, allowlist/credential checks and manual review of every changed public file. No private data or screenshots were included. The companion runtime's deployment is tracked separately; this BAS release does not activate hosting or install a scheduler for adopters.

## BAS brand foundation — 2026-10-27

The public project now has a portable static product page, visual brand guide, SVG lockup/social master and refreshed login/compact wordmark. The original fish, install icons, system fonts and emerald/slate tokens are retained. All illustrative figures are newly invented. The static page explains optional provider/AI boundaries and links to the public source, Vital, Zorofin and the company review preview.

Counterpart assessment: the personal companion retains its Finance identity. This is a public-only naming, marketing and brand-asset change; no private runtime, database, financial behavior or live service is changed. Existing shared visual conventions already match. No functional feature is marked synchronized by this work. Broader analytics/integration gaps remain as recorded above.

Validation and publication evidence are recorded in `VALIDATION.md`. Publishing a feature branch is source review, not a hosted BAS launch, live-provider acceptance or physical-phone validation.

## Applied BAS presentation — 2026-10-27

The BAS identity is now applied to the app entrance and component hierarchy, with a wider Activity search control and a real-screen product tour captured from a separate synthetic demo. A portable, exact-file static build and guarded Cloudflare preview workflow serve only marketing assets, never the finance runtime or data.

Counterpart assessment: the private companion keeps its own identity and already uses its separate responsive shell and search experience. This is a BAS-specific presentation/release workflow, not a new accounting or provider capability. No private runtime or service changes are needed; the counterpart record is updated separately. Broader feature gaps remain open. See VALIDATION for source, browser and publishing evidence.
