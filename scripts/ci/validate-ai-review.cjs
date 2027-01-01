#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function extractJson(value) {
  const text = String(value || '').trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1].trim() : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI reviewer did not return a JSON object.');
  return JSON.parse(candidate.slice(start, end + 1));
}

const response = process.env.AI_REVIEW_RESPONSE;
if (!response) {
  fail('AI review response is empty; review cannot be treated as complete.');
} else {
  try {
    const review = extractJson(response);
    const validOverall = ['pass', 'needs_changes', 'insufficient_context'];
    const validSeverity = ['critical', 'high', 'medium', 'low', 'informational'];
    if (!review || typeof review !== 'object' || !validOverall.includes(review.overall)) {
      throw new Error('AI review has an invalid overall result.');
    }
    if (typeof review.summary !== 'string' || !Array.isArray(review.findings) || !Array.isArray(review.test_gaps)) {
      throw new Error('AI review is missing summary, findings, or test_gaps.');
    }

    for (const [index, finding] of review.findings.entries()) {
      if (!finding || !validSeverity.includes(finding.severity) ||
          typeof finding.file !== 'string' || typeof finding.title !== 'string' ||
          typeof finding.evidence !== 'string' || typeof finding.recommendation !== 'string') {
        throw new Error(`AI review finding ${index + 1} has an invalid shape.`);
      }
      if (finding.line !== null && finding.line !== undefined &&
          (!Number.isInteger(finding.line) || finding.line < 1)) {
        throw new Error(`AI review finding ${index + 1} has an invalid line number.`);
      }
    }

    const blocking = review.findings.filter(item => ['critical', 'high'].includes(item.severity));
    const lines = [
      '# Independent AI review',
      '',
      `**Overall:** ${review.overall}`,
      '',
      review.summary,
      '',
      `**Findings:** ${review.findings.length} total; ${blocking.length} critical/high.`,
      ''
    ];
    if (review.findings.length) {
      for (const finding of review.findings) {
        lines.push(`## [${finding.severity.toUpperCase()}] ${finding.title}`);
        lines.push('');
        lines.push(`- **Location:** ${finding.file}${finding.line ? `:${finding.line}` : ''}`);
        lines.push(`- **Evidence:** ${finding.evidence}`);
        lines.push(`- **Recommendation:** ${finding.recommendation}`);
        lines.push('');
      }
    } else {
      lines.push('No actionable findings were reported.');
      lines.push('');
    }
    if (review.test_gaps.length) {
      lines.push('## Suggested test gaps', '');
      for (const gap of review.test_gaps) lines.push(`- ${gap}`);
      lines.push('');
    }
    lines.push('> AI review is advisory evidence, not a human approval or proof of correctness. Verify every finding against the source and test results.');

    const markdown = lines.join('\n');
    const output = path.resolve(process.argv[2] || 'reports/ai-review.md');
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, markdown + '\n');
    if (process.env.GITHUB_STEP_SUMMARY) {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n');
    }
    console.log(markdown);
    if (blocking.length || review.overall === 'insufficient_context') {
      fail('AI review identified critical/high findings or insufficient context.');
    }
  } catch (error) {
    fail(`Could not validate AI review: ${error.message}`);
  }
}
