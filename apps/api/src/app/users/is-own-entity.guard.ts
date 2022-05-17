import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { User } from './user.entity';

@Injectable()
export class IsOwnEntityGuard implements CanActivate {
  canActivate(
    context: ExecutionContext
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user: User = request.user;
    const params = request.params;
    // TODO: at the moment, the user id is checked against the path param id
    // however, it must be checked against the some id within the entity
    if (user.id === Number(params.id)) {
      return true;
    }
    throw new ForbiddenException(
      'This entity does not exist or you are missing access.'
    );
  }
}
