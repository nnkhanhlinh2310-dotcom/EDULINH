import { useMemo, useState } from 'react';
import { ArrowRight, Check, MapPin, School, Search } from 'lucide-react';
import type { HighSchool } from '../types';
import { DriveImage } from './DriveImage';

interface SchoolSelectPageProps {
  studentName: string;
  schools: HighSchool[];
  selectedSchool: HighSchool | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectSchool: (school: HighSchool) => void;
  onContinue: () => void;
}

function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function SchoolSelectPage({
  studentName,
  schools,
  selectedSchool,
  isLoading,
  error,
  onRetry,
  onSelectSchool,
  onContinue,
}: SchoolSelectPageProps) {
  const [query, setQuery] = useState('');

  const filteredSchools = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return schools;
    return schools.filter(
      (s) =>
        normalizeSearch(s.tenTruong).includes(q) ||
        normalizeSearch(s.diaChi).includes(q) ||
        normalizeSearch(s.maTruongTHPT).includes(q)
    );
  }, [schools, query]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
            Chào {studentName}! Chọn trường THPT mà bạn trúng tuyển
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-600">
            Hệ thống sẽ tải đúng danh sách tổ hợp môn học thực tế của trường bạn đã
            chọn ({schools.length || 21} trường tại Đà Nẵng).
          </p>
        </div>

        {selectedSchool && (
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1D63ED] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1E4FCD]"
          >
            <span>Tiếp tục: Khám phá Holland</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Thanh tìm kiếm lớn */}
      <div className="relative mt-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập tên trường THPT của bạn..."
          aria-label="Tìm kiếm trường THPT"
          className="w-full rounded-2xl border border-[#E2E8F0] bg-white py-3.5 pl-12 pr-4 text-[14.5px] text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-[#1D63ED] focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </div>

      {isLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Thử tải lại dữ liệu
          </button>
        </div>
      ) : filteredSchools.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-slate-500">
          Không tìm thấy trường THPT phù hợp với từ khóa “{query}”.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredSchools.map((school) => {
            const isSelected = selectedSchool?.maTruongTHPT === school.maTruongTHPT;
            const hasLogo =
              school.maTruongTHPT !== 'THPT011' &&
              Boolean(school.logoFileId || school.logoTruong);

            return (
              <button
                key={school.maTruongTHPT}
                type="button"
                onClick={() => onSelectSchool(school)}
                className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected
                    ? 'border-[#1D63ED] ring-2 ring-blue-100 shadow-md'
                    : 'border-[#E2E8F0] shadow-sm hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md'
                }`}
              >
                {/* Nửa trên: Ảnh cổng trường */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <DriveImage
                    fileId={school.anhFileId}
                    originalUrl={school.anhTruong}
                    alt={`Cổng ${school.tenTruong}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallback={
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-slate-100 to-blue-100 text-slate-500">
                        <School className="h-9 w-9 text-blue-500/70" />
                        <span className="mt-1.5 text-xs font-medium">
                          {school.maTruongTHPT}
                        </span>
                      </div>
                    }
                  />

                  {/* Logo tròn nhỏ góc trên bên trái */}
                  <div className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-md">
                    {hasLogo ? (
                      <DriveImage
                        fileId={school.logoFileId}
                        originalUrl={school.logoTruong}
                        alt={`Logo ${school.tenTruong}`}
                        className="h-full w-full object-contain p-0.5"
                        fallback={
                          <School className="h-5 w-5 text-[#1D63ED]" />
                        }
                      />
                    ) : (
                      <School className="h-5 w-5 text-[#1D63ED]" />
                    )}
                  </div>

                  {/* Dấu tích tròn xanh dương khi đã chọn */}
                  {isSelected && (
                    <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#1D63ED] text-white shadow-md">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                  )}
                </div>

                {/* Nửa dưới: Thông tin trường */}
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="text-[15.5px] font-bold leading-snug text-slate-900">
                    {school.tenTruong}
                  </h2>

                  <div className="mt-2 flex items-start gap-1.5 text-[12.5px] text-slate-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="line-clamp-2">
                      {school.diaChi || `${school.tinhThanh}`}
                    </span>
                  </div>

                  <div className="mt-auto border-t border-slate-100 pt-3 mt-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[12.5px] font-semibold ${
                        isSelected ? 'text-[#1D63ED]' : 'text-slate-500 group-hover:text-[#1D63ED]'
                      }`}
                    >
                      {isSelected ? '✓ Đã chọn trường này' : 'Nhấn để chọn'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedSchool && (
        <div className="mt-7 flex flex-col items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-4 sm:flex-row">
          <div className="text-[13.5px] text-slate-700">
            Trường đã chọn:{' '}
            <strong className="text-slate-900">{selectedSchool.tenTruong}</strong>
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1D63ED] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1E4FCD]"
          >
            <span>Tiếp tục: Khám phá Holland</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}
