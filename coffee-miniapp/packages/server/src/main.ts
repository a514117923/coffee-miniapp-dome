import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

// BigInt serialization fix — Prisma BigInt fields can't be JSON.stringified by default
// Convert all BigInt values to string when serializing to JSON
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局前缀
  app.setGlobalPrefix('api');

  // 全局过滤器
  app.useGlobalFilters(new PrismaExceptionFilter(), new HttpExceptionFilter());

  // 全局拦截器
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:3001'],
    credentials: true,
  });

  // Swagger 文档
  const config = new DocumentBuilder()
    .setTitle('CoffeeNow API')
    .setDescription('咖啡点单小程序 API 文档')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', '认证')
    .addTag('user', '用户')
    .addTag('product', '商品')
    .addTag('order', '订单')
    .addTag('payment', '支付')
    .addTag('marketing', '营销')
    .addTag('delivery', '配送')
    .addTag('store', '门店')
    .addTag('admin', '后台管理')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.APP_PORT || 3000;
  await app.listen(port);
  console.log(`🚀 CoffeeNow API Server running on http://localhost:${port}`);
  console.log(`📖 API Docs: http://localhost:${port}/api/docs`);
}
bootstrap();
