import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getAuthenticatedUser } from '@/app/lib/auth';
import { isActivityAdmin } from '@/app/lib/activity-utils';
import { isRateLimited, tooManyRequests } from '@/app/lib/rate-limit';
import { deleteReview } from '@/app/lib/server-store';

export const dynamic = 'force-dynamic';

const photoBucket = 'review-photos';

function photoFilenames(urls: string[]) {
  const base = process.env.SUPABASE_URL;
  if (!base) return [];
  const prefix = `${base}/storage/v1/object/public/${photoBucket}/`;
  return urls
    .filter((url) => url.startsWith(prefix))
    .map((url) => url.slice(prefix.length))
    .filter((name) => /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name));
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ error: '請先登入。' }, { status: 401 });

    if (await isRateLimited('review-delete', `user:${user.id}`, 30, 3600)) {
      return tooManyRequests();
    }

    const { id } = await params;
    if (!/^[0-9a-f-]{36}$/.test(id)) {
      return NextResponse.json({ error: '找不到這則評價。' }, { status: 404 });
    }

    const result = await deleteReview({
      reviewId: id,
      userId: user.id,
      isAdmin: isActivityAdmin(user.email),
    });
    if ('error' in result) {
      return result.error === 'not_found'
        ? NextResponse.json({ error: '找不到這則評價。' }, { status: 404 })
        : NextResponse.json({ error: '你沒有權限刪除這則評價。' }, { status: 403 });
    }

    const filenames = photoFilenames(result.imageUrls);
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (filenames.length > 0 && supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
        await supabase.storage.from(photoBucket).remove(filenames);
      } catch (error) {
        console.error('delete review photos failed:', error);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('delete review failed:', error);
    return NextResponse.json({ error: '無法刪除評價，請稍後再試。' }, { status: 400 });
  }
}