import { Module } from '@nestjs/common';
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { AdminRolesController } from './roles/admin-roles.controller';
import { AdminRolesService } from './roles/admin-roles.service';
import { AdminPermissionsController } from './permissions/admin-permissions.controller';
import { AdminPermissionsService } from './permissions/admin-permissions.service';

@Module({
  controllers: [AdminUsersController, AdminRolesController, AdminPermissionsController],
  providers: [AdminUsersService, AdminRolesService, AdminPermissionsService],
})
export class AdminModule {}
