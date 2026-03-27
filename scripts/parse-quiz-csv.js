/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");

const csvPath = process.argv[2] || path.join(__dirname, "../src/data/CarbonAccountingQuiz.csv");
const outputPath = path.join(__dirname, "../src/lib/quiz-data-from-csv.json");

function parseCSVLine(line) {
  const result = [];
  let i = 0;
  while (i < line.length) {
    let current = "";
    if (line[i] === '"') {
      i++;
      while (i < line.length && line[i] !== '"') {
        current += line[i];
        i++;
      }
      if (line[i] === '"') i++;
      result.push(current);
    } else {
      while (i < line.length && line[i] !== ",") {
        current += line[i];
        i++;
      }
      result.push(current.trim());
    }
    if (line[i] === ",") i++;
  }
  return result;
}

const csv = fs.readFileSync(csvPath, "utf-8");
const lines = csv.split(/\r?\n/).filter((l) => l.trim());
const rows = lines.slice(1).map((l) => parseCSVLine(l));

const chapterMap = { "第1章": 1, "第2章": 2, "第3章": 3 };
const letterToIndex = { A: 0, B: 1, C: 2, D: 3 };

const chapters = {};
for (const row of rows) {
  if (row.length < 10) continue;
  const [chapterStr, , , question, optA, optB, optC, optD, correct, explanation] = row;
  const chapterId = chapterMap[chapterStr];
  if (!chapterId) continue;

  if (!chapters[chapterId]) {
    chapters[chapterId] = {
      id: chapterId,
      title: chapterId === 1 ? "第1章：脱炭素を巡る国内外の情勢" : chapterId === 2 ? "第2章：カーボンアカウンティングのサイクル" : "第3章：CO2排出量算定の概要",
      description: chapterId === 1 ? "COP、パリ協定、ESG投資など" : chapterId === 2 ? "GHGプロトコル、SBT、Scope算定" : "Scope1〜3、算定手法、LCA",
      questions: [],
      isLocked: chapterId > 1,
    };
  }

  const correctIdx = letterToIndex[correct?.trim().toUpperCase()] ?? 0;
  chapters[chapterId].questions.push({
    id: chapters[chapterId].questions.length + 1,
    question,
    options: [optA, optB, optC, optD].filter(Boolean),
    correctAnswer: correctIdx,
    explanation: explanation || "",
  });
}

const chapterList = [1, 2, 3].map((id) => chapters[id] || { id, title: `第${id}章`, description: "", questions: [], isLocked: id > 1 });
fs.writeFileSync(outputPath, JSON.stringify(chapterList, null, 2), "utf-8");
console.log("Generated:", outputPath);
