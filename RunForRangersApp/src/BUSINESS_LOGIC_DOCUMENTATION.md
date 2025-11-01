# Product Model Business Logic Documentation

## 🎯 **Business Rules Implemented**

### **1. Category-Type Relationship (One-to-Many)**
- ✅ **Rule**: One category can have many types
- ✅ **Rule**: Each type belongs to ONLY ONE category
- ✅ **Rule**: You cannot assign "Men's Clothing" type to "Crockery" category
- ✅ **Implementation**: When creating a category, you must assign initial types to it

### **2. Product-Type Relationship (Many-to-One)**
- ✅ **Rule**: A product belongs to ONE type
- ✅ **Rule**: Many types can have products
- ✅ **Implementation**: ProductTypeId is required when creating a product

### **3. Size Type System (NEW Entity)**
- ✅ **Rule**: Different sizing systems for different product categories
- ✅ **Examples**: 
  - "Clothing Sizes" (XS, S, M, L, XL)
  - "Shoe Sizes" (6, 7, 8, 9, 10, 11, 12)
  - "Pants Sizes" (28, 30, 32, 34, 36, 38)
- ✅ **Implementation**: When creating a size type, you must define the sizes for it

### **4. Product-Size Relationship (Many-to-Many via Size Type)**
- ✅ **Rule**: Product is assigned ONE size type
- ✅ **Rule**: Product can have MANY sizes from that size type
- ✅ **Rule**: Many products can share the same sizes
- ✅ **Implementation**: Bridge table `ProductSizeAssignment`

### **5. Product-Color Relationship (Many-to-Many)**
- ✅ **Rule**: Product can have MANY colors
- ✅ **Rule**: Many products can share the same colors
- ✅ **Implementation**: Bridge table `ProductColorAssignment`

## 📊 **Data Structure Overview**

```
ProductCategory (1) ─── (∞) ProductType (∞) ─── (1) Product
                                                      │
                                                      │ (1)
                                                      │
                                                      ▼
                                                 SizeType (1) ─── (∞) ProductSize
                                                      ▲
                                                      │ (∞)
                                                      │
                                            ProductSizeAssignment
                                                      │ (∞)
                                                      │
                                                      ▼ (1)
                                                   Product (1) ─── (∞) ProductColorAssignment ─── (∞) ProductColor
```

## 🔧 **Key API Endpoints Needed**

### **Category Management**
- `POST /api/categories` - Create category with initial types
- `GET /api/categories` - Get all categories
- `GET /api/categories/{id}/types` - Get types for a specific category

### **Type Management**
- `POST /api/types` - Create individual type (must specify category)
- `GET /api/types` - Get all types
- `GET /api/types/by-category/{categoryId}` - Get types by category

### **Size Type Management**
- `POST /api/size-types` - Create size type with initial sizes
- `GET /api/size-types` - Get all size types
- `GET /api/size-types/{id}/sizes` - Get sizes for a specific size type

### **Product Management**
- `POST /api/products` - Create product (includes size and color assignments)
- `PUT /api/products/{id}` - Update product
- `GET /api/products/{id}` - Get product with details
- `POST /api/products/{id}/assign-sizes` - Assign additional sizes
- `POST /api/products/{id}/assign-colors` - Assign additional colors

## 🎨 **Frontend Workflow**

### **Creating a Product**
1. User selects **Category** → Frontend loads **Types** for that category
2. User selects **Type** → Frontend loads **Size Types**
3. User selects **Size Type** → Frontend loads **Sizes** for that size type
4. User selects multiple **Sizes** from the size type
5. User selects multiple **Colors** from global color list
6. Submit creates product with all assignments

### **Example Flow: Creating a T-Shirt**
1. Select Category: "Clothing"
2. Select Type: "Men's T-Shirts" (only shows types under Clothing)
3. Select Size Type: "Clothing Sizes"
4. Select Sizes: [S, M, L, XL] (only shows sizes under Clothing Sizes)
5. Select Colors: [Black, White, Navy]
6. Create product with 4 sizes × 3 colors = 12 possible combinations

## 🛡️ **Data Validation Rules**

### **Backend Validation**
- ✅ Category must have at least one type when created
- ✅ Type must belong to a valid category
- ✅ Size Type must have at least one size when created
- ✅ Size must belong to a valid size type
- ✅ Product must have valid type and size type
- ✅ Product must have at least one size and one color assigned

### **Frontend Validation**
- ✅ Dropdown cascading (type depends on category, sizes depend on size type)
- ✅ Multi-select validation (at least one size, at least one color)
- ✅ Form validation with proper error messages

## 📝 **Migration Strategy**

### **If you have existing data:**
1. Create Size Types (e.g., "Clothing Sizes", "Shoe Sizes")
2. Migrate existing sizes to appropriate size types
3. Update existing products to reference size types
4. Migrate size assignments to new bridge table
5. Update API endpoints to use new structure

### **For new implementation:**
1. Use the new models directly
2. Seed initial data:
   - Categories with types
   - Size types with sizes
   - Global colors
3. Build frontend with proper cascading dropdowns

## 🚀 **Benefits of This Structure**

1. **Clear Business Logic**: Reflects real-world relationships
2. **Scalable**: Easy to add new categories, types, and size systems
3. **Flexible**: Supports complex product variations
4. **Maintainable**: Clean separation of concerns
5. **User-Friendly**: Intuitive workflow for product creation
6. **Swagger-Friendly**: Simple DTOs without circular references

This structure properly implements your business requirements while maintaining clean, maintainable code that will work seamlessly with Swagger and your Angular frontend.
