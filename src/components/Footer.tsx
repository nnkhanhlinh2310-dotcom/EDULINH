import { GraduationCap } from 'lucide-react';
import type { StepId } from '../types';
import { FEATURED_SCHOOL_NAMES } from '../lib/constants';

interface FooterProps {
  unlockedSteps: Record<StepId, boolean>;
  onNavigate: (step: StepId) => void;
}

const QUICK_LINKS: Array<{ id: StepId; label: string }> = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'school', label: 'Chọn trường THPT' },
  { id: 'holland', label: 'Khám phá Holland' },
  { id: 'wishes', label: 'Chọn nguyện vọng đại học' },
  { id: 'result', label: 'Xem kết quả tư vấn' },
];

export function Footer({ unlockedSteps, onNavigate }: FooterProps) {
  return (
    <footer className="mt-14 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="text-[15px] font-bold text-white">EduGuide AI</div>
                <div className="text-xs text-slate-400">Hướng nghiệp thông minh</div>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-slate-400">
              Hỗ trợ tân học sinh lớp 10 tại Đà Nẵng đối chiếu sở thích Holland, môn
              học thế mạnh bậc THCS và tổ hợp xét tuyển đại học để chọn đúng tổ hợp
              theo Chương trình GDPT 2018.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-100 uppercase">
              Điều hướng nhanh
            </h3>
            <ul className="mt-3 space-y-2 text-[13px]">
              {QUICK_LINKS.map((link) => {
                const enabled = unlockedSteps[link.id];
                return (
                  <li key={link.id}>
                    <button
                      type="button"
                      disabled={!enabled}
                      onClick={() => enabled && onNavigate(link.id)}
                      className={`transition-colors ${
                        enabled
                          ? 'text-slate-300 hover:text-white'
                          : 'cursor-not-allowed text-slate-500'
                      }`}
                    >
                      {link.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-100 uppercase">
              Các trường THPT tiêu biểu
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-1.5 text-[13px] text-slate-400">
              {FEATURED_SCHOOL_NAMES.map((name) => (
                <li key={name} className="truncate">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-5 text-center text-xs text-slate-500">
          © 2026 EduGuide AI – Dành cho học sinh THPT tại TP Đà Nẵng. Kết quả mang tính
          chất tham khảo định hướng học tập.
        </div>
      </div>
    </footer>
  );
}
