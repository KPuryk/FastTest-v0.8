import { supabase } from "../lib/supabase";

export async function getResults(testId) {
  const { data, error } = await supabase
    .from("results")
    .select("id, name, score, max_score, percent, time_spent, created_at")
    .eq("test_id", Number(testId))
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((result) => ({
    id: result.id,
    name: result.name,
    score: Number(result.score),
    total: Number(result.max_score),
    percent: Number(result.percent),
    timeSpent: result.time_spent,
    date: result.created_at,
  }));
}

export async function saveResult({
  testId,
  name,
  answers,
  timeSpent,
  submissionId,
}) {
  const { data, error } = await supabase.rpc("quiz_submit", {
    p_test_id: Number(testId),
    p_name: name,
    p_answers: answers,
    p_time_spent: timeSpent,
    p_submission_id: submissionId,
  });

  if (error) throw error;

  return data;
}