# 설정 가이드

이 가이드는 Twitter AI Monitor를 처음 설정하는 방법을 단계별로 설명합니다.

## 1. Discord Webhook 생성

### Discord 서버 설정
1. Discord 서버에서 설정(⚙️) 클릭
2. **연동(Integrations)** 메뉴 선택
3. **웹후크(Webhooks)** 클릭
4. **새 웹후크(New Webhook)** 버튼 클릭

### Webhook 설정
1. 웹후크 이름: `AI Monitor Bot`
2. 채널 선택: 알림을 받을 채널 선택
3. **웹후크 URL 복사** 버튼 클릭

### .env 파일에 추가
```bash
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/1234567890/abcdefghijklmnop
```

## 2. X(Twitter) 계정 설정

### .env 파일에 추가
```bash
TWITTER_USERNAME=your_twitter_username
TWITTER_PASSWORD=your_twitter_password
```

**보안 팁:**
- 2FA가 활성화되어 있다면 앱 전용 비밀번호를 사용하세요
- 메인 계정 대신 별도의 모니터링 전용 계정을 만드는 것을 권장합니다

## 3. Claude API 키 발급 (프로덕션 모드용)

### API 키 생성
1. https://console.anthropic.com 접속
2. 로그인 또는 계정 생성
3. **API Keys** 메뉴로 이동
4. **Create Key** 버튼 클릭
5. 키 이름 입력: `twitter-monitor`
6. 생성된 키 복사

### .env 파일에 추가
```bash
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxx
```

**비용 관리:**
- 사용량 확인: https://console.anthropic.com/settings/usage
- 예상 비용: 하루 $0.10-0.50 (약 월 $3-15)
- 한도 설정 가능

## 4. 환경 변수 설정

### .env 파일 생성
```bash
cp .env.example .env
```

### 필수 변수 설정
```bash
# n8n 로그인 정보
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=your-secure-password

# Discord Webhook
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...

# X(Twitter) 계정
TWITTER_USERNAME=your_username
TWITTER_PASSWORD=your_password

# Claude API (프로덕션 모드용)
ANTHROPIC_API_KEY=sk-ant-...

# 모드 설정 (테스트 시작)
ENABLE_AI_SUMMARY=false
```

## 5. Docker 실행

### 서비스 시작
```bash
# 빌드 및 시작
docker-compose up -d

# 로그 확인
docker-compose logs -f
```

### 서비스 확인
```bash
# Playwright 서비스 헬스체크
curl http://localhost:3000/health

# n8n 접속
open http://localhost:5678
```

## 6. n8n 워크플로우 임포트

### n8n 접속
1. 브라우저에서 http://localhost:5678 열기
2. 로그인 (N8N_BASIC_AUTH_USER / N8N_BASIC_AUTH_PASSWORD)

### 워크플로우 임포트
1. 좌측 메뉴에서 **Workflows** 클릭
2. **Import from File** 선택
3. `n8n-data/workflows/twitter-monitor.json` 파일 선택
4. **Import** 버튼 클릭

### 워크플로우 활성화
1. 임포트된 워크플로우 열기
2. 우측 상단 **Inactive** 토글을 **Active**로 변경
3. 저장

## 7. 첫 테스트 실행

### 테스트 모드 확인
```bash
# .env 파일에서 확인
ENABLE_AI_SUMMARY=false
```

### 수동 실행
n8n UI에서:
1. 워크플로우 열기
2. **Execute Workflow** 버튼 클릭
3. 실행 결과 확인

또는 CLI에서:
```bash
./test-scraper.sh
```

### 예상 결과
Discord에 다음과 같은 메시지가 도착해야 합니다:
```
✅ 트윗 수집 완료 (테스트 모드)

총 487개 트윗 수집 (50개 계정)

주요 활동:
- @DarioAmodei: 15개
- @karpathy: 8개
- @jarredsumner: 12개
...
```

## 8. 프로덕션 모드 전환

### AI 요약 활성화
```bash
# .env 파일 수정
ENABLE_AI_SUMMARY=true
```

### n8n 재시작
```bash
docker-compose restart n8n
```

### 테스트 실행
n8n UI에서 워크플로우를 다시 실행하고 Discord에서 AI 요약 리포트 확인

## 9. 스케줄 확인

### Cron 설정 확인
n8n 워크플로우의 "Daily Trigger" 노드:
- 기본값: `0 0 * * *` (매일 자정)
- 수정 가능: 원하는 시간으로 변경

### 자동 실행 확인
- 다음날 자정에 자동으로 실행됩니다
- Discord에서 결과를 확인하세요

## 10. 문제 해결

### X 로그인 실패
```
Discord: ❌ 크롤링 실패 - X 로그인 필요
```

**해결:**
1. `playwright-service/cookies/` 디렉토리 삭제
2. Docker 컨테이너를 headed 모드로 재실행:
   ```bash
   # docker-compose.yml에서 HEADLESS=false 설정
   # 또는
   docker-compose down
   docker-compose up
   ```
3. 브라우저가 열리면 수동으로 X에 로그인
4. 로그인 완료 후 쿠키가 자동 저장됨

### Discord 메시지 안 옴
- Webhook URL이 올바른지 확인
- Discord 서버 권한 확인
- n8n 로그 확인: `docker-compose logs n8n`

### Claude API 에러
```
Discord: ⚠️ Claude API 한도 초과
```

**해결:**
- https://console.anthropic.com/settings/usage 에서 사용량 확인
- 한도 증가 또는 테스트 모드로 전환

### Playwright 서비스 시작 안 됨
```bash
# 로그 확인
docker-compose logs playwright-service

# 재빌드
docker-compose down
docker-compose build --no-cache playwright-service
docker-compose up -d
```

## 11. 계정 관리

### 모니터링 계정 추가/제거
`.env` 파일에서 `TWITTER_ACCOUNTS` 수정:
```bash
TWITTER_ACCOUNTS=account1,account2,account3,new_account
```

### 변경사항 적용
```bash
docker-compose restart n8n
```

## 12. 로그 및 모니터링

### 로그 확인
```bash
# 모든 서비스 로그
docker-compose logs -f

# 특정 서비스만
docker-compose logs -f playwright-service
docker-compose logs -f n8n
```

### 에러 로그 파일
- `logs/workflow-errors.json`: n8n 워크플로우 에러
- `logs/failed-reports/`: 전송 실패한 리포트

## 다음 단계

설정이 완료되었다면:
1. ✅ 테스트 모드로 며칠 실행해보기
2. ✅ 결과 확인 및 계정 리스트 조정
3. ✅ 프로덕션 모드로 전환
4. ✅ 매일 자동 실행 확인

문제가 발생하면 [트러블슈팅 가이드](../README.md#troubleshooting)를 참조하세요.
