# X(Twitter) AI 인플루언서 모니터링 시스템 설계

**작성일:** 2026-02-10
**목적:** 매일 밤 12시, AI 관련 인플루언서들의 X(Twitter) 피드를 크롤링하여 Discord로 요약 보고

---

## 1. 시스템 아키텍처

전체 시스템은 Docker Compose로 구성된 두 개의 주요 컴포넌트로 이루어집니다:

### 1.1 n8n 컨테이너 (오케스트레이터)
- 워크플로우 엔진 및 스케줄러 역할
- 매일 밤 12시에 크롤링 워크플로우 트리거
- 데이터 처리 및 API 호출 조율
- Discord 메시지 전송 담당

### 1.2 Playwright 서비스 컨테이너
- Headless Chrome 브라우저 실행 (디버깅 시 headed 모드 가능)
- Playwright를 통한 X(Twitter) 스크래핑
- n8n에서 HTTP 요청으로 크롤링 작업 요청
- 크롤링된 데이터를 JSON으로 반환

### 1.3 데이터 흐름
```
Cron (12:00) → n8n → Playwright API → X 크롤링 →
원시 트윗 데이터 → Claude API 요약 → Discord Webhook
```

로컬 macOS 환경에서 Docker Desktop을 통해 실행되며, 모든 컴포넌트는 Docker 네트워크로 연결됩니다.

**참고:**
- PostgreSQL 컨테이너는 제외 (간소화)
- Discord로 전송만 수행 (히스토리 저장 불필요)

---

## 2. 컴포넌트 상세 설계

### 2.1 Docker Compose 구성

```yaml
version: '3.8'
services:
  n8n:
    image: n8nio/n8n:latest
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - WEBHOOK_URL=http://localhost:5678/
    volumes:
      - ./n8n-data:/home/node/.n8n
    networks:
      - automation-net

  playwright-service:
    build: ./playwright-service
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    networks:
      - automation-net

networks:
  automation-net:
    driver: bridge
```

### 2.2 Playwright Service (Node.js API)

간단한 Express 서버로 구현:
- `POST /scrape` 엔드포인트: 계정 리스트를 받아 트윗 크롤링
- `GET /health` 엔드포인트: 헬스체크
- Playwright로 X 로그인 및 타임라인 수집
- 최근 24시간 필터링
- JSON 형식으로 결과 반환

**주요 기능:**
- 쿠키/세션 저장으로 반복 로그인 방지
- 무한 스크롤 자동 처리
- Rate limiting 준수 (요청 간 딜레이)
- 원본 트윗 + 리트윗 구분

**기술 스택:**
- Node.js + Express
- Playwright (Chromium)
- 쿠키 저장: `playwright/cookies/` 디렉토리

### 2.3 n8n 워크플로우 구조

1. **Cron Trigger**: 매일 00:00 실행
2. **HTTP Request**: Playwright 서비스 호출
3. **Switch Node**: 테스트/프로덕션 모드 분기 (`ENABLE_AI_SUMMARY`)
4. **Data Transform**: 트윗 데이터 정제
5. **HTTP Request** (프로덕션만): Claude API로 요약 생성
6. **Discord Node**: 포맷팅된 메시지 전송
7. **Error Trigger**: 모든 에러를 Discord로 알림

---

## 3. 데이터 플로우

### 3.1 Step 1: 스케줄 트리거 (00:00)
```
n8n Cron Node → 매일 자정에 워크플로우 시작
```

### 3.2 Step 2: Playwright 크롤링

**요청:**
```json
POST http://playwright-service:3000/scrape
{
  "accounts": ["rauchg", "jarredsumner", "DarioAmodei", "karpathy", ...],
  "hours": 24,
  "includeRetweets": true
}
```

**응답:**
```json
{
  "success": true,
  "tweets": [
    {
      "id": "123...",
      "author": "DarioAmodei",
      "username": "DarioAmodei",
      "text": "Excited to announce...",
      "url": "https://x.com/DarioAmodei/status/123...",
      "timestamp": "2026-02-09T14:30:00Z",
      "isRetweet": false,
      "retweetedFrom": null,
      "likes": 1250,
      "retweets": 340,
      "replies": 89
    }
  ],
  "totalCount": 487,
  "accountsProcessed": 50,
  "accountsFailed": 0
}
```

### 3.3 Step 3: 데이터 정제 및 준비
- 중복 제거 (같은 리트윗)
- 타임스탬프 정렬 (최신순)
- 텍스트 전처리 (이모지, URL 정리)
- 통계 생성 (계정별 트윗 수)

### 3.4 Step 4: Claude API 요약 (프로덕션 모드만)

