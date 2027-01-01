import type {
  AdmissionCombo,
  AppDatabase,
  ComboMatchDetail,
  EvaluatedExamPair,
  HighSchoolCombo,
  HollandQuestion,
  HollandRankItem,
  RiasecCode,
  ScoredCombo,
  UniversityMajor,
  WishComparisonResult,
  WishItem,
} from '../types';
import { EXCLUDED_NON_THPT_CODES, RIASEC_META, RIASEC_ORDER } from './constants';
import { getMajorsForUniversity } from './sheetsApi';

function stripAccents(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[–—()/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isNonStandardExamToken(raw: string): boolean {
  const s = stripAccents(raw);
  if (!s || s === 'khong') return true;
  const markers = [
    'nang khieu',
    've my thuat',
    've nang khieu',
    've mt',
    'hat',
    'ke chuyen',
    'cao do',
    'tiet tau',
    'nhac cu',
    'tham am',
    'thanh nhac',
    'xuong am',
    'bieu dien',
    'doc dien cam',
    'hinh hoa',
    'trang tri',
    'ielts',
    'toeic',
    'vdv',
    'kien tuong',
    'giai quoc gia',
    'quoc te',
    'theo quy dinh',
    'thanh tich',
    'the thao',
    'tdtt',
    'tu duy',
    'doc hieu',
    'khoa hoc giai quyet',
    'khoa hoc tu nhien',
    'kh xa hoi',
    'khoa hoc xa hoi',
    'dinh luong',
    'dinh tinh',
    'ngon ngu',
    'logic',
    'hoc ba',
  ];
  return markers.some((m) => s.includes(m));
}

export function normalizeSubjectCanonical(raw: string): string {
  const s = stripAccents(raw);
  if (!s) return '';

  if (s === 'toan' || s === 'toan hoc') return 'Toán';
  if (s === 'ngu van' || s === 'van' || s === 'van hoc') return 'Ngữ văn';
  if (
    s.includes('tieng anh') ||
    s.includes('ngoai ngu') ||
    s.includes('tieng phap') ||
    s.includes('tieng trung') ||
    s.includes('tieng nhat') ||
    s.includes('tieng han') ||
    s.includes('tieng nga') ||
    s.includes('tieng duc')
  ) {
    return 'Ngoại ngữ';
  }
  if (s.includes('vat li') || s.includes('vat ly')) return 'Vật lí';
  if (s.includes('hoa hoc') || s === 'hoa') return 'Hóa học';
  if (s.includes('sinh hoc') || s === 'sinh') return 'Sinh học';
  if (s.includes('lich su') || s === 'su') return 'Lịch sử';
  if (s.includes('dia li') || s.includes('dia ly') || s === 'dia') return 'Địa lí';
  if (
    s.includes('gdcd') ||
    s.includes('giao duc cong dan') ||
    s.includes('kinh te va phap luat') ||
    s.includes('ktpl')
  ) {
    return 'Giáo dục kinh tế và pháp luật';
  }
  if (s.includes('tin hoc')) return 'Tin học';
  if (s.includes('cong nghe')) {
    if (s.includes('nong nghiep') || s.includes('trong trot') || s.includes('chan nuoi')) {
      return 'Công nghệ nông nghiệp';
    }
    if (s.includes('cong nghiep') || s.includes('thiet ke')) {
      return 'Công nghệ công nghiệp';
    }
    return 'Công nghệ';
  }
  if (s.includes('am nhac')) return 'Âm nhạc';
  if (s.includes('mi thuat') || s.includes('my thuat')) return 'Mĩ thuật';
  if (s.includes('the duc') || s.includes('giao duc the chat')) return 'Giáo dục thể chất';

  return raw.trim();
}

export function subjectsMatch(a: string, b: string): boolean {
  const ca = normalizeSubjectCanonical(a);
  const cb = normalizeSubjectCanonical(b);
  if (!ca || !cb) return false;
  if (ca === cb) return true;
  // Technology family flexible match (e.g. THCS "Công nghệ" <-> THPT "Công nghệ công nghiệp" / "Công nghệ nông nghiệp")
  if (ca === 'Công nghệ' && cb.startsWith('Công nghệ')) return true;
  if (cb === 'Công nghệ' && ca.startsWith('Công nghệ')) return true;
  return false;
}

export function displaySubjectName(canonicalOrRaw: string): string {
  const raw = canonicalOrRaw.trim();
  const c = normalizeSubjectCanonical(raw);
  if (c === 'Ngoại ngữ') return 'Ngoại ngữ';
  if (c === 'Giáo dục kinh tế và pháp luật') return 'GDKT&PL';
  if (c === 'Công nghệ công nghiệp') return 'Công nghệ CN';
  if (c === 'Công nghệ nông nghiệp') return 'Công nghệ NN';
  return c || raw;
}

export function isNonThptMethod(combo: AdmissionCombo): boolean {
  const code = (combo.maToHop || '').trim().toUpperCase();
  if (EXCLUDED_NON_THPT_CODES.has(code)) return true;

  const method = stripAccents(combo.phuongThucXetTuyen || '');
  if (
    method.includes('danh gia nang luc') ||
    method.includes('dgnl') ||
    method.includes('danh gia tu duy') ||
    method.includes('dgtd') ||
    method.includes('hsa') ||
    method.includes('tsa') ||
    method.includes('xet tuyen thang')
  ) {
    return true;
  }

  // If method explicitly says "học bạ" without "thpt", exclude from THPT exam subject match
  if (method.includes('hoc ba') && !method.includes('thpt')) {
    return true;
  }

  return false;
}

export function checkSupplementalCondition(combo: AdmissionCombo): {
  hasSupplemental: boolean;
  reason: string;
} {
  const rawSubjects = [combo.mon1, combo.mon2, combo.mon3, combo.mon4NeuCo].filter(Boolean);
  const method = stripAccents(combo.phuongThucXetTuyen || '');
  const note = stripAccents(combo.dieuKienGhiChu || '');

  const reasons: string[] = [];
  if (rawSubjects.some((s) => isNonStandardExamToken(s) && stripAccents(s) !== 'khong')) {
    reasons.push('có môn năng khiếu / điều kiện riêng');
  }
  if (
    method.includes('nang khieu') ||
    method.includes('chung chi') ||
    method.includes('ket hop')
  ) {
    if (!reasons.length) reasons.push('xét tuyển kết hợp / chứng chỉ');
  }
  if (
    note.includes('ielts') ||
    note.includes('chung chi') ||
    note.includes('nang khieu') ||
    note.includes('so tuyen') ||
    note.includes('chieu cao') ||
    note.includes('suc khoe')
  ) {
    if (!reasons.length) reasons.push('còn điều kiện sơ tuyển / chứng chỉ');
  }

  return {
    hasSupplemental: reasons.length > 0,
    reason: reasons.join(', '),
  };
}

const VALID_THPT_EXAM_SUBJECTS = new Set([
  'Toán',
  'Ngữ văn',
  'Ngoại ngữ',
  'Lịch sử',
  'Vật lí',
  'Hóa học',
  'Sinh học',
  'Địa lí',
  'Giáo dục kinh tế và pháp luật',
  'Tin học',
  'Công nghệ',
  'Công nghệ công nghiệp',
  'Công nghệ nông nghiệp',
]);

export function parseAdmissionComboForMatch(combo: AdmissionCombo): {
  subjectsDisplay: string[];
  standardSubjects: string[];
  hasSupplemental: boolean;
  supplementalReason: string;
  isUsableForThptMatch: boolean;
} {
  const rawSubjects = [combo.mon1, combo.mon2, combo.mon3, combo.mon4NeuCo]
    .map((s) => s.trim())
    .filter((s) => s && stripAccents(s) !== 'khong');

  const standardSubjects: string[] = [];
  let hasNonStandard = false;

  for (const s of rawSubjects) {
    if (isNonStandardExamToken(s)) {
      hasNonStandard = true;
      continue;
    }
    const canon = normalizeSubjectCanonical(s);
    if (VALID_THPT_EXAM_SUBJECTS.has(canon)) {
      if (!standardSubjects.includes(canon)) {
        standardSubjects.push(canon);
      }
    } else {
      hasNonStandard = true;
    }
  }

  const supp = checkSupplementalCondition(combo);
  const isNonThpt = isNonThptMethod(combo);

  return {
    subjectsDisplay: rawSubjects,
    standardSubjects,
    hasSupplemental: supp.hasSupplemental || hasNonStandard,
    supplementalReason: supp.reason || (hasNonStandard ? 'còn môn năng khiếu / điều kiện bổ sung' : ''),
    isUsableForThptMatch: !isNonThpt && standardSubjects.length >= 1,
  };
}

export function calculateHollandResults(
  questions: HollandQuestion[],
  selectedIds: Set<string>,
  careersMap: Record<RiasecCode, string[]>
): {
  ranking: HollandRankItem[];
  top3: HollandRankItem[];
  hollandCode: string;
  totalChecked: number;
  totalQuestions: number;
} {
  const counts: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const totals: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const q of questions) {
    totals[q.maRIASEC] += 1;
    if (selectedIds.has(q.maCauHoi)) {
      counts[q.maRIASEC] += 1;
    }
  }

  const sorted = [...RIASEC_ORDER].sort((a, b) => {
    if (counts[b] !== counts[a]) return counts[b] - counts[a];
    return RIASEC_ORDER.indexOf(a) - RIASEC_ORDER.indexOf(b);
  });

  const ranking: HollandRankItem[] = sorted.map((code, idx) => {
    const meta = RIASEC_META[code];
    const max = totals[code] || 18;
    const score = counts[code];
    return {
      code,
      label: meta.label,
      englishName: meta.englishName,
      description: meta.description,
      score,
      percent: Math.round((score / max) * 100),
      rank: idx + 1,
      careers: careersMap[code]?.length ? careersMap[code] : meta.fallbackCareers,
    };
  });

  const top3 = ranking.slice(0, 3);
  const hollandCode = top3.map((x) => x.code).join('-');
  const totalChecked = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return {
    ranking,
    top3,
    hollandCode,
    totalChecked,
    totalQuestions: questions.length || 108,
  };
}

const HOLLAND_SUBJECT_AFFINITY: Record<RiasecCode, string[]> = {
  R: ['Vật lí', 'Công nghệ', 'Công nghệ công nghiệp', 'Công nghệ nông nghiệp', 'Tin học', 'Toán'],
  I: ['Toán', 'Vật lí', 'Hóa học', 'Sinh học', 'Tin học', 'Địa lí'],
  A: ['Ngữ văn', 'Ngoại ngữ', 'Mĩ thuật', 'Âm nhạc', 'Lịch sử', 'Địa lí'],
  S: ['Ngữ văn', 'Ngoại ngữ', 'Lịch sử', 'Địa lí', 'Sinh học', 'Giáo dục kinh tế và pháp luật'],
  E: ['Giáo dục kinh tế và pháp luật', 'Ngoại ngữ', 'Toán', 'Địa lí', 'Tin học', 'Ngữ văn'],
  C: ['Toán', 'Tin học', 'Giáo dục kinh tế và pháp luật', 'Ngoại ngữ', 'Lịch sử', 'Địa lí'],
};

function computeHollandScore(combo: HighSchoolCombo, top3: HollandRankItem[]): number {
  if (top3.length === 0) return 0.5;
  const weights = [0.5, 0.3, 0.2];
  let weightedHits = 0;
  let totalWeight = 0;

  top3.forEach((item, idx) => {
    const w = weights[idx] ?? 0.2;
    totalWeight += w;
    const preferred = HOLLAND_SUBJECT_AFFINITY[item.code] || [];
    const hitCount = combo.monLuaChon.filter((m) =>
      preferred.some((pref) => subjectsMatch(m, pref))
    ).length;
    weightedHits += w * Math.min(1, hitCount / 3);
  });

  return totalWeight > 0 ? weightedHits / totalWeight : 0.5;
}

function computeStrengthScore(
  combo: HighSchoolCombo,
  thcsStrengths: string[]
): { score: number; matched: string[] } {
  if (thcsStrengths.length === 0) {
    return { score: 0.5, matched: [] };
  }
  const matched: string[] = [];
  for (const subj of combo.monLuaChon) {
    const isHit = thcsStrengths.some((strength) => subjectsMatch(strength, subj));
    if (isHit) {
      matched.push(subj);
    }
  }
  return {
    score: combo.monLuaChon.length > 0 ? matched.length / combo.monLuaChon.length : 0,
    matched,
  };
}

function pickBestExamPairForCombo(
  combo: HighSchoolCombo,
  wishes: Array<{ major: UniversityMajor | null; weight: number }>,
  thcsStrengths: string[],
  top3: HollandRankItem[]
): {
  examPlan: EvaluatedExamPair;
  nvScore: number;
} {
  // Elective pool candidates = Ngoại ngữ + Lịch sử + combo's 4 elective subjects (deduplicated canonical)
  const pool: string[] = [];
  const addToPool = (raw: string) => {
    const c = normalizeSubjectCanonical(raw);
    if (!c || c === 'Toán' || c === 'Ngữ văn' || c === 'Giáo dục thể chất') return;
    if (c === 'Âm nhạc' || c === 'Mĩ thuật') return; // Not standard THPT graduation exam subjects
    if (!pool.some((existing) => subjectsMatch(existing, c))) {
      pool.push(c);
    }
  };

  addToPool('Ngoại ngữ');
  addToPool('Lịch sử');
  combo.monLuaChon.forEach(addToPool);

  const validWishes = wishes
    .map((w) => {
      if (!w.major) return null;
      const usable = w.major.combos
        .map((c) => parseAdmissionComboForMatch(c))
        .filter((p) => p.isUsableForThptMatch);
      return { weight: w.weight, usable };
    })
    .filter((x): x is { weight: number; usable: ReturnType<typeof parseAdmissionComboForMatch>[] } => x !== null);

  let bestScore = -1;
  let bestPair: [string, string] = [pool[0] || 'Ngoại ngữ', pool[1] || 'Vật lí'];
  let bestSatisfiedCount = 0;
  let bestNv1Satisfied = false;
  let bestNvScoreRaw = 0;

  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const s1 = pool[i];
      const s2 = pool[j];
      const examSet = ['Toán', 'Ngữ văn', s1, s2];

      let satisfiedCount = 0;
      let weightedSatisfied = 0;
      let totalWeight = 0;
      let totalPartial = 0;
      let matchCombosBonus = 0;
      let nv1Hit = false;

      validWishes.forEach((w, wIdx) => {
        totalWeight += w.weight;
        if (w.usable.length === 0) return;

        let bestWishComboRatio = 0;
        let wishMet = false;
        let wishMatches = 0;

        for (const parsed of w.usable) {
          const hit = parsed.standardSubjects.filter((req) =>
            examSet.some((ex) => subjectsMatch(ex, req))
          ).length;
          const ratio = parsed.standardSubjects.length > 0 ? hit / parsed.standardSubjects.length : 0;
          if (ratio === 1) {
            wishMet = true;
            wishMatches += 1;
          }
          if (ratio > bestWishComboRatio) bestWishComboRatio = ratio;
        }

        if (wishMet) {
          satisfiedCount += 1;
          weightedSatisfied += w.weight;
          matchCombosBonus += Math.min(3, wishMatches) * 0.02 * w.weight;
          if (wIdx === 0) nv1Hit = true;
        }
        totalPartial += w.weight * bestWishComboRatio;
      });

      const normWeight = totalWeight || 1;
      const nvBaseScore =
        (weightedSatisfied / normWeight) * 0.72 +
        (totalPartial / normWeight) * 0.22 +
        matchCombosBonus;

      // Slight tie-breaker preferring strengths + Holland affinity
      const strengthTie =
        (thcsStrengths.some((st) => subjectsMatch(st, s1)) ? 0.02 : 0) +
        (thcsStrengths.some((st) => subjectsMatch(st, s2)) ? 0.02 : 0);
      const top1Prefs = top3[0] ? HOLLAND_SUBJECT_AFFINITY[top3[0].code] || [] : [];
      const hollandTie =
        (top1Prefs.some((p) => subjectsMatch(p, s1)) ? 0.01 : 0) +
        (top1Prefs.some((p) => subjectsMatch(p, s2)) ? 0.01 : 0);

      // Strong priority for NV1 being satisfied
      const totalEval = (nv1Hit ? 2.0 : 0) + nvBaseScore + strengthTie + hollandTie;

      if (totalEval > bestScore) {
        bestScore = totalEval;
        bestPair = [s1, s2];
        bestSatisfiedCount = satisfiedCount;
        bestNv1Satisfied = nv1Hit;
        bestNvScoreRaw = Math.min(1, nvBaseScore);
      }
    }
  }

  // Determine clear role labels for Tự chọn 1 and Tự chọn 2
  const [p1, p2] = bestPair;
  const countWishesUsingSubject = (subj: string) => {
    let usedInWishes = 0;
    let usedInNv1 = false;
    validWishes.forEach((w, idx) => {
      const matchedInThisWish = w.usable.some((u) => {
        const allInSet = u.standardSubjects.every((req) =>
          ['Toán', 'Ngữ văn', p1, p2].some((ex) => subjectsMatch(ex, req))
        );
        return allInSet && u.standardSubjects.some((req) => subjectsMatch(req, subj));
      });
      if (matchedInThisWish) {
        usedInWishes += 1;
        if (idx === 0) usedInNv1 = true;
      }
    });
    return { usedInWishes, usedInNv1 };
  };

  const stat1 = countWishesUsingSubject(p1);
  const stat2 = countWishesUsingSubject(p2);

  let tuChon1 = p1;
  let tuChon2 = p2;
  let sStat1 = stat1;
  let sStat2 = stat2;

  // Put the NV1-essential subject first as TỰ CHỌN 1
  if (!stat1.usedInNv1 && stat2.usedInNv1) {
    tuChon1 = p2;
    tuChon2 = p1;
    sStat1 = stat2;
    sStat2 = stat1;
  }

  const tuChon1Role = sStat1.usedInNv1
    ? 'Bắt buộc theo nguyện vọng'
    : sStat1.usedInWishes >= 2
      ? 'Giao thoa nguyện vọng'
      : sStat1.usedInWishes === 1
        ? 'Phục vụ nguyện vọng'
        : 'Đề xuất bổ trợ';

  const tuChon2Role =
    sStat2.usedInWishes >= 2
      ? 'Giao thoa nguyện vọng'
      : sStat2.usedInNv1
        ? 'Bắt buộc theo nguyện vọng'
        : sStat2.usedInWishes === 1
          ? 'Phục vụ nguyện vọng'
          : 'Đề xuất bổ trợ';

  return {
    examPlan: {
      tuChon1,
      tuChon1Role,
      tuChon2,
      tuChon2Role,
      allFourExams: ['Toán', 'Ngữ văn', tuChon1, tuChon2],
      satisfiedWishCount: bestSatisfiedCount,
      totalWishCount: validWishes.length,
      nv1Satisfied: bestNv1Satisfied,
    },
    nvScore: bestNvScoreRaw,
  };
}

