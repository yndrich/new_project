import { test } from 'node:test';
import assert from 'node:assert/strict';

// index.html의 getWinnerIndex 로직과 동일해야 함.
// 변경 시 양쪽 모두 업데이트.
function getWinnerIndex(rotation, sliceCount) {
  const TAU = Math.PI * 2;
  const sliceAngle = TAU / sliceCount;
  const normalized = ((((3 * Math.PI) / 2 - rotation) % TAU) + TAU) % TAU;
  return Math.floor(normalized / sliceAngle);
}

// 헬퍼: 슬라이스 i의 중앙을 12시(3π/2)에 정렬하는 rotation 계산.
// 부동소수점 경계 모호성을 피하기 위해 테스트에서 항상 중앙 사용.
function rotationToCenter(i, n) {
  const TAU = Math.PI * 2;
  const sliceAngle = TAU / n;
  return (((3 * Math.PI) / 2 - (i + 0.5) * sliceAngle) % TAU + TAU) % TAU;
}

test('모든 슬라이스 중앙을 12시로 가져왔을 때 해당 인덱스 반환 (16분할)', () => {
  for (let i = 0; i < 16; i++) {
    const r = rotationToCenter(i, 16);
    assert.equal(getWinnerIndex(r, 16), i, `slice ${i}: rotation=${r}`);
  }
});

test('rotation = 2π (한 바퀴): rotation 0과 동일', () => {
  assert.equal(getWinnerIndex(Math.PI * 2, 16), getWinnerIndex(0, 16));
});

test('수 바퀴 회전 + 슬라이스 중앙: 정상 동작', () => {
  const baseR = rotationToCenter(11, 16);
  assert.equal(getWinnerIndex(Math.PI * 10 + baseR, 16), 11);
  assert.equal(getWinnerIndex(Math.PI * 20 + baseR, 16), 11);
});

test('음수 회전 (반시계방향)도 정상 동작', () => {
  const baseR = rotationToCenter(5, 16);
  assert.equal(getWinnerIndex(baseR - Math.PI * 4, 16), 5);
});

test('반환값은 항상 [0, sliceCount) 범위의 정수', () => {
  for (let r = -10; r <= 10; r += 0.137) {
    const idx = getWinnerIndex(r, 16);
    assert.ok(idx >= 0 && idx < 16, `r=${r} → idx=${idx} 범위 이탈`);
    assert.ok(Number.isInteger(idx), `r=${r} → idx=${idx} 정수 아님`);
  }
});

test('슬라이스 개수가 다를 때도 (8분할)', () => {
  for (let i = 0; i < 8; i++) {
    const r = rotationToCenter(i, 8);
    assert.equal(getWinnerIndex(r, 8), i);
  }
});

test('인덱스 0의 중앙도 정확히 0', () => {
  // slice 0 의 중앙은 12시 - 12.5 slice 떨어진 위치 ≈ 7시 방향
  assert.equal(getWinnerIndex(rotationToCenter(0, 16), 16), 0);
});
