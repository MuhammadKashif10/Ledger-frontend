import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataTable } from '@/components/common/DataTable';
import { Badge } from '@/components/common/Badge';
import { Modal } from '@/components/common/Modal';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { ImagePreviewModal } from '@/components/transactions/ImagePreviewModal';
import { Button } from '@/components/ui/button';
import { getPersonById, getPersonTransactions, mockPersons } from '@/lib/mockData';
import { Transaction } from '@/types';
import { 
  ArrowLeft, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Plus, 
  Download,
  Phone,
  Mail,
  MapPin,
  FileText,
  Image as ImageIcon,
  Calendar
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const PersonDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const person = getPersonById(id || '');
  const [transactions, setTransactions] = useState<Transaction[]>(
    getPersonTransactions(id || '')
  );
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!person) {
    return (
      <DashboardLayout title="Person Not Found">
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-muted-foreground mb-4">Person not found</p>
          <Button onClick={() => navigate('/persons')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Persons
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleAddTransaction = (data: Partial<Transaction>) => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      personId: person.id,
      personName: person.name,
      amount: data.amount || 0,
      type: data.type || 'IN',
      date: data.date || new Date().toISOString().split('T')[0],
      time: data.time || new Date().toTimeString().slice(0, 5),
      note: data.note,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
    setIsAddTransactionOpen(false);
    toast({
      title: 'Transaction added',
      description: `${data.type} transaction of ${formatCurrency(data.amount || 0)} recorded.`,
    });
  };

  const handleExportPDF = () => {
    toast({
      title: 'Exporting PDF',
      description: 'Your ledger report is being generated...',
    });
    // In a real app, this would trigger PDF generation
  };

  const columns = [
    {
      key: 'date',
      header: 'Date',
      render: (t: Transaction) => (
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="font-medium">{formatDate(t.date)}</p>
            <p className="text-xs text-muted-foreground">{t.time}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (t: Transaction) => (
        <Badge variant={t.type === 'IN' ? 'success' : 'destructive'}>
          <span className="flex items-center gap-1">
            {t.type === 'IN' ? (
              <ArrowDownLeft className="h-3 w-3" />
            ) : (
              <ArrowUpRight className="h-3 w-3" />
            )}
            {t.type}
          </span>
        </Badge>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (t: Transaction) => (
        <span
          className={cn(
            'font-mono font-semibold',
            t.type === 'IN' ? 'text-success' : 'text-destructive'
          )}
        >
          {t.type === 'IN' ? '+' : '-'}{formatCurrency(t.amount)}
        </span>
      ),
    },
    {
      key: 'note',
      header: 'Note',
      render: (t: Transaction) => (
        <span className="text-muted-foreground text-sm truncate max-w-[200px] block">
          {t.note || '-'}
        </span>
      ),
    },
    {
      key: 'receipt',
      header: 'Receipt',
      render: (t: Transaction) => (
        t.receiptImage ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedImage(t.receiptImage || null);
            }}
            className="flex items-center gap-1.5 text-primary hover:text-primary/80"
          >
            <ImageIcon className="h-4 w-4" />
            <span className="text-sm">View</span>
          </button>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )
      ),
    },
  ];

  return (
    <DashboardLayout title={person.name}>
      <div className="space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/persons')}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Persons
        </Button>

        {/* Person Info Card */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-card animate-slide-up">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 sm:gap-6">
            <div className="flex items-start gap-3 sm:gap-4 flex-1">
              <div className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-2xl gradient-primary text-primary-foreground text-xl sm:text-2xl font-bold shadow-glow flex-shrink-0">
                {person.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">{person.name}</h2>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <span className="break-all">{person.phone}</span>
                  </div>
                  {person.email && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm sm:text-base">
                      <Mail className="h-4 w-4 flex-shrink-0" />
                      <span className="break-all">{person.email}</span>
                    </div>
                  )}
                  {person.address && (
                    <div className="flex items-start gap-2 text-muted-foreground text-sm sm:text-base">
                      <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <span className="break-words">{person.address}</span>
                    </div>
                  )}
                </div>
                {person.notes && (
                  <div className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span className="break-words">{person.notes}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:gap-6 text-center">
              <div className="p-3 sm:p-4 rounded-lg bg-success/5 border border-success/20">
                <ArrowDownLeft className="h-4 w-4 sm:h-5 sm:w-5 text-success mx-auto mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Total In</p>
                <p className="text-sm sm:text-lg font-bold text-success font-mono break-words">
                  {formatCurrency(person.totalIn)}
                </p>
              </div>
              <div className="p-3 sm:p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5 text-destructive mx-auto mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Total Out</p>
                <p className="text-sm sm:text-lg font-bold text-destructive font-mono break-words">
                  {formatCurrency(person.totalOut)}
                </p>
              </div>
              <div className={cn(
                'p-3 sm:p-4 rounded-lg border',
                person.balance >= 0 
                  ? 'bg-primary/5 border-primary/20' 
                  : 'bg-destructive/5 border-destructive/20'
              )}>
                <div className="h-4 w-4 sm:h-5 sm:w-5 mx-auto mb-2 rounded-full bg-current/20 flex items-center justify-center">
                  <span className={cn(
                    'text-xs font-bold',
                    person.balance >= 0 ? 'text-primary' : 'text-destructive'
                  )}>
                    $
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-1">Balance</p>
                <p className={cn(
                  'text-sm sm:text-lg font-bold font-mono break-words',
                  person.balance >= 0 ? 'text-primary' : 'text-destructive'
                )}>
                  {formatCurrency(person.balance)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-2">
            <h3 className="text-lg font-semibold text-foreground">Transaction History</h3>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={handleExportPDF} className="w-full sm:w-auto">
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button
                onClick={() => setIsAddTransactionOpen(true)}
                className="gradient-primary text-primary-foreground shadow-glow hover:shadow-none w-full sm:w-auto"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Transaction
              </Button>
            </div>
          </div>

          <DataTable
            data={transactions}
            columns={columns}
            emptyMessage="No transactions yet"
          />
        </div>
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={isAddTransactionOpen}
        onClose={() => setIsAddTransactionOpen(false)}
        title="Add Transaction"
        description={`Add a new transaction for ${person.name}`}
        size="md"
      >
        <TransactionForm
          persons={mockPersons}
          defaultPersonId={person.id}
          onSubmit={handleAddTransaction}
          onCancel={() => setIsAddTransactionOpen(false)}
        />
      </Modal>

      {/* Image Preview Modal */}
      <ImagePreviewModal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        imageUrl={selectedImage || ''}
        title="Receipt Image"
      />
    </DashboardLayout>
  );
};

export default PersonDetail;
