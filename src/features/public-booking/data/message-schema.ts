import { z } from 'zod';

import { contactFields } from './request-schema';

export const MESSAGE_MAX = 1000;

export const practiceMessageSchema = z.object({
  ...contactFields,
  body: z.string().trim().min(5).max(MESSAGE_MAX),
});
