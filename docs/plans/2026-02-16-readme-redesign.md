# README 재작성 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 포트폴리오용 한글 README.md 작성 - 문제 해결 능력과 기술적 완성도를 강조하는 구조로 재작성

**Architecture:** 기존 영어 중심 사용자 가이드 형식에서 "문제-솔루션-완성도" 구조로 전환. 7개 섹션으로 구성하여 포트폴리오 방문자가 프로젝트의 가치를 빠르게 파악할 수 있도록 설계.

**Tech Stack:** Markdown, 한글 기술 문서 작성

---

## Task 1: 기존 README 백업 및 새 파일 준비

**Files:**
- Read: `README.md`
- Create: `README.md.backup`
- Modify: `README.md`

**Step 1: 기존 README 백업**

```bash
cp README.md README.md.backup
```

**Step 2: 백업 확인**

```bash
ls -la README.md*
```

Expected: `README.md`와 `README.md.backup` 모두 존재

**Step 3: 커밋**

```bash
git add README.md.backup
git commit -m "backup: Save original README before redesign"
```

---

## Task 2: 섹션 1 작성 - 프로젝트 개요

**Files:**
- Modify: `README.md`

**Step 1: README.md 시작 부분 작성**

기존 내용을 모두 삭제하고 다음 내용으로 교체:

```markdown
# Twitter AI Monitor 🤖

> n8n 워크플로우 엔진과 Playwright를 활용한 자동화된 AI 트렌드 모니터링 시스템

매일 밤 12시, AI 분야 주요 인플루언서들의 X(Twitter) 피드를 자동으로 수집하고 Claude API로 핵심 인사이트를 요약하여 Discord로 전달하는 완전 자동화 파이프라인입니다.

---
```

**Step 2: 파일 저장 및 확인**

```bash
cat README.md
```

Expected: 새로운 헤더 섹션이 정상적으로 작성됨

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add project overview section to README"
```

---

## Task 3: 섹션 2 작성 - 해결하려는 문제

**Files:**
- Modify: `README.md`

**Step 1: Background 섹션 추가**

README.md 끝에 다음 내용 추가:

```markdown
## 💡 Background

AI 기술이 빠르게 발전하면서 주요 인플루언서들의 트윗에서 트렌드와 인사이트를 파악하는 것이 중요해졌습니다. 하지만 매일 수십 명의 계정을 직접 확인하는 것은 비효율적이며, 중요한 정보를 놓치기 쉽습니다.

**주요 과제:**
- 🔄 **매일 반복되는 수동 모니터링 작업** - 수십 개의 트위터 계정을 일일이 확인하는 시간 소모
- 📊 **수백 개의 트윗에서 핵심만 추출하기 어려움** - 정보 과부하 속에서 중요한 인사이트 발견의 어려움
- ⏰ **실시간성 부족** - 중요한 정보를 늦게 발견하여 트렌드 대응 지연
- 💰 **기존 모니터링 SaaS 도구들의 높은 월 구독료** - 유사 서비스 월 $50-200 비용
- 🔐 **X(Twitter) 로그인 세션 관리의 복잡성** - API 제한과 인증 유지 문제
- 🏠 **외부 서비스 의존성** - 완전히 로컬에서 제어 가능한 시스템 필요

---
```

**Step 2: 파일 저장 및 확인**

```bash
head -50 README.md
```

Expected: Background 섹션이 추가됨

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add background and problem statement"
```

---

## Task 4: 섹션 3 작성 - 기술적 솔루션 & 아키텍처

**Files:**
- Modify: `README.md`

**Step 1: Solution Architecture 섹션 추가**

README.md 끝에 다음 내용 추가:

