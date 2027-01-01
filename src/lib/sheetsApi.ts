import type {
  AdmissionCombo,
  AppDatabase,
  ConsultationSavePayload,
  HighSchool,
  HighSchoolCombo,
  HollandQuestion,
  Province,
  RiasecCode,
  SubjectItem,
  University,
  UniversityMajor,
} from '../types';
import {
  extractGoogleDriveFileId,
  RIASEC_META,
  RIASEC_ORDER,
  SHEETS_API_URL,
} from './constants';

type RawRow = Record<string, unknown>;

function normalizeKey(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function getSheetRows(dataObj: Record<string, unknown>, targetName: string): RawRow[] {
  const normalizedTarget = normalizeKey(targetName);
  for (const [key, value] of Object.entries(dataObj)) {
    if (normalizeKey(key) === normalizedTarget && Array.isArray(value)) {
      return value as RawRow[];
    }
  }
  for (const [key, value] of Object.entries(dataObj)) {
    if (normalizeKey(key).includes(normalizedTarget) && Array.isArray(value)) {
      return value as RawRow[];
    }
  }
  return [];
}

function getField(row: RawRow, candidates: string[]): string {
  const entries = Object.entries(row);
  for (const candidate of candidates) {
    const normCand = normalizeKey(candidate);
    for (const [key, val] of entries) {
      if (normalizeKey(key) === normCand && val !== null && val !== undefined) {
        const str = String(val).trim();
        if (str) return str;
      }
    }
  }
  return '';
}

function parseRiasecCode(raw: string): RiasecCode | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase();
  if (RIASEC_ORDER.includes(cleaned as RiasecCode)) return cleaned as RiasecCode;

  const groupMatch = cleaned.match(/^(?:NH[OÓÔ]M\s*)?([RIASEC])(?:\s*[-:–]|\b)/i);
  if (groupMatch?.[1]) {
    const ch = groupMatch[1].toUpperCase();
    if (RIASEC_ORDER.includes(ch as RiasecCode)) return ch as RiasecCode;
  }

  for (const code of RIASEC_ORDER) {
    if (cleaned.startsWith(code + ' ') || cleaned.startsWith(code + '-')) {
      return code;
    }
  }
  return null;
}

function parseHighSchools(rows: RawRow[]): HighSchool[] {
  return rows
    .map((row) => {
      const maTruongTHPT = getField(row, ['MaTruongTHPT', 'MaTruong']);
      const tenTruong = getField(row, ['TenTruong', 'TenTruongTHPT']);
      if (!maTruongTHPT && !tenTruong) return null;
      const anhRaw = getField(row, ['AnhTruong', 'Anh']);
      const logoRaw = getField(row, ['LogoTruong', 'Logo']);
      return {
        maTruongTHPT,
        tenTruong,
        tinhThanh: getField(row, ['TinhThanh']) || 'Đà Nẵng',
        loaiHinh: getField(row, ['LoaiHinh']) || 'Công lập',
        website: getField(row, ['Website']),
        googleMaps: getField(row, ['GoogleMaps']),
        diaChi: getField(row, ['DiaChi']),
        anhTruong: anhRaw,
        anhFileId: extractGoogleDriveFileId(anhRaw),
        logoTruong: logoRaw,
        logoFileId: extractGoogleDriveFileId(logoRaw),
      };
    })
    .filter((item): item is HighSchool => item !== null);
}

