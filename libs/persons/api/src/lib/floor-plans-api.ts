export class FloorPlansApi {
  static readonly QUERY_FLOOR_PLANS =
    '{api}/business/query/organizations/{id}/floor-plans';
  static readonly QUERY_FLOOR_PLAN =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}';
  static readonly QUERY_AVAILABILITY =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}/availability';
  static readonly QUERY_IMAGE =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}/images/{imageId}';
  static readonly QUERY_MY_DESK_BOOKINGS =
    '{api}/business/query/desk-bookings/mine';

  static readonly COMMAND_FLOOR_PLANS =
    '{api}/business/command/organizations/{id}/floor-plans';
  static readonly COMMAND_FLOOR_PLAN =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}';
  static readonly COMMAND_LAYOUT =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}/layout';
  static readonly COMMAND_IMAGES =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}/images';
  static readonly COMMAND_DESK_BOOKINGS =
    '{api}/business/command/organizations/{id}/desk-bookings';
  static readonly COMMAND_DESK_BOOKING =
    '{api}/business/command/desk-bookings/{bookingId}';
}
