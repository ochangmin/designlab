# BIPKO Studio

브라우저에서 동작하는 디자인·레이아웃 보드입니다. 다중 페이지 문서, 벡터 요소 모델,
템플릿, 그리고 화면과 동일한 결과를 내는 내보내기를 갖추고 있습니다.

[BIPKO](https://bipko.ai/)가 아이디어에서 영상까지를 잇는다면, Studio는 그 과정에서
계속 필요한 정지 이미지 — 썸네일, 포스터, 슬라이드 — 를 만드는 자리입니다. 지금은
독립 제품이고, 나중에 BIPKO로 흡수될 수 있게 만들어져 있습니다: [BRAND.md](BRAND.md).

**데모: <https://ochangmin.github.io/designlab/>** — `main`에 푸시하면
[GitHub Actions](.github/workflows/pages.yml)가 타입 검사·테스트·빌드를 거쳐 배포합니다.

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # 타입 검사 + 단위 테스트
npm run build      # dist/ 로 정적 빌드
```

Node 22.19 이상이 필요합니다(`package.json#engines`). 런타임 의존성은
React와 ReactDOM 둘뿐이며, 상태 관리·캔버스·아이콘 라이브러리는 쓰지 않습니다.

## 기능

**문서**

- 다중 페이지, 페이지 추가·복제·삭제·순서 변경
- 10가지 문서 크기 프리셋과 직접 입력, 작업 중 크기 변경
- 자동 저장(디바운스 700ms), 프로젝트 목록, `.designlab.json` 가져오기·내보내기
- 로그아웃 상태에서는 이 브라우저에, 로그인하면 계정에 저장
- 업로드한 이미지는 문서가 아니라 이미지 저장소에 들어갑니다 — 로그아웃 상태에서는
  브라우저의 IndexedDB, 로그인하면 회원 전용 Storage 버킷

**요소**

- 도형 10종(사각형·원·삼각형·마름모·오각형·육각형·별·화살표·말풍선·선)
- 텍스트: 글꼴 10종(한글 글꼴 3종 포함), 굵기, 자간, 줄 간격, 정렬, 대문자, 밑줄, 기울임
- 이미지 업로드(PNG·JPEG·WebP·GIF·SVG, 8MB 한도)와 밝기·대비·채도·흑백·블러 보정
- 아이콘 25종, 단색/그라디언트 채우기, 외곽선, 점선, 그림자

**편집**

- 드래그 이동, 8방향 크기 조절, 회전(Shift로 15° 스냅), 회전된 요소도 정확히 처리
- 요소·페이지 가장자리와 중심에 대한 정렬 스냅 가이드
- 마키 선택, Shift 다중 선택, 그룹/그룹 해제, 잠금, 숨김
- 정렬 6종, 균등 분배, z-순서 변경, 페이지 중앙 배치
- 제스처 단위 실행 취소/다시 실행(최대 80단계)
- 캔버스에서 더블클릭해 바로 텍스트 편집, 입력에 따라 상자 높이 자동 조정

**내보내기**

- PNG / JPG (1×·2×·3×), SVG, PPTX(파워포인트), PDF, 편집용 JSON
- 다중 페이지 일괄 내보내기

**가져오기**

- `.pptx` — 슬라이드·도형·텍스트·이미지를 문서로 변환합니다. 자리표시자는 레이아웃에서 위치를
  물려받고, 표·차트처럼 대응 요소가 없는 개체는 **열기 전에 무엇이 빠지는지 목록으로** 알려줍니다.
  포맷 엔진이 포함된 빌드에서만 동작합니다(아래 참조).
- `.pdf` — 각 쪽을 렌더링해 한 장의 이미지로 가져옵니다. PDF에는 "수정할 수 있는 텍스트
  요소"라는 개념이 없으므로, 글자나 도형을 따로 고칠 수는 없고 그 위에 요소를 올려 편집합니다.
  이 점을 열기 전에 명시합니다.
- `.designlab.json` — 내보낸 디자인 파일

**계정**

- 이메일·비밀번호 가입과 로그인, 비밀번호 재설정
- Google, 카카오 로그인
- 관리자용 회원 관리: 가입 경로·가입일·상태 확인, 권한 변경, 사용 중지
- 계정 서버가 연결되지 않은 빌드에서는 편집과 로컬 저장이 그대로 동작

## 단축키

| 키 | 동작 |
| --- | --- |
| `Ctrl+Z` / `Ctrl+Shift+Z` | 실행 취소 / 다시 실행 |
| `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | 복사 / 잘라내기 / 붙여넣기 |
| `Ctrl+D` | 복제 |
| `Ctrl+A` | 전체 선택 |
| `Ctrl+G` / `Ctrl+Shift+G` | 그룹 / 그룹 해제 |
| `Ctrl+[` / `Ctrl+]` | 뒤로 / 앞으로 (Shift: 맨 뒤·맨 앞) |
| `Ctrl+0` / `Ctrl+±` | 100% / 확대·축소 |
| `Delete` | 삭제 |
| 방향키 (`Shift`) | 1px (10px) 이동 |
| `Space` + 드래그 | 화면 이동 |
| `Ctrl` + 스크롤 | 커서 기준 확대·축소 |
| `Alt` + 드래그 | 스냅 없이 이동 |
| `Shift` + 크기 조절 | 비율 유지 |

## 구조

의존성은 안쪽으로만 흐릅니다. 자세한 내용은 [ARCHITECTURE.md](ARCHITECTURE.md)를 보세요.

```
src/domain/       순수 모델 — 문서, 기하, 변형, 줄바꿈, 파싱, 템플릿, 브랜드
src/application/  워크플로 — 에디터 스토어, 저장소, 인증, 자산, 내보내기 렌더러
src/ui/           React 어댑터 — 대시보드, 에디터 셸, 패널, 캔버스
supabase/         스키마와 RLS 정책 (migrations)
tests/            도메인·경계 단위 테스트 (vitest)
```

## 배포

두 곳에 떠 있고, 갱신 방식이 다릅니다.

| 대상 | 주소 | 갱신 |
| --- | --- | --- |
| GitHub Pages | <https://ochangmin.github.io/designlab/> | `main`에 푸시하면 자동 (타입 검사·테스트 통과 시) |
| Vercel | <https://designlab-gold.vercel.app> | 아래 명령으로 수동 |

```bash
npx vercel deploy --prod
```

Pages를 자동 배포 경로로 쓰고 Vercel은 필요할 때만 올리기로 했습니다. Vercel 프로젝트는
GitHub 저장소에 연결되어 있지 않으므로 푸시로는 갱신되지 않습니다 — 연결하려면 저장소에
쓰기 권한이 있는 GitHub 계정으로 Vercel 프로젝트의 Settings → Git에서 직접 연결해야
합니다. 빌드 설정은 [vercel.json](vercel.json)에 있고, 업로드 제외 목록은
[.vercelignore](.vercelignore)에 있습니다.

커스텀 도메인은 두 대상 중 한 곳에만 연결할 수 있습니다.

## 계정 서버 설정

계정 기능은 Supabase(Postgres + Auth)를 씁니다. 설정하지 않아도 앱은 그대로
동작하며, 이때 디자인은 브라우저에만 저장되고 로그인 버튼 자리에 "로컬 저장"이
표시됩니다.

**아래 작업은 계정과 키가 필요하므로 직접 하셔야 합니다.**

### 1. Supabase 프로젝트

[supabase.com](https://supabase.com)에서 프로젝트를 만들고, Project Settings →
API에서 **Project URL**과 **anon public** 키를 복사합니다. `service_role` 키는
절대 클라이언트에 넣지 마세요 — 이 앱은 anon 키만 사용하며, 접근 통제는 전부
아래 RLS가 담당합니다.

### 2. 스키마 적용

[supabase/migrations/](supabase/migrations/)의 두 파일을 번호 순서대로 SQL Editor에
붙여넣고 실행하거나, CLI로 한 번에 적용합니다.

```bash
npx supabase db push
```

`0001_accounts_and_designs.sql`이 `profiles`·`designs` 테이블, 가입 시 프로필을
만드는 트리거, 그리고 본인 행만 읽고 쓰도록 하는 RLS 정책을 만듭니다.
`0002_asset_storage.sql`이 업로드한 이미지가 들어가는 비공개 `assets` 버킷과, 각
회원이 자기 이름의 폴더만 읽고 쓰도록 하는 정책을 만듭니다. 두 번째를 적용하지
않으면 로그인 상태에서 이미지 업로드가 "권한이 없습니다"로 거부됩니다.

### 3. 환경변수

로컬 개발은 [.env.example](.env.example)을 `.env.local`로 복사해 두 값을
채웁니다 (`.gitignore`에 이미 포함되어 커밋되지 않습니다).

```bash
cp .env.example .env.local
```

```
VITE_SUPABASE_URL=https://<프로젝트>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon public 키>
```

브랜드를 BIPKO 하우스 아이덴티티로 바꾸려면 `VITE_BRAND=bipko`를 더합니다. 기본값은
독립 브랜드(`studio`)이고, 자세한 내용은 [BRAND.md](BRAND.md)에 있습니다.

GitHub Pages 배포는 저장소 Settings → Secrets and variables → Actions →
Repository secrets에 **같은 이름 그대로** 두 개를 등록하기만 하면 됩니다.
워크플로의 빌드 단계는 이미 그 이름으로 값을 받아갑니다.

| 이름 | 값 |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<프로젝트>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | anon public 키 |

등록하지 않아도 배포는 그대로 성공합니다. 등록되지 않은 secret은 빈 문자열로
전달되고, 클라이언트는 그것을 "계정 서버 없음"으로 읽어 지금처럼 브라우저에만
저장하는 사이트가 됩니다. 등록한 다음 배포가 한 번 돌면 그때부터 로그인이
열립니다 — 되돌리려면 secret을 지우고 다시 배포하면 됩니다.

anon 키는 공개되어도 되는 값이고 빌드 결과물에 그대로 들어갑니다. 키를 지키는
것은 비밀이 아니라 `supabase/migrations/`의 RLS 정책입니다. 반대로
`service_role` 키는 모든 정책을 건너뛰므로 **여기에도, 번들에도 들어가면 안
됩니다.**

### 4. Google 로그인

[Google Cloud Console](https://console.cloud.google.com)에서 OAuth 2.0 클라이언트
ID를 만들고, 승인된 리디렉션 URI에 Supabase가 알려주는 콜백 주소를 넣습니다.

```
https://<프로젝트>.supabase.co/auth/v1/callback
```

발급된 클라이언트 ID와 secret을 Supabase의 Authentication → Providers → Google에
입력하고 켭니다.

### 5. 카카오 로그인

[Kakao Developers](https://developers.kakao.com)에서 앱을 만들고 카카오 로그인을
활성화한 뒤, Redirect URI에 위와 같은 Supabase 콜백 주소를 등록합니다. REST API
키와 Client Secret을 Supabase의 Authentication → Providers → Kakao에 입력합니다.
동의 항목에서 이메일을 받도록 설정해야 회원 목록에 이메일이 표시됩니다.

### 6. 앱으로 돌아올 주소

Supabase의 Authentication → URL Configuration에서 Site URL과 Redirect URLs에
앱 주소를 등록합니다. 개발용과 배포용을 모두 넣어야 합니다.

```
http://localhost:5173
https://ochangmin.github.io/designlab/
https://ochangmin.github.io/designlab/**
```

앱은 돌아올 주소로 현재 경로를 그대로 씁니다. 마지막 와일드카드 항목은 누군가
`/designlab/index.html`처럼 다른 경로로 들어왔을 때를 위한 것입니다 — 없으면 그
경우에만 로그인이 "redirect_uri mismatch"로 거부됩니다.

### 7. 첫 관리자

모든 계정은 `member`로 시작합니다. 본인 계정으로 가입한 뒤 SQL Editor에서 한 번만
승격하세요.

```sql
update public.profiles set role = 'admin' where email = '본인이메일';
```

클라이언트에서는 이 변경이 거부됩니다. 관리자는 데이터베이스를 가진 사람만 만들 수
있다는 뜻이고, 그게 의도입니다. 관리자는 자신의 권한과 상태를 바꿀 수 없어서
혼자뿐인 관리자가 스스로를 잠가버리는 일도 일어나지 않습니다.

## 설계상 알아둘 점

- **로그아웃 상태의 저장은 브라우저 로컬입니다.** `localStorage`에 저장되므로 같은
  브라우저에서만 목록이 보이고, 사이트 데이터를 지우면 함께 사라집니다. 로그인하면
  같은 포트를 통해 계정으로 저장됩니다.
- **로그인하면 브라우저에만 있는 디자인을 계정으로 가져올 수 있습니다.** 홈 화면이
  몇 개가 남아 있는지 알려주고, 누르면 업로드한 이미지까지 함께 올라갑니다.
  **복사이지 이동이 아닙니다** — 브라우저의 원본은 지우지 않으므로 중간에 실패해도
  잃는 것이 없고, 옮긴 것을 확인한 뒤 로그아웃 상태에서 직접 지우시면 됩니다.
  id를 그대로 쓰고 서버 저장이 upsert라 두 번 눌러도 달라지는 것은 없습니다.
  자동으로 하지 않는 이유는 이 작업이 본인의 이미지를 계정으로 업로드하기 때문입니다.
- **결제·구독 기능은 없습니다.** 회원 관리까지만 구현되어 있습니다.
- **업로드한 이미지는 문서 밖에 저장됩니다.** 문서에는 `asset:<sha-256>.<ext>` 참조만
  남고, 바이트는 로그아웃 상태에서는 브라우저의 IndexedDB에, 로그인하면 회원의 Storage
  버킷에 들어갑니다. 64KB 이하인 것(내장 그래픽·패턴)은 그대로 문서 안에 둡니다 — 따로
  두어도 얻을 것이 없습니다. 키가 내용의 해시이므로 같은 사진은 몇 번 올려도 객체
  하나이고, 같은 문서를 다시 저장할 때는 아무것도 올라가지 않습니다.
- **SVG와 `.designlab.json`은 이미지를 품고 나갑니다.** 내보내는 순간 참조를 다시
  데이터 URL로 채우므로 파일 하나만으로 열립니다. 다른 기기로 옮길 때도 이 파일 하나면
  됩니다.
- **지워진 이미지는 저장소에 남습니다.** 디자인을 지워도 그 이미지의 객체는 지우지
  않습니다. 같은 사진이 다른 디자인에도 있을 수 있는데(키가 내용 해시라서) 참조를 세지
  않기 때문입니다. 쓰이지 않는 객체를 회수하려면 회원의 모든 문서를 훑는 서버 작업이
  필요하고, 아직 없습니다.
- **PDF는 포맷 엔진이 씁니다.** 각 페이지를 렌더링해 PdfCraft가 그 둘레에 문서를 조립하므로,
  인쇄 창을 거치지 않고 바로 내려받습니다. 페이지 크기는 포인트 단위로 정확합니다(1920×1080px
  문서 → 1440×810pt). 엔진이 없는 빌드에서는 예전처럼 인쇄 창으로 넘어갑니다.
- **포맷 엔진은 선택 사항입니다.** `engine/`은 ArtCraft의 PPTX 리더·라이터
  ([storytold/deckcraft](https://github.com/storytold/deckcraft))와 PDF 리더·라이터
  ([storytold/pdfcraft](https://github.com/storytold/pdfcraft)) — 모두 Apache-2.0 또는 MIT —
  를 wasm32로 컴파일해 앱 옆에 서빙하는 다리입니다. CI가 별도 잡으로 빌드하며 실패해도 배포를
  막지 않고, 로컬에는 Rust 툴체인이 없어도 됩니다. 엔진이 없으면 앱이 그 사실을 알리고 내장
  라이터와 인쇄 창으로 동작합니다.
- **엔진은 7MB입니다**(PDF 렌더링 스택 포함, gzip 전송). 페이지 로드에는 포함되지 않고
  PPTX·PDF 작업을 처음 할 때만 받아옵니다.
- **PdfCraft의 렌더러는 vendor 포크에 의존합니다.** 상위 저장소가 `hayro` 계열과 `lopdf`를
  `[patch.crates-io]`로 포크에 연결하는데, git 의존성은 그 patch를 물려받지 못합니다. 그래서
  [engine/Cargo.toml](engine/Cargo.toml)이 같은 저장소를 git patch로 다시 가리킵니다. 이걸
  빼면 렌더러가 공개 crate의 없는 API를 참조해 17개 오류로 컴파일에 실패합니다.
- **PPTX는 텍스트만 편집 가능합니다.** 페이지를 z-순서대로 잘라 텍스트가 아닌 구간은
  이미지 레이어로 굽고, 텍스트 요소는 실제 파워포인트 텍스트 상자로 내보냅니다. 그래서
  제목은 수정할 수 있고 그라디언트·사용자 도형·이미지 보정은 모양이 유지되며, 텍스트 위에
  놓인 도형도 위에 남습니다. 도형 자체를 파워포인트에서 편집할 수는 없습니다. 글꼴이 보는
  사람의 PC에 없으면 대체 글꼴로 바뀝니다.
- **글꼴은 Google Fonts에서 불러옵니다.** 오프라인에서는 대체 글꼴로 렌더링되며, 이때
  줄바꿈 위치가 달라질 수 있습니다.
- **협업 기능은 없습니다.** 실시간 편집, 댓글, 공유 링크는 구현 범위 밖입니다.
