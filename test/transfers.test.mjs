import test from "node:test";
import assert from "node:assert/strict";
import { openStore } from "../server/store.mjs";
import { syncPlaid } from "../server/providers/plaid.mjs";
import {
  reconcileTransfers,
  recentClearedTransfers,
  dismissTransfer,
} from "../server/transfers.mjs";
import { reviewTransaction, reopenTransaction } from "../server/review.mjs";
import { reviewSnapshot } from "../web/review.js";

// Invented accounts, amounts and descriptions only.
const key = "c".repeat(64),
  id = "plaid:fixture";
const today = new Date().toISOString().slice(0, 10);
const daysAgo = (n) =>
  new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
function setup() {
  const s = openStore(":memory:", key, "USD");
  s.saveConnection(id, "plaid", { access_token: "fixture-token" });
  return s;
}
const leg = (
  transaction_id,
  amount,
  account_id,
  date = daysAgo(2),
  label = "TRANSFER_OUT",
) => ({
  transaction_id,
  date,
  name: amount > 0 ? "Card payment" : "Payment received",
  amount,
  account_id,
  iso_currency_code: "USD",
  pending: false,
  personal_finance_category: {
    primary: amount > 0 ? label : "TRANSFER_IN",
    detailed:
      amount > 0
        ? "LOAN_PAYMENTS_CREDIT_CARD_PAYMENT"
        : "TRANSFER_IN_ACCOUNT_TRANSFER",
  },
});
const sync = (s, added, cursor = "c1") =>
  syncPlaid(s, id, "USD", async () => ({
    added,
    modified: [],
    removed: [],
    has_more: false,
    next_cursor: cursor,
  }));
const tx = (s, txId) =>
  s.db.prepare("SELECT * FROM transactions WHERE id=?").get(`${id}:${txId}`);

test("both legs of a card payment pair after sync and leave Needs review", async () => {
  const s = setup();
  try {
    const result = await sync(s, [
      leg("out", 180, "checking", daysAgo(3)),
      leg("in", -180, "card", daysAgo(2)),
    ]);
    assert.equal(result.transfers.cleared, 1);
    for (const leg of ["out", "in"]) {
      assert.equal(tx(s, leg).reviewed, 1);
      assert.equal(tx(s, leg).category_id, "transfer");
    }
    const cleared = recentClearedTransfers(s.db);
    assert.equal(cleared.length, 1);
    assert.equal(cleared[0].amount_cents, 18000);
    assert.equal(reconcileTransfers(s).matched, 0);
  } finally {
    s.close();
  }
});

test("a lone transfer label stays uncategorized in Needs review", async () => {
  const s = setup();
  try {
    await sync(s, [leg("solo", 75, "checking")]);
    assert.equal(tx(s, "solo").reviewed, 0);
    assert.equal(tx(s, "solo").category_id, "uncategorized");
  } finally {
    s.close();
  }
});

test("ties across two accounts, same-account legs and wrong amounts never pair", async () => {
  const s = setup();
  try {
    await sync(s, [
      leg("a", 200, "checking"),
      leg("b", -200, "card-1"),
      leg("c", -200, "card-2"),
      leg("d", 40, "checking"),
      leg("e", -40, "checking"),
      leg("f", 41, "checking"),
      leg("g", -41.01, "card-1"),
      leg("h", 300, "checking", daysAgo(10)),
      leg("i", -300, "card-1", daysAgo(3)),
    ]);
    const pairs = s.db.prepare("SELECT count(*) n FROM transfer_pairs").get().n;
    assert.equal(pairs, 0);
  } finally {
    s.close();
  }
});

test("a later amount change reopens a cleared pair", async () => {
  const s = setup();
  try {
    await sync(s, [leg("out", 90, "checking"), leg("in", -90, "card")]);
    await syncPlaid(s, id, "USD", async () => ({
      added: [],
      modified: [leg("in", -95, "card")],
      removed: [],
      has_more: false,
      next_cursor: "c2",
    }));
    assert.equal(tx(s, "out").reviewed, 0);
    assert.equal(tx(s, "in").reviewed, 0);
    assert.equal(
      s.db.prepare("SELECT count(*) n FROM transfer_pairs").get().n,
      0,
    );
  } finally {
    s.close();
  }
});

test("unmatching returns both legs to review permanently", async () => {
  const s = setup();
  try {
    await sync(s, [leg("out", 60, "checking"), leg("in", -60, "card")]);
    const pair = s.db.prepare("SELECT id FROM transfer_pairs").get().id;
    assert.ok(dismissTransfer(s, pair));
    assert.equal(tx(s, "out").reviewed, 0);
    assert.equal(reconcileTransfers(s).matched, 0);
    assert.equal(dismissTransfer(s, pair), null);
  } finally {
    s.close();
  }
});

test("approving with a chosen category and undoing it uses the displayed snapshot", () => {
  const s = setup();
  try {
    s.db
      .prepare(
        "INSERT INTO transactions (id,source,date,description,amount_cents,currency,category_id,reviewed) VALUES ('m1','manual',?, 'Sample market',1250,'USD','dining',0)",
      )
      .run(today);
    const before = s.db
      .prepare("SELECT * FROM transactions WHERE id='m1'")
      .get();
    const after = reviewTransaction(s, {
      id: "m1",
      approve: true,
      expected: reviewSnapshot(before),
      edits: { category_id: "food" },
    });
    assert.equal(after.reviewed, 1);
    assert.equal(after.category_id, "food");
    assert.deepEqual(reopenTransaction(s, { id: "m1", expected: after }), {
      id: "m1",
    });
    assert.equal(
      s.db.prepare("SELECT reviewed FROM transactions WHERE id='m1'").get()
        .reviewed,
      0,
    );
    assert.throws(
      () => reopenTransaction(s, { id: "m1", expected: after }),
      /no longer be undone/,
    );
  } finally {
    s.close();
  }
});
