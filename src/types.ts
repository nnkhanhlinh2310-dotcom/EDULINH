export type StepId = 'home' | 'school' | 'holland' | 'wishes' | 'result';

export type RiasecCode = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export interface HighSchool {
  maTruongTHPT: string;
  tenTruong: string;
  tinhThanh: string;
  loaiHinh: string;
  website: string;
  googleMaps: string;
  diaChi: string;
  anhTruong: string;
  anhFileId: string | null;
  logoTruong: string;
  logoFileId: string | null;
}

export interface HighSchoolCombo {
  maToHopTHPT: string;
  maTruongTHPT: string;
  tenTruongTHPT: string;
  namHoc: string;
  monLuaChon: string[];
  chuyenDe: string[];
}

export interface SubjectItem {
  maMon: string;
  tenMon: string;
  nhomMon: string;
}

export interface HollandQuestion {
  maCauHoi: string;
  stt: number;
  maRIASEC: RiasecCode;
  tenNhomHolland: string;
  phanLoai: string;
  noiDungCauHoi: string;
}

export interface Province {
  maTinh: string;
  tenTinh: string;
  khuVuc?: string;
}

export interface University {
  maTruongTuyenSinh: string;
  tenTruong: string;
  maTinh: string;
  tinhThanh: string;
  loaiHinh?: string;
  website?: string;
}

export interface AdmissionCombo {
  id: string;
  maToHop: string;
  mon1: string;
  mon2: string;
  mon3: string;
  mon4NeuCo: string;
  phuongThucXetTuyen: string;
  dieuKienGhiChu: string;
  urlDeAn?: string;
}

export interface UniversityMajor {
  key: string;
  maTruongTuyenSinh: string;
  tenTruong: string;
  maNganh: string;
  tenNganh: string;
  combos: AdmissionCombo[];
}

export interface WishItem {
  id: string;
  tinhThanh: string;
  maTruongDH: string;
  tenTruongDH: string;
  maNganh: string;
  tenNganh: string;
}

export interface AppDatabase {
  highSchools: HighSchool[];
  highSchoolCombos: HighSchoolCombo[];
  subjects: SubjectItem[];
  hollandQuestions: HollandQuestion[];
  hollandCareers: Record<RiasecCode, string[]>;
  provinces: Province[];
  universities: University[];
  majorsBySchool: Record<string, UniversityMajor[]>;
  majorsBySchoolName: Record<string, UniversityMajor[]>;
  totalAdmissionRows: number;
}

export interface HollandRankItem {
  code: RiasecCode;
  label: string;
  englishName: string;
  description: string;
  score: number;
  percent: number;
  rank: number;
  careers: string[];
}

export interface EvaluatedExamPair {
  tuChon1: string;
  tuChon1Role: string;
  tuChon2: string;
  tuChon2Role: string;
  allFourExams: string[];
  satisfiedWishCount: number;
  totalWishCount: number;
  nv1Satisfied: boolean;
}

export interface ScoredCombo {
  combo: HighSchoolCombo;
  totalScore: number;
  nvScore: number;
  nlScore: number;
  hlScore: number;
  nv1Satisfied: boolean;
  matchedStrengths: string[];
  examPlan: EvaluatedExamPair;
  rankLabel: string;
}

export interface ComboMatchDetail {
  combo: AdmissionCombo;
  subjectsDisplay: string[];
  standardSubjects: string[];
  missingSubjects: string[];
  hasSupplemental: boolean;
  supplementalReason: string;
  isMatched: boolean;
}

export interface WishComparisonResult {
  wishIndex: number;
  wish: WishItem;
  major: UniversityMajor | null;
  status: 'met' | 'met_with_condition' | 'unmet';
  statusLabel: string;
  allThptCombos: ComboMatchDetail[];
  matchedCombos: ComboMatchDetail[];
  excludedNonThptCount: number;
}

export interface ConsultationSavePayload {
  hoTen: string;
  maTruongTHPT: string;
  tenTruongTHPT: string;
  maHolland: string;
  nv1: {
    maTruongDH: string;
    maNganh: string;
    tinhThanh: string;
  };
  toHopTop1: string;
  monTheManh: string[];
  nguyenVong: Array<{
    thuTu: number;
    tinhThanh: string;
    maTruongDH: string;
    tenTruongDH: string;
    maNganh: string;
    tenNganh: string;
  }>;
  bonMonThi: string[];
}
