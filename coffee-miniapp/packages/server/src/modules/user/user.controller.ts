import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto, UpdateAddressDto } from './dto/address.dto';

@ApiTags('用户端 - 用户')
@ApiBearerAuth()
@Controller('v1/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ===== 个人信息 =====
  @Get('profile')
  @ApiOperation({ summary: '获取用户资料' })
  getProfile(@CurrentUser() user: any) {
    return this.userService.getProfile(user.sub);
  }

  @Put('profile')
  @ApiOperation({ summary: '更新用户资料' })
  updateProfile(@CurrentUser() user: any, @Body() dto: UpdateProfileDto) {
    return this.userService.updateProfile(user.sub, dto);
  }

  // ===== 收货地址 =====
  @Get('addresses')
  @ApiOperation({ summary: '获取收货地址列表' })
  getAddresses(@CurrentUser() user: any) {
    return this.userService.getAddresses(user.sub);
  }

  @Get('addresses/:id')
  @ApiOperation({ summary: '获取地址详情' })
  getAddress(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
    return this.userService.getAddress(user.sub, id);
  }

  @Post('addresses')
  @ApiOperation({ summary: '创建收货地址' })
  createAddress(@CurrentUser() user: any, @Body() dto: CreateAddressDto) {
    return this.userService.createAddress(user.sub, dto);
  }

  @Put('addresses/:id')
  @ApiOperation({ summary: '更新收货地址' })
  updateAddress(
    @CurrentUser() user: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.userService.updateAddress(user.sub, id, dto);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: '删除收货地址' })
  deleteAddress(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
    return this.userService.deleteAddress(user.sub, id);
  }

  // ===== 钱包 =====
  @Get('wallet')
  @ApiOperation({ summary: '获取钱包余额/积分' })
  getWallet(@CurrentUser() user: any) {
    return this.userService.getWallet(user.sub);
  }

  // ===== 收藏 =====
  @Post('favorites/:productId')
  @ApiOperation({ summary: '收藏商品' })
  addFavorite(@CurrentUser() user: any, @Param('productId', ParseIntPipe) productId: number) {
    return this.userService.addFavorite(user.sub, productId);
  }

  @Delete('favorites/:productId')
  @ApiOperation({ summary: '取消收藏' })
  removeFavorite(@CurrentUser() user: any, @Param('productId', ParseIntPipe) productId: number) {
    return this.userService.removeFavorite(user.sub, productId);
  }

  @Get('favorites')
  @ApiOperation({ summary: '获取收藏列表' })
  getFavorites(
    @CurrentUser() user: any,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.userService.getFavorites(
      user.sub,
      page ? parseInt(page) : 1,
      pageSize ? parseInt(pageSize) : 20,
    );
  }
}
