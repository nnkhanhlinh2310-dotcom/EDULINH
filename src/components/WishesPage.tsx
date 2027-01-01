import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AppDatabase, WishItem } from '../types';
import { getMajorsForUniversity } from '../lib/sheetsApi';

interface WishesPageProps {
  studentName: string;
  db: AppDatabase;
  wishes: WishItem[];
  onUpdateWish: (index: number, next: WishItem) => void;
  onAddWish: () => void;
  onRemoveWish: (index: number) => void;
  onMoveWish: (index: number, direction: 'up' | 'down') => void;
  onViewResult: () => void;
}

export function WishesPage({
  studentName,
  db,
  wishes,
  onUpdateWish,
  onAddWish,
  onRemoveWish,
  onMoveWish,
  onViewResult,
}: WishesPageProps) {
  const nv1 = wishes[0];
  const nv1Complete = Boolean(nv1 && nv1.tinhThanh && nv1.maTruongDH && nv1.maNganh);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6">
      {/* Banner gradient xanh dương */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D63ED] via-[#2563EB] to-[#1E40AF] p-6 text-white shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-bold tracking-wider text-blue-100 uppercase">
              Định hướng tuyển sinh đại học
            </div>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-[26px]">
              Chọn nguyện vọng đại học cho {studentName}
            </h1>
            <p className="mt-1 text-[13.5px] text-blue-100">
              Chọn tối đa 3 nguyện vọng (NV1 bắt buộc, NV2–NV3 tùy chọn). Hệ thống tra
              cứu toàn bộ {db.totalAdmissionRows.toLocaleString('vi-VN')} dòng tổ hợp xét
              tuyển thực tế.
            </p>
          </div>
          <div className="shrink-0 whitespace-nowrap rounded-xl border border-white/25 bg-white/15 px-4 py-2 text-[13.5px] font-bold backdrop-blur-sm tabular-nums">
            Đang có: {wishes.length}/3 nguyện vọng
          </div>
        </div>
      </div>

      {/* Danh sách thẻ nguyện vọng */}
      <div className="space-y-4">
        {wishes.map((wish, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === wishes.length - 1;

          const filteredUniversities = wish.tinhThanh
            ? db.universities.filter(
                (u) =>
                  u.tinhThanh === wish.tinhThanh || u.maTinh === wish.tinhThanh
              )
            : [];

          const selectedUni = db.universities.find(
            (u) => u.maTruongTuyenSinh === wish.maTruongDH
          );

          const majors = selectedUni
            ? getMajorsForUniversity(db, selectedUni)
            : [];

          const selectedMajor = majors.find(
            (m) => m.maNganh === wish.maNganh || (wish.tenNganh && m.tenNganh === wish.tenNganh)
          );

          return (
            <div
              key={wish.id}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                      idx === 0
                        ? 'bg-[#1D63ED] text-white'
                        : 'bg-blue-50 text-[#1D63ED]'
                    }`}
                  >
                    NV{idx + 1}
                  </span>
                  <span className="text-[14px] font-bold text-slate-900">
                    {idx === 0
                      ? 'Nguyện vọng 1 (Bắt buộc)'
                      : `Nguyện vọng ${idx + 1} (Tùy chọn)`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isFirst}
                    onClick={() => onMoveWish(idx, 'up')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>Lên</span>
                  </button>
                  <button
                    type="button"
                    disabled={isLast}
                    onClick={() => onMoveWish(idx, 'down')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>Xuống</span>
                  </button>
                  {wishes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveWish(idx)}
                      aria-label={`Xóa nguyện vọng ${idx + 1}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 3 dropdown ngang hàng */}
              <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-slate-700">
                    1. Tỉnh / Thành phố
                  </label>
                  <select
                    value={wish.tinhThanh}
                    onChange={(e) => {
                      onUpdateWish(idx, {
                        ...wish,
                        tinhThanh: e.target.value,
                        maTruongDH: '',
                        tenTruongDH: '',
                        maNganh: '',
                        tenNganh: '',
                      });
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-900 focus:border-[#1D63ED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">-- Chọn tỉnh / thành phố --</option>
                    {db.provinces.map((p) => (
                      <option key={p.maTinh || p.tenTinh} value={p.tenTinh}>
                        {p.tenTinh}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-slate-700">
                    2. Trường Đại học
                  </label>
                  <select
                    value={wish.maTruongDH}
                    disabled={!wish.tinhThanh}
                    onChange={(e) => {
                      const code = e.target.value;
                      const uni = filteredUniversities.find(
                        (u) => u.maTruongTuyenSinh === code
                      );
                      onUpdateWish(idx, {
                        ...wish,
                        maTruongDH: code,
                        tenTruongDH: uni?.tenTruong || '',
                        maNganh: '',
                        tenNganh: '',
                      });
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-900 focus:border-[#1D63ED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {wish.tinhThanh
                        ? '-- Chọn trường đại học --'
                        : 'Chọn tỉnh/thành phố trước'}
                    </option>
                    {filteredUniversities.map((u) => (
                      <option key={u.maTruongTuyenSinh} value={u.maTruongTuyenSinh}>
                        {u.tenTruong} ({u.maTruongTuyenSinh})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-bold text-slate-700">
                    3. Ngành đào tạo
                  </label>
                  <select
                    value={selectedMajor?.key || ''}
                    disabled={!wish.maTruongDH || majors.length === 0}
                    onChange={(e) => {
                      const pickedKey = e.target.value;
                      const mj = majors.find((m) => m.key === pickedKey);
                      onUpdateWish(idx, {
                        ...wish,
                        maNganh: mj?.maNganh || '',
                        tenNganh: mj?.tenNganh || '',
                      });
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-900 focus:border-[#1D63ED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {!wish.maTruongDH
                        ? 'Chọn trường đại học trước'
                        : majors.length === 0
                          ? 'Chưa có dữ liệu ngành cho trường này'
                          : `-- Chọn ngành đào tạo (${majors.length} ngành) --`}
                    </option>
                    {majors.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.tenNganh} ({m.maNganh})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Khung xám nhạt tóm tắt ngành và toàn bộ tổ hợp xét tuyển */}
              {selectedMajor && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[14.5px] font-bold text-slate-900">
                        {selectedMajor.tenNganh}
                      </span>
                      <span className="ml-2 font-mono text-xs font-semibold text-slate-500">
                        Mã ngành: {selectedMajor.maNganh}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-medium text-slate-600">
                      {selectedMajor.tenTruong || wish.tenTruongDH}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      Các tổ hợp xét tuyển ({selectedMajor.combos.length} phương án)
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedMajor.combos.map((c) => {
                        const subjectList = [c.mon1, c.mon2, c.mon3, c.mon4NeuCo]
                          .filter(Boolean)
                          .join(', ');
                        return (
                          <span
                            key={c.id}
                            title={`${c.phuongThucXetTuyen}${c.dieuKienGhiChu ? ` • ${c.dieuKienGhiChu}` : ''}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[12px] font-medium text-blue-900"
                          >
                            <span className="font-mono font-bold text-[#1D63ED]">
                              {c.maToHop || 'Khác'}
                            </span>
                            {subjectList && (
                              <span className="text-slate-700">({subjectList})</span>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Thanh hành động đáy */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm sm:flex-row">
        <button
          type="button"
          disabled={wishes.length >= 3}
          onClick={onAddWish}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-[13.5px] font-semibold text-[#1D63ED] transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm nguyện vọng ({wishes.length}/3)</span>
        </button>

        <div className="flex items-center gap-3">
          {!nv1Complete && (
            <span className="text-xs font-medium text-amber-700">
              Vui lòng chọn đủ Tỉnh, Trường và Ngành cho NV1.
            </span>
          )}
          <button
            type="button"
            disabled={!nv1Complete}
            onClick={onViewResult}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-6 py-2.5 text-[14px] font-semibold transition-colors ${
              nv1Complete
                ? 'bg-[#1D63ED] text-white shadow-xs hover:bg-[#1E4FCD]'
                : 'cursor-not-allowed bg-slate-200 text-slate-400'
            }`}
          >
            <span>Xem kết quả tư vấn</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
