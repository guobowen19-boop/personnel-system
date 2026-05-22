import { Injectable, BadRequestException } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UploadService {
  private uploadDir = path.resolve(process.cwd(), '..', '..', 'uploads');

  constructor(private prisma: PrismaService) {
    this.ensureDir(this.uploadDir);
    this.ensureDir(path.join(this.uploadDir, 'photos'));
    this.ensureDir(path.join(this.uploadDir, 'documents'));
  }

  private ensureDir(dir: string) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  async uploadPhoto(file: any, employeeId: string) {
    if (!file) throw new BadRequestException('未选择文件');

    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('仅支持 JPG/PNG/GIF/WebP 格式');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new BadRequestException('文件大小不能超过5MB');
    }

    const ext = path.extname(file.originalname);
    const filename = `${employeeId}-${Date.now()}${ext}`;
    const filePath = path.join(this.uploadDir, 'photos', filename);

    fs.writeFileSync(filePath, file.buffer);

    const photoUrl = `/uploads/photos/${filename}`;

    // Update employee photo
    await this.prisma.employee.update({
      where: { id: employeeId },
      data: { photoUrl },
    });

    return { photoUrl };
  }

  async uploadDocument(file: any, employeeId: string) {
    if (!file) throw new BadRequestException('未选择文件');

    const ext = path.extname(file.originalname);
    const filename = `${employeeId}-${Date.now()}${ext}`;
    const filePath = path.join(this.uploadDir, 'documents', filename);

    fs.writeFileSync(filePath, file.buffer);

    const fileUrl = `/uploads/documents/${filename}`;

    const doc = await this.prisma.document.create({
      data: {
        employeeId,
        name: file.originalname,
        fileUrl,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      },
    });

    return doc;
  }

  async deleteDocument(id: string) {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (doc) {
      const filePath = path.join(this.uploadDir, doc.fileUrl.replace('/uploads/', ''));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      await this.prisma.document.delete({ where: { id } });
    }
    return { message: '文件已删除' };
  }
}
