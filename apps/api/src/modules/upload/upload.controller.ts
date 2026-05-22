import {
  Controller, Post, Delete, Param, UploadedFile, UseInterceptors, UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('文件上传')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('upload')
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @Post('photo/:employeeId')
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '上传人员照片' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadPhoto(
    @Param('employeeId') employeeId: string,
    @UploadedFile() file: any,
  ) {
    return this.uploadService.uploadPhoto(file, employeeId);
  }

  @Post('document/:employeeId')
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '上传人员文档' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadDocument(
    @Param('employeeId') employeeId: string,
    @UploadedFile() file: any,
  ) {
    return this.uploadService.uploadDocument(file, employeeId);
  }

  @Delete('document/:id')
  @Roles('ADMIN', 'HR')
  @ApiOperation({ summary: '删除文档' })
  deleteDocument(@Param('id') id: string) {
    return this.uploadService.deleteDocument(id);
  }
}
