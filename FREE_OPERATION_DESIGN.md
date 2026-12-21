# 무료 우선 운영 설계 검토

기준: 2026-12-21. 이 문서는 설계이며 실제 뉴스 수집, AI 호출, 예약 발행 또는 배포는 아직 구현·실행하지 않았다. 가격과 한도는 변경될 수 있으므로 적용 직전 계정별 설정과 공식 문서를 다시 확인한다.

## 권장 구조

1. GitHub Actions의 무료 표준 Linux 실행 환경에서 예약 작업을 시작한다. `Pacific/Auckland` 시간대 지원 스케줄을 이용하되 7시 정확한 발행은 보장하지 않는다. 지연을 줄이려면 7시 이전 준비를 검토하고 실제 게시 시각과 데이터 신선도를 표시한다.
2. 사용 조건이 확인된 뉴스 RSS의 제목·날짜·설명·원본 링크를 수집해 중복을 줄인다. RSS 공개 여부와 재배포, AI 전송, 파생 콘텐츠 허용은 별개이므로 매체별 약관을 먼저 확인한다. RSS 요약이 사실 근거로 충분하지 않으면 해당 기사는 제외한다.
3. AI 제공자 인터페이스를 `generate(evidence) -> structured draft`로 분리하고 `AI_PROVIDER=gemini|openai|none` 같은 서버 설정으로 선택한다. 기본값은 무료 제공자만, 무효 설정·한도 초과·오류 시 유료 제공자로 자동 전환하지 않고 실패 처리한다. 각 제공자 키는 Actions secrets에서만 사용한다. OpenAI 선택은 유료 사용에 대한 별도 승인 후 가능하다.
4. 출처 URL은 수집 레코드에서만 결합하고 모델 출력을 신뢰하지 않는다. 사실 근거 연결, 날짜·표현·단어 수·필수 필드 검증 후에만 JSON 및 PNG를 생성한다. 자동 검증은 사실성을 보장하지 않는다. 실패하거나 근거가 빈약하면 지난 정상 발행본을 유지하고 날짜·오류를 표시한다.
5. 검증된 정적 웹앱, JSON, 일자별 PNG 및 고정 `wallpaper.png`를 HTTPS 정적 호스팅에 게시한다. iPhone 단축어가 고정 URL을 내려받아 배경화면으로 설정한다. 버전별 파일과 짧은 캐시 또는 재검증 정책을 고려하고 실제 단축어에서 갱신을 검증한다. 정적 호스팅은 로컬 서버의 `no-store` 헤더를 자동으로 이어받지 않으므로 제공자별 헤더 설정이 필요하다.
6. 발행은 중복 실행에 안전하게 날짜 기준으로 처리하고, JSON과 이미지의 버전이 어긋나지 않도록 함께 게시한다. 작업 실패·지연은 로그와 발행 시각으로 확인한다.

## 후보 및 한계

- GitHub Actions: 공개 저장소의 표준 GitHub 호스티드 실행은 무료. 개인 무료 계정의 비공개 저장소 표준 실행은 월 2,000분과 500 MB 아티팩트가 포함되며 다른 작업과 공유한다. 무료량 초과 시 계정의 결제·예산 설정에 따라 중지 또는 과금될 수 있으므로 사용 전 확인한다. [요금](https://docs.github.com/en/billing/concepts/product-billing/github-actions) [일정 문법](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onschedule)
- GitHub Pages: GitHub Free에서는 공개 저장소가 필요하며 게시물도 공개된다. [제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). 개인 학습용이라도 공개 배포는 RSS 및 파생물 이용 조건을 따로 확인해야 한다.
- 대안 Cloudflare Pages: 무료 정적 요청, 월 500회 빌드, 최대 파일 20,000개 및 파일당 25 MiB. 계정 및 사용 조건을 확인해야 한다. [제한](https://developers.cloudflare.com/pages/platform/limits/) [정적 요청](https://developers.cloudflare.com/pages/functions/routing/)
- 무료 AI 후보 Gemini API: 일부 모델에 무료 입력·출력이 제공되지만 모델, 계정, 지역에 따라 가용성과 RPM/TPM/RPD 한도가 다르다. 실제 수치는 해당 프로젝트의 AI Studio에서 확인한다. 무료 사용 데이터는 제품 개선에 사용될 수 있다. 결제 계정 연결 및 유료 전환 금지. [가격](https://ai.google.dev/gemini-api/docs/pricing) [제한](https://ai.google.dev/gemini-api/docs/rate-limits)
- Pages 및 웹앱은 공개 URL이고 비밀 저장소가 아니다. 제공자 키를 JS·이미지·JSON·로그·공개 Git 이력에 넣지 않는다. 공개 데이터에 개인정보나 라이선스상 게시가 허용되지 않는 콘텐츠를 포함하지 않는다.

## 구현 전 확인 사항

- 현 이미지 렌더러는 `/System/Library/Fonts`의 macOS 전용 폰트에 의존하므로 Linux용 라이선스가 확인된 영문·한글 폰트 경로를 설정하고 샘플 세 장을 다시 렌더링해야 한다.
- 호스팅은 정적 파일을 제공한다. 현재 `/wallpaper.png`는 로컬 Python 동적 엔드포인트이므로 정적 배포용 PNG 생성 및 경로·캐시 설정이 별도로 필요하다.
- 이미지 기반 Scriptable 위젯은 현재 특정 샘플에 묶여 있다. 실제 에디션에 맞는 이미지와 기사 URL을 일관되게 게시하도록 일반화해야 한다.
- GitHub 스케줄 지연, 실패·중단 및 저장소 비활성화, iOS 단축어 실행·네트워크 실패를 시험한다. 유료 결제 연결, 가입, 실제 API 호출 및 공개 배포는 이 문서 작성으로 수행되지 않았다.
