import { useState, useRef, useCallback } from "react";
import { Model, SamplingParams } from "../types";

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onError: (error: string) => void;
  onDone: (fullContent: string) => void;
}

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export const useOpenRouter = () => {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const streamChat = useCallback(
    async (
      messages: Array<{ role: string; content: string }>,
      model: Model,
      params: SamplingParams,
      apiKey: string,
      signal: AbortSignal,
      callbacks: StreamCallbacks
    ): Promise<string> => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const response = await fetch(OPENROUTER_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model.id,
          messages,
          temperature: params.temperature,
          top_p: params.topP,
          frequency_penalty: params.frequencyPenalty,
          presence_penalty: params.presencePenalty,
          max_tokens: params.maxTokens,
          stream: true,
        }),
        signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let buffer = "";
      let done = false;

      const processBuffer = () => {
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        lines.forEach(line => {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) return;
          const dataStr = trimmed.slice(5).trim();
          if (dataStr === "[DONE]") {
            done = true;
            return;
          }
          try {
            const json = JSON.parse(dataStr);
            const delta = json.choices?.[0]?.delta?.content || "";
            if (delta) {
              fullContent += delta;
              callbacks.onToken(delta);
            }
            if (json.choices?.[0]?.finish_reason) {
              done = true;
            }
          } catch (e) {
            // Ignore partial JSON chunks
          }
        });
      };

      while (true) {
        const { done: readerDone, value } = await reader!.read();
        if (readerDone) break;
        buffer += decoder.decode(value, { stream: true });
        processBuffer();
        if (done) break;
      }
      buffer += decoder.decode();
      processBuffer();

      callbacks.onDone(fullContent);
      return fullContent;
    },
    []
  );

  const stop = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortControllerRef.current = null;
  }, []);

  return { streamChat, isStreaming, setIsStreaming, stop, reset };
};

export default useOpenRouter;
