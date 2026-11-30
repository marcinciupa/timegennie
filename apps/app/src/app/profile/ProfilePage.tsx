"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { AppFooter } from "@/components/AppFooter";
import { Crumbs } from "@/components/Crumbs";
import { Header } from "@/components/Header";
import { useGenerations } from "@/components/useGenerations";
import { COMPANY, SITE } from "@/lib/legal";
import { NICKNAME_MAX, NICKNAME_RULE, cleanNickname, initialOf } from "@/lib/nickname";
import { signOutAndForget } from "@/lib/personalStorage";
import { HOME_TAB } from "@/lib/home";

// Profile (#T1482): first how others see you on the pages you share (the one bold thing here), then the nickname and
// picture that make it, the emails we send, and the account. Each choice saves on its own; the header follows at once.

export interface ProfileInitial {
  email: string | null;
  firstName: string | null; // from Google, offered as a placeholder only
  nickname: string | null;
  useGooglePicture: boolean;
  showOnShares: boolean;
  googlePicture: string | null; // null: no Google picture on this account
  google: boolean;
  joined: string;
  connections: ConnectedApp[];
}

export interface ConnectedApp {
  clientId: string;
  name: string;
  host: string | null;
  lastUsed: string; // a date, already written out
}

type Saved = { nickname: string | null; useGooglePicture: boolean; showOnShares: boolean; avatar: string | null };
type Note = { text: string; bad?: boolean } | null;

async function save(change: Partial<Pick<Saved, "nickname" | "useGooglePicture" | "showOnShares">>): Promise<Saved | { error: string }> {
  try {
    const r = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
    const j = await r.json().catch(() => ({}));
    return r.ok ? (j as Saved) : { error: String(j.error ?? "That didn't save. Try again.") };
  } catch {
    return { error: "That didn't save. Check your connection and try again." };
  }
}

