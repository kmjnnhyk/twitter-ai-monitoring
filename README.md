# Twitter AI Monitor 🤖

> n8n 워크플로우 엔진과 Playwright를 활용한 자동화된 AI 트렌드 모니터링 시스템

매일 밤 12시, AI 분야 주요 인플루언서들의 X(Twitter) 피드를 자동으로 수집하고 Claude API로 핵심 인사이트를 요약하여 Discord로 전달하는 완전 자동화 파이프라인입니다.

---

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

## 🔧 Implementation Highlights

### 1. Playwright 인증 세션 관리

**과제**: X(Twitter)의 로그인 세션을 유지하면서 매일 자동 크롤링 실행

**해결책**:
- Cookie 파일 기반 세션 영속화 (`playwright-service/cookies/twitter-cookies.json`)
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
