import assert from "node:assert";
import { votingStatus, votingWindow, voteMonthStart, voteCloseDate, monthlyVoteNotice } from "../../src/lib/voting";
const at = (kst: string) => new Date(kst + "+09:00");
const s = (d: string, t: string, rank?: string | null) => votingStatus(d, false, at(t), rank);

// 근무일은 "앞 달"에 투표 (해 넘김 포함)
assert.strictEqual(voteMonthStart("2026-12-05"), "2026-11-01");
assert.strictEqual(voteMonthStart("2027-01-03"), "2026-12-01");

// 마감일은 요일과 상관없이 매월 10일
assert.strictEqual(voteCloseDate("2026-12-01"), "2026-12-10"); // 목
assert.strictEqual(voteCloseDate("2027-01-01"), "2027-01-10"); // 1일이 금요일, 10일은 일요일
assert.strictEqual(voteCloseDate("2027-02-01"), "2027-02-10"); // 수

// 1월 근무일: 12/1 00:00 ~ 12/10 21:00, 대상 = 1월 전체 (이번 12월 예외가 적용되지 않는 달)
let w = votingWindow("2027-01-09", false);
assert.strictEqual(w.openDate, "2026-12-01");
assert.strictEqual(w.closeDate, "2026-12-10");
assert.strictEqual(w.coverFrom, "2027-01-01");
assert.strictEqual(w.coverTo, "2027-01-31");
assert.strictEqual(votingWindow("2027-01-01", false).closeDate, "2026-12-10"); // 같은 달 근무일은 모두 같은 일정
assert.strictEqual(votingWindow("2027-01-31", false).closeDate, "2026-12-10");
// 2월 근무일은 1/1(금) 시작 → 1/10(일) 마감, 3월 근무일은 2/1 ~ 2/10
w = votingWindow("2027-02-06", false);
assert.strictEqual(w.openDate, "2027-01-01");
assert.strictEqual(w.closeDate, "2027-01-10");
assert.strictEqual(w.coverTo, "2027-02-28");
assert.strictEqual(votingWindow("2027-03-13", false).closeDate, "2027-02-10");

// 경계 시각 (한국 시간): 1월 근무일
assert.strictEqual(s("2027-01-09", "2026-11-30T23:59:59"), "before");
assert.strictEqual(s("2027-01-09", "2026-12-01T00:00:00"), "open");
assert.strictEqual(s("2027-01-09", "2026-12-10T20:59:59"), "open");
assert.strictEqual(s("2027-01-09", "2026-12-10T21:00:00"), "closed");
assert.strictEqual(s("2027-01-09", "2026-12-04T22:00:00"), "open"); // 예전 규칙(첫 금요일 21:00)이었다면 마감된 시각 — 이제는 열려 있음
for (const rank of ["병장", "상병", "일병", "이병", null]) {
  assert.strictEqual(s("2027-01-09", "2026-12-01T00:00:00", rank), "open", String(rank));
  assert.strictEqual(s("2027-01-09", "2026-11-30T23:59:59", rank), "before", String(rank));
}
// 서버 시계(UTC)로도 같은 결과: 한국 10일 21:00 = UTC 10일 12:00, 한국 1일 00:00 = UTC 전날 15:00
assert.strictEqual(votingStatus("2027-01-09", false, new Date("2026-12-10T11:59:59Z")), "open");
assert.strictEqual(votingStatus("2027-01-09", false, new Date("2026-12-10T12:00:00Z")), "closed");
assert.strictEqual(votingStatus("2027-01-09", false, new Date("2026-11-30T14:59:59Z")), "before");
assert.strictEqual(votingStatus("2027-01-09", false, new Date("2026-11-30T15:00:00Z")), "open");

// 12월 근무일 전체: 이번만 11/23 00:00 ~ 11/26 21:00 (모든 계급 같은 시각)
for (const d of ["2026-12-01", "2026-12-12", "2026-12-31"]) {
  for (const rank of ["병장", "일병", "이병", null]) {
    assert.strictEqual(s(d, "2026-11-22T23:59:59", rank), "before", d);
    assert.strictEqual(s(d, "2026-11-23T00:00:00", rank), "open", d);
    assert.strictEqual(s(d, "2026-11-26T20:59:59", rank), "open", d);
    assert.strictEqual(s(d, "2026-11-26T21:00:00", rank), "closed", d);
  }
}
assert.strictEqual(votingWindow("2026-12-12", false).openDate, "2026-11-23");
assert.strictEqual(votingWindow("2026-12-12", false).closeDate, "2026-11-26");

// 11/28·29: 예전 주간 투표 일정 유지 (11/23 00:00 ~ 11/25 21:00)
for (const d of ["2026-11-28", "2026-11-29"]) {
  for (const rank of ["병장", "일병", null]) {
    assert.strictEqual(s(d, "2026-11-24T12:00:00", rank), "open", d);
    assert.strictEqual(s(d, "2026-11-25T20:59:59", rank), "open", d);
    assert.strictEqual(s(d, "2026-11-25T21:00:00", rank), "closed", d);
  }
}

// ── 투표 기간 공지 (monthlyVoteNotice): 매월 1일 00:00 ~ 10일 21:00, 다음 달 대상 ──
let n = monthlyVoteNotice(at("2026-12-07T09:00:00"))!;
assert.strictEqual(n.targetMonth, "2027-01");
assert.strictEqual(n.closeDate, "2026-12-10");
assert.strictEqual(n.daysLeft, 3);
assert.strictEqual(monthlyVoteNotice(at("2026-12-01T00:00:00"))!.daysLeft, 9); // 첫날
assert.strictEqual(monthlyVoteNotice(at("2026-12-10T20:59:59"))!.daysLeft, 0); // 마감 당일
assert.strictEqual(monthlyVoteNotice(at("2026-12-10T21:00:00")), null); // 마감 정각부터 공지 없음
assert.strictEqual(monthlyVoteNotice(at("2026-12-20T12:00:00")), null); // 11일~말일에는 공지 없음
assert.strictEqual(monthlyVoteNotice(at("2026-11-30T23:59:59")), null); // 11월 말: 12월 투표(예외 일정)는 이미 마감
// 해 넘김: 12월 10일 → 다음 해 1월이 아니라, 1월 10일 → 2월
n = monthlyVoteNotice(at("2027-01-05T10:00:00"))!;
assert.strictEqual(n.targetMonth, "2027-02");
assert.strictEqual(n.closeDate, "2027-01-10");
// 12월 투표 예외 일정(11/23~11/26)에는 공지가 뜸
n = monthlyVoteNotice(at("2026-11-24T10:00:00"))!;
assert.strictEqual(n.targetMonth, "2026-12");
assert.strictEqual(n.closeDate, "2026-11-26");
assert.strictEqual(n.daysLeft, 2);
// 서버 시계(UTC) 기준으로도 한국 날짜로 판단: 한국 12/10 21:00 = UTC 12/10 12:00
assert.strictEqual(monthlyVoteNotice(new Date("2026-12-10T11:59:59Z")) !== null, true);
assert.strictEqual(monthlyVoteNotice(new Date("2026-12-10T12:00:00Z")), null);
console.log("ALL OK");
