import { BadGatewayException, GatewayTimeoutException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AgentsService } from './agents.service';

describe('AgentsService', () => {
  const configValues: Record<string, string> = {
    OPENAI_API_KEY: 'test-key',
    OPENAI_MODEL: 'test-model',
    OPENAI_BASE_URL: 'https://provider.example/v1',
  };
  let service: AgentsService;

  beforeEach(() => {
    jest.restoreAllMocks();
    const config = { get: (key: string) => configValues[key] } as unknown as ConfigService;
    service = new AgentsService(config);
  });

  it('returns agent metadata without calling the provider', () => {
    expect(service.getInfo().capabilities).toContain('chat-completion');
  });

  it('requires an API key', async () => {
    const config = { get: (key: string) => key === 'OPENAI_API_KEY' ? '' : configValues[key] } as unknown as ConfigService;
    service = new AgentsService(config);
    await expect(service.run({ prompt: 'Hello' })).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('sends the prompt and returns the model output', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ model: 'test-model', choices: [{ message: { content: 'Hello back' } }] }),
    } as Response);

    await expect(service.run({ prompt: 'Hello' })).resolves.toEqual({
      status: 'completed', model: 'test-model', output: 'Hello back',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://provider.example/v1/chat/completions',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('reports provider HTTP errors as bad gateway', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: false, status: 429 } as Response);
    await expect(service.run({ prompt: 'Hello' })).rejects.toBeInstanceOf(BadGatewayException);
  });

  it('reports provider timeouts distinctly', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(Object.assign(new Error('timed out'), { name: 'TimeoutError' }));
    await expect(service.run({ prompt: 'Hello' })).rejects.toBeInstanceOf(GatewayTimeoutException);
  });
});
