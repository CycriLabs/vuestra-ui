import {
  DAYS_OF_WEEK,
  DeskDto,
  DeskType,
  DeskTypeIcons,
  FloorPlanDto,
  readDeskMarker,
  writeDeskMarker,
} from '@vuestra/persons/api';

/**
 * Floor plans of the specs; every organization gets the same two plans. The
 * annex has two parking spaces and a meeting room for six next to its desks.
 */

interface MockDesk {
  number: string;
  x: number;
  y: number;
  description?: string;
  active?: boolean;
  type?: DeskType;
  capacity?: number;
}

function wallsOf(x1: number, y1: number, x2: number, y2: number) {
  return [
    { id: `w-${x1}-${y1}-t`, x1, y1, x2, y2: y1 },
    { id: `w-${x1}-${y1}-r`, x1: x2, y1, x2, y2 },
    { id: `w-${x1}-${y1}-b`, x1: x2, y1: y2, x2: x1, y2 },
    { id: `w-${x1}-${y1}-l`, x1, y1: y2, x2: x1, y2: y1 },
  ];
}

function floor(id: string, name: string, desks: MockDesk[]) {
  return {
    id,
    name,
    walls: wallsOf(100, 100, 900, 500),
    openings: [
      { id: `${id}-door`, type: 'door', x: 100, y: 440, length: 70, angle: 90 },
    ],
    texts: [],
    furniture: desks.map(desk => ({
      id: `${id}-table-${desk.number}`,
      type: 'desk',
      x: desk.x,
      y: desk.y - 50,
      w: 100,
      h: 50,
    })),
    markers: desks.map(desk =>
      writeDeskMarker(
        {
          id: `${id}-marker-${desk.number}`,
          x: desk.x,
          y: desk.y,
          icon: DeskTypeIcons[desk.type ?? 'DESK'],
          size: 28,
          label: desk.number,
        },
        {
          number: desk.number,
          ...(desk.description ? { description: desk.description } : {}),
          ...(desk.active === false ? { active: false } : {}),
          ...(desk.type ? { type: desk.type } : {}),
          ...(desk.capacity ? { capacity: desk.capacity } : {}),
        }
      )
    ),
  };
}

function row(prefix: string, y: number): MockDesk[] {
  return [220, 400, 580, 760].map((x, i) => ({
    number: `${prefix}-${i + 1}`,
    x,
    y,
  }));
}

const HQ_LAYOUT = {
  width: 1000,
  height: 600,
  floors: [
    floor('floor-2', '2nd floor', [
      { number: 'A-1', x: 220, y: 220, description: 'Window seat' },
      ...row('A', 220).slice(1),
      ...row('B', 420).map((desk, i) =>
        i === 3
          ? { ...desk, description: 'Monitor broken', active: false }
          : desk
      ),
    ]),
    floor('floor-3', '3rd floor', row('C', 320)),
  ],
};

const ANNEX_LAYOUT = {
  width: 1000,
  height: 600,
  floors: [
    floor('annex-1', 'Ground floor', [
      ...row('D', 300).slice(0, 3),
      { number: 'P-1', x: 220, y: 500, type: 'PARKING_SPACE' },
      { number: 'P-2', x: 400, y: 500, type: 'PARKING_SPACE' },
      { number: 'R-1', x: 760, y: 500, type: 'MEETING_ROOM', capacity: 6 },
    ]),
  ],
};

function desksOf(floorPlanId: string, layout: typeof HQ_LAYOUT): DeskDto[] {
  return layout.floors.flatMap(f =>
    f.markers.map(marker => {
      const desk = readDeskMarker(marker) ?? { number: '' };
      return {
        id: `${floorPlanId}-${desk.number}`,
        floorPlanId,
        markerId: marker.id,
        floorId: f.id,
        number: desk.number,
        type: desk.type ?? 'DESK',
        capacity: desk.capacity ?? null,
        description: desk.description ?? null,
        active: desk.active !== false,
      };
    })
  );
}

function countOf(desks: DeskDto[], type: DeskType): number {
  return desks.filter(desk => desk.type === type).length;
}

function plan(
  organizationId: string,
  id: string,
  name: string,
  building: string,
  layout: typeof HQ_LAYOUT,
  version: number
): FloorPlanDto {
  const desks = desksOf(id, layout);
  return {
    id,
    organizationId,
    name,
    building,
    floors: layout.floors.map(f => ({ id: f.id, name: f.name })),
    deskCount: countOf(desks, 'DESK'),
    parkingSpaceCount: countOf(desks, 'PARKING_SPACE'),
    meetingRoomCount: countOf(desks, 'MEETING_ROOM'),
    version,
    bookableWeekdays: [...DAYS_OF_WEEK],
    capacityPercent: 100,
    opensAt: '08:00:00',
    closesAt: '18:00:00',
    closures: [],
    layout,
    desks,
    created: '2026-10-17T09:12:00',
    updated: '2026-10-20T16:40:00',
  };
}

/** The floor plans of an organization with layout and desks. */
export function testFloorPlans(organizationId: string): FloorPlanDto[] {
  return [
    plan(
      organizationId,
      'b6f0d6f2-1c7e-4f4f-9d43-2f6a7c1e5a10',
      'HQ office',
      'Main building',
      HQ_LAYOUT,
      7
    ),
    plan(
      organizationId,
      '0c4e2a7b-8d55-4c3e-b1f9-6a2d9e8f7c31',
      'Annex',
      'Building B',
      ANNEX_LAYOUT,
      2
    ),
  ];
}

/** The floor plans of an organization as listed: without layout and desks. */
export function testFloorPlanList(organizationId: string): FloorPlanDto[] {
  return testFloorPlans(organizationId).map(floorPlan => ({
    ...floorPlan,
    layout: undefined,
    desks: undefined,
  }));
}
