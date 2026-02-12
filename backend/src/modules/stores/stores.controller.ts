import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('stores')
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@CurrentUser() user: any, @Body() createStoreDto: CreateStoreDto) {
    return this.storesService.create(user.id, createStoreDto);
  }

  @Get('my-stores')
  @UseGuards(JwtAuthGuard)
  async findMyStores(@CurrentUser() user: any) {
    return this.storesService.findByOwner(user.id);
  }

  @Get(':slug')
  async findBySlug(@Param('slug') slug: string) {
    return this.storesService.findBySlug(slug);
  }

  @Get(':id/stats')
  @UseGuards(JwtAuthGuard)
  async getStats(@Param('id') id: string, @CurrentUser() user: any) {
    return this.storesService.getStats(id, user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateStoreDto: UpdateStoreDto,
  ) {
    return this.storesService.update(id, user.id, updateStoreDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: string, @CurrentUser() user: any) {
    return this.storesService.delete(id, user.id);
  }
}