export function resolveMajorForWish(db: AppDatabase, wish: WishItem): UniversityMajor | null {
  if (!wish.maTruongDH && !wish.tenTruongDH) return null;
  const majors = getMajorsForUniversity(db, null, wish.maTruongDH, wish.tenTruongDH);
  return (
    majors.find(
      (m) =>
        (wish.maNganh && m.maNganh === wish.maNganh) ||
        (wish.tenNganh && m.tenNganh === wish.tenNganh)
    ) || null
  );
}

export function rankHighSchoolCombos(
  db: AppDatabase,
  maTruongTHPT: string,
  wishes: WishItem[],
  thcsStrengths: string[],
  top3: HollandRankItem[]
): ScoredCombo[] {
  const schoolCombos = db.highSchoolCombos.filter(
    (c) => c.maTruongTHPT.toUpperCase() === maTruongTHPT.toUpperCase()
  );
  if (schoolCombos.length === 0) return [];

  const activeWishes = wishes.filter((w) => w.maNganh || w.tenNganh);
  const weightTable = [0.6, 0.25, 0.15];
  const resolvedWishes = activeWishes.map((w, idx) => ({
    major: resolveMajorForWish(db, w),
    weight: weightTable[idx] ?? 0.15,
  }));

  const scored: ScoredCombo[] = schoolCombos.map((combo) => {
    const { examPlan, nvScore } = pickBestExamPairForCombo(
      combo,
      resolvedWishes,
      thcsStrengths,
      top3
    );
    const { score: nlScore, matched: matchedStrengths } = computeStrengthScore(
      combo,
      thcsStrengths
    );
    const hlScore = computeHollandScore(combo, top3);
    const totalScore = 0.6 * nvScore + 0.25 * nlScore + 0.15 * hlScore;

    return {
      combo,
      totalScore,
      nvScore,
      nlScore,
      hlScore,
      nv1Satisfied: examPlan.nv1Satisfied,
      matchedStrengths,
      examPlan,
      rankLabel: '',
    };
  });

  scored.sort((a, b) => {
    // Always prioritize meeting NV1 first
    if (a.nv1Satisfied !== b.nv1Satisfied) {
      return a.nv1Satisfied ? -1 : 1;
    }
    if (Math.abs(b.totalScore - a.totalScore) > 0.0001) {
      return b.totalScore - a.totalScore;
    }
    return b.examPlan.satisfiedWishCount - a.examPlan.satisfiedWishCount;
  });

  const labels = ['Top 1: Phù hợp nhất', 'Top 2: Thay thế', 'Top 3: Dự phòng'];
  return scored.slice(0, 3).map((item, idx) => ({
    ...item,
    rankLabel: labels[idx] || `Top ${idx + 1}`,
  }));
}

