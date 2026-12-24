# Dubu Launcher

Dubu Launcher는 Dubu's Playground Server 전용 Minecraft Electron 런처입니다.

플레이어가 직접 모드, Java, 서버 파일, 실행 옵션을 맞추지 않아도 런처가 배포 인덱스를 읽고 필요한 파일을 검증/다운로드한 뒤 Minecraft를 실행하도록 구성되어 있습니다.

## 현재 구성 요약

- 앱 이름: `Dubu Launcher`
- 패키지 이름: `dubu-launcher`
- 버전: `package.json`의 `version` 참고
- 메인 프로세스 진입점: `index.js`
- 기본 언어: `ko_KR`
- 지원 언어 파일: `ko_KR.toml`, `en_US.toml`, `_custom.toml`
- 배포 인덱스 URL: `http://minjunkim0205.iptime.org:9090/distribution.json`
- 자동 업데이트 저장소: `minjunkim0205/Development-DubuSPlaygroundSeason1Launcher`
- 빌드 도구: `electron-builder`
- 대상 플랫폼: Windows NSIS, macOS DMG, Linux AppImage

## 요구 사항

- Node.js 22
- npm
- GitHub Releases를 통한 업데이트 배포를 사용할 경우 GitHub 저장소 접근 권한

`.nvmrc`와 `package.json`의 `engines.node`가 Node 22를 기준으로 맞춰져 있습니다.

```console
nvm use
```

Windows에서 `nvm`을 사용하지 않는 경우 Node.js 22 버전을 직접 설치한 뒤 진행하면 됩니다.

## 설치 방법

프로젝트 폴더에서 의존성을 설치합니다.

```console
npm install
```

설치 후 로컬에서 런처를 실행합니다.

```console
npm start
```

## 개발 실행

개발 중에는 아래 명령으로 Electron 앱을 바로 실행합니다.

```console
npm start
```

앱을 실행하면 Electron의 `userData` 경로에 런처 설정 파일이 생성됩니다. 게임 관련 데이터는 기본적으로 OS별 사용자 데이터 폴더 아래 `.dubu-launcher` 디렉터리에 저장됩니다.

기본 설정값은 `app/assets/js/configmanager.js`에 있습니다.

- 해상도: `1280x720`
- 전체 화면: 꺼짐
- 서버 자동 접속: 켜짐(고정)
- 게임 프로세스 분리 실행: 켜짐
- 프리릴리즈 업데이트 허용: 꺼짐
- 기본 언어: `ko_KR`

## 빌드 방법

전체 플랫폼 대상 빌드:

```console
npm run dist
```

플랫폼별 빌드:

