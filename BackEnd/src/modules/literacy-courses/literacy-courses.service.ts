import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { CreateLiteracyCourseDto, UpdateLiteracyCourseDto } from "./dtos/course.dto.js";
import { LiteracyCoursesRepository } from "./literacy-courses.repository.js";
import type { LiteracyCourseWithRelations } from "./types/literacy-courses.types.js";
import { LiteracyCourseUpdateInput } from "@/generated/prisma/models.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class LiteracyCoursesService {
  constructor(
    private readonly repo: LiteracyCoursesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}
  private toDto(c: LiteracyCourseWithRelations) {
    return {
      id: c.id,
      name: c.name,
      description: c.description,
      createdAt: c.createdAt,
    };
  }
  private async getOrThrow(id: number) {
    const c = await this.repo.findUnique({ where: { id } });
    if (!c) throw new NotFoundException("Literacy course not found");
    return c;
  }
  async findAll() {
    return (await this.repo.findMany({ orderBy: { createdAt: "asc" } })).map((c) => this.toDto(c));
  }
  async findOne(id: number) {
    return this.toDto(await this.getOrThrow(id));
  }
  async create(dto: CreateLiteracyCourseDto) {
    if (!dto.name) throw new BadRequestException("name is required");
    return this.toDto(
      await this.repo.create({
        data: { name: dto.name, description: dto.description ?? "" },
      }),
    );
  }
  async update(id: number, dto: UpdateLiteracyCourseDto) {
    await this.getOrThrow(id);
    const data: LiteracyCourseUpdateInput = {};
    if (dto.name) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    return this.toDto(await this.repo.update({ where: { id }, data }));
  }
  async remove(id: number): Promise<SuccessResponse> {
    await this.getOrThrow(id);
    await this.repo.deleteCourse(id);
    return { success: true };
  }
}
