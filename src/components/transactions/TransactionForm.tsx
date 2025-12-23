import { useState, useRef } from 'react';
import { Transaction, Person } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransactionFormProps {
  persons: Person[];
  onSubmit: (data: Partial<Transaction> & { receiptFile?: File }) => void;
  onCancel: () => void;
  isLoading?: boolean;
  defaultPersonId?: string;
}

export const TransactionForm = ({
  persons,
  onSubmit,
  onCancel,
  isLoading,
  defaultPersonId,
}: TransactionFormProps) => {
  const [formData, setFormData] = useState({
    personId: defaultPersonId || '',
    amount: '',
    type: '' as 'IN' | 'OUT' | '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    note: '',
  });
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedPerson = persons.find((p) => p.id === formData.personId);
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount),
      type: formData.type as 'IN' | 'OUT',
      personName: selectedPerson?.name || '',
      receiptFile: receiptFile || undefined,
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removeFile = () => {
    setReceiptFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Person *</Label>
        <Select
          value={formData.personId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, personId: value }))
          }
        >
          <SelectTrigger className="bg-muted/50">
            <SelectValue placeholder="Select a person" />
          </SelectTrigger>
          <SelectContent>
            {persons.map((person) => (
              <SelectItem key={person.id} value={person.id}>
                {person.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount *</Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            required
            className="bg-muted/50 font-mono"
          />
        </div>

        <div className="space-y-2">
          <Label>Type *</Label>
          <Select
            value={formData.type}
            onValueChange={(value: 'IN' | 'OUT') =>
              setFormData((prev) => ({ ...prev, type: value }))
            }
          >
            <SelectTrigger className="bg-muted/50">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IN">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-success" />
                  Money In
                </span>
              </SelectItem>
              <SelectItem value="OUT">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-destructive" />
                  Money Out
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">Date *</Label>
          <Input
            id="date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            required
            className="bg-muted/50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="time">Time *</Label>
          <Input
            id="time"
            name="time"
            type="time"
            value={formData.time}
            onChange={handleChange}
            required
            className="bg-muted/50"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">Note</Label>
        <Textarea
          id="note"
          name="note"
          value={formData.note}
          onChange={handleChange}
          placeholder="Transaction note..."
          rows={2}
          className="bg-muted/50"
        />
      </div>

      {/* Receipt Upload */}
      <div className="space-y-2">
        <Label>Receipt Image</Label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        
        {previewUrl ? (
          <div className="relative rounded-lg border border-border overflow-hidden">
            <img
              src={previewUrl}
              alt="Receipt preview"
              className="w-full h-40 object-cover"
            />
            <button
              type="button"
              onClick={removeFile}
              className="absolute top-2 right-2 p-1 rounded-full bg-foreground/80 text-background hover:bg-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'w-full h-32 border-2 border-dashed border-border rounded-lg',
              'flex flex-col items-center justify-center gap-2',
              'text-muted-foreground hover:text-foreground hover:border-primary/50',
              'transition-colors'
            )}
          >
            <div className="p-3 rounded-full bg-muted">
              <Upload className="h-5 w-5" />
            </div>
            <span className="text-sm">Click to upload receipt</span>
            <span className="text-xs">PNG, JPG up to 5MB</span>
          </button>
        )}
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
        <Button
          type="submit"
          disabled={isLoading || !formData.personId || !formData.type}
          className="flex-1 gradient-primary text-primary-foreground order-1 sm:order-2"
        >
          {isLoading ? 'Adding...' : 'Add Transaction'}
        </Button>
      </div>
    </form>
  );
};
