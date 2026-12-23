import { createSession, endSession, HttpError, readJson, route } from '@/lib/auth';
import { transaction } from '@/lib/db';
import { createDemo } from '@/lib/demo';

// Každý návštevník dostane vlastnú ukážkovú triedu, ktorá sa po dni zmaže.
export const POST = route(async (request) => {
  if (process.env.DEMO_MODE === 'off') throw new HttpError(404, 'err.data');
  const { role } = await readJson(request);
  if (role !== 'student' && role !== 'teacher') throw new HttpError(400, 'err.data');
  const demo = await transaction(createDemo);
  await endSession();
  await createSession(demo[role]);
  return { role };
});
