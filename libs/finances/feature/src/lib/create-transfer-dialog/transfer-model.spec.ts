import { AccountDto } from '@vuestra/finances/api';
import { toTransferPayload, TransferModel } from './transfer-model';

const ACCOUNT = { id: 'a', name: 'A', type: 'DEPOSITORY', currency: 'EUR' };

describe('toTransferPayload', () => {
  it('should send the picked day without a time', () => {
    const account = ACCOUNT as AccountDto;
    const payload = toTransferPayload(account, { ...account, id: 'b' }, {
      description: 'Savings',
      amount: 50,
      notes: '',
      date: new Date(2026, 11, 22),
    } as TransferModel);

    expect(payload.date).toBe('2026-12-22');
    expect(payload).not.toHaveProperty('time');
  });
});
