import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "daily_glow_checklist_v1";

const CHECKLIST = [
  { id: "ginko", label: "Take Ginko Biloba", hint: "Brain boost" },
  { id: "omega3", label: "Take Omega3", hint: "Heart & glow" },
  { id: "vitd", label: "Take Vitamin D.", hint: "Mood & bones" },
  { id: "multi", label: "Take Multivitamins", hint: "Daily support" },
  { id: "teeth", label: "Brush your teeth.", hint: "Fresh + confident" },
];

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function safeParse(json) {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? safeParse(raw) : null;
  const tk = todayKey();
  if (!parsed || parsed.dateKey !== tk || typeof parsed.checked !== "object") {
    return { dateKey: tk, checked: {} };
  }
  return parsed;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clamp(n, a, b) {
  return Math.min(b, Math.max(a, n));
}

function HeartSparkleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21s-7.5-4.62-9.43-9.03C1.02 8.28 3.2 5.5 6.2 5.5c1.6 0 3.07.78 3.97 2.02C11.06 6.28 12.53 5.5 14.13 5.5c3 0 5.18 2.78 3.63 6.47C19.5 16.38 12 21 12 21Z"
        fill="rgba(255, 242, 255, 0.88)"
        opacity="0.9"
      />
      <path
        d="M19.2 3.2l.5 1.7 1.7.5-1.7.5-.5 1.7-.5-1.7-1.7-.5 1.7-.5.5-1.7ZM20.7 9l.35 1.2 1.2.35-1.2.35-.35 1.2-.35-1.2-1.2-.35 1.2-.35.35-1.2Z"
        fill="rgba(255, 212, 138, 0.92)"
      />
    </svg>
  );
}

