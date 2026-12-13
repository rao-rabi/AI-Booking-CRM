import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

type Props = React.ComponentProps<'input'> & { label: string; name: string };

/** A labelled input sized for touch. */
export function Field({ label, name, className, ...input }: Props) {
  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : 'flex flex-col gap-1.5'}>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} className="h-10" {...input} />
    </div>
  );
}