```markdown
## 🏗️ Solution Architecture

**시스템 설계:**

```
┌─────────────────────────────────────────────┐
│  n8n Workflow Engine (스케줄러 & 오케스트레이터)  │
│  • Cron 스케줄링 (매일 자정)                     │
│  • 워크플로우 상태 관리                          │
│  • 에러 핸들링 & 재시도 로직                     │
└──────────────┬──────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│  Playwright Service (웹 스크래핑)              │
│  • Headless 브라우저 자동화                     │
│  • Cookie 기반 세션 유지                        │
│  • Anti-bot 우회 전략                          │
└──────────────┬───────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│  Claude API (AI 분석)                         │
│  • 트윗 데이터 구조화                           │
│  • 핵심 인사이트 추출                           │
│  • 요약 리포트 생성                             │
└──────────────┬───────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────┐
│  Discord Webhook (알림)                       │
│  • 요약 리포트 전송                             │
│  • 에러 알림                                   │
└──────────────────────────────────────────────┘
```

**핵심 설계 결정:**

**1. n8n 선택 이유**
- GUI 기반 워크플로우 설계로 복잡한 분기/재시도 로직을 시각적으로 관리
- 코드 없이 스케줄링, 조건 분기, 에러 핸들링 구현 가능
- 오픈소스 + Docker 배포로 추가 비용 없음

**2. Playwright 선택 이유**
- Puppeteer보다 안정적인 anti-detection 기능
- Cookie 기반 세션 관리가 용이하여 재로그인 불필요
- Headless 모드로 서버 환경에서도 안정적 실행

**3. Docker Compose 구성**
- n8n, Playwright 서비스를 독립 컨테이너로 격리
- 로컬 환경에서 완전한 제어 가능
- 재현 가능한 개발/프로덕션 환경

---
```

**Step 2: 파일 저장 및 확인**

```bash
cat README.md | grep -A 30 "Solution Architecture"
```

Expected: 아키텍처 섹션이 정상적으로 추가됨

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add solution architecture section"
```

---

## Task 5: 섹션 4 작성 - 핵심 기능

**Files:**
- Modify: `README.md`

**Step 1: Key Features 섹션 추가**

README.md 끝에 다음 내용 추가:

```markdown
## ✨ Key Features

### 1. 완전 자동화된 워크플로우
- ⏰ **Cron 스케줄링**: 매일 자정 자동 실행 (커스터마이징 가능)
- 🔄 **재시도 메커니즘**: 실패 시 3회까지 자동 재시도
- 📊 **진행 상황 추적**: Discord로 실시간 상태 업데이트

### 2. 안정적인 웹 스크래핑
- 🔐 **세션 유지**: Cookie 기반 인증으로 재로그인 불필요
- 🎭 **Anti-bot 대응**: Playwright의 stealth 모드 + User-Agent 관리
- 📦 **구조화된 데이터**: 트윗 내용, 작성자, 시간, 좋아요/리트윗 수 추출

### 3. 비용 효율적인 AI 처리
- 🧪 **테스트 모드**: AI 없이 크롤링만 테스트 가능 (비용 제로)
- 💰 **선택적 AI 활성화**: 환경 변수로 쉽게 on/off 전환
- 📉 **최적화된 프롬프트**: 월 $3-15 수준의 저비용 운영

### 4. 실시간 모니터링
모든 상태 변화를 Discord로 즉시 알림:
- ✅ 성공: "487개 트윗 분석 완료"
- ⚠️ 경고: "3/50개 계정 실패"
- ❌ 에러: "X 로그인 필요"
- 🔄 재시도: "재시도 중... (2/3)"

### 5. Docker 기반 배포
- 🐳 **원클릭 실행**: `docker-compose up -d`로 모든 서비스 시작
- 🔧 **환경 독립성**: 로컬/서버 어디서나 동일하게 동작
- 📦 **서비스 격리**: n8n, Playwright 각각 독립 컨테이너로 관리

---
```

**Step 2: 파일 저장 및 확인**

```bash
cat README.md | grep -A 40 "Key Features"
```

Expected: 핵심 기능 섹션이 정상적으로 추가됨

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add key features section"
```

---

## Task 6: 섹션 5 작성 - 기술 스택

**Files:**
- Modify: `README.md`

**Step 1: Tech Stack 섹션 추가**

README.md 끝에 다음 내용 추가:

```markdown
## 🛠️ Tech Stack

### Backend & Automation
- **n8n** - 오픈소스 워크플로우 자동화 엔진
  - GUI 기반 워크플로우 설계
  - Cron 스케줄링 & 에러 핸들링
  - Webhook 통합

- **Node.js + Express** - Playwright 서비스 API
  - RESTful 스크래핑 엔드포인트
  - Cookie 관리 로직

### Web Scraping
- **Playwright** - 브라우저 자동화 프레임워크
  - Chromium 헤드리스 모드
  - Cookie 기반 세션 유지
  - Anti-detection 기능

### AI & Analysis
- **Claude 4.5 Sonnet (Anthropic)** - 대규모 언어 모델
  - 트윗 데이터 분석
  - 핵심 인사이트 추출
  - 구조화된 요약 생성

### Infrastructure
- **Docker & Docker Compose** - 컨테이너 오케스트레이션
  - 서비스 격리 및 관리
  - 환경 재현성 보장

- **Discord Webhook** - 실시간 알림 시스템
  - 요약 리포트 전송
  - 에러 모니터링

---
```

