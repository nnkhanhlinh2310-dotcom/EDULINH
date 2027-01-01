import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppDatabase, HighSchool, StepId, WishItem } from './types';
import { fetchAppDatabase } from './lib/sheetsApi';
import { calculateHollandResults } from './lib/recommender';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { SchoolSelectPage } from './components/SchoolSelectPage';
import { HollandPage } from './components/HollandPage';
import { WishesPage } from './components/WishesPage';
import { ResultPage } from './components/ResultPage';

function createEmptyWish(seed: number): WishItem {
  return {
    id: `wish_${Date.now()}_${seed}`,
    tinhThanh: '',
    maTruongDH: '',
    tenTruongDH: '',
    maNganh: '',
    tenNganh: '',
  };
}

export default function App() {
  const [currentStep, setCurrentStep] = useState<StepId>('home');
  const [studentName, setStudentName] = useState('');
  const [selectedSchool, setSelectedSchool] = useState<HighSchool | null>(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(
    () => new Set()
  );
  const [hasCompletedHolland, setHasCompletedHolland] = useState(false);
  const [thcsStrengths, setThcsStrengths] = useState<string[]>([]);
  const [wishes, setWishes] = useState<WishItem[]>(() => [createEmptyWish(1)]);

  const [db, setDb] = useState<AppDatabase | null>(null);
  const [isLoadingDb, setIsLoadingDb] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const loadDatabase = useCallback(async () => {
    setIsLoadingDb(true);
    setDbError(null);
    try {
      const data = await fetchAppDatabase();
      setDb(data);
    } catch (err) {
      setDbError(
        err instanceof Error
          ? err.message
          : 'Không thể tải dữ liệu từ Google Sheets API.'
      );
    } finally {
      setIsLoadingDb(false);
    }
  }, []);

  useEffect(() => {
    void loadDatabase();
  }, [loadDatabase]);

  const hollandSummary = useMemo(() => {
    return calculateHollandResults(
      db?.hollandQuestions ?? [],
      selectedQuestionIds,
      db?.hollandCareers ?? { R: [], I: [], A: [], S: [], E: [], C: [] }
    );
  }, [db, selectedQuestionIds]);

  const nv1Complete = Boolean(
    wishes[0] &&
      wishes[0].tinhThanh &&
      wishes[0].maTruongDH &&
      wishes[0].maNganh
  );

  // Sequential Stepper Lock (resets on reload since state is in-memory only)
  const unlockedSteps: Record<StepId, boolean> = useMemo(() => {
    const hasName = studentName.trim().length > 0;
    const hasSchool = Boolean(selectedSchool);
    const hasHolland = hasCompletedHolland && selectedQuestionIds.size >= 1;
    const hasNv1 = hasHolland && nv1Complete;

    return {
      home: true,
      school: hasName,
      holland: hasName && hasSchool,
      wishes: hasName && hasSchool && hasHolland,
      result: hasName && hasSchool && hasNv1,
    };
  }, [
    studentName,
    selectedSchool,
    hasCompletedHolland,
    selectedQuestionIds.size,
    nv1Complete,
  ]);

  const navigateTo = useCallback(
    (step: StepId) => {
      if (!unlockedSteps[step]) return;
      setCurrentStep(step);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [unlockedSteps]
  );

  const handleStart = (name: string) => {
    setStudentName(name);
    setCurrentStep('school');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleQuestion = (id: string) => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleStrength = (subject: string) => {
    setThcsStrengths((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  const handleUpdateWish = (index: number, nextWish: WishItem) => {
    setWishes((prev) => prev.map((item, i) => (i === index ? nextWish : item)));
  };

  const handleAddWish = () => {
    setWishes((prev) => {
      if (prev.length >= 3) return prev;
      return [...prev, createEmptyWish(prev.length + 1)];
    });
  };

  const handleRemoveWish = (index: number) => {
    setWishes((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleMoveWish = (index: number, direction: 'up' | 'down') => {
    setWishes((prev) => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        currentStep={currentStep}
        unlockedSteps={unlockedSteps}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        {currentStep === 'home' && (
          <HomePage studentName={studentName} onStart={handleStart} />
        )}

        {currentStep === 'school' && (
          <SchoolSelectPage
            studentName={studentName}
            schools={db?.highSchools ?? []}
            selectedSchool={selectedSchool}
            isLoading={isLoadingDb}
            error={dbError}
            onRetry={() => void loadDatabase()}
            onSelectSchool={(school) => setSelectedSchool(school)}
            onContinue={() => {
              setCurrentStep('holland');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentStep === 'holland' && (
          <>
            {isLoadingDb ? (
              <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-slate-500">
                Đang tải bộ 108 câu hỏi Holland...
              </div>
            ) : (
              <HollandPage
                questions={db?.hollandQuestions ?? []}
                careersMap={
                  db?.hollandCareers ?? { R: [], I: [], A: [], S: [], E: [], C: [] }
                }
                selectedQuestionIds={selectedQuestionIds}
                thcsStrengths={thcsStrengths}
                hasCompletedHolland={hasCompletedHolland}
                onToggleQuestion={handleToggleQuestion}
                onToggleStrength={handleToggleStrength}
                onCompleteQuiz={() => setHasCompletedHolland(true)}
                onContinueToWishes={() => {
                  setHasCompletedHolland(true);
                  setCurrentStep('wishes');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}

        {currentStep === 'wishes' && db && (
          <WishesPage
            studentName={studentName}
            db={db}
            wishes={wishes}
            onUpdateWish={handleUpdateWish}
            onAddWish={handleAddWish}
            onRemoveWish={handleRemoveWish}
            onMoveWish={handleMoveWish}
            onViewResult={() => {
              setCurrentStep('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentStep === 'result' && db && selectedSchool && (
          <ResultPage
            studentName={studentName}
            selectedSchool={selectedSchool}
            db={db}
            hollandCode={hollandSummary.hollandCode}
            hollandTop3={hollandSummary.top3}
            thcsStrengths={thcsStrengths}
            wishes={wishes}
          />
        )}
      </main>

      <Footer unlockedSteps={unlockedSteps} onNavigate={navigateTo} />
    </div>
  );
}