function parseHighSchoolCombos(rows: RawRow[]): HighSchoolCombo[] {
  const result: HighSchoolCombo[] = [];
  for (const row of rows) {
    const maToHopTHPT = getField(row, ['MaToHopTHPT', 'MaToHop']);
    const maTruongTHPT = getField(row, ['MaTruongTHPT', 'MaTruong']);
    const tenTruongTHPT = getField(row, ['TenTruongTHPT', 'TenTruong']);
    const namHoc = getField(row, ['NamHoc']);
    const monLuaChon = [
      getField(row, ['MonLuaChon1']),
      getField(row, ['MonLuaChon2']),
      getField(row, ['MonLuaChon3']),
      getField(row, ['MonLuaChon4']),
    ].filter(Boolean);
    const chuyenDe = [
      getField(row, ['ChuyenDe1']),
      getField(row, ['ChuyenDe2']),
      getField(row, ['ChuyenDe3']),
    ].filter(Boolean);

    if (!maTruongTHPT && !tenTruongTHPT) continue;
    // Skip empty placeholder rows (e.g. THPT016 chuyên Lê Quý Đôn has a blank row)
    if (!maToHopTHPT && monLuaChon.length === 0) continue;

    result.push({
      maToHopTHPT: maToHopTHPT || `${maTruongTHPT}_TH${result.length + 1}`,
      maTruongTHPT,
      tenTruongTHPT,
      namHoc,
      monLuaChon,
      chuyenDe,
    });
  }
  return result;
}

function parseSubjects(rows: RawRow[]): SubjectItem[] {
  return rows
    .map((row) => ({
      maMon: getField(row, ['MaMon']),
      tenMon: getField(row, ['TenMon']),
      nhomMon: getField(row, ['NhomMon']),
    }))
    .filter((s) => Boolean(s.tenMon));
}

function parseHollandQuestions(rows: RawRow[]): HollandQuestion[] {
  const items: HollandQuestion[] = [];
  rows.forEach((row, index) => {
    const maCauHoi = getField(row, ['MaCauHoi', 'MaCau', 'ID']) || `H${String(index + 1).padStart(3, '0')}`;
    const sttRaw = getField(row, ['STT', 'SoThuTu']);
    const stt = Number.parseInt(sttRaw, 10) || index + 1;
    const rawCode = getField(row, ['MaRIASEC', 'Nhom', 'NhomHolland', 'MaNhom', 'RIASEC']);
    let code = parseRiasecCode(rawCode);
    if (!code) {
      const groupIdx = Math.min(5, Math.floor(index / 18));
      code = RIASEC_ORDER[groupIdx];
    }

    let noiDung = getField(row, ['NoiDungCauHoi', 'NoiDung', 'CauHoi', 'Mota']);
    if (!noiDung) {
      // Fallback: pick the longest text field in the row
      let longest = '';
      for (const [k, v] of Object.entries(row)) {
        const normK = normalizeKey(k);
        if (normK.includes('nguon') || normK.includes('source')) continue;
        const s = String(v ?? '').trim();
        if (s.length > longest.length) {
          longest = s;
        }
      }
      noiDung = longest;
    }

    if (!noiDung) return;

    items.push({
      maCauHoi,
      stt,
      maRIASEC: code,
      tenNhomHolland: getField(row, ['TenNhomHolland', 'TenNhom']) || RIASEC_META[code].label,
      phanLoai: getField(row, ['PhanLoai', 'Loai']) || '',
      noiDungCauHoi: noiDung,
    });
  });
  return items;
}

function parseHollandCareers(rows: RawRow[]): Record<RiasecCode, string[]> {
  const result: Record<RiasecCode, string[]> = {
    R: [],
    I: [],
    A: [],
    S: [],
    E: [],
    C: [],
  };

  for (const row of rows) {
    const entries = Object.entries(row).map(([k, v]) => ({
      key: k,
      val: String(v ?? '').trim(),
    }));
    if (entries.length === 0) continue;

    let foundCode: RiasecCode | null = null;
    let codeEntryIndex = -1;
    for (let i = 0; i < entries.length; i++) {
      const parsed = parseRiasecCode(entries[i].val);
      if (parsed) {
        foundCode = parsed;
        codeEntryIndex = i;
        break;
      }
    }
    if (!foundCode) continue;

    const careerTextParts: string[] = [];
    for (let i = 0; i < entries.length; i++) {
      if (i === codeEntryIndex) continue;
      const val = entries[i].val;
      if (!val) continue;
      const normK = normalizeKey(entries[i].key);
      // Prefer career columns or longer descriptive lists
      if (
        normK.includes('nganh') ||
        normK.includes('nghe') ||
        normK.includes('career') ||
        normK.includes('goiy') ||
        val.includes(',') ||
        val.includes(';') ||
        val.length > 20
      ) {
        careerTextParts.push(val);
      }
    }

    if (careerTextParts.length > 0) {
      const tokens = careerTextParts
        .join(';')
        .split(/[,;•\n|]+/)
        .map((t) => t.replace(/^[-–*•\d.]+\s*/, '').trim())
        .filter((t) => t.length >= 2 && t.length <= 80);
      const uniqueTokens = [...new Set(tokens)];
      if (uniqueTokens.length > 0) {
        result[foundCode] = uniqueTokens;
      }
    }
  }

  // If Apps Script omitted merged/empty-header career columns, fill from accurate RIASEC metadata
  for (const code of RIASEC_ORDER) {
    if (result[code].length === 0) {
      result[code] = RIASEC_META[code].fallbackCareers;
    }
  }

  return result;
}

