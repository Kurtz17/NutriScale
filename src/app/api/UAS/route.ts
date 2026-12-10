import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const searchParams = url.searchParams;
  const q = searchParams.get('q') || '';
  const urut = searchParams.get('urut') || 'terbaru';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);

  // if input is not valid, return error
  if (isNaN(page) || isNaN(limit) || page < 1 || limit < 1) {
    return NextResponse.json(
      { success: false, error: 'Invalid input parameters' },
      { status: 400 },
    );
  }

  let orderBy: { [key: string]: 'asc' | 'desc' } = { createdAt: 'desc' };
  if (urut === 'nama') {
    orderBy = { name: 'asc' };
  } else if (urut === 'terbaru') {
    orderBy = { createdAt: 'desc' };
  } else {
    return NextResponse.json(
      { success: false, error: 'Invalid sort parameter' },
      { status: 400 },
    );
  }

  try {
    const users = await prisma.user.findMany({
      where: {
        role: {
          not: 'admin',
        },
        name: {
          contains: q,
          mode: 'insensitive',
        },
      },
      orderBy: orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        banned: true,
        banReason: true,
        banExpires: true,
        lastOnline: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: users,
      pagination: {
        dataCount: users.length,
        page,
        limit,
      },
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 },
    );
  }
}
