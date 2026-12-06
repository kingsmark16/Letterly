"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { LoadingState } from "../../../components/loading-state";
import { SecretLetterRenderer } from "../../../templates/secret-letter";
import {
  editorLetterPreviewChannel,
  isEditorLetterPreviewUpdateMessage,
  type EditorLetterPreviewPayload,
} from "./editor-letter-preview-protocol";
import { VisitorResponseForm } from "../public/visitor-response-form";

const BirthdayWishRenderer = dynamic(() =>
  import("../../../templates/birthday-wish/renderer").then(
    (module) => module.BirthdayWishRenderer,
  ),
);

const AnniversaryKeepsakeRenderer = dynamic(() =>
  import("../../../templates/anniversary-keepsake/renderer").then(
    (module) => module.AnniversaryKeepsakeRenderer,
  ),
);

const MonthByMonthRenderer = dynamic(() =>
  import("../../../templates/month-by-month/renderer").then(
    (module) => module.MonthByMonthRenderer,
  ),
);

const PressedNoteRenderer = dynamic(() =>
  import("../../../templates/pressed-note/renderer").then(
    (module) => module.PressedNoteRenderer,
  ),
);

const GoldenTributeRenderer = dynamic(() =>
  import("../../../templates/golden-tribute/renderer").then(
    (module) => module.GoldenTributeRenderer,
  ),
);

const readyMessage = {
  channel: editorLetterPreviewChannel,
  type: "ready",
} as const;

export function EditorLetterPreviewFrameContent(): React.JSX.Element {
  const [payload, setPayload] = useState<EditorLetterPreviewPayload | null>(
    null,
  );
  const receivedPayloadRef = useRef(false);

  useEffect(() => {
    function notifyParent(): void {
      window.parent.postMessage(readyMessage, window.location.origin);
    }

    function handleParentMessage(event: MessageEvent<unknown>): void {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        !isEditorLetterPreviewUpdateMessage(event.data)
      ) {
        return;
      }

      receivedPayloadRef.current = true;
      setPayload(event.data.payload);
    }

    window.addEventListener("message", handleParentMessage);
    notifyParent();
    const retryId = window.setInterval(() => {
      if (!receivedPayloadRef.current) notifyParent();
    }, 300);

    return () => {
      window.clearInterval(retryId);
      window.removeEventListener("message", handleParentMessage);
    };
  }, []);

  if (!payload) {
    return (
      <LoadingState
        title="Loading letter preview"
        description="Getting your letter ready to open."
      />
    );
  }

  if (payload.templateKey === "birthday-wish") {
    return (
      <BirthdayWishRenderer
        model={payload.model}
        showAudioPlayerWhenEmpty
        audioUrl={payload.audio?.mediaUrl}
        audioTitle={payload.audio?.title}
        audioDurationMilliseconds={payload.audio?.durationMilliseconds}
        audioLink={payload.audioLink ?? undefined}
        audioMetadataUrl={payload.audioMetadataUrl ?? undefined}
      />
    );
  }

  if (payload.templateKey === "anniversary-keepsake") {
    return (
      <AnniversaryKeepsakeRenderer
        model={payload.model}
        showAudioPlayerWhenEmpty
        audioUrl={payload.audio?.mediaUrl}
        audioTitle={payload.audio?.title}
        audioDurationMilliseconds={payload.audio?.durationMilliseconds}
        audioLink={payload.audioLink ?? undefined}
        audioMetadataUrl={payload.audioMetadataUrl ?? undefined}
      />
    );
  }

  if (payload.templateKey === "month-by-month") {
    return (
      <MonthByMonthRenderer
        model={payload.model}
        showAudioPlayerWhenEmpty
        audioUrl={payload.audio?.mediaUrl}
        audioTitle={payload.audio?.title}
        audioDurationMilliseconds={payload.audio?.durationMilliseconds}
        audioLink={payload.audioLink ?? undefined}
        audioMetadataUrl={payload.audioMetadataUrl ?? undefined}
      />
    );
  }

  if (payload.templateKey === "pressed-note") {
    return (
      <PressedNoteRenderer
        model={payload.model}
        showAudioPlayerWhenEmpty
        audioUrl={payload.audio?.mediaUrl}
        audioTitle={payload.audio?.title}
        audioDurationMilliseconds={payload.audio?.durationMilliseconds}
        audioLink={payload.audioLink ?? undefined}
        audioMetadataUrl={payload.audioMetadataUrl ?? undefined}
      />
    );
  }

  if (payload.templateKey === "golden-tribute") {
    return (
      <GoldenTributeRenderer
        model={payload.model}
        showAudioPlayerWhenEmpty
        audioUrl={payload.audio?.mediaUrl}
        audioTitle={payload.audio?.title}
        audioDurationMilliseconds={payload.audio?.durationMilliseconds}
        audioLink={payload.audioLink ?? undefined}
        audioMetadataUrl={payload.audioMetadataUrl ?? undefined}
      />
    );
  }

  return (
    <SecretLetterRenderer
      model={payload.model}
      showAudioPlayerWhenEmpty
      audioUrl={payload.audio?.mediaUrl}
      audioTitle={payload.audio?.title}
      audioDurationMilliseconds={payload.audio?.durationMilliseconds}
      audioLink={payload.audioLink ?? undefined}
      audioMetadataUrl={payload.audioMetadataUrl ?? undefined}
    >
      {payload.response ? (
        <VisitorResponseForm
          preview
          slug="editor-preview"
          response={payload.response}
        />
      ) : null}
    </SecretLetterRenderer>
  );
}
