import { useState } from "react";
import {
  Factory,
  HeartPulse,
  Landmark,
  Truck,
  Hotel,
  Store,
  HardHat,
  GraduationCap,
  Building2,
  Cloud,
  Workflow,
  Layers,
  ArrowRight,
  Check,
  Plus,
  Rocket,
} from "lucide-react";
import { sectors, validModule, type Setup } from "../../../shared/industry";
import { standardModules } from "../../../shared/industry";
export const sectorIcons: Record<string, typeof Factory> = {
  "Real Estate": Building2,
  "IT / SaaS": Cloud,
  Manufacturing: Factory,
  Construction: HardHat,
  Education: GraduationCap,
  Retail: Store,
  Healthcare: HeartPulse,
  "Financial Services": Landmark,
  Logistics: Truck,
  Hospitality: Hotel,
};
export function Launcher({
  current,
  launch,
  cancel,
  error,
  busy,
}: {
  current?: Setup;
  launch: (s: Setup) => void;
  cancel: () => void;
  error: string;
  busy: boolean;
}) {
  const [hidden, hide] = useState<string[]>([]);
  const [picking, pick] = useState(false),
    [industry, I] = useState(""),
    [selected, S] = useState<string[]>([]),
    [custom, C] = useState(current?.custom || []),
    [draft, D] = useState(""),
    [adding, A] = useState(false);
  function choose(t: string) {
    I(t);
    hide(current?.industry === t ? current.hidden || [] : []);
    window.scrollTo(0, 0);
    S(current?.industry === t ? current.modules : [...sectors[t]]);
  }
  const all = [...(sectors[industry] || []), ...custom];
  const valid =
    validModule(draft.trim()) &&
    ![...Object.values(sectors).flat(), ...custom].some(
      (t) => t.toLowerCase() === draft.trim().toLowerCase(),
    );
  return (
    <div className="launch">
      <div className="launchBrand">
        <img src="/logo.png" alt="" /> SVC CRM{" "}
        <small>SiliconValley Corporation</small>
      </div>
      <div className="launchInner">
        {!industry && picking ? (
          <>
            <h1>Choose your industry</h1>
            <p>SVC CRM will suggest modules for the way your team works.</p>
            <div className="sectorGrid">
              {Object.entries(sectorIcons).map(([t, Icon]) => (
                <button key={t} onClick={() => choose(t)}>
                  <Icon />
                  <span>
                    <strong>{t}</strong>
                    <small>{sectors[t].slice(0, 3).join(" · ")}</small>
                  </span>
                  <ArrowRight />
                </button>
              ))}
            </div>
            <button onClick={() => pick(false)}>← Back to CRM options</button>
          </>
        ) : !industry ? (
          <>
            <h1>How would you like to start?</h1>
            <p>
              Choose a workspace for your team. You can change this later
              without losing records.
            </p>
            <div className="paths">
              <button
                disabled={busy}
                onClick={() => launch({ industry: "", modules: [], custom })}
              >
                <small>Start immediately</small>
                <div className="visual">
                  <img src="/overview.png" alt="" />
                </div>
                <strong>Default CRM</strong>
                <p>
                  Start with sales, contacts, activities and projects. Create
                  records or import your existing data.
                </p>
                <b>
                  Open workspace <ArrowRight />
                </b>
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  pick(true);
                  window.scrollTo(0, 0);
                }}
              >
                <small>Guided setup</small>
                <div className="visual network">
                  <Workflow />
                  {[Cloud, Factory, Building2, GraduationCap].map((Icon, i) => (
                    <Icon key={i} />
                  ))}
                </div>
                <strong>Industry CRM</strong>
                <p>
                  Choose your industry, review the recommended modules and add
                  your own workflows.
                </p>
                <b>
                  Choose industry <ArrowRight />
                </b>
              </button>
            </div>
            <button onClick={cancel}>Back</button>
          </>
        ) : (
          <>
            <h1>{industry} CRM</h1>
            <p>
              Recommended for {industry}. Adjust your selection before
              launching.
            </p>
            <section>
              <h3>Industry modules · {selected.length} selected</h3>
              <p>
                Clear any modules you don’t need. Their records will stay saved.
              </p>
              <div>
                {all.map((t) => (
                  <button
                    key={t}
                    aria-pressed={selected.includes(t)}
                    onClick={() =>
                      S(
                        selected.includes(t)
                          ? selected.filter((x) => x !== t)
                          : [...selected, t],
                      )
                    }
                  >
                    {t}
                    <i>{selected.includes(t) && <Check size={15} />}</i>
                  </button>
                ))}
                {!adding ? (
                  <button
                    disabled={custom.length >= 80}
                    onClick={() => A(true)}
                  >
                    <Plus />
                    Add Module
                  </button>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (valid) {
                        C([...custom, draft.trim()]);
                        S([...selected, draft.trim()]);
                        D("");
                        A(false);
                      }
                    }}
                  >
                    <input
                      autoFocus
                      aria-label="Module name"
                      placeholder="Module name"
                      maxLength={48}
                      value={draft}
                      onChange={(e) => D(e.target.value)}
                    />
                    <button disabled={!valid}>Add</button>
                    {draft && !valid && (
                      <p>Use a unique name starting with a letter.</p>
                    )}
                  </form>
                )}
              </div>
            </section>
            <section>
              <h3>
                Standard modules · {standardModules.length - hidden.length}{" "}
                selected
              </h3>
              <p>
                Choose which modules appear in your workspace. Hidden records
                stay saved.
              </p>
              <div className="standardChoices">
                {standardModules.map((t) => (
                  <button
                    key={t}
                    aria-pressed={!hidden.includes(t)}
                    onClick={() =>
                      hide(
                        hidden.includes(t)
                          ? hidden.filter((x) => x !== t)
                          : [...hidden, t],
                      )
                    }
                  >
                    <Layers size={16} />
                    {t}
                    <i>{!hidden.includes(t) && <Check size={15} />}</i>
                  </button>
                ))}
              </div>
            </section>
            <div className="flex justify-end gap-5">
              <button
                onClick={() => {
                  I("");
                  window.scrollTo(0, 0);
                }}
              >
                Change industry
              </button>
              <button
                className="primary"
                disabled={busy || !selected.length}
                onClick={() =>
                  launch({ industry, modules: selected, custom, hidden })
                }
              >
                <Rocket />
                Launch My CRM
              </button>
            </div>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
}
