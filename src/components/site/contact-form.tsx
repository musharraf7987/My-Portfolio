"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Spinner as Loader2 } from "@/components/site/icons";
import { EASE_OUT, SPRING_LAYOUT } from "@/lib/ease";
import MagneticButton from "@/components/smoothui/magnetic-button";
import { playTileNote } from "@/lib/sound";
import { cn } from "@/lib/utils";

const INTERESTS = ["Web app", "Mobile app", "Design", "Something else"] as const;

type Status = "idle" | "sending" | "success" | "error";

const EMPTY = { firstName: "", lastName: "", email: "", interest: INTERESTS[0] as string, message: "" };

/** Wired to the existing /api/contact (Resend) route. */
export function ContactForm({ className, tone = "default" }: { className?: string; tone?: "default" | "glass" }) {
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const reduce = useReducedMotion();
  const uid = useId();

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
  const errors = {
    firstName: !data.firstName.trim() ? "Tell me what to call you." : "",
    email: !data.email ? "I'll need an email to reply." : !emailOk ? "That email looks off." : "",
    message: data.message.trim().length < 10 ? "A sentence or two about the project, please." : "",
  };
  const valid = !errors.firstName && !errors.email && !errors.message;

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData((d) => ({ ...d, [name]: value }));
    if (status === "error") setStatus("idle");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ firstName: true, email: true, message: true });
    if (!valid) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.error) throw new Error("send failed");
      setStatus("success");
      playTileNote(660, 0.07);
      setData(EMPTY);
      setTouched({});
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className={cn("relative", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.96, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="flex min-h-[26rem] flex-col items-start justify-center gap-5"
            role="status"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.1 }}
              className="grid size-14 place-items-center rounded-full bg-brand text-background"
            >
              <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
            </motion.span>
            <h3 className="text-fluid-xl font-medium tracking-tight">Message received.</h3>
            <p className="max-w-sm text-muted-foreground">
              Thanks for reaching out. I read every message and usually reply within a day or two.
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="text-sm underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Send another
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="grid gap-x-6 gap-y-7 sm:grid-cols-2"
            aria-describedby={`${uid}-status`}
          >
            <Field
              id={`${uid}-first`}
              label="First name"
              name="firstName"
              autoComplete="given-name"
              value={data.firstName}
              onChange={onChange}
              onBlur={() => setTouched((t) => ({ ...t, firstName: true }))}
              error={touched.firstName ? errors.firstName : ""}
              tone={tone}
            />
            <Field
              id={`${uid}-last`}
              label="Last name"
              name="lastName"
              autoComplete="family-name"
              optional
              value={data.lastName}
              onChange={onChange}
              tone={tone}
            />
            <Field
              id={`${uid}-email`}
              className="sm:col-span-2"
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={data.email}
              onChange={onChange}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              error={touched.email ? errors.email : ""}
              tone={tone}
            />

            <fieldset className="sm:col-span-2">
              <legend className="mb-3 text-sm text-muted-foreground">What are we building?</legend>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((option) => {
                  const checked = data.interest === option;
                  return (
                    <label
                      key={option}
                      className={cn(
                        "relative isolate cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand",
                        checked
                          ? "border-transparent text-background"
                          : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                      )}
                    >
                      <input
                        type="radio"
                        name="interest"
                        value={option}
                        checked={checked}
                        onChange={() => setData((d) => ({ ...d, interest: option }))}
                        className="sr-only"
                      />
                      {checked && (
                        <motion.span
                          layoutId={`${uid}-interest`}
                          transition={SPRING_LAYOUT}
                          className="absolute inset-0 -z-10 rounded-full bg-foreground"
                        />
                      )}
                      {option}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <Field
              id={`${uid}-message`}
              className="sm:col-span-2"
              label="Project details"
              name="message"
              multiline
              value={data.message}
              onChange={onChange}
              onBlur={() => setTouched((t) => ({ ...t, message: true }))}
              error={touched.message ? errors.message : ""}
              tone={tone}
            />

            <div className="flex flex-col-reverse items-start gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <p id={`${uid}-status`} aria-live="polite" className="min-h-5 text-sm">
                {status === "error" && (
                  <span className="text-destructive">
                    Couldn&apos;t send that. Try again, or email me directly.
                  </span>
                )}
              </p>
              <MagneticButton
                type="submit"
                disabled={status === "sending"}
                strength={0.3}
                className="group h-12 gap-3 rounded-full bg-foreground pl-6 pr-2 text-sm font-medium text-background hover:bg-foreground/90"
              >
                <span>{status === "sending" ? "Sending…" : "Send message"}</span>
                <span className="grid size-8 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 ease-out group-hover:rotate-45">
                  {status === "sending" ? (
                    <Loader2 className="size-4" aria-hidden="true" />
                  ) : (
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  )}
                </span>
              </MagneticButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

type FieldProps = {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur?: () => void;
  error?: string;
  type?: string;
  multiline?: boolean;
  optional?: boolean;
  autoComplete?: string;
  inputMode?: "email" | "text";
  className?: string;
  tone?: "default" | "glass";
};

function Field({
  id,
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  multiline,
  optional,
  autoComplete,
  inputMode,
  className,
}: FieldProps) {
  const shared = {
    id,
    name,
    value,
    onChange,
    onBlur,
    autoComplete,
    placeholder: " ",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : undefined,
    required: !optional,
    className:
      "peer block w-full resize-none border-0 border-b bg-transparent px-0 pb-2.5 pt-6 text-base text-foreground outline-none transition-colors duration-300 placeholder:text-transparent focus:border-foreground aria-invalid:border-destructive " +
      (multiline ? "min-h-32" : ""),
  };
  return (
    <div className={cn("relative", className)}>
      {multiline ? (
        <textarea {...shared} rows={4} suppressHydrationWarning />
      ) : (
        // suppressHydrationWarning: email-blocker extensions inject
        // data-temp-mail-org / background styles before React hydrates.
        <input
          {...shared}
          type={type}
          inputMode={inputMode}
          suppressHydrationWarning
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-6 origin-left text-base text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:-translate-y-5 peer-focus:scale-[0.8] peer-[:not(:placeholder-shown)]:-translate-y-5 peer-[:not(:placeholder-shown)]:scale-[0.8]"
      >
        {label}
        {optional && <span className="ml-1 opacity-60">(optional)</span>}
      </label>
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:scale-x-100"
      />
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-err`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="absolute -bottom-6 left-0 text-xs text-destructive"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
