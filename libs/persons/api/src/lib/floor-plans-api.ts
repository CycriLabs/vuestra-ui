export class FloorPlansApi {
  static readonly QUERY_FLOOR_PLANS =
    '{api}/business/query/organizations/{id}/floor-plans';
  static readonly QUERY_FLOOR_PLAN =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}';
  static readonly QUERY_AVAILABILITY =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}/availability';
  static readonly QUERY_IMAGE =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}/images/{imageId}';
  static readonly QUERY_CLOSURES =
    '{api}/business/query/organizations/{id}/floor-plans/{floorPlanId}/closures';
  static readonly QUERY_MY_DESK_BOOKINGS =
    '{api}/business/query/desk-bookings/mine';
  static readonly QUERY_ORGANIZATION_DESK_BOOKINGS =
    '{api}/business/query/organizations/{id}/desk-bookings';
  static readonly QUERY_ORGANIZATION_DESK_BOOKINGS_EXPORT =
    '{api}/business/query/organizations/{id}/desk-bookings/export';
  static readonly QUERY_FREE_DESKS =
    '{api}/business/query/organizations/{id}/free-desks';
  static readonly QUERY_DESK_PROPERTIES =
    '{api}/business/query/organizations/{id}/properties/desk';
  static readonly QUERY_DESK_BOOKING_SETTINGS =
    '{api}/business/query/organizations/{id}/desk-booking-settings';

  static readonly COMMAND_FLOOR_PLANS =
    '{api}/business/command/organizations/{id}/floor-plans';
  static readonly COMMAND_FLOOR_PLAN =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}';
  static readonly COMMAND_LAYOUT =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}/layout';
  static readonly COMMAND_IMAGES =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}/images';
  static readonly COMMAND_CLOSURES =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}/closures';
  static readonly COMMAND_CLOSURE =
    '{api}/business/command/organizations/{id}/floor-plans/{floorPlanId}/closures/{closureId}';
  static readonly COMMAND_DESK_PROPERTIES =
    '{api}/business/command/organizations/{id}/properties/desk';
  static readonly COMMAND_DESK_BOOKING_SETTINGS =
    '{api}/business/command/organizations/{id}/desk-booking-settings';
  static readonly COMMAND_DESK_BOOKINGS =
    '{api}/business/command/organizations/{id}/desk-bookings';
  static readonly COMMAND_DESK_BOOKING =
    '{api}/business/command/desk-bookings/{bookingId}';
}
