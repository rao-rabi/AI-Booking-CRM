import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

type Props = React.ComponentProps<'input'> & { label: string; name: string };

// `id` defaults to the name; pass one when two forms on a page share field names.

/** A labelled input sized for touch. */
export function Field({ label, name, id = name, className, ...input }: Props) {
  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : 'flex flex-col gap-1.5'}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={name} className="h-10" {...input} />
    </div>
  );
}
