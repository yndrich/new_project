# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

랜덤 식단 룰렛 — 점심/저녁 메뉴를 룰렛으로 정해주는 단일 페이지 웹앱. 의존성 최소화 MVP로 시작.

## 자주 쓰는 명령

```bash
npm run check       # lint + build + test (전체 검증)
npm run lint        # prettier --check + html-validate
npm run format      # prettier --write (포맷 자동 수정)
npm run build       # scripts/build-check.mjs (HTML 구조/크기 검증)
npm run test        # node:test 빌트인 러너로 tests/*.test.mjs

# 단일 테스트만 돌리기
node --test --test-name-pattern="음수 회전" tests/winner.test.mjs
```

`npm run check`는 두 곳에서 자동 실행됨:
- **git pre-commit 훅** (`.git/hooks/pre-commit`) — `.html/.js/.mjs/.json` 스테이지될 때만 실행, 실패 시 커밋 중단
- **Claude Stop 훅** (`.claude/settings.local.json`, 로컬 전용/gitignored) — 응답 종료 시 자동 실행

## 아키텍처

**전체가 `index.html` 하나에 들어있는 단일 파일 앱.** CSS와 JS가 모두 인라인. 의존성 0, 빌드 산출물 0, 서버 0 — 브라우저에서 더블클릭하면 끝.

### ⚠ 테스트와 인라인 코드의 동기화 (drift 주의)

`getWinnerIndex(rotation, sliceCount)` 함수의 로직이 두 곳에 **복제**되어 있음:

- `index.html` 인라인 `<script>` 안 (실제 동작 코드)
- `tests/winner.test.mjs` 상단 (테스트 대상의 복사본)

단일 HTML 파일로 유지하기 위한 트레이드오프. 인라인 함수의 각도 계산 로직을 바꿀 때는 **반드시 테스트 파일의 복사본도 함께 업데이트**할 것. 안 그러면 테스트는 옛 로직만 검증하고 실제 버그는 못 잡음.

### 룰렛 좌표계 (실수 잦은 지점)

Canvas API의 각도 시스템:
- 각도 0 = 3시 방향, 양의 각도는 시계방향 (y-down 좌표계 때문)
- 포인터는 12시 = `3π/2`
- 슬라이스 `i`는 회전 전 `[i·sliceAngle, (i+1)·sliceAngle]` 차지
- 회전 후 포인터가 가리키는 슬라이스: `floor(((3π/2 − rotation) mod 2π) / sliceAngle)`

부동소수점 오차로 슬라이스 경계에 정확히 떨어지면 인접 슬라이스가 반환될 수 있음 → 테스트는 슬라이스 **중앙**을 쓰는 헬퍼(`rotationToCenter`)로 작성되어 있음. 실제 사용에선 랜덤 회전이라 무해.

### 영속 상태

- `localStorage['foodHistory']`: 최신순 최대 5개. `[{name, emoji, time(ms)}, ...]`. 스키마/키 이름 변경 시 기존 사용자 데이터가 깨짐 — 마이그레이션 미구현이므로 변경은 신중하게.

### Web Audio

`AudioContext`는 첫 사용자 인터랙션(스핀 버튼 클릭) 안에서 lazy 초기화. 브라우저 자동재생 정책 때문이며, 페이지 로드 시 초기화하면 첫 사운드가 안 남.

## .claude/ 디렉토리

- **`.claude/skills/code-review/SKILL.md`** — 코드 리뷰 스킬. Blocker/Major/Minor/Nit 분류로 결과 산출. 이 프로젝트 특화 체크포인트도 포함 (인라인↔테스트 drift, localStorage 스키마, Web Audio 타이밍 등).
- **`.claude/agents/code-reviewer.md`** — 코드 리뷰 서브에이전트. 호출 시 위 스킬을 먼저 로드한 뒤 `git diff --staged` → `git diff main...HEAD` → `git diff HEAD~1` 순으로 변경 범위 파악. Read 전용.

"코드 리뷰 해줘" / "내 변경 검토" 류 요청은 Agent 도구로 `code-reviewer` 서브에이전트를 호출.

## 검증 도구 설정

- **Prettier**: doctype을 소문자로 자동 변환함 (`.prettierrc.json` 표준 설정)
- **html-validate**: `doctype-style` 룰은 비활성화 — Prettier와의 충돌 회피용 (`.htmlvalidate.json`)
- 둘이 같은 파일에 다른 의견을 가지면 prettier 쪽을 따르고 html-validate에서 룰 끄기
