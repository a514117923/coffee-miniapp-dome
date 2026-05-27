import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './common/prisma.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { BrandContextGuard } from './common/guards/brand-context.guard';
import { JwtStrategy } from './modules/auth/strategies/jwt.strategy';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ProductModule } from './modules/product/product.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment/payment.module';
import { MarketingModule } from './modules/marketing/marketing.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { StoreModule } from './modules/store/store.module';
import { PrinterModule } from './modules/printer/printer.module';
import { NotificationModule } from './modules/notification/notification.module';
import { UploadModule } from './modules/upload/upload.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { BrandModule } from './modules/brand/brand.module';
import { SystemModule } from './modules/system/system.module';
import { ThirdpartyModule } from './thirdparty/thirdparty.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: configService.get('JWT_EXPIRES_IN', '7d') },
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    ProductModule,
    OrderModule,
    PaymentModule,
    MarketingModule,
    DeliveryModule,
    StoreModule,
    PrinterModule,
    NotificationModule,
    UploadModule,
    DashboardModule,
    BrandModule,
    SystemModule,
    ThirdpartyModule,
  ],
  providers: [
    JwtStrategy,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: BrandContextGuard },
  ],
})
export class AppModule {}
