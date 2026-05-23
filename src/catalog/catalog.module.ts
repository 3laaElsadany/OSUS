import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CategoryController } from './category/category.controller';
import { CategoryService } from './category/category.service';
import { Category, CategorySchema } from './category/schema/category.schema';
import { ProductController } from './product/product.controller';
import { ProductService } from './product/product.service';
import { Product, ProductSchema } from './product/schema/product.schema';
import { SubCategoryModule } from './sub-category/sub-category.module';
import { UploadModule } from '../common/upload/upload.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
      { name: Product.name, schema: ProductSchema },
    ]),
    SubCategoryModule,
    UploadModule,
  ],
  controllers: [CategoryController, ProductController],
  providers: [CategoryService, ProductService],
  exports: [ProductService, CategoryService, SubCategoryModule],
})
export class CatalogModule {}
