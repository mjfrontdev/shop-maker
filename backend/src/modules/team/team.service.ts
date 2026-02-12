import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AddTeamMemberDto, UpdateTeamMemberDto, TeamRole } from './dto/team.dto';

@Injectable()
export class TeamService {
  constructor(private prisma: PrismaService) {}

  private async verifyOwnership(storeId: string, userId: string) {
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (!store) {
      throw new ForbiddenException('فقط مالک فروشگاه می‌تواند تیم را مدیریت کند');
    }

    return store;
  }

  async addTeamMember(dto: AddTeamMemberDto, ownerId: string) {
    await this.verifyOwnership(dto.storeId, ownerId);

    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('کاربری با این ایمیل یافت نشد');
    }

    if (user.id === ownerId) {
      throw new BadRequestException('شما نمی‌توانید خودتان را به تیم اضافه کنید');
    }

    // Check if already a member
    const existing = await this.prisma.storeTeamMember.findFirst({
      where: { storeId: dto.storeId, userId: user.id },
    });

    if (existing) {
      throw new BadRequestException('این کاربر قبلاً عضو تیم است');
    }

    return this.prisma.storeTeamMember.create({
      data: {
        storeId: dto.storeId,
        userId: user.id,
        role: dto.role,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async getTeamMembers(storeId: string, userId: string) {
    // Check if user has access (owner or team member)
    const store = await this.prisma.store.findFirst({
      where: {
        id: storeId,
        OR: [
          { ownerId: userId },
          { teamMembers: { some: { userId } } },
        ],
      },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });

    if (!store) {
      throw new ForbiddenException('دسترسی ندارید');
    }

    const members = await this.prisma.storeTeamMember.findMany({
      where: { storeId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Add owner as first member
    return [
      {
        id: 'owner',
        userId: store.owner.id,
        user: store.owner,
        role: TeamRole.OWNER,
        isOwner: true,
      },
      ...members.map((m) => ({ ...m, isOwner: false })),
    ];
  }

  async updateTeamMember(memberId: string, dto: UpdateTeamMemberDto, ownerId: string) {
    const member = await this.prisma.storeTeamMember.findUnique({
      where: { id: memberId },
      include: { store: true },
    });

    if (!member) {
      throw new NotFoundException('عضو تیم یافت نشد');
    }

    await this.verifyOwnership(member.storeId, ownerId);

    return this.prisma.storeTeamMember.update({
      where: { id: memberId },
      data: { role: dto.role },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async removeTeamMember(memberId: string, ownerId: string) {
    const member = await this.prisma.storeTeamMember.findUnique({
      where: { id: memberId },
      include: { store: true },
    });

    if (!member) {
      throw new NotFoundException('عضو تیم یافت نشد');
    }

    await this.verifyOwnership(member.storeId, ownerId);

    await this.prisma.storeTeamMember.delete({
      where: { id: memberId },
    });

    return { message: 'عضو تیم با موفقیت حذف شد' };
  }

  // Check if user has access to store (owner or team member)
  async hasAccess(storeId: string, userId: string): Promise<boolean> {
    const store = await this.prisma.store.findFirst({
      where: {
        id: storeId,
        OR: [
          { ownerId: userId },
          { teamMembers: { some: { userId } } },
        ],
      },
    });

    return !!store;
  }

  // Check user's role in store
  async getUserRole(storeId: string, userId: string): Promise<TeamRole | null> {
    const store = await this.prisma.store.findFirst({
      where: { id: storeId, ownerId: userId },
    });

    if (store) {
      return TeamRole.OWNER;
    }

    const member = await this.prisma.storeTeamMember.findFirst({
      where: { storeId, userId },
    });

    return member?.role as TeamRole || null;
  }
}
