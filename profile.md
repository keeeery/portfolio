# 내 정보 (profile.md)

> **이 파일은 여러분이 직접 씁니다.** Claude는 여기에 적힌 사실과 `src/`의 기술 문서만 사용하며,
> 없는 내용을 지어내지 않습니다. 아래 값은 **예시**이니 모두 내 정보로 바꾸세요.
> 비워 둔 항목은 페이지에 표시되지 않습니다.

## 기본 정보

- 이름: 주현진
- 영문 이름: JU HYUNJIN
- 한 줄 정체성: 편한, 인상적인 플레이 경험을 명확한 구조로 만드는 게임 클라이언트 개발자
- 이메일: khinigs@naver.com
- GitHub: https://github.com/keeeery
- 기타 링크: YouTube https://www.youtube.com/@k_eeeery

## 자기소개

> 2~3문장. 어떤 개발자인지, 무엇을 잘하고 싶은지. (Claude가 고쳐 쓰지 않고 그대로 싣습니다)

플레이어에게는 편하고 인상적인 경험을,
개발자에게는 명확한 구조를 주는 것을 추구하는 개발자입니다.

UI·연출처럼 눈에 띄는 부분부터 입력 타이밍·시인성처럼 사소하지만 완성도를 가르는 디테일까지 챙기고,
왜 그렇게 만들었는지 문서로 설명합니다.

## 기술 스택 메모 (선택)

> 강조하고 싶은 기술을 적어 두세요. Claude가 기술 문서에서 **근거를 찾아** "경험 기반" 문장으로 만듭니다.
> 근거를 찾지 못한 기술은 싣지 않고, 점검 리포트로 알려 줍니다. 비워 두면 문서에서 자동으로 고릅니다.
> 기술 아래에 `- 문장 (프로젝트 이름)`으로 근거를 직접 적으면, 요약하지 않고 그 문장을 그대로 씁니다(기술 문서에 있는 사실인지만 확인).

- Unity
  - Rigidbody 물리 · Raycast 판정 (ODDITY)
  - NavMesh 보스 경로 이동 (ODDITY)
  - Cinemachine · DOTween 연출 (Arcanist)
- C#
  - BFS 기반 경로 탐색 (사천성)
  - 이벤트 기반 상태 변경 통지 (Folk Sack)
  - async 비동기 처리 (Folk Sack)
- 데이터 설계
  - TSV → DTO → Def 데이터 파이프라인 (Folk Sack)
  - 시드 기반 절차적 맵 생성 (Folk Sack)
  - ScriptableObject 게임 데이터 정의 (Arcanist)
- 디자인 패턴
  - 상태 머신 기반 적 AI (Arcanist)
  - 중재자로 피해 처리 일원화 (Arcanist)
  - Factory 생성 · 오브젝트 풀 재사용 (Arcanist)
- ASP.NET Core · WebSocket
  - 서버 권위 상태 동기화 (Folk Sack)
  - 로비 · 대기방 · 게임 진행 흐름 (Folk Sack)
- URP 렌더링 · 셰이더
  - HLSL 셰이더 연출 구현 (ODDITY)
  - RendererFeature 외곽선 · 가려진 대상 실루엣 (ODDITY)
  - Shader Graph · Light 화면 연출 (Arcanist)

## 써 본 도구

> 위 기술 스택 카드 아래에 근거 문장 없이 작은 아이콘과 이름으로만, 가운데 정렬해 나옵니다. 페이지(index.html)가 이 절을 직접 읽으므로 고친 뒤 새로고침만 하면 됩니다(다시 빌드 필요 없음).
> 한 줄에 `- 묶음 이름: 도구, 도구, 도구`(쉼표로 여러 개). 실제로 써 본 것만 적습니다. 비워 두면 나오지 않습니다.
> 한 줄에 ` | `로 묶음을 둘 이상 적으면 넓은 화면에서 그 묶음들이 한 줄에 나란히 나옵니다. 예) `- 협업 도구: Git, Fork | AI 도구: Codex`
> 아이콘은 이름으로 정해집니다(Java·Android·Python·three.js·WebGL·Git·Fork·Asana 등). 맞는 아이콘이 없는 이름은 체크 표시로 나옵니다.

- 언어·플랫폼: Android, Java, Python, WebGL, three.js
- 협업 도구: Git, GitHub, Fork, Asana | AI 도구: Claude Code, Codex

## 페이지 설정

- 구성 방식: project
  <!-- project = 프로젝트 중심 (프로젝트가 여러 개일 때) / stack = 기술 스택 중심 (특정 기술을 강조할 때) · 지금의 덱에는 아직 반영되지 않습니다(장면 순서 고정) -->