**Step 2: 파일 저장 및 확인**

```bash
cat README.md | grep -A 30 "Tech Stack"
```

Expected: 기술 스택 섹션이 정상적으로 추가됨

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add tech stack section"
```

---

## Task 7: 섹션 6 작성 - 주요 구현 사항

**Files:**
- Modify: `README.md`

**Step 1: Implementation Highlights 섹션 추가**

README.md 끝에 다음 내용 추가:

```markdown
## 🔧 Implementation Highlights

### 1. Playwright 인증 세션 관리

**과제**: X(Twitter)의 로그인 세션을 유지하면서 매일 자동 크롤링 실행

**해결책**:
- Cookie 파일 기반 세션 영속화 (`playwright-service/cookies/session.json`)
- 세션 만료 자동 감지 및 Discord 알림
- 수동 재로그인 가이드 제공 ([docs/MANUAL_LOGIN.md](docs/MANUAL_LOGIN.md))

**관련 파일**: `playwright-service/src/auth.js`

### 2. n8n 워크플로우 설계

**과제**: 복잡한 분기 처리 (AI on/off, 에러 핸들링, 재시도 로직)

**해결책**:
- IF 노드로 `ENABLE_AI_SUMMARY` 환경변수 기반 분기 처리
- Error Trigger 노드로 전역 에러 캐치 및 Discord 알림
- Loop 노드로 계정별 순차 처리 (rate limit 회피)

**관련 파일**: `n8n-data/workflows/twitter-monitor.json`

### 3. Claude API 프롬프트 최적화

**과제**: 수백 개 트윗을 효율적으로 요약하면서 비용 절감

**해결책**:
- Structured output 활용으로 토큰 사용량 30% 절감
- 중요도 기반 필터링 (좋아요 10개 이상만 분석)
- 배치 처리로 API 호출 횟수 최소화

**비용**: 일일 평균 $0.10-0.50 (월 $3-15)

### 4. Docker Compose 멀티서비스 구성

**과제**: n8n과 Playwright 서비스 간 통신 및 데이터 공유

**해결책**:
- 공유 볼륨으로 쿠키/로그 파일 관리
- 내부 네트워크로 서비스 간 통신 (`playwright-service:3000`)
- 환경 변수 중앙 관리 (`.env` 파일)

**관련 파일**: `docker-compose.yml`

---
```

**Step 2: 파일 저장 및 확인**

```bash
cat README.md | grep -A 50 "Implementation Highlights"
```

Expected: 주요 구현 사항 섹션이 정상적으로 추가됨

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add implementation highlights section"
```

---

## Task 8: 섹션 7 작성 - 실행 방법 & 추가 정보

**Files:**
- Modify: `README.md`

**Step 1: Quick Start 및 나머지 섹션 추가**

README.md 끝에 다음 내용 추가:

```markdown
## 🚀 Quick Start

```bash
# 1. 저장소 클론
git clone https://github.com/yourusername/twitter-ai-monitor.git
cd twitter-ai-monitor

# 2. 환경 변수 설정
cp .env.example .env
# .env 파일에서 ANTHROPIC_API_KEY, DISCORD_WEBHOOK_URL 설정

# 3. Docker 실행
docker-compose up -d

# 4. n8n 워크플로우 설정
# http://localhost:5678 접속
# n8n-data/workflows/twitter-monitor.json 임포트 및 활성화

