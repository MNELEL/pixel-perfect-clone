import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface GameState {
  gameId: string | null;
  playerId: string | null;
  playerName: string;
  sessionToken: string | null;
  gameStatus: 'waiting' | 'playing' | 'showing_results' | 'finished' | null;
  currentQuestionIndex: number;
  score: number;
  hasAnswered: boolean;
  lastAnswer: { correct: boolean; points_earned: number } | null;
}

export function usePlayerGame() {
  const [state, setState] = useState<GameState>({
    gameId: null,
    playerId: null,
    playerName: '',
    sessionToken: null,
    gameStatus: null,
    currentQuestionIndex: 0,
    score: 0,
    hasAnswered: false,
    lastAnswer: null,
  });
  const [questions, setQuestions] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<any>(null);

  // Join a game by code
  const joinGame = useCallback(async (code: string, name: string) => {
    setLoading(true);
    setError(null);
    try {
      // Find game by code
      const { data: game, error: gameErr } = await supabase
        .from('games')
        .select('*')
        .eq('code', code.toUpperCase())
        .single();

      if (gameErr || !game) {
        setError('משחק לא נמצא');
        setLoading(false);
        return false;
      }

      if (game.status === 'finished') {
        setError('המשחק כבר הסתיים');
        setLoading(false);
        return false;
      }

      // Generate session token
      const sessionToken = crypto.randomUUID();

      // Create player
      const { data: player, error: playerErr } = await supabase
        .from('players')
        .insert({ game_id: game.id, name, session_token: sessionToken })
        .select()
        .single();

      if (playerErr || !player) {
        setError('שגיאה בהצטרפות');
        setLoading(false);
        return false;
      }

      // Fetch questions
      const { data: qs } = await supabase
        .from('questions')
        .select('*')
        .eq('game_id', game.id)
        .order('order_index');

      setState(prev => ({
        ...prev,
        gameId: game.id,
        playerId: player.id,
        playerName: name,
        sessionToken,
        gameStatus: game.status,
        currentQuestionIndex: game.current_question_index ?? 0,
      }));
      setQuestions(qs || []);
      setLoading(false);
      return true;
    } catch {
      setError('שגיאה בחיבור');
      setLoading(false);
      return false;
    }
  }, []);

  // Subscribe to game changes
  useEffect(() => {
    if (!state.gameId) return;

    // Fetch players
    const fetchPlayers = async () => {
      const { data } = await supabase
        .from('players')
        .select('*')
        .eq('game_id', state.gameId!)
        .order('score', { ascending: false });
      if (data) setPlayers(data);
    };
    fetchPlayers();

    const channel = supabase
      .channel(`game-${state.gameId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: `id=eq.${state.gameId}` }, (payload) => {
        const game = payload.new as any;
        setState(prev => ({
          ...prev,
          gameStatus: game.status,
          currentQuestionIndex: game.current_question_index ?? 0,
          hasAnswered: false,
          lastAnswer: null,
        }));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players', filter: `game_id=eq.${state.gameId}` }, () => {
        fetchPlayers();
      })
      .subscribe();

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
    };
  }, [state.gameId]);

  // Submit answer via edge function
  const submitAnswer = useCallback(async (questionId: string, answer: number, timeTaken: number) => {
    if (!state.playerId || !state.gameId || !state.sessionToken) return;

    try {
      const { data, error: fnErr } = await supabase.functions.invoke('submit-answer', {
        body: {
          player_id: state.playerId,
          game_id: state.gameId,
          question_id: questionId,
          answer,
          time_taken: timeTaken,
          session_token: state.sessionToken,
        },
      });

      if (fnErr) {
        setError('שגיאה בשליחת תשובה');
        return;
      }

      setState(prev => ({
        ...prev,
        hasAnswered: true,
        lastAnswer: { correct: data.correct, points_earned: data.points_earned },
        score: prev.score + (data.points_earned || 0),
      }));
    } catch {
      setError('שגיאה בשליחת תשובה');
    }
  }, [state.playerId, state.gameId, state.sessionToken]);

  const currentQuestion = questions[state.currentQuestionIndex] || null;

  return {
    ...state,
    questions,
    players,
    currentQuestion,
    loading,
    error,
    joinGame,
    submitAnswer,
    setError,
  };
}
