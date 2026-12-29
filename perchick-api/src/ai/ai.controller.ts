import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from '../auth/admin-auth.guard.js';
import { AiService } from './ai.service.js';
import { GenerateProductDraftDto } from './dto/generate-product-draft.dto.js';

@Controller('ai')
@UseGuards(AdminAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('product-draft')
  generateProductDraft(@Body() dto: GenerateProductDraftDto) {
    return this.aiService.generateProductDraft(dto?.prompt);
  }
}
