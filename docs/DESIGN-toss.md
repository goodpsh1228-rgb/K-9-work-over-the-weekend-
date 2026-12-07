# 디자인 기준: 토스 디자인 시스템 (TDS Mobile)

> 2026-12-07 적용. 이전 기준(docs/DESIGN-apple.md)을 대체합니다.
> 값은 토스 공식 npm 패키지 `@toss/tds-colors@0.1.0`, `@toss/tds-mobile@2.5.1` 에서 가져왔습니다.
> (문서 사이트 tossmini-docs.toss.im 은 이 작업 환경에서 접속이 막혀 있어 패키지 값으로 확인)

## 적용 방식
- 색·글꼴·굵기는 `src/app/globals.css` 의 값(토큰)으로 정해집니다. 화면 코드의 색 이름(`bg-blue-600`, `text-muted` 등)은 그대로 두고, 그 이름이 가리키는 실제 색을 TDS 값으로 바꿨습니다.
- 그래서 새 화면을 만들 때도 지금처럼 `bg-blue-600`(대표 버튼), `text-muted`(흐린 글자), `bg-card`(카드) 등을 쓰면 됩니다.

## 색
| 쓰임 | 토큰 | TDS 이름 | 값 |
|---|---|---|---|
| 페이지 바탕 | `--background` | greyBackground | #f2f4f6 |
| 글자 | `--foreground` | grey900 | #191f28 |
| 흐린 글자 | `--muted` | grey600 | #6b7684 |
| 카드 | `--card` | background | #ffffff |
| 테두리·구분선 | `--hairline` | hairlineBorder | #e5e8eb |
| 입력칸 바탕 | `--input` | grey100 | #f2f4f6 |
| 대표색(버튼·링크) | `blue-600`, `--link` | blue500 | #3182f6 |
| 경고·마감 | `red-600` | red500 | #f04452 |
| 해야 할 일 | `orange-*` | orange | #fe9800 계열 |
| 완료 | `green-*` | green | #03b26c 계열 |
| 순번 배정 | `violet-*` | purple | #a234c7 계열 |
| 회색 | `zinc-*` | grey50~900 | #f9fafb ~ #191f28 |

다크 모드는 TDS 어두운 값(바탕 #101013, 카드 #202027, 테두리 #3c3c47, 흐린 글자 #9e9ea4, 파랑 #3485fa)을 씁니다.

## 글자
- 글꼴: Toss Product Sans(있을 때) → 기기 기본 고딕 → Noto Sans KR. 제목도 같은 글꼴, 굵기로만 구분.
- 크기 단계: t1 30 · t2 26 · t3 22 · t4 20 · t5 17 · t6 15 · t7 13 (px, 줄 간격은 약 1.5배)
  - 페이지 제목 = t2 26px 굵게, 구역 제목 = t3 22px, 본문 = t5 17px
- 가장 굵은 굵기는 700 (`font-black` 도 700으로 표시).

## 모양
- 버튼: TDS 버튼 크기 xlarge 56px(모서리 16) · large 48px(14) · medium 38px(10) · small 32px(8).
  이 앱은 버튼·링크·입력칸의 `rounded-full`(알약)을 모서리 14px 둥근 사각형으로 바꿔 보여 줍니다. 글자 배지(span)는 알약 그대로.
- 카드: 흰 카드 + 가는 테두리, 그림자 없음.
- 상단 바: 흰 바탕 + 아래 가는 선 (이전 검정 바 대체), 휴대폰 주소창 색도 흰색.