**요청:**
```json
POST https://api.anthropic.com/v1/messages
{
  "model": "claude-3-5-sonnet-20241022",
  "max_tokens": 2000,
  "messages": [{
    "role": "user",
    "content": "다음은 AI 인플루언서들의 최근 24시간 트윗입니다.
    주요 내용을 카테고리별로 요약해주세요:
    1) 주요 발표/뉴스
    2) 기술 논의
    3) 제품 업데이트
    4) 흥미로운 인사이트

    [트윗 데이터...]"
  }]
}
```

### 3.5 Step 5: Discord 전송

**테스트 모드:**
```json
{
  "content": "✅ **트윗 수집 완료**\n총 487개 트윗 수집 (50개 계정)\n\n주요 활동:\n- @DarioAmodei: 15개\n- @karpathy: 8개\n- @jarredsumner: 12개"
}
```

**프로덕션 모드 (AI 요약 포함):**
```json
{
  "embeds": [{
    "title": "🤖 AI 인플루언서 일일 요약",
    "description": "최근 24시간 동안 487개 트윗 분석 (2026-02-10)",
    "color": 5814783,
    "fields": [
      {
        "name": "📢 주요 발표",
        "value": "[Claude API 요약 결과...]"
      },
      {
        "name": "💡 기술 논의",
        "value": "[Claude API 요약 결과...]"
      },
      {
        "name": "🚀 제품 업데이트",
        "value": "[Claude API 요약 결과...]"
      }
    ],
    "timestamp": "2026-02-10T00:00:00Z",
    "footer": {
      "text": "50개 계정 모니터링 중"
    }
  }]
}
```

---

## 4. 에러 핸들링 및 복구 전략

### 4.1 Playwright 크롤링 에러

**발생 가능한 문제:**
- X 로그인 필요 (세션 만료)
- Rate limiting (요청 제한)
- 네트워크 타임아웃
- 페이지 구조 변경

**처리 방법:**
```javascript
// Playwright Service에서
try {
  await page.goto(url, { timeout: 30000 });
} catch (error) {
  if (error.name === 'TimeoutError') {
    // 재시도 (최대 3번)
    return { success: false, reason: 'timeout', retry: true };
  }
  // 치명적 에러는 즉시 반환
  return { success: false, reason: error.message, retry: false };
}
```

**n8n에서 재시도:**
- 실패 시 5분 대기 후 재시도 (최대 3회)
- 3회 실패 시 Discord로 에러 알림 전송

**Discord 알림 예시:**
```
❌ 크롤링 실패
원인: X 로그인 세션 만료
조치: 수동으로 로그인 필요
시간: 2026-02-10 00:05
```

### 4.2 Claude API 에러

**발생 가능한 문제:**
- API 키 만료/한도 초과
- 네트워크 오류
- Rate limit 도달

**처리 방법:**
```
n8n Error Trigger:
- 429 (Rate Limit) → 1분 대기 후 재시도
- 401 (Unauthorized) → Discord 알림 (API 키 확인 필요)
- 5xx (Server Error) → 재시도
- 실패 시 요약 없이 원본 트윗 리스트 전송
```

**Discord 알림 예시:**
```
⚠️ Claude API 한도 초과
요약 생성 실패 - 원본 트윗 리스트 전송
남은 한도: 0%
시간: 2026-02-10 00:01
```

### 4.3 Discord 전송 에러

**처리 방법:**
- Webhook URL 검증
- 메시지 크기 제한 (2000자) 초과 시 분할 전송
- 실패 시 로컬 파일로 저장 (`./logs/failed-reports/`)

### 4.4 전체 워크플로우 실패

**백업 메커니즘:**
```
최종 Catch Node:
→ Discord 에러 알림 전송
→ 실패 로그 파일 저장 (./logs/workflow-errors.json)
→ 다음날 자동 재시도
```

### 4.5 모니터링 및 알림 전략

**Discord 알림 유형:**
- ✅ 성공: "요약 완료 (487개 트윗 분석)"
- ⚠️ 경고: "일부 계정 크롤링 실패 (3/50)"
- ❌ 에러: "크롤링 실패 - X 로그인 필요"
- 🔄 재시도: "재시도 중... (2/3)"
- 💰 API 한도: "Claude API 한도 90% 도달"

**헬스체크:**
- Playwright 서비스: `GET /health` 엔드포인트
- n8n 워크플로우 실행 히스토리 확인 가능
- 성공 시 Discord에 ✅ 이모지 포함

---

## 5. 배포 및 설정 가이드

