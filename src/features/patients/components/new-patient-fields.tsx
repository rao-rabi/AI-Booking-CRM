import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', placeholder: '' },
  { name: 'phone', label: 'UK phone', type: 'tel', placeholder: '07700 900123' },
  { name: 'email', label: 'Email (optional)', type: 'email', placeholder: '' },
] as const;

export function NewPatientFields() {
  return (
    <div className="grid gap-3">
      {FIELDS.map((field) => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <Label htmlFor={`new-${field.name}`}>{field.label}</Label>
          <Input
            id={`new-${field.name}`}
            name={field.name}
            type={field.type}
            required={field.name === 'name'}
            autoComplete="off"
            placeholder={field.placeholder || undefined}
            className="h-10"
          />
        </div>
      ))}
    </div>
  );
}
