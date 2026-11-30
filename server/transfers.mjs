// Pair both legs of a transfer between an adopter's own accounts (a card
// payment from checking, a move to savings) and mark both reviewed. Pairing
// requires two posted Transfers-category rows from different provider
// accounts with exactly opposite integer-cent amounts and the nearest date
// within five days. Ties across accounts stay unpaired for manual review.
// Candidates are Transfers-category rows or rows the provider labelled as a
// transfer. A label alone is not proof: only a matched pair is recategorized.

const DAY = 86400000;
const gap = (a, b) =>
  Math.abs(Math.round((Date.parse(a) - Date.parse(b)) / DAY));

export function initTransfers(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS transfer_pairs (
    id INTEGER PRIMARY KEY,
    out_id TEXT NOT NULL UNIQUE REFERENCES transactions(id) ON DELETE CASCADE,
    in_id TEXT NOT NULL UNIQUE REFERENCES transactions(id) ON DELETE CASCADE,
    day_offset INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','dismissed')),
    auto_cleared_at TEXT,
    created_at TEXT NOT NULL
  )`);
  const columns = db.prepare("PRAGMA table_info(transactions)").all();
  if (!columns.some((column) => column.name === "account_ref"))
    db.exec("ALTER TABLE transactions ADD COLUMN account_ref TEXT");
  if (!columns.some((column) => column.name === "transfer_hint"))
    db.exec(
      "ALTER TABLE transactions ADD COLUMN transfer_hint INTEGER NOT NULL DEFAULT 0",
    );
}

export function reconcileTransfers(
  store,
  { maxDayGap = 5, now = new Date() } = {},
) {
  const { db } = store;
  const since = new Date(now.getTime() - 60 * DAY).toISOString().slice(0, 10);
  return store.atomic(() => {
    const reopened = [];
    const existing = db
      .prepare(
        `SELECT p.id,p.auto_cleared_at,o.id out_id,o.amount_cents out_cents,o.date out_date,o.account_ref out_account,o.removed out_removed,o.pending out_pending,o.category_id out_category,
          i.id in_id,i.amount_cents in_cents,i.date in_date,i.account_ref in_account,i.removed in_removed,i.pending in_pending,i.category_id in_category
        FROM transfer_pairs p JOIN transactions o ON o.id=p.out_id JOIN transactions i ON i.id=p.in_id WHERE p.status='active'`,
      )
      .all();
    const kind = (id) =>
      db.prepare("SELECT kind FROM categories WHERE id=?").get(id)?.kind;
    for (const row of existing) {
      const valid =
        !row.out_removed &&
        !row.in_removed &&
        !row.out_pending &&
        !row.in_pending &&
        row.out_cents > 0 &&
        row.in_cents === -row.out_cents &&
        row.out_account &&
        row.in_account &&
        row.out_account !== row.in_account &&
        kind(row.out_category) === "transfer" &&
        kind(row.in_category) === "transfer" &&
        gap(row.out_date, row.in_date) <= maxDayGap;
      if (valid) continue;
      db.prepare("DELETE FROM transfer_pairs WHERE id=?").run(row.id);
      if (row.auto_cleared_at)
        for (const id of [row.out_id, row.in_id])
          if (
            db
              .prepare(
                "UPDATE transactions SET reviewed=0 WHERE id=? AND reviewed=1",
              )
              .run(id).changes
          )
            reopened.push(id);
    }
    const candidates = db
      .prepare(
        `SELECT t.id,t.date,t.amount_cents,t.account_ref,t.reviewed FROM transactions t
        JOIN categories c ON c.id=t.category_id
        WHERE (c.kind='transfer' OR (t.transfer_hint=1 AND t.reviewed=0)) AND t.removed=0 AND t.pending=0 AND t.account_ref IS NOT NULL AND t.amount_cents!=0 AND t.date>=?
          AND NOT EXISTS (SELECT 1 FROM transfer_pairs p WHERE p.out_id=t.id OR p.in_id=t.id)
        ORDER BY t.date,t.id`,
      )
      .all(since);
    const outs = candidates.filter((row) => row.amount_cents > 0);
    const ins = candidates.filter((row) => row.amount_cents < 0);
    const used = new Set();
    const ambiguous = new Set();
    const pairs = [];
    const insert = db.prepare(
      "INSERT INTO transfer_pairs (out_id,in_id,day_offset,auto_cleared_at,created_at) VALUES (?,?,?,?,?)",
    );
    const clear = db.prepare(
      "UPDATE transactions SET reviewed=1,category_id=(SELECT id FROM categories WHERE kind='transfer' ORDER BY id='transfer' DESC,name LIMIT 1) WHERE id=?",
    );
    for (const exact of [true, false])
      for (const out of outs) {
        if (out.paired) continue;
        const options = ins
          .filter(
            (leg) =>
              !used.has(leg.id) &&
              leg.account_ref !== out.account_ref &&
              leg.amount_cents === -out.amount_cents,
          )
          .map((leg) => ({ ...leg, gap: gap(out.date, leg.date) }))
          .filter((leg) =>
            exact ? leg.gap === 0 : leg.gap > 0 && leg.gap <= maxDayGap,
          );
        if (!options.length) continue;
        const nearest = Math.min(...options.map((leg) => leg.gap));
        const closest = options.filter((leg) => leg.gap === nearest);
        if (new Set(closest.map((leg) => leg.account_ref)).size !== 1) {
          ambiguous.add(out.id);
          continue;
        }
        const leg = closest[0];
        const cleared = !out.reviewed || !leg.reviewed;
        const stamp = now.toISOString();
        insert.run(out.id, leg.id, nearest, cleared ? stamp : null, stamp);
        clear.run(out.id);
        clear.run(leg.id);
        out.paired = true;
        ambiguous.delete(out.id);
        used.add(leg.id);
        pairs.push({
          outId: out.id,
          inId: leg.id,
          dayOffset: nearest,
          cleared,
        });
      }
    return {
      matched: pairs.length,
      cleared: pairs.filter((pair) => pair.cleared).length,
      ambiguous: ambiguous.size,
      reopened,
    };
  });
}

export function recentClearedTransfers(
  db,
  { days = 7, now = new Date() } = {},
) {
  return db
    .prepare(
      `SELECT p.id,p.day_offset,p.auto_cleared_at,o.amount_cents,o.date,o.description out_description,i.description in_description
      FROM transfer_pairs p JOIN transactions o ON o.id=p.out_id JOIN transactions i ON i.id=p.in_id
      WHERE p.status='active' AND p.auto_cleared_at>=? AND o.removed=0 AND i.removed=0
      ORDER BY p.auto_cleared_at DESC,p.id DESC`,
    )
    .all(new Date(now.getTime() - days * DAY).toISOString());
}

// Undo: both legs return to Needs review and are never paired again.
export function dismissTransfer(store, id) {
  return store.atomic(() => {
    const pair = store.db
      .prepare("SELECT * FROM transfer_pairs WHERE id=? AND status='active'")
      .get(Number(id));
    if (!pair) return null;
    store.db
      .prepare("UPDATE transfer_pairs SET status='dismissed' WHERE id=?")
      .run(pair.id);
    store.db
      .prepare(
        "UPDATE transactions SET reviewed=0 WHERE id IN (?,?) AND removed=0",
      )
      .run(pair.out_id, pair.in_id);
    return pair;
  });
}