### 5.1 프로젝트 구조
```
twitter-ai-monitor/
├── docker-compose.yml
├── .env
├── .gitignore
├── README.md
├── docs/
│   └── plans/
│       └── 2026-02-10-twitter-ai-monitor-design.md
├── playwright-service/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/
│   │   ├── server.js           # Express 서버
│   │   ├── scraper.js          # Playwright 크롤링 로직
│   │   └── auth.js             # X 로그인 관리
│   └── cookies/                # X 로그인 세션 저장
├── n8n-data/                   # n8n 워크플로우 저장
│   └── workflows/
│       └── twitter-monitor.json
└── logs/                       # 에러 로그
    ├── workflow-errors.json
    └── failed-reports/
```

### 5.2 환경 변수 (.env)
```bash
# n8n 설정
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=your-secure-password-here

# Discord
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/your-webhook-url

# Claude API
ANTHROPIC_API_KEY=sk-ant-your-api-key-here

# X(Twitter) 계정
TWITTER_USERNAME=your-twitter-username
TWITTER_PASSWORD=your-twitter-password

# 테스트/프로덕션 모드
ENABLE_AI_SUMMARY=false  # 테스트 시 false, 프로덕션 시 true

# 모니터링할 계정 (쉼표 구분)
TWITTER_ACCOUNTS=rauchg,jarredsumner,wongmjane,addyosmani,codepo8,DarioAmodei,meag_han_c,felixrieseberg,gdb,adocomplete,JeffDean,alexandr_wang,sidbid,karpathy,dickson_tsai,johnschulman2,miramurati,janleike,AmandaAskell,dmwlff,mihail_eric,amorriscode,mikeyk,The_Whole_Daisy,bunjavascript,mattturck,AnthropicAI,trq212,Linatawfik9,alexalbert__,_catwu,soren_iverson,ianmiles,ylecun,naval,Suhail,graceclarke,o_hiraku,patio11,jaredpalmer,chan_k,kocienda,joulee,tkohackerspace,cnakazawa,stevenpemberton,rabois,mlevchin,paulg,ryanbreslow,moxie,vladquant,Me1zEzz
```

### 5.3 초기 설정 단계

#### Step 1: 프로젝트 클론 및 환경 설정
```bash
cd /Users/kmjnnhyk/DEV/twitter-ai-monitor
cp .env.example .env
# .env 파일을 편집하여 실제 값 입력
```

#### Step 2: X 로그인 세션 저장
첫 실행 시 수동으로 로그인이 필요합니다:
1. Playwright 서비스가 headed 모드로 Chrome 실행
2. X 로그인 페이지로 이동
3. 수동으로 로그인
4. 쿠키가 `playwright-service/cookies/` 디렉토리에 저장됨
5. 이후 자동으로 세션 재사용

#### Step 3: Discord Webhook 생성
1. Discord 서버 설정 → 연동 → 웹후크 생성
2. 웹후크 이름: "AI Monitor Bot"
3. URL 복사해서 `.env` 파일의 `DISCORD_WEBHOOK_URL`에 저장

#### Step 4: Claude API 키 발급
1. https://console.anthropic.com 접속
2. API Keys → Create Key
3. 키 복사해서 `.env` 파일의 `ANTHROPIC_API_KEY`에 저장

#### Step 5: Docker 실행
```bash
# Docker 컨테이너 빌드 및 실행
docker-compose up -d

# 로그 확인
docker-compose logs -f
```

#### Step 6: n8n 워크플로우 설정
1. 브라우저에서 http://localhost:5678 접속
2. 로그인 (N8N_BASIC_AUTH_USER / N8N_BASIC_AUTH_PASSWORD)
3. Import Workflow → `n8n-data/workflows/twitter-monitor.json` 선택
4. Cron 노드 설정 확인 (매일 00:00)
5. 환경 변수 연결 확인

### 5.4 테스트 실행

#### 테스트 모드 (AI 요약 없이)
```bash
# .env 파일에서 ENABLE_AI_SUMMARY=false 설정

# 수동 테스트 실행
curl -X POST http://localhost:5678/webhook-test/twitter-monitor

# 또는 n8n UI에서 "Execute Workflow" 버튼 클릭
```

**예상 결과:**
- Discord에 트윗 수집 통계만 전송됨
- Claude API 호출 없음 (비용 절약)

#### 프로덕션 모드 (AI 요약 포함)
```bash
# .env 파일에서 ENABLE_AI_SUMMARY=true 설정

# n8n 컨테이너 재시작
docker-compose restart n8n

# 테스트 실행
curl -X POST http://localhost:5678/webhook-test/twitter-monitor
```

**예상 결과:**
- Discord에 AI 요약 리포트 전송됨
- Claude API 비용 발생 (~$0.10-0.50)

### 5.5 자동 실행 확인
```bash
# n8n 워크플로우 활성화 상태 확인
# n8n UI에서 워크플로우 "Active" 토글이 ON인지 확인

# 다음날 00:00에 자동 실행됨
# Discord에서 결과 확인
```

---

## 6. 테스트 전략

