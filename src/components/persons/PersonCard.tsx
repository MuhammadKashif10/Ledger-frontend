import { Person } from '@/types';
import { cn } from '@/lib/utils';
import { Phone, Mail, MapPin, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

interface PersonCardProps {
  person: Person;
  onClick?: () => void;
}

export const PersonCard = ({ person, onClick }: PersonCardProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border border-border bg-card p-4 sm:p-5 shadow-card transition-all duration-300 hover:shadow-card-hover animate-slide-up',
        onClick && 'cursor-pointer hover:border-primary/30'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-lg">
            {person.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-foreground truncate">{person.name}</h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Phone className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{person.phone}</span>
            </div>
          </div>
        </div>
        <div
          className={cn(
            'px-2.5 py-1 rounded-full text-xs font-medium',
            person.balance >= 0
              ? 'bg-success/10 text-success'
              : 'bg-destructive/10 text-destructive'
          )}
        >
          {person.balance >= 0 ? 'Credit' : 'Debit'}
        </div>
      </div>

      {/* Contact Info */}
      <div className="space-y-2 mb-4 text-sm">
        {person.email && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-3.5 w-3.5" />
            <span className="truncate">{person.email}</span>
          </div>
        )}
        {person.address && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{person.address}</span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <ArrowDownLeft className="h-3 w-3 text-success" />
            <span className="text-xs text-muted-foreground">In</span>
          </div>
          <p className="text-sm font-semibold text-success font-mono">
            {formatCurrency(person.totalIn)}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <ArrowUpRight className="h-3 w-3 text-destructive" />
            <span className="text-xs text-muted-foreground">Out</span>
          </div>
          <p className="text-sm font-semibold text-destructive font-mono">
            {formatCurrency(person.totalOut)}
          </p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <span className="text-xs text-muted-foreground">Balance</span>
          </div>
          <p
            className={cn(
              'text-sm font-semibold font-mono',
              person.balance >= 0 ? 'text-success' : 'text-destructive'
            )}
          >
            {formatCurrency(person.balance)}
          </p>
        </div>
      </div>
    </div>
  );
};
