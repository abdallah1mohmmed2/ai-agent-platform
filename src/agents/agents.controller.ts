import { Body, Controller, Get, Post } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { RunAgentDto } from './dto/run-agent.dto';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  getInfo() {
    return this.agentsService.getInfo();
  }

  @Post('run')
  run(@Body() dto: RunAgentDto) {
    return this.agentsService.run(dto);
  }
}