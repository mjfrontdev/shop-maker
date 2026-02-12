import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 شروع Seed داده‌ها...');

  // Clean database
  await prisma.pageBlock.deleteMany();
  await prisma.page.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.storeTeamMember.deleteMany();
  await prisma.dailyStats.deleteMany();
  await prisma.pageView.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('123456', 10);

  const user1 = await prisma.user.create({
    data: {
      name: 'علی محمدی',
      email: 'ali@test.com',
      password: hashedPassword,
      role: 'seller',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'مریم احمدی',
      email: 'maryam@test.com',
      password: hashedPassword,
      role: 'seller',
    },
  });

  console.log('✅ کاربران ایجاد شدند');

  // Create stores
  const store1 = await prisma.store.create({
    data: {
      name: 'دیجیکالا مینی',
      slug: 'digikala-mini',
      description: 'فروشگاه لوازم دیجیتال و الکترونیکی',
      primaryColor: '#ef4444',
      theme: 'light',
      ownerId: user1.id,
      logo: 'https://via.placeholder.com/150/ef4444/ffffff?text=DK',
    },
  });

  const store2 = await prisma.store.create({
    data: {
      name: 'مد و پوشاک نیلا',
      slug: 'nila-fashion',
      description: 'بهترین پوشاک با کیفیت و قیمت مناسب',
      primaryColor: '#8b5cf6',
      theme: 'dark',
      ownerId: user2.id,
      logo: 'https://via.placeholder.com/150/8b5cf6/ffffff?text=NF',
    },
  });

  console.log('✅ فروشگاه‌ها ایجاد شدند');

  // Create products for store 1
  const products1 = await prisma.product.createMany({
    data: [
      {
        title: 'گوشی موبایل سامسونگ Galaxy A54',
        description: 'گوشی موبایل سامسونگ مدل Galaxy A54 5G با حافظه 256 گیگابایت و رم 8 گیگابایت',
        price: 15500000,
        stock: 25,
        image: 'https://via.placeholder.com/400x400/3b82f6/ffffff?text=Samsung+A54',
        storeId: store1.id,
        isActive: true,
      },
      {
        title: 'لپ‌تاپ ایسوس VivoBook',
        description: 'لپ‌تاپ 15.6 اینچی ایسوس مدل VivoBook با پردازنده Core i5 نسل 12',
        price: 32000000,
        stock: 10,
        image: 'https://via.placeholder.com/400x400/10b981/ffffff?text=Asus+VivoBook',
        storeId: store1.id,
        isActive: true,
      },
      {
        title: 'هدفون بی‌سیم سونی WH-1000XM4',
        description: 'هدفون بی‌سیم سونی با قابلیت حذف نویز و کیفیت صدای عالی',
        price: 8900000,
        stock: 15,
        image: 'https://via.placeholder.com/400x400/f59e0b/ffffff?text=Sony+Headphone',
        storeId: store1.id,
        isActive: true,
      },
      {
        title: 'پاوربانک شیائومی 20000',
        description: 'پاوربانک 20000 میلی‌آمپر شیائومی با شارژ سریع 22.5 وات',
        price: 1250000,
        stock: 50,
        image: 'https://via.placeholder.com/400x400/6366f1/ffffff?text=Xiaomi+Power',
        storeId: store1.id,
        isActive: true,
      },
      {
        title: 'ساعت هوشمند اپل Watch SE',
        description: 'ساعت هوشمند اپل واچ SE نسل دوم با صفحه نمایش 44 میلی‌متری',
        price: 12800000,
        stock: 8,
        image: 'https://via.placeholder.com/400x400/ec4899/ffffff?text=Apple+Watch',
        storeId: store1.id,
        isActive: true,
      },
    ],
  });

  // Create products for store 2
  const products2 = await prisma.product.createMany({
    data: [
      {
        title: 'کت مردانه رسمی',
        description: 'کت مردانه رسمی با پارچه درجه یک ترک',
        price: 2850000,
        stock: 20,
        image: 'https://via.placeholder.com/400x400/1f2937/ffffff?text=Coat',
        storeId: store2.id,
        isActive: true,
      },
      {
        title: 'شلوار جین زنانه',
        description: 'شلوار جین زنانه مدل اسلیم فیت',
        price: 980000,
        stock: 35,
        image: 'https://via.placeholder.com/400x400/3b82f6/ffffff?text=Jeans',
        storeId: store2.id,
        isActive: true,
      },
      {
        title: 'کیف چرم زنانه',
        description: 'کیف دستی چرم طبیعی زنانه برند ایتالیایی',
        price: 4500000,
        stock: 12,
        image: 'https://via.placeholder.com/400x400/a855f7/ffffff?text=Bag',
        storeId: store2.id,
        isActive: true,
      },
      {
        title: 'روسری ابریشمی',
        description: 'روسری ابریشم طبیعی با طرح گل‌های ظریف',
        price: 1650000,
        stock: 40,
        image: 'https://via.placeholder.com/400x400/f43f5e/ffffff?text=Scarf',
        storeId: store2.id,
        isActive: true,
      },
      {
        title: 'کفش چرم مردانه',
        description: 'کفش مجلسی مردانه چرم طبیعی',
        price: 3200000,
        stock: 18,
        image: 'https://via.placeholder.com/400x400/78716c/ffffff?text=Shoes',
        storeId: store2.id,
        isActive: true,
      },
    ],
  });

  console.log('✅ محصولات ایجاد شدند');

  // Get products for orders
  const storeProducts = await prisma.product.findMany({
    where: { storeId: store1.id },
    take: 2,
  });

  // Create sample order
  if (storeProducts.length >= 2) {
    await prisma.order.create({
      data: {
        storeId: store1.id,
        customerName: 'رضا کریمی',
        customerPhone: '09121234567',
        customerAddress: 'تهران، خیابان ولیعصر، پلاک ۱۲۳',
        status: 'paid',
        total: storeProducts[0].price * 2 + storeProducts[1].price,
        items: {
          create: [
            {
              productId: storeProducts[0].id,
              quantity: 2,
              price: storeProducts[0].price,
            },
            {
              productId: storeProducts[1].id,
              quantity: 1,
              price: storeProducts[1].price,
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        storeId: store1.id,
        customerName: 'زهرا موسوی',
        customerPhone: '09359876543',
        customerAddress: 'اصفهان، چهارباغ عباسی، کوچه گلستان',
        status: 'pending',
        total: storeProducts[0].price,
        items: {
          create: [
            {
              productId: storeProducts[0].id,
              quantity: 1,
              price: storeProducts[0].price,
            },
          ],
        },
      },
    });
  }

  console.log('✅ سفارشات نمونه ایجاد شدند');

  // Create plans
  const freePlan = await prisma.plan.create({
    data: {
      name: 'رایگان',
      nameEn: 'Free',
      price: 0,
      duration: 365,
      storesLimit: 2,
      productsLimit: 20,
      pagesLimit: 5,
      features: JSON.stringify([
        '۲ فروشگاه',
        '۲۰ محصول',
        '۵ صفحه سفارشی',
        'پشتیبانی ایمیلی',
      ]),
      isActive: true,
      order: 0,
    },
  });

  const proPlan = await prisma.plan.create({
    data: {
      name: 'حرفه‌ای',
      nameEn: 'Pro',
      price: 299000,
      duration: 30,
      storesLimit: 5,
      productsLimit: 100,
      pagesLimit: 20,
      features: JSON.stringify([
        '۵ فروشگاه',
        '۱۰۰ محصول',
        '۲۰ صفحه سفارشی',
        'گزارش‌های پیشرفته',
        'پشتیبانی تلفنی',
        'بلاگ نامحدود',
      ]),
      isActive: true,
      order: 1,
    },
  });

  const enterprisePlan = await prisma.plan.create({
    data: {
      name: 'سازمانی',
      nameEn: 'Enterprise',
      price: 799000,
      duration: 30,
      storesLimit: 20,
      productsLimit: 500,
      pagesLimit: 100,
      features: JSON.stringify([
        '۲۰ فروشگاه',
        '۵۰۰ محصول',
        '۱۰۰ صفحه سفارشی',
        'API اختصاصی',
        'پشتیبانی ۲۴/۷',
        'مدیریت تیم',
        'گزارش‌های سفارشی',
        'اتصال به درگاه پرداخت',
      ]),
      isActive: true,
      order: 2,
    },
  });

  console.log('✅ پلن‌ها ایجاد شدند');

  // Create sample pages for store 1
  await prisma.page.createMany({
    data: [
      {
        storeId: store1.id,
        title: 'درباره ما',
        slug: 'about',
        content: JSON.stringify({
          text: 'فروشگاه دیجیکالا مینی با هدف ارائه بهترین محصولات دیجیتال با قیمت مناسب تاسیس شده است.',
        }),
        isActive: true,
        order: 0,
      },
      {
        storeId: store1.id,
        title: 'تماس با ما',
        slug: 'contact',
        content: JSON.stringify({
          phone: '021-12345678',
          email: 'info@digikala-mini.com',
          address: 'تهران، خیابان ولیعصر',
        }),
        isActive: true,
        order: 1,
      },
      {
        storeId: store1.id,
        title: 'قوانین و مقررات',
        slug: 'terms',
        content: JSON.stringify({
          text: 'قوانین و مقررات استفاده از فروشگاه...',
        }),
        isActive: true,
        order: 2,
      },
    ],
  });

  // Create sample pages for store 2
  await prisma.page.createMany({
    data: [
      {
        storeId: store2.id,
        title: 'درباره نیلا',
        slug: 'about',
        content: JSON.stringify({
          text: 'فروشگاه نیلا با بیش از ۱۰ سال سابقه در زمینه مد و پوشاک فعالیت می‌کند.',
        }),
        isActive: true,
        order: 0,
      },
      {
        storeId: store2.id,
        title: 'راهنمای سایز',
        slug: 'size-guide',
        content: JSON.stringify({
          text: 'راهنمای انتخاب سایز مناسب...',
        }),
        isActive: true,
        order: 1,
      },
    ],
  });

  console.log('✅ صفحات نمونه ایجاد شدند');

  // Create sample blog posts
  await prisma.blogPost.createMany({
    data: [
      {
        storeId: store1.id,
        title: 'راهنمای خرید گوشی موبایل',
        slug: 'mobile-buying-guide',
        excerpt: 'نکات مهم در انتخاب گوشی موبایل مناسب',
        content: 'در این مقاله به بررسی نکات مهم در خرید گوشی موبایل می‌پردازیم...',
        image: 'https://via.placeholder.com/800x400/3b82f6/ffffff?text=Mobile+Guide',
        isPublished: true,
        publishedAt: new Date(),
      },
      {
        storeId: store1.id,
        title: 'بررسی لپ‌تاپ‌های 2024',
        slug: 'laptops-2024-review',
        excerpt: 'بهترین لپ‌تاپ‌های سال 2024',
        content: 'در این مطلب بهترین لپ‌تاپ‌های سال را بررسی می‌کنیم...',
        image: 'https://via.placeholder.com/800x400/10b981/ffffff?text=Laptops+2024',
        isPublished: true,
        publishedAt: new Date(),
      },
      {
        storeId: store2.id,
        title: 'ترندهای مد بهار 1403',
        slug: 'spring-1403-trends',
        excerpt: 'جدیدترین ترندهای مد در بهار امسال',
        content: 'امسال شاهد بازگشت رنگ‌های پاستلی و...',
        image: 'https://via.placeholder.com/800x400/a855f7/ffffff?text=Fashion+Trends',
        isPublished: true,
        publishedAt: new Date(),
      },
    ],
  });

  console.log('✅ مطالب بلاگ ایجاد شدند');

  // Create sample FAQs
  await prisma.fAQ.createMany({
    data: [
      {
        storeId: store1.id,
        question: 'چگونه سفارش خود را پیگیری کنم؟',
        answer: 'برای پیگیری سفارش، وارد حساب کاربری خود شوید و به بخش سفارشات مراجعه کنید.',
        order: 0,
        isActive: true,
      },
      {
        storeId: store1.id,
        question: 'شرایط مرجوعی کالا چیست؟',
        answer: 'کالاها تا ۷ روز پس از تحویل قابل مرجوعی هستند به شرط داشتن کارتن و برچسب اصلی.',
        order: 1,
        isActive: true,
      },
      {
        storeId: store1.id,
        question: 'هزینه ارسال چقدر است؟',
        answer: 'برای سفارشات بالای ۵۰۰ هزار تومان، ارسال رایگان است.',
        order: 2,
        isActive: true,
      },
      {
        storeId: store2.id,
        question: 'چگونه سایز مناسب را انتخاب کنم؟',
        answer: 'می‌توانید از راهنمای سایز در صفحه هر محصول استفاده کنید.',
        order: 0,
        isActive: true,
      },
      {
        storeId: store2.id,
        question: 'آیا امکان تعویض سایز وجود دارد؟',
        answer: 'بله، تا ۳ روز پس از تحویل می‌توانید درخواست تعویض سایز دهید.',
        order: 1,
        isActive: true,
      },
    ],
  });

  console.log('✅ سوالات متداول ایجاد شدند');

  // Create sample banners
  await prisma.banner.createMany({
    data: [
      {
        storeId: store1.id,
        title: 'تخفیف ویژه موبایل',
        image: 'https://via.placeholder.com/1200x400/ef4444/ffffff?text=Mobile+Sale+50%25+Off',
        link: '/products',
        order: 0,
        isActive: true,
      },
      {
        storeId: store1.id,
        title: 'محصولات جدید',
        image: 'https://via.placeholder.com/1200x400/3b82f6/ffffff?text=New+Products',
        link: '/products',
        order: 1,
        isActive: true,
      },
      {
        storeId: store2.id,
        title: 'کالکشن بهاره',
        image: 'https://via.placeholder.com/1200x400/8b5cf6/ffffff?text=Spring+Collection',
        link: '/products',
        order: 0,
        isActive: true,
      },
      {
        storeId: store2.id,
        title: 'حراج آخر فصل',
        image: 'https://via.placeholder.com/1200x400/f43f5e/ffffff?text=End+Season+Sale',
        link: '/products',
        order: 1,
        isActive: true,
      },
    ],
  });

  console.log('✅ بنرها ایجاد شدند');

  // Create sample analytics data (last 30 days)
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    // Random data for store 1
    await prisma.dailyStats.create({
      data: {
        storeId: store1.id,
        date,
        views: Math.floor(Math.random() * 500) + 50,
        orders: Math.floor(Math.random() * 10) + 1,
        revenue: Math.floor(Math.random() * 50000000) + 1000000,
      },
    });

    // Random data for store 2
    await prisma.dailyStats.create({
      data: {
        storeId: store2.id,
        date,
        views: Math.floor(Math.random() * 300) + 30,
        orders: Math.floor(Math.random() * 8) + 1,
        revenue: Math.floor(Math.random() * 30000000) + 500000,
      },
    });
  }

  console.log('✅ داده‌های تحلیلی ایجاد شدند');

  console.log('\n🎉 Seed با موفقیت انجام شد!');
  console.log('\n📋 اطلاعات ورود:');
  console.log('-------------------');
  console.log('ایمیل: ali@test.com');
  console.log('رمز عبور: 123456');
  console.log('فروشگاه: digikala-mini');
  console.log('-------------------');
  console.log('ایمیل: maryam@test.com');
  console.log('رمز عبور: 123456');
  console.log('فروشگاه: nila-fashion');
  console.log('-------------------');
  console.log('\n📦 پلن‌ها:');
  console.log('- رایگان (Free)');
  console.log('- حرفه‌ای (Pro) - ۲۹۹,۰۰۰ تومان');
  console.log('- سازمانی (Enterprise) - ۷۹۹,۰۰۰ تومان');
  console.log('-------------------');
}

main()
  .catch((e) => {
    console.error('خطا در Seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
