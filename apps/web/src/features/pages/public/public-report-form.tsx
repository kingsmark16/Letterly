"use client";

import {
  pageReportReasonSchema,
  publicReportRequestSchema,
} from "@letterly/contracts/reports";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { submitPublicReport } from "../api/public-actions";
import { type WebApiError } from "../../../lib/api/errors";
import styles from "./public-report-form.module.css";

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

  return (
    <footer
      data-tone={tone !== "default" ? tone : undefined}
      className={`mx-auto w-full max-w-2xl border-t px-1 py-2 sm:px-5 sm:py-3 ${styles.footer}`}
    >
      <nav
        aria-label="Letter links"
        className="flex flex-wrap items-center justify-center gap-x-0.5 whitespace-nowrap sm:gap-x-1.5"
      >
        <Link
          className={`inline-flex min-h-11 shrink-0 items-center font-display text-base font-semibold tracking-tight transition-colors ${styles.brandLink}`}
          href="/"
          aria-label="Letterly home"
        >
          Letterly
        </Link>
        <span aria-hidden="true" className={`shrink-0 ${styles.slash}`}>
          /
        </span>
        <Link
          className={`inline-flex min-h-11 shrink-0 items-center text-label font-semibold underline underline-offset-4 transition-colors ${styles.createLink}`}
          href="/templates"
        >
          Create your own letter
        </Link>
        <span aria-hidden="true" className={`shrink-0 ${styles.slash}`}>
          /
        </span>

        <a
          ref={triggerRef}
          className={`inline-flex min-h-11 shrink-0 items-center gap-1 px-0.5 text-label font-semibold underline underline-offset-4 transition-colors ${styles.reportLink}`}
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
        className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-large border p-0 shadow-medium backdrop:bg-backdrop ${styles.dialog}`}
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
                className={`text-label font-bold uppercase tracking-[0.14em] ${styles.kicker}`}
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
              className={`inline-flex size-11 shrink-0 items-center justify-center rounded-round border transition-colors ${styles.closeButton}`}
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
                className={`text-body leading-relaxed ${styles.mutedText}`}
              >
                We will review the report without exposing your identity.
              </p>
              <button
                className={`mt-7 min-h-11 rounded-medium px-5 py-3 text-small font-bold ${styles.submitButton}`}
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
                className={`mt-3 max-w-2xl text-body leading-relaxed ${styles.mutedText}`}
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
                    className={`text-body font-semibold ${styles.inkText}`}
                  >
                    What is wrong with this page?
                  </legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {reasons.map(([value, label]) => (
                      <label
                        key={value}
                        className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-medium border px-4 py-3 text-small ${styles.option}`}
                      >
                        <input
                          className={`size-4 ${styles.radio}`}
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
                    className={`text-body font-semibold ${styles.inkText}`}
                    htmlFor={messageId}
                  >
                    Additional details{" "}
                    <span className={`font-normal ${styles.mutedText}`}>
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id={messageId}
                    className={`min-h-28 w-full rounded-medium border px-4 py-3 text-body outline-none ${styles.textarea}`}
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
                    className={`text-label ${styles.mutedText}`}
                  >
                    {message.length} / 1000 characters
                  </p>
                </div>
                {errorMessage ? (
                  <p
                    id={errorId}
                    className={`text-small ${styles.errorText}`}
                    role="alert"
                  >
                    {errorMessage}
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    className={`min-h-11 rounded-medium px-5 py-3 text-small font-bold disabled:cursor-wait disabled:opacity-60 ${styles.submitButton}`}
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
                    className={`text-small ${styles.mutedText}`}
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
