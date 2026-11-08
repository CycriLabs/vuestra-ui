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
  static readonly QUERY_DESK_BOOKING_CALENDAR =
    '{api}/business/query/desk-bookings/{bookingId}/calendar';
  static readonly QUERY_DESK_BOOKING_SERIES =
    '{api}/business/query/desk-booking-series/{seriesId}';
  static readonly QUERY_DESK_BOOKING_SERIES_CALENDAR =
    '{api}/business/query/desk-booking-series/{seriesId}/calendar';
  static readonly QUERY_DESK_BOOKING_SERIES_PREVIEW =
    '{api}/business/query/organizations/{id}/desk-booking-series/preview';
  static readonly QUERY_CALENDAR_FEED = '{api}/business/query/calendar-feed';
  static readonly PUBLIC_CALENDAR_FEED =
    '{api}/public/calendar/feeds/{token}.ics';
  static readonly QUERY_COLLEAGUES = '{api}/business/query/colleagues';
  static readonly QUERY_OFFICE_PRESENCE =
    '{api}/business/query/organizations/{id}/office-presence';
  static readonly QUERY_DESK_SUGGESTIONS =
    '{api}/business/query/organizations/{id}/desk-suggestions';
  static readonly QUERY_OCCUPANCY =
    '{api}/business/query/organizations/{id}/desk-analytics/occupancy';
  static readonly QUERY_OCCUPANCY_EXPORT =
    '{api}/business/query/organizations/{id}/desk-analytics/occupancy/export';
  static readonly QUERY_PRESENCE_REPORT =
    '{api}/business/query/organizations/{id}/desk-analytics/presence';
  static readonly QUERY_PRESENCE_REPORT_EXPORT =
    '{api}/business/query/organizations/{id}/desk-analytics/presence/export';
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
  static readonly COMMAND_DESK_BOOKING_SERIES_CREATE =
    '{api}/business/command/organizations/{id}/desk-booking-series';
  static readonly COMMAND_DESK_BOOKING_SERIES =
    '{api}/business/command/desk-booking-series/{seriesId}';
  static readonly COMMAND_CALENDAR_FEED =
    '{api}/business/command/calendar-feed';
  static readonly COMMAND_COLLEAGUE =
    '{api}/business/command/colleagues/{colleagueId}';
}
