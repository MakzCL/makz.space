import { useState } from "react";
import { useStore } from "../app/store";
import { EffectThumb } from "../components/EffectThumb";
import { Seg } from "../components/controls";
import { defaults } from "./Studio";
import type { Category } from "../lib/types";


export function Library() {
  const { library, profile, api, updateProfile, go, toast } = useStore();
  const [cat, setCat] = useState<"all" | Category>("all");
  const list = library.filter((e) => cat === "all" || e.category === cat);
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Effects</h1>
          <p>{library.length} effects. Every effect runs across all your devices at once. Pick one to make it the base of “{profile.name}”.</p>
        </div>
      </div>
      <div style={{ marginBottom: 18 }}>
        <Seg value={cat} options={[["all", "All"], ["essentials", "Essentials"], ["ambient", "Ambient"], ["reactive", "Reactive"], ["audio", "Audio"], ["screen", "Screen"], ["game", "Game"]]} onChange={setCat} />
      </div>
      <div className="libgrid">
        {list.map((e) => (
          <button
            key={e.id}
            className="card fxcard"
            onClick={() => {
              const scene = { layers: [{ id: `l${Date.now().toString(36)}`, effect: e.id, params: defaults(library, e.id), blend: "normal" as const, opacity: 1, enabled: true }] };
              api.setScene(scene);
              updateProfile((p) => ({ ...p, scene }));
              toast(`${e.name} applied to ${profile.name}`);
              go({ page: "studio" });
            }}
          >
            <EffectThumb effect={e.id} params={defaults(library, e.id)} w={96} h={54} still />
            <div className="body">
              <b>{e.name}</b>
              <p>{e.description}</p>
              <div className="cat">{e.category}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
