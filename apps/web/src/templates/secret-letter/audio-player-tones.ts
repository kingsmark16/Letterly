import toneStyles from "./audio-player-tones.module.css";

export type AudioPlayerThemeTone = "moonlit" | "eucalyptus" | "sage" | "amber";

export function getAudioPlayerToneClassName(
  tone: AudioPlayerThemeTone,
): string {
  return `${toneStyles.toned} ${toneStyles[tone]}`;
}
