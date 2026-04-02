import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const { id } = await params;

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify ownership through meeting
    const actionItem = await prisma.actionItem.findFirst({
      where: {
        id,
        meeting: {
          userId: user.id,
        },
      },
    });

    if (!actionItem) {
      return NextResponse.json(
        { error: 'Action item not found' },
        { status: 404 }
      );
    }

    const { completed, description, owner, dueDate } = await request.json();

    const updateData: {
      completed?: boolean;
      description?: string;
      owner?: string | null;
      dueDate?: Date | null;
    } = {};

    if (typeof completed === 'boolean') {
      updateData.completed = completed;
    }
    if (typeof description === 'string') {
      updateData.description = description;
    }
    if (owner !== undefined) {
      updateData.owner = owner || null;
    }
    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }

    const updatedItem = await prisma.actionItem.update({
      where: { id },
      data: updateData,
      include: {
        meeting: {
          select: {
            id: true,
            title: true,
            date: true,
          },
        },
      },
    });

    return NextResponse.json({ actionItem: updatedItem });
  } catch (error) {
    console.error('Update action item error:', error);
    return NextResponse.json(
      { error: 'Failed to update action item' },
      { status: 500 }
    );
  }
}