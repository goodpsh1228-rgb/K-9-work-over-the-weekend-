// ─────────────────────────────────────────────────────────────
// 맨 위 얇은 바 (토스 상단 바처럼 흰 바탕 + 가는 아래 선): 높이 44px
//   모든 화면 위에 붙어 다니며(sticky), 사이트 이름과 오른쪽 끝의 [홈 화면에 추가] 버튼을 보여 줍니다.
// ─────────────────────────────────────────────────────────────
import { Logo } from "./logo";
import { InstallButton } from "./install-button";

export function GlobalBar() {
  return (
    <header className="sticky top-0 z-30 flex h-11 items-center border-b border-hairline bg-card">
      <div className="mx-auto flex w-full max-w-md items-center gap-2 px-4">
        <Logo size={20} />
        <p className="min-w-0 truncate text-[13px] font-bold text-foreground">군견훈육중대 주말출근 관리체계</p>
        <InstallButton />
      </div>
    </header>
  );
}
