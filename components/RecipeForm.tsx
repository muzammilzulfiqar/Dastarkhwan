"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Camera, Trash2, Plus, ArrowUp, ArrowDown, Loader2, Heart, Star, ClipboardPaste, X, GripVertical,
} from "lucide-react";
import type { Ingredient, Recipe } from "@/lib/types";
import { CATEGORIES, DIFFICULTIES, UNITS } from "@/lib/types";
import { saveRecipe } from "@/app/actions/recipes";

const emptyIng = (): Ingredient => ({ quantity: "", unit: "", name: "", note: "", section: "" });

const UNIT_WORDS = UNITS.filter(Boolean).concat(["cups", "tbsp", "tsp", "pieces", "cloves", "grams", "gram", "kgs", "liter", "litre", "l"]);

/** Parses lines like "2 cups basmati rice, soaked" into an ingredient. */
function parseLine(line: string): Ingredient | null {
  const s = line.trim().replace(/^[-*•]\s*/, "").replace(/^\d+[.)]\s+/, "").trim();
  if (!s) return null;
  const m = s.match(/^([\d½⅓⅔¼¾/.\s-]+)?\s*([a-zA-Z]+\.?)?\s+(.*)$/);
  let quantity = "", unit = "", rest = s;
  if (m && m[1]?.trim()) {
    quantity = m[1].trim();
    const maybeUnit = (m[2] || "").replace(/\.$/, "").toLowerCase();
    if (UNIT_WORDS.includes(maybeUnit)) {
      unit = maybeUnit === "grams" || maybeUnit === "gram" ? "g" : maybeUnit === "liter" || maybeUnit === "l" ? "litre" : maybeUnit.replace(/s$/, "");
      rest = m[3];
    } else {
      rest = [m[2], m[3]].filter(Boolean).join(" ");
    }
  }
  const [name, ...noteParts] = rest.split(",");
  return { quantity, unit, name: name.trim(), note: noteParts.join(",").trim(), section: "" };
}

