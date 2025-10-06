import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { MailService } from '../mail/mail.service';
import { randomBytes } from 'crypto';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    private mailService: MailService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const token = randomBytes(16).toString('hex');
    const user = this.usersRepo.create({
      username: createUserDto.username,
      email: createUserDto.email,
      verificationToken: token,
      isVerified: false,
    });
    await this.usersRepo.save(user);
    await this.mailService.sendVerificationEmail(user.email, user.username, token);
    return { message: 'User registered' };
  }

  async verifyEmail(username: string, token: string) {
    const user = await this.usersRepo.findOne({ where: { username } });
    if (!user) throw new NotFoundException('User not found');
    if (user.verificationToken !== token) throw new BadRequestException('Invalid token');
    user.isVerified = true;
    user.verificationToken = null;
    await this.usersRepo.save(user);
    return { message: 'Email verified' };
  }

  async checkVerification(username: string) {
    const user = await this.usersRepo.findOne({ where: { username } });
    if (!user) throw new NotFoundException('User not found');
    return user.isVerified ? { message: 'user is verified' } : { message: 'user is not verified' };
  }
}
