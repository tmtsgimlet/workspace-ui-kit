"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon, StarIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { categoryLabel } from "@/lib/gallery/format";
import type { Category, GalleryProject } from "@/lib/gallery/schema";

type DraftTask = { title: string; deadline: string; isImportant: boolean };

function emptyTask(): DraftTask {
  return { title: "", deadline: "", isImportant: false };
}

export function AddProjectDialog({
  projects,
}: {
  projects: GalleryProject[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [category, setCategory] = useState<Category>("work");
  const [name, setName] = useState("");
  const [tasks, setTasks] = useState<DraftTask[]>([emptyTask()]);

  const existingNames = [
    ...new Set(
      projects.filter((project) => project.category === category).map((project) => project.name)
    ),
  ];

  function resetForm() {
    setCategory("work");
    setName("");
    setTasks([emptyTask()]);
  }

  function updateTask(index: number, patch: Partial<DraftTask>) {
    setTasks((prev) =>
      prev.map((task, i) => (i === index ? { ...task, ...patch } : task))
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          name,
          tasks: tasks
            .filter((task) => task.title.trim().length > 0)
            .map((task) => ({
              title: task.title,
              deadline: task.deadline || null,
              isImportant: task.isImportant,
            })),
        }),
      });

      if (!res.ok) throw new Error("登録に失敗しました");

      resetForm();
      setOpen(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetForm();
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        <PlusIcon />
        案件を追加
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>案件を追加</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="category">カテゴリ</Label>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value as Category)}
            >
              <SelectTrigger id="category" className="w-full">
                <SelectValue>{() => categoryLabel[category]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="work">{categoryLabel.work}</SelectItem>
                <SelectItem value="learning">{categoryLabel.learning}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="project-name">会社名・学習名</Label>
            <Input
              id="project-name"
              list="existing-project-names"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="既存の名前を選ぶか、新しく入力してください"
              required
            />
            <datalist id="existing-project-names">
              {existingNames.map((existingName) => (
                <option key={existingName} value={existingName} />
              ))}
            </datalist>
          </div>

          <div className="flex flex-col gap-2">
            <Label>タスク</Label>
            {tasks.map((task, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={task.title}
                  onChange={(event) =>
                    updateTask(index, { title: event.target.value })
                  }
                  placeholder="例：提案書提出"
                  className="flex-1"
                />
                <Input
                  type="date"
                  value={task.deadline}
                  onChange={(event) =>
                    updateTask(index, { deadline: event.target.value })
                  }
                  className="w-36"
                />
                <Toggle
                  pressed={task.isImportant}
                  onPressedChange={(pressed) =>
                    updateTask(index, { isImportant: pressed })
                  }
                  aria-label="重要"
                  size="sm"
                >
                  <StarIcon />
                </Toggle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setTasks((prev) => prev.filter((_, i) => i !== index))
                  }
                  disabled={tasks.length === 1}
                  aria-label="このタスクを削除"
                >
                  <Trash2Icon />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-start"
              onClick={() => setTasks((prev) => [...prev, emptyTask()])}
            >
              <PlusIcon />
              タスクを追加
            </Button>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "登録中..." : "登録する"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
