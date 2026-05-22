import {
  Controller, Get, Post, Put, Delete, Body, Param, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DepartmentsService } from './departments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CreateDepartmentSchema, UpdateDepartmentSchema } from '@personnel/shared';

@ApiTags('班级管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('departments')
export class DepartmentsController {
  constructor(private departmentsService: DepartmentsService) {}

  @Get()
  @Roles('ADMIN', 'HR', 'MANAGER')
  @ApiOperation({ summary: '班级列表（平铺）' })
  findAll() {
    return this.departmentsService.findAll();
  }

  @Get('tree')
  @Roles('ADMIN', 'HR', 'MANAGER')
  @ApiOperation({ summary: '班级树' })
  findTree() {
    return this.departmentsService.findTree();
  }

  @Get(':id')
  @Roles('ADMIN', 'HR', 'MANAGER')
  @ApiOperation({ summary: '班级详情（含人员列表）' })
  findOne(@Param('id') id: string) {
    return this.departmentsService.findOne(id);
  }

  @Post()
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '新增班级' })
  create(@Body(new ZodValidationPipe(CreateDepartmentSchema)) body: any) {
    return this.departmentsService.create(body);
  }

  @Put(':id')
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '更新班级' })
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateDepartmentSchema)) body: any,
  ) {
    return this.departmentsService.update(id, body);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: '删除班级' })
  remove(@Param('id') id: string) {
    return this.departmentsService.remove(id);
  }
}
