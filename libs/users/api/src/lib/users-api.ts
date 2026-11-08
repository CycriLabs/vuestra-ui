export class UsersApi {
  static readonly QUERY_ME = '{api}/business/query/profile/me';
  static readonly QUERY_NOTIFICATION_PREFERENCES =
    '{api}/business/query/notification-preferences/mine';

  static readonly UPDATE = '{api}/business/command/users/{id}';
  static readonly UPLOAD_AVATAR = '{api}/business/command/users/{id}/avatars';
  static readonly COMMAND_NOTIFICATION_PREFERENCES =
    '{api}/business/command/notification-preferences/mine';
}
