import { IsString, IsEmail, IsEnum } from 'class-validator';

export enum TeamRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  VIEWER = 'viewer',
}

export class AddTeamMemberDto {
  @IsString()
  storeId: string;

  @IsEmail()
  email: string;

  @IsEnum(TeamRole)
  role: TeamRole;
}

export class UpdateTeamMemberDto {
  @IsEnum(TeamRole)
  role: TeamRole;
}