```console
npm run dist:win
npm run dist:mac
npm run dist:linux
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

Windows 빌드는 NSIS 설치 파일을 만듭니다. 설치 방식은 `oneClick: false`로 되어 있어 사용자가 설치 위치를 고를 수 있습니다.

## 검사 명령

ESLint 검사는 아래 명령으로 실행합니다.

```console
npm run lint
```

JavaScript 파일의 줄바꿈은 CRLF로 통일되어 있으며, `.gitattributes`가 체크아웃 시 자동으로 맞춥니다.

## 자동 업데이트 설정

자동 업데이트는 `electron-updater`를 사용합니다.

관련 파일:

- `dev-app-update.yml`
- `electron-builder.yml`
- `app/assets/js/scripts/uicore.js`
- `app/assets/js/scripts/settings.js`
- `app/assets/lang/_custom.toml`

현재 업데이트 저장소 설정:

```yaml
owner: minjunkim0205
repo: Development-DubuSPlaygroundSeason1Launcher
provider: github
```

릴리즈 저장소를 바꾸는 경우 아래 위치를 같이 수정해야 합니다.

- `dev-app-update.yml`의 `owner`, `repo`
- `electron-builder.yml`의 배포/앱 정보
- `package.json`의 `homepage`, `bugs.url`, `repository.url`
- `app/assets/lang/_custom.toml`의 GitHub 및 지원 링크
- `app/assets/js/scripts/uicore.js`의 macOS DMG 다운로드 URL
- `app/assets/js/scripts/settings.js`의 릴리즈 노트 Atom 피드 URL

프리릴리즈 업데이트는 설정 화면의 업데이트 옵션과 `ConfigManager.getAllowPrerelease()` 값을 통해 제어됩니다. 개발 모드에서는 `index.js`에서 `dev-app-update.yml`을 사용하도록 설정되어 있습니다.

## 배포 인덱스 설정

런처가 서버, 모드, Java 요구 사항, 다운로드 파일 정보를 읽는 배포 인덱스는 아래 파일에 설정되어 있습니다.

```text
app/assets/js/distromanager.js
```

현재 값:

```javascript
exports.REMOTE_DISTRO_URL = 'http://minjunkim0205.iptime.org:9090/distribution.json'
```

서버 구성이나 모드 구성을 바꾸려면 이 URL이 가리키는 `distribution.json`을 수정해야 합니다. 예시 형식은 `docs/sample_distribution.json`에 들어 있습니다.

배포 인덱스에는 보통 다음 정보가 포함됩니다.

- 서버 ID, 이름, 설명, 주소
- Minecraft 버전
- Forge/Fabric 등 모드 로더 정보
- 필수 모드와 선택 모드
- 리소스팩, 쉐이더팩, 설정 파일
- Java 요구 버전
- Discord Rich Presence 정보
- RSS 뉴스 피드

## 지금까지 반영된 주요 변경 사항

### 브랜드 변경

런처 이름과 표시 문구가 Dubu's Playground Server 기준으로 바뀌었습니다.

- `package.json`: `productName`을 `Dubu Launcher`로 설정
- `electron-builder.yml`: 앱 ID, 제품명, 저작권, 설명을 Dubu's Playground 기준으로 설정
- `app/assets/lang/_custom.toml`: 앱 제목, 환영 문구, GitHub/Discord/지원 링크 설정
- `README.md`: 한글 기준 문서로 재작성

### 한글 기본 언어 설정

기본 언어가 `ko_KR`로 설정되어 있습니다.

- `index.js`: 기존 설정 파일에서 언어를 읽고 없으면 `ko_KR` 사용
- `app/assets/js/configmanager.js`: 기본 설정의 `settings.launcher.language`가 `ko_KR`
- `app/assets/lang/ko_KR.toml`: 한국어 UI 문자열
- `app/assets/lang/en_US.toml`: 영어 UI 문자열

### 서버 배포 인덱스 연결

Dubu's Playground Server용 원격 배포 인덱스를 바라보도록 설정되어 있습니다.

- `app/assets/js/distromanager.js`
- URL: `http://minjunkim0205.iptime.org:9090/distribution.json`

이 파일이 런처의 실제 서버 목록, 모드 다운로드, 파일 검증 기준이 됩니다.

### GitHub 릴리즈/업데이트 연결

자동 업데이트와 릴리즈 노트 링크가 GitHub 저장소 기준으로 맞춰져 있습니다.

- `dev-app-update.yml`
- `electron-builder.yml`
- `app/assets/js/scripts/uicore.js`
- `app/assets/js/scripts/settings.js`
- `app/assets/lang/_custom.toml`
- `package.json`

현재 기준 저장소는 아래와 같습니다.

```text
https://github.com/minjunkim0205/Development-DubuSPlaygroundSeason1Launcher
```

### 빌드 설정 정리

`electron-builder.yml`에 Windows, macOS, Linux 빌드 대상이 정리되어 있습니다.

- Windows: `nsis`, `x64`
- macOS: `dmg`, `x64`, `arm64`
- Linux: `AppImage`
- 빌드 리소스 폴더: `build`
- 출력 폴더: `dist`
- 추가 리소스: `libraries`

`libraries/java/PackXZExtract.jar`는 빌드 시 추가 리소스로 포함됩니다.

### 의존성 업데이트

`package.json`과 `package-lock.json`에 현재 Electron 런처 실행/빌드에 필요한 의존성이 정리되어 있습니다.

