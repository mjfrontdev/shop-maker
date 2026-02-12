import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { TeamService } from './team.service';
import { AddTeamMemberDto, UpdateTeamMemberDto } from './dto/team.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('team')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  async addTeamMember(@Body() dto: AddTeamMemberDto, @CurrentUser() user: any) {
    return this.teamService.addTeamMember(dto, user.id);
  }

  @Get(':storeId')
  async getTeamMembers(
    @Param('storeId') storeId: string,
    @CurrentUser() user: any,
  ) {
    return this.teamService.getTeamMembers(storeId, user.id);
  }

  @Put(':memberId')
  async updateTeamMember(
    @Param('memberId') memberId: string,
    @Body() dto: UpdateTeamMemberDto,
    @CurrentUser() user: any,
  ) {
    return this.teamService.updateTeamMember(memberId, dto, user.id);
  }

  @Delete(':memberId')
  async removeTeamMember(
    @Param('memberId') memberId: string,
    @CurrentUser() user: any,
  ) {
    return this.teamService.removeTeamMember(memberId, user.id);
  }
}
