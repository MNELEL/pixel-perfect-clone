import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { Trophy } from 'lucide-react';

interface PlayerResultsProps {
  players: any[];
  score: number;
  playerName: string;
}

export function PlayerResults({ players, score, playerName }: PlayerResultsProps) {
  const t = useTranslation();
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center w-full max-w-sm space-y-6 pt-8"
    >
      <h2 className="text-2xl font-bold font-frank">{t('game.results.leaderboardTitle')}</h2>

      <div className="w-full space-y-2">
        {sorted.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`flex items-center gap-3 rounded-xl p-3 ${
              p.name === playerName ? 'bg-primary/10 border border-primary' : 'bg-card border border-border'
            }`}
          >
            <div className={`flex h-8 w-8 items-center justify-center rounded-full font-bold text-sm ${
              i === 0 ? 'game-gradient-gold text-primary-foreground' : i === 1 ? 'bg-muted-foreground/20' : 'bg-muted'
            }`}>
              {i === 0 ? <Trophy className="h-4 w-4" /> : i + 1}
            </div>
            <span className="font-medium flex-1">{p.name}</span>
            <span className="font-bold text-primary">{p.score}</span>
          </motion.div>
        ))}
      </div>

      <div className="text-center text-muted-foreground">
        <motion.p
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          {t('statusMessages.showingResults')}
        </motion.p>
      </div>
    </motion.div>
  );
}
