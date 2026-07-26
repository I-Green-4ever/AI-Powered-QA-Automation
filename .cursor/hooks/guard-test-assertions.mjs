#!/usr/bin/env node
/**
 * afterFileEdit guard: refuse edits that weaken Playwright test assertions.
 * Reads hook JSON from stdin; exit 0 = allow, exit 2 = block.
 */
import { readFileSync } from 'node:fs';
import { normalize, sep } from 'node:path';

const EXPECT_PATTERN = /expect\s*\(/g;

function readStdin() {
  return readFileSync(0, 'utf8');
}

function isTestsFile(filePath) {
  const normalized = normalize(filePath).split(sep).join('/');
  return /(?:^|\/)tests\//.test(normalized);
}

function countExpectOccurrences(text) {
  const matches = text.match(EXPECT_PATTERN);
  return matches ? matches.length : 0;
}

function isCommentOnlyLine(line) {
  const trimmed = line.trim();
  return (
    trimmed.startsWith('//') ||
    trimmed.startsWith('*') ||
    trimmed.startsWith('/*') ||
    trimmed.startsWith('*/')
  );
}

function analyzeExpects(text) {
  let total = 0;
  let active = 0;
  let commented = 0;
  let inBlockComment = false;

  for (const line of text.split('\n')) {
    const matches = line.match(EXPECT_PATTERN);
    if (!matches) {
      if (line.includes('/*')) inBlockComment = true;
      if (line.includes('*/')) inBlockComment = false;
      continue;
    }

    const count = matches.length;
    total += count;

    const commentedLine = isCommentOnlyLine(line) || inBlockComment;
    if (commentedLine) commented += count;
    else active += count;

    if (line.includes('/*')) inBlockComment = true;
    if (line.includes('*/')) inBlockComment = false;
  }

  return { total, active, commented };
}

function reconstructBefore(afterContent, edits) {
  let before = afterContent;
  for (const edit of [...edits].reverse()) {
    const { old_string: oldString, new_string: newString } = edit;
    if (typeof oldString !== 'string' || typeof newString !== 'string') continue;
    if (!newString) {
      if (before.includes(oldString)) before = before.replace(oldString, newString);
      continue;
    }
    if (!before.includes(newString)) return null;
    before = before.replace(newString, oldString);
  }
  return before;
}

function aggregateEdits(edits) {
  let oldCombined = '';
  let newCombined = '';
  for (const edit of edits) {
    if (typeof edit.old_string === 'string') oldCombined += `${edit.old_string}\n`;
    if (typeof edit.new_string === 'string') newCombined += `${edit.new_string}\n`;
  }
  return { oldCombined, newCombined };
}

function detectWeakening(beforeText, afterText) {
  const before = analyzeExpects(beforeText);
  const after = analyzeExpects(afterText);
  const reasons = [];

  if (after.total < before.total) {
    reasons.push(
      `expect( count dropped (${before.total} → ${after.total})`,
    );
  }

  if (after.active < before.active) {
    reasons.push(
      `active expect( count dropped (${before.active} → ${after.active})`,
    );
  }

  if (after.commented > before.commented && after.active <= before.active) {
    reasons.push(
      `expect( was commented out (commented ${before.commented} → ${after.commented})`,
    );
  }

  return reasons;
}

function deny(reasons, filePath) {
  const message =
    `Refused: edit weakened test assertions in ${filePath}. ${reasons.join('; ')}. ` +
    'Fix the locator or setup — never delete, soften, or comment out expects.';

  process.stdout.write(
    JSON.stringify({
      permission: 'deny',
      user_message: message,
      agent_message: message,
    }),
  );
  process.stderr.write(`${message}\n`);
  process.exit(2);
}

function main() {
  let payload;
  try {
    payload = JSON.parse(readStdin());
  } catch {
    process.stderr.write('guard-test-assertions: invalid stdin JSON\n');
    process.exit(1);
  }

  const filePath = payload.file_path;
  if (!filePath || !isTestsFile(filePath)) {
    process.exit(0);
  }

  const edits = Array.isArray(payload.edits) ? payload.edits : [];
  if (edits.length === 0) {
    process.exit(0);
  }

  let afterText;
  try {
    afterText = readFileSync(filePath, 'utf8');
  } catch (err) {
    process.stderr.write(
      `guard-test-assertions: cannot read ${filePath}: ${err.message}\n`,
    );
    process.exit(1);
  }

  const beforeFromFile = reconstructBefore(afterText, edits);
  const { oldCombined, newCombined } = aggregateEdits(edits);

  const reasons = new Set();

  if (beforeFromFile !== null) {
    for (const reason of detectWeakening(beforeFromFile, afterText)) {
      reasons.add(reason);
    }
  }

  for (const reason of detectWeakening(oldCombined, newCombined)) {
    reasons.add(reason);
  }

  if (reasons.size > 0) {
    deny([...reasons], filePath);
  }

  process.exit(0);
}

main();
