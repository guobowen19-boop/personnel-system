import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AttendanceQuerySchema } from '@personnel/shared';

@ApiTags('考勤管理')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Post('clock-in')
  @Roles('ADMIN', 'HR', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: '上班打卡' })
  clockIn(@CurrentUser() user: any, @Body() body: any) {
    if (!user.employeeId) throw new Error('未关联人员信息');
    return this.attendanceService.clockIn(user.employeeId, body?.location);
  }

  @Post('clock-out')
  @Roles('ADMIN', 'HR', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: '下班打卡' })
  clockOut(@CurrentUser() user: any) {
    if (!user.employeeId) throw new Error('未关联人员信息');
    return this.attendanceService.clockOut(user.employeeId);
  }

  @Get('my-today')
  @Roles('ADMIN', 'HR', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: '查询本人今日打卡状态' })
  getMyToday(@CurrentUser() user: any) {
    if (!user.employeeId) throw new Error('未关联人员信息');
    return this.attendanceService.getMyTodayStatus(user.employeeId);
  }

  @Get('presence')
  @Roles('ADMIN', 'HR', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: '人员在位状态' })
  getPresence(@Query('departmentId') departmentId?: string) {
    return this.attendanceService.getPresence(departmentId);
  }

  @Get()
  @Roles('ADMIN', 'HR', 'MANAGER')
  @ApiOperation({ summary: '考勤记录列表' })
  findAll(@Query() query: any) {
    return this.attendanceService.findAll(query);
  }
}
