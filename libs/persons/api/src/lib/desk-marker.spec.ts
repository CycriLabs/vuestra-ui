import { isDeskMarker, readDeskMarker, writeDeskMarker } from './desk-marker';

describe('desk markers', () => {
  const marker = { id: 'm1', x: 1, y: 2 };

  it('reads the desk of a marker', () => {
    expect(
      readDeskMarker({
        data: {
          desk: { number: 'A-12', description: 'Window', active: false },
        },
      })
    ).toEqual({ number: 'A-12', description: 'Window', active: false });
    expect(readDeskMarker({ data: { desk: { number: 7 } } })).toEqual({
      number: '',
    });
  });

  it('reads the properties and teams of a desk', () => {
    expect(
      readDeskMarker({
        data: {
          desk: {
            number: 'A-1',
            properties: { monitor: true, size: 27 },
            teams: ['team-1', 7],
          },
        },
      })
    ).toEqual({
      number: 'A-1',
      properties: { monitor: true, size: 27 },
      teams: ['team-1'],
    });
    expect(
      readDeskMarker({
        data: { desk: { number: 'A-1', properties: [true], teams: [] } },
      })
    ).toEqual({ number: 'A-1' });
  });

  it('reads the type and capacity of a desk, desks without type', () => {
    expect(
      readDeskMarker({
        data: { desk: { number: 'R-1', type: 'MEETING_ROOM', capacity: 8 } },
      })
    ).toEqual({ number: 'R-1', type: 'MEETING_ROOM', capacity: 8 });
    expect(
      readDeskMarker({ data: { desk: { number: 'A-1', type: 'DESK' } } })
    ).toEqual({ number: 'A-1' });
    expect(
      readDeskMarker({ data: { desk: { number: 'A-1', type: 'SOFA' } } })
    ).toEqual({ number: 'A-1' });
  });

  it('treats markers without data.desk as no desk', () => {
    expect(readDeskMarker(marker)).toBeNull();
    expect(readDeskMarker({ data: 'sensor' })).toBeNull();
    expect(readDeskMarker({ data: { desk: null } })).toBeNull();
    expect(isDeskMarker({ data: { desk: { number: 'A-1' } } })).toBe(true);
    expect(isDeskMarker(marker)).toBe(false);
  });

  it('writes the desk and keeps other data', () => {
    const written = writeDeskMarker(
      { ...marker, data: { sensor: 's1' } },
      { number: 'A-1' }
    );
    expect(written).toEqual({
      ...marker,
      data: { sensor: 's1', desk: { number: 'A-1' } },
    });
  });

  it('removes the desk and drops empty data', () => {
    expect(
      writeDeskMarker(
        { ...marker, data: { desk: { number: 'A-1' }, sensor: 's1' } },
        null
      )
    ).toEqual({ ...marker, data: { sensor: 's1' } });
    expect(
      writeDeskMarker({ ...marker, data: { desk: { number: 'A-1' } } }, null)
    ).toEqual(marker);
  });

  it('does not mutate the marker', () => {
    const original = { ...marker, data: { desk: { number: 'A-1' } } };
    writeDeskMarker(original, { number: 'B-2' });
    expect(original.data.desk.number).toBe('A-1');
  });

  it('accepts markers without data', () => {
    const written = writeDeskMarker(
      { id: 'm2', x: 0, y: 0, icon: 'chair' },
      { number: 'A-2' }
    );
    expect(written.icon).toBe('chair');
    expect(readDeskMarker(written)).toEqual({ number: 'A-2' });
  });
});
