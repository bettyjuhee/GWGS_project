# 필로그 (feel-log)

대학생이 휴대폰으로 고민을 털어놓으면, AI가 이야기에 맞춰 상담하고 오늘 이야기를 한 장으로 정리해 주는 웹앱. 수업용 시험판이며 진단이나 치료를 대신하지 않는다.

## 지금 상태

- 화면은 예시 문장으로 움직인다. 무엇을 써도 정해진 답이 나오며, 위험한 말을 알아보지 못한다. AI를 연결하기 전에는 다른 사람에게 쓰게 하지 않는다.
- 기록은 저장되지 않는다. 새로고침하면 사라진다.
- AI 상담(`/api/chat`)과 한 장 만들기(`/api/card`) 서버는 만들어져 있다.
- DB는 없다.

## 실행

```bash
npx pnpm@12.3.4 install
cp .env.example .env   # GEMINI_API_KEY를 채운다
npm run dev            # http://localhost:3000
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run check` | 타입 검사와 자동 시험 |
| `npm run build` | 배포용 빌드 |
| `npm run design:board` | 모든 화면을 펼친 `design-out/board.html`과 눌러 보는 `design-out/app.html` |
| `npm run test:ai` | 실제 AI로 위기 대응과 상담 품질 시험 (요청 한도를 쓴다) |

## 문서

- [PRD](docs/feel-log-mvp-prd.md): 무엇을 만드는지 (기준 문서)
- [화면기획서](docs/feel-log-screen-spec.md): 화면과 문구
- [스프린트 계획](docs/feel-log-sprint-plan.md): 순서와 진행 상황
- [디자인](docs/exdesign.md): 색, 글자, 모양
- [디자인 개선 계획](docs/feel-log-design-plan.md): 화면을 고치는 순서와 완료 기준
- [AI 시험 기록](docs/ai-test-log.md)
