import {
  Controller, Get, Post, Put, Delete, Patch, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EmployeesService } from './employees.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CreateEmployeeSchema, UpdateEmployeeSchema, EmployeeQuerySchema } from '@personnel/shared';

@ApiTags('人员管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('employees')
export class EmployeesController {
  constructor(private employeesService: EmployeesService) {}

  @Get()
  @Roles('ADMIN', 'HR', 'MANAGER')
  @ApiOperation({ summary: '人员列表' })
  findAll(@Query() query: any) {
    return this.employeesService.findAll(query);
  }

  @Get(':id')
  @Roles('ADMIN', 'HR', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: '人员详情' })
  findOne(@Param('id') id: string) {
    return this.employeesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '新增人员' })
  create(@Body(new ZodValidationPipe(CreateEmployeeSchema)) body: any) {
    return this.employeesService.create(body);
  }

  @Put(':id')
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '更新人员' })
  update(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateEmployeeSchema)) body: any,
  ) {
    return this.employeesService.update(id, body);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'HR', 'MANAGER')
  @ApiOperation({ summary: '快速更新人员状态' })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.employeesService.updateStatus(id, status);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: '删除人员' })
  remove(@Param('id') id: string) {
    return this.employeesService.remove(id);
  }
}