function ConfettiBurst({ active, seed }) {
  const [pieces, setPieces] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!active) {
      setPieces([]);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }

    const colors = [
      "#ff4fd8",
      "#b693ff",
      "#79ffd3",
      "#ffd48a",
      "#ff79b6",
      "#ffb3d9",
    ];
    const count = 110;
    const now = Date.now();

    const next = Array.from({ length: count }).map((_, i) => {
      const left = Math.random() * 100;
      const x = (Math.random() - 0.5) * 140;
      const dx = (Math.random() - 0.5) * 280;
      const r = Math.random() * 360;
      const delay = Math.random() * 260;
      const dur = 1500 + Math.random() * 1000;
      const w = 8 + Math.random() * 10;
      const h = 10 + Math.random() * 18;
      const opacity = 0.85 + Math.random() * 0.15;
      const bg = colors[Math.floor(Math.random() * colors.length)];
      return {
        id: `${seed}-${now}-${i}`,
        left,
        x,
        dx,
        r,
        delay,
        dur,
        w,
        h,
        opacity,
        bg,
      };
    });

    setPieces(next);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPieces([]), 3200);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [active, seed]);

  return (
    <div className="confettiLayer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti"
          style={{
            left: `${p.left}%`,
            background: p.bg,
            opacity: p.opacity,
            width: `${p.w}px`,
            height: `${p.h}px`,
            animationDuration: `${p.dur}ms`,
            animationDelay: `${p.delay}ms`,
            "--x": `${p.x}px`,
            "--dx": `${p.dx}px`,
            "--r": `${p.r}deg`,
          }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [store, setStore] = useState(() => loadState());
  const [celebrateOpen, setCelebrateOpen] = useState(false);
  const [celebrateSeed, setCelebrateSeed] = useState(1);

  const checkedMap = store.checked || {};
  const total = CHECKLIST.length;
  const done = CHECKLIST.reduce(
    (acc, item) => acc + (checkedMap[item.id] ? 1 : 0),
    0
  );
  const progress = total ? clamp(Math.round((done / total) * 100), 0, 100) : 0;
  const allDone = done === total;

  useEffect(() => {
    // Daily reset if the tab stays open overnight.
    const id = window.setInterval(() => {
      const tk = todayKey();
      setStore((prev) =>
        prev.dateKey === tk ? prev : { dateKey: tk, checked: {} }
      );
    }, 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    saveState(store);
  }, [store]);

  useEffect(() => {
    if (allDone && !celebrateOpen) {
      setCelebrateOpen(true);
      setCelebrateSeed((s) => s + 1);
    }
  }, [allDone, celebrateOpen]);

  useEffect(() => {
    function onKeyDown(e) {
      if (!celebrateOpen) return;
      if (e.key === "Escape") setCelebrateOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [celebrateOpen]);

  function toggle(id) {
    setStore((prev) => {
      const nextChecked = { ...(prev.checked || {}) };
      nextChecked[id] = !nextChecked[id];
      return { ...prev, checked: nextChecked };
    });
  }

  function resetToday() {
    const tk = todayKey();
    setStore({ dateKey: tk, checked: {} });
    setCelebrateOpen(false);
  }

  const dateLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }, [store.dateKey]);

  const statusPill = allDone
    ? { dot: "ok", title: "Complete", text: "All done" }
    : { dot: "warn", title: "In progress", text: `${done}/${total}` };

  return (
    <>
      <div className="noise" />
      <main className="app">
        <div className="shell">
          <section className="panel left">
            <div className="brand">
              <span className="brandDot" />
              <span>Daily Glow Checklist</span>
            </div>

            <h1 className="title">Before you end the day…</h1>
            <p className="subtitle">
              A soft, sparkly routine that keeps you consistent. Check
              everything off and we’ll celebrate your win.
            </p>

            <div className="pillRow">
              <div className="pill">
                <span className={`pillDot ${statusPill.dot}`} />
                <strong>{statusPill.title}</strong>
                <span>{statusPill.text}</span>
              </div>
              <div className="pill">
                <span className="pillDot ok" />
                <strong>Today</strong>
                <span>{dateLabel}</span>
              </div>
              <div className="pill">
                <span className="pillDot" />
                <strong>Stays saved</strong>
                <span>on this device</span>
              </div>
            </div>

            <div className="row">
              <div className="rowLeft">
                <button
                  className="btn btnPrimary"
                  type="button"
                  onClick={() => setCelebrateOpen(allDone)}
                >
                  {allDone ? "View celebration" : "Keep going"}
                </button>
                <button className="btn" type="button" onClick={resetToday}>
                  Reset today
                </button>
              </div>
              <span className="srOnly">Checklist</span>
            </div>

            <div className="list" role="list">
              {CHECKLIST.map((item) => {
                const completed = !!checkedMap[item.id];
                return (
                  <div
                    key={item.id}
                    className={`item${completed ? " completed" : ""}`}
                    role="listitem"
                  >
                    <button
                      type="button"
                      className="itemMain"
                      onClick={() => toggle(item.id)}
                      aria-pressed={completed}
                      aria-label={`${completed ? "Uncheck" : "Check"}: ${
                        item.label
                      }`}
                      style={{
                        all: "unset",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        minWidth: 0,
                        flex: 1,
                      }}
                    >
                      <span className="check" aria-hidden="true">
                        <span className="checkInner" />
                      </span>
                      <span className="labelWrap">
                        <div className="label">{item.label}</div>
                        <div className="meta">{item.hint}</div>
                      </span>
                    </button>

                    <button
                      className="btn"
                      type="button"
                      onClick={() => toggle(item.id)}
                    >
                      {completed ? "Undo" : "Done"}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="footer">
              <div>
                Tip: press <span className="kbd">Esc</span> to close celebration
              </div>
              <div>{progress}%</div>
            </div>
          </section>

          <aside className="panel right">
            <div className="progressCard">
              <div className="progressTop">
                <div>
                  <div className="big">
                    {allDone ? "Glowing." : "You’ve got this."}
                  </div>
                  <div className="small">
                    {allDone
                      ? "Everything’s checked. That’s a full win."
                      : "Small steps. Big consistency."}
                  </div>
                </div>
                <div className="small">
                  <strong style={{ color: "rgba(247,242,255,.92)" }}>
                    {done}
                  </strong>{" "}
                  / {total} done
                </div>
              </div>
              <div className="bar">
                <div className="barFill" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="tipCard">
              <div className="spark" aria-hidden="true">
                <HeartSparkleIcon />
              </div>
              <div>
                <div className="tipTitle">Soft routine, strong results</div>
                <p className="tipText">
                  When you finish, take a second to enjoy it. Consistency is
                  self-care—and you’re doing it.
                </p>
              </div>
            </div>

            <div className="tipCard">
              <div className="spark" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2l1.6 5.2L19 9l-5.4 1.8L12 16l-1.6-5.2L5 9l5.4-1.8L12 2Z"
                    fill="rgba(255, 242, 255, 0.9)"
                  />
                </svg>
              </div>
              <div>
                <div className="tipTitle">Daily reset</div>
                <p className="tipText">
                  The checklist automatically resets each day, but your progress
                  stays saved if you refresh.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {celebrateOpen && (
        <div
          className="overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Celebration"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCelebrateOpen(false);
          }}
        >
          <ConfettiBurst active seed={celebrateSeed} />

          <div className="modal">
            <div className="modalInner">
              <div>
                <div className="badge">✨ Checklist complete</div>
                <h2 className="modalTitle">You did it, gorgeous.</h2>
                <p className="modalText">
                  Your day is wrapped up, your future self is grateful, and your
                  glow is earned. Take the win.
                </p>

                <div className="rowLeft">
                  <button
                    className="btn btnPrimary"
                    type="button"
                    onClick={() => setCelebrateSeed((s) => s + 1)}
                  >
                    Celebrate again
                  </button>
                  <button className="btn" type="button" onClick={resetToday}>
                    Cancel
                  </button>
                </div>
              </div>

              <div className="art" aria-hidden="true">
                <div className="shine" />
                <div className="orb o1" />
                <div className="orb o2" />
                <div className="orb o3" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