function parseProvinces(rows: RawRow[], universities: University[]): Province[] {
  const list: Province[] = rows
    .map((row) => ({
      maTinh: getField(row, ['MaTinh']),
      tenTinh: getField(row, ['TenTinh', 'TinhThanh']),
      khuVuc: getField(row, ['KhuVuc']),
    }))
    .filter((p) => Boolean(p.tenTinh));

  if (list.length > 0) return list;

  const seen = new Set<string>();
  const derived: Province[] = [];
  for (const u of universities) {
    if (u.tinhThanh && !seen.has(u.tinhThanh)) {
      seen.add(u.tinhThanh);
      derived.push({ maTinh: u.maTinh || u.tinhThanh, tenTinh: u.tinhThanh });
    }
  }
  return derived;
}

function parseUniversities(rows: RawRow[]): University[] {
  return rows
    .map((row) => ({
      maTruongTuyenSinh: getField(row, ['MaTruongTuyenSinh', 'MaTruong']),
      tenTruong: getField(row, ['TenTruong', 'TenTruongDH']),
      maTinh: getField(row, ['MaTinh']),
      tinhThanh: getField(row, ['TinhThanh', 'TenTinh']),
      loaiHinh: getField(row, ['LoaiHinh']),
      website: getField(row, ['Website']),
    }))
    .filter((u) => Boolean(u.maTruongTuyenSinh || u.tenTruong));
}

