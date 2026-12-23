import { endSession, route } from '@/lib/auth';

export const POST = route(() => endSession());
