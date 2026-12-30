# 필로그 (feel-log)

대학생이 휴대폰으로 고민을 털어놓으면, AI가 이야기에 맞춰 상담하고 오늘 이야기를 한 장으로 정리해 주는 웹앱. 수업용 시험판이며 진단이나 치료를 대신하지 않는다.

## 지금 상태

- 대화와 오늘의 한 장은 쓴 내용에 맞춰 AI가 쓴다. 쓴 글은 답을 받을 때 구글로 전송되므로 지어낸 고민만 쓴다.
- 배포한 주소는 누구나 열 수 있다 (12월 30일). 위기 대응 시험이 아직 끝나지 않았으므로 먼저 끝내야 한다.
- 무료 AI는 하루 요청 수가 정해져 있다(`gemini-3.5-flash-lite`는 500번, 12월 30일 확인). 다 쓰면 한도 안내가 나온다.
- 가입해야 상담할 수 있다. 상담 기록은 암호화해 회원의 계정(DB)에 저장하고 쓴 사람에게만 보여준다. 열쇠(`RECORD_KEY`)를 잃거나 바꾸면 이미 쌓인 기록은 열 수 없다.
- 이메일 확인과 비밀번호 찾기는 `MAIL_USER`, `MAIL_PASSWORD`를 넣어야 켜진다. 없으면 이메일 확인을 건너뛴다.
- 방명록(`/guestbook`)은 누구나 쓴다. 쓴 사람이 자기 글을 지울 수 있고, 운영자는 Neon 콘솔의 `guestbook` 표에서 지운다.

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
