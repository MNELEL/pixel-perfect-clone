import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { Users, Copy, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import { playPlayerJoin, playGameStart } from '@/hooks/useSoundEffects';

interface AdminLobbyProps {
  gameCode: string;
  players: any[];
  questions: any[];
  onStart: () => void;
}

export function AdminLobby({ gameCode, players, questions, onStart }: AdminLobbyProps) {
  const t = useTranslation();
  const prevCountRef = useRef(players.length);

  useEffect(() => {
    if (players.length > prevCountRef.current) {
      playPlayerJoin();
    }
    prevCountRef.current = players.length;
  }, [players.length]);

  const copyCode = () => {
    navigator.clipboard.writeText(gameCode);
    toast.success(t('common.copied'));
  };

  const handleStart = () => {
    playGameStart();
    onStart();
  };

  const joinUrl = `${window.location.origin}/play?code=${gameCode}`;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg space-y-6"
      >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold font-frank text-game-gradient">{t('admin.title')}</h1>
        </div>

        {/* Game Code */}
        <motion.div
          className="rounded-2xl border-2 border-primary bg-card p-6 text-center game-glow-gold"
          animate={{ boxShadow: ['0 0 20px hsl(45 90% 55% / 0.2)', '0 0 40px hsl(45 90% 55% / 0.4)', '0 0 20px hsl(45 90% 55% / 0.2)'] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <p className="text-sm text-muted-foreground mb-2">{t('game.lobby.gameCodeLabel')}</p>
          <button onClick={copyCode} className="flex items-center justify-center gap-2 mx-auto">
            <span dir="ltr" className="text-5xl font-bold tracking-[0.4em] text-primary font-rubik">{gameCode}</span>
            <Copy className="h-5 w-5 text-muted-foreground" />
          </button>
        </motion.div>

        {/* QR Code */}
        <div className="flex justify-center">
          <div className="rounded-2xl border border-border bg-white p-4">
            <QRCodeSVG value={joinUrl} size={160} level="M" />
          </div>
        </div>
        <p className="text-center text-sm text-muted-foreground">סרקו כדי להצטרף למשחק</p>

        {/* Players */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <span>{t('game.lobby.connectedPlayers', { count: players.length })}</span>
            </div>
            <span className="text-sm text-muted-foreground">{t('game.lobby.questionsReady', { count: questions.length })}</span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {players.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 rounded-xl bg-muted p-3"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full game-gradient text-sm font-bold text-primary-foreground">
                  {p.name[0]}
                </div>
                <span className="font-medium">{p.name}</span>
              </motion.div>
            ))}
            {players.length === 0 && (
              <p className="text-center text-muted-foreground py-4">{t('statusMessages.waiting')}</p>
            )}
          </div>
        </div>

        <Button
          onClick={handleStart}
          disabled={players.length === 0}
          className="w-full game-gradient-gold font-bold text-lg h-14 gap-2"
        >
          <Play className="h-5 w-5" />
          {t('game.lobby.startButton')}
        </Button>
      </motion.div>
    </div>
  );
}
