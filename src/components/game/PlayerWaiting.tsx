import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { Users } from 'lucide-react';

interface PlayerWaitingProps {
  playerName: string;
  players: any[];
}

export function PlayerWaiting({ playerName, players }: PlayerWaitingProps) {
  const t = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center min-h-screen w-full max-w-sm space-y-8"
    >
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold font-frank text-game-gradient">{t('game.title')}</h1>
        <p className="text-xl">{t('game.playerJoin.greeting', { name: playerName })}</p>
      </div>

      <div className="w-full rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Users className="h-5 w-5" />
          <span>{t('game.lobby.connectedPlayers', { count: players.length })}</span>
        </div>

        <div className="space-y-2">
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
              {p.name === playerName && (
                <span className="mr-auto text-xs text-primary">(אתה)</span>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-muted-foreground"
        >
          {t('game.playerJoin.waiting')}
        </motion.div>
      </div>
    </motion.div>
  );
}
