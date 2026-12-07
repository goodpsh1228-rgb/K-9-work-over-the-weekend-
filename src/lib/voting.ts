// ─────────────────────────────────────────────────────────────
// 월 투표 일정 계산 (순수 계산) — 2026-11-23 순번제 전환, 2026-12-07 마감일 10일로 고정
//
// 투표는 매달 한 번, 다음 달 한 달치를 미리 받습니다. (한국 시간 기준)
//   · 열림 : 매월 1일 00:00
//   · 마감 : 같은 달 10일 21:00 (요일과 상관없이 고정)
//   · 대상 : 다음 달의 모든 근무일
//   예) 2027-01 근무일 → 2026-12-01(화) 00:00 ~ 12-10(목) 21:00
//       2027-02 근무일 → 2027-01-01(금) 00:00 ~ 01-10(일) 21:00
//   → 계급과 상관없이 모두 같은 시각에 열립니다.
//   투표 기간(1일~10일 21:00)에는 홈 화면 맨 위에 투표 안내 공지가 뜹니다 (monthlyVoteNotice).
// ─────────────────────────────────────────────────────────────
import { addDays, dateRange, kstMoment, mondayOf, todayKST } from "./kst";

export type Rank = "이병" | "일병" | "상병" | "병장";
export const RANKS: Rank[] = ["이병", "일병", "상병", "병장"];
export const SENIOR_RANKS: Rank[] = ["상병", "병장"];
export const CLOSE_HOUR = 21;
export const VOTE_CLOSE_DAY = 10; // 월 투표 마감일 (매월 10일 21:00)

// 근무일이 속한 달의 "앞 달 1일" = 그 근무일을 투표하는 달 ('YYYY-MM-01')
export function voteMonthStart(dutyDate: string): string {
  const [y, m] = dutyDate.split("-").map(Number);
  const py = m === 1 ? y - 1 : y;
  const pm = m === 1 ? 12 : m - 1;
  return `${py}-${String(pm).padStart(2, "0")}-01`;
}

// 월 투표 마감일: 투표가 시작되는 달 1일('YYYY-MM-01') → 같은 달 10일 ('YYYY-MM-10')
export function voteCloseDate(firstOfMonth: string): string {
  return `${firstOfMonth.slice(0, 7)}-${String(VOTE_CLOSE_DAY).padStart(2, "0")}`;
}

// 그 근무일이 속한 달의 첫날과 마지막날 (대상 근무일 범위 표시용)
function monthRange(dutyDate: string): { from: string; to: string } {
  const [y, m] = dutyDate.split("-").map(Number);
  const from = `${y}-${String(m).padStart(2, "0")}-01`;
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  return { from, to: addDays(next, -1) };
}

export type VotingStatus = "before" | "open" | "closed"; // 열리기 전 / 투표 중 / 마감

// (예전 주간 투표용 — 근무일이 속한 투표 주의 월요일/금요일. 근무일 목록 계산 등 일부가 아직 사용)
export function voteMonday(dutyDate: string): string {
  return mondayOf(addDays(dutyDate, -4));
}
export function voteFriday(dutyDate: string): string {
  return addDays(voteMonday(dutyDate), 4);
}

// ── 특정 근무일만 투표 기간을 따로 정하기 (관리자 요청으로 열거나 연장할 때) ──
//   근무일 → { 시작일, 마감일 } (시작은 00:00, 마감은 21:00, 한국 시간. 모든 계급 같은 시각)
//   여기 적힌 근무일만 기본 월 일정 대신 이 일정을 씁니다. 지나간 항목은 지워도 됩니다.
//   (seniorFrom/juniorFrom 은 예전 계급별 시차용 이름이고, 지금은 항상 같은 날짜를 씁니다)
type VotingOverride = { seniorFrom: string; juniorFrom: string; closeDate: string };
export const VOTING_OVERRIDES: Record<string, VotingOverride> = {
  // 2026-11-23 요청: 월 투표 전환 직후라 12월 근무일 전체를 11/23(월) 00:00 ~ 11/26(목) 21:00 까지 받음 (12/5 근무 전에 차출·동 배정을 끝내기 위해 앞당김)
  // 2026-11-23: 11/28·29 은 예전 주간 투표 일정 그대로 (11/23(월) 00:00 ~ 11/25(수) 21:00) — 월 투표로 바뀌며 마감 처리되는 것을 막음
  "2026-11-28": { seniorFrom: "2026-11-23", juniorFrom: "2026-11-23", closeDate: "2026-11-25" },
  "2026-11-29": { seniorFrom: "2026-11-23", juniorFrom: "2026-11-23", closeDate: "2026-11-25" },
  ...Object.fromEntries(
    dateRange("2026-12-01", "2026-12-31").map((d): [string, VotingOverride] => [
      d,
      { seniorFrom: "2026-11-23", juniorFrom: "2026-11-23", closeDate: "2026-11-26" },
    ]),
  ),
};

