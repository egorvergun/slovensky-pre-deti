import { HttpError, requireUser, route } from '@/lib/auth';
import { query } from '@/lib/db';

export const DELETE = route(async (request, { id }) => {
  const user = await requireUser('teacher');
  if (!/^\d{1,9}$/.test(id)) throw new HttpError(404, 'err.data');
  const removed = await query(
    `UPDATE users SET class_id = NULL WHERE id = $1
     AND class_id = (SELECT id FROM classes WHERE teacher_id = $2) RETURNING id`,
    [id, user.id]
  );
  if (!removed.length) throw new HttpError(404, 'err.data');
});
