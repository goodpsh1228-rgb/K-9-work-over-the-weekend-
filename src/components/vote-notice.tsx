// ─────────────────────────────────────────────────────────────
// 투표 기간 공지 — 매월 1일 00:00 ~ 10일 21:00(다음 달 근무일 투표 기간) 동안 홈 화면 맨 위에 뜹니다.
//   기간이 아니면 아무것도 그리지 않습니다 (monthlyVoteNotice 가 null).
// ─────────────────────────────────────────────────────────────
import { monthlyVoteNotice } from "@/lib/voting";

const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

export function VoteNotice({ officer = false }: { officer?: boolean }) {
  const n = monthlyVoteNotice();
  if (!n) return null;
  const month = Number(n.targetMonth.slice(5));
  const left = n.daysLeft === 0 ? "오늘 21:00 마감" : `마감 D-${n.daysLeft}`;
  return (
    <section className="mt-3 rounded-[18px] border border-blue-300 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30" aria-label="투표 기간 공지">
      <p className="flex items-center justify-between gap-2">
        <b className="text-base text-blue-900 dark:text-blue-100">📢 {month}월 주말출근 투표 기간</b>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${n.daysLeft <= 1 ? "bg-red-600 text-white" : "bg-blue-600 text-white"}`}>{left}</span>
      </p>
      <p className="mt-1 text-sm font-semibold">
        {md(n.openDate)} 00:00 ~ {md(n.closeDate)} 21:00
      </p>
      {officer ? (
        <p className="mt-2 text-sm leading-6 text-muted">
          {month}월 근무일 투표가 진행 중입니다. 진행 상황은 아래 [주말출근 현황]에서 확인하세요. 마감 뒤에 [한 달 차출]을 실행할 수 있습니다.
        </p>
      ) : (
        <p className="mt-2 text-sm leading-6 text-muted">
          {month}월 근무일 전체를 미리 투표합니다. 아래 날짜를 눌러 <b className="text-foreground">[희망]</b> 또는 <b className="text-foreground">[이날은 어려워요]</b>를 선택해 주세요.
          투표하지 않으면 미희망으로 보고 순번 후보에 들어갑니다. 휴가·교육이 있으면 <b className="text-foreground">[휴가·불참 입력]</b>에 미리 입력해 주세요.
        </p>
      )}
    </section>
  );
}
