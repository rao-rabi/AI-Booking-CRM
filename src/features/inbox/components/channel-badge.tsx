import { Globe, Mail, MessageCircle } from 'lucide-react';

import { Badge } from '@/shared/components/ui/badge';

type Channel = 'email' | 'whatsapp' | 'web';

const CHANNELS = {
  email: { Icon: Mail, label: 'Email' },
  // Sent from the public booking page, so the sender's identity is not verified.
  web: { Icon: Globe, label: 'Website form' },
  // WhatsApp is simulated in the demo, and the label says so.
  whatsapp: { Icon: MessageCircle, label: 'WhatsApp (simulated)' },
} satisfies Record<Channel, unknown>;

export function ChannelBadge({ channel }: { channel: Channel }) {
  const { Icon, label } = CHANNELS[channel];
  return (
    <Badge variant="muted">
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
