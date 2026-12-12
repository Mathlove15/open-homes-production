import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL || 'redis://redis:6379', {
  maxRetriesPerRequest: null,
});

export const syncQueue = new Queue('mls-sync-queue', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 50,
    removeOnFail: false,
  },
});

export const syncWorker = new Worker(
  'mls-sync-queue',
  async (job) => {
    const baseUrl = process.env.RESO_API_BASE_URL;
    if (!baseUrl) {
      console.log(`[MLS Sync] Job ${job.id} completed (no external RESO_API_BASE_URL configured).`);
      return { status: 'skipped' };
    }
    const res = await fetch(`${baseUrl}/Property`);
    if (!res.ok) {
      throw new Error(`RESO API responded with status ${res.status}`);
    }
    return res.json();
  },
  { connection }
);

syncWorker.on('failed', (job, err) => {
  console.error(`[MLS Sync] Job ${job?.id} attempt ${job?.attemptsMade} failed: ${err.message}`);
});
