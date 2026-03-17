import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { usePlayerGame } from '@/hooks/usePlayerGame';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlayerWaiting } from '@/components/game/PlayerWaiting';
import { PlayerQuestion } from '@/components/game/PlayerQuestion';
import { PlayerResults } from '@/components/game/PlayerResults';
import { GameFinished } from '@/components/game/GameFinished';

export default function PlayerJoinPage() {
  const t = useTranslation();
  const game = usePlayerGame();
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [name, setName] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoin = async () => {
    if (!code.trim() || !name.trim()) return;
    const success = await game.joinGame(code.trim(), name.trim());
    if (success) setJoined(true);
  };

  if (!joined) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm space-y-6"
        >
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold font-frank text-game-gradient">{t('game.title')}</h1>
            <p className="text-muted-foreground">{t('game.subtitle')}</p>
          </div>

          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-semibold text-center">{t('game.lobby.heading')}</h2>
            <p className="text-sm text-muted-foreground text-center">{t('game.lobby.joinInstructions')}</p>

            <div className="space-y-3">
              <Input
                dir="ltr"
                placeholder={t('game.lobby.gameCodeLabel')}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="text-center text-2xl font-bold tracking-[0.3em] bg-muted"
                maxLength={6}
              />
              <Input
                placeholder={t('game.lobby.playerNameLabel')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-muted"
                maxLength={50}
              />
            </div>

            {game.error && (
              <p className="text-sm text-destructive text-center">{game.error}</p>
            )}

            <Button
              onClick={handleJoin}
              disabled={game.loading || !code.trim() || !name.trim()}
              className="w-full game-gradient-gold font-bold text-lg h-12"
            >
              {game.loading ? t('game.lobby.connecting') : t('game.lobby.joinButton')}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center p-4">
      <AnimatePresence mode="wait">
        {game.gameStatus === 'waiting' && (
          <PlayerWaiting key="waiting" playerName={game.playerName} players={game.players} />
        )}
        {game.gameStatus === 'playing' && game.currentQuestion && (
          <PlayerQuestion
            key={`q-${game.currentQuestionIndex}`}
            question={game.currentQuestion}
            questionIndex={game.currentQuestionIndex}
            totalQuestions={game.questions.length}
            hasAnswered={game.hasAnswered}
            lastAnswer={game.lastAnswer}
            onSubmit={game.submitAnswer}
          />
        )}
        {game.gameStatus === 'showing_results' && (
          <PlayerResults
            key="results"
            players={game.players}
            score={game.score}
            playerName={game.playerName}
          />
        )}
        {game.gameStatus === 'finished' && (
          <GameFinished
            key="finished"
            players={game.players}
            playerName={game.playerName}
            score={game.score}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
