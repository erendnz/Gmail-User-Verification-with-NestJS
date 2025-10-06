import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  register(@Body() dto: CreateUserDto) {
    return this.userService.register(dto);
  }

  @Get('verify-email/:username/:verificationToken')
  verifyEmail(@Param('username') username: string, @Param('verificationToken') token: string) {
    return this.userService.verifyEmail(username, token);
  }

  @Get('check-verification/:username')
  checkVerification(@Param('username') username: string) {
    return this.userService.checkVerification(username);
  }
}
