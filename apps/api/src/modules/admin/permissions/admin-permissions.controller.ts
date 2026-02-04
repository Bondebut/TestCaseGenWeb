import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { AdminPermissionsService } from './admin-permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/permissions')
export class AdminPermissionsController {
  constructor(private svc: AdminPermissionsService) {}

  @Permissions('PERMISSION_MANAGE')
  @Get()
  list() {
    return this.svc.list();
  }

  @Permissions('PERMISSION_MANAGE')
  @Post()
  create(@Body() dto: CreatePermissionDto) {
    return this.svc.create(dto);
  }

  @Permissions('PERMISSION_MANAGE')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
