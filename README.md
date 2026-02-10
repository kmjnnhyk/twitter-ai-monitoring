# Twitter AI Influencer Monitor 🤖

매일 밤 12시, AI 관련 인플루언서들의 X(Twitter) 피드를 자동으로 크롤링하여 Discord로 요약 보고하는 시스템입니다.

## Features

- 🕐 **자동 스케줄링**: 매일 자정에 자동 실행
- 🎭 **Playwright 크롤링**: 안정적인 브라우저 자동화
- 🤖 **AI 요약**: Claude API로 핵심 내용 요약
- 💬 **Discord 알림**: 실시간 결과 및 에러 알림
- 🧪 **테스트 모드**: API 비용 없이 크롤링 테스트 가능
- 🐳 **Docker 배포**: 간편한 설치 및 실행

## Architecture

```
n8n (Scheduler & Orchestrator)
    ↓
Playwright Service (Web Scraper)
    ↓
Claude API (AI Summarizer)
    ↓
Discord Webhook (Notifications)
```

## Quick Start

**⚡ 5분 안에 시작하기:** [QUICKSTART.md](QUICKSTART.md)

**📖 상세 설정 가이드:** [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)

### TL;DR

```bash
# 1. 환경 설정
cp .env.example .env
# Edit .env with your credentials

# 2. Docker 실행
docker-compose up -d

# 3. n8n 접속
open http://localhost:5678

# 4. 워크플로우 임포트 및 활성화
# Import n8n-data/workflows/twitter-monitor.json

# 5. 테스트 실행
./test-scraper.sh
```

## Testing

### Test Mode (No API costs)
```bash
# In .env
ENABLE_AI_SUMMARY=false

# Manually trigger
curl -X POST http://localhost:5678/webhook-test/twitter-monitor
```

Expected output in Discord: Simple tweet statistics

### Production Mode (With AI summary)
```bash
# In .env
ENABLE_AI_SUMMARY=true

# Restart n8n
docker-compose restart n8n
```

Expected output in Discord: AI-generated summary report

## Configuration

### Add/Remove Twitter Accounts
Edit `TWITTER_ACCOUNTS` in `.env`:
```bash
TWITTER_ACCOUNTS=account1,account2,account3
```

### Change Schedule
Edit Cron node in n8n:
- Daily at midnight: `0 0 * * *`
- Daily at 9 AM: `0 9 * * *`
- Every 12 hours: `0 */12 * * *`

## Monitoring

All status updates and errors are sent to Discord:
- ✅ Success: "Summary complete (487 tweets analyzed)"
- ⚠️ Warning: "Some accounts failed (3/50)"
- ❌ Error: "Scraping failed - X login required"
- 🔄 Retry: "Retrying... (2/3)"

## Cost Estimation

- **Playwright Service**: Free (runs locally)
- **n8n**: Free (self-hosted)
- **Claude API**: ~$0.10-0.50 per day
- **Total**: ~$3-15 per month

## Troubleshooting

### Playwright service not starting
```bash
docker-compose logs playwright-service
docker-compose restart playwright-service
```

### X login session expired
```
Discord: ❌ Scraping failed - X login required
```
Solution: Delete `playwright-service/cookies/` and re-login

### Discord messages not sending
- Check webhook URL in `.env`
- Verify Discord server permissions

## Documentation

- [Design Document](docs/plans/2026-02-10-twitter-ai-monitor-design.md)
- [n8n Documentation](https://docs.n8n.io)
- [Playwright Documentation](https://playwright.dev)
- [Claude API Documentation](https://docs.anthropic.com)

## Project Structure

```
twitter-ai-monitor/
├── docker-compose.yml          # Docker services configuration
├── .env                        # Environment variables (not in git)
├── .env.example               # Environment template
├── playwright-service/        # Web scraping service
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js          # Express API server
│       ├── scraper.js         # Playwright scraping logic
│       └── auth.js            # X authentication
├── n8n-data/                  # n8n workflows and data
│   └── workflows/
└── logs/                      # Error logs and failed reports
```

## License

MIT

## Author

Built with Claude Code
