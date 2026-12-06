import type { Metadata } from "next";
import { EditorLetterPreviewFrameContent } from "@/features/pages/editor/editor-letter-preview-frame-content";

export const metadata: Metadata = {
  title: "Golden Tribute preview | Letterly",
  robots: { index: false, follow: false },
};

export default function EditorGoldenTributePreviewPage(): React.JSX.Element {
  return (
    <>
      <style>{`
        html,
        body {
          scrollbar-width: none;
        }

        html::-webkit-scrollbar,
        body::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <EditorLetterPreviewFrameContent />
    </>
  );
}
