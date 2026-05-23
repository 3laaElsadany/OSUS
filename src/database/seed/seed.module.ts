import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';
import { User, UserSchema } from '../../user/schema/user.schema';
import { Unit, UnitSchema } from '../../unit/schema/unit.schema';
import { Space, SpaceSchema } from '../../space/schema/space.schema';
import { Cart, CartSchema } from 'src/cart/schema/cart.schema';
import {
  Category,
  CategorySchema,
} from 'src/catalog/category/schema/category.schema';
import {
  SubCategory,
  SubCategorySchema,
} from 'src/catalog/sub-category/schema/sub-category.schema';
import {
  Product,
  ProductSchema,
} from 'src/catalog/product/schema/product.schema';
import {
  Complaint,
  ComplaintSchema,
} from 'src/complaints/schema/complaint.schema';
import {
  DesignRequest,
  DesignRequestSchema,
} from 'src/design-request/schema/design-request.schema';
import { Order, OrderSchema } from 'src/order/schema/order.schema';
import {
  Portfolio,
  PortfolioSchema,
} from 'src/portfolio/schema/portfolio.schema';
import {
  Reservation,
  ReservationSchema,
} from 'src/reservations/schema/reservation.schema';
import { Review, ReviewSchema } from 'src/review/schema/review.schema';
import { Service, ServiceSchema } from 'src/services/schema/service.schema';
import { Wishlist, WishlistSchema } from 'src/wishlist/schema/wishlist.schema';
import { Tip, TipSchema } from 'src/tip/schema/tip.schema';
import { Video, VideoSchema } from 'src/video/schema/video.schema';
import { Banner, BannerSchema } from 'src/banner/schema/banner.schema';
import { Contact, ContactSchema } from 'src/contact/schema/contact.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Unit.name, schema: UnitSchema },
      { name: Space.name, schema: SpaceSchema },
      { name: Cart.name, schema: CartSchema },
      { name: Category.name, schema: CategorySchema },
      { name: SubCategory.name, schema: SubCategorySchema },
      { name: Product.name, schema: ProductSchema },
      { name: Complaint.name, schema: ComplaintSchema },
      { name: DesignRequest.name, schema: DesignRequestSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Portfolio.name, schema: PortfolioSchema },
      { name: Reservation.name, schema: ReservationSchema },
      { name: Review.name, schema: ReviewSchema },
      { name: Service.name, schema: ServiceSchema },
      { name: Wishlist.name, schema: WishlistSchema },
      { name: Tip.name, schema: TipSchema },
      { name: Video.name, schema: VideoSchema },
      { name: Banner.name, schema: BannerSchema },
      { name: Contact.name, schema: ContactSchema },
    ]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
