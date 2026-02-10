# Quick Start Guide 🚀

5분 안에 Twitter AI Monitor를 실행하세요!

## Prerequisites

- ✅ Docker Desktop 설치됨
- ✅ Discord 서버 권한 있음
- ✅ X(Twitter) 계정 있음

## Step 1: 환경 설정 (2분)

```bash
# 프로젝트 디렉토리로 이동
cd /Users/kmjnnhyk/DEV/twitter-ai-monitor

# 환경 변수 파일 생성
cp .env.example .env

# .env 파일 편집
nano .env  # 또는 원하는 에디터 사용
```

### 최소 필수 설정:
```bash
# n8n 로그인
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=mypassword123

# Discord (https://discord.com/developers 에서 생성)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_URL

# Twitter
TWITTER_USERNAME=your_username
TWITTER_PASSWORD=your_password

# 테스트 모드 (비용 없음)
ENABLE_AI_SUMMARY=false
```

## Step 2: Docker 실행 (1분)

```bash
# 모든 서비스 시작
docker-compose up -d

# 로그 확인 (선택사항)
docker-compose logs -f
```

서비스가 시작되면:
- ✅ Playwright Service: http://localhost:3000
- ✅ n8n: http://localhost:5678

## Step 3: n8n 워크플로우 활성화 (1분)

1. 브라우저에서 http://localhost:5678 열기
2. 로그인 (.env의 사용자명/비밀번호)
3. **Workflows** → **Import from File**
4. `n8n-data/workflows/twitter-monitor.json` 선택
5. 워크플로우 열기 → 우측 상단 **Active** 토글 ON

## Step 4: 첫 테스트 (1분)

### 옵션 A: n8n UI에서
1. 워크플로우에서 **Execute Workflow** 버튼 클릭
2. 실행 완료 대기 (2-5분)
3. Discord에서 결과 확인

### 옵션 B: CLI에서
```bash
./test-scraper.sh
```

## 테스트 모드 결과 예시

Discord에 다음과 같은 메시지가 도착합니다:

```
✅ 트윗 수집 완료 (테스트 모드)

총 487개 트윗 수집 (50개 계정)

주요 활동:
- @DarioAmodei: 15개
- @karpathy: 8개
- @jarredsumner: 12개
- @AnthropicAI: 20개
...

실행 시간: 2026-02-10T00:05:32Z
소요 시간: 5분 32초
```

## 프로덕션 모드 (AI 요약)

테스트가 성공했다면 AI 요약을 활성화하세요:

```bash
# .env 파일 수정
ENABLE_AI_SUMMARY=true
ANTHROPIC_API_KEY=sk-ant-your-key-here

# n8n 재시작
docker-compose restart n8n
```

이제 Discord에서 AI가 요약한 리포트를 받습니다! 🤖

## 자동 스케줄

워크플로우가 Active 상태면 매일 자정에 자동 실행됩니다.

## 문제 해결

### Discord 메시지가 안 옴
```bash
# n8n 로그 확인
docker-compose logs n8n

# Webhook URL 확인
echo $DISCORD_WEBHOOK_URL
```

### X 로그인 실패
```bash
# 쿠키 삭제 후 재시도
rm -rf playwright-service/cookies/*
docker-compose restart playwright-service
```

### 서비스가 시작 안 됨
```bash
# 재빌드
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

## 다음 단계

- 📖 [상세 설정 가이드](docs/SETUP_GUIDE.md)
- 📋 [디자인 문서](docs/plans/2026-02-10-twitter-ai-monitor-design.md)
- 🐛 [이슈 리포트](https://github.com/your-repo/issues)

## 명령어 치트시트

```bash
# 서비스 시작
docker-compose up -d

# 서비스 중지
docker-compose down

# 로그 확인
docker-compose logs -f

# 특정 서비스 재시작
docker-compose restart n8n
docker-compose restart playwright-service

# 상태 확인
docker-compose ps

# n8n 접속
open http://localhost:5678

# Playwright 헬스체크
curl http://localhost:3000/health
```

Happy monitoring! 🎉
