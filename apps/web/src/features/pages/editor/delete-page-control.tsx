"use client";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { deletePage } from "../api/lifecycle";
import { type WebApiError } from "../../../lib/api/errors";
import { pageKeys } from "../api/query-keys";
import { favoriteKeys } from "../../favorites/api/query-keys";
import { ConfirmationDialog } from "../../../components/confirmation-dialog";
import styles from "./draft-editor.module.css";

export function DeletePageControl({
  pageId,
  idSuffix = "",
  embedded = false,
}: {
  pageId: string;
  idSuffix?: string;
  embedded?: boolean;
}): React.JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteMutation = useMutation<void, WebApiError>({
    mutationFn: () => deletePage(pageId),
    onSuccess: () => {
      setDeleteOpen(false);
      queryClient.removeQueries({ queryKey: pageKeys.detail(pageId) });
      void queryClient.invalidateQueries({ queryKey: pageKeys.all });
      void queryClient.invalidateQueries({ queryKey: favoriteKeys.all });
      router.push("/dashboard/pages");
    },
    onError: (error) => setErrorMessage(error.message),
  });

  function handleDelete(): void {
    setErrorMessage(null);
    deleteMutation.mutate();
  }

  return (
    <section
      className={`${styles.deletePanel} ${embedded ? styles.deletePanelEmbedded : ""}`}
      aria-labelledby={`delete-page-title${idSuffix}`}
    >
      {embedded ? (
        <span className={styles.deleteIcon} aria-hidden="true">
          <Trash2 strokeWidth={1.7} />
        </span>
      ) : null}
      <div>
        {!embedded ? <p className={styles.eyebrow}>Danger zone</p> : null}
        {embedded ? (
          <h4 id={`delete-page-title${idSuffix}`}>Delete this letter</h4>
        ) : (
          <h2 id={`delete-page-title${idSuffix}`}>Delete this letter</h2>
        )}
        <p>
          Permanently remove this letter and release its public link. This
          cannot be undone.
        </p>
      </div>
      <button
        className={styles.dangerButton}
        type="button"
        disabled={deleteMutation.isPending}
        aria-busy={deleteMutation.isPending}
        onClick={() => {
          setErrorMessage(null);
          setDeleteOpen(true);
        }}
      >
        {deleteMutation.isPending ? "Deleting..." : "Delete permanently"}
      </button>
      {errorMessage ? (
        <p className={styles.deleteError} role="alert">
          {errorMessage}
        </p>
      ) : null}
      <ConfirmationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this letter permanently?"
        description="Your letter and its responses will be permanently removed, and its public link will stop working. This cannot be undone."
        confirmLabel="Delete permanently"
        cancelLabel="Keep letter"
        pendingLabel="Deleting..."
        pending={deleteMutation.isPending}
        error={errorMessage}
        onConfirm={handleDelete}
      />
    </section>
  );
}
