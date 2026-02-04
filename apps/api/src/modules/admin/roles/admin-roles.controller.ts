import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { AdminRolesService } from './admin-roles.service';
import { CreateRoleDto } from './dto/create-role.dto';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('admin/roles')
export class AdminRolesController {
  constructor(private svc: AdminRolesService) {}

  @Permissions('ROLE_MANAGE')
  @Get()
  list() {
    return this.svc.list();
  }

  @Permissions('ROLE_MANAGE')
  @Post()
  create(@Body() dto: CreateRoleDto) {
    return this.svc.create(dto);
  }

  @Permissions('ROLE_MANAGE')
  @Post(':id/permissions')
  setPerms(@Param('id') id: string, @Body() body: { permissionCodes: string[] }) {
    return this.svc.setPermissions(id, body.permissionCodes ?? []);
  }

  @Permissions('ROLE_MANAGE')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
