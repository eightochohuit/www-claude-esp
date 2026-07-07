// Seeds an example "Welcome" sequence (2 steps), created INACTIVE so nothing
// sends by accident. Safe to run repeatedly — skips if it already exists.
// Run with: npm run seed
import { randomUUID } from "node:crypto";
import Database from "better-sqlite3";

const db = new Database(new URL("../prisma/dev.db", import.meta.url).pathname);

const existing = db
  .prepare("SELECT id FROM Sequence WHERE name = ?")
  .get("Welcome");

if (existing) {
  console.log('The "Welcome" sequence already exists — nothing to do.');
  process.exit(0);
}

const now = Date.now();
const sequenceId = randomUUID();

db.prepare(
  "INSERT INTO Sequence (id, name, active, createdAt) VALUES (?, ?, 0, ?)"
).run(sequenceId, "Welcome", now);

const insertStep = db.prepare(
  "INSERT INTO SequenceStep (id, sequenceId, stepNumber, delayDays, subject, bodyHtml, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)"
);

insertStep.run(
  randomUUID(),
  sequenceId,
  1,
  0,
  "Welcome! So glad you're here",
  `<p>Hi {{first_name}},</p>
<p>Thanks so much for joining the list — it means a lot.</p>
<p>Every so often I'll send a note with what's new. No noise, no spam, just the good stuff.</p>
<p>Talk soon!</p>`,
  now
);

insertStep.run(
  randomUUID(),
  sequenceId,
  2,
  3,
  "A little something to get you started",
  `<p>Hi {{first_name}},</p>
<p>It's been a few days since you joined, so I wanted to check in and share a favorite place to start.</p>
<p>If you ever have a question, just reply to this email — I read every one.</p>
<p>Be well!</p>`,
  now
);

console.log('Seeded the "Welcome" sequence (2 steps, INACTIVE).');
console.log("Activate it from /admin/sequences when you're ready.");
