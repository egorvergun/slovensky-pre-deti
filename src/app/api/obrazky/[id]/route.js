import { HttpError, route } from '@/lib/auth';
import { query } from '@/lib/db';

export const GET = route(async (request, { id }) => {
  const [image] = await query('SELECT mime, data FROM images WHERE id = $1', [id]);
  if (!image) throw new HttpError(404, 'err.data');
  return new Response(image.data, {
    headers: { 'Content-Type': image.mime, 'Cache-Control': 'private, max-age=31536000, immutable' },
  });
});
