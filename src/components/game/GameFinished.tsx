import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { Trophy, Medal, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface GameFinishedProps {
  players: any[];
  playerName: string;
  score: number;
}

export function GameFinished({ players, playerName, score }: GameFinishedProps) {
  const t = useTranslation();
  const navigate = useNavigate();
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const myRank = sorted.findIndex(p => p.name === playerName) + 1;
  const icons = [Trophy, Medal, Award];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center w-full max-w-sm space-y-6 pt-8"
    >
      <div className="text-center space-y-2">
        <motion.div
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ repeat: 3, duration: 0.5 }}
          className="text-5xl"
        >
          🏆
        </motion.div>
        <h1 className="text-3xl font-bold font-frank">{t('game.finished.title')}</h1>
        <p className="text-xl text-game-gradient font-bold">{t('game.finished.congratulations')}</p>
        <p className="text-muted-foreground">
          {t('game.leaderboard.place', { place: myRank })} • {t('game.leaderboard.score', { score })}
        </p>
      </div>

      {/* Top 3 podium */}
      <div className="w-full flex items-end justify-center gap-3 py-4">
        {sorted.slice(0, 3).map((p, i) => {
          const heights = ['h-28', 'h-20', 'h-16'];
          const order = [1, 0, 2];
          const Icon = icons[i];
          return (
            <motion.div
              key={p.id}
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              transition={{ delay: order[i] * 0.3, duration: 0.5 }}
              className={`flex flex-col items-center gap-1 ${i === 0 ? 'order-2' : i === 1 ? 'order-1' : 'order-3'}`}
            >
              <Icon className={`h-6 w-6 ${i === 0 ? 'text-game-gold' : i === 1 ? 'text-muted-foreground' : 'text-game-orange'}`} />
              <span className="text-sm font-bold truncate max-w-[80px]">{p.name}</span>
              <div className={`w-20 ${heights[i]} rounded-t-xl flex items-center justify-center font-bold ${
                i === 0 ? 'game-gradient-gold text-primary-foreground' : 'bg-muted'
              }`}>
                {p.score}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full leaderboard */}
      <div className="w-full space-y-2">
        {sorted.map((p, i) => (
          <div
            key={p.id}
            className={`flex items-center gap-3 rounded-xl p-3 ${
              p.name === playerName ? 'bg-primary/10 border border-primary' : 'bg-card border border-border'
            }`}
          >
            <span className="w-6 text-center font-bold text-muted-foreground">{i + 1}</span>
            <span className="font-medium flex-1">{p.name}</span>
            <span className="font-bold text-primary">{p.score}</span>
          </div>
        ))}
      </div>

      <Button
        onClick={() => navigate('/')}
        variant="outline"
        className="w-full"
      >
        {t('game.finished.backToHome')}
      </Button>
    </motion.div>
  );
}
