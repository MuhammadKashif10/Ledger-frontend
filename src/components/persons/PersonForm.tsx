import { useState } from 'react';
import { Person } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface PersonFormProps {
  person?: Person;
  onSubmit: (data: Partial<Person>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const PersonForm = ({ person, onSubmit, onCancel, isLoading }: PersonFormProps) => {
  const [formData, setFormData] = useState({
    name: person?.name || '',
    email: person?.email || '',
    address: person?.address || '',
    notes: person?.notes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter full name"
          required
          className="bg-muted/50"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="email@example.com"
          className="bg-muted/50"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Full address"
          className="bg-muted/50"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Additional notes..."
          rows={3}
          className="bg-muted/50"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 order-2 sm:order-1"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="flex-1 gradient-primary text-primary-foreground order-1 sm:order-2">
          {isLoading ? 'Saving...' : person ? 'Update' : 'Add Person'}
        </Button>
      </div>
    </form>
  );
};
