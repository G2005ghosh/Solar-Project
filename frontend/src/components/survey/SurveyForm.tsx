'use client';

import React, { useState } from 'react';
import { OfflineSyncManager } from '../../lib/offline-sync';
import { ProjectStatus } from '@shared/workflow/statuses';

export const SurveyForm = ({ projectId }: { projectId: string }) => {
  const [dimensions, setDimensions] = useState({ length: '', width: '' });
  const [obstacleNotes, setObstacleNotes] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Convert files to base64 or prepare object URLs for offline queuing
    // (Simplified for this mockup. In a real app, you'd serialize the files via IndexedDB)
    const payload = {
       projectId,
       dimensions,
       obstacleNotes,
       fileNames: files.map(f => f.name),
       statusUpdateTo: ProjectStatus.SURVEY_DONE,
       timestamp: new Date().toISOString()
    };

    // Use the OfflineSyncManager instead of a direct API call.
    // If the installer is in a dead zone, the upload safely queues and retries later.
    await OfflineSyncManager.addTask({
       type: 'survey_submit',
       url: '/api/installer/survey/submit',
       payload
    });

    alert('Survey queued for upload! It will sync automatically in the background when you have an internet connection.');
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm max-w-xl mx-auto mt-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Site Survey: {projectId}</h2>
      
      <div className="mb-5">
        <label className="block text-sm font-semibold text-gray-700">Verified Roof Dimensions (Meters)</label>
        <div className="flex gap-4 mt-2">
          <input type="number" placeholder="Length" className="border border-gray-300 p-2 rounded w-full" 
            value={dimensions.length} onChange={e => setDimensions({...dimensions, length: e.target.value})} required/>
          <input type="number" placeholder="Width" className="border border-gray-300 p-2 rounded w-full"
            value={dimensions.width} onChange={e => setDimensions({...dimensions, width: e.target.value})} required/>
        </div>
      </div>

      <div className="mb-5">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Obstacle & Shading Notes</label>
        <textarea className="border border-gray-300 p-2 rounded w-full h-28" 
          placeholder="Note tank heights, nearby buildings casting shadows, roof condition..."
          value={obstacleNotes} onChange={e => setObstacleNotes(e.target.value)} required/>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Site Photos</label>
        <p className="text-xs text-gray-500 mb-2">Don&apos;t worry about weak signals. Photos will upload in the background.</p>
        <input type="file" multiple accept="image/*" className="block w-full border border-gray-300 rounded p-2 text-sm"
          onChange={e => setFiles(Array.from(e.target.files || []))} />
        {files.length > 0 && (
          <p className="text-xs text-blue-600 mt-1 font-medium">{files.length} file(s) selected</p>
        )}
      </div>

      <button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 transition-colors text-white px-4 py-3 rounded-md font-semibold w-full">
        {isSubmitting ? 'Queuing...' : 'Submit Survey (Sync Offline)'}
      </button>
    </form>
  );
};
