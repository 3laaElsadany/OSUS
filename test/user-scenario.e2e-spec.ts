import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { EmailService } from './../src/email/email.service';
import { getModelToken } from '@nestjs/mongoose';
import { PendingRegistration } from './../src/user/schema/pending-registration.schema';
import { Model } from 'mongoose';
import { UserRole } from './../src/user/schema/user.schema';
import { ResponseInterceptor } from './../src/common/interceptors/response.interceptor';
import { GlobalExceptionFilter } from './../src/common/filters/global-exception.filter';

describe('User Journey Scenario (e2e) - سيناريو المستخدم العادي', () => {
  let app: INestApplication;
  let pendingModel: Model<any>;
  let userToken: string;
  let userId: string;

  const mockEmailService = {
    sendEmail: jest.fn().mockResolvedValue(true),
  };

  const testUser = {
    firstName: 'Test',
    lastName: 'User',
    email: `test.user.${Date.now()}@example.com`,
    password: 'Password123!',
    phone: `010${Math.floor(Math.random() * 100000000)}`,
    role: 'user',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(EmailService)
      .useValue(mockEmailService)
      .compile();

    app = moduleFixture.createNestApplication();

    // Replicate main.ts setup
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());

    pendingModel = moduleFixture.get(getModelToken(PendingRegistration.name));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // 1. التسجيل (Register)
  it('Step 1: Register a new user (تسجيل مستخدم جديد)', async () => {
    console.log('Registering user:', testUser.email);
    const response = await request(app.getHttpServer())
      .post('/api/user/register')
      .send(testUser)
      .expect(201);

    const responseData = response.body.data || response.body;
    expect(responseData.message).toBeDefined();
    // Verify OTP sent message
    expect(JSON.stringify(responseData.message)).toMatch(/OTP sent/i);
  });

  // 2. تفعيل الحساب (Verify OTP)
  it('Step 2: Verify OTP (تفعيل الحساب بالكود)', async () => {
    // Fetch the OTP from the database directly (simulation of checking email)
    const pendingUser = await pendingModel
      .findOne({ email: testUser.email.toLowerCase() })
      .exec();
    expect(pendingUser).toBeDefined();
    expect(pendingUser.otp).toBeDefined();

    console.log('OTP found:', pendingUser.otp);

    const response = await request(app.getHttpServer())
      .post('/api/user/verify-otp')
      .send({
        email: testUser.email,
        otp: pendingUser.otp,
      })
      .expect(200);

    const responseData = response.body.data || response.body;
    expect(responseData.token).toBeDefined();
    expect(responseData.user).toBeDefined();
    expect(responseData.user.role).toBe(UserRole.USER);

    userToken = responseData.token;
    userId = responseData.user._id;
  });

  // 3. تسجيل الدخول (Login)
  it('Step 3: Login (تسجيل الدخول)', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/user/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      })
      .expect(200);

    const responseData = response.body.data || response.body;
    expect(responseData.token).toBeDefined();
    userToken = responseData.token;
  });

  // 4. التحقق من الصلاحيات (Check Permissions)
  it('Step 4: Get Profile & Check Zero Permissions (التحقق من عدم وجود صلاحيات إدارية)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/user/${userId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    const responseData = response.body.data || response.body;
    expect(responseData.email).toBe(testUser.email.toLowerCase());
    // Ensure permissions are empty or minimal for regular user
    expect(responseData.permissions).toEqual([]);
  });

  // 5. تصفح المنتجات والخدمات (Browse Public Data)
  it('Step 5: Access Public Endpoints (تصفح المنتجات والخدمات)', async () => {
    // List Products
    await request(app.getHttpServer()).get('/api/products').expect(200);

    // List Services
    await request(app.getHttpServer()).get('/api/services').expect(200);
  });

  // 6. إضافة للسلة (Add to Cart)
  it('Step 6: Add to Cart (إضافة منتج للسلة)', async () => {
    // Get a product first to add to cart
    const productsRes = await request(app.getHttpServer())
      .get('/api/products')
      .expect(200);

    const productsData = productsRes.body.data || productsRes.body;
    const products = productsData.data || productsData; // Handle pagination structure

    if (Array.isArray(products) && products.length > 0) {
      const productId = products[0]._id;

      // Add to Cart
      await request(app.getHttpServer())
        .post('/api/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ productId, quantity: 1 })
        .expect(201);

      // View Cart
      const cartRes = await request(app.getHttpServer())
        .get('/api/cart')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      const cartData = cartRes.body.data || cartRes.body;
      expect(cartData.items).toBeDefined();
      expect(cartData.items.length).toBeGreaterThan(0);
    } else {
      console.warn(
        'No products found to test cart scenario - skipping cart test',
      );
    }
  });

  // 7. إتمام الطلب (Place Order)
  it('Step 7: Place Order (إتمام الطلب)', async () => {
    const cartRes = await request(app.getHttpServer())
      .get('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    const cartData = cartRes.body.data || cartRes.body;

    if (cartData && cartData.items && cartData.items.length > 0) {
      const orderRes = await request(app.getHttpServer())
        .post('/api/orders')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ shippingAddress: '123 Test St, Cairo, Egypt' })
        .expect(201);

      const orderData = orderRes.body.data || orderRes.body;
      expect(orderData.status).toBe('PENDING');
      expect(orderData.totalAmount).toBeGreaterThan(0);

      console.log('Order created successfully:', orderData._id);
    } else {
      console.warn('Cart is empty, skipping order placement');
    }
  });

  // 8. التحقق من منع الوصول للوحة التحكم (Verify Admin Access Forbidden)
  it('Step 8: Verify Admin Access is Forbidden (محاولة دخول أدمن فاشلة)', async () => {
    // Try to list all users (Admin only)
    await request(app.getHttpServer())
      .get('/api/user')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
  });
});
