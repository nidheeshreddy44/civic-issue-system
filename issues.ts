import {
  Body, Controller, Get, Injectable, Param, Patch, Post, Query, Req,
  UploadedFile, UseGuards, UseInterceptors, BadRequestException, ForbiddenException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { IssueStatus } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { CloudinaryService } from './cloudinary.service';
import { AiService } from './ai.service';
import { JwtGuard } from './auth';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

export class CreateIssueDto {
  @IsNotEmpty() title!: string;
  @IsNotEmpty() description!: string;
  @IsOptional() @IsString() latitude?: string;
  @IsOptional() @IsString() longitude?: string;
  @IsOptional() @IsString() locationText?: string;
}

export class UpdateStatusDto {
  @IsEnum(IssueStatus) status!: IssueStatus;
}

@WebSocketGateway({ cors: { origin: '*' } })
export class IssuesGateway {
  @WebSocketServer() server!: Server;
  created(issue: any) { this.server?.emit('issue.created', issue); }
  updated(issue: any) { this.server?.emit('issue.updated', issue); }
}

@Injectable()
export class IssuesService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
    private ai: AiService,
    private gateway: IssuesGateway
  ) {}

  async create(dto: CreateIssueDto, file: Express.Multer.File, userId: number) {
    if (!file) throw new BadRequestException('Image is required');
    if (!file.mimetype.startsWith('image/')) throw new BadRequestException('Only image files are allowed');
    if (file.size > 8 * 1024 * 1024) throw new BadRequestException('Image must be 8MB or smaller');

    const imageUrl = await this.cloudinary.uploadImage(file.buffer);
    const ai = await this.ai.analyzeImage(imageUrl);

    const issue = await this.prisma.issue.create({
      data: {
        title: dto.title,
        description: dto.description,
        imageUrl,
        locationText: dto.locationText,
        latitude: dto.latitude ? Number(dto.latitude) : undefined,
        longitude: dto.longitude ? Number(dto.longitude) : undefined,
        aiCategory: ai.category as any,
        aiSeverity: ai.severity as any,
        aiConfidence: ai.confidence,
        aiReason: ai.reason,
        reporterId: userId,
        statusHistory: { create: { newStatus: 'REPORTED', changedById: userId } }
      },
      include: { reporter: { select: { id: true, username: true, fullName: true } } }
    });
    this.gateway.created(issue);
    return issue;
  }

  async mine(userId: number) {
    return this.prisma.issue.findMany({
      where: { reporterId: userId },
      include: { statusHistory: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async all() {
    return this.prisma.issue.findMany({
      include: { reporter: { select: { id: true, username: true, fullName: true, email: true, phone: true } }, statusHistory: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async one(id: number) {
    return this.prisma.issue.findUnique({
      where: { id },
      include: { reporter: { select: { id: true, username: true, fullName: true } }, statusHistory: { orderBy: { createdAt: 'asc' } } }
    });
  }

  async updateStatus(id: number, status: IssueStatus, userId: number) {
    const issue = await this.prisma.issue.findUnique({ where: { id } });
    if (!issue) throw new BadRequestException('Issue not found');
    const updated = await this.prisma.issue.update({
      where: { id },
      data: {
        status,
        statusHistory: { create: { oldStatus: issue.status, newStatus: status, changedById: userId } }
      },
      include: { reporter: { select: { id: true, username: true, fullName: true } }, statusHistory: { orderBy: { createdAt: 'asc' } } }
    });
    this.gateway.updated(updated);
    return updated;
  }
}

@Controller('issues')
export class IssuesController {
  constructor(private service: IssuesService, private prisma: PrismaService) {}

  @UseGuards(JwtGuard)
  @Post()
  @UseInterceptors(FileInterceptor('image'))
  create(@Body() dto: CreateIssueDto, @UploadedFile() file: Express.Multer.File, @Req() req: any) {
    return this.service.create(dto, file, req.user.sub);
  }

  @UseGuards(JwtGuard)
  @Get('mine')
  mine(@Req() req: any) { return this.service.mine(req.user.sub); }

  @UseGuards(JwtGuard)
  @Get()
  all(@Req() req: any) {
    if (req.user.role !== 'ADMIN') throw new ForbiddenException('Admin only');
    return this.service.all();
  }

  @Get(':id')
  one(@Param('id') id: string) { return this.service.one(Number(id)); }

  @UseGuards(JwtGuard)
  @Patch(':id/status')
  status(@Param('id') id: string, @Body() dto: UpdateStatusDto, @Req() req: any) {
    if (req.user.role !== 'ADMIN') throw new ForbiddenException('Admin only');
    return this.service.updateStatus(Number(id), dto.status, req.user.sub);
  }
}
