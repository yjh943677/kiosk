"use client";

import { useCallback, useRef } from "react";

/**
 * Web Speech API(speechSynthesis) 기반 음성 안내 훅.
 * 외부 API/키 없이 브라우저 내장 TTS 사용.
 * 지원하지 않는 브라우저에서는 graceful fallback(no-op).
 */
export function useSpeech(enabled: boolean) {
  const isSpeaking = useRef(false);

  const speak = useCallback(
    (text: string) => {
      if (!enabled) return;
      if (typeof window === "undefined") return;
      if (!("speechSynthesis" in window)) return;
      // 중복 재생 방지: 이미 말하는 중이면 취소 후 재생
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "ko-KR";
      utterance.rate = 0.9;  // 노년층 친화: 약간 느리게
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => { isSpeaking.current = true; };
      utterance.onend = () => { isSpeaking.current = false; };
      utterance.onerror = () => { isSpeaking.current = false; };

      window.speechSynthesis.speak(utterance);
    },
    [enabled]
  );

  const cancel = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    isSpeaking.current = false;
  }, []);

  return { speak, cancel };
}

/** 브라우저 음성 지원 여부 */
export function isSpeechSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "speechSynthesis" in window;
}
