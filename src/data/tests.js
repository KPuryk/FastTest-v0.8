import { supabase } from "../lib/supabase";

// Pobieranie wszystkich testów
export async function getTests() {
  const { data, error } = await supabase.rpc("quiz_list");

  if (error) throw error;

  return data ?? [];
}

// Pobieranie wybranego testu
export async function getTest(id) {
  const { data, error } = await supabase.rpc("quiz_get", {
    p_test_id: Number(id),
  });

  if (error) throw error;

  return data;
}

// Zapisywanie testu
export async function saveTest(test, importKey = null) {
  const { data, error } = await supabase.rpc("quiz_create", {
    p_title: test.title,
    p_duration: Number(test.duration),
    p_questions: test.questions,
    p_import_key: importKey,
  });

  if (error) throw error;

  return data;
}

// Usuwanie testu
export async function deleteTest(id) {
  const { error } = await supabase
    .from("tests")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}