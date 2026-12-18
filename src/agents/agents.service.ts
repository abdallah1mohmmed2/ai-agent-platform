import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RunAgentDto } from './dto/run-agent.dto';

@Injectable()
export class AgentsService {
  constructor(private readonly config: ConfigService) {}

  getInfo() {
    return {
      name: 'AI Agent Platform',
      status: 'ready',
      capabilities: ['chat-completion'],
      roadmap: ['planning', 'tools', 'memory', 'github-integration'],
    };
  }

  async run(dto: RunAgentDto) {
    const apiKey = this.config.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'OPENAI_API_KEY is not configured in the server environment.',
      );
    }

    const baseUrl = (this.config.get<string>('OPENAI_BASE_URL') ??
      'https://api.openai.com/v1').replace(/\/$/, '');
    const model = this.config.get<string>('OPENAI_MODEL') ?? 'gpt-4.1-mini';

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: dto.systemInstructions ??
              'You are a helpful AI agent. Respond in the same language as the user.',
          },
          { role: 'user', content: dto.prompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `Model provider request failed with status ${response.status}.`,
      );
    }

    const result = await response.json() as {
      choices?: Array<{ message?: { content?: string | null } }>;
      model?: string;
    };

    return {
      status: 'completed',
      model: result.model ?? model,
      output: result.choices?.[0]?.message?.content ?? '',
    };
  }
}