import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

type SeedTask = { title: string; deadline: string; isImportant?: boolean };
type SeedProject = {
  name: string;
  category: "work" | "learning";
  memo: string;
  nextAction: string;
  tasks: SeedTask[];
};

const seedProjects: SeedProject[] = [
  {
    name: "A社 コーポレートサイトリニューアル",
    category: "work",
    memo: "既存サイトのフルリニューアル。月2回の定例で進捗共有。",
    nextAction: "提案書へのフィードバック待ち",
    tasks: [
      { title: "提案書提出", deadline: "2026-07-05", isImportant: true },
      { title: "定例ミーティング", deadline: "2026-07-10" },
      { title: "請求書送付", deadline: "2026-07-20" },
    ],
  },
  {
    name: "B社 ロゴ・ブランディング制作",
    category: "work",
    memo: "ロゴ3案を提示済み。先方社内で選定中。",
    nextAction: "選定結果の連絡待ち",
    tasks: [
      { title: "デザインレビュー", deadline: "2026-07-07" },
      { title: "納品データ準備", deadline: "2026-07-15" },
    ],
  },
  {
    name: "C社 業務システム保守",
    category: "work",
    memo: "月額保守契約。障害対応は都度連絡。",
    nextAction: "契約更新の見積もり作成",
    tasks: [
      { title: "月次レポート提出", deadline: "2026-07-06" },
      { title: "見積もり送付", deadline: "2026-07-12" },
      { title: "契約更新", deadline: "2026-08-01", isImportant: true },
    ],
  },
  {
    name: "D社 新規案件キックオフ",
    category: "work",
    memo: "紹介経由の新規案件。まずは要件のすり合わせから。",
    nextAction: "キックオフ資料の準備",
    tasks: [
      { title: "キックオフミーティング", deadline: "2026-07-18" },
      { title: "中間報告", deadline: "2026-07-25" },
    ],
  },
  {
    name: "React / Next.js 学習",
    category: "learning",
    memo: "AI-Driven Schoolの課題を通じて実践中。",
    nextAction: "Server Componentsの復習",
    tasks: [
      { title: "公式チュートリアル完了", deadline: "2026-07-08" },
      { title: "個人アプリ作成", deadline: "2026-07-22" },
    ],
  },
  {
    name: "AI-Driven School 課題対応",
    category: "learning",
    memo: "第9回発表に向けて画面とDB連携を仕上げる。",
    nextAction: "発表資料の下書き作成",
    tasks: [
      { title: "4ヶ月目発表準備", deadline: "2026-07-10", isImportant: true },
      { title: "5ヶ月目テーマ検討", deadline: "2026-08-01" },
    ],
  },
  {
    name: "英語学習",
    category: "learning",
    memo: "オンライン英会話を週2回ペースで継続中。",
    nextAction: "次回レッスンの予習",
    tasks: [
      { title: "オンライン英会話", deadline: "2026-07-06" },
      { title: "TOEIC模試", deadline: "2026-07-28" },
    ],
  },
  {
    name: "技術書 読書リスト",
    category: "learning",
    memo: "積読の解消。読了後は簡単なまとめを残す。",
    nextAction: "第3章まで読み進める",
    tasks: [{ title: "技術書1冊読了", deadline: "2026-07-15" }],
  },
];

export async function POST() {
  const sql = getSql();
  await sql`TRUNCATE TABLE tasks, projects RESTART IDENTITY CASCADE`;

  for (const project of seedProjects) {
    const [{ id: projectId }] = await sql`
      INSERT INTO projects (name, category, memo, next_action)
      VALUES (${project.name}, ${project.category}, ${project.memo}, ${project.nextAction})
      RETURNING id
    `;

    for (const task of project.tasks) {
      await sql`
        INSERT INTO tasks (project_id, title, deadline, is_important)
        VALUES (${projectId}, ${task.title}, ${task.deadline}, ${task.isImportant ?? false})
      `;
    }
  }

  return NextResponse.json({ ok: true, projectsSeeded: seedProjects.length });
}
