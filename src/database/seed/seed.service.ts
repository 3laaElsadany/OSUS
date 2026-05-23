import { Injectable, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

import { User, UserDocument, UserRole } from '../../user/schema/user.schema';
import { Unit, UnitDocument, UnitType } from '../../unit/schema/unit.schema';
import {
  Space,
  SpaceDocument,
  SpaceType,
} from '../../space/schema/space.schema';
import { Cart, CartDocument } from 'src/cart/schema/cart.schema';
import {
  Category,
  CategoryDocument,
} from 'src/catalog/category/schema/category.schema';
import {
  SubCategory,
  SubCategoryDocument,
} from 'src/catalog/sub-category/schema/sub-category.schema';
import {
  Product,
  ProductDocument,
} from 'src/catalog/product/schema/product.schema';
import {
  Complaint,
  ComplaintDocument,
} from 'src/complaints/schema/complaint.schema';
import {
  DesignRequest,
  DesignRequestDocument,
} from 'src/design-request/schema/design-request.schema';
import { Order, OrderDocument } from 'src/order/schema/order.schema';
import {
  Portfolio,
  PortfolioDocument,
} from 'src/portfolio/schema/portfolio.schema';
import {
  Reservation,
  ReservationDocument,
} from 'src/reservations/schema/reservation.schema';
import { Review, ReviewDocument } from 'src/review/schema/review.schema';
import { Service, ServiceDocument } from 'src/services/schema/service.schema';
import {
  Wishlist,
  WishlistDocument,
} from 'src/wishlist/schema/wishlist.schema';
import { Tip, TipDocument } from 'src/tip/schema/tip.schema';
import { Video, VideoDocument } from 'src/video/schema/video.schema';
import { Banner, BannerDocument } from 'src/banner/schema/banner.schema';
import { Contact, ContactDocument } from 'src/contact/schema/contact.schema';

import { Permission } from 'src/common/constants/permissions';
import { getPermissionsForRole } from 'src/common/utils/role-permissions';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Unit.name) private readonly unitModel: Model<UnitDocument>,
    @InjectModel(Space.name) private readonly spaceModel: Model<SpaceDocument>,
    @InjectModel(Cart.name) private readonly cartModel: Model<CartDocument>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(SubCategory.name)
    private readonly subCategoryModel: Model<SubCategoryDocument>,
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    @InjectModel(Complaint.name)
    private readonly complaintModel: Model<ComplaintDocument>,
    @InjectModel(DesignRequest.name)
    private readonly designRequestModel: Model<DesignRequestDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Portfolio.name)
    private readonly portfolioModel: Model<PortfolioDocument>,
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
    @InjectModel(Review.name)
    private readonly reviewModel: Model<ReviewDocument>,
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,
    @InjectModel(Wishlist.name)
    private readonly wishlistModel: Model<WishlistDocument>,
    @InjectModel(Tip.name) private readonly tipModel: Model<TipDocument>,
    @InjectModel(Video.name) private readonly videoModel: Model<VideoDocument>,
    @InjectModel(Banner.name) private readonly bannerModel: Model<BannerDocument>,
    @InjectModel(Contact.name) private readonly contactModel: Model<ContactDocument>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async seed(): Promise<any> {
    const usersResult = await this.seedUsers();
    const unitsResult = await this.seedUnits();
    const spacesResult = await this.seedSpaces();

    const categoriesResult = await this.seedCategories();
    const productsResult = await this.seedProducts();
    const cartsResult = await this.seedCarts();
    const wishlistsResult = await this.seedWishlists();
    const servicesResult = await this.seedServices();
    const reservationsResult = await this.seedReservations();
    const portfoliosResult = await this.seedPortfolios();
    const designRequestsResult = await this.seedDesignRequests();
    const ordersResult = await this.seedOrders();
    const reviewsResult = await this.seedReviews();
    const complaintsResult = await this.seedComplaints();
    const tipsResult = await this.seedTips();
    const videosResult = await this.seedVideos();
    const bannersResult = await this.seedBanners();
    const customProductsResult = await this.seedCustomProducts();
    const contactsResult = await this.seedContacts();

    return {
      users: usersResult,
      units: unitsResult,
      spaces: spacesResult,
      categories: categoriesResult,
      products: productsResult,
      carts: cartsResult,
      wishlists: wishlistsResult,
      services: servicesResult,
      reservations: reservationsResult,
      portfolios: portfoliosResult,
      designRequests: designRequestsResult,
      orders: ordersResult,
      reviews: reviewsResult,
      complaints: complaintsResult,
      tips: tipsResult,
      videos: videosResult,
      banners: bannersResult,
      customProducts: customProductsResult,
      contacts: contactsResult,
    };
  }

  async seedContacts(): Promise<number> {
    const count = await this.contactModel.countDocuments();
    if (count > 0) return 0;

    const contacts = [
      {
        email: 'nekepac496@ostahie.com',
        phone: '+201234567890',
        subject: 'General Inquiry',
        subType: 'Info',
        description: 'Hello, I am interested in your design services.',
        status: 'PENDING',
      },
      {
        email: 'test@example.com',
        phone: '+201098765432',
        subject: 'Pricing',
        subType: 'Sales',
        description: 'Can you provide a price list?',
        status: 'REPLIED',
      },
    ];

    await this.contactModel.insertMany(contacts);
    return contacts.length;
  }

  async seedCustomProducts(): Promise<number> {
    const furniture = await this.categoryModel.findOne({ slug: 'furniture' });
    const lighting = await this.categoryModel.findOne({ slug: 'lighting' });
    const sofa = await this.subCategoryModel.findOne({ slug: 'sofa' });
    const chandelier = await this.subCategoryModel.findOne({
      slug: 'chandelier',
    });

    if (!furniture || !lighting || !sofa || !chandelier) {
      this.logger.error('Furniture or Lighting category/subcategory not found');
      return 0;
    }

    const img1 =
      'https://res.cloudinary.com/dgnyv0b6v/image/upload/v1771536306/yv3ac8panym8hxhs2hfw.jpg';
    const img2 =
      'https://res.cloudinary.com/dgnyv0b6v/image/upload/v1772464238/mr9dwnuhlditeybjvz0p.jpg';

    const categories = [
      { cat: furniture, sub: sofa, namePrefix: 'Furn' },
      { cat: lighting, sub: chandelier, namePrefix: 'Light' },
    ];

    let createdCount = 0;

    for (const item of categories) {
      for (let i = 1; i <= 10; i++) {
        const image = i <= 5 ? img1 : img2;
        const productName = `${item.namePrefix} Product ${i}`;
        const timestamp = Date.now() + createdCount;
        const finalName = `${productName} - ${timestamp}`;

        // Define attributes based on category
        const attributes =
          item.namePrefix === 'Furn'
            ? { Color: 'Custom', Material: 'Premium Fabric', Warranty: '2 Years' }
            : { Color: 'Gold/Silver', Material: 'Metal & Glass', Warranty: '1 Year' };

        await this.productModel.create({
          name: finalName,
          slug: `${productName.toLowerCase().replace(/ /g, '-')}-${timestamp}`,
          description: `High quality ${item.cat.name} product for your home.`,
          price: Math.floor(Math.random() * 5000) + 500,
          stock: Math.floor(Math.random() * 50) + 10,
          category: item.cat._id,
          subCategory: item.sub?._id,
          images: [image],
          attributes,
          rating: Number((Math.random() * 2 + 3).toFixed(1)), // Random rating between 3.0 and 5.0
          reviewCount: Math.floor(Math.random() * 100) + 1,
          viewCount: Math.floor(Math.random() * 1000) + 50,
          salesCount: Math.floor(Math.random() * 100) + 5,
          isActive: true,
        });
        createdCount++;
      }
    }

    return createdCount;
  }

  async seedBanners(): Promise<number> {
    const count = await this.bannerModel.countDocuments();
    if (count > 0) return 0;

    const banners = [
      {
        imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop',
        order: 1,
        isActive: true,
      },
      {
        imageUrl: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=2000&auto=format&fit=crop',
        order: 2,
        isActive: true,
      },
      {
        imageUrl: 'https://images.unsplash.com/photo-1616137466211-f939a420be84?q=80&w=2000&auto=format&fit=crop',
        order: 3,
        isActive: true,
      },
      {
        imageUrl: 'https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=2000&auto=format&fit=crop',
        order: 4,
        isActive: true,
      },
      {
        imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2000&auto=format&fit=crop',
        order: 5,
        isActive: true,
      },
    ];

    await this.bannerModel.insertMany(banners);
    return banners.length;
  }

  async seedTips(): Promise<number> {
    const count = await this.tipModel.countDocuments();
    if (count > 0) return 0;

    const tips = [
      {
        title: 'أخطاء شائعة في تصميم غرفة المعيشة وطرق تجنبها',
        description: 'يقع الكثيرون في نفس الأخطاء عند تصميم غرفة المعيشة. لذلك سوف نعرض أهم هذه الأخطاء و أخطاء شائعة تجعل غرفتك تبدو في هذا السياق يمكن أن يكون...',
        image: 'https://res.cloudinary.com/demo/image/upload/v1631234567/tips/living-room-mistakes.jpg',
        isActive: true,
      },
      {
        title: 'اختر الأثاث الذاتيا بهتبحث على الهدوء',
        description: 'اختر قطع أثاث هادئة ومعاصرة مثل الأريكة الغامقة اللينة تجلب مظهر عصري. البدائل تتجسد في الأثاث المنعم والخشب الطبيعي والمعاصرة تعمل معا لجعل الإر...',
        image: 'https://res.cloudinary.com/demo/image/upload/v1631234568/tips/quiet-furniture.jpg',
        isActive: true,
      },
    ];

    await this.tipModel.insertMany(tips);
    return tips.length;
  }

  async seedVideos(): Promise<number> {
    const count = await this.videoModel.countDocuments();
    if (count > 0) return 0;

    const videos = [
      {
        title: 'شاهد كيف تصمم غرفة نوم مثالية بأحدث الألوان والإضاءات',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://res.cloudinary.com/demo/image/upload/v1631234569/videos/bedroom-design.jpg',
        tag: 'BEDROOM DESIGN',
        isActive: true,
      },
      {
        title: 'خطوات لابد من معرفتها لتفاصيل تصميم حمامك الأول',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://res.cloudinary.com/demo/image/upload/v1631234570/videos/bathroom-design.jpg',
        tag: '3D DESIGN',
        isActive: true,
      },
    ];

    await this.videoModel.insertMany(videos);
    return videos.length;
  }

  async seedProducts() {
    // Clear old products as requested
    await this.productModel.deleteMany({});

    const furniture = await this.categoryModel.findOne({ slug: 'furniture' });
    const lighting = await this.categoryModel.findOne({ slug: 'lighting' });
    const decor = await this.categoryModel.findOne({ slug: 'decor' });

    // Sub-categories
    const sofa = await this.subCategoryModel.findOne({ slug: 'sofa' });
    const chair = await this.subCategoryModel.findOne({ slug: 'chair' });
    const bed = await this.subCategoryModel.findOne({ slug: 'bed' });
    const chandelier = await this.subCategoryModel.findOne({
      slug: 'chandelier',
    });
    const tableLamp = await this.subCategoryModel.findOne({
      slug: 'table-lamp',
    });
    const wallArt = await this.subCategoryModel.findOne({
      slug: 'wall-art',
    });
    const vase = await this.subCategoryModel.findOne({ slug: 'vase' });

    if (!furniture || !lighting || !decor) return { created: 0, skipped: 0 };

    const defaultProductImage =
      'https://res.cloudinary.com/dgnyv0b6v/image/upload/v1771536306/yv3ac8panym8hxhs2hfw.jpg';

    const products = [
      {
        name: 'Modern Gray Sofa',
        slug: 'modern-gray-sofa',
        description: 'Comfortable modern gray sofa',
        price: 3500,
        stock: 5,
        category: furniture._id,
        subCategory: sofa?._id,
        attributes: { Color: 'Gray', Material: 'Fabric', Warranty: '3 Years' },
        rating: 4.8,
        reviewCount: 25,
        viewCount: 150,
        salesCount: 12,
        isFeatured: true,
        images: [defaultProductImage],
        discount: {
          type: 'percentage',
          value: 10,
          startDate: new Date(),
          endDate: new Date('2025-12-31'),
        },
      },
      {
        name: 'Leather Armchair',
        slug: 'leather-armchair',
        description: 'Classic leather armchair',
        price: 1200,
        stock: 8,
        category: furniture._id,
        subCategory: chair?._id,
        attributes: { Color: 'Brown', Material: 'Leather', Warranty: '2 Years' },
        rating: 4.2,
        reviewCount: 15,
        viewCount: 85,
        salesCount: 4,
        images: [defaultProductImage],
      },
      {
        name: 'King Size Bed',
        slug: 'king-size-bed',
        description: 'Luxury king size bed with storage',
        price: 5000,
        stock: 3,
        category: furniture._id,
        subCategory: bed?._id,
        attributes: { Size: 'King', Material: 'Wood', Warranty: '5 Years' },
        rating: 5.0,
        reviewCount: 10,
        viewCount: 210,
        salesCount: 7,
        images: [defaultProductImage],
      },
      // General Furniture (fallback)
      {
        name: 'Modern Sofa',
        slug: 'modern-sofa',
        description: 'Comfortable modern sofa',
        price: 24000,
        stock: 10,
        category: furniture._id,
        subCategory: sofa?._id,
        attributes: { Color: 'White', Material: 'Fabric', Style: 'Modern' },
        rating: 3.5,
        reviewCount: 40,
        viewCount: 320,
        salesCount: 15,
        isFeatured: true,
        images: [defaultProductImage],
      },
      {
        name: 'Wooden Dining Table',
        slug: 'wooden-dining-table',
        description: '6-seat wooden dining table',
        price: 18000,
        stock: 5,
        category: furniture._id,
        subCategory: sofa?._id,
        attributes: { Material: 'Oak Wood', Capacity: '6 Persons', Shape: 'Rectangular' },
        rating: 4.0,
        reviewCount: 8,
        viewCount: 110,
        salesCount: 3,
        images: [defaultProductImage],
      },
      // Lighting
      {
        name: 'Crystal Chandelier',
        slug: 'crystal-chandelier',
        description: 'Elegant crystal chandelier',
        price: 5000,
        stock: 15,
        category: lighting._id,
        subCategory: chandelier?._id,
        attributes: { Material: 'Crystal', LightType: 'LED', Warranty: '1 Year' },
        rating: 4.9,
        reviewCount: 55,
        viewCount: 450,
        salesCount: 22,
        images: [defaultProductImage],
      },
      {
        name: 'Modern Table Lamp',
        slug: 'modern-table-lamp',
        description: 'Minimalist table lamp',
        price: 800,
        stock: 30,
        category: lighting._id,
        subCategory: tableLamp?._id,
        attributes: { Color: 'Black', Style: 'Minimalist', Material: 'Metal' },
        rating: 4.5,
        reviewCount: 120,
        viewCount: 280,
        salesCount: 45,
        images: [defaultProductImage],
      },
      // Decor
      {
        name: 'Abstract Wall Art',
        slug: 'abstract-wall-art',
        description: 'Colorful abstract canvas painting',
        price: 1200,
        stock: 20,
        category: decor._id,
        subCategory: wallArt?._id,
        attributes: { Style: 'Abstract', Frame: 'Wooden', Size: 'Large' },
        rating: 3.8,
        reviewCount: 12,
        viewCount: 65,
        salesCount: 10,
        images: [defaultProductImage],
      },
      {
        name: 'Ceramic Vase',
        slug: 'ceramic-vase',
        description: 'Handcrafted ceramic vase',
        price: 350,
        stock: 50,
        category: decor._id,
        subCategory: vase?._id,
        attributes: { Material: 'Ceramic', Color: 'Blue', Origin: 'Handmade' },
        rating: 4.3,
        reviewCount: 34,
        viewCount: 140,
        salesCount: 18,
        images: [defaultProductImage],
      },
    ];

    let created = 0;
    let skipped = 0;

    for (const product of products) {
      const exists = await this.productModel.findOne({ name: product.name });
      if (exists) {
        skipped++;
        continue;
      }
      await this.productModel.create(product);
      created++;
    }

    return { created, skipped };
  }

  async seedCarts() {
    const user = await this.userModel.findOne({ email: 'user@osus.com' });
    const product = await this.productModel.findOne();

    if (!user || !product) return { created: 0, skipped: 0 };

    const exists = await this.cartModel.findOne({ user: user._id });
    if (exists) return { created: 0, skipped: 1 };

    await this.cartModel.create({
      user: user._id,
      items: [{ product: product._id, quantity: 1 }],
    });

    return { created: 1, skipped: 0 };
  }

  async seedWishlists() {
    const user = await this.userModel.findOne({ email: 'user@osus.com' });
    const products = await this.productModel.find().limit(2);

    if (!user || products.length === 0) return { created: 0, skipped: 0 };

    const exists = await this.wishlistModel.findOne({ user: user._id });
    if (exists) return { created: 0, skipped: 1 };

    await this.wishlistModel.create({
      user: user._id,
      products: products.map((p) => p._id),
    });

    return { created: 1, skipped: 0 };
  }

  async seedServices() {
    const services = [
      { name: 'Interior Design', price: 1500, duration: 60 },
      { name: 'Consultation', price: 500, duration: 30 },
    ];

    let created = 0;
    let skipped = 0;

    for (const service of services) {
      const exists = await this.serviceModel.findOne({ name: service.name });
      if (exists) {
        skipped++;
        continue;
      }
      await this.serviceModel.create(service);
      created++;
    }

    return { created, skipped };
  }

  async seedPortfolios() {
    const exists = await this.portfolioModel.findOne();
    if (exists) return { created: 0, skipped: 1 };

    await this.portfolioModel.create({
      title: 'Modern Villa Design',
      description: 'Luxury villa project',
      area: 350,
      coverImage:
        'https://res.cloudinary.com/dgnyv0b6v/image/upload/v1771537035/meylhskrenckncdfaz8z.jpg',
    });

    return { created: 1, skipped: 0 };
  }

  async seedDesignRequests() {
    const user = await this.userModel.findOne({ email: 'user@osus.com' });
    if (!user) return { created: 0, skipped: 0 };

    const exists = await this.designRequestModel.findOne({
      user: user._id,
      title: 'My Dream Apartment',
    });
    if (exists) return { created: 0, skipped: 1 };

    await this.designRequestModel.create({
      user: user._id,
      title: 'My Dream Apartment',
      city: 'Riyadh',
      compound: 'Al-Narjis',
      area: 150,
      rooms: 3,
      bathrooms: 2,
      planImage: '/uploads/plan.jpg',
    });

    return { created: 1, skipped: 0 };
  }

  async seedOrders() {
    const user = await this.userModel.findOne({ email: 'user@osus.com' });
    const product = await this.productModel.findOne();
    if (!user || !product) return { created: 0, skipped: 0 };

    const exists = await this.orderModel.findOne({
      user: user._id,
      'items.product': product._id,
    });
    if (exists) return { created: 0, skipped: 1 };

    await this.orderModel.create({
      user: user._id,
      items: [
        {
          product: product._id,
          name: product.name,
          quantity: 1,
          price: product.price,
        },
      ],
      subTotal: product.price,
      discountAmount: 0,
      totalAmount: product.price,
      shippingAddress: {
        title: 'Home',
        recipientName: 'OSUS User',
        phone: '+966500000003',
        city: 'Riyadh',
        region: 'Al-Narjis',
        street: 'Main Street',
        building: '15A',
        floor: '3',
        apartment: '12',
        additionalInfo: 'Seed test address',
      },
    });

    return { created: 1, skipped: 0 };
  }

  async seedReviews() {
    const user = await this.userModel.findOne({ email: 'user@osus.com' });
    const product = await this.productModel.findOne();
    if (!user || !product) return { created: 0, skipped: 0 };

    const exists = await this.reviewModel.findOne({
      user: user._id,
      product: product._id,
    });
    if (exists) return { created: 0, skipped: 1 };

    await this.reviewModel.create({
      user: user._id,
      product: product._id,
      rating: 5,
      comment: 'Excellent quality!',
    });

    return { created: 1, skipped: 0 };
  }

  async seedComplaints() {
    const user = await this.userModel.findOne({ email: 'user@osus.com' });
    if (!user) return { created: 0, skipped: 0 };

    const exists = await this.complaintModel.findOne({
      userId: user._id,
      title: 'Late service',
    });
    if (exists) return { created: 0, skipped: 1 };

    await this.complaintModel.create({
      userId: user._id,
      title: 'Late service',
      message: 'Service provider arrived late',
      type: 'service',
    });

    return { created: 1, skipped: 0 };
  }

  async seedReservations() {
    const service = await this.serviceModel.findOne();
    if (!service) return { created: 0, skipped: 0 };

    const exists = await this.reservationModel.findOne({
      clientName: 'Ahmed Ali',
      date: '2026-02-01',
    });
    if (exists) return { created: 0, skipped: 1 };

    await this.reservationModel.create({
      serviceId: service._id,
      clientName: 'Ahmed Ali',
      phone: '01012345678',
      address: 'Nasr City',
      date: '2026-02-01',
      startTime: '10:00',
      endTime: '12:00',
    });

    return { created: 1, skipped: 0 };
  }

  async seedCategories() {
    const defaultCategoryImage =
      'https://res.cloudinary.com/dgnyv0b6v/image/upload/v1771536406/pfkj9aslhc9tzn3bzr8z.jpg';

    const defaultSubCategoryImage =
      'https://res.cloudinary.com/dgnyv0b6v/image/upload/v1771536961/ml5kqaspkslqdmdlpgqd.png';

    const mainCategories = [
      { name: 'Furniture', slug: 'furniture', image: defaultCategoryImage },
      { name: 'Lighting', slug: 'lighting', image: defaultCategoryImage },
      { name: 'Decor', slug: 'decor', image: defaultCategoryImage },
    ];

    let created = 0;
    let skipped = 0;

    // Create Main Categories
    for (const category of mainCategories) {
      const exists = await this.categoryModel.findOne({ slug: category.slug });
      if (exists) {
        skipped++;
        continue;
      }
      await this.categoryModel.create(category);
      created++;
    }

    // Create Sub Categories for Furniture
    const furniture = await this.categoryModel.findOne({ slug: 'furniture' });
    const lighting = await this.categoryModel.findOne({ slug: 'lighting' });
    const decor = await this.categoryModel.findOne({ slug: 'decor' });

    if (furniture) {
      const subCategories = [
        {
          name: 'Sofa',
          slug: 'sofa',
          category: furniture._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Chair',
          slug: 'chair',
          category: furniture._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Bed',
          slug: 'bed',
          category: furniture._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Living Room',
          slug: 'living-room',
          category: furniture._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Bedroom',
          slug: 'bedroom',
          category: furniture._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Dining Room',
          slug: 'dining-room',
          category: furniture._id,
          image: defaultSubCategoryImage,
        },
      ];

      for (const sub of subCategories) {
        const exists = await this.subCategoryModel.findOne({ slug: sub.slug });
        if (exists) {
          skipped++;
          continue;
        }
        await this.subCategoryModel.create(sub);
        created++;
      }
    }

    if (lighting) {
      const lightingSubCategories = [
        {
          name: 'Chandeliers',
          slug: 'chandelier',
          category: lighting._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Table Lamps',
          slug: 'table-lamp',
          category: lighting._id,
          image: defaultSubCategoryImage,
        },
      ];

      for (const sub of lightingSubCategories) {
        const exists = await this.subCategoryModel.findOne({ slug: sub.slug });
        if (exists) {
          skipped++;
          continue;
        }
        await this.subCategoryModel.create(sub);
        created++;
      }
    }

    if (decor) {
      const decorSubCategories = [
        {
          name: 'Wall Art',
          slug: 'wall-art',
          category: decor._id,
          image: defaultSubCategoryImage,
        },
        {
          name: 'Vases',
          slug: 'vase',
          category: decor._id,
          image: defaultSubCategoryImage,
        },
      ];

      for (const sub of decorSubCategories) {
        const exists = await this.subCategoryModel.findOne({ slug: sub.slug });
        if (exists) {
          skipped++;
          continue;
        }
        await this.subCategoryModel.create(sub);
        created++;
      }
    }

    return { created, skipped };
  }

  async seedUsers(): Promise<{ created: number; skipped: number }> {
    const saltRounds = 10;
    const defaultPassword = await bcrypt.hash('password123', saltRounds);

    const users = [
      {
        firstName: 'Osus',
        lastName: 'SuperAdmin',
        email: 'superadmin@osus.com',
        phone: '+966500000000',
        password: defaultPassword,
        role: UserRole.SUPERADMIN,
        permissions: getPermissionsForRole(UserRole.SUPERADMIN),
        isDeleted: false,
        isVerified: true,
      },
      {
        firstName: 'Osus',
        lastName: 'Admin',
        email: 'admin@osus.com',
        phone: '+966500000001',
        password: defaultPassword,
        role: UserRole.ADMIN,
        permissions: getPermissionsForRole(UserRole.ADMIN),
        isDeleted: false,
        isVerified: true,
      },
      {
        firstName: 'Osus',
        lastName: 'Employee',
        email: 'employee@osus.com',
        phone: '+966500000002',
        password: defaultPassword,
        role: UserRole.EMPLOYEE,
        permissions: getPermissionsForRole(UserRole.EMPLOYEE),
        isDeleted: false,
        isVerified: true,
      },
      {
        firstName: 'Osus',
        lastName: 'User',
        email: 'user@osus.com',
        phone: '+966500000003',
        password: defaultPassword,
        role: UserRole.USER,
        permissions: getPermissionsForRole(UserRole.USER),
        isDeleted: false,
        isVerified: true,
      },
    ];

    let created = 0;
    let skipped = 0;

    for (const user of users) {
      const existingUser = await this.userModel
        .findOne({
          $or: [{ email: user.email }, { phone: user.phone }],
        })
        .exec();
      if (existingUser) {
        let updated = false;
        if (!existingUser.isVerified) {
          existingUser.isVerified = true;
          updated = true;
        }
        // Update permissions for existing seeded users
        const latestPermissions = getPermissionsForRole(user.role as UserRole);
        const currentPermissions = existingUser.permissions || [];
        
        if (
          currentPermissions.length !== latestPermissions.length ||
          !latestPermissions.every(p => currentPermissions.includes(p))
        ) {
          existingUser.permissions = latestPermissions;
          updated = true;
        }
        if (updated) {
          await existingUser.save();
        }
        skipped++;
        continue;
      }
      await this.userModel.create(user);
      created++;
    }

    if (created > 0) {
      this.logger.log('info', `Seeded ${created} users, skipped ${skipped}`, {
        context: 'SeedService',
      });
    }

    return { created, skipped };
  }

  async seedUnits(): Promise<{ created: number; skipped: number }> {
    const adminUser = await this.userModel
      .findOne({ email: 'admin@osus.com' })
      .exec();
    if (!adminUser) {
      return { created: 0, skipped: 0 };
    }

    const units = [
      {
        name: 'OSUS Demo Apartment',
        description: '3-bedroom apartment with open kitchen',
        type: UnitType.APARTMENT,
        area: 120,
      },
      {
        name: 'OSUS Villa Sample',
        description: 'Sample villa for OSUS scenarios',
        type: UnitType.VILLA,
        area: 250,
      },
    ];

    let created = 0;
    let skipped = 0;

    for (const unit of units) {
      const existingUnit = await this.unitModel
        .findOne({ name: unit.name, ownerId: adminUser._id })
        .exec();
      if (existingUnit) {
        skipped++;
        continue;
      }
      await this.unitModel.create({
        ...unit,
        ownerId: adminUser._id,
      });
      created++;
    }

    if (created > 0) {
      this.logger.log('info', `Seeded ${created} units, skipped ${skipped}`, {
        context: 'SeedService',
      });
    }

    return { created, skipped };
  }

  async seedSpaces(): Promise<{ created: number; skipped: number }> {
    const adminUser = await this.userModel
      .findOne({ email: 'admin@osus.com' })
      .exec();
    if (!adminUser) {
      return { created: 0, skipped: 0 };
    }

    // Find the units we just seeded
    const demoApartment = await this.unitModel.findOne({
      name: 'OSUS Demo Apartment',
      ownerId: adminUser._id,
    });
    const demoVilla = await this.unitModel.findOne({
      name: 'OSUS Villa Sample',
      ownerId: adminUser._id,
    });

    let created = 0;
    let skipped = 0;

    const spacesToSeed: any[] = [];

    if (demoApartment) {
      spacesToSeed.push(
        {
          name: 'Living Room',
          type: SpaceType.LIVING_ROOM,
          unitId: demoApartment._id,
          area: 30,
        },
        {
          name: 'Master Bedroom',
          type: SpaceType.BEDROOM,
          unitId: demoApartment._id,
          area: 25,
        },
        {
          name: 'Kitchen',
          type: SpaceType.KITCHEN,
          unitId: demoApartment._id,
          area: 15,
        },
        {
          name: 'Guest Bathroom',
          type: SpaceType.BATHROOM,
          unitId: demoApartment._id,
          area: 5,
        },
      );
    }

    if (demoVilla) {
      spacesToSeed.push(
        {
          name: 'Grand Living Hall',
          type: SpaceType.LIVING_ROOM,
          unitId: demoVilla._id,
          area: 60,
        },
        {
          name: 'Master Suite',
          type: SpaceType.BEDROOM,
          unitId: demoVilla._id,
          area: 45,
        },
        {
          name: 'Main Kitchen',
          type: SpaceType.KITCHEN,
          unitId: demoVilla._id,
          area: 30,
        },
        {
          name: 'Garden Area',
          type: SpaceType.BALCONY,
          unitId: demoVilla._id,
          area: 80,
        },
      );
    }

    for (const space of spacesToSeed) {
      const existingSpace = await this.spaceModel.findOne({
        name: space.name,
        unitId: space.unitId,
      });
      if (existingSpace) {
        skipped++;
        continue;
      }
      await this.spaceModel.create(space);
      created++;
    }

    if (created > 0) {
      this.logger.log('info', `Seeded ${created} spaces, skipped ${skipped}`, {
        context: 'SeedService',
      });
    }

    return { created, skipped };
  }
}
