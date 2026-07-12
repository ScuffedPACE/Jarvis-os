import type { ServerConfig } from '../../config/env';
import { MockModelProvider } from './mockProvider';
import { AnthropicModelProvider } from './anthropicProvider';
import type { ModelProvider } from './types';

export function createModelProvider(config: ServerConfig): ModelProvider {
  // Explicit selection only. Anthropic mode never silently falls back to
  // mock — misconfiguration surfaces as an honest error at request time.
  return config.modelProvider === 'anthropic'
    ? new AnthropicModelProvider(config)
    : new MockModelProvider();
}

export { MockModelProvider } from './mockProvider';
export { AnthropicModelProvider } from './anthropicProvider';
export { ModelProviderError } from './types';
export type { ModelProvider, ModelCompletionRequest, ModelCompletionResult } from './types';