function normalizeSchoolNameKey(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseAdmissionMajors(rows: RawRow[]): {
  majorsBySchool: Record<string, UniversityMajor[]>;
  majorsBySchoolName: Record<string, UniversityMajor[]>;
  totalRows: number;
} {
  const schoolCodeMap = new Map<string, Map<string, UniversityMajor>>();
  const schoolNameMap = new Map<string, Map<string, UniversityMajor>>();

  rows.forEach((row, idx) => {
    const maTruong = getField(row, ['MaTruongTuyenSinh', 'MaTruong']);
    const tenTruong = getField(row, ['TenTruong', 'TenTruongDH']);
    const maNganh = getField(row, ['MaNganh']);
    const tenNganh = getField(row, ['TenNganh']);
    if (!maNganh && !tenNganh) return;

    const combo: AdmissionCombo = {
      id: getField(row, ['ID']) || `ROW_${idx}`,
      maToHop: getField(row, ['MaToHop', 'ToHop']),
      mon1: getField(row, ['Mon1']),
      mon2: getField(row, ['Mon2']),
      mon3: getField(row, ['Mon3']),
      mon4NeuCo: getField(row, ['Mon4NeuCo', 'Mon4']),
      phuongThucXetTuyen: getField(row, ['PhuongThucXetTuyen', 'PhuongThuc']),
      dieuKienGhiChu: getField(row, ['DieuKienGhiChu', 'GhiChu']),
      urlDeAn: getField(row, ['URLDeAnTuyenSinh']),
    };

    const majorKey = `${(maNganh || '').toUpperCase()}__${normalizeSchoolNameKey(tenNganh)}`;

    if (maTruong) {
      const codeKey = maTruong.toUpperCase();
      if (!schoolCodeMap.has(codeKey)) {
        schoolCodeMap.set(codeKey, new Map());
      }
      const mMap = schoolCodeMap.get(codeKey)!;
      if (!mMap.has(majorKey)) {
        mMap.set(majorKey, {
          key: majorKey,
          maTruongTuyenSinh: maTruong,
          tenTruong,
          maNganh,
          tenNganh,
          combos: [],
        });
      }
      mMap.get(majorKey)!.combos.push(combo);
    }

    if (tenTruong) {
      const nameKey = normalizeSchoolNameKey(tenTruong);
      if (!schoolNameMap.has(nameKey)) {
        schoolNameMap.set(nameKey, new Map());
      }
      const mMap = schoolNameMap.get(nameKey)!;
      if (!mMap.has(majorKey)) {
        mMap.set(majorKey, {
          key: majorKey,
          maTruongTuyenSinh: maTruong,
          tenTruong,
          maNganh,
          tenNganh,
          combos: [],
        });
      }
      mMap.get(majorKey)!.combos.push(combo);
    }
  });

  const majorsBySchool: Record<string, UniversityMajor[]> = {};
  for (const [k, mMap] of schoolCodeMap.entries()) {
    majorsBySchool[k] = Array.from(mMap.values()).sort((a, b) =>
      a.tenNganh.localeCompare(b.tenNganh, 'vi')
    );
  }

  const majorsBySchoolName: Record<string, UniversityMajor[]> = {};
  for (const [k, mMap] of schoolNameMap.entries()) {
    majorsBySchoolName[k] = Array.from(mMap.values()).sort((a, b) =>
      a.tenNganh.localeCompare(b.tenNganh, 'vi')
    );
  }

  return { majorsBySchool, majorsBySchoolName, totalRows: rows.length };
}

export function getMajorsForUniversity(
  db: AppDatabase,
  university: University | null | undefined,
  maTruong?: string,
  tenTruong?: string
): UniversityMajor[] {
  const code = (maTruong || university?.maTruongTuyenSinh || '').toUpperCase().trim();
  if (code && db.majorsBySchool[code]?.length) {
    return db.majorsBySchool[code];
  }
  const name = normalizeSchoolNameKey(tenTruong || university?.tenTruong || '');
  if (name && db.majorsBySchoolName[name]?.length) {
    return db.majorsBySchoolName[name];
  }
  return [];
}

export async function fetchAppDatabase(): Promise<AppDatabase> {
  const response = await fetch(SHEETS_API_URL, {
    method: 'GET',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Không thể kết nối cơ sở dữ liệu (mã lỗi ${response.status}).`);
  }

  const json = (await response.json()) as { ok?: boolean; data?: Record<string, unknown> };
  if (!json || !json.data || typeof json.data !== 'object') {
    throw new Error('Dữ liệu trả về từ máy chủ không đúng định dạng.');
  }

  const raw = json.data;
  const highSchools = parseHighSchools(getSheetRows(raw, 'DM_TRUONG_THPT'));
  const highSchoolCombos = parseHighSchoolCombos(getSheetRows(raw, 'TO_HOP_THPT'));
  const subjects = parseSubjects(getSheetRows(raw, 'DM_MON_HOC'));
  const hollandQuestions = parseHollandQuestions(getSheetRows(raw, 'BO_108_CAU_HOI'));
  const hollandCareers = parseHollandCareers(getSheetRows(raw, 'TRA_CUU_NGANH_NGHE'));
  const universities = parseUniversities(getSheetRows(raw, 'DM_TRUONG_DH'));
  const provinces = parseProvinces(getSheetRows(raw, 'DM_TINH_THANH'), universities);
  const { majorsBySchool, majorsBySchoolName, totalRows } = parseAdmissionMajors(
    getSheetRows(raw, 'TO_HOP_XET_TUYEN')
  );

  return {
    highSchools,
    highSchoolCombos,
    subjects,
    hollandQuestions,
    hollandCareers,
    provinces,
    universities,
    majorsBySchool,
    majorsBySchoolName,
    totalAdmissionRows: totalRows,
  };
}

export async function saveConsultationResult(
  payload: ConsultationSavePayload
): Promise<boolean> {
  try {
    await fetch(SHEETS_API_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    return true;
  } catch {
    return false;
  }
}
