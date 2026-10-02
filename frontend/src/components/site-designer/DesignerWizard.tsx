'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '../../store/designerStore';
import ResultsSummary from './ResultsSummary';
import { api } from '../../lib/api';

export const DesignerWizard = () => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isEngineerMode, calculateResults, design, calculations, addPanel } = useDesignerStore();

  const handleNext = () => {
    if (step === 2) {
      // Mocking panel placement for visual testing
      addPanel({ id: crypto.randomUUID(), x: 10, y: 10, orientation: 'portrait', model: 'Standard', wattage: 500 });
      addPanel({ id: crypto.randomUUID(), x: 12, y: 10, orientation: 'portrait', model: 'Standard', wattage: 500 });
      addPanel({ id: crypto.randomUUID(), x: 14, y: 10, orientation: 'portrait', model: 'Standard', wattage: 500 });
    }
    if (step === 3) calculateResults();
    setStep(s => Math.min(s + 1, 4));
  };

  const handleSubmitDesign = async () => {
    setIsSubmitting(true);
    try {
      // Connecting Frontend to Backend!
      // This sends the payload to our Node.js server, which triggers the Workflow Engine
      const response = await api.post('/designs/submit', {
        design,
        calculations
      });
      alert('Success! ' + response.message);
      // You could redirect the user to their dashboard here
    } catch (error: any) {
      alert('Failed to submit: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* Sidebar Controls */}
      <div className="w-96 bg-white border-r p-6 flex flex-col shadow-lg z-10">
        <h2 className="text-2xl font-bold mb-2 text-gray-900">
          {isEngineerMode ? 'Engineer Review' : 'Site Designer'}
        </h2>
        <div className="text-sm text-gray-500 mb-8 border-b pb-4">
          Step {step} of 4
        </div>
        
        <div className="flex-1">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">1. Locate Your Roof</h3>
              <p className="text-sm text-gray-600">Enter your address to locate your property on the map.</p>
              <input type="text" placeholder="Search address..." className="w-full border p-3 rounded bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">2. Draw Boundaries & Obstacles</h3>
              <p className="text-sm text-gray-600">Trace the outline of your roof and highlight any obstacles like water tanks or AC units.</p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button className="border p-2 rounded hover:bg-gray-50 text-sm font-medium">Draw Roof</button>
                <button className="border p-2 rounded hover:bg-gray-50 text-sm font-medium">Add Obstacle</button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">3. Place Solar Panels</h3>
              <p className="text-sm text-gray-600">We automatically fit panels onto your roof area, avoiding the obstacles you marked.</p>
              <div className="bg-blue-50 text-blue-800 p-4 rounded-md text-sm">
                <strong>{design.panels.length} panels</strong> currently placed.
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">4. Review & Submit</h3>
              <ResultsSummary />
            </div>
          )}
        </div>

        <div className="mt-auto flex justify-between pt-6 border-t border-gray-100">
          <button 
            disabled={step === 1 || isSubmitting} 
            onClick={() => setStep(s => s - 1)} 
            className={`px-5 py-2 rounded font-medium transition-colors ${step === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            Back
          </button>
          
          {step < 4 ? (
            <button onClick={handleNext} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium shadow-sm transition-colors">
              Next Step
            </button>
          ) : (
            <button 
              onClick={handleSubmitDesign} 
              disabled={isSubmitting} 
              className={`px-6 py-2 ${isSubmitting ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'} text-white rounded font-medium shadow-sm transition-colors`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Design'}
            </button>
          )}
        </div>
      </div>
      
      {/* Interactive Canvas Area */}
      <div className="flex-1 bg-slate-200 relative overflow-hidden flex flex-col items-center justify-center backgroundImage pattern-dots">
        <div className="absolute top-4 right-4 bg-white p-2 rounded shadow text-sm font-semibold flex gap-2">
           <button className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200">2D</button>
           <button className="px-3 py-1 rounded hover:bg-gray-100">3D View</button>
        </div>
        
        <div className="text-slate-400 font-medium text-xl flex flex-col items-center">
          <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
          Interactive Canvas rendering here...
        </div>
      </div>
    </div>
  );
};

export default DesignerWizard;
