import { describe, expect, test } from 'vitest';

import { approvedEmail, newRequestEmail, rejectedEmail } from './emails';

const amira = {
  fullName: 'Amira Khan',
  practiceName: 'Harbour Dental',
  email: 'amira@example.com',
};

describe('access request emails', () => {
  test('approval greets by first name and links to sign in', () => {
    const email = approvedEmail(amira);
    expect(email.to).toBe('amira@example.com');
    expect(email.subject).toBe('Harbour Dental is ready on Adnexium Dental CRM');
    expect(email.text).toMatch(/^Hi Amira,/);
    expect(email.text).toContain('/sign-in');
  });

  test('a rejection carries the reason the admin wrote', () => {
    expect(rejectedEmail(amira, 'We only serve UK practices for now.').text).toContain(
      'We only serve UK practices for now.',
    );
  });

  test('admins get who is asking and where to review, nothing more', () => {
    const email = newRequestEmail('admin@example.com', amira);
    expect(email.to).toBe('admin@example.com');
    expect(email.text).toContain('Amira Khan (amira@example.com)');
    expect(email.text).toContain('/admin');
  });
});
