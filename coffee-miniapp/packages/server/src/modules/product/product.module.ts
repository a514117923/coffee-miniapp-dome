import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController, CategoryController, ProductAdminController } from './product.controller';

@Module({
  controllers: [ProductController, CategoryController, ProductAdminController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