// fridayIsDuty 는 예전 주간 투표 때 쓰던 값이라 이제 영향이 없습니다 (호출하는 쪽 호환용)
export function votingWindow(dutyDate: string, _fridayIsDuty: boolean = false) {
  const ov = VOTING_OVERRIDES[dutyDate];
  const start = voteMonthStart(dutyDate);
  const openDate = ov ? ov.seniorFrom : start;
  const closeDate = ov ? ov.closeDate : voteCloseDate(start); // 매월 10일 (특정 근무일 예외는 VOTING_OVERRIDES)
  const cover = monthRange(dutyDate);
  return {
    monday: start, // (예전 이름 유지) 투표가 시작되는 달의 1일
    openDate, // 투표가 처음 열리는 날 (화면 표시용)
    juniorDate: ov ? ov.juniorFrom : openDate, // 일병·이병 시작일 — 월 투표에서는 모두 같음 (연장 예외만 다름)
    seniorOpensAt: kstMoment(openDate, 0),
    juniorOpensAt: kstMoment(ov ? ov.juniorFrom : openDate, 0),
    closesAt: kstMoment(closeDate, CLOSE_HOUR),
    closeDate,
    coverFrom: cover.from, // 대상 근무일 범위 = 근무일이 속한 달 전체
    coverTo: cover.to,
  };
}

export function isSenior(rank: string | null | undefined): boolean {
  return SENIOR_RANKS.includes(rank as Rank);
}

// 투표 상태. rank 를 주면 그 계급 기준으로, 안 주면 "투표 전체"(가장 이른 월요일 시작) 기준으로 계산.
// 마감 시각 정각(21:00:00)부터는 마감입니다.
export function votingStatus(
  dutyDate: string,
  fridayIsDuty: boolean,
  now: Date = new Date(),
  rank?: string | null,
): VotingStatus {
  const w = votingWindow(dutyDate, fridayIsDuty);
  const opensAt = rank === undefined || isSenior(rank) ? w.seniorOpensAt : w.juniorOpensAt;
  if (now < opensAt) return "before";
  if (now < w.closesAt) return "open";
  return "closed";
}

export const STATUS_LABEL: Record<VotingStatus, string> = {
  before: "투표 예정",
  open: "투표 중",
  closed: "마감",
};

// ─────────────────────────────────────────────────────────────
// 투표 기간 공지 (홈 화면 맨 위에 띄움)
//   지금이 "다음 달 근무일" 투표 기간(매월 1일 00:00 ~ 10일 21:00)이면 공지 내용을, 아니면 null 을 돌려줍니다.
//   다음 달 1일의 투표 일정(VOTING_OVERRIDES 예외 포함)을 그대로 따릅니다.
// ─────────────────────────────────────────────────────────────
export type VoteNotice = {
  targetMonth: string; // 'YYYY-MM' 투표 대상 달
  openDate: string; // 투표 시작일
  closeDate: string; // 투표 마감일
  closesAt: Date;
  daysLeft: number; // 마감일까지 남은 날 수 (0 = 오늘 마감)
};

export function monthlyVoteNotice(now: Date = new Date()): VoteNotice | null {
  const today = todayKST(now);
  const [y, m] = today.split("-").map(Number);
  const targetMonth = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  const w = votingWindow(`${targetMonth}-01`);
  if (now < w.seniorOpensAt || now >= w.closesAt) return null;
  return { targetMonth, openDate: w.openDate, closeDate: w.closeDate, closesAt: w.closesAt, daysLeft: dateRange(today, w.closeDate).length - 1 };
}
