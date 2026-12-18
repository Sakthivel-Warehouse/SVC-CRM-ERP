import { Connect } from "../components/Connect";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Play,
  Eye,
  EyeOff,
  X,
  Menu,
  Users,
  CalendarDays,
  ChartNoAxesCombined,
  MessageCircle,
  LockKeyhole,
} from "lucide-react";
import Valley from "../components/Valley";
import "../styles/landing.css";
const slides = [
  [
    "Sales overview",
    "See how revenue compares with the last period and which deals need attention.",
    "overview",
  ],
  [
    "Lead management",
    "Keep client details, notes and conversations together. Convert a qualified lead into a deal.",
    "leads",
  ],
  [
    "Deal pipeline",
    "Move opportunities from the first conversation to a signed agreement.",
    "board",
  ],
  [
    "Calendar",
    "Plan calls, meetings and follow-ups alongside your daily tasks.",
    "calendar",
  ],
];
const faqs = [
  [
    "How do I access my workspace?",
    "Sign in with your registered email address. Local records stay on your computer.",
  ],
  [
    "What does it cost?",
    "This local edition has no subscription fee. Hosting and support are separate.",
  ],
  [
    "Where are records saved?",
    "Records and account details are stored in the configured MongoDB database. This installation runs on your computer. Export lists from the workspace to keep a CSV copy.",
  ],
  [
    "How do I get started?",
    "Create an account, open Quick create and add a lead. Select a saved lead to convert it to a deal.",
  ],
];
function Brand() {
  return (
    <a className="svcmark" href="/">
      <img src="/logo.png" alt="" />
      <div>
        SVC <span>CRM</span>
        <small>SiliconValley Corporation</small>
      </div>
    </a>
  );
}
const localHost = ["127.0.0.1", "localhost"].includes(location.hostname);
function enter(hash: string) {
  location.hash = hash;
  location.reload();
}
export default function Landing() {
  const [logo, setLogo] = useState("");
  const [processing, processingLogo] = useState(false);
  async function uploadLogo(file: File) {
    processingLogo(true);
    E("");
    try {
      if (
        file.size > 5000000 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      )
        throw Error();
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const ratio = Math.min(1, 192 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      canvas
        .getContext("2d")!
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      setLogo(canvas.toDataURL("image/webp", 0.9));
    } catch {
      setLogo("");
      E("Choose a valid PNG, JPG or WebP logo up to 5 MB.");
    } finally {
      processingLogo(false);
    }
  }
  const [login, L] = useState(location.search.includes("signin")),
    [visible, V] = useState(false),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [slide, S] = useState(0),
    [tour, T] = useState(location.search.includes("tour")),
    [menu, M] = useState(""),
    [mobile, N] = useState(false),
    [help, H] = useState(false),
    [playing, P] = useState(false);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        T(false);
        H(false);
        M("");
        N(false);
        P(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const i = setInterval(() => S((v) => (v + 1) % slides.length), 4000);
    return () => clearInterval(i);
  }, [playing]);
  function mode(v: boolean) {
    L(v);
    setLogo("");
    E("");
    M("");
    N(false);
    V(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(
      () =>
        document
          .querySelector<HTMLInputElement>(".join input")
          ?.focus({ preventScroll: true }),
      100,
    );
  }
  function preview(n: number) {
    S(n);
    T(true);
    M("");
    N(false);
    P(false);
  }
  const gallery = (
    <div className="gallery">
      <div className="slideButtons">
        {slides.map(([title], i) => (
          <button
            key={title}
            className={i === slide ? "active" : ""}
            onClick={() => {
              S(i);
              P(false);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="frame">
        <button
          aria-label="Previous feature"
          onClick={() => S((slide + 3) % 4)}
        >
          <ChevronLeft />
        </button>
        <img
          src={"/" + slides[slide][2] + ".png"}
          alt={slides[slide][0] + " in SVC CRM"}
        />
        <button aria-label="Next feature" onClick={() => S((slide + 1) % 4)}>
          <ChevronRight />
        </button>
      </div>
      <p>{slides[slide][1]}</p>
    </div>
  );
  return (
    <div
      className="site"
      onClick={() => {
        M("");
        N(false);
      }}
    >
      <div className="top">
        <div className="wrap">
          <Brand />
          <nav className={mobile ? "expanded" : ""}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                M(menu ? "" : "features");
              }}
            >
              Features <ChevronDown size={15} />
            </button>
            {menu && (
              <div className="drop">
                {slides.map(([title], i) => (
                  <button key={title} onClick={() => preview(i)}>
                    {title}
                  </button>
                ))}
              </div>
            )}
            <a href="#benefits">Why SVC</a>
            <button onClick={() => preview(0)}>Product tour</button>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQs</a>
          </nav>
          <div className="actions">
            <button onClick={() => mode(true)}>Sign in</button>
            <button className="cta" onClick={() => mode(false)}>
              Get started <ArrowRight />
            </button>
            <button
              className="hamb"
              aria-label="Navigation"
              onClick={(e) => {
                e.stopPropagation();
                N(!mobile);
              }}
            >
              <Menu />
            </button>
          </div>
        </div>
      </div>
      <div className="hero">
        <Valley />
        <div className="wrap">
          <div className="pitch">
            <h1>
              Less admin.
              <br />
              <span>More sales.</span>
            </h1>
            <p>
              Track leads, manage deals and stay on top of follow-ups with SVC
              CRM. Keep every client conversation and next step in one place.
            </p>
            <button
              className="watch"
              onClick={() => {
                preview(0);
                P(true);
              }}
            >
              <b>
                <Play fill="currentColor" size={16} />
              </b>{" "}
              Watch overview
            </button>
          </div>
          <form
            className="join"
            key={String(login)}
            onSubmit={async (e) => {
              e.preventDefault();
              if (processing) return;
              B(true);
              E("");
              try {
                const res = await fetch(
                  "/api/" + (login ? "login" : "register"),
                  {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...Object.fromEntries(new FormData(e.currentTarget)),
                      companyLogo: logo || undefined,
                    }),
                  },
                );
                if (!res.ok) {
                  E(
                    res.status >= 500
                      ? "Please retry in a moment."
                      : (await res.text()).slice(0, 120),
                  );
                  return;
                }
                localStorage.svcProfile = (await res.json()).name;
                enter("account");
              } catch {
                E("Unable to connect to SVC CRM.");
              } finally {
                B(false);
              }
            }}
          >
            <h2>{login ? "Welcome back" : "Get started for free"}</h2>
            <p>
              {login ? "New to SVC CRM?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => mode(!login)}>
                {login ? "Create account" : "Sign in"}
              </button>
            </p>
            {!login && (
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Your full name"
                  required
                  maxLength={80}
                />
              </label>
            )}
            <label>
              Company name
              <input
                name="companyName"
                autoComplete={login ? "off" : "organization"}
                required={!login}
                pattern={login ? undefined : ".*\\S.*"}
                maxLength={100}
                placeholder={
                  login
                    ? "Leave blank to keep saved name"
                    : "Enter your company name"
                }
              />
            </label>
            <div className="companyUpload">
              <label>
                Company logo <span>(optional)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={processing || busy}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) uploadLogo(file);
                  }}
                />
              </label>
              {logo && (
                <>
                  <img src={logo} alt="Company logo preview" />
                  <button type="button" onClick={() => setLogo("")}>
                    Clear
                  </button>
                </>
              )}
            </div>
            {login && (
              <small>
                Leave both fields blank to keep your current branding.
              </small>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
              />
            </label>
            <label>
              Password
              <div className="pass">
                <input
                  name="password"
                  autoComplete={login ? "current-password" : "new-password"}
                  type={visible ? "text" : "password"}
                  minLength={10}
                  maxLength={128}
                  required
                  placeholder={
                    login ? "Enter your password" : "At least 10 characters"
                  }
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => V(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            {!login && (
              <label>
                Phone number <span>(optional)</span>
                <input
                  name="phone"
                  autoComplete="tel"
                  type="tel"
                  placeholder="+91   98765 43210"
                  pattern="[+0-9 ()\-]{7,25}"
                />
              </label>
            )}
            {error && <div role="alert">{error}</div>}
            <button disabled={busy || processing} className="cta">
              {busy
                ? "Please wait…"
                : login
                  ? "Sign in"
                  : "Create free account"}{" "}
              <ArrowRight />
            </button>
            {login && localHost ? (
              <button
                type="button"
                className="local"
                onClick={() => enter("workspace")}
              >
                Open local workspace
              </button>
            ) : (
              <small>
                <LockKeyhole size={14} /> No credit card required
              </small>
            )}
          </form>
        </div>
      </div>
      <div className="blockSvc" id="features">
        <div className="kicker">INSIDE SVC CRM</div>
        <h2>Your sales workspace</h2>
        {!tour && gallery}
      </div>
      <div id="benefits" className="blockSvc">
        <h2>Grow with SVC CRM</h2>
        <div className="pillars">
          {[Users, ChartNoAxesCombined, CalendarDays].map((Icon, i) => (
            <div key={i}>
              <Icon size={54} />
              <h3>
                {["Know your clients", "See your pipeline", "Plan your day"][i]}
              </h3>
              <p>{slides[[1, 2, 3][i]][1]}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="blockSvc" id="pricing">
        <div className="kicker">LOCAL EDITION</div>
        <h2>Free to use on your computer</h2>
        <p>Manage your own workspace with no monthly subscription.</p>
        <button className="cta" onClick={() => mode(false)}>
          Get started <ArrowRight />
        </button>
      </div>
      <div className="blockSvc" id="faq">
        <h2>Frequently asked questions</h2>
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <div className="bottom">
        <Connect />
        <div className="wrap">
          <Brand />
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">Help & privacy</a>
          {localHost && (
            <button onClick={() => enter("workspace")}>
              Open local workspace
            </button>
          )}
          <small>© 2026 SiliconValley Corporation</small>
        </div>
      </div>
      <button className="chat" aria-label="SVC help" onClick={() => H(!help)}>
        {help ? <X /> : <MessageCircle />}
      </button>
      {help && (
        <div className="svcHelp">
          <h3>SVC CRM help</h3>
          <Connect />
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          {localHost && (
            <button onClick={() => enter("workspace")}>
              Open local workspace
            </button>
          )}
        </div>
      )}
      {tour && (
        <div
          className="tour"
          role="dialog"
          onClick={() => {
            T(false);
            P(false);
          }}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4">
              <Brand />
              <button className="ml-auto" onClick={() => P(!playing)}>
                {playing ? "Pause" : "Play overview"}
              </button>
              <button
                aria-label="Close tour"
                onClick={() => {
                  T(false);
                  P(false);
                }}
              >
                <X />
              </button>
            </div>
            {gallery}
          </div>
        </div>
      )}
    </div>
  );
}
