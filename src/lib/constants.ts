import type { RiasecCode } from '../types';

export const SHEETS_API_URL =
  'https://script.google.com/macros/s/AKfycbym9TKiXOhvTRXds-Si7AQD2n7i7OZS5EtcJdWvfBG4H2pw9Ga0jsEysTRv_IUGGRQl/exec';

export const RIASEC_ORDER: RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const RIASEC_META: Record<
  RiasecCode,
  {
    code: RiasecCode;
    label: string;
    englishName: string;
    shortLabel: string;
    description: string;
    accentBg: string;
    accentText: string;
    accentBorder: string;
    dotColor: string;
    fallbackCareers: string[];
  }
> = {
  R: {
    code: 'R',
    label: 'Kỹ thuật',
    englishName: 'Realistic',
    shortLabel: 'Thực tế & Kỹ thuật',
    description:
      'Thích làm việc với máy móc, công cụ, vận động ngoài trời và giải quyết các bài toán thực tiễn cụ thể.',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
    dotColor: 'bg-sky-600',
    fallbackCareers: [
      'Kỹ thuật cơ khí',
      'Kỹ thuật điện – điện tử',
      'Tự động hóa',
      'Kỹ thuật xây dựng',
      'Công nghệ ô tô',
      'Kỹ thuật máy tính',
      'Nông nghiệp công nghệ cao',
      'Kiến trúc công trình',
    ],
  },
  I: {
    code: 'I',
    label: 'Nghiên cứu',
    englishName: 'Investigative',
    shortLabel: 'Phân tích & Khám phá',
    description:
      'Yêu thích tìm tòi, quan sát, suy luận logic, phân tích dữ liệu và nghiên cứu khoa học chuyên sâu.',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    accentBorder: 'border-indigo-200',
    dotColor: 'bg-indigo-600',
    fallbackCareers: [
      'Khoa học máy tính',
      'Trí tuệ nhân tạo',
      'Khoa học dữ liệu',
      'Y khoa',
      'Dược học',
      'Công nghệ sinh học',
      'Toán ứng dụng',
      'Vật lý kỹ thuật',
    ],
  },
  A: {
    code: 'A',
    label: 'Nghệ thuật',
    englishName: 'Artistic',
    shortLabel: 'Sáng tạo & Biểu đạt',
    description:
      'Có óc tưởng tượng phong phú, giàu cảm xúc, thích sáng tạo nội dung, thẩm mỹ và ngôn ngữ.',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    accentBorder: 'border-rose-200',
    dotColor: 'bg-rose-600',
    fallbackCareers: [
      'Thiết kế đồ họa',
      'Truyền thông đa phương tiện',
      'Thiết kế nội thất',
      'Kiến trúc',
      'Báo chí',
      'Ngôn ngữ Anh',
      'Thiết kế thời trang',
      'Mỹ thuật ứng dụng',
    ],
  },
  S: {
    code: 'S',
    label: 'Xã hội',
    englishName: 'Social',
    shortLabel: 'Giao tiếp & Giúp đỡ',
    description:
      'Thân thiện, thấu hiểu con người, thích giảng dạy, tư vấn, chăm sóc sức khỏe và phục vụ cộng đồng.',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    dotColor: 'bg-emerald-600',
    fallbackCareers: [
      'Sư phạm',
      'Tâm lý học',
      'Điều dưỡng',
      'Công tác xã hội',
      'Quan hệ công chúng',
      'Quản trị dịch vụ du lịch',
      'Y tế công cộng',
      'Giáo dục mầm non',
    ],
  },
  E: {
    code: 'E',
    label: 'Quản lý',
    englishName: 'Enterprising',
    shortLabel: 'Lãnh đạo & Kinh doanh',
    description:
      'Năng động, tự tin, có khả năng thuyết phục, tổ chức công việc, kinh doanh và dẫn dắt đội nhóm.',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-200',
    dotColor: 'bg-amber-600',
    fallbackCareers: [
      'Quản trị kinh doanh',
      'Marketing',
      'Kinh doanh quốc tế',
      'Thương mại điện tử',
      'Tài chính – Ngân hàng',
      'Luật kinh tế',
      'Logistics & Chuỗi cung ứng',
      'Quản trị khách sạn',
    ],
  },
  C: {
    code: 'C',
    label: 'Nghiệp vụ',
    englishName: 'Conventional',
    shortLabel: 'Cẩn thận & Hệ thống',
    description:
      'Chính xác, nguyên tắc, thích làm việc với số liệu, quy trình rõ ràng, tài liệu và hệ thống thông tin.',
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-700',
    accentBorder: 'border-slate-300',
    dotColor: 'bg-slate-600',
    fallbackCareers: [
      'Kế toán',
      'Kiểm toán',
      'Hệ thống thông tin quản lý',
      'Thống kê',
      'Quản trị văn phòng',
      'Tài chính doanh nghiệp',
      'Hành chính công',
      'Lưu trữ & Thư viện',
    ],
  },
};

export const THCS_STRENGTH_SUBJECTS: string[] = [
  'Toán',
  'Ngữ văn',
  'Tiếng Anh',
  'Vật lí',
  'Hóa học',
  'Sinh học',
  'Lịch sử',
  'Địa lí',
  'Giáo dục công dân',
  'Tin học',
  'Công nghệ',
  'Âm nhạc',
  'Mĩ thuật',
];

export const MANDATORY_THPT_SUBJECTS: string[] = [
  'Toán',
  'Ngữ văn',
  'Ngoại ngữ',
  'Lịch sử',
  'Giáo dục thể chất',
];

export const EXCLUDED_NON_THPT_CODES = new Set(['Q00', 'Q21', 'K00']);

export const FEATURED_SCHOOL_NAMES = [
  'Trường THPT Phan Châu Trinh',
  'Trường THPT Trần Phú',
  'Trường THPT Hoàng Hoa Thám',
  'Trường THPT chuyên Lê Quý Đôn',
  'Trường THPT Thái Phiên',
  'Trường THPT Hoà Vang',
];

export function extractGoogleDriveFileId(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const dMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (dMatch?.[1]) return dMatch[1];

  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idMatch?.[1]) return idMatch[1];

  return null;
}

export function getDriveImageUrls(fileId: string | null, originalUrl: string): string[] {
  const urls: string[] = [];
  if (fileId) {
    urls.push(`https://lh3.googleusercontent.com/d/${fileId}`);
    urls.push(`https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`);
  }
  if (originalUrl && originalUrl.startsWith('http') && !originalUrl.includes('/view')) {
    if (!urls.includes(originalUrl)) {
      urls.push(originalUrl);
    }
  }
  return urls;
}
