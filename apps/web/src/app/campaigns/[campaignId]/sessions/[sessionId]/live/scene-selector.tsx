"use client";

import type { SessionSceneSummary } from "@realmory/db";
import { ScrollText, Sparkles, Swords } from "lucide-react";

import { setActiveSceneAction } from "./actions";

type SceneSelectorProps = {
  campaignId: string;
  scenes: SessionSceneSummary[];
  sessionId: string;
};

const sceneIcons = {
  combat: Swords,
  freeform: Sparkles,
  narrative: ScrollText,
} as const;

export function SceneSelector({ campaignId, scenes, sessionId }: SceneSelectorProps) {
  if (scenes.length === 0) return null;

  return (
    <div className="scene-tabs">
      {scenes.map((scene) => {
        const Icon = sceneIcons[scene.sceneType] ?? Sparkles;

        return (
          <form action={setActiveSceneAction} key={scene.id}>
            <input name="campaignId" type="hidden" value={campaignId} />
            <input name="sessionId" type="hidden" value={sessionId} />
            <input name="sceneId" type="hidden" value={scene.id} />
            <button className={`scene-tab ${scene.isActive ? "scene-tab--active" : ""}`} type="submit">
              <Icon size={12} />
              <span>{scene.title}</span>
              <span className={`pill ${scene.status === "active" ? "" : "muted"}`} style={{ fontSize: 8.5 }}>
                {scene.status}
              </span>
            </button>
          </form>
        );
      })}
    </div>
  );
}
