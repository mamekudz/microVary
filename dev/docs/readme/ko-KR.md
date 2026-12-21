선언적 변형 관리, 구조화된 데이터 변환 및 플랫폼 독립적인 코드 생성을 위한 범용 프레임워크입니다.

현재 프로젝트 기반만 준비되었으며 라이브러리와 변형 해석기는 아직 구현되지 않았습니다. JavaScript/TypeScript, C#, PHP, C++는 공통 명세와 적합성 테스트를 사용하게 됩니다. 게임은 참조 사례이며 코어는 엔진에 의존하지 않습니다.

예정된 npm 패키지는 `gulp-mu-vary`, CLI는 `muvary`입니다. 아직 배포되지 않았고 라이선스도 미정입니다. 코어는 Gulp나 Node.js 없이 브라우저에서 동작하도록 설계할 예정입니다.

### 개발

Node.js 22 이상을 설치하고 저장소에서 실행하세요.

```sh
npm ci
npm run check
npm test
npm run tasks
```

µGulp에서 프로젝트 정보와 버전 기록을 확인할 수 있습니다. NAS 미리 보기와 백업에는 명시적인 대상 경로 설정이 필요합니다. `docs/backup.md`를 참조하세요. 준비 단계의 라이브러리 작업은 구현되기 전까지 명시적으로 실패합니다.

### 문서

독일어 설명서 원본은 `dev/docs/handbook/de-DE.src.docx`에, README 원본은 `dev/docs/readme/`에 있습니다. `npm run docs`는 저장소용 8개 언어 README와 npm용 독일어 및 영어 README를 생성합니다.
