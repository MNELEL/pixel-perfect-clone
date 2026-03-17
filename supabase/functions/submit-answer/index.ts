import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { player_id, game_id, question_id, answer, time_taken, session_token } = await req.json();

    // ✅ Validate all required fields including session_token
    if (!player_id || !game_id || !question_id || answer === undefined || time_taken === undefined || !session_token) {
      return new Response(JSON.stringify({ error: "חסרים שדות חובה" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // ✅ Fetch player and validate session_token
    const { data: player, error: playerError } = await supabase
      .from("players")
      .select("id, game_id, session_token, score")
      .eq("id", player_id)
      .eq("game_id", game_id)
      .single();

    if (playerError || !player) {
      return new Response(JSON.stringify({ error: "שחקן או משחק לא חוקי" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ✅ Session token validation - security fix from report
    if (player.session_token !== session_token) {
      console.warn(`🚨 Impersonation attempt! Player ${player_id}: token mismatch`);
      return new Response(JSON.stringify({ error: "אימות נכשל: session_token לא תואם" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ✅ Check for duplicate answer
    const { data: existing } = await supabase
      .from("player_answers")
      .select("id")
      .eq("player_id", player_id)
      .eq("game_id", game_id)
      .eq("question_id", question_id)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ error: "תשובה כבר הוגשה לשאלה זו" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch correct answer
    const { data: question, error: qError } = await supabase
      .from("questions")
      .select("correct_answer, points, time_limit")
      .eq("id", question_id)
      .single();

    if (qError || !question) {
      return new Response(JSON.stringify({ error: "שאלה לא נמצאה" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const correct = answer === question.correct_answer;
    let points_earned = 0;

    if (correct) {
      // Time bonus: faster answers get more points
      const timeRatio = Math.max(0, 1 - time_taken / question.time_limit);
      points_earned = Math.round(question.points * (0.5 + 0.5 * timeRatio));
    }

    // Insert validated answer
    const { data: inserted, error: insertError } = await supabase
      .from("player_answers")
      .insert({
        player_id,
        game_id,
        question_id,
        answer,
        time_taken,
        correct,
        points_earned,
      })
      .select()
      .single();

    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update player score atomically
    if (points_earned > 0) {
      const { error: rpcError } = await supabase.rpc("increment_player_score", {
        p_player_id: player_id,
        p_points: points_earned,
      });

      // Fallback if RPC fails
      if (rpcError) {
        await supabase
          .from("players")
          .update({ score: (player.score || 0) + points_earned })
          .eq("id", player_id);
      }
    }

    return new Response(
      JSON.stringify({ correct, points_earned, answer_id: inserted.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
