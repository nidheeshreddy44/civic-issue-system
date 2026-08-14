import {
  Body, Controller, Get, Injectable, Post, Req, UnauthorizedException,
  CanActivate, ExecutionContext
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcrypt';

export class RegisterDto {
  @IsNotEmpty() username!: string;
  @IsNotEmpty() fullName!: string;
  @IsEmail() email!: string;
  @IsNotEmpty() phone!: string;
  @MinLength(8) password!: string;
}

export class LoginDto {
  @IsEmail() email!: string;
  @IsNotEmpty() password!: string;
}

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { username: dto.username }] }
    });
    if (exists) throw new UnauthorizedException('Email or username already exists');

    const password = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: { ...dto, password },
      select: { id: true, username: true, fullName: true, email: true, phone: true, role: true }
    });
    return { accessToken: this.jwt.sign({ sub: user.id, role: user.role }), user };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const safe = { id: user.id, username: user.username, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role };
    return { accessToken: this.jwt.sign({ sub: user.id, role: user.role }), user: safe };
  }

  async me(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, fullName: true, email: true, phone: true, role: true }
    });
  }
}

@Injectable()
export class JwtGuard implements CanActivate {
  private jwt = new JwtService({ secret: process.env.JWT_SECRET || 'dev-secret' });
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) throw new UnauthorizedException('Login required');
    try {
      req.user = this.jwt.verify(auth.slice(7));
      return true;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto); }
  @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto); }

  @Get('me')
  me(@Req() req: any) {
    const payload = new JwtService({ secret: process.env.JWT_SECRET || 'dev-secret' }).verify(req.headers.authorization.slice(7));
    return this.auth.me(payload.sub);
  }
}
