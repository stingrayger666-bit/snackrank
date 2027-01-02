import { NextResponse } from 'next/server';
import { prisma } from '@/app/lib/prisma';

export const dynamic = 'force-dynamic';

const MIN_REVIEWS = 3; // 至少幾則評價才會上榜
const MAX_ITEMS = 4;

export async function GET() {
  try {
    const groups = await prisma.review.groupBy({
      by: ['store', 'product'],
      _avg: { rating: true },
      _count: { rating: true },
      having: { rating: { _count: { gte: MIN_REVIEWS } } },
      orderBy: [{ _avg: { rating: 'desc' } }, { _count: { rating: 'desc' } }],
      take: MAX_ITEMS,
    });

    const products = groups.map((group) => ({
      store: group.store,
      product: group.product,
      average: Math.round(group._avg.rating ?? 0),
      count: group._count.rating,
    }));

    return NextResponse.json({ products });
  } catch (error) {
    console.error('hot products failed:', error);
    return NextResponse.json({ products: [] });
  }
}