### 6.1 Phase 1: 크롤링 검증 (Claude API 없이)

**목표:**
- Playwright 크롤링이 정상 작동하는지 확인
- Discord 메시지 전송 확인
- 비용 발생 없음

**구성:**
```bash
ENABLE_AI_SUMMARY=false
```

**예상 출력 (Discord):**
```
✅ 트윗 수집 완료
총 487개 트윗 수집 (50개 계정)

주요 활동:
- @DarioAmodei: 15개
- @karpathy: 8개
- @jarredsumner: 12개
- @AnthropicAI: 20개
...

실행 시간: 2026-02-10 00:05:32
소요 시간: 5분 32초
```

### 6.2 Phase 2: 전체 파이프라인 (Claude API 포함)

**목표:**
- AI 요약 기능 확인
- 전체 워크플로우 검증

**구성:**
```bash
ENABLE_AI_SUMMARY=true
```

**예상 출력 (Discord):**
```
🤖 AI 인플루언서 일일 요약

📢 주요 발표
- Anthropic, Claude 3.5 Opus 출시 발표
- OpenAI, GPT-5 로드맵 공개
...

💡 기술 논의
- Transformer 아키텍처의 새로운 최적화 기법
- RAG 시스템의 성능 개선 사례
...

🚀 제품 업데이트
- Vercel, AI SDK 2.0 베타 출시
- Bun 1.2 릴리스 (성능 개선)
...

실행 시간: 2026-02-10 00:07:15
분석한 트윗: 487개
모니터링 계정: 50개
```

---

## 7. 유지보수 및 확장

### 7.1 계정 추가/제거
```bash
# .env 파일에서 TWITTER_ACCOUNTS 수정
TWITTER_ACCOUNTS=기존계정,새계정1,새계정2

# n8n 재시작
docker-compose restart n8n
```

### 7.2 스케줄 변경
n8n UI에서 Cron 노드 수정:
- 매일 자정: `0 0 * * *`
- 매일 오전 9시: `0 9 * * *`
- 12시간마다: `0 */12 * * *`

### 7.3 로그 확인
```bash
# n8n 로그
docker-compose logs n8n

# Playwright 서비스 로그
docker-compose logs playwright-service

# 에러 로그 파일
cat logs/workflow-errors.json
```

### 7.4 비용 모니터링
- Claude API 사용량: https://console.anthropic.com/settings/usage
- 예상 월 비용: ~$3-15 (하루 1회 실행 기준)

### 7.5 향후 확장 가능성
- GitHub Issues/Discussions 모니터링 추가
- Hacker News AI 관련 포스트 수집
- Reddit r/MachineLearning 서브레딧 모니터링
- 주간 요약 리포트 생성
- Slack/Telegram 알림 지원

---

## 8. 트러블슈팅

### 8.1 Playwright 서비스가 시작되지 않음
```bash
# 로그 확인
docker-compose logs playwright-service

# 컨테이너 재시작
docker-compose restart playwright-service

# 완전 재빌드
docker-compose down
docker-compose build --no-cache playwright-service
docker-compose up -d
```

### 8.2 X 로그인 세션 만료
```
Discord 알림: ❌ 크롤링 실패 - X 로그인 필요
```

**해결:**
1. `playwright-service/cookies/` 디렉토리 삭제
2. Playwright 서비스를 headed 모드로 재실행
3. 수동으로 로그인
4. 세션 저장 확인

### 8.3 Discord 메시지가 전송되지 않음
- Webhook URL 확인
- Discord 서버 권한 확인
- 메시지 크기 제한 (2000자) 확인

### 8.4 n8n 워크플로우가 실행되지 않음
- 워크플로우 "Active" 상태 확인
- Cron 표현식 확인
- n8n 로그에서 에러 메시지 확인

---

## 9. 보안 고려사항

### 9.1 민감 정보 관리
- `.env` 파일을 절대 Git에 커밋하지 않음
- `.gitignore`에 추가:
  ```
  .env
  cookies/
  logs/
  n8n-data/
  ```

### 9.2 X(Twitter) 계정 보안
- 앱 전용 비밀번호 사용 권장
- 2FA 활성화 시 앱 비밀번호 필수

### 9.3 API 키 보호
- Claude API 키는 환경 변수로만 관리
- 정기적으로 키 로테이션
- 사용량 한도 설정

---

## 10. 참고 자료

- n8n 공식 문서: https://docs.n8n.io
- Playwright 문서: https://playwright.dev
- Claude API 문서: https://docs.anthropic.com
- Discord Webhook 가이드: https://discord.com/developers/docs/resources/webhook

---

**작성자:** Claude Code
**프로젝트 시작일:** 2026-02-10
**예상 구현 기간:** 2-3일
