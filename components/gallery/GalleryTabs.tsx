"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProjectGallery } from "@/components/gallery/ProjectGallery";
import { ProjectWorkspace } from "@/components/gallery/ProjectWorkspace";
import type { GalleryProject } from "@/lib/gallery/schema";

type Tab = "gallery" | "workspace";

export function GalleryTabs({ projects }: { projects: GalleryProject[] }) {
  const [activeTab, setActiveTab] = useState<Tab>("gallery");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-1.5">
        <Button
          type="button"
          variant={activeTab === "gallery" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("gallery")}
        >
          ギャラリー
        </Button>
        <Button
          type="button"
          variant={activeTab === "workspace" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("workspace")}
        >
          詳細管理
        </Button>
      </div>

      {activeTab === "gallery" ? (
        <ProjectGallery projects={projects} />
      ) : (
        <ProjectWorkspace projects={projects} />
      )}
    </div>
  );
}
