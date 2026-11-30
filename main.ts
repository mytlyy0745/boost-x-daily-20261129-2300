// Entry program for the boost-x-daily-20261129-2300 bounty (Node 22, standard
// library only, no network).
//
// The entry itself is a post on X: one quote of one of make.fun's newest posts,
// carrying the play code and a mention of make.fun. This program's only job is
// to hand that post's address to the grader. It reads POSTS.json from the
// repository root, checks that it is valid JSON listing at least one post, and
// writes the same listing to the output directory the harness provides.
//
// Run it outside the grader like this:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoRoot = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(repoRoot, 'POSTS.json');
const target = join(outDir, 'POSTS.json');

if (!existsSync(source)) {
  console.error(`POSTS.json not found in ${repoRoot}; nothing to hand in.`);
  process.exit(1);
}

const listing = readFileSync(source, 'utf8');

let parsed: unknown;
try {
  parsed = JSON.parse(listing);
} catch {
  console.error(`POSTS.json in ${repoRoot} is not valid JSON.`);
  process.exit(1);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  console.error('POSTS.json lists no posts; nothing to hand in.');
  process.exit(1);
}

const bad = posts.filter(
  (p) => typeof p !== 'string' || !/^https:\/\/(www\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+/.test(p),
);
if (bad.length > 0) {
  console.error(
    `POSTS.json lists ${bad.length} address(es) that are not X status URLs: ${JSON.stringify(bad)}`,
  );
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(target, listing);
console.log(`Wrote ${posts.length} post address(es) to ${target}.`);
