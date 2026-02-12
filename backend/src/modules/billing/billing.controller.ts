import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpgradePlanDto } from './dto/upgrade-plan.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  // ==================== Plans ====================

  @Get('plans')
  async getPlans() {
    return this.billingService.getPlans();
  }

  @Get('plans/:id')
  async getPlanById(@Param('id') id: string) {
    return this.billingService.getPlanById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('plans')
  async createPlan(@Body() dto: CreatePlanDto) {
    return this.billingService.createPlan(dto);
  }

  // ==================== Subscriptions ====================

  @UseGuards(JwtAuthGuard)
  @Get('subscription')
  async getUserSubscription(@CurrentUser() user: any) {
    return this.billingService.getUserSubscription(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('subscription/limits')
  async getUserLimits(@CurrentUser() user: any) {
    return this.billingService.getUserLimits(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('subscription/upgrade')
  async upgradePlan(@CurrentUser() user: any, @Body() dto: UpgradePlanDto) {
    return this.billingService.upgradePlan(user.id, dto);
  }

  // ==================== Payments ====================

  @UseGuards(JwtAuthGuard)
  @Get('billing/history')
  async getPaymentHistory(@CurrentUser() user: any) {
    return this.billingService.getPaymentHistory(user.id);
  }
}
