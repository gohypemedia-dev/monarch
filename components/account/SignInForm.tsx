"use client";

import { useState, type FormEvent } from "react";
import { Mail, Smartphone } from "lucide-react";
import type { AccountState } from "./useAccount";

type Channel = "phone" | "email";

const FIELD = "w-full h-12 rounded-[var(--radius-sm)] border border-[#d9d4cc] bg-white text-[15px] text-[#30241e] placeholder:text-[#a89a8c] focus:outline-none focus:border-[#B65A3C] focus:ring-1 focus:ring-[#B65A3C]";

export default function SignInForm({ account, onSignedIn }: { account: AccountState; onSignedIn: () => void }) {
  const [channel, setChannel] = useState<Channel>(account.channels.phone || !account.channels.email ? "phone" : "email");
  const [value, setValue] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"enter" | "verify">("enter");
  const [sentTo, setSentTo] = useState("");
  const [devCode, setDevCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!account.available) {
    return <p className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-5 shadow-[var(--shadow-card)] text-sm text-[#5d5148]">Sign-in isn&apos;t available yet. You can still order as a guest.</p>;
  }

  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, value }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't send a code.");
      setSentTo(data.sentTo);
      setDevCode(data.devCode ?? "");
      setCode("");
      setStep("verify");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "We couldn't send a code.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401 && /expired|new code/i.test(data.error ?? "")) setStep("enter");
        throw new Error(data.error || "That code didn't work.");
      }
      onSignedIn();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That code didn't work.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[var(--radius-lg)] bg-white border border-[#dedad3] p-5 shadow-[var(--shadow-card)] sm:p-7">
      {step === "enter" ? (
        <form onSubmit={sendCode} noValidate>
          <div className="inline-flex p-1 rounded-full bg-[#e7e4e0] mb-5" role="radiogroup" aria-label="Sign in with">
            {(["phone", "email"] as Channel[]).map(option => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={channel === option}
                disabled={!account.channels[option]}
                onClick={() => { setChannel(option); setValue(""); setError(""); }}
                className={`inline-flex items-center gap-2 px-4 h-9 rounded-full text-sm font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${channel === option ? "bg-white text-[#B65A3C] shadow-sm" : "text-[#5d5148]"}`}
              >
                {option === "phone" ? <Smartphone size={15} /> : <Mail size={15} />}
                {option === "phone" ? "Mobile number" : "Email"}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="block text-[13px] font-semibold text-[#30241e] mb-1.5">{channel === "phone" ? "Mobile number" : "Email address"}</span>
            <span className="relative block">
              {channel === "phone" && <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-[#75675d]">+91</span>}
              <input
                value={value}
                onChange={event => setValue(event.target.value)}
                type={channel === "phone" ? "tel" : "email"}
                inputMode={channel === "phone" ? "numeric" : "email"}
                autoComplete={channel === "phone" ? "tel-national" : "email"}
                placeholder={channel === "phone" ? "98765 43210" : "you@example.com"}
                className={`${FIELD} ${channel === "phone" ? "pl-14" : "px-4"} pr-4`}
                required
              />
            </span>
          </label>
          {error && <p role="alert" className="mt-3 text-sm text-[#b42318]">{error}</p>}
          <button type="submit" disabled={busy || !value.trim()} className="mt-5 w-full h-12 rounded-[var(--radius)] bg-[#B65A3C] hover:bg-[#8E432B] disabled:opacity-50 text-white text-[15px] font-semibold transition-colors cursor-pointer">
            {busy ? "Sending…" : "Send code"}
          </button>
          <p className="mt-3 text-xs text-[#75675d]">We send a one-time code, so there&apos;s no password to remember.</p>
        </form>
      ) : (
        <form onSubmit={verify} noValidate>
          <p className="text-sm text-[#5d5148]">Enter the 6-digit code we sent to <strong className="text-[#30241e]">{sentTo}</strong>.</p>
          {devCode && (
            <p className="mt-3 rounded-[var(--radius)] bg-[#f3f1ee] border border-[#fdfcfa] px-3 py-2 text-xs text-[#6b5216]">
              Development mode: no SMS or email service is connected, so your code is <strong className="tabular-nums">{devCode}</strong>.
            </p>
          )}
          <input
            value={code}
            onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="One-time code"
            placeholder="••••••"
            autoFocus
            className={`${FIELD} mt-4 px-4 text-center text-2xl tracking-[0.5em] tabular-nums lining-nums`}
          />
          {error && <p role="alert" className="mt-3 text-sm text-[#b42318]">{error}</p>}
          <button type="submit" disabled={busy || code.length !== 6} className="mt-5 w-full h-12 rounded-[var(--radius)] bg-[#B65A3C] hover:bg-[#8E432B] disabled:opacity-50 text-white text-[15px] font-semibold transition-colors cursor-pointer">
            {busy ? "Checking…" : "Sign in"}
          </button>
          <div className="mt-3 flex justify-between text-sm">
            <button type="button" onClick={() => { setStep("enter"); setError(""); }} className="text-[#75675d] hover:text-[#B65A3C] cursor-pointer">Change {channel === "phone" ? "number" : "email"}</button>
            <button type="button" onClick={() => sendCode()} disabled={busy} className="text-[#B65A3C] underline underline-offset-4 cursor-pointer">Resend code</button>
          </div>
        </form>
      )}
    </div>
  );
}
