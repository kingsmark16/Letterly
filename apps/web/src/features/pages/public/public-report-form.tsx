"use client";

import {
  pageReportReasonSchema,
  publicReportRequestSchema,
} from "@letterly/contracts/reports";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { submitPublicReport } from "../api/public-actions";
import { type WebApiError } from "../../../lib/api/errors";

interface PublicReportFormProps {
  slug: string;
  tone?: "default" | "moonlit" | "eucalyptus" | "sage" | "amber";
}

const reasons = [
  ["INAPPROPRIATE_CONTENT", "Inappropriate content"],
  ["HARASSMENT", "Harassment"],
  ["SPAM", "Spam"],
  ["PERSONAL_INFORMATION", "Personal information"],
  ["OTHER", "Other"],
] as const;

function reportErrorMessage(error: WebApiError): string {
  if (error.code === "RATE_LIMITED" || error.statusCode === 429) {
    const retryAfter =
      error.details && "retryAfterSeconds" in error.details
        ? error.details.retryAfterSeconds
        : undefined;
    return retryAfter
      ? `Reports are limited for now. Please try again in about ${retryAfter} seconds.`
      : "Reports are limited for now. Please try again shortly.";
  }

  if (
    error.code === "PAGE_NOT_FOUND" ||
    error.code === "SERVICE_UNAVAILABLE" ||
    error.code === "RATE_LIMIT_STORE_UNAVAILABLE" ||
    error.code === "RATE_LIMIT_UNAVAILABLE"
  ) {
    return "This page is not accepting reports right now. You can try again later.";
  }

  return error.message || "We could not send your report. Please try again.";
}

