import type { ServerConfig } from '../../config/env';
import { MockModelProvider } from './mockProvider';
import { AnthropicModelProvider } from './anthropicProvider';
import { OllamaModelProvider } from './ollamaProvider';
import type { ModelProvider } from './types';

export function createModelProvider(config: ServerConfig): ModelProvider {
  // Explicit selection only. Anthropic and Ollama modes never silently fall
  // back to mock — misconfiguration surfaces as an honest error at request time.
  switch (config.modelProvider) {
    case 'anthropic':
      return new AnthropicModelProvider(config);
    case 'ollama':
      return new OllamaModelProvider(config);
    default:
      return new MockModelProvider();
  }
}

export { MockModelProvider } from './mockProvider';
export { AnthropicModelProvider } from './anthropicProvider';
export { OllamaModelProvider } from './ollamaProvider';
export { ModelProviderError } from './types';
export type { ModelProvider, ModelCompletionRequest, ModelCompletionResult } from './types';
