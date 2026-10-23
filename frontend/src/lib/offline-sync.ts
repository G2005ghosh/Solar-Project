/**
 * OfflineSyncManager handles queuing data and photo uploads when the installer has weak or no signal.
 * This directly supports Stage B: "Installers on weak signal. Plan for photo uploads that retry."
 */

export interface SyncTask {
  id: string;
  type: 'photo_upload' | 'survey_submit';
  url: string;
  payload: any;
  status: 'pending' | 'syncing' | 'failed';
  retryCount: number;
}

export class OfflineSyncManager {
  private static QUEUE_KEY = 'apnasolar_sync_queue';

  static async addTask(task: Omit<SyncTask, 'id' | 'status' | 'retryCount'>) {
    const queue = this.getQueue();
    const newTask: SyncTask = {
      ...task,
      id: crypto.randomUUID(),
      status: 'pending',
      retryCount: 0
    };
    queue.push(newTask);
    this.saveQueue(queue);
    
    // Attempt immediate sync if online
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      this.processQueue();
    }
  }

  static async processQueue() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    
    const queue = this.getQueue();
    const pendingTasks = queue.filter(t => t.status === 'pending' || t.status === 'failed');
    let updatedQueue = [...queue];

    for (let task of pendingTasks) {
      try {
        task.status = 'syncing';
        
        // Simulating the API Call
        await fetch(task.url, {
          method: 'POST',
          body: JSON.stringify(task.payload),
          headers: { 'Content-Type': 'application/json' }
        });
        
        // Remove from queue on success
        updatedQueue = updatedQueue.filter(t => t.id !== task.id);
      } catch (err) {
        // Increment retry and mark failed on error
        const failedTaskIndex = updatedQueue.findIndex(t => t.id === task.id);
        if (failedTaskIndex > -1) {
          updatedQueue[failedTaskIndex].status = 'failed';
          updatedQueue[failedTaskIndex].retryCount += 1;
        }
      }
      this.saveQueue(updatedQueue);
    }
  }

  private static getQueue(): SyncTask[] {
    if (typeof sessionStorage === 'undefined') return [];
    const data = sessionStorage.getItem(this.QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private static saveQueue(queue: SyncTask[]) {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.setItem(this.QUEUE_KEY, JSON.stringify(queue));
  }
}

// Automatically resume uploads when the browser comes back online
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    OfflineSyncManager.processQueue();
  });
}