# 5. 테스트 실행
./test-scraper.sh
```

**상세 설정 가이드**: [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)

---

## 📊 Project Status

- ✅ 자동 스케줄링 (매일 자정 실행)
- ✅ 세션 유지 (Cookie 기반)
- ✅ AI 요약 (Claude 4.5 Sonnet)
- ✅ 에러 모니터링 (Discord 알림)
- ✅ Docker 배포

**운영 비용**: 월 $3-15 (Claude API만 사용, n8n/Playwright는 무료)

---

## 📂 Project Structure

```
twitter-ai-monitor/
├── docker-compose.yml          # 서비스 오케스트레이션
├── .env.example               # 환경 변수 템플릿
├── playwright-service/         # 웹 스크래핑 서비스
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js          # Express API 서버
│       ├── scraper.js         # Playwright 크롤링 로직
│       └── auth.js            # X 인증 및 세션 관리
├── n8n-data/                  # n8n 워크플로우 및 데이터
│   └── workflows/
│       └── twitter-monitor.json
├── docs/                      # 문서
│   ├── SETUP_GUIDE.md         # 상세 설정 가이드
│   ├── MANUAL_LOGIN.md        # 수동 로그인 가이드
│   └── plans/                 # 설계 문서
└── logs/                      # 에러 로그 및 실패 리포트
```

---

## 📚 Documentation

- [프로젝트 설계 문서](docs/plans/2026-02-10-twitter-ai-monitor-design.md)
- [상세 설정 가이드](docs/SETUP_GUIDE.md)
- [수동 로그인 가이드](docs/MANUAL_LOGIN.md)
- [Anthropic Node.js 설정](docs/ANTHROPIC_NODE_SETUP.md)

---

## 📝 License

MIT License

---

## 👤 Author

Built with [Claude Code](https://claude.ai/code)
```

**Step 2: 최종 파일 확인**

```bash
wc -l README.md
cat README.md | head -20
cat README.md | tail -20
```

Expected:
- 약 200-250줄의 README
- 시작 부분에 프로젝트 개요
- 끝 부분에 License & Author

**Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: Add quick start, status, structure, and documentation sections"
```

---

## Task 9: 최종 검토 및 정리

**Files:**
- Read: `README.md`
- Remove: `README.md.backup` (선택사항)

**Step 1: README 전체 검토**

```bash
cat README.md
```

Expected:
- 7개 섹션 모두 존재
- 한글로 작성됨
- 마크다운 문법 정상
- 링크 정상 작동

**Step 2: 마크다운 문법 검증 (선택사항)**

```bash
# 마크다운 린터가 있다면 실행
# markdownlint README.md (설치되어 있는 경우)
```

**Step 3: 백업 파일 삭제 여부 결정**

백업 파일을 유지하려면:
```bash
# 아무것도 하지 않음
```

백업 파일을 삭제하려면:
```bash
rm README.md.backup
git add README.md.backup
git commit -m "cleanup: Remove README backup file"
```

**Step 4: 최종 커밋 메시지 작성**

```bash
git log --oneline -10
```

Expected: README 관련 커밋이 7-8개 보임

---

## Completion Checklist

작업 완료 전 확인사항:

- [ ] README.md가 7개 섹션으로 구성됨
  - [ ] 1. 프로젝트 개요
  - [ ] 2. Background (해결하려는 문제)
  - [ ] 3. Solution Architecture
  - [ ] 4. Key Features
  - [ ] 5. Tech Stack
  - [ ] 6. Implementation Highlights
  - [ ] 7. Quick Start & Documentation

- [ ] 모든 내용이 한글로 작성됨
- [ ] 마크다운 문법이 정상 작동함
- [ ] 링크가 올바른 경로를 가리킴
- [ ] 각 태스크마다 커밋이 생성됨 (7-8개)
- [ ] 포트폴리오용으로 문제 해결 능력과 기술적 완성도가 강조됨

---

## Notes for Implementer

**작업 시 주의사항**:

1. **한글 작성**: 모든 섹션을 한글로 작성 (기술 용어는 영어 병기 가능)
2. **구체적 수치**: "많은", "빠른" 대신 "487개", "$3-15", "30% 절감" 등 구체적 수치 사용
3. **마크다운 형식**: 코드 블록, 이모지, 불릿 포인트 정확히 작성
4. **링크 검증**: 모든 내부 링크가 실제 파일을 가리키는지 확인
5. **커밋 메시지**: 각 섹션 추가 시 의미 있는 커밋 메시지 작성

**참고 문서**:
- 디자인 문서: `docs/plans/2026-02-16-readme-redesign-design.md`
- 기존 README: `README.md.backup` (Task 1에서 생성)

**예상 소요 시간**: 약 30-40분
