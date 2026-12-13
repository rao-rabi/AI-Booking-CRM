export type Strength = { score: 0 | 1 | 2 | 3; label: string };

const CLASSES = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/];

/**
 * A gentle guide while typing, not a rule: length matters most, so 12 characters is the
 * floor and 16 or a mix of character types earns more. The server enforces only the floor.
 */
export function passwordStrength(password: string, email = ''): Strength {
  if (password.length < 12) return { score: 0, label: 'At least 12 characters' };
  const name = email.split('@')[0]?.toLowerCase() ?? '';
  if (name.length >= 3 && password.toLowerCase().includes(name))
    return { score: 1, label: 'Avoid using your email in it' };
  const variety = CLASSES.filter((pattern) => pattern.test(password)).length;
  const score = Math.min(3, 1 + Number(password.length >= 16) + Number(variety >= 3)) as 1 | 2 | 3;
  return { score, label: ['', 'Okay', 'Good', 'Strong'][score]! };
}