- 강조색: #2F6FEB
  <!-- 버튼·링크·태그에 쓰이는 색 하나. 예) #2F6FEB 블루, #0F9D76 그린, #D9480F 오렌지, #7048E8 퍼플 -->
- 프로젝트 순서: 1-ODDITY, 2-Folk-Sack, 3-Arcanist, 4-SichuanSung
  <!-- 비워 두면 src/ 폴더 이름 순서. 바꾸려면 폴더 이름을 쉼표로: 2-Yggdrasil, 1-action-platformer -->
- 기타 프로젝트: 101-Nutrifit
  <!-- 주력 프로젝트와 따로, "기타 프로젝트" 절에 카드 하나로 짧게 소개할 폴더(쉼표로 여러 개). 기능 소개 쪽 없이 소개만 나오고, 발표 덱·상세 문서는 그대로 열립니다. 비워 두면 그 절이 없습니다 -->
- 발표 덱 빼기: 101-Nutrifit
  <!-- 기타 프로젝트 카드에서 "발표 덱" 링크를 뺄 폴더(쉼표로 여러 개). 상세 기술문서 링크는 남습니다. 페이지가 직접 읽으므로 새로고침만 하면 됩니다 -->
- 기타 프로젝트 순서: 내 방 부수기, Nutrifit, 3D Maze Escape Game, NAKO: 나만의 코치
  <!-- 기타 프로젝트 카드의 보이는 순서(카드 제목 또는 폴더 이름, 쉼표로). 적지 않은 카드는 뒤에 원래 순서대로. 페이지가 직접 읽으므로 새로고침만 하면 됩니다 -->

## 기타 프로젝트 (링크만)

> 기술 문서 없이 "기타 프로젝트" 절에 소개와 링크만 있는 작은 카드로 나옵니다. 페이지(index.html)가 이 절을 직접 읽으므로 고친 뒤 새로고침만 하면 됩니다(다시 빌드 필요 없음).
> `### 프로젝트 이름` 아래에 `- 소개:` `- 정보:` `- 기술:`(쉼표로 여러 개) `- 맡은 역할:` `- 링크:` `- 시연 영상:`(YouTube 등, 링크 뒤에 "시연 영상"으로 나옴) `- 이미지:`(카드 위 대표 이미지, 4:3 · 이 레포 안 상대경로) 를 적습니다. 비운 항목은 나오지 않습니다.

### 3D Maze Escape Game
- 장르: 3D 미로 웹 게임
- 소개: WebGL 기반 라이브러리 three.js로 그린, 매번 새로 만들어지는 3D 미로를 1인칭으로 탈출하는 웹 게임
- 정보: 2024.11 · 3인 팀
- 기술: WebGL, JavaScript, localStorage, three.js
- 맡은 역할: 게임 구조 정리와 버그 수정, 벽 충돌 개선, 힌트(위에서 보기) 뒤 안개 복원, 종료 화면
- 링크: https://github.com/keeeery/3D-Maze-Game
- 시연 영상: https://youtu.be/Y_owVVeZpP0
- 이미지: images/others/3d-maze.png

### NAKO: 나만의 코치
- 장르: Android 건강 정보 애플리케이션
- 소개: 음식 영양 정보 검색, 운동 소개, 학식 칼로리 확인 기능을 한 애플리케이션에 담은 건강 정보 Android 애플리케이션
- 정보: 2024.05 — 2024.06 · 4인 팀
- 기술: Android, Java, Retrofit, Firebase Auth
- 맡은 역할: 식품안전나라 영양성분 Open API로 음식을 검색해 열량·탄수화물·단백질·지방을 보여 주는 식단(Diet) 화면
- 링크: https://github.com/juwonleee/3-1-MobileProgramming-Termproject
- 시연 영상: https://youtube.com/shorts/QjFfrwAhbwE
- 이미지: images/others/nako.png

### 내 방 부수기
- 장르: VR 스트레스 해소 게임
- 소개: 망치로 벽과 가구를 부수고, 스프레이·도장·화염방사기로 마음껏 어지르는 VR 스트레스 해소 게임
- 정보: 2026.11 · 1인
- 기술: Meta Quest 3S, OpenXR, XR Interaction Toolkit
- 맡은 역할: 부서지는 방(150칸·가구 9개), 손 속도로 판정하는 망치 휘두르기, 스프레이·도장·화염방사기 자국과 물총 세척, 결과 화면
- 링크: https://github.com/KooHoo-Dev/3rd-xr-project-keeeery
- 시연 영상: https://youtu.be/i_lOCzWWD9o
- 이미지: images/others/break-my-room.jpg
