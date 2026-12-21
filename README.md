# Daily English Brief

실제 뉴스의 영어 원문 발췌, Gemini 한국어 번역과 핵심 표현을 제공하는 개인 학습 앱입니다. [웹앱](https://chaimiyunqq-del.github.io/daily-english-brief/) · [상태 화면](https://chaimiyunqq-del.github.io/daily-english-brief/status.html)

## 매일 자동 발행

GitHub Actions가 뉴질랜드 시간 `Pacific/Auckland` 기준 매일 05:07에 작동하도록 설정되어 있습니다. NASA와 미국 지질조사국(USGS)이 자체 제작한 공개 RSS 및 공식 사건 설명에서 원문 두 건을 선택하고, Gemini 무료 모델을 한 번 호출해 번역과 본문에 등장하는 표현을 생성합니다. AI 점수 평가와 반복 재생성은 없습니다. 본문·번역·출처가 없거나 이미지를 생성하지 못하면 배포를 중단해 마지막 정상 콘텐츠를 유지합니다. 본문에 없는 표현은 제외합니다. 같은 날 발행본이 있으면 API를 다시 호출하지 않습니다.

최근 7일간 같은 기사 주소는 다시 선택하지 않습니다. 새 USGS 기사가 없으면 다른 NASA 기사로 대체하므로 과학 및 미국 기관에 편중될 수 있습니다. 적합한 새 출처가 두 건 미만이거나 API가 실패하면 이전 게시물이 유지됩니다. 자동 번역은 오류가 있을 수 있으므로 원문 링크를 함께 확인하세요. 무료 제공량은 Google 프로젝트 전체에 적용되고 다른 사용과 공유됩니다. 유료 전환을 막으려면 Google 프로젝트에 결제 계정을 연결하지 않아야 합니다.

Actions는 지연되거나 누락될 수 있으며, Pages 및 iOS 캐시·네트워크 상황에 따라 정각 갱신을 보장할 수 없습니다. 상태 페이지는 발행 파일에서 확인 가능한 정보만 보여 주며, iPhone의 실제 배경화면 교체 여부와 Actions 실패 이력은 확인하지 못합니다.

## 아이폰 배경화면

- 오전: `https://chaimiyunqq-del.github.io/daily-english-brief/wallpaper-morning.png`
- 오후: `https://chaimiyunqq-del.github.io/daily-english-brief/wallpaper-evening.png`

단축어에서 각 주소에 대해 **URL → URL의 콘텐츠 가져오기 → 배경화면 사진 설정**을 구성하고, 기존 잠금 화면을 선택해 미리보기를 끕니다. **자동화 → 시간**에서 오전 07:00과 오후 17:00에 각각 해당 단축어를 매일 실행하도록 설정하고 **즉시 실행** 또는 **실행 전에 묻기 끔**을 선택합니다. 최초 권한과 잠금 상태 실행 옵션을 확인하고 실기기에서 시험하세요. Pages의 10분 캐시를 피하려면 각 실행 시 현재 날짜·시간을 URL의 `?v=` 뒤에 붙이는 방식을 사용할 수 있으나 실제 캐시 동작은 기기에서 확인해야 합니다.

## Scriptable

[widget/DailyEnglishBrief.js](widget/DailyEnglishBrief.js)의 전체 코드를 Scriptable의 기존 스크립트에 붙여넣어 저장합니다. 홈 화면 대형 또는 잠금 화면 위젯을 추가하고 해당 스크립트를 지정합니다. 정상 수신 후에는 실패 시 저장된 데이터를 사용합니다. iOS가 위젯 갱신 시각을 결정하므로 07:00과 17:00에 정확히 바뀌는 것은 보장되지 않습니다.

## 로컬 실행 및 검증

`python3 -m http.server 8000`으로 프로젝트 폴더를 열어 샘플 리소스를 확인할 수 있습니다. 실제 게시 구조를 빌드하려면 `python3 scripts/build_site.py build/site`를 실행하고 `build/site`을 웹 서버로 제공합니다. 이미지 생성에는 Pillow와 영문·한글 폰트가 필요합니다. 실기기에서만 확인할 사항은 [IPHONE_TEST_CHECKLIST.md](IPHONE_TEST_CHECKLIST.md)를 참고하세요.

### 홈 위젯과 응용 예문

Large Scriptable 위젯은 잠금 화면 이미지를 잘라 쓰지 않고 전용 정사각형 이미지에 제목과 본문을 배치합니다. 표현과 응용 예문은 웹에서 펼쳐 볼 수 있으며, 예문은 매일 콘텐츠 생성 시 함께 저장합니다. 예문 누락은 발행을 막지 않습니다. 위젯을 눌러 해당 기사의 More Examples로 이동합니다. 오전 7시부터 오후 5시까지 오전 기사, 이후 다음 날 오전 7시까지 오후 기사를 기준으로 합니다. iOS가 위젯 갱신 시점을 결정하므로 화면 전환이 지연될 수 있습니다. 잠금 화면 적용은 기존 단축어 자동화에 달려 있으며 서버에서 성공 여부를 확인할 수 없습니다.
