import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useAdminGame() {
  const [gameId, setGameId] = useState<string | null>(null);
  const [gameCode, setGameCode] = useState<string | null>(null);
  const [gameStatus, setGameStatus] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  };

  const createGame = useCallback(async (questionsData: Array<{ question_text: string; options: string[]; correct_answer: number; points?: number; time_limit?: number }>) => {
    setLoading(true);
    const code = generateCode();

    const { data: game, error: gameErr } = await supabase
      .from('games')
      .insert({ code, status: 'waiting' })
      .select()
      .single();

    if (gameErr || !game) {
      setLoading(false);
      return null;
    }

    // Insert questions
    const questionsToInsert = questionsData.map((q, i) => ({
      game_id: game.id,
      question_text: q.question_text,
      options: q.options,
      correct_answer: q.correct_answer,
      points: q.points || 100,
      time_limit: q.time_limit || 15,
      order_index: i,
    }));

    const { data: qs } = await supabase.from('questions').insert(questionsToInsert).select();

    setGameId(game.id);
    setGameCode(code);
    setGameStatus('waiting');
    setQuestions(qs || []);
    setLoading(false);
    return code;
  }, []);

  // Subscribe to players
  useEffect(() => {
    if (!gameId) return;

    const fetchPlayers = async () => {
      const { data } = await supabase
        .from('players')
        .select('*')
        .eq('game_id', gameId)
        .order('score', { ascending: false });
      if (data) setPlayers(data);
    };
    fetchPlayers();

    const channel = supabase
      .channel(`admin-game-${gameId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players', filter: `game_id=eq.${gameId}` }, () => {
        fetchPlayers();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'player_answers', filter: `game_id=eq.${gameId}` }, () => {
        fetchPlayers();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [gameId]);

  const startGame = useCallback(async () => {
    if (!gameId) return;
    await supabase.from('games').update({ status: 'playing', current_question_index: 0 }).eq('id', gameId);
    setGameStatus('playing');
    setCurrentQuestionIndex(0);
  }, [gameId]);

  const nextQuestion = useCallback(async () => {
    if (!gameId) return;
    const next = currentQuestionIndex + 1;
    if (next >= questions.length) {
      await supabase.from('games').update({ status: 'finished' }).eq('id', gameId);
      setGameStatus('finished');
    } else {
      await supabase.from('games').update({ status: 'playing', current_question_index: next }).eq('id', gameId);
      setCurrentQuestionIndex(next);
    }
  }, [gameId, currentQuestionIndex, questions.length]);

  const showResults = useCallback(async () => {
    if (!gameId) return;
    await supabase.from('games').update({ status: 'showing_results' }).eq('id', gameId);
    setGameStatus('showing_results');
  }, [gameId]);

  return {
    gameId,
    gameCode,
    gameStatus,
    currentQuestionIndex,
    questions,
    players,
    loading,
    createGame,
    startGame,
    nextQuestion,
    showResults,
  };
}
