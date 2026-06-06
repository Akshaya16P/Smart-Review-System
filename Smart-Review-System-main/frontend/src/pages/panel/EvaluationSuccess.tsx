import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import { CheckCircle } from 'lucide-react';

const EvaluationSuccess: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-card rounded-lg border border-border p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-lg font-bold text-navy">Evaluation Submitted Successfully!</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Team #{teamId} evaluation has been sent to HOD for approval.
          </p>
          <div className="flex gap-3 justify-center mt-6">
            <button onClick={() => navigate('/panel/dashboard')}
              className="px-5 py-2 border border-navy text-navy font-semibold text-sm rounded-md hover:bg-navy/5">
              Back to Dashboard
            </button>
            <button onClick={() => navigate('/panel/dashboard')}
              className="px-5 py-2 bg-gold text-gold-foreground font-semibold text-sm rounded-md hover:opacity-90">
              View All Teams
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default EvaluationSuccess;
