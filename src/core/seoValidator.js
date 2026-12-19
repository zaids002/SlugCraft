export function evaluateSeoScore(slug, separator = '-') {
  if (!slug) return { score: 0, label: 'Empty', checks: [] };

  let score = 100;
  const checks = [];

  if (slug.length > 60) {
    score -= 20;
    checks.push({ pass: false, text: 'Longer than 60 characters' });
  } else if (slug.length < 3) {
    score -= 25;
    checks.push({ pass: false, text: 'Too short (< 3 chars)' });
  } else {
    checks.push({ pass: true, text: 'Optimal length (3-60 chars)' });
  }

  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`${escapedSep}{2,}`).test(slug)) {
    score -= 15;
    checks.push({ pass: false, text: 'Contains duplicate separators' });
  } else {
    checks.push({ pass: true, text: 'No duplicate separators' });
  }

  if (slug === slug.toLowerCase()) {
    checks.push({ pass: true, text: 'All lowercase (URL safe)' });
  } else {
    score -= 10;
    checks.push({ pass: false, text: 'Contains uppercase letters' });
  }

  score = Math.max(0, score);
  const label = score >= 90 ? 'Optimal' : score >= 70 ? 'Good' : 'Needs work';

  return { score, label, checks };
}