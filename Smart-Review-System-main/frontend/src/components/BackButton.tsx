import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

const BackButton: React.FC = () => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(-1)}
      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-navy transition-colors mb-2"
    >
      <ChevronLeft className="w-3.5 h-3.5" />
      Back
    </button>
  );
};

export default BackButton;
