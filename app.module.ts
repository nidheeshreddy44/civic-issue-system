import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthController, AuthService, JwtGuard } from './auth';
import { PrismaService } from './prisma.service';
import { CloudinaryService } from './cloudinary.service';
import { AiService } from './ai.service';
import { IssuesController, IssuesService, IssuesGateway } from './issues';
import { AnalyticsController, AnalyticsService } from './analytics';
import { ChatbotController, ChatbotService } from './chatbot';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AuthController, IssuesController, AnalyticsController, ChatbotController],
  providers: [
    PrismaService, JwtService, CloudinaryService, AiService, AuthService, JwtGuard,
    IssuesService, IssuesGateway, AnalyticsService, ChatbotService
  ]
})
export class AppModule {}
