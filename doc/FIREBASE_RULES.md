# Hanout Price - Firebase Security Rules

## 安全规则概述

本项目包含完整的Firebase安全规则配置，确保数据安全和访问控制。

## 文件说明

### 1. `firestore.rules`
Firestore数据库安全规则，包含以下保护措施：

#### 访问控制原则
- **公开读取**：产品、价格记录、商店信息对所有人可见
- **认证写入**：只有认证用户可以创建和修改数据
- **所有权验证**：用户只能修改自己创建的数据

#### 数据验证
- **价格验证**：确保价格是正数且在合理范围内(0-10000 MAD)
- **产品数据验证**：产品名称、类别、条形码格式验证
- **位置验证**：确保包含有效的经纬度信息

#### 集合规则
- `users/`：用户可读写自己的资料
- `products/`：创建者可修改自己的产品
- `priceRecords/`：报告者可修改自己的价格记录
- `stores/`：添加者可修改自己的商店信息
- `contributions/`：贡献记录不可修改
- `leaderboard/`：仅Cloud Functions可写入

### 2. `storage.rules`
Firebase存储安全规则：

#### 文件访问控制
- **公开读取**：产品图片、商店图片、头像对所有人可见
- **私有写入**：用户只能上传到自己的文件夹
- **文件验证**：限制文件类型为图片，大小不超过5MB

#### 文件夹结构
- `products/{userId}/{imageId}` - 产品图片
- `stores/{userId}/{imageId}` - 商店图片  
- `avatars/{userId}/{imageId}` - 用户头像

### 3. `firestore.indexes.json`
数据库索引配置，优化查询性能：

#### 索引策略
- **产品查询**：按产品ID和时间戳排序
- **条形码查询**：按条形码和时间戳排序
- **位置查询**：按位置和时间戳排序
- **商店查询**：按商店名称和时间戳排序
- **用户排行**：按积分和创建时间排序
- **分类查询**：按类别和名称排序

## 部署安全规则

### 使用Firebase CLI
```bash
# 部署Firestore规则
firebase deploy --only firestore:rules

# 部署Storage规则
firebase deploy --only storage

# 部署索引
firebase deploy --only firestore:indexes
```

### 使用Firebase Console
1. 打开Firebase Console
2. 选择项目 (studio-9692019390-ae379)
3. 导航到Firestore Database > Rules
4. 复制`firestore.rules`内容
5. 点击"Publish"

## 安全最佳实践

### 1. App Check集成
```javascript
// 在客户端初始化App Check
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider('your-recaptcha-site-key'),
  isTokenAutoRefreshEnabled: true
});
```

### 2. 数据验证
- 所有客户端数据都需验证
- 使用安全规则进行服务器端验证
- 实施额外的Cloud Functions验证

### 3. 访问控制
- 遵循最小权限原则
- 定期审查安全规则
- 监控异常访问模式

## 测试安全规则

### 本地测试
```bash
# 安装Firebase模拟器
firebase setup:emulators:firestore

# 启动模拟器
firebase emulators:start

# 运行测试
npm test
```

### 规则测试示例
```javascript
// firebase.rules.test.js
const firebase = require('@firebase/rules-unit-testing');
const admin = require('firebase-admin');

// 测试用例示例
test('允许认证用户创建价格记录', async () => {
  const db = firebase.initializeTestApp({
    projectId: 'test-project',
    auth: { uid: 'user123' }
  }).firestore();
  
  await firebase.assertSucceeds(
    db.collection('priceRecords').add({
      price: 10.5,
      productId: 'product123',
      storeName: 'Test Store',
      reportedBy: 'user123',
      location: { lat: 33.8, lng: -5.5, address: 'Test Address' }
    })
  );
});
```

## 监控和日志

### Firestore监控
```javascript
// 监控规则执行
import { getAnalytics } from 'firebase/analytics';

const analytics = getAnalytics(app);
```

### 错误处理
```javascript
// 处理权限错误
try {
  await db.collection('priceRecords').add(data);
} catch (error) {
  if (error.code === 'permission-denied') {
    console.error('权限被拒绝:', error.message);
  }
}
```

## 常见问题

### Q: 如何允许匿名用户读取数据？
A: 在规则中使用 `allow read: if true;` 但保持写入需要认证。

### Q: 如何限制数据大小？
A: 在规则中添加大小检查：
```javascript
allow create: if request.resource.data.keys().size() <= 10;
```

### Q: 如何实现软删除？
A: 添加 `deleted` 字段而不是真正删除：
```javascript
allow update: if isAuthenticated() && 
               resource.data.userId == request.auth.uid &&
               request.resource.data.deleted == true;
```

## 联系方式

如有安全相关问题，请联系开发团队或查看Firebase文档。