export function buildWishComparisons(
  db: AppDatabase,
  wishes: WishItem[],
  fourExamSubjects: string[]
): WishComparisonResult[] {
  const activeWishes = wishes.filter((w) => w.maNganh || w.tenNganh);

  return activeWishes.map((wish, idx) => {
    const major = resolveMajorForWish(db, wish);
    if (!major) {
      return {
        wishIndex: idx,
        wish,
        major: null,
        status: 'unmet',
        statusLabel: 'Chưa đáp ứng yêu cầu về môn thi',
        allThptCombos: [],
        matchedCombos: [],
        excludedNonThptCount: 0,
      };
    }

    let excludedNonThptCount = 0;
    const allThptCombos: ComboMatchDetail[] = [];

    for (const c of major.combos) {
      if (isNonThptMethod(c)) {
        excludedNonThptCount += 1;
        continue;
      }
      const parsed = parseAdmissionComboForMatch(c);
      if (!parsed.isUsableForThptMatch) {
        excludedNonThptCount += 1;
        continue;
      }

      const missing = parsed.standardSubjects.filter(
        (req) => !fourExamSubjects.some((ex) => subjectsMatch(ex, req))
      );
      const isMatched = missing.length === 0;

      allThptCombos.push({
        combo: c,
        subjectsDisplay: parsed.subjectsDisplay,
        standardSubjects: parsed.standardSubjects,
        missingSubjects: missing,
        hasSupplemental: parsed.hasSupplemental,
        supplementalReason: parsed.supplementalReason,
        isMatched,
      });
    }

    // Deduplicate display rows by combo code + subject signature
    const dedupMap = new Map<string, ComboMatchDetail>();
    for (const detail of allThptCombos) {
      const sig = `${detail.combo.maToHop.toUpperCase()}__${detail.subjectsDisplay.join('|')}`;
      if (!dedupMap.has(sig) || (!detail.hasSupplemental && dedupMap.get(sig)!.hasSupplemental)) {
        dedupMap.set(sig, detail);
      }
    }
    const dedupedAll = Array.from(dedupMap.values());
    const matchedCombos = dedupedAll.filter((d) => d.isMatched);

    let status: WishComparisonResult['status'] = 'unmet';
    let statusLabel = 'Chưa đáp ứng yêu cầu về môn thi';

    if (matchedCombos.length > 0) {
      const hasPureMatch = matchedCombos.some((d) => !d.hasSupplemental);
      if (hasPureMatch) {
        status = 'met';
        statusLabel = 'Đáp ứng yêu cầu về môn thi';
      } else {
        status = 'met_with_condition';
        statusLabel = 'Đáp ứng yêu cầu về môn thi, còn điều kiện bổ sung';
      }
    }

    return {
      wishIndex: idx,
      wish,
      major,
      status,
      statusLabel,
      allThptCombos: dedupedAll,
      matchedCombos,
      excludedNonThptCount,
    };
  });
}
