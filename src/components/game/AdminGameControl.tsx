import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/button';
import { Trophy, ChevronLeft, BarChart3 } from 'lucide-react';

interface AdminGameControlProps {
  gameStatus: string | null;
  gameCode: string;
  currentQuestionIndex: number;
  questions: any[];
  players: any[];
  onNext: () => void;
  onShowResults: () => void;
}

export function AdminGameControl({ gameStatus, gameCode, currentQuestionIndex, questions, players, onNext, onShowResults }: AdminGameControlProps) {
  const t = useTranslation();
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex >= questions.length - 1;

  return (
    <div className="flex min-h-screen flex-col items-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl space-y-6 pt-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground" dir="ltr">{gameCode}</span>
          <span className="text-sm font-medium">{t('admin.currentQuestion', { current: currentQuestionIndex + 1, total: questions.length })}</span>
        </div>

        {/* Current Question Display */}
        {gameStatus === 'playing' && currentQuestion && (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-2xl font-bold text-center">{currentQuestion.question_text}</h2>
            <div className="grid grid-cols-2 gap-3">
              {(currentQuestion.options as string[]).map((opt: string, i: number) => (
                <div
                  key={i}
                  className={`rounded-xl p-3 text-center font-medium ${
                    i === currentQuestion.correct_answer ? 'bg-accent/20 border-2 border-accent' : 'bg-muted border-2 border-transparent'
                  }`}
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Finished state */}
        {gameStatus === 'finished' && (
          <div className="text-center space-y-4">
            <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: 3, duration: 0.5 }} className="text-5xl">🏆</motion.div>
            <h2 className="text-3xl font-bold font-frank">{t('game.finished.title')}</h2>
          </div>
        )}

        {/* Leaderboard */}
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <h3 className="font-bold flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            {t('game.results.leaderboardTitle')}
          </h3>
          <div className="space-y-2">
            {sorted.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl bg-muted p-3">
                <span className={`w-6 text-center font-bold ${i === 0 ? 'text-primary' : 'text-muted-foreground'}`}>{i + 1}</span>
                <span className="font-medium flex-1">{p.name}</span>
                <span className="font-bold text-primary">{p.score}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        {gameStatus !== 'finished' && (
          <div className="flex gap-3">
            {gameStatus === 'playing' && (
              <Button onClick={onShowResults} variant="outline" className="flex-1 gap-2">
                <BarChart3 className="h-4 w-4" />
                הצג תוצאות
              </Button>
            )}
            <Button
              onClick={onNext}
              className="flex-1 game-gradient-gold font-bold gap-2"
            >
              {isLastQuestion ? t('buttons.finish') : t('admin.nextQuestion')}
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
