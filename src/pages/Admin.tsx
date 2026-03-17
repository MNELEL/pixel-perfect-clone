import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useAdminGame } from '@/hooks/useAdminGame';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AdminLobby } from '@/components/game/AdminLobby';
import { AdminGameControl } from '@/components/game/AdminGameControl';

const sampleQuestions = [
  { question_text: 'מהי בירת צרפת?', options: ['לונדון', 'פריז', 'ברלין', 'מדריד'], correct_answer: 1, points: 100, time_limit: 15 },
  { question_text: 'כמה יבשות יש בעולם?', options: ['5', '6', '7', '8'], correct_answer: 2, points: 100, time_limit: 15 },
  { question_text: 'מי כתב את "הנסיך הקטן"?', options: ['ויקטור הוגו', 'אנטואן דה סנט-אכזופרי', 'אלבר קאמי', 'מרסל פרוסט'], correct_answer: 1, points: 100, time_limit: 20 },
  { question_text: 'מהו היסוד הכימי הנפוץ ביותר ביקום?', options: ['חמצן', 'פחמן', 'מימן', 'הליום'], correct_answer: 2, points: 150, time_limit: 15 },
  { question_text: 'באיזו שנה הוקמה מדינת ישראל?', options: ['1945', '1947', '1948', '1950'], correct_answer: 2, points: 100, time_limit: 15 },
];

export default function AdminPage() {
  const t = useTranslation();
  const admin = useAdminGame();
  const [customQuestions, setCustomQuestions] = useState('');

  const handleCreateGame = async (useCustom: boolean) => {
    let qs = sampleQuestions;
    if (useCustom && customQuestions.trim()) {
      try {
        qs = JSON.parse(customQuestions);
      } catch {
        return;
      }
    }
    await admin.createGame(qs);
  };

  if (!admin.gameCode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg space-y-6"
        >
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-frank text-game-gradient">{t('admin.title')}</h1>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <Button
              onClick={() => handleCreateGame(false)}
              disabled={admin.loading}
              className="w-full game-gradient-gold font-bold text-lg h-14"
            >
              {admin.loading ? t('common.loading') : `${t('admin.createGame')} (שאלות דוגמה)`}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-2 text-muted-foreground">או</span>
              </div>
            </div>

            <Textarea
              placeholder='הדבק שאלות בפורמט JSON...'
              value={customQuestions}
              onChange={(e) => setCustomQuestions(e.target.value)}
              className="min-h-[120px] bg-muted font-mono text-xs"
              dir="ltr"
            />
            <Button
              onClick={() => handleCreateGame(true)}
              disabled={admin.loading || !customQuestions.trim()}
              variant="outline"
              className="w-full"
            >
              {t('admin.createGame')} (שאלות מותאמות)
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (admin.gameStatus === 'waiting') {
    return <AdminLobby gameCode={admin.gameCode} players={admin.players} questions={admin.questions} onStart={admin.startGame} />;
  }

  return (
    <AdminGameControl
      gameStatus={admin.gameStatus}
      gameCode={admin.gameCode}
      currentQuestionIndex={admin.currentQuestionIndex}
      questions={admin.questions}
      players={admin.players}
      onNext={admin.nextQuestion}
      onShowResults={admin.showResults}
    />
  );
}
