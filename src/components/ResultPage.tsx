import { useEffect, useMemo, useRef } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  GraduationCap,
  Info,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import type {
  AppDatabase,
  HighSchool,
  HollandRankItem,
  WishItem,
} from '../types';
import { MANDATORY_THPT_SUBJECTS } from '../lib/constants';
import {
  buildWishComparisons,
  rankHighSchoolCombos,
} from '../lib/recommender';
import { saveConsultationResult } from '../lib/sheetsApi';

interface ResultPageProps {
  studentName: string;
  selectedSchool: HighSchool;
  db: AppDatabase;
  hollandCode: string;
  hollandTop3: HollandRankItem[];
  thcsStrengths: string[];
  wishes: WishItem[];
}

export function ResultPage({
  studentName,
  selectedSchool,
  db,
  hollandCode,
  hollandTop3,
  thcsStrengths,
  wishes,
}: ResultPageProps) {
  const activeWishes = useMemo(
    () => wishes.filter((w) => w.maNganh || w.tenNganh),
    [wishes]
  );

  const top3Combos = useMemo(
    () =>
      rankHighSchoolCombos(
        db,
        selectedSchool.maTruongTHPT,
        activeWishes,
        thcsStrengths,
        hollandTop3
      ),
    [db, selectedSchool.maTruongTHPT, activeWishes, thcsStrengths, hollandTop3]
  );

  const top1 = top3Combos[0] ?? null;

  const isLeQuyDonOrNoCombo =
    selectedSchool.maTruongTHPT.toUpperCase() === 'THPT016' ||
    top3Combos.length === 0;

  // Fallback exam plan if specialized school has no fixed combos
  const activeExamPlan = useMemo(() => {
    if (top1) return top1.examPlan;
    return {
      tuChon1: 'Vật lí',
      tuChon1Role: 'Theo lớp chuyên',
      tuChon2: 'Ngoại ngữ',
      tuChon2Role: 'Đề xuất bổ trợ',
      allFourExams: ['Toán', 'Ngữ văn', 'Vật lí', 'Ngoại ngữ'],
      satisfiedWishCount: 0,
      totalWishCount: activeWishes.length,
      nv1Satisfied: false,
    };
  }, [top1, activeWishes.length]);

  const comparisons = useMemo(
    () => buildWishComparisons(db, activeWishes, activeExamPlan.allFourExams),
    [db, activeWishes, activeExamPlan.allFourExams]
  );

  const metWishCount = comparisons.filter(
    (c) => c.status === 'met' || c.status === 'met_with_condition'
  ).length;

  // Auto-save POST to Google Sheets API immediately upon opening Page 5 (deduped per profile snapshot)
  const savedSignatureRef = useRef<string>('');
  useEffect(() => {
    const nv1 = activeWishes[0];
    if (!studentName || !selectedSchool || !nv1) return;

    const payload = {
      hoTen: studentName,
      maTruongTHPT: selectedSchool.maTruongTHPT,
      tenTruongTHPT: selectedSchool.tenTruong,
      maHolland: hollandCode,
      nv1: {
        maTruongDH: nv1.maTruongDH,
        maNganh: nv1.maNganh,
        tinhThanh: nv1.tinhThanh,
      },
      toHopTop1: top1?.combo.maToHopTHPT || (isLeQuyDonOrNoCombo ? 'CHUYEN_LQD' : ''),
      monTheManh: thcsStrengths,
      nguyenVong: activeWishes.map((w, idx) => ({
        thuTu: idx + 1,
        tinhThanh: w.tinhThanh,
        maTruongDH: w.maTruongDH,
        tenTruongDH: w.tenTruongDH,
        maNganh: w.maNganh,
        tenNganh: w.tenNganh,
      })),
      bonMonThi: activeExamPlan.allFourExams,
    };

    const sig = JSON.stringify(payload);
    if (savedSignatureRef.current === sig) return;
    savedSignatureRef.current = sig;

    void saveConsultationResult(payload);
  }, [
    studentName,
    selectedSchool,
    hollandCode,
    activeWishes,
    top1,
    isLeQuyDonOrNoCombo,
    thcsStrengths,
    activeExamPlan.allFourExams,
  ]);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6">
      {/* PHẦN 1 – Banner hồ sơ */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D63ED] via-[#2563EB] to-[#1E40AF] p-6 text-white shadow-md">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Hồ sơ tư vấn: {studentName}
            </h1>
            <p className="mt-1.5 text-[14px] text-blue-100">
              Trường: <strong className="text-white">{selectedSchool.tenTruong}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[140px] rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="text-[10.5px] font-bold tracking-wider text-blue-100 uppercase">
                Nhóm Holland
              </div>
              <div className="mt-0.5 font-mono text-xl font-extrabold tracking-wider text-white">
                {hollandCode}
              </div>
            </div>
            <div className="min-w-[140px] rounded-2xl border border-white/25 bg-white/15 px-4 py-3 backdrop-blur-sm">
              <div className="text-[10.5px] font-bold tracking-wider text-blue-100 uppercase">
                Nguyện vọng
              </div>
              <div className="mt-0.5 text-xl font-extrabold text-white tabular-nums">
                {activeWishes.length} ngành
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PHẦN 2 – Tổ hợp môn học tại trường (LƯỚI 3 CỘT NGANG) */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Tổ hợp môn học tại trường {selectedSchool.tenTruong}
          </h2>
          <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D63ED]">
            TOP 3 Tổ hợp đề xuất
          </span>
        </div>

        {isLeQuyDonOrNoCombo ? (
          <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 shadow-sm">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <h3 className="text-[15.5px] font-bold">
                  {selectedSchool.tenTruong} chưa có bảng tổ hợp cố định
                </h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-amber-900">
                  Học sinh trúng tuyển vào trường chuyên sẽ đăng ký tổ hợp môn lựa chọn
                  và chuyên đề học tập theo từng lớp chuyên cụ thể và hướng dẫn xếp lớp
                  của nhà trường. Bạn hãy đối chiếu danh sách các tổ hợp xét tuyển đại
                  học ở phần dưới để chọn lớp chuyên và môn tự chọn phù hợp nhất nhé!
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
            {top3Combos.map((item, idx) => {
              const isTop1 = idx === 0;
              return (
                <div
                  key={item.combo.maToHopTHPT}
                  className={`flex h-full flex-col rounded-2xl border bg-white p-5 transition-all ${
                    isTop1
                      ? 'border-amber-400 ring-2 ring-amber-100 shadow-md'
                      : 'border-[#E2E8F0] shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div
                        className={`text-[13px] font-extrabold ${
                          isTop1 ? 'text-amber-700' : 'text-slate-700'
                        }`}
                      >
                        {item.rankLabel}
                      </div>
                      <div className="mt-1 font-mono text-xs font-semibold text-slate-500">
                        Mã tổ hợp: {item.combo.maToHopTHPT}
                      </div>
                    </div>

                    {isTop1 && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        <span>Đề xuất nổi bật</span>
                      </span>
                    )}
                  </div>

                  {/* 4 Môn học lựa chọn (lưới 2x2) */}
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                    <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      4 môn học lựa chọn (10–12)
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {item.combo.monLuaChon.map((mon) => (
                        <div
                          key={`${item.combo.maToHopTHPT}-${mon}`}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-slate-800"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span className="truncate" title={mon}>
                            {mon}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chuyên đề học tập */}
                  <div className="mt-3 text-[12.5px] leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">
                      • Chuyên đề học tập:{' '}
                    </span>
                    {item.combo.chuyenDe.length > 0
                      ? item.combo.chuyenDe.join(', ')
                      : 'Theo kế hoạch giáo dục của trường'}
                  </div>

                  {/* Điểm thành phần */}
                  <div className="mt-3 flex items-center justify-between text-[11.5px] text-slate-500 tabular-nums">
                    <span>
                      Độ phù hợp:{' '}
                      <strong className="text-slate-800">
                        {Math.round(item.totalScore * 100)}%
                      </strong>
                    </span>
                    <span>
                      NV {Math.round(item.nvScore * 100)}% · NL{' '}
                      {Math.round(item.nlScore * 100)}% · HL{' '}
                      {Math.round(item.hlScore * 100)}%
                    </span>
                  </div>

                  {/* Nút trạng thái ở đáy thẻ */}
                  <div className="mt-auto pt-4">
                    <div
                      className={`w-full rounded-xl py-2.5 text-center text-[13px] font-bold ${
                        isTop1
                          ? 'bg-amber-500 text-white'
                          : idx === 1
                            ? 'border border-blue-200 bg-blue-50 text-[#1D63ED]'
                            : 'border border-slate-200 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isTop1
                        ? '★ Phương án ưu tiên số 1'
                        : idx === 1
                          ? 'Phương án thay thế'
                          : 'Phương án dự phòng'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* PHẦN 3 – Tổng hợp cơ cấu môn học THPT & 04 môn thi tốt nghiệp dự kiến (LƯỚI 3 CỘT) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Tổng hợp cơ cấu môn học THPT &amp; 04 môn thi tốt nghiệp dự kiến
        </h2>

        <div className="mt-4 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
          {/* Cột 1: Môn bắt buộc THPT (CHỈ ĐÚNG 5 MÔN) */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                1
              </span>
              <h3 className="text-[12.5px] font-extrabold tracking-wide text-slate-800 uppercase">
                Môn bắt buộc THPT:
              </h3>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              {MANDATORY_THPT_SUBJECTS.map((subj) => (
                <span
                  key={subj}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-800 shadow-2xs"
                >
                  {subj}
                </span>
              ))}
            </div>

            <p className="mt-auto pt-4 text-[12px] leading-relaxed text-slate-500">
              Toán &amp; Ngữ văn là 2 môn thi tốt nghiệp bắt buộc. Ngoại ngữ &amp; Lịch
              sử học đến lớp 12 và có thể chọn làm môn thi tự chọn.
            </p>
          </div>

          {/* Cột 2: 4 môn lựa chọn (Đề xuất Top 1) */}
          <div className="flex flex-col rounded-2xl border border-blue-200 bg-blue-50/35 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-xs font-bold text-white">
                  2
                </span>
                <h3 className="text-[12.5px] font-extrabold tracking-wide text-slate-800 uppercase">
                  4 môn lựa chọn (Đề xuất Top 1):
                </h3>
              </div>
            </div>

            {top1 ? (
              <>
                <div className="mt-2">
                  <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 font-mono text-[11px] font-bold text-[#1D63ED]">
                    {top1.combo.maToHopTHPT}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {top1.combo.monLuaChon.map((mon) => (
                    <span
                      key={`sum-${mon}`}
                      className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-blue-900 shadow-2xs"
                    >
                      {mon}
                    </span>
                  ))}
                </div>
                <p className="mt-auto pt-4 text-[12px] leading-relaxed text-slate-600">
                  <strong className="text-slate-800">Chuyên đề:</strong>{' '}
                  {top1.combo.chuyenDe.length > 0
                    ? top1.combo.chuyenDe.join(', ')
                    : 'Theo định hướng của trường'}
                </p>
              </>
            ) : (
              <p className="mt-3 text-[12.5px] text-slate-600">
                Chọn 4 môn lựa chọn theo lớp chuyên tại {selectedSchool.tenTruong}.
              </p>
            )}
          </div>

          {/* Cột 3: 04 môn thi tốt nghiệp dự kiến */}
          <div className="flex flex-col rounded-2xl border-2 border-[#1D63ED] bg-[#EFF6FF] p-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1D63ED] text-xs font-bold text-white">
                3
              </span>
              <h3 className="text-[12.5px] font-extrabold tracking-wide text-[#1E3A8A] uppercase">
                04 môn thi tốt nghiệp dự kiến:
              </h3>
            </div>

            {/* Hàng trên: 2 thẻ ngang Bắt buộc */}
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-center text-[12.5px] font-bold text-slate-800">
                Bắt buộc: Toán
              </div>
              <div className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-center text-[12.5px] font-bold text-slate-800">
                Bắt buộc: Ngữ văn
              </div>
            </div>

            {/* Hàng dưới: 2 ô lớn ngang nhau */}
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="flex flex-col items-center justify-center rounded-xl border border-blue-300 bg-white p-3 text-center shadow-2xs">
                <span className="text-[10px] font-bold tracking-wider text-[#1D63ED] uppercase">
                  Tự chọn 1
                </span>
                <span className="mt-1 text-[16px] font-extrabold leading-tight text-slate-900">
                  {activeExamPlan.tuChon1}
                </span>
                <span className="mt-1 text-[10.5px] font-semibold text-emerald-700">
                  {activeExamPlan.tuChon1Role}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center rounded-xl border border-blue-300 bg-white p-3 text-center shadow-2xs">
                <span className="text-[10px] font-bold tracking-wider text-[#1D63ED] uppercase">
                  Tự chọn 2
                </span>
                <span className="mt-1 text-[16px] font-extrabold leading-tight text-slate-900">
                  {activeExamPlan.tuChon2}
                </span>
                <span className="mt-1 text-[10.5px] font-semibold text-blue-700">
                  {activeExamPlan.tuChon2Role}
                </span>
              </div>
            </div>

            <div className="mt-auto pt-3.5 text-center text-[12.5px] font-bold text-emerald-700 tabular-nums">
              ✓ Đáp ứng yêu cầu môn thi cho {metWishCount}/{comparisons.length} nguyện
              vọng
            </div>
          </div>
        </div>
      </div>

      {/* PHẦN 4 – Bảng đối chiếu tổ hợp xét tuyển theo từng nguyện vọng đại học */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Bảng đối chiếu tổ hợp xét tuyển theo từng nguyện vọng đại học
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Đối chiếu với 4 môn thi dự kiến:{' '}
            <strong className="text-slate-800">
              {activeExamPlan.allFourExams.join(', ')}
            </strong>
          </span>
        </div>

        <div className="space-y-4">
          {comparisons.map((comp) => {
            const statusClasses =
              comp.status === 'met'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : comp.status === 'met_with_condition'
                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                  : 'border-red-200 bg-red-50 text-red-800';

            return (
              <div
                key={comp.wish.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <span className="shrink-0 rounded-lg bg-[#1D63ED] px-2.5 py-1 text-xs font-extrabold text-white">
                      NV{comp.wishIndex + 1}
                    </span>
                    <div>
                      <h3 className="text-[15.5px] font-bold text-slate-900">
                        {comp.wish.tenNganh}
                      </h3>
                      <p className="text-[13px] text-slate-600">
                        {comp.wish.tenTruongDH}
                        {comp.wish.maNganh ? ` • Mã ngành: ${comp.wish.maNganh}` : ''}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-bold ${statusClasses}`}
                  >
                    {comp.status === 'met' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                    {comp.status === 'met_with_condition' && (
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                    )}
                    {comp.status === 'unmet' && <XCircle className="h-4 w-4 shrink-0" />}
                    <span>
                      {comp.status === 'met' && '✓ '}
                      {comp.status === 'met_with_condition' && '⚠ '}
                      {comp.status === 'unmet' && '✕ '}
                      {comp.statusLabel}
                    </span>
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {/* Cột trái */}
                  <div>
                    <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      Các tổ hợp dùng điểm thi trong CSDL
                    </div>
                    {comp.allThptCombos.length === 0 ? (
                      <p className="mt-2.5 text-[13px] text-slate-500">
                        Ngành này hiện không có tổ hợp dùng điểm thi tốt nghiệp THPT
                        trong CSDL (có thể xét bằng bài thi riêng / học bạ).
                      </p>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        {comp.allThptCombos.map((d) => (
                          <div
                            key={`${comp.wish.id}-all-${d.combo.id}`}
                            className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                          >
                            <span className="min-w-[54px] shrink-0 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-center font-mono text-[11.5px] font-bold text-slate-800">
                              {d.combo.maToHop || 'Khác'}
                            </span>
                            <div className="min-w-0 flex-1 text-[12.5px] text-slate-700">
                              <div>{d.subjectsDisplay.join(', ')}</div>
                              {d.hasSupplemental && (
                                <div className="mt-0.5 text-[11px] font-medium text-amber-700">
                                  Lưu ý: {d.supplementalReason}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {comp.excludedNonThptCount > 0 && (
                      <p className="mt-2 text-[11px] text-slate-400">
                        Đã loại trừ {comp.excludedNonThptCount} phương thức bài thi riêng
                        / đánh giá năng lực / học bạ (Q00, Q21, K00...) khỏi phép so khớp
                        môn thi THPT.
                      </p>
                    )}
                  </div>

                  {/* Cột phải */}
                  <div>
                    <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      Tổ hợp đáp ứng yêu cầu môn thi
                    </div>
                    {comp.matchedCombos.length === 0 ? (
                      <div className="mt-2.5 rounded-xl border border-red-100 bg-red-50/50 p-3.5 text-[12.5px] text-red-700">
                        Chưa có tổ hợp môn thi nào trùng khớp hoàn toàn với 4 môn thi dự
                        kiến ({activeExamPlan.allFourExams.join(', ')}). Hãy cân nhắc
                        điều chỉnh tổ hợp hoặc môn thi tự chọn.
                      </div>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        {comp.matchedCombos.map((d) => (
                          <div
                            key={`${comp.wish.id}-match-${d.combo.id}`}
                            className="rounded-xl border border-blue-200 bg-white p-3 shadow-2xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[12.5px] font-extrabold text-[#1D63ED]">
                                {d.combo.maToHop || 'Khác'}
                              </span>
                              <span
                                className={`text-[11.5px] font-bold ${
                                  d.hasSupplemental
                                    ? 'text-amber-700'
                                    : 'text-emerald-700'
                                }`}
                              >
                                {d.hasSupplemental
                                  ? '⚠ Đáp ứng đủ môn thi (còn ĐK bổ sung)'
                                  : '✓ Đáp ứng đủ môn thi'}
                              </span>
                            </div>
                            <div className="mt-1 text-[12.5px] text-slate-700">
                              {d.subjectsDisplay.join(', ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Lời nhắn từ EduGuide AI */}
        <div className="rounded-2xl border border-teal-200 bg-teal-50/80 p-5 text-teal-950 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="inline-flex items-center gap-1.5 text-[15.5px] font-bold text-teal-900">
                <span>🎓 Lời nhắn từ EduGuide AI</span>
                <Sparkles className="h-4 w-4 text-teal-600" />
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-teal-900/90">
                Chúc mừng <strong>{studentName}</strong> đã hoàn thành hồ sơ định hướng
                chọn tổ hợp môn học lớp 10! Kết quả đề xuất dựa trên sự kết hợp giữa
                nguyện vọng đại học (60%), môn học thế mạnh bậc THCS (25%) và sở thích
                nghề nghiệp Holland (15%). Trước khi nộp phiếu đăng ký chính thức tại{' '}
                <strong>{selectedSchool.tenTruong}</strong>, em hãy trao đổi thêm với
                gia đình, thầy cô và kiểm tra kỹ các điều kiện bổ sung (như năng khiếu,
                chứng chỉ ngoại ngữ hoặc sơ tuyển) của từng trường đại học. Chúc em luôn
                tự tin, vững vàng và tỏa sáng trên hành trình 3 năm THPT sắp tới!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