export function PublicReportForm({
  slug,
  tone = "default",
}: PublicReportFormProps): React.JSX.Element {
  const messageId = useId();
  const errorId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "accepted" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }

    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  function closeDialog(): void {
    setIsOpen(false);
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    const parsed = publicReportRequestSchema.safeParse({
      reason: pageReportReasonSchema.safeParse(reason).success
        ? reason
        : undefined,
      message: message.trim() || undefined,
    });
    if (!parsed.success) {
      setStatus("error");
      setErrorMessage("Choose a reason before sending your report.");
      return;
    }
    setStatus("submitting");
    setErrorMessage(null);
    try {
      await submitPublicReport(slug, parsed.data);
      setStatus("accepted");
    } catch (caught: unknown) {
      const error = caught as WebApiError;
      setStatus("error");
      setErrorMessage(reportErrorMessage(error));
    }
  }

  const isMoonlit = tone === "moonlit";
  const isEucalyptus = tone === "eucalyptus";
  const isSage = tone === "sage";
  const isAmber = tone === "amber";

  return (
    <footer
      className={`mx-auto w-full max-w-2xl border-t px-1 py-2 sm:px-5 sm:py-3 ${
        isAmber
          ? "border-[#bca06c]"
          : isSage
            ? "border-[#9bb3a4]"
            : isEucalyptus
              ? "border-teal-200/25"
              : isMoonlit
                ? "border-slate-300/25"
                : "border-border/70"
      }`}
    >
      <nav
        aria-label="Letter links"
        className="flex flex-wrap items-center justify-center gap-x-0.5 whitespace-nowrap sm:gap-x-1.5"
      >
        <Link
          className={
            isAmber
              ? "inline-flex min-h-11 shrink-0 items-center font-display text-base font-semibold tracking-tight text-[#23170b] transition-colors hover:text-[#784b11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
              : isSage
                ? "inline-flex min-h-11 shrink-0 items-center font-display text-base font-semibold tracking-tight text-[#192e25] transition-colors hover:text-[#2b5342] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                : isEucalyptus
                  ? "inline-flex min-h-11 shrink-0 items-center font-display text-base font-semibold tracking-tight text-teal-50 transition-colors hover:text-teal-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
                  : isMoonlit
                    ? "inline-flex min-h-11 shrink-0 items-center font-display text-base font-semibold tracking-tight text-slate-50 transition-colors hover:text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    : "inline-flex min-h-11 shrink-0 items-center font-display text-base font-semibold tracking-tight text-ink transition-colors hover:text-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
          }
          href="/"
          aria-label="Letterly home"
        >
          Letterly
        </Link>
        <span
          aria-hidden="true"
          className={
            isAmber
              ? "shrink-0 text-[#a38458]"
              : isSage
                ? "shrink-0 text-[#6e8a7b]"
                : isEucalyptus
                  ? "shrink-0 text-teal-200/60"
                  : isMoonlit
                    ? "shrink-0 text-slate-400/70"
                    : "shrink-0 text-border"
          }
        >
          /
        </span>
        <Link
          className={
            isAmber
              ? "inline-flex min-h-11 shrink-0 items-center text-label font-semibold text-[#784b11] underline decoration-[#b6802e] underline-offset-4 transition-colors hover:text-[#23170b] hover:decoration-[#23170b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
              : isSage
                ? "inline-flex min-h-11 shrink-0 items-center text-label font-semibold text-[#2b5342] underline decoration-[#58816c] underline-offset-4 transition-colors hover:text-[#192e25] hover:decoration-[#192e25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                : isEucalyptus
                  ? "inline-flex min-h-11 shrink-0 items-center text-label font-semibold text-teal-200 underline decoration-teal-300/80 underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
                  : isMoonlit
                    ? "inline-flex min-h-11 shrink-0 items-center text-label font-semibold text-sky-200 underline decoration-sky-300/80 underline-offset-4 transition-colors hover:text-white hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    : "inline-flex min-h-11 shrink-0 items-center text-label font-semibold text-wine underline decoration-rose underline-offset-4 transition-colors hover:text-wine-hover hover:decoration-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
          }
          href="/templates"
        >
          Create your own letter
        </Link>
        <span
          aria-hidden="true"
          className={
            isAmber
              ? "shrink-0 text-[#a38458]"
              : isSage
                ? "shrink-0 text-[#6e8a7b]"
                : isEucalyptus
                  ? "shrink-0 text-teal-200/60"
                  : isMoonlit
                    ? "shrink-0 text-slate-400/70"
                    : "shrink-0 text-border"
          }
        >
          /
        </span>

        <a
          ref={triggerRef}
          className={
            isAmber
              ? "inline-flex min-h-11 shrink-0 items-center gap-1 px-0.5 text-label font-semibold text-[#523b24] underline decoration-[#bca06c] underline-offset-4 transition-colors hover:text-[#23170b] hover:decoration-[#784b11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
              : isSage
                ? "inline-flex min-h-11 shrink-0 items-center gap-1 px-0.5 text-label font-semibold text-[#3a5247] underline decoration-[#9bb3a4] underline-offset-4 transition-colors hover:text-[#192e25] hover:decoration-[#2b5342] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                : isEucalyptus
                  ? "inline-flex min-h-11 shrink-0 items-center gap-1 px-0.5 text-label font-semibold text-slate-300 underline decoration-teal-200/60 underline-offset-4 transition-colors hover:text-teal-200 hover:decoration-teal-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
                  : isMoonlit
                    ? "inline-flex min-h-11 shrink-0 items-center gap-1 px-0.5 text-label font-semibold text-slate-300 underline decoration-slate-400/70 underline-offset-4 transition-colors hover:text-sky-200 hover:decoration-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                    : "inline-flex min-h-11 shrink-0 items-center gap-1 px-0.5 text-label font-semibold text-ink-muted underline decoration-border underline-offset-4 transition-colors hover:text-wine hover:decoration-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
          }
          href="#report-letter"
          aria-haspopup="dialog"
          aria-controls="report-letter"
          onClick={(event) => {
            event.preventDefault();
            setIsOpen(true);
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-3.5 fill-none stroke-current"
            strokeWidth="1.8"
          >
            <path
              d="M5 21V4.5m0 0c4-3 8 3 14 0v9c-6 3-10-3-14 0"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Report this letter
        </a>
      </nav>

      <dialog
        ref={dialogRef}
        id="report-letter"
        className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-large border p-0 shadow-medium backdrop:bg-backdrop ${
          isAmber
            ? "border-[#bca06c] bg-[#fffdfa] text-[#23170b]"
            : isSage
              ? "border-[#9bb3a4] bg-[#fdfcfa] text-[#192e25]"
              : isEucalyptus
                ? "border-[#a7d1ca] bg-[#f7fbfa] text-[#0b2220]"
                : "border-border bg-surface text-ink"
        }`}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClose={() => {
          setIsOpen(false);
          triggerRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
      >
        <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p
                className={`text-label font-bold uppercase tracking-[0.14em] ${
                  isAmber
                    ? "text-[#784b11]"
                    : isSage
                      ? "text-[#2b5342]"
                      : isEucalyptus
                        ? "text-[#115e59]"
                        : "text-wine"
                }`}
              >
                Safety
              </p>
              <h2
                id={titleId}
                className="mt-2 font-display text-3xl font-semibold tracking-tight"
              >
                {status === "accepted"
                  ? "Thank you for helping keep Letterly safe."
                  : "Report this page"}
              </h2>
            </div>
            <button
              ref={closeButtonRef}
              className={`inline-flex size-11 shrink-0 items-center justify-center rounded-round border transition-colors ${
                isAmber
                  ? "border-[#bca06c] bg-[#f7eedb] text-[#23170b] hover:border-[#784b11] hover:text-[#784b11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
                  : isSage
                    ? "border-[#9bb3a4] bg-[#ebf2ed] text-[#192e25] hover:border-[#2b5342] hover:text-[#2b5342] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                    : isEucalyptus
                      ? "border-[#a7d1ca] bg-[#ecf6f4] text-[#0b2220] hover:border-[#0f766e] hover:text-[#115e59] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                      : "border-border bg-surface-muted text-ink hover:border-wine hover:text-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
              }`}
              type="button"
              aria-label="Close report dialog"
              onClick={closeDialog}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5 fill-none stroke-current"
                strokeWidth="1.8"
              >
                <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {status === "accepted" ? (
            <div className="mt-5" aria-live="polite">
              <p
                id={descriptionId}
                className={`text-body leading-relaxed ${
                  isAmber
                    ? "text-[#523b24]"
                    : isSage
                      ? "text-[#3a5247]"
                      : isEucalyptus
                        ? "text-[#284b47]"
                        : "text-ink-muted"
                }`}
              >
                We will review the report without exposing your identity.
              </p>
              <button
                className={`mt-7 min-h-11 rounded-medium px-5 py-3 text-small font-bold ${
                  isAmber
                    ? "bg-[#24180d] text-[#fffdfa] hover:bg-[#784b11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
                    : isSage
                      ? "bg-[#21392e] text-[#faf8f4] hover:bg-[#2b5342] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                      : isEucalyptus
                        ? "bg-[#0f4f4a] text-[#f0fdfa] hover:bg-[#115e59] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                        : "bg-wine text-surface hover:bg-wine-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
                }`}
                type="button"
                onClick={closeDialog}
              >
                Close
              </button>
            </div>
          ) : (
            <>
              <p
                id={descriptionId}
                className={`mt-3 max-w-2xl text-body leading-relaxed ${
                  isAmber
                    ? "text-[#523b24]"
                    : isSage
                      ? "text-[#3a5247]"
                      : isEucalyptus
                        ? "text-[#284b47]"
                        : "text-ink-muted"
                }`}
              >
                Share only what is needed. Your report is private.
              </p>
              <form
                className="mt-7 space-y-6"
                onSubmit={(event) => void submit(event)}
                noValidate
              >
                <fieldset
                  className="space-y-3"
                  aria-describedby={errorMessage ? errorId : undefined}
                  aria-invalid={errorMessage ? "true" : undefined}
                >
                  <legend
                    className={`text-body font-semibold ${
                      isAmber
                        ? "text-[#23170b]"
                        : isSage
                          ? "text-[#192e25]"
                          : isEucalyptus
                            ? "text-[#0b2220]"
                            : "text-ink"
                    }`}
                  >
                    What is wrong with this page?
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {reasons.map(([value, label]) => (
                      <label
                        key={value}
                        className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-medium border px-4 py-3 text-small ${
                          isAmber
                            ? "border-[#dccaa8] bg-[#f7eedb] text-[#23170b] hover:border-[#784b11]"
                            : isSage
                              ? "border-[#ced9d1] bg-[#ebf2ed] text-[#192e25] hover:border-[#2b5342]"
                              : isEucalyptus
                                ? "border-[#a7d1ca] bg-[#ecf6f4] text-[#0b2220] hover:border-[#0f766e]"
                                : "border-border bg-surface-muted text-ink hover:border-wine"
                        }`}
                      >
                        <input
                          className={
                            isAmber
                              ? "size-4 accent-[#784b11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
                              : isSage
                                ? "size-4 accent-[#2b5342] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                                : isEucalyptus
                                  ? "size-4 accent-[#0f766e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                                  : "size-4 accent-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
                          }
                          type="radio"
                          name="report-reason"
                          value={value}
                          checked={reason === value}
                          onChange={(event) => {
                            setReason(event.target.value);
                            setStatus("idle");
                          }}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="space-y-2">
                  <label
                    className={`text-body font-semibold ${
                      isAmber
                        ? "text-[#23170b]"
                        : isSage
                          ? "text-[#192e25]"
                          : isEucalyptus
                            ? "text-[#0b2220]"
                            : "text-ink"
                    }`}
                    htmlFor={messageId}
                  >
                    Additional details{" "}
                    <span
                      className={`font-normal ${
                        isAmber
                          ? "text-[#523b24]"
                          : isSage
                            ? "text-[#3a5247]"
                            : isEucalyptus
                              ? "text-[#284b47]"
                              : "text-ink-muted"
                      }`}
                    >
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id={messageId}
                    className={`min-h-28 w-full rounded-medium border px-4 py-3 text-body outline-none focus:ring-2 ${
                      isAmber
                        ? "border-[#dccaa8] bg-[#fbf7ef] text-[#23170b] focus:border-[#784b11] focus:ring-[#dccaa8]"
                        : isSage
                          ? "border-[#ced9d1] bg-[#f4f7f5] text-[#192e25] focus:border-[#2b5342] focus:ring-[#ced9d1]"
                          : isEucalyptus
                            ? "border-[#a7d1ca] bg-[#ecf6f4] text-[#0b2220] focus:border-[#0f766e] focus:ring-[#99f6e4]"
                            : "border-border bg-surface-muted text-ink focus:border-wine focus:ring-rose"
                    }`}
                    maxLength={1000}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      setStatus("idle");
                    }}
                    aria-describedby={`${messageId}-count`}
                  />
                  <p
                    id={`${messageId}-count`}
                    className={`text-label ${
                      isAmber
                        ? "text-[#523b24]"
                        : isSage
                          ? "text-[#3a5247]"
                          : isEucalyptus
                            ? "text-[#284b47]"
                            : "text-ink-muted"
                    }`}
                  >
                    {message.length} / 1000 characters
                  </p>
                </div>
                {errorMessage ? (
                  <p
                    id={errorId}
                    className={`text-small ${
                      isAmber
                        ? "font-semibold text-[#24180d]"
                        : isSage
                          ? "font-semibold text-[#21392e]"
                          : isEucalyptus
                            ? "font-semibold text-[#0f4f4a]"
                            : "text-wine"
                    }`}
                    role="alert"
                  >
                    {errorMessage}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    className={`min-h-11 rounded-medium px-5 py-3 text-small font-bold disabled:cursor-wait disabled:opacity-60 ${
                      isAmber
                        ? "bg-[#24180d] text-[#fffdfa] hover:bg-[#784b11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b410d]"
                        : isSage
                          ? "bg-[#21392e] text-[#faf8f4] hover:bg-[#2b5342] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24503e]"
                          : isEucalyptus
                            ? "bg-[#0f4f4a] text-[#f0fdfa] hover:bg-[#115e59] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e]"
                            : "bg-wine text-surface hover:bg-wine-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine"
                    }`}
                    type="submit"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting"
                      ? "Sending report…"
                      : status === "error"
                        ? "Try sending again"
                        : "Send report"}
                  </button>
                  <p
                    className={`text-small ${
                      isAmber
                        ? "text-[#523b24]"
                        : isSage
                          ? "text-[#3a5247]"
                          : isEucalyptus
                            ? "text-[#284b47]"
                            : "text-ink-muted"
                    }`}
                    role="status"
                    aria-live="polite"
                  >
                    {status === "submitting"
                      ? "Sending securely…"
                      : status === "error"
                        ? "Your entries are still here."
                        : ""}
                  </p>
                </div>
              </form>
            </>
          )}
        </div>
      </dialog>
    </footer>
  );
}
