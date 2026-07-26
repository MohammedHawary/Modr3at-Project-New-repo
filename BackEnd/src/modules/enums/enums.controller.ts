import { Controller, Get, Param } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { EnumsService } from "./enums.service.js";

@ApiTags("Enums")
@Controller("enums")
export class EnumsController {
  constructor(private readonly service: EnumsService) {}

  @Get()
  @ApiOperation({ summary: "Get all enums with Arabic/English labels" })
  @ApiResponse({ status: 200, description: "Returns all enum options" })
  getAll() {
    return this.service.getAllEnums();
  }

  @Get("names")
  @ApiOperation({ summary: "Get list of all enum names" })
  @ApiResponse({ status: 200, description: "Returns enum names" })
  getNames() {
    return this.service.getEnumNames();
  }

  @Get(":name")
  @ApiOperation({ summary: "Get specific enum options with translations" })
  @ApiResponse({ status: 200, description: "Returns enum options" })
  @ApiResponse({ status: 404, description: "Enum not found" })
  getOne(@Param("name") name: string) {
    return this.service.getEnum(name);
  }
}
