import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Info,
  Sparkles,
} from 'lucide-react';
import type { HollandQuestion, HollandRankItem, RiasecCode } from '../types';
import {
  RIASEC_META,
  RIASEC_ORDER,
  THCS_STRENGTH_SUBJECTS,
} from '../lib/constants';
import { calculateHollandResults } from '../lib/recommender';

type HollandStage = 'intro' | 'quiz' | 'result';

interface HollandPageProps {
  questions: HollandQuestion[];
  careersMap: Record<RiasecCode, string[]>;
  selectedQuestionIds: Set<string>;
  thcsStrengths: string[];
  hasCompletedHolland: boolean;
  onToggleQuestion: (id: string) => void;
  onToggleStrength: (subject: string) => void;
  onCompleteQuiz: () => void;
  onContinueToWishes: () => void;
}

export function HollandPage({
  questions,
  careersMap,
  selectedQuestionIds,
  thcsStrengths,
  hasCompletedHolland,
  onToggleQuestion,
  onToggleStrength,
  onCompleteQuiz,
  onContinueToWishes,
}: HollandPageProps) {
  const [stage, setStage] = useState<HollandStage>(
    hasCompletedHolland && selectedQuestionIds.size > 0 ? 'result' : 'intro'
  );
  const [activeGroup, setActiveGroup] = useState<RiasecCode | 'ALL'>('ALL');

  const groupedQuestions = useMemo(() => {
    const map: Record<RiasecCode, HollandQuestion[]> = {
      R: [],
      I: [],
      A: [],
      S: [],
      E: [],
      C: [],
    };
    questions.forEach((q) => {
      map[q.maRIASEC].push(q);
    });
    return map;
  }, [questions]);

  const hollandResult = useMemo(
    () => calculateHollandResults(questions, selectedQuestionIds, careersMap),
    [questions, selectedQuestionIds, careersMap]
  );

  const visibleGroups = activeGroup === 'ALL' ? RIASEC_ORDER : [activeGroup];

  if (stage === 'intro') {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D63ED]">
            <Compass className="h-3.5 w-3.5" />
            <span>Trắc nghiệm sở thích nghề nghiệp Holland (RIASEC)</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Khám phá xu hướng nghề nghiệp &amp; năng lực bản thân
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-slate-600">
            Bộ câu hỏi gồm 108 phát biểu chia đều cho 6 nhóm tính cách – nghề nghiệp
            Holland. Hãy chọn những điều đúng với bản thân bạn nhất để tìm ra mã Holland
            3 chữ cái nổi trội.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E2E8F0] bg-slate-50 p-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D63ED] text-sm font-bold text-white tabular-nums">
                1
              </div>
              <h2 className="mt-3 text-[14.5px] font-bold text-slate-900">
                Đọc nhanh 108 câu hỏi
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                Các câu hỏi được sắp xếp theo 6 nhóm R, I, A, S, E, C để bạn dễ theo
                dõi và tích chọn.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-slate-50 p-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D63ED] text-sm font-bold text-white tabular-nums">
                2
              </div>
              <h2 className="mt-3 text-[14.5px] font-bold text-slate-900">
                Tích chọn điều đúng với bạn
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                Không có đáp án đúng hay sai. Chỉ cần tích vào những hoạt động, phẩm
                chất bạn thực sự yêu thích.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-slate-50 p-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D63ED] text-sm font-bold text-white tabular-nums">
                3
              </div>
              <h2 className="mt-3 text-[14.5px] font-bold text-slate-900">
                Nhận mã Holland &amp; môn thế mạnh
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                Xem Top 3 nhóm nổi trội, ngành nghề gợi ý riêng cho từng nhóm và tự chọn
                môn học thế mạnh THCS.
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setStage('quiz')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D63ED] px-6 py-3 text-[14.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#1E4FCD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <span>Bắt đầu tích chọn sở thích (108 câu)</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {selectedQuestionIds.size > 0 && (
              <button
                type="button"
                onClick={() => {
                  onCompleteQuiz();
                  setStage('result');
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-[14px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ClipboardCheck className="h-4 w-4 text-[#1D63ED]" />
                <span>Xem lại kết quả ({selectedQuestionIds.size} câu)</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (stage === 'quiz') {
    const canFinish = selectedQuestionIds.size >= 1;

    return (
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Phiếu khảo sát sở thích nghề nghiệp Holland (108 câu)
            </h1>
            <p className="mt-1 text-[13px] text-slate-600">
              Tích chọn vào các ô mô tả đúng với sở thích, khả năng hoặc tính cách của
              bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-[13px] font-semibold text-[#1D63ED] tabular-nums">
              Đã chọn: {selectedQuestionIds.size}/{questions.length || 108} câu
            </div>
            <button
              type="button"
              disabled={!canFinish}
              onClick={() => {
                onCompleteQuiz();
                setStage('result');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-[13.5px] font-semibold transition-colors ${
                canFinish
                  ? 'bg-[#1D63ED] text-white shadow-xs hover:bg-[#1E4FCD]'
                  : 'cursor-not-allowed bg-slate-200 text-slate-400'
              }`}
            >
              <span>Xem kết quả Holland</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bộ lọc nhóm nhanh */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveGroup('ALL')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeGroup === 'ALL'
                ? 'border-[#1D63ED] bg-[#1D63ED] text-white'
                : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Tất cả 6 nhóm
          </button>
          {RIASEC_ORDER.map((code) => {
            const groupQs = groupedQuestions[code];
            const picked = groupQs.filter((q) =>
              selectedQuestionIds.has(q.maCauHoi)
            ).length;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setActiveGroup(code)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  activeGroup === code
                    ? 'border-[#1D63ED] bg-blue-50 text-[#1D63ED]'
                    : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>
                  {code} – {RIASEC_META[code].label}
                </span>
                <span className="text-[11px] opacity-75">
                  ({picked}/{groupQs.length})
                </span>
              </button>
            );
          })}
        </div>

        {/* 6 nhóm câu hỏi */}
        <div className="mt-5 space-y-5">
          {visibleGroups.map((code) => {
            const meta = RIASEC_META[code];
            const groupQs = groupedQuestions[code];
            const picked = groupQs.filter((q) =>
              selectedQuestionIds.has(q.maCauHoi)
            ).length;

            return (
              <div
                key={code}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-extrabold ${meta.accentBg} ${meta.accentText} ${meta.accentBorder}`}
                    >
                      {code}
                    </span>
                    <div>
                      <h2 className="text-[15.5px] font-bold text-slate-900">
                        Nhóm {code} – {meta.label} ({meta.englishName})
                      </h2>
                      <p className="text-xs text-slate-500">{meta.description}</p>
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-slate-600 tabular-nums">
                    Đã chọn: <span className="text-[#1D63ED]">{picked}</span>/{groupQs.length}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                  {groupQs.map((q) => {
                    const checked = selectedQuestionIds.has(q.maCauHoi);
                    return (
                      <label
                        key={q.maCauHoi}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                          checked
                            ? 'border-blue-300 bg-blue-50/70'
                            : 'border-slate-200 bg-slate-50/50 hover:border-blue-200 hover:bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleQuestion(q.maCauHoi)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#1D63ED] focus:ring-blue-500"
                        />
                        <span className="min-w-0 text-[13px] leading-snug text-slate-800">
                          <span className="mr-1.5 font-mono text-[11px] font-semibold text-slate-400">
                            {q.maCauHoi}
                          </span>
                          {q.noiDungCauHoi}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Thanh hành động đáy */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:flex-row">
          <button
            type="button"
            onClick={() => setStage('intro')}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại hướng dẫn</span>
          </button>

          <div className="flex items-center gap-3">
            {!canFinish && (
              <span className="text-xs font-medium text-amber-700">
                Vui lòng tích chọn ít nhất 1 câu để xem kết quả.
              </span>
            )}
            <button
              type="button"
              disabled={!canFinish}
              onClick={() => {
                onCompleteQuiz();
                setStage('result');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-[13.5px] font-semibold transition-colors ${
                canFinish
                  ? 'bg-[#1D63ED] text-white shadow-xs hover:bg-[#1E4FCD]'
                  : 'cursor-not-allowed bg-slate-200 text-slate-400'
              }`}
            >
              <span>Xem kết quả Holland</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Màn hình 3c: Kết quả Holland & Môn thế mạnh bậc THCS
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6">
      {/* Banner gradient xanh dương */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D63ED] via-[#2563EB] to-[#1E40AF] p-6 text-white shadow-md">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-blue-100 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Kết quả trắc nghiệm sở thích Holland</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Mã Holland của bạn:{' '}
              <span className="font-mono tracking-wider text-amber-200">
                {hollandResult.hollandCode}
              </span>
            </h1>
            <p className="mt-1.5 text-[13.5px] text-blue-100 tabular-nums">
              Tổng điểm toàn bài: {hollandResult.totalChecked}/
              {hollandResult.totalQuestions} câu đã chọn
            </p>
            <button
              type="button"
              onClick={() => setStage('quiz')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Chỉnh sửa câu trả lời</span>
            </button>
          </div>

          {/* 3 ô vuông trắng hiển thị Top 1, Top 2, Top 3 */}
          <div className="flex items-center gap-3">
            {hollandResult.top3.map((item: HollandRankItem, idx: number) => (
              <div
                key={item.code}
                className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl bg-white text-center shadow-sm sm:h-22 sm:w-22"
              >
                <span className="text-[11px] font-bold text-slate-500">
                  Top {idx + 1}
                </span>
                <span className="font-mono text-2xl font-extrabold text-[#1D63ED] leading-none mt-0.5">
                  {item.code}
                </span>
                <span className="mt-1 text-[10.5px] font-semibold text-slate-500 tabular-nums">
                  {item.score}/18
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lưới 3 cột: Top 3 nhóm nổi trội & Ngành nghề gợi ý */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">
          Top 3 nhóm nổi trội &amp; Ngành nghề gợi ý
        </h2>
        <div className="mt-3 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
          {hollandResult.top3.map((item, idx) => {
            const meta = RIASEC_META[item.code];
            return (
              <div
                key={item.code}
                className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border text-base font-extrabold ${meta.accentBg} ${meta.accentText} ${meta.accentBorder}`}
                    >
                      {item.code}
                    </span>
                    <div>
                      <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        Top {idx + 1}
                      </div>
                      <h3 className="text-[15.5px] font-bold text-slate-900">
                        {item.label} ({item.englishName})
                      </h3>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-sm font-bold text-[#1D63ED]">
                      {item.score}/18
                    </div>
                    <div className="text-[11px] text-slate-400">{item.percent}%</div>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#1D63ED] transition-all"
                    style={{ width: `${Math.max(4, item.percent)}%` }}
                  />
                </div>

                <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                  {item.description}
                </p>

                {/* Ngành nghề gợi ý RIÊNG cho từng nhóm */}
                <div className="mt-auto pt-4">
                  <div className="border-t border-slate-100 pt-3">
                    <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      Ngành nghề gợi ý (Nhóm {item.code})
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {item.careers.map((career) => (
                        <span
                          key={`${item.code}-${career}`}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-slate-700"
                        >
                          {career}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hộp thông báo tham khảo màu xanh nhạt */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/75 px-4 py-3.5 text-[13px] text-blue-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D63ED]" />
        <p className="leading-relaxed">
          <strong>Lưu ý tham khảo:</strong> Kết quả trắc nghiệm Holland phản ánh xu
          hướng sở thích nghề nghiệp tại thời điểm hiện tại (chiếm{' '}
          <strong>15% trọng số</strong> khi đề xuất tổ hợp môn THPT). Bạn vẫn nên kết
          hợp thêm nguyện vọng đại học và năng lực học tập thực tế của bản thân.
        </p>
      </div>

      {/* Khung tự đánh giá năng lực bản thân THCS */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1D63ED]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[16.5px] font-bold text-slate-900 sm:text-[17.5px]">
                Tự đánh giá năng lực bản thân – Những môn học em có thế mạnh ở bậc THCS
              </h2>
              <p className="mt-1 text-[13px] text-slate-600">
                Chọn những môn học em học tốt hoặc tự tin nhất ở cấp THCS để duy trì
                động lực học tập ở bậc THPT (chiếm 25% trọng số khi đề xuất tổ hợp)
              </p>
            </div>
          </div>

          <div className="shrink-0 whitespace-nowrap rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-[13px] font-semibold text-[#1D63ED] tabular-nums">
            Đã chọn: {thcsStrengths.length} môn sở trường
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {THCS_STRENGTH_SUBJECTS.map((subject) => {
            const isPicked = thcsStrengths.includes(subject);
            return (
              <button
                key={subject}
                type="button"
                onClick={() => onToggleStrength(subject)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] font-semibold transition-all ${
                  isPicked
                    ? 'border-[#1D63ED] bg-blue-50 text-[#1D63ED] shadow-xs'
                    : 'border-[#E2E8F0] bg-slate-50/70 text-slate-700 hover:border-blue-300 hover:bg-white'
                }`}
              >
                <span className="truncate">{subject}</span>
                {isPicked ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D63ED]" />
                ) : (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white">
                    <Check className="h-2.5 w-2.5 text-transparent" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
          <p className="text-[12.5px] text-slate-500">
            Môn <strong>Giáo dục công dân</strong> sẽ tự động ánh xạ sang{' '}
            <strong>Giáo dục kinh tế và pháp luật</strong> và{' '}
            <strong>Tiếng Anh</strong> sang <strong>Ngoại ngữ</strong> khi chấm điểm tổ
            hợp THPT.
          </p>
          <button
            type="button"
            onClick={onContinueToWishes}
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1D63ED] px-5 py-2.5 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1E4FCD]"
          >
            <span>Tiếp tục: Chọn nguyện vọng đại học</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
