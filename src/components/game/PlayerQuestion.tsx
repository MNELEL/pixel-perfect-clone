import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { Clock, Check, X } from 'lucide-react';
import { playCorrect, playIncorrect, playTick, playUrgentTick } from '@/hooks/useSoundEffects';

interface PlayerQuestionProps {
  question: any;
  questionIndex: number;
  totalQuestions: number;
  hasAnswered: boolean;
  lastAnswer: { correct: boolean; points_earned: number } | null;
  onSubmit: (questionId: string, answer: number, timeTaken: number) => void;
}

export function PlayerQuestion({ question, questionIndex, totalQuestions, hasAnswered, lastAnswer, onSubmit }: PlayerQuestionProps) {
  const t = useTranslation();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(question.time_limit || 15);
  const startTimeRef = useRef(Date.now());
  const feedbackPlayedRef = useRef(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
    setTimeLeft(question.time_limit || 15);
    setSelectedAnswer(null);
    feedbackPlayedRef.current = false;
  }, [question.id]);

  // Play sound on answer feedback
  useEffect(() => {
    if (hasAnswered && lastAnswer && !feedbackPlayedRef.current) {
      feedbackPlayedRef.current = true;
      if (lastAnswer.correct) playCorrect();
      else playIncorrect();
    }
  }, [hasAnswered, lastAnswer]);

  useEffect(() => {
    if (hasAnswered) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        // Sound ticks for last 5 seconds
        if (prev <= 6) playUrgentTick();
        else if (prev <= 10) playTick();
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [hasAnswered, question.id]);

  const handleSelect = (index: number) => {
    if (hasAnswered || timeLeft === 0) return;
    setSelectedAnswer(index);
    const timeTaken = (Date.now() - startTimeRef.current) / 1000;
    onSubmit(question.id, index, timeTaken);
  };

  const options: string[] = question.options || [];
  const timerPercent = (timeLeft / (question.time_limit || 15)) * 100;
  const answerColors = ['bg-game-purple/20 border-game-purple', 'bg-game-teal/20 border-accent', 'bg-game-pink/20 border-game-pink', 'bg-game-orange/20 border-game-orange'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center w-full max-w-sm space-y-4 pt-8"
    >
      {/* Header */}
      <div className="w-full flex items-center justify-between text-sm text-muted-foreground">
        <span>{t('game.playerJoin.questionNumber', { current: questionIndex + 1, total: totalQuestions })}</span>
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          <span className={timeLeft <= 5 ? 'text-destructive font-bold' : ''}>{timeLeft}שנ׳</span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: timerPercent > 30 ? 'hsl(var(--game-gold))' : 'hsl(var(--destructive))',
          }}
          animate={{ width: `${timerPercent}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Question */}
      <div className="w-full rounded-2xl border border-border bg-card p-5">
        <h2 className="text-xl font-bold text-center leading-relaxed">{question.question_text}</h2>
      </div>

      {/* Answers */}
      <div className="w-full grid grid-cols-1 gap-3">
        {options.map((option: string, index: number) => {
          let stateClass = '';
          if (hasAnswered && lastAnswer) {
            if (index === question.correct_answer) stateClass = 'correct';
            else if (index === selectedAnswer && !lastAnswer.correct) stateClass = 'incorrect';
          } else if (index === selectedAnswer) {
            stateClass = 'selected';
          }

          return (
            <motion.button
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`answer-option ${stateClass} ${answerColors[index % 4]} border-2`}
              onClick={() => handleSelect(index)}
              disabled={hasAnswered || timeLeft === 0}
            >
              <span className="relative z-10">{option}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Feedback */}
      {hasAnswered && lastAnswer && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`w-full rounded-2xl p-4 text-center font-bold text-lg ${
            lastAnswer.correct ? 'bg-accent/20 text-accent' : 'bg-destructive/20 text-destructive'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            {lastAnswer.correct ? <Check className="h-6 w-6" /> : <X className="h-6 w-6" />}
            <span>{lastAnswer.correct ? t('game.playerJoin.correct') : t('game.playerJoin.incorrect')}</span>
          </div>
          {lastAnswer.points_earned > 0 && (
            <p className="text-sm mt-1">{t('game.playerJoin.pointsEarned', { points: lastAnswer.points_earned })}</p>
          )}
        </motion.div>
      )}

      {timeLeft === 0 && !hasAnswered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full rounded-2xl bg-destructive/20 p-4 text-center text-destructive font-bold"
        >
          ⏰ הזמן נגמר!
        </motion.div>
      )}
    </motion.div>
  );
}
