import { Controller, Get, Put, Body, Post, Param, UploadedFile, UseInterceptors, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import * as path from 'path';
import * as fs from 'fs';

@ApiTags('系统设置')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  private uploadDir = path.resolve(process.cwd(), '..', '..', 'uploads', 'site');

  constructor(private settingsService: SettingsService) {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  @Get()
  @Roles('ADMIN', 'HR', 'MANAGER', 'EMPLOYEE')
  @ApiOperation({ summary: '获取所有站点设置' })
  getAll() {
    return this.settingsService.getAll();
  }

  @Put()
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '批量更新站点设置' })
  setMany(@Body() body: Record<string, string>) {
    return this.settingsService.setMany(body);
  }

  @Post('upload-photo')
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '上传站点照片' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadPhoto(@UploadedFile() file: any) {
    if (!file) throw new Error('未选择文件');
    const ext = path.extname(file.originalname);
    const filename = `site-photo-${Date.now()}${ext}`;
    const filePath = path.join(this.uploadDir, filename);
    fs.writeFileSync(filePath, file.buffer);
    const url = `/uploads/site/${filename}`;
    this.settingsService.set('site_photo', url);
    return { url };
  }
}
