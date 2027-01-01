import { useState, type FormEvent } from 'react';
import { ArrowRight, Bot, GraduationCap } from 'lucide-react';

interface HomePageProps {
  studentName: string;
  onStart: (name: string) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/danang_students_hero_1798792432174.jpg';

export function HomePage({ studentName, onStart }: HomePageProps) {
  const [inputName, setInputName] = useState(studentName);
  const [errorMsg, setErrorMsg] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = inputName.trim();
    if (!cleaned) {
      setErrorMsg('Vui lòng nhập họ và tên của bạn để bắt đầu.');
      return;
    }
    setErrorMsg('');
    onStart(cleaned);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-10">
        {/* Cột trái */}
        <div className="flex flex-col justify-center">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[12px] font-semibold text-[#1D63ED]">
            <span className="h-2 w-2 rounded-full bg-[#1D63ED]" aria-hidden="true" />
            <span>Chương trình GDPT 2018 • Dành cho tân học sinh lớp 10 Đà Nẵng</span>
          </div>

          <h1 className="headline-balance mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
            Chọn đúng tổ hợp – Vững bước tương lai
          </h1>

          <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
            Đồng hành cùng bạn khám phá sở thích nghề nghiệp theo mô hình Holland 108
            câu, kết nối môn thế mạnh bậc THCS và đối chiếu trực tiếp tổ hợp xét tuyển
            tại các trường đại học để tìm ra tổ hợp lớp 10 tối ưu nhất.
          </p>

          {/* Thẻ Trợ lý EduGuide AI */}
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1D63ED] text-white shadow-xs">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-wider text-[#1D63ED] uppercase">
                  Trợ lý EduGuide AI
                </div>
                <p className="mt-0.5 text-[14.5px] font-semibold text-slate-900">
                  Chào bạn! Bạn tên gì để EduGuide AI cùng đồng hành và tư vấn nhé?
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={inputName}
                onChange={(e) => {
                  setInputName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Nhập họ và tên của bạn..."
                aria-label="Họ và tên học sinh"
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-[14px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1D63ED] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1D63ED] px-5 py-2.5 text-[14px] font-semibold text-white shadow-xs transition-all hover:bg-[#1E4FCD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                <span>Bắt đầu tư vấn</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            {errorMsg && (
              <p className="mt-2 text-xs font-medium text-red-600">{errorMsg}</p>
            )}
          </form>
        </div>

        {/* Cột phải */}
        <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-slate-900 shadow-sm lg:min-h-[420px]">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Học sinh THPT tại TP Đà Nẵng đang trao đổi học tập"
              className="h-full w-full object-cover object-center"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-slate-900 p-8 text-white">
              <GraduationCap className="h-14 w-14 opacity-90" />
              <div className="mt-3 text-lg font-bold">EduGuide AI Đà Nẵng</div>
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-900/45 to-transparent px-6 pb-6 pt-20"
          >
            <div className="text-[18px] font-bold leading-snug text-white sm:text-[20px]">
              Học sinh THPT tại TP Đà Nẵng
            </div>
            <div className="mt-0.5 text-[13.5px] font-medium text-slate-200">
              Trao đổi &amp; định hướng tương lai vững chắc
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
