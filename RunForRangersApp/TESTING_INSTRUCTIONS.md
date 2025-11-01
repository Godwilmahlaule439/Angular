# Testing Instructions for Updated Product System

## 🚨 IMPORTANT: Database Setup First

### Execute the seed data STEP BY STEP:
1. Open your SQL Server Management Studio or database tool
2. Connect to your database
3. **USE THIS FILE**: `src/assets/seed-data-step-by-step.sql`
4. **Execute each step separately** - Do NOT run the entire script at once!

#### Step-by-Step Execution:
```sql
-- 1. First, execute only STEP 1 (Product Categories)
INSERT INTO ProductCategories (CategoryName, IsActive, CreatedDate) VALUES...

-- 2. Verify: SELECT * FROM ProductCategories;
-- You should see 5 categories

-- 3. Execute STEP 2 (Size Types)
INSERT INTO SizeTypes (SizeTypeName, SizeTypeDescription, IsActive, CreatedDate) VALUES...

-- 4. Verify: SELECT * FROM SizeTypes;
-- You should see 4 size types

-- 5. Execute STEP 3 (Product Types)
INSERT INTO ProductTypes (TypeName, TypeDescription, ProductCategoryId, IsActive, CreatedDate) VALUES...

-- 6. Verify: SELECT pt.*, pc.CategoryName FROM ProductTypes pt JOIN ProductCategories pc ON pt.ProductCategoryId = pc.ProductCategoryId;
-- You should see 18 types with their categories

-- 7. Execute STEP 4 (Product Sizes)
INSERT INTO ProductSizes (SizeName, SizeDescription, SizeTypeId, IsActive, CreatedDate) VALUES...

-- 8. Verify: SELECT ps.*, st.SizeTypeName FROM ProductSizes ps JOIN SizeTypes st ON ps.SizeTypeId = st.SizeTypeId;
-- You should see sizes grouped by size type

-- 9. Execute STEP 5 (Product Colors)
-- 10. Execute STEP 6 (Products)
```

## 🔧 Fixed Issues in Frontend

### Recent Changes Made:
1. **Fixed cascading dropdowns** - Now uses backend APIs instead of client-side filtering
2. **Enhanced create-product component** - Proper API calls for type/size filtering
3. **Updated create-type component** - Category dropdown required
4. **Updated manage-sizes component** - Size type dropdown required

### Key Backend API Calls Now Used:
- `GetTypesByCategory(categoryId)` - Gets types for selected category
- `GetSizesBySizeType(sizeTypeId)` - Gets sizes for selected size type
- Both return DTOs with proper structure

## 2. Testing the Application

### Step 1: Verify Backend APIs Work
**Open browser console and test these APIs manually:**

1. **Test Categories:** `http://localhost:7158/api/Product/GetProductCategories`
2. **Test Size Types:** `http://localhost:7158/api/Product/GetSizeTypes`
3. **Test Types by Category:** `http://localhost:7158/api/Product/GetTypesByCategory/1`
4. **Test Sizes by Size Type:** `http://localhost:7158/api/Product/GetSizesBySizeType/1`

**Expected Results:**
- Categories: Should return 5 categories
- Size Types: Should return 4 size types  
- Types by Category: Should return types for Running Shoes category
- Sizes by Size Type: Should return shoe sizes

### Step 2: Test Size Type Management
1. Navigate to "Manage Size Types" (if navigation exists) or access directly
2. Create a new size type (e.g., "Custom Sizes")
3. Verify it appears in the list
4. **Check:** This size type should now appear in dropdowns

### Step 3: Test Size Management with Size Types
1. Go to "Manage Sizes"
2. **CRITICAL TEST:** Select a size type from dropdown
3. You should see the size type dropdown populated with data from Step 1
4. Create a new size and assign it to a size type
5. **Check console for errors** - look for 400/500 API errors

