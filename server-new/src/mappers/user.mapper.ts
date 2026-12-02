import { ViewUserDTO } from '../modules/users/dto/user-view.dto';
import { users } from '@prisma/client';
import { toImageDataUrl } from '../common/utils/image.utils';

export class UserViewMapper {
  mapOne(data: users): ViewUserDTO {
    return {
      id: data.id,
      userName: data.userName,
      roleId: data.roleId,
      avatar: toImageDataUrl(data.avatar, 'image/webp'),
    };
  }

  mapMany(data: users[]): ViewUserDTO[] {
    return data.map((one) => this.mapOne(one));
  }
}
