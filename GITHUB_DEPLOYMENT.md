# GitHub Pages 샘플 배포 안내

## 현재 상태

배포용 워크플로 `.github/workflows/pages.yml`은 `main`에 반영되거나 수동 실행될 때 **샘플 정적 사이트만** 생성·배포한다. API 호출, RSS 수집, 실제 뉴스 발행, 자동 일일 갱신은 수행하지 않는다. `scripts/build_site.py`는 공개할 파일을 허용 목록으로 복사하므로 소스, 테스트, 설정, 위젯 코드, 로컬 환경값은 Pages 산출물에 포함되지 않는다. 공개 저장소라면 산출물과 별개로 저장소에 올라간 모든 추적 파일과 Git 이력 역시 공개된다. 로컬 위젯 IP 설정, 환경 파일, 키는 `.gitignore`로 제외했지만 이미 추적된 비밀이나 다른 파일의 비밀을 자동으로 차단하지는 않는다. 개인 사진은 업로드하지 않는다.

현재 GitHub 연결이 없고 원격 저장소가 없으므로 온라인 배포와 실제 URL은 아직 존재하지 않는다. GitHub Free의 Pages는 공개 저장소를 지원한다. 무료 비공개 저장소의 Actions 사용량은 별도 한도가 있으며 GitHub Free 비공개 저장소에서 Pages를 이용할 수 없다. 저장소 공개 여부와 별개로 Pages 웹사이트는 공개다. [Pages 요건](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Actions 요금](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## 사용자가 할 계정 연결

1. GitHub 계정에 로그인한다. 계정이 없다면 가입 여부와 약관을 직접 확인한다. 유료 플랜이나 결제 수단은 필요하지 않으며 선택하지 않는다.
2. 공개 저장소를 만들기 전에 이 프로젝트가 공개되는 점을 확인한다. 저장소 이름은 예를 들어 `daily-english-brief`로 지정할 수 있다. GitHub Free의 무료 Pages를 사용하려면 **Public**을 선택한다. 기존 FrenchLab 저장소를 사용하지 않는다.
3. 빈 저장소를 만든 뒤 주소를 제공하거나, 이 Mac에서 GitHub CLI를 설치·인증하고 연결 상태를 알려준다. Git 자격 증명과 비밀번호, API 키는 채팅이나 프로젝트 파일에 붙여넣지 않는다. 생성·업로드 과정에서 README 자동 생성은 생략하면 충돌이 줄어든다.
4. 저장소 업로드 후 **Settings → Pages → Build and deployment → Source → GitHub Actions**를 선택한다. **Actions → Deploy sample site → Run workflow**로 시험 실행하고 `github-pages` 환경에 필요한 승인 요청이 있으면 직접 확인한다.
5. Pages 설정 또는 Actions 배포 결과의 실제 주소를 확인한다. 프로젝트 사이트의 일반적인 형태는 `https://<계정명>.github.io/<저장소명>/`이며 고정 이미지 경로는 그 뒤의 `wallpaper.png`다. 실제 배포 전에는 주소가 확정되지 않는다.
6. iPhone Safari에서 사이트와 `wallpaper.png`를 확인하고 단축어 URL을 실제 HTTPS 이미지 주소로 교체한다. 현재 이미지는 고정 샘플이므로 자동으로 바뀌지 않는다. GitHub Pages의 캐시 갱신과 단축어 실제 동작은 게시 후 시험이 필요하다.

## 실제 자동 발행 전에 필요한 일

- AI 처리와 공개 게시가 명확히 허용된 RSS 출처를 선정하고 조건과 사용 범위를 기록한다. Guardian은 자사 콘텐츠의 AI 관련 사용에 제한이 있어 현재 사용하지 않는다.
- 무료 AI 계정의 실제 모델별 요청·토큰 한도를 확인하고 품질을 실측한다. 계정 생성이나 무료 API 가입도 사용자 승인 전 수행하지 않는다.
- `scripts/pipeline.py`는 실험적 수집·Gemini 초안·검증·PNG 생성 코드이며 `config/feeds.json`은 비어 있다. OpenAI 전환, 사실 검증 및 자동 게시, 영구 아카이브 업데이트, Linux 폰트, 실제 뉴스 위젯 이미지 및 자동 예약 배포는 아직 완성되지 않았다. 실제 유료 호출은 사용자의 별도 승인 전 금지한다.
- GitHub 스케줄은 `Pacific/Auckland` 시간대를 지원하지만 지연 또는 누락될 수 있다. 오전 7시 이전 준비를 목표로 여유 있게 실행하고 실패 시 이전 정상 배포를 유지해야 한다. 정확한 시각의 성공은 보장할 수 없다. [스케줄 제한](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
