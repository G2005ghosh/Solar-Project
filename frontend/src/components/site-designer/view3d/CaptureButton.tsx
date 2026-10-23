'use client';

import React from 'react';
import { Camera, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CaptureButtonProps {
  onCapture?: (dataUrl: string) => void;
  className?: string;
}

export const CaptureButton: React.FC<CaptureButtonProps> = ({ onCapture, className = '' }) => {
  const [captured, setCaptured] = React.useState(false);

  const handleCapture = () => {
    // Find canvas in the viewport
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      if (onCapture) onCapture(dataUrl);

      // Download snapshot automatically
      const link = document.createElement('a');
      link.download = `ApnaSolar-3D-CAD-Site-Design-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();

      setCaptured(true);
      setTimeout(() => setCaptured(false), 2000);
    }
  };

  return (
    <Button
      onClick={handleCapture}
      variant="outline"
      size="sm"
      className={`rounded-xl border-slate-700 bg-slate-900/90 text-slate-200 hover:text-white hover:bg-slate-800 text-xs font-bold gap-1.5 backdrop-blur-md shadow-lg ${className}`}
      title="Capture 3D CAD Snapshot"
    >
      {captured ? (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>Snapshot Saved!</span>
        </>
      ) : (
        <>
          <Camera className="w-3.5 h-3.5 text-blue-400" />
          <span>Capture 3D</span>
        </>
      )}
    </Button>
  );
};

export default CaptureButton;
