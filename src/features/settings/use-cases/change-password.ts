export type PasswordChange = 'changed' | 'demo' | 'too_many' | 'wrong_password' | 'failed';

// Generous for typos, tight enough that a stolen session can't guess the password.
export const PASSWORD_CHECK_LIMIT = { max: 5, windowSeconds: 15 * 60 } as const;

type Deps = {
  isDemo: boolean;
  /** Counts this attempt and returns how many there have been in the window. */
  countAttempt: () => Promise<number>;
  verifyCurrent: () => Promise<boolean>;
  setNew: () => Promise<boolean>;
};

/**
 * Changes the signed-in person's password after checking their current one, so a session
 * left open on a shared front-desk computer can't be used to take over the account.
 */
export async function changePassword(deps: Deps): Promise<PasswordChange> {
  // The shared demo account would lock every other visitor out.
  if (deps.isDemo) return 'demo';
  if ((await deps.countAttempt()) > PASSWORD_CHECK_LIMIT.max) return 'too_many';
  if (!(await deps.verifyCurrent())) return 'wrong_password';
  return (await deps.setNew()) ? 'changed' : 'failed';
}
