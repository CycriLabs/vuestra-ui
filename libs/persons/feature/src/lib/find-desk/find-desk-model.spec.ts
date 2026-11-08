import { FreeDeskDto } from '@vuestra/persons/api';
import { bookingParams, groupFreeDesks } from './find-desk-model';

function desk(
  floorPlanId: string,
  floorId: string,
  number: string
): FreeDeskDto {
  return {
    floorPlanId,
    floorPlanName: `Plan ${floorPlanId}`,
    building: 'HQ',
    floorId,
    floorName: `Floor ${floorId}`,
    deskId: `${floorPlanId}-${number}`,
    markerId: `marker-${number}`,
    number,
    type: 'DESK',
  };
}

describe('find desk model', () => {
  it('groups the free desks by floor plan and floor in their order', () => {
    const plans = groupFreeDesks([
      desk('p1', 'f1', 'A-1'),
      desk('p1', 'f1', 'A-2'),
      desk('p1', 'f2', 'B-1'),
      desk('p2', 'g1', 'C-1'),
    ]);

    expect(plans.map(plan => plan.id)).toEqual(['p1', 'p2']);
    expect(plans[0].floors.map(floor => floor.name)).toEqual([
      'Floor f1',
      'Floor f2',
    ]);
    expect(plans[0].floors[0].desks.map(d => d.number)).toEqual(['A-1', 'A-2']);
  });

  it('links to the desk on the booking page', () => {
    expect(
      bookingParams(
        'org',
        desk('p1', 'f1', 'A-1'),
        '2099-01-01',
        'MORNING',
        null
      )
    ).toEqual({
      organization: 'org',
      floorPlan: 'p1',
      date: '2099-01-01',
      slot: 'MORNING',
      desk: 'marker-A-1',
    });
    expect(
      bookingParams(
        'org',
        desk('p1', 'f1', 'A-1'),
        '2099-01-01',
        'MORNING',
        'bob'
      )
    ).toEqual(expect.objectContaining({ person: 'bob' }));
  });
});
