import { useCallback, useEffect, useRef } from 'react';

export interface SpeechOutputCallbacks {
  onStart: () => void;
  /** Fired on real SpeechSynthesis boundary events — drives speak pulses. */
  onBoundary: () => void;
  onEnd: () => void;
  onError: (message: string) => void;
}

export interface SpeechOutput {
  synthesisSupported: boolean;
  speak: (text: string, voiceUri: string | null) => void;
  cancel: () => void;
}

/**
 * Spoken responses via window.speechSynthesis. The speaking state follows
 * real start/boundary/end/error events — browser synthesis exposes no audio
 * stream, so no amplitude is faked. Cancellation is immediate and the text
 * response is never lost when synthesis fails.
 */
export function useSpeechOutput(callbacks: SpeechOutputCallbacks): SpeechOutput {
  const cbRef = useRef(callbacks);
  cbRef.current = callbacks;
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const cancellingRef = useRef(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const cancel = useCallback(() => {
    if (!supported) return;
    cancellingRef.current = true;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
  }, [supported]);

  useEffect(() => cancel, [cancel]);

  const speak = useCallback(
    (text: string, voiceUri: string | null) => {
      if (!supported) {
        cbRef.current.onError('Speech output is not supported in this browser.');
        return;
      }
      cancel();
      cancellingRef.current = false;

      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance; // keep a reference so events keep firing

      if (voiceUri) {
        const voice = window.speechSynthesis.getVoices().find((v) => v.voiceURI === voiceUri);
        if (voice) utterance.voice = voice;
      }

      let started = false;
      let ended = false;
      utterance.onstart = () => {
        started = true;
        cbRef.current.onStart();
      };
      utterance.onboundary = () => {
        if (started && !ended) cbRef.current.onBoundary();
      };
      utterance.onend = () => {
        if (ended) return;
        ended = true;
        utteranceRef.current = null;
        cbRef.current.onEnd();
      };
      utterance.onerror = (event) => {
        if (ended) return;
        ended = true;
        utteranceRef.current = null;
        if (cancellingRef.current || event.error === 'canceled' || event.error === 'interrupted') {
          cbRef.current.onEnd();
        } else {
          cbRef.current.onError(
            'Speech playback failed in this browser; the text response above is unaffected.',
          );
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [supported, cancel],
  );

  return { synthesisSupported: supported, speak, cancel };
}
