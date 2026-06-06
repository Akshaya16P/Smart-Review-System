import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import { useBatches } from '@/hooks/useBatches';
import { useAuthStore } from '@/stores/auth-store';
import { toast } from 'sonner';
import { Plus, BookOpen, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AdminBatches: React.FC = () => {
  const { batches, isLoading, createBatch } = useBatches();
  const { activeBatchId, setActiveBatch } = useAuthStore();
  
  const [newYear, setNewYear] = useState('');
  const [newDept, setNewDept] = useState('CSE');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreate = async () => {
    if (!newYear) return toast.error('Please enter year');
    try {
      await createBatch({ year: parseInt(newYear), department: newDept });
      toast.success('Batch created successfully');
      setIsDialogOpen(false);
      setNewYear('');
    } catch (err) {
      toast.error('Failed to create batch');
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Manage Academic Batches" breadcrumbs={[{ label: 'Admin', path: '/admin/dashboard' }, { label: 'Batches' }]} />

      <div className="flex justify-between items-center mb-6">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-navy hover:bg-navy/90 text-white gap-2">
              <Plus className="w-4 h-4" /> Create New Batch
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Academic Batch</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Batch Year (Start)</label>
                <Input 
                  placeholder="e.g. 2024" 
                  value={newYear} 
                  onChange={(e) => setNewYear(e.target.value)} 
                  type="number"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Department</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                >
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="ECE">ECE</option>
                  <option value="MECH">MECH</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button className="bg-gold text-gold-foreground" onClick={handleCreate}>Create Batch</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 animate-spin text-navy" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.length > 0 ? (
            batches.map((b: any, index: number) => (
              <div 
                key={b._id || b.batch_id || `batch-${index}`} 
                className={`bg-card rounded-xl border-2 transition-all p-6 shadow-sm hover:shadow-md ${b._id === activeBatchId ? 'border-gold bg-gold/5' : 'border-border bg-white'}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-navy/10 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-navy" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-navy">{b.year}–{String(b.year + 1).slice(2)}</h3>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-tight">{b.department}</p>
                    </div>
                  </div>
                  <StatusBadge status={(b.is_active ?? b.isActive) ? 'Active' : 'Archived'} variant={(b.is_active ?? b.isActive) ? 'success' : 'default'} />
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Students</p>
                    <p className="text-xl font-black text-foreground">{b.student_count || b.studentCount || 0}</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Teams</p>
                    <p className="text-xl font-black text-foreground">{b.team_count || b.teamCount || 0}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-border mt-auto">
                  {b._id !== activeBatchId && (
                    <Button 
                      variant="outline" 
                      className="flex-1 text-xs h-9 border-navy text-navy hover:bg-navy hover:text-white"
                      onClick={() => { setActiveBatch(b._id, `${b.year}–${String(b.year + 1).slice(2)}`); toast.success(`${b.year} Batch Activated`); }}
                    >
                      Set Active
                    </Button>
                  )}
                  <Button variant="ghost" className="text-xs h-9 text-muted-foreground hover:text-alert-red">Settings</Button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full h-48 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-muted/10">
              <BookOpen className="w-10 h-10 text-muted-foreground/30 mb-2" />
              <p className="text-muted-foreground font-medium">No batches created yet</p>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
};

export default AdminBatches;

