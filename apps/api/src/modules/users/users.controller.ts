import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, ConflictException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('用户管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('ADMIN')
  @ApiOperation({ summary: '用户列表' })
  findAll(@Query('page') page?: number, @Query('pageSize') pageSize?: number) {
    return this.usersService.findAll(page, pageSize);
  }

  @Get(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: '用户详情' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: '新建用户' })
  async create(@Body() body: { username: string; password: string; role: string; name?: string }) {
    return this.usersService.create(body);
  }

  @Put(':id/role')
  @Roles('ADMIN')
  @ApiOperation({ summary: '修改用户角色' })
  updateRole(@Param('id') id: string, @Body('role') role: string) {
    return this.usersService.updateRole(id, role);
  }

  @Put(':id/link-employee')
  @Roles('ADMIN')
  @ApiOperation({ summary: '关联人员' })
  linkEmployee(@Param('id') id: string, @Body('employeeId') employeeId: string) {
    return this.usersService.linkEmployee(id, employeeId);
  }

  @Put(':id/reset-password')
  @Roles('ADMIN')
  @ApiOperation({ summary: '重置密码' })
  resetPassword(@Param('id') id: string, @Body('password') password: string) {
    return this.usersService.resetPassword(id, password);
  }
}
