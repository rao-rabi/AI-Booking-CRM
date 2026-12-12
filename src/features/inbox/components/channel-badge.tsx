import { Mail, MessageCircle } from 'lucide-react';

import { Badge } from '@/shared/components/ui/badge';

/** WhatsApp is simulated in the demo, and the label says so. */
export function ChannelBadge({ channel }: { channel: 'email' | 'whatsapp' }) {
  return channel === 'email' ? (
    <Badge variant="muted">
      <Mail aria-hidden="true" />
      Email
    </Badge>
  ) : (
    <Badge variant="muted">
      <MessageCircle aria-hidden="true" />
      WhatsApp (simulated)
    </Badge>
  );
}
