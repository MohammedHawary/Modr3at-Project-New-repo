import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EventEmitter2 } from "@nestjs/event-emitter";
import bcrypt from "bcryptjs";
import { Prisma, UserRole, UserType } from "@/generated/prisma/client.js";
import { CreateUserDto } from "@/modules/users/dtos/create-user.dto.js";
import { UpdateUserDto } from "@/modules/users/dtos/update-user.dto.js";
import { UserResponseDto } from "@/modules/users/dtos/user-response.dto.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { UsersRepository } from "@/modules/users/users.repository.js";
import { UserWithUnit } from "@/modules/users/types/user.types.js";

const userWithUnitQueryArgs = {
  include: {
    unit: {
      select: {
        id: true,
        name: true,
      },
    },
  },
  omit: {
    password: true,
  },
} satisfies Prisma.UserDefaultArgs;

const unitScopedRoles = new Set<UserRole>([UserRole.SHOOTING, UserRole.SUPPLIES]);

@Injectable()
export class UsersService {
  private readonly saltRounds: number;

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.saltRounds = parseInt(this.configService.get<string>("PASSWORD_SALT_ROUNDS") || "12");
  }

  private validateUnitAccess(userType: UserType, unitId?: number | null) {
    if (userType === UserType.UNIT && !unitId) {
      throw new BadRequestException("unitId is required for UNIT users");
    }
  }

  private resolveUserType(role: UserRole, requestedType?: UserType) {
    return unitScopedRoles.has(role) ? UserType.UNIT : requestedType ?? UserType.UNIT;
  }

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const userType = this.resolveUserType(dto.role, dto.userType);
    this.validateUnitAccess(userType, dto.unitId);

    const existing = await this.usersRepository.findUnique({
      where: { militaryId: dto.militaryId },
    });

    if (existing) {
      throw new ConflictException("User with this military ID already exists");
    }

    const hashedPassword = await bcrypt.hash(dto.password, this.saltRounds);

    const user = await this.usersRepository.create<UserWithUnit>({
      data: {
        militaryId: dto.militaryId,
        username: dto.username,
        label: dto.label,
        password: hashedPassword,
        role: dto.role,
        userType,
        unitId: dto.unitId || null,
      },
      ...userWithUnitQueryArgs,
    });

    this.eventEmitter.emit("user.created", {
      userId: user.id,
      username: dto.militaryId,
      role: dto.role,
    });

    return user;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
    userType?: "SYSTEM" | "UNIT",
  ): Promise<PaginatedResult<UserResponseDto>> {
    const conditions: Prisma.UserWhereInput[] = [];

    if (search) {
      conditions.push({
        OR: [
          { militaryId: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { label: { contains: search, mode: Prisma.QueryMode.insensitive } },
          { username: { contains: search, mode: Prisma.QueryMode.insensitive } },
        ],
      });
    }

    if (userType === "SYSTEM") {
      conditions.push({ userType, role: { notIn: Array.from(unitScopedRoles) } });
    }

    if (userType === "UNIT") {
      conditions.push({ OR: [{ userType }, { role: { in: Array.from(unitScopedRoles) } }] });
    }

    const where: Prisma.UserWhereInput = conditions.length > 0 ? { AND: conditions } : {};

    const result = await this.usersRepository.paginate<UserWithUnit>(
      {
        where,
        orderBy: { createdAt: "desc" },
        ...userWithUnitQueryArgs,
      },
      { page, limit },
    );

    return {
      data: result.data,
      meta: result.meta,
    };
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.usersRepository.findUnique<UserWithUnit>({
      where: { id },
      ...userWithUnitQueryArgs,
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return user;
  }

  async update(id: number, dto: UpdateUserDto): Promise<UserResponseDto> {
    const currentUser = await this.usersRepository.findUnique({
      where: { id },
    });

    if (!currentUser) {
      throw new NotFoundException("User not found");
    }

    if (dto.militaryId) {
      const existing = await this.usersRepository.findFirst({
        where: { militaryId: dto.militaryId, NOT: { id } },
      });

      if (existing) {
        throw new ConflictException("User with this military ID already exists");
      }
    }

    const updateData: Record<string, unknown> = { ...dto };
    const nextRole = dto.role ?? currentUser.role;
    const nextUserType = this.resolveUserType(nextRole, dto.userType ?? currentUser.userType);
    const nextUnitId = dto.unitId === undefined ? currentUser.unitId : dto.unitId;

    this.validateUnitAccess(nextUserType, nextUnitId);

    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, this.saltRounds);
    }

    if (nextUserType === UserType.SYSTEM) {
      updateData.unitId = null;
    }

    const user = await this.usersRepository.update<UserWithUnit>({
      where: { id },
      data: updateData,
      ...userWithUnitQueryArgs,
    });

    this.eventEmitter.emit("user.updated", {
      userId: user.id,
    });

    return user;
  }

  async remove(id: number): Promise<UserResponseDto> {
    await this.findOne(id);

    const user = await this.usersRepository.delete<UserWithUnit>({
      where: { id },
      ...userWithUnitQueryArgs,
    });

    this.eventEmitter.emit("user.deleted", {
      userId: user.id,
      deletedBy: 0,
    });

    return user;
  }
}
