import { describe, expect, it, vi } from 'vitest';

import { addPatient } from './add-patient';

const tom = { name: 'Tom Bennett', phone: '+447700900199', email: null };

describe('addPatient', () => {
  it('creates a new patient', async () => {
    const repo = { findByContact: async () => null, insertPatient: vi.fn(async () => 'new-id') };

    await expect(addPatient(repo, tom)).resolves.toEqual({ id: 'new-id', existing: null });
    expect(repo.insertPatient).toHaveBeenCalledWith(tom);
  });

  it('uses the existing record for a known phone number and changes nothing', async () => {
    const repo = {
      findByContact: async () => ({ id: 'sarah-id', name: 'Sarah Mitchell' }),
      insertPatient: vi.fn(),
    };

    await expect(addPatient(repo, tom)).resolves.toEqual({
      id: 'sarah-id',
      existing: { name: 'Sarah Mitchell' },
    });
    expect(repo.insertPatient).not.toHaveBeenCalled();
  });
});
