import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PersonCard } from '@/components/persons/PersonCard';
import { PersonForm } from '@/components/persons/PersonForm';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Person } from '@/types';
import { Plus, Search, Grid, List } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { DataTable } from '@/components/common/DataTable';
import { Badge } from '@/components/common/Badge';
import { cn } from '@/lib/utils';
import { apiService } from '@/lib/api';

const Persons = () => {
  const [persons, setPersons] = useState<Person[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const navigate = useNavigate();
  const { toast } = useToast();

  // Fetch persons from API
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.error('No auth token found');
      return;
    }
    fetchPersons();
  }, []);

  const fetchPersons = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.get<any>('/persons');
      console.log('Fetch persons response:', response);
      
      if (response.success) {
        // Handle different response structures
        const persons = response.data?.data?.persons || response.data?.persons || response.data || [];
        setPersons(persons);
      } else {
        toast({
          title: 'Error',
          description: response.error || 'Failed to load persons',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error fetching persons:', error);
      toast({
        title: 'Error',
        description: 'Failed to load persons',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPersons = persons.filter(
    (person) =>
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (person.phone && person.phone.includes(searchQuery)) ||
      (person.email && person.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAddPerson = async (data: Partial<Person>) => {
    try {
      console.log('Submitting person data:', data);
      const response = await apiService.post<any>('/persons', data);
      console.log('Add person response:', response);
      
      if (response.success) {
        // Handle different response structures
        const newPerson = response.data?.data?.person || response.data?.person || response.data;
        
        if (newPerson) {
          setPersons((prev) => [newPerson, ...prev]);
          setIsAddModalOpen(false);
          toast({
            title: 'Person added',
            description: `${newPerson.name} has been added successfully.`,
          });
          // Refresh the list to ensure consistency
          fetchPersons();
        } else {
          toast({
            title: 'Error',
            description: 'Invalid response from server',
            variant: 'destructive',
          });
        }
      } else {
        toast({
          title: 'Error',
          description: response.error || 'Failed to add person',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error adding person:', error);
      toast({
        title: 'Error',
        description: 'Failed to add person',
        variant: 'destructive',
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (person: Person) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
            {person.name.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-foreground">{person.name}</p>
            {person.phone && <p className="text-xs text-muted-foreground">{person.phone}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (person: Person) => (
        <span className="text-muted-foreground">{person.email || '-'}</span>
      ),
    },
    {
      key: 'totalIn',
      header: 'Total In',
      render: (person: Person) => (
        <span className="font-mono text-success">{formatCurrency(person.totalIn)}</span>
      ),
    },
    {
      key: 'totalOut',
      header: 'Total Out',
      render: (person: Person) => (
        <span className="font-mono text-destructive">{formatCurrency(person.totalOut)}</span>
      ),
    },
    {
      key: 'balance',
      header: 'Balance',
      render: (person: Person) => (
        <Badge variant={person.balance >= 0 ? 'success' : 'destructive'}>
          {formatCurrency(person.balance)}
        </Badge>
      ),
    },
  ];

  return (
    <DashboardLayout title="Persons">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name, phone, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-card border-border"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-border rounded-lg p-1 bg-card">
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-2 rounded-md transition-colors',
                    viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="Grid view"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-2 rounded-md transition-colors',
                    viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="gradient-primary text-primary-foreground shadow-glow hover:shadow-none transition-shadow flex-1 sm:flex-initial"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Person
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading persons...</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPersons.map((person) => (
              <PersonCard
                key={person.id || person._id}
                person={person}
                onClick={() => navigate(`/persons/${person.id || person._id}`)}
              />
            ))}
          </div>
        ) : (
          <DataTable
            data={filteredPersons}
            columns={columns}
            onRowClick={(person) => navigate(`/persons/${person.id || person._id}`)}
            emptyMessage="No persons found"
          />
        )}

        {!isLoading && filteredPersons.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {searchQuery ? 'No persons found matching your search.' : 'No persons found. Add your first person to get started.'}
            </p>
          </div>
        )}
      </div>

      {/* Add Person Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Person"
        description="Enter the details of the new person."
        size="md"
      >
        <PersonForm
          onSubmit={handleAddPerson}
          onCancel={() => setIsAddModalOpen(false)}
        />
      </Modal>
    </DashboardLayout>
  );
};

export default Persons;
