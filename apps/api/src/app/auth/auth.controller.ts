import { AuthApi } from '@eam-js/auth/api';
import { UserDto } from '@eam-js/users/api';
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JWTGuard } from './jwt.guard';
import { AuthCredentialsDtoImpl, AuthTokenDtoImpl } from './response';

@ApiTags('auth')
@Controller(AuthApi.base)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post(AuthApi.signIn)
  async signIn(
    @Body() authCredentials: AuthCredentialsDtoImpl
  ): Promise<AuthTokenDtoImpl> {
    const { username, password } = authCredentials;
    return await this.authService.signIn(username, password);
  }

  @Get(AuthApi.user)
  @UseGuards(JWTGuard)
  async read(@Req() request: any): Promise<UserDto> {
    return request.user;
  }
}
