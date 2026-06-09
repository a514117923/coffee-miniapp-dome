import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. 品牌
  const brand = await prisma.brand.upsert({
    where: { id: BigInt(1) },
    update: {},
    create: {
      name: 'CoffeeNow',
      logo: '/assets/brand-logo.png',
      primaryColor: '#0D47A1',
      description: '每一杯，恰到好处',
      status: 1,
    },
  });

  // 2. 品牌配置
  await prisma.brandConfig.upsert({
    where: { brandId: brand.id },
    update: {},
    create: {
      brandId: brand.id,
      rechargeTiers: [
        { amount: 50, bonus: 5 },
        { amount: 100, bonus: 15 },
        { amount: 200, bonus: 40 },
        { amount: 500, bonus: 120 },
      ],
      deliveryFeeRules: [
        { maxDistance: 2, fee: 3 },
        { maxDistance: 5, fee: 5 },
        { maxDistance: 10, fee: 8 },
      ],
    },
  });

  // 3. 会员等级
  const levels = [
    { brandId: brand.id, name: '普通会员', minSpent: 0, discount: 1.0, pointsRate: 1, sort: 0 },
    { brandId: brand.id, name: '银卡会员', minSpent: 200, discount: 0.95, pointsRate: 2, sort: 1 },
    { brandId: brand.id, name: '金卡会员', minSpent: 500, discount: 0.9, pointsRate: 3, sort: 2 },
    { brandId: brand.id, name: '钻石会员', minSpent: 1000, discount: 0.85, pointsRate: 5, sort: 3 },
  ];
  for (const level of levels) {
    const existing = await prisma.memberLevel.findFirst({
      where: { brandId: level.brandId, name: level.name },
    });
    if (!existing) {
      await prisma.memberLevel.create({ data: level });
    }
  }

  // 4. 门店（3家）
  const stores = [
    { brandId: brand.id, name: '万达广场店', address: '北京市朝阳区万达广场B1层', longitude: 116.473662, latitude: 39.908646, phone: '010-12345678', businessHours: '08:00-22:00', status: 1 },
    { brandId: brand.id, name: '国贸中心店', address: '北京市朝阳区建国门外大街1号', longitude: 116.460828, latitude: 39.908798, phone: '010-87654321', businessHours: '07:30-21:30', status: 1 },
    { brandId: brand.id, name: '三里屯旗舰店', address: '北京市朝阳区三里屯太古里', longitude: 116.454409, latitude: 39.932210, phone: '010-56781234', businessHours: '08:00-23:00', status: 1 },
  ];
  const storeRecords = [];
  for (const s of stores) {
    const existing = await prisma.store.findFirst({
      where: { brandId: s.brandId, name: s.name },
    });
    if (existing) {
      storeRecords.push(existing);
    } else {
      storeRecords.push(await prisma.store.create({ data: s }));
    }
  }

  // 5. 分类（5个）
  const categories = [
    { brandId: brand.id, name: '当季推荐', icon: '🌟', sortOrder: 0, status: 1 },
    { brandId: brand.id, name: '经典美式', icon: '☕', sortOrder: 1, status: 1 },
    { brandId: brand.id, name: '拿铁系列', icon: '🥛', sortOrder: 2, status: 1 },
    { brandId: brand.id, name: '茶饮冰沙', icon: '🍵', sortOrder: 3, status: 1 },
    { brandId: brand.id, name: '轻食甜点', icon: '🧁', sortOrder: 4, status: 1 },
  ];
  const categoryRecords = [];
  for (const cat of categories) {
    const existing = await prisma.category.findFirst({
      where: { brandId: cat.brandId, name: cat.name },
    });
    if (existing) {
      categoryRecords.push(existing);
    } else {
      categoryRecords.push(await prisma.category.create({ data: cat }));
    }
  }

  // 通用规格模板
  const cupSpec = { name: '杯型', isRequired: true, options: [{ name: '中杯', extraPrice: 0, isDefault: true }, { name: '大杯', extraPrice: 3, isDefault: false }, { name: '超大杯', extraPrice: 6, isDefault: false }] };
  const tempSpec = { name: '温度', isRequired: true, options: [{ name: '热', extraPrice: 0, isDefault: true }, { name: '冰', extraPrice: 0, isDefault: false }, { name: '去冰', extraPrice: 0, isDefault: false }] };
  const sugarSpec = { name: '甜度', isRequired: true, options: [{ name: '正常', extraPrice: 0, isDefault: true }, { name: '少糖', extraPrice: 0, isDefault: false }, { name: '无糖', extraPrice: 0, isDefault: false }] };
  const topSpec = { name: '加料', isRequired: false, options: [{ name: '珍珠', extraPrice: 2, isDefault: false }, { name: '椰果', extraPrice: 2, isDefault: false }, { name: '奶油顶', extraPrice: 3, isDefault: false }, { name: '浓缩+1', extraPrice: 2, isDefault: false }] };

  // 6. 商品（每分类 10 个，共 50）
  const productData = [
    // 当季推荐 (idx 0)
    { n: '生椰拿铁', desc: '清新椰乳邂逅醇香咖啡', p: 22, c: 0, specs: [cupSpec, tempSpec, topSpec] },
    { n: '厚乳拿铁', desc: '加倍浓郁，加倍丝滑', p: 24, c: 0, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '陨石拿铁', desc: '黑糖风味，Q弹珍珠', p: 26, c: 0, specs: [cupSpec, tempSpec, topSpec] },
    { n: '海盐芝士拿铁', desc: '淡淡咸香，芝士浓郁', p: 28, c: 0, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '桂花拿铁', desc: '八月桂花香，清甜怡人', p: 26, c: 0, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '太妃榛果拿铁', desc: '节日限定，甜蜜暖冬', p: 30, c: 0, specs: [cupSpec, tempSpec, topSpec] },
    { n: '焦糖玛奇朵', desc: '焦糖与浓缩的完美邂逅', p: 24, c: 0, specs: [cupSpec, tempSpec] },
    { n: '摩卡咖啡', desc: '巧克力与咖啡的双重奏', p: 25, c: 0, specs: [cupSpec, tempSpec, topSpec] },
    { n: '香草拿铁', desc: '经典香草，温润香甜', p: 22, c: 0, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '榛果拿铁', desc: '坚果风味，醇厚饱满', p: 24, c: 0, specs: [cupSpec, tempSpec, sugarSpec] },
    // 经典美式 (idx 1)
    { n: '美式咖啡', desc: '经典纯粹，唤醒每一天', p: 12, c: 1, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '冰美式', desc: '清爽提神，夏日至选', p: 12, c: 1, specs: [cupSpec, sugarSpec] },
    { n: '浓缩咖啡', desc: '一口醇厚，意式灵魂', p: 10, c: 1, specs: [{ name: '份数', isRequired: true, options: [{ name: '单份', extraPrice: 0, isDefault: true }, { name: '双份', extraPrice: 5, isDefault: false }] }] },
    { n: '冷萃咖啡', desc: '12小时低温萃取，顺滑低酸', p: 22, c: 1, specs: [cupSpec] },
    { n: '气泡美式', desc: '气泡与咖啡的清爽碰撞', p: 18, c: 1, specs: [cupSpec, sugarSpec] },
    { n: '氮气冷萃', desc: '细腻绵密，如丝般顺滑', p: 28, c: 1, specs: [cupSpec] },
    { n: '红眼咖啡', desc: '咖啡因加倍，精力满格', p: 16, c: 1, specs: [cupSpec, sugarSpec] },
    { n: '椰青美式', desc: '椰子水+浓缩，清新爽口', p: 20, c: 1, specs: [cupSpec] },
    { n: '橙C美式', desc: '维C满满，酸甜提神', p: 19, c: 1, specs: [cupSpec, sugarSpec] },
    { n: '海盐焦糖美式', desc: '微微咸甜，层次丰富', p: 18, c: 1, specs: [cupSpec, sugarSpec] },
    // 拿铁系列 (idx 2)
    { n: '拿铁', desc: '丝滑浓郁的意式拿铁', p: 18, c: 2, specs: [cupSpec, tempSpec, sugarSpec, topSpec] },
    { n: '抹茶拿铁', desc: '清新回味的日式抹茶', p: 22, c: 2, specs: [cupSpec, tempSpec] },
    { n: '燕麦拿铁', desc: '植物基，健康轻盈', p: 23, c: 2, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '卡布奇诺', desc: '绵密奶泡的经典意式', p: 20, c: 2, specs: [cupSpec, tempSpec] },
    { n: '馥芮白', desc: '精萃浓缩与丝滑牛奶', p: 25, c: 2, specs: [cupSpec, tempSpec] },
    { n: '豆奶拿铁', desc: '醇香豆乳，别样风味', p: 22, c: 2, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '红茶拿铁', desc: '锡兰红茶邂逅鲜奶', p: 21, c: 2, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '开心果拿铁', desc: '坚果酱香，奶油丝滑', p: 28, c: 2, specs: [cupSpec, tempSpec] },
    { n: '黄糖拿铁', desc: '焦香甜美，温暖入心', p: 23, c: 2, specs: [cupSpec, tempSpec, sugarSpec] },
    { n: '提拉米苏拿铁', desc: '甜品灵感，杯中提拉米苏', p: 29, c: 2, specs: [cupSpec, tempSpec, topSpec] },
    // 茶饮冰沙 (idx 3)
    { n: '满杯葡萄', desc: '手剥葡萄，鲜爽爆汁', p: 22, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '芒果冰沙', desc: '热带甜蜜，冰爽一夏', p: 24, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '草莓奶昔', desc: '新鲜草莓，奶香浓郁', p: 26, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '柠檬绿茶', desc: '鲜榨柠檬，清爽解腻', p: 14, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '桃桃乌龙', desc: '蜜桃果肉与乌龙茶香', p: 20, c: 3, specs: [cupSpec, sugarSpec, topSpec] },
    { n: '青提茉莉', desc: '阳光青提，茉莉花香', p: 22, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '西瓜椰椰', desc: '夏日西瓜遇上椰奶', p: 19, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '杨枝甘露', desc: '经典港式甜品饮品', p: 25, c: 3, specs: [cupSpec, sugarSpec, topSpec] },
    { n: '多肉粉荔', desc: '荔枝果肉，满满一口', p: 26, c: 3, specs: [cupSpec, sugarSpec] },
    { n: '可可碎冰沙', desc: '巧克力冰沙，甜蜜解暑', p: 28, c: 3, specs: [cupSpec, sugarSpec, topSpec] },
    // 轻食甜点 (idx 4)
    { n: '经典可颂', desc: '法式黄油可颂，层层酥脆', p: 18, c: 4, specs: [] },
    { n: '提拉米苏', desc: '经典意式甜点，入口即化', p: 28, c: 4, specs: [] },
    { n: '纽约芝士蛋糕', desc: '浓郁芝士，绵密醇厚', p: 26, c: 4, specs: [] },
    { n: '巧克力熔岩', desc: '爆浆巧克力，热食更佳', p: 30, c: 4, specs: [] },
    { n: '抹茶千层', desc: '日式抹茶，层层叠叠', p: 32, c: 4, specs: [] },
    { n: '蓝莓马芬', desc: '酸甜蓝莓，松软可口', p: 15, c: 4, specs: [] },
    { n: '司康饼', desc: '英式经典，搭配咖啡正好', p: 12, c: 4, specs: [] },
    { n: '三明治', desc: '火腿芝士，现烤热压', p: 20, c: 4, specs: [] },
    { n: '贝果', desc: '芝麻贝果配奶油芝士', p: 16, c: 4, specs: [] },
    { n: '蛋挞', desc: '酥脆外皮，嫩滑内馅', p: 10, c: 4, specs: [] },
  ];

  for (const p of productData) {
    const existing = await prisma.product.findFirst({
      where: { brandId: brand.id, name: p.n },
    });
    if (existing) continue;

    const product = await prisma.product.create({
      data: {
        brandId: brand.id,
        categoryId: categoryRecords[p.c].id,
        name: p.n,
        description: p.desc,
        imageUrl: '/assets/products/default.png',
        basePrice: p.p,
        status: 1,
        sortOrder: 0,
      },
    });

    for (const specData of p.specs) {
      const spec = await prisma.productSpec.create({
        data: {
          productId: product.id,
          name: specData.name,
          isRequired: specData.isRequired,
          sortOrder: 0,
        },
      });

      for (const opt of specData.options) {
        await prisma.specOption.create({
          data: {
            specId: spec.id,
            name: opt.name,
            extraPrice: opt.extraPrice,
            isDefault: opt.isDefault,
          },
        });
      }
    }
  }

  // 7. 优惠券（8张）
  const couponData = [
    { brandId: brand.id, name: '新人专享满30减5', type: 3, threshold: 30, discountValue: 5, totalCount: 1000, startTime: new Date(), endTime: new Date('2027-12-31'), status: 1 },
    { brandId: brand.id, name: '满50减8', type: 1, threshold: 50, discountValue: 8, totalCount: 500, startTime: new Date(), endTime: new Date('2027-06-30'), status: 1 },
    { brandId: brand.id, name: '全场9折', type: 2, threshold: 0, discountValue: 0.9, totalCount: 200, startTime: new Date(), endTime: new Date('2027-03-31'), status: 1 },
    { brandId: brand.id, name: '下午茶满25减3', type: 1, threshold: 25, discountValue: 3, totalCount: 300, startTime: new Date(), endTime: new Date('2027-08-31'), status: 1 },
    { brandId: brand.id, name: '轻食满30减6', type: 1, threshold: 30, discountValue: 6, totalCount: 200, startTime: new Date(), endTime: new Date('2027-09-30'), status: 1 },
    { brandId: brand.id, name: '周末专享8.5折', type: 2, threshold: 0, discountValue: 0.85, totalCount: 100, startTime: new Date(), endTime: new Date('2027-06-30'), status: 1 },
    { brandId: brand.id, name: '生椰系列满2减4', type: 1, threshold: 40, discountValue: 4, totalCount: 150, startTime: new Date(), endTime: new Date('2027-04-30'), status: 1 },
    { brandId: brand.id, name: '会员日买一送一', type: 1, threshold: 20, discountValue: 10, totalCount: 50, startTime: new Date(), endTime: new Date('2027-12-31'), status: 1 },
  ];
  for (const coupon of couponData) {
    const existing = await prisma.coupon.findFirst({
      where: { brandId: coupon.brandId, name: coupon.name },
    });
    if (!existing) {
      await prisma.coupon.create({ data: coupon });
    }
  }

  // 8. 测试用户 + 钱包
  // 先清理旧的订单相关数据，避免重跑种子冲突
  const existingUser = await prisma.user.findUnique({
    where: { brandId_openid: { brandId: brand.id, openid: 'test_openid_001' } },
  });
  if (existingUser) {
    await prisma.payment.deleteMany({ where: { order: { userId: existingUser.id } } });
    await prisma.orderItem.deleteMany({ where: { order: { userId: existingUser.id } } });
    await prisma.order.deleteMany({ where: { userId: existingUser.id } });
  }

  const testUser = await prisma.user.upsert({
    where: { brandId_openid: { brandId: brand.id, openid: 'test_openid_001' } },
    update: {
      nickname: '测试用户',
      avatarUrl: '',
      phone: '13800138001',
    },
    create: {
      brandId: brand.id,
      nickname: '测试用户',
      avatarUrl: '',
      phone: '13800138001',
      openid: 'test_openid_001',
      unionid: 'test_union_001',
    },
  });

  const existingMember = await prisma.member.findUnique({ where: { userId: testUser.id } });
  if (!existingMember) {
    await prisma.member.create({
      data: {
        userId: testUser.id,
        levelId: BigInt(1),
        currentPoints: 350,
        totalSpent: 200,
        totalOrders: 3,
      },
    });
  }

  // 9. 创建测试订单（10条，不同状态）
  // 订单日期分布：今天 4 条、昨天 3 条、本月早些时候 3 条
  // 确保仪表盘的"今日/昨日/本月"统计始终有数据
  const store1 = storeRecords[0];
  const products = await prisma.product.findMany({ where: { brandId: brand.id }, take: 3 });
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // 生成分布在今天、昨天、本月早些时候的订单日期
  function orderDate(index: number): Date {
    if (index < 4) {
      // 今天：当前时间往前偏移 1~4 小时
      return new Date(todayStart.getTime() + (index + 1) * 3600000);
    } else if (index < 7) {
      // 昨天：分布在昨天 10:00 ~ 16:00
      return new Date(yesterdayStart.getTime() + (index - 4 + 10) * 3600000);
    } else {
      // 本月早些时候（5 号、10 号、15 号）
      const dayOffsets = [5, 10, 15];
      const day = Math.min(dayOffsets[index - 7], 28);
      return new Date(now.getFullYear(), now.getMonth(), day, 12, 0, 0);
    }
  }

  const orderStatuses = [
    { status: 1, payAmount: 24 },   // 待支付 — 今天
    { status: 2, payAmount: 18 },   // 制作中 — 今天
    { status: 3, payAmount: 22 },   // 待取餐 — 今天
    { status: 4, payAmount: 15 },   // 已完成 — 今天
    { status: 2, payAmount: 32 },   // 制作中 — 昨天
    { status: 4, payAmount: 20 },   // 已完成 — 昨天
    { status: 4, payAmount: 35 },   // 已完成 — 昨天
    { status: 5, payAmount: 26 },   // 已取消 — 本月早些
    { status: 4, payAmount: 28 },   // 已完成 — 本月早些
    { status: 1, payAmount: 40 },   // 待支付 — 本月早些
  ];
  for (let i = 0; i < orderStatuses.length; i++) {
    const s = orderStatuses[i];
    const prod = products[i % products.length];
    const createdAt = orderDate(i);
    const paidAt = s.status >= 2 ? new Date(createdAt.getTime() + 60000) : null;
    const order = await prisma.order.create({
      data: {
        userId: testUser.id,
        brandId: brand.id,
        storeId: store1.id,
        orderNo: `COF${Date.now()}${i.toString().padStart(3, '0')}`,
        status: s.status,
        orderType: i % 2 === 0 ? 1 : 2,
        totalAmount: s.payAmount,
        deliveryFee: i < 5 ? 0 : 3,
        payAmount: s.status === 1 ? 0 : s.payAmount + (i < 5 ? 0 : 3),
        remark: i % 3 === 0 ? '少冰少糖' : '',
        pickupCode: s.status >= 2 ? `A0${(i % 5) + 1}` : null,
        createdAt,
        paidAt,
      },
    });
    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        productId: prod.id,
        productName: prod.name,
        productImage: prod.imageUrl,
        quantity: 1 + (i % 3),
        unitPrice: s.payAmount,
        subtotal: s.payAmount,
        specsJson: {},
      },
    });

    // 已完成的订单给支付记录
    if (s.status >= 4) {
      await prisma.payment.create({
        data: {
          orderId: order.id,
          paymentNo: `PAY${Date.now()}${i.toString().padStart(3, '0')}`,
          paymentMethod: 'WECHAT',
          amount: order.payAmount,
          status: 1,
          paidAt: paidAt!,
        },
      });
    }
  }

  // 10. 后台管理员
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.adminUser.upsert({
    // @ts-ignore - Prisma compound unique generated name mismatch
    where: { brandId_username: { brandId: brand.id, username: 'admin' } },
    update: {},
    create: {
      brandId: brand.id,
      username: 'admin',
      password: hashedPassword,
      realName: '超级管理员',
      phone: '13800138000',
      status: 1,
    },
  });

  // 11. 角色
  const adminUser = await prisma.adminUser.findFirst({ where: { brandId: brand.id, username: 'admin' } });
  let role = await prisma.role.findFirst({ where: { code: 'super_admin' } });
  if (!role) {
    role = await prisma.role.create({
      data: { brandId: brand.id, name: '超级管理员', code: 'super_admin' },
    });
  }

  if (adminUser && role) {
    const exist = await prisma.adminRole.findFirst({ where: { adminUserId: adminUser.id, roleId: role.id } });
    if (!exist) {
      await prisma.adminRole.create({ data: { adminUserId: adminUser.id, roleId: role.id } });
    }
  }

  console.log('✅ Seed data created successfully!');
  console.log(`   Brand: CoffeeNow (id: ${brand.id})`);
  console.log(`   Stores: ${storeRecords.length}`);
  console.log(`   Categories: ${categories.length}`);
  console.log(`   Products: ${productData.length}`);
  console.log(`   Coupons: 8`);
  console.log(`   Orders: ${orderStatuses.length}`);
  console.log(`   Admin: admin / admin123`);
  console.log(`   Test User: 13800138001`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