/** A picture over its letter: never empty while it loads, and a picture that fails leaves the letter. */
function Face({ letter, picture, className }: { letter: string; picture: string | null; className: string }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [picture]);
  return (
    <span aria-hidden="true" className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line-strong bg-raised font-semibold ${className}`}>
      {letter}
      {picture && !broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-muted">{term}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export function ProfilePage({ initial }: { initial: ProfileInitial }) {
  const { me, setMe } = useGenerations();
  const [nickname, setNickname] = useState(initial.nickname); // as saved
  const [draft, setDraft] = useState(initial.nickname ?? ""); // as typed
  const [useGoogle, setUseGoogle] = useState(initial.useGooglePicture);
  const [show, setShow] = useState(initial.showOnShares);
  const [busy, setBusy] = useState<string | null>(null);
  const [nickNote, setNickNote] = useState<Note>(null);
  const [note, setNote] = useState<Note>(null);
  const [apps, setApps] = useState(initial.connections);
  const [appNote, setAppNote] = useState<Note>(null);
  const id = { nick: useId(), nickHelp: useId(), show: useId() };

  const picture = useGoogle ? initial.googlePicture : null;
  const letter = initialOf(nickname || initial.email);

  const apply = (s: Saved) => {
    setNickname(s.nickname);
    setUseGoogle(s.useGooglePicture);
    setShow(s.showOnShares);
    if (me) setMe({ ...me, nickname: s.nickname, avatar: s.avatar });
  };

  async function saveNickname(e: React.FormEvent) {
    e.preventDefault();
    // The same check as the server, so a typo is caught here and never becomes a failed request.
    const c = cleanNickname(draft);
    if (!c.ok) return setNickNote({ text: c.error, bad: true });
    setBusy("nickname");
    const r = await save({ nickname: c.value });
    setBusy(null);
    if ("error" in r) return setNickNote({ text: r.error, bad: true });
    apply(r);
    setDraft(r.nickname ?? "");
    setNickNote({ text: !r.nickname ? "Removed. Your shared pages show no name." : r.showOnShares ? "Saved. Your shared pages show it now." : "Saved. Turn on showing it below to put it on your shared pages." });
  }

  async function setFlag(k: "useGooglePicture" | "showOnShares", v: boolean) {
    const set = k === "useGooglePicture" ? setUseGoogle : setShow;
    set(v);
    setBusy(k);
    const r = await save({ [k]: v });
    setBusy(null);
    if ("error" in r) {
      set(!v);
      return setNote({ text: r.error, bad: true });
    }
    apply(r);
    setNote({ text: "Saved." });
  }

  async function disconnect(app: ConnectedApp) {
    if (!window.confirm(`Disconnect ${app.name}? It stops being able to create on your account right away.`)) return;
    setBusy(`app:${app.clientId}`);
    const r = await fetch("/api/profile/connections", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId: app.clientId }) }).catch(() => null);
    setBusy(null);
    if (!r?.ok) return setAppNote({ text: "That didn't work. Try again.", bad: true });
    setApps((list) => list.filter((a) => a.clientId !== app.clientId));
    setAppNote({ text: `${app.name} is disconnected. To use it again, connect it again and press Allow.` });
  }

  async function signOutEverywhere() {
    if (!window.confirm("Sign out in every browser where you're signed in, this one too?")) return;
    setBusy("sign-out");
    const r = await fetch("/api/profile/sign-out", { method: "POST" }).catch(() => null);
    if (!r?.ok) {
      setBusy(null);
      return setNote({ text: "That didn't work. Try again.", bad: true });
    }
    await signOutAndForget({ callbackUrl: "/login" });
  }

  return (
    <>
      <Header me={me} onBuy={() => {}} />
      <main className="mx-auto max-w-[760px] px-4 pb-24 pt-5 sm:px-6">
        <Crumbs items={[HOME_TAB, { label: "Profile" }]} />
        <h1 className="mt-4 page-title">Profile</h1>
        <p className="mt-2 max-w-xl text-muted">How you appear on the pages you share, and your account.</p>

        <section aria-labelledby="profile-look" className="mt-8 rounded-3xl border border-line bg-panel p-5 sm:p-6">
          <h2 id="profile-look" className="text-lg font-semibold">
            Name and picture
          </h2>

          {/* What a stranger with your link sees, live as you change things below. */}
          <div className="profile-preview mt-4 rounded-2xl p-[1px]">
            <div className="rounded-[15px] bg-bg px-4 py-4 sm:px-5">
              <p className="text-[13px] text-muted">On pages you share</p>
              {nickname && show ? (
                <p className="mt-3 flex items-center gap-3">
                  <Face letter={letter} picture={picture} className="h-12 w-12 text-lg" />
                  <span className="min-w-0 truncate text-lg">
                    <span className="text-muted">Made by </span>
                    <span className="font-semibold">{nickname}</span>
                  </span>
                </p>
              ) : (
                <p className="mt-3 text-[15px] text-muted">{nickname ? "Your nickname and picture are hidden." : "No name yet. Pick a nickname to show who made it."}</p>
              )}
            </div>
          </div>

          <form onSubmit={saveNickname} className="mt-6">
            <label htmlFor={id.nick} className="text-sm font-medium">
              Nickname
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <div className="field min-w-0 flex-1 basis-56">
                <input
                  id={id.nick}
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setNickNote(null);
                  }}
                  maxLength={NICKNAME_MAX * 2}
                  placeholder={initial.firstName ?? "Your nickname"}
                  autoComplete="nickname"
                  spellCheck={false}
                  aria-describedby={id.nickHelp}
                  aria-invalid={nickNote?.bad || undefined}
                  className="w-full rounded-2xl bg-transparent px-4 py-2.5 text-[15px] outline-none"
                />
              </div>
              <button disabled={busy === "nickname"} className="btn-primary min-h-11 px-5 text-sm">
                {busy === "nickname" ? "Saving…" : "Save"}
              </button>
            </div>
            <p id={id.nickHelp} aria-live="polite" className={`mt-2 text-xs leading-relaxed ${nickNote?.bad ? "text-danger" : "text-faint"}`}>
              {nickNote?.text ?? `${NICKNAME_RULE} Empty shows no name.`}
            </p>
          </form>

          <div className="mt-6">
            <p className="text-sm font-medium">Picture</p>
            {initial.googlePicture ? (
              <div className="seg mt-2" role="group" aria-label="Picture">
                <button type="button" aria-pressed={useGoogle} disabled={busy === "useGooglePicture"} onClick={() => !useGoogle && setFlag("useGooglePicture", true)} className="flex items-center gap-2">
                  <Face letter={letter} picture={initial.googlePicture} className="h-6 w-6 text-[11px]" />
                  Google picture
                </button>
                <button type="button" aria-pressed={!useGoogle} disabled={busy === "useGooglePicture"} onClick={() => useGoogle && setFlag("useGooglePicture", false)} className="flex items-center gap-2">
                  <Face letter={letter} picture={null} className="h-6 w-6 text-[11px]" />
                  Letter
                </button>
              </div>
            ) : (
              <p className="mt-1 text-sm text-muted">Your letter shows. There is no Google picture on this account.</p>
            )}
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-bg/60 p-3">
            <label htmlFor={id.show} className="min-w-0 flex-1 cursor-pointer">
              <span className="block text-sm font-medium">Show my nickname and picture on pages I share</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted">Anyone who opens one of your links sees them, and so does everyone on the Exhibition for what you share as Public. Off, your shared pages show no name.</span>
            </label>
            <input
              id={id.show}
              type="checkbox"
              role="switch"
              checked={show}
              disabled={busy === "showOnShares"}
              onChange={(e) => setFlag("showOnShares", e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--color-cta)]"
            />
          </div>
          <p aria-live="polite" className={`mt-2 min-h-4 text-xs ${note?.bad ? "text-danger" : "text-faint"}`}>
            {note?.text}
          </p>
        </section>

        <section aria-labelledby="profile-emails" className="mt-4 rounded-3xl border border-line bg-panel p-5 sm:p-6">
          <h2 id="profile-emails" className="text-lg font-semibold">
            Emails
          </h2>
          <p className="mt-1 text-sm text-muted">We email {initial.email ?? "you"} only about these:</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-faint">
            <li>Sign-in links, when you ask for one</li>
            <li>A receipt and invoice for each purchase</li>
            <li>A reminder before credits you bought expire</li>
            <li>Your account, your public links, and reports you send us</li>
          </ul>
        </section>

        <section id="connected-apps" aria-labelledby="profile-apps" className="mt-4 scroll-mt-20 rounded-3xl border border-line bg-panel p-5 sm:p-6">
          <h2 id="profile-apps" className="text-lg font-semibold">
            Connected apps
          </h2>
          <p className="mt-1 text-sm text-muted">Chat apps you allowed to develop pictures on this account. They can't buy credits or change your account.</p>
          {apps.length ? (
            <ul className="mt-3 divide-y divide-line">
              {apps.map((a) => (
                <li key={a.clientId} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{a.name}</p>
                    <p className="mt-0.5 text-xs text-faint">
                      {a.host ? `${a.host}, ` : ""}last used around {a.lastUsed}
                    </p>
                  </div>
                  <button type="button" onClick={() => disconnect(a)} disabled={busy === `app:${a.clientId}`} className="btn-ghost px-4 py-2 text-sm">
                    {busy === `app:${a.clientId}` ? "Disconnecting…" : "Disconnect"}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">
              No app is connected.{" "}
              <a href={`${SITE}/mcp`} className="text-accent underline-offset-4 hover:underline">
                Use TimeGennie in Claude or ChatGPT
              </a>
            </p>
          )}
          <p aria-live="polite" className={`mt-2 min-h-4 text-xs ${appNote?.bad ? "text-danger" : "text-faint"}`}>
            {appNote?.text}
          </p>
        </section>

        <section aria-labelledby="profile-account" className="mt-4 rounded-3xl border border-line bg-panel p-5 sm:p-6">
          <h2 id="profile-account" className="text-lg font-semibold">
            Account
          </h2>
          <dl className="mt-2 divide-y divide-line text-sm">
            <Row term="Email">{initial.email ?? "None"}</Row>
            <Row term="Sign-in">{initial.google ? "Google, or a link sent to your email" : "A link sent to your email"}</Row>
            <Row term="Joined">{initial.joined}</Row>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/payments" className="btn-ghost px-4 py-2.5 text-sm">
              Payments and invoices
            </Link>
            <button type="button" onClick={signOutEverywhere} disabled={busy === "sign-out"} className="btn-ghost px-4 py-2.5 text-sm">
              {busy === "sign-out" ? "Signing out…" : "Sign out on all devices"}
            </button>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-faint">
            To download or delete your data, write to{" "}
            <a href={`mailto:${COMPANY.privacyEmail}`} className="text-muted underline decoration-white/30 underline-offset-4 hover:text-ink">
              {COMPANY.privacyEmail}
            </a>
            .
          </p>
        </section>
      </main>
      <AppFooter />
    </>
  );
}
