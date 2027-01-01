import { GraduationCap, Lock } from 'lucide-react';
import type { StepId } from '../types';

interface HeaderProps {
  currentStep: StepId;
  unlockedSteps: Record<StepId, boolean>;
  onNavigate: (step: StepId) => void;
}

const NAV_ITEMS: Array<{ id: StepId; label: string }> = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'school', label: 'Chọn trường THPT' },
  { id: 'holland', label: 'Khám phá Holland' },
  { id: 'wishes', label: 'Chọn nguyện vọng đại học' },
  { id: 'result', label: 'Xem kết quả tư vấn' },
];

export function Header({ currentStep, unlockedSteps, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="whitespace-nowrap text-[15px] font-bold tracking-tight text-slate-900">
              EduGuide AI
            </div>
            <div className="whitespace-nowrap text-[11px] font-medium text-slate-500">
              Hướng nghiệp thông minh
            </div>
          </div>
        </button>

        <nav
          aria-label="Điều hướng 5 bước"
          className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:gap-1.5 sm:pb-0"
        >
          {NAV_ITEMS.map((item) => {
            const isUnlocked = unlockedSteps[item.id];
            const isActive = currentStep === item.id;

            return (
              <button
                key={item.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  if (isUnlocked) onNavigate(item.id);
                }}
                title={
                  isUnlocked
                    ? item.label
                    : 'Hãy hoàn thành bước trước để mở khóa'
                }
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[12.5px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'border-blue-300 bg-blue-50 text-[#1D63ED] shadow-xs'
                    : isUnlocked
                      ? 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                      : 'cursor-not-allowed border-transparent text-slate-400 opacity-75'
                }`}
              >
                {!isUnlocked && <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
