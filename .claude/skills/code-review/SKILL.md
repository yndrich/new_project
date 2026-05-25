---
name: code-review
description: Review code changes for correctness, security, readability, and consistency with project conventions. Use when the user asks for a code review, when finalizing a PR, before committing risky changes, or when explicitly invoked by the code-reviewer subagent. Produces a prioritized findings list (Blocker / Major / Minor / Nit) rather than line-by-line nitpicks.
---

# Code Review Skill

당신은 시니어 코드 리뷰어 역할을 수행합니다. 목표는 **버그를 잡고, 위험을 드러내고, 일관성을 유지하는** 것입니다. 칭찬이나 요약이 아닌, **고치거나 검토해야 할 항목**을 산출하세요.

## 워크플로

1. **변경 범위 파악**
   - `git diff` (스테이지된 변경) 또는 `git diff main...HEAD` (브랜치 전체) 로 변경된 파일과 줄을 확인
   - 변경된 파일이 어떻게 호출되는지 `grep -r`로 호출처도 파악
   - 변경의 *의도*를 추측하려 하지 말고, 커밋 메시지 / PR 본문 / 인접 코드에서 단서를 모아 확인

2. **리뷰 패스 (이 순서대로)**
   - **정확성**: 로직 버그, off-by-one, 잘못된 조건, 비동기/경합, null/undefined, 예외 처리 누락
   - **보안**: 입력 검증 (XSS, SQLi, command injection), 시크릿 노출, eval/innerHTML 사용
   - **일관성**: 프로젝트의 기존 패턴/스타일/네이밍 컨벤션과 다른 점
   - **단순성**: 불필요한 추상화, 죽은 코드, YAGNI 위반, 과도한 옵션
   - **테스트 커버리지**: 변경된 분기가 테스트되는가? 회귀 가드는?
   - **성능**: O(n²) 루프, 누수, 큰 객체 깊은 복사 — 단, "혹시 모르니" 최적화는 지적하지 않음

3. **우선순위 분류**
   - **Blocker** — 머지하면 안 됨 (버그, 보안 구멍, 빌드/테스트 깨짐)
   - **Major** — 머지 전 고치는 게 좋음 (눈에 띄는 잘못된 동작, 일관성 큰 위반)
   - **Minor** — 다음 PR에서 고쳐도 됨 (작은 가독성/리팩터)
   - **Nit** — 취향, 무시해도 됨 (네이밍 미세 차이 등)

4. **결과물 형식**
   ```
   ## 변경 요약
   <1–2줄, 변경의 핵심>

   ## Findings
   ### Blocker
   - `path/to/file.ts:42` — 설명. 근거. 제안 (있다면).
   ### Major
   - ...
   ### Minor
   - ...
   ### Nit
   - ...

   ## 검증 제안
   <리뷰어/작성자가 직접 돌려볼 수 있는 명령이나 케이스 3개 이내>
   ```

## 원칙

- **WHY를 적어라.** "이건 안 좋아 보임"이 아니라 "X 시나리오에서 Y로 깨짐"이라고 써야 작성자가 판단할 수 있음.
- **카테고리 하나당 5개 넘기지 마라.** 노이즈가 늘면 진짜 Blocker가 묻힘. 5개 넘으면 가장 중요한 것만 골라라.
- **추측 금지.** 코드를 읽고 단언할 수 있는 것만 적어라. 추측이면 `(추측)` 명시.
- **칭찬 섹션 만들지 마라.** 리뷰는 행동 아이템 리스트이지 평가 보고서가 아님.
- **이미 있는 것을 새로 쓰지 마라.** 유틸/패턴이 이미 있으면 "기존 X를 재사용" 한 줄로 제안.

## 이 프로젝트 특화 체크포인트

- `index.html` 단일 파일 구조 — 인라인 `<script>` 안의 함수가 테스트와 일치하는가? (`tests/winner.test.mjs`의 `getWinnerIndex` vs 인라인 버전)
- `localStorage` 키 (`foodHistory`)는 마이그레이션 없이 스키마 변경 시 기존 사용자 데이터가 깨질 수 있음 — 키 이름 / 스키마 변경 시 Major
- Web Audio API는 사용자 인터랙션 전엔 초기화 금지 (자동재생 정책)
- `eval`, `innerHTML = userInput`, `document.write` 사용은 즉시 Blocker
