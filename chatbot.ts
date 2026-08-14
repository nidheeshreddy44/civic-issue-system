import { Body, Controller, Injectable, Post, Req, UseGuards } from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';
import { PrismaService } from './prisma.service';
import { AiService } from './ai.service';
import { JwtGuard } from './auth';

class ChatDto {
  @IsString() @IsNotEmpty() message!: string;
}

@Injectable()
export class ChatbotService {
  constructor(private ai: AiService, private prisma: PrismaService) {}

  async send(message: string, userId?: number) {
    const reply = await this.ai.chat(message);
    await this.prisma.chatMessage.createMany({
      data: [
        ...(userId ? [{ userId, role: 'user', content: message }] : []),
        ...(userId ? [{ userId, role: 'assistant', content: reply }] : [])
      ]
    });
    return { message: reply };
  }
}

@Controller('chatbot')
export class ChatbotController {
  constructor(private service: ChatbotService) {}

  @Post('message')
  async message(@Body() dto: ChatDto, @Req() req: any) {
    let userId: number | undefined;
    try {
      if (req.headers.authorization) {
        const token = req.headers.authorization.slice(7);
        const jwt = new (require('@nestjs/jwt').JwtService)({ secret: process.env.JWT_SECRET || 'dev-secret' });
        userId = jwt.verify(token).sub;
      }
    } catch {}
    return this.service.send(dto.message, userId);
  }
}
