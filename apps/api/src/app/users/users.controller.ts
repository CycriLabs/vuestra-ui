import {
  Controller,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import {
  Crud,
  CrudController,
  CrudRequest,
  Override,
  ParsedBody,
  ParsedRequest,
} from '@rewiko/crud';
import { diskStorage } from 'multer';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { JWTGuard } from '../auth/jwt.guard';
import { imageFileFilter } from '../file-filter.utils';
import { IsOwnEntityGuard } from './is-own-entity.guard';
import { serialize } from './response';
import { UserDtoImpl } from './response/user.dto';
import { AVATARS_DIR } from './user-constants';
import { User } from './user.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Crud({
  model: {
    type: UserDtoImpl,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'updateOneBase'],
  },
  serialize,
})
@Controller('users')
export class UsersController implements CrudController<User> {
  constructor(public readonly service: UsersService) {}

  get base(): CrudController<User> {
    return this;
  }

  @Override()
  @UseGuards(JWTGuard, IsOwnEntityGuard)
  updateOne(@ParsedRequest() req: CrudRequest, @ParsedBody() body: User) {
    return this.base.updateOneBase?.(req, body);
  }

  @Post(':id/avatars')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: AVATARS_DIR,
        filename: (_, file, cb) => {
          const filename = uuidv4();
          const extension = path.parse(file.originalname).ext;
          cb(null, `${filename}${extension}`);
        },
      }),
      fileFilter: imageFileFilter,
    })
  )
  @UseGuards(JWTGuard, IsOwnEntityGuard)
  async uploadAvatar(
    @Param('id') id: number,
    @UploadedFile() avatar: Express.Multer.File,
    @Req() request: any
  ): Promise<User | undefined> {
    await this.service.removeAvatarAsset(request.user);
    return this.service.updateAvatar(id, avatar.filename);
  }
}