### Step 4: Test Type Management with Categories  
1. Go to "Create Type" (from manage-types or create-type component)
2. **CRITICAL TEST:** The category dropdown should be populated
3. Select a category and create a new type
4. **Check console for errors** - API should be called successfully

### Step 5: Test Product Creation (Full Cascading)
1. Go to "Create Product"
2. **Step-by-step test:**
   - Select a category → Types dropdown should populate
   - Select a type → Continue
   - Select a size type → Sizes dropdown should populate  
   - Select sizes and complete form
3. **Console debugging:** Check for API calls being made

## 🐛 Debugging Common Issues

### If Category → Type dropdown doesn't work:
1. **Check browser console** for API errors
2. **Verify backend** returns data: `GET /api/Product/GetTypesByCategory/{categoryId}`
3. **Expected response format:**
```json
{
  "types": [
    { "productTypeId": 1, "typeName": "Road Running Shoes", "productCategoryId": 1 }
  ]
}
```

### If Size Type → Sizes dropdown doesn't work:
1. **Check browser console** for API errors  
2. **Verify backend** returns data: `GET /api/Product/GetSizesBySizeType/{sizeTypeId}`
3. **Expected response format:**
```json
{
  "sizes": [
    { "productSizeId": 1, "sizeName": "UK 6 / US 7", "sizeTypeId": 1 }
  ]
}
```

### If Create Type/Size fails:
1. **Check request payload** in browser network tab
2. **Verify backend accepts** the DTO structure
3. **Common issue:** Missing required fields (CreatedDate, IsActive)

## 🔍 Debug Console Commands

Open browser console and run these to test:

```javascript
// Test if service methods exist
console.log(window.angular?.getComponent?.($0)?.productService);

// Test category API
fetch('http://localhost:7158/api/Product/GetProductCategories')
  .then(r => r.json())
  .then(console.log);

// Test types by category API  
fetch('http://localhost:7158/api/Product/GetTypesByCategory/1')
  .then(r => r.json())
  .then(console.log);

// Test sizes by size type API
fetch('http://localhost:7158/api/Product/GetSizesBySizeType/1')
  .then(r => r.json())
  .then(console.log);
```

## 3. Business Logic Verification

### Category → Type Relationship:
- Each product type must belong to a category
- When creating a type, category selection is required
- Products get their category through their type

### Size Type → Size Relationship:
- Each size must belong to a size type
- When creating a size, size type selection is required
- Products can have sizes from specific size types

### Cascading Dropdowns:
- Category selection filters available types
- Size type selection filters available sizes
- This ensures business rule compliance

## 4. Troubleshooting

### If dropdowns are empty:
1. Check browser console for API errors
2. Verify database has seed data
3. Check backend API endpoints are responding
4. Verify API URLs in product.service.ts match your backend

### If creation fails:
1. Check backend API is running
2. Verify backend models match the new business logic
3. Check browser network tab for API call details
4. Verify backend endpoints accept the new DTOs

### If relationships don't work:
1. Verify foreign key relationships in database
2. Check that backend returns related data correctly
3. Verify frontend interfaces match backend models

## 5. Next Steps

After confirming basic functionality:
1. Add navigation links to new manage-size-types component
2. Enhance UI/UX for better user experience
3. Add validation messages for business rules
4. Consider adding batch operations for efficiency
5. Add search/filter functionality to management pages

## 6. Key Files Modified

### Frontend:
- `product.service.ts` - Enhanced with business logic methods
- `create-type.component.ts/.html` - Added category dropdown
- `manage-sizes.component.ts/.html` - Added size type dropdown
- `manage-size-types.component.*` - New component for size type management
- Various other components updated for property name consistency

### Database:
- `seed-data.sql` - Comprehensive test data following business rules

The system now properly enforces the business logic where:
- Categories contain Types
- Size Types contain Sizes
- Products are associated with Types (which determines their Category)
- Products can have Sizes from specific Size Types
