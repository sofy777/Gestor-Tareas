import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { User } from '../users/user.interface';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(user: User): Promise<{ access_token: string }> {
    const payload = { sub: user.id, email: user.email, name: user.name };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async validateUser(payload: { sub: string }): Promise<User | undefined> {
    return this.usersService.findById(payload.sub);
  }

  async validateLocalLogin(
    email: string,
    password: string,
  ): Promise<User> {
    const user = this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const hash = crypto.createHmac('sha256', password).digest('hex');
    if (user.password !== hash) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return user;
  }

  async register(
    name: string,
    email: string,
    password: string,
  ): Promise<{ access_token: string }> {
    const existing = this.usersService.findByEmail(email);
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const hash = crypto.createHmac('sha256', password).digest('hex');

    const user = this.usersService.createOrUpdate({
      provider: 'local',
      providerId: email,
      email,
      name,
      password: hash,
    });

    return this.login(user);
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = this.usersService.findByEmail(email);

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      this.usersService.update(user.id, { passwordResetToken: resetToken });
    }

    // Always return the same message regardless of whether the email exists
    return { message: 'If the email exists, a reset link has been sent.' };
  }

  async resetPassword(
    token: string,
    password: string,
  ): Promise<{ message: string }> {
    const users = this.usersService.findAll();
    const user = users.find((u) => u.passwordResetToken === token);

    if (!user) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    const hash = crypto.createHmac('sha256', password).digest('hex');

    this.usersService.update(user.id, {
      password: hash,
      passwordResetToken: undefined,
    });

    return { message: 'Password has been reset successfully.' };
  }
}
