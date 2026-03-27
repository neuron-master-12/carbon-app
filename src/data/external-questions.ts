import type { Question } from "@/lib/quiz-types";
import externalJson from "./external-questions.json";

type ExternalQuestion = Omit<Question, "id">;

/**
 * 別ファイルで管理する問題文データ
 * ここに追加した問題は quiz-data.ts の chapters と連結されます
 *
 * 使い方：
 * 1. このファイルに直接追加する
 * 2. external-questions.json に追加する（Excel/CSVから変換したデータを貼り付け可能）
 */
const externalFromTs: Record<number, ExternalQuestion[]> = {
  // 例：第1章に追加する場合
  // 1: [
  //   {
  //     question: "追加の問題文",
  //     options: ["選択肢A", "選択肢B", "選択肢C", "選択肢D"],
  //     correctAnswer: 0, // 0始まり（正解が選択肢Aの場合）
  //     explanation: "解説文",
  //   },
  // ],
};

// JSON と TS のデータをマージ（chapter id は文字列キーで来る場合あり）
function mergeExternal(
  fromTs: Record<number, ExternalQuestion[]>,
  fromJson: Record<string, ExternalQuestion[]>
): Record<number, ExternalQuestion[]> {
  const result: Record<number, ExternalQuestion[]> = { ...fromTs };
  for (const [key, questions] of Object.entries(fromJson)) {
    const id = Number(key);
    if (!isNaN(id) && Array.isArray(questions) && questions.length > 0) {
      result[id] = [...(result[id] ?? []), ...questions];
    }
  }
  return result;
}

export const externalQuestionsByChapter = mergeExternal(
  externalFromTs,
  externalJson as Record<string, ExternalQuestion[]>
);