주요 런타임 의존성:

- `electron-updater`
- `helios-core`
- `helios-distribution-types`
- `@electron/remote`
- `discord-rpc-patch`
- `fs-extra`
- `got`
- `adm-zip`
- `toml`
- `ejs`

주요 개발 의존성:

- `electron`
- `electron-builder`
- `eslint`
- `@stylistic/eslint-plugin`

## 주요 폴더 구조

```text
.
├─ app/                         런처 UI, 스크립트, 언어, 이미지, CSS
│  ├─ assets/
│  │  ├─ css/                   런처 스타일
│  │  ├─ images/                아이콘과 배경 이미지
│  │  ├─ js/                    런처 기능 스크립트
│  │  └─ lang/                  언어 파일
│  └─ *.ejs                     화면 템플릿
├─ build/                       빌드 리소스
├─ docs/                        배포 인덱스와 인증 관련 문서
├─ libraries/                   빌드에 포함할 추가 리소스
├─ index.js                     Electron 메인 프로세스
├─ electron-builder.yml         패키징 설정
├─ dev-app-update.yml           개발 모드 업데이트 설정
├─ package.json                 npm 스크립트와 의존성
└─ README.md                    프로젝트 문서
```

## 커스터마이징할 때 자주 보는 파일

앱 이름, 버전, 스크립트:

```text
package.json
```

설치 파일 이름, 앱 ID, 빌드 대상:

```text
electron-builder.yml
```

서버/모드 배포 인덱스 URL:

```text
app/assets/js/distromanager.js
```

기본 설정값:

```text
app/assets/js/configmanager.js
```

커스텀 문구와 외부 링크:

```text
app/assets/lang/_custom.toml
```

한글 문구:

```text
app/assets/lang/ko_KR.toml
```

영문 문구:

```text
app/assets/lang/en_US.toml
```

자동 업데이트 UI와 다운로드 링크:

```text
app/assets/js/scripts/uicore.js
app/assets/js/scripts/settings.js
```

## 릴리즈 절차

1. `package.json`의 `version`을 올립니다.
2. 필요한 경우 `electron-builder.yml`의 앱 정보와 빌드 설정을 확인합니다.
3. Windows 설치 파일과 업데이트 메타데이터를 빌드합니다.

```console
npm run dist:win
```

4. GitHub Releases에 앱 버전과 같은 태그를 만듭니다. 예: 버전이 `2.1.3`이면 `v2.1.3`
5. `dist/`에 생성된 Windows 배포 파일을 릴리즈 첨부 파일로 업로드합니다.

Windows 자동 업데이트에 필요한 주요 파일:

```text
Dubu-Launcher-setup-<버전>.exe
Dubu-Launcher-setup-<버전>.exe.blockmap
latest.yml
```

6. 자동 업데이트를 쓰는 경우 `.exe`만 올리면 안 됩니다. `electron-updater`가 새 버전 확인과 다운로드 정보를 읽을 수 있도록 `latest.yml`을 반드시 같이 업로드해야 합니다.
7. `.blockmap`은 차등 업데이트에 사용됩니다. 생성되어 있다면 `.exe`, `latest.yml`과 함께 업로드합니다.
8. macOS 빌드를 배포하는 경우 DMG 파일명은 `uicore.js`에 하드코딩된 다운로드 URL 패턴과 맞아야 합니다.

## 주의 사항

- `node_modules/`, `dist/`, `logs/`는 Git에 포함하지 않도록 `.gitignore`에 등록되어 있습니다.
- `docs/sample_distribution.json`은 예시 파일이며 실제 런처는 `distromanager.js`의 원격 URL을 사용합니다.
- 배포 인덱스의 파일 크기, 해시, URL이 실제 파일과 다르면 런처의 파일 검증 또는 다운로드 단계에서 실패할 수 있습니다.
- GitHub Releases에 Windows 설치용 `.exe`만 올리면 자동 업데이트가 정상 동작하지 않습니다. 최소한 `.exe`와 `latest.yml`은 같은 릴리즈에 있어야 합니다.
