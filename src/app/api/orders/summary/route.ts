import { StatusPesanan } from '@/app/generated/prisma/client';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const where =
      session.user.role === 'admin' ? undefined : { userId: session.user.id };

    const grouped = await prisma.pesanan.groupBy({
      by: ['statusPesanan'],
      where,
      _count: { _all: true },
    });

    const perStatus: Record<StatusPesanan, number> = {
      TERTUNDA: 0,
      DIPROSES: 0,
      DIKIRIM: 0,
      SELESAI: 0,
      DIBATALKAN: 0,
    };

    let total = 0;
    for (const row of grouped) {
      perStatus[row.statusPesanan] = row._count._all;
      total += row._count._all;
    }

    return NextResponse.json({ total, perStatus });
  } catch (error) {
    console.error('GET_ORDERS_SUMMARY_ERROR', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 },
    );
  }
}