async function resizeImage(file: File, max = 1100): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-blush-900">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-ink/55">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function RecipeForm({ recipe }: { recipe?: Recipe }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(recipe?.title ?? "");
  const [description, setDescription] = useState(recipe?.description ?? "");
  const [category, setCategory] = useState(recipe?.category ?? "");
  const [cuisine, setCuisine] = useState(recipe?.cuisine ?? "");
  const [difficulty, setDifficulty] = useState(recipe?.difficulty ?? "Easy");
  const [prep, setPrep] = useState(String(recipe?.prepMinutes ?? ""));
  const [cook, setCook] = useState(String(recipe?.cookMinutes ?? ""));
  const [servings, setServings] = useState(String(recipe?.servings ?? 4));
  const [ings, setIngs] = useState<Ingredient[]>(recipe?.ingredients.length ? recipe.ingredients : [emptyIng(), emptyIng(), emptyIng()]);
  const [steps, setSteps] = useState<string[]>(recipe?.steps.length ? recipe.steps : ["", ""]);
  const [notes, setNotes] = useState(recipe?.notes ?? "");
  const [tags, setTags] = useState<string[]>(recipe?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [source, setSource] = useState(recipe?.source ?? "");
  const [rating, setRating] = useState(recipe?.rating ?? 0);
  const [fav, setFav] = useState(recipe?.isFavorite ?? false);
  const [photo, setPhoto] = useState<string>("keep");
  const [preview, setPreview] = useState<string | null>(recipe?.photoId ? `/api/photo/${recipe.photoId}` : null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const updIng = (i: number, patch: Partial<Ingredient>) =>
    setIngs((list) => list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = <T,>(list: T[], i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return list;
    const c = [...list];
    [c[i], c[j]] = [c[j], c[i]];
    return c;
  };

  const addTag = () => {
    const parts = tagDraft.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
    if (parts.length) setTags((t) => Array.from(new Set([...t, ...parts])));
    setTagDraft("");
  };

  const onPhoto = async (f?: File) => {
    if (!f) return;
    try {
      const data = await resizeImage(f);
      setPhoto(data);
      setPreview(data);
    } catch {
      setError("Could not read that photo. Please try another one.");
    }
  };

  const applyPaste = () => {
    const parsed = pasteText.split("\n").map(parseLine).filter(Boolean) as Ingredient[];
    if (parsed.length) setIngs((list) => [...list.filter((x) => x.name.trim()), ...parsed]);
    setPasteText("");
    setPasteOpen(false);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const pendingTags = tagDraft.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
    startTransition(async () => {
      const res = await saveRecipe(recipe?.id ?? null, {
        title, description, category, cuisine, difficulty,
        prepMinutes: Number(prep) || 0,
        cookMinutes: Number(cook) || 0,
        servings: Number(servings) || 1,
        ingredients: ings,
        steps,
        notes,
        tags: [...tags, ...pendingTags],
        source, rating, isFavorite: fav, photo,
      });
      if (res?.error) {
        setError(res.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5">
      {error && <p className="rounded-2xl bg-blush-100 px-4 py-3 text-sm font-semibold text-blush-800">{error}</p>}

      <Section title="The basics">
        <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
          <div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-blush-200 bg-blush-50 text-blush-400 transition hover:border-blush-400"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-sm font-bold"><Camera className="h-8 w-8" /> Add photo</span>
              )}
            </button>
            {preview && (
              <button type="button" onClick={() => { setPhoto(""); setPreview(null); }} className="mt-2 w-full text-xs font-bold text-blush-600 hover:underline">
                Remove photo
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </div>
          <div className="space-y-4">
            <div>
              <label className="label">Recipe name *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="input text-lg font-semibold" placeholder="e.g. Ammi ki Chicken Biryani" required />
            </div>
            <div>
              <label className="label">Short description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input min-h-20" placeholder="What makes this dish special?" />
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
              <option value="">Choose…</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Cuisine</label>
            <input value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="input" placeholder="Pakistani, Italian…" list="cuisines" />
            <datalist id="cuisines">
              {["Pakistani", "Indian", "Chinese", "Italian", "Continental", "Turkish", "Arabic", "Thai", "Mexican", "American"].map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className="label">Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input">
              {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Prep (min)</label>
            <input value={prep} onChange={(e) => setPrep(e.target.value)} type="number" min={0} inputMode="numeric" className="input" placeholder="15" />
          </div>
          <div>
            <label className="label">Cook (min)</label>
            <input value={cook} onChange={(e) => setCook(e.target.value)} type="number" min={0} inputMode="numeric" className="input" placeholder="45" />
          </div>
          <div>
            <label className="label">Kitne logon ke liye? *</label>
            <input value={servings} onChange={(e) => setServings(e.target.value)} type="number" min={1} max={500} inputMode="numeric" className="input font-bold" required />
          </div>
        </div>
      </Section>

      <Section title="Ingredients" hint="Quantity, unit and the ingredient. Add a note like “finely chopped” if needed.">
        <datalist id="units">{UNITS.filter(Boolean).map((u) => <option key={u} value={u} />)}</datalist>
        <div className="space-y-2.5">
          {ings.map((ing, i) => (
            <div key={i} className="rounded-2xl bg-blush-50/70 p-2.5 ring-1 ring-blush-100">
              <div className="flex items-center gap-2">
                <GripVertical className="hidden h-4 w-4 shrink-0 text-blush-300 sm:block" />
                <input value={ing.quantity} onChange={(e) => updIng(i, { quantity: e.target.value })} className="input w-20 px-3 text-center" placeholder="1 1/2" aria-label="Quantity" />
                <input value={ing.unit} onChange={(e) => updIng(i, { unit: e.target.value })} className="input w-24 px-3" placeholder="cup" list="units" aria-label="Unit" />
                <input value={ing.name} onChange={(e) => updIng(i, { name: e.target.value })} className="input min-w-0 flex-1 px-3" placeholder="Basmati rice" aria-label="Ingredient" />
              </div>
              <div className="mt-2 flex items-center gap-2 sm:pl-6">
                <input value={ing.note ?? ""} onChange={(e) => updIng(i, { note: e.target.value })} className="input flex-1 px-3 py-1.5 text-sm" placeholder="Note (optional) — e.g. soaked 30 min" aria-label="Note" />
                <button type="button" onClick={() => setIngs((l) => move(l, i, -1))} className="rounded-full p-1.5 text-blush-400 hover:bg-blush-100" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" onClick={() => setIngs((l) => move(l, i, 1))} className="rounded-full p-1.5 text-blush-400 hover:bg-blush-100" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" onClick={() => setIngs((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [emptyIng()]))} className="rounded-full p-1.5 text-blush-500 hover:bg-blush-100" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setIngs((l) => [...l, emptyIng()])} className="btn-soft"><Plus className="h-4 w-4" /> Add ingredient</button>
          <button type="button" onClick={() => setPasteOpen((o) => !o)} className="btn-outline"><ClipboardPaste className="h-4 w-4" /> Paste a list</button>
        </div>
        {pasteOpen && (
          <div className="mt-3 rounded-2xl bg-mauve-100/60 p-3">
            <p className="mb-2 text-sm text-mauve-700">One ingredient per line, e.g. <i>2 cups rice, soaked</i></p>
            <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)} className="input min-h-32 text-sm" placeholder={"1 kg chicken\n2 cups basmati rice, soaked\n3 tomatoes\n1 tsp salt"} />
            <button type="button" onClick={applyPaste} className="btn-primary mt-2">Add these</button>
          </div>
        )}
      </Section>

      <Section title="Steps" hint="Write the method step by step.">
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blush-400 to-blush-600 text-sm font-bold text-white">{i + 1}</span>
              <div className="flex-1">
                <textarea value={s} onChange={(e) => setSteps((l) => l.map((x, j) => (j === i ? e.target.value : x)))} className="input min-h-20" placeholder={i === 0 ? "Wash and soak the rice for 30 minutes…" : "Next…"} />
                <div className="mt-1 flex justify-end gap-1">
                  <button type="button" onClick={() => setSteps((l) => move(l, i, -1))} className="rounded-full p-1.5 text-blush-400 hover:bg-blush-100" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setSteps((l) => move(l, i, 1))} className="rounded-full p-1.5 text-blush-400 hover:bg-blush-100" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setSteps((l) => (l.length > 1 ? l.filter((_, j) => j !== i) : [""]))} className="rounded-full p-1.5 text-blush-500 hover:bg-blush-100" aria-label="Remove step"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => setSteps((l) => [...l, ""])} className="btn-soft mt-2"><Plus className="h-4 w-4" /> Add step</button>
      </Section>

      <Section title="Notes & extras">
        <label className="label">Notes / secret tips</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="input min-h-28" placeholder="e.g. Use less chilli for kids. Tastes even better the next day. Nani adds a pinch of kewra at the end…" />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Tags</label>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span key={t} className="chip">
                  #{t}
                  <button type="button" onClick={() => setTags((l) => l.filter((x) => x !== t))} aria-label={`Remove ${t}`}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <input
              value={tagDraft}
              onChange={(e) => setTagDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(); } }}
              onBlur={addTag}
              className="input mt-2"
              placeholder="eid, quick, kids… (press Enter)"
            />
          </div>
          <div>
            <label className="label">Source</label>
            <input value={source} onChange={(e) => setSource(e.target.value)} className="input" placeholder="Ammi, a cookbook, a YouTube link…" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-6">
          <div>
            <span className="label">Rating</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(rating === n ? 0 : n)} aria-label={`${n} stars`}>
                  <Star className={`h-7 w-7 ${n <= rating ? "fill-gold-300 text-gold-500" : "text-blush-200"}`} />
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setFav((f) => !f)} className={fav ? "btn-primary" : "btn-outline"}>
            <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} /> {fav ? "Favourite" : "Mark as favourite"}
          </button>
        </div>
      </Section>

      <div className="no-print sticky bottom-20 z-20 flex justify-end gap-3 sm:bottom-4">
        <button type="button" onClick={() => router.back()} className="btn-outline bg-white">Cancel</button>
        <button className="btn-primary px-8" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {recipe ? "Save changes" : "Save recipe"}
        </button>
      </div>
    </form>
  );
}
