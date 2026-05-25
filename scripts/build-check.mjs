import { readFileSync, statSync } from 'node:fs';

const path = 'index.html';
const stat = statSync(path);
const content = readFileSync(path, 'utf-8');

const checks = [
  { name: 'DOCTYPE 선언', pass: /<!DOCTYPE\s+html>/i.test(content) },
  { name: '<html> 태그 닫힘', pass: /<\/html>\s*$/i.test(content.trim()) },
  { name: '<canvas id="wheel">', pass: /<canvas[^>]*id=["']wheel["']/i.test(content) },
  { name: 'spinBtn 핸들러', pass: /spinBtn\.addEventListener/.test(content) },
  { name: 'localStorage 사용', pass: /localStorage/.test(content) },
  { name: '파일 크기 < 100KB', pass: stat.size < 100_000 },
];

let failed = 0;
for (const c of checks) {
  console.log(`  ${c.pass ? '✓' : '✗'} ${c.name}`);
  if (!c.pass) failed++;
}

if (failed > 0) {
  console.error(`\n빌드 체크 실패: ${failed}개 항목`);
  process.exit(1);
}
console.log(`\n빌드 체크 통과 (${stat.size} bytes)`);
