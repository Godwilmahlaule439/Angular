-- STEP-BY-STEP SEED DATA EXECUTION
-- Execute each step separately to avoid foreign key constraint issues

-- ====================================================================
-- STEP 1: INSERT PRODUCT CATEGORIES
-- ====================================================================
INSERT INTO ProductCategories (CategoryName, IsActive, CreatedDate) VALUES
('Running Shoes', 1, GETDATE()),
('Running Apparel', 1, GETDATE()),
('Accessories', 1, GETDATE()),
('Nutrition', 1, GETDATE()),
('Electronics', 1, GETDATE());

-- Verify: SELECT * FROM ProductCategories;

-- ====================================================================
-- STEP 2: INSERT SIZE TYPES
-- ====================================================================
INSERT INTO SizeTypes (SizeTypeName, SizeTypeDescription, IsActive, CreatedDate) VALUES
('Shoe Sizes', 'Standard UK/US shoe sizing system for footwear products', 1, GETDATE()),
('Clothing Sizes', 'Standard clothing sizes from XS to XXL for apparel products', 1, GETDATE()),
('Accessory Sizes', 'General sizing for accessories like belts, caps, and gear', 1, GETDATE()),
('Universal Sizes', 'One-size-fits-all or standard sizing for universal products', 1, GETDATE());

-- Verify: SELECT * FROM SizeTypes;

-- ====================================================================
-- STEP 3: INSERT PRODUCT TYPES (After Categories exist)
-- ====================================================================
-- Running Shoes Types (Category 1)
INSERT INTO ProductTypes (TypeName, TypeDescription, ProductCategoryId, IsActive, CreatedDate) VALUES
('Road Running Shoes', 'Shoes designed for running on roads and pavements', 1, 1, GETDATE()),
('Trail Running Shoes', 'Shoes designed for off-road and trail running', 1, 1, GETDATE()),
('Racing Flats', 'Lightweight shoes for racing and speed work', 1, 1, GETDATE()),
('Cross Training Shoes', 'Versatile shoes for cross-training and gym workouts', 1, 1, GETDATE());

-- Running Apparel Types (Category 2)
INSERT INTO ProductTypes (TypeName, TypeDescription, ProductCategoryId, IsActive, CreatedDate) VALUES
('Running Shirts', 'Moisture-wicking shirts for running and training', 2, 1, GETDATE()),
('Running Shorts', 'Lightweight shorts designed for running comfort', 2, 1, GETDATE()),
('Running Tights', 'Compression tights for running and training', 2, 1, GETDATE()),
('Running Jackets', 'Weather-resistant jackets for outdoor running', 2, 1, GETDATE()),
('Running Socks', 'Specialized socks for running comfort and blister prevention', 2, 1, GETDATE());

-- Accessories Types (Category 3)
INSERT INTO ProductTypes (TypeName, TypeDescription, ProductCategoryId, IsActive, CreatedDate) VALUES
('Running Belts', 'Belts for carrying essentials while running', 3, 1, GETDATE()),
('Hydration Packs', 'Packs and bottles for hydration during runs', 3, 1, GETDATE()),
('Running Caps', 'Caps and hats for sun protection while running', 3, 1, GETDATE()),
('Running Gloves', 'Gloves for hand protection in cold weather running', 3, 1, GETDATE());

-- Nutrition Types (Category 4)
INSERT INTO ProductTypes (TypeName, TypeDescription, ProductCategoryId, IsActive, CreatedDate) VALUES
('Energy Gels', 'Quick-energy gels for endurance running', 4, 1, GETDATE()),
('Sports Drinks', 'Electrolyte drinks for hydration and energy', 4, 1, GETDATE()),
('Protein Bars', 'Protein bars for post-workout recovery', 4, 1, GETDATE()),
('Electrolytes', 'Electrolyte supplements for hydration balance', 4, 1, GETDATE());

-- Electronics Types (Category 5)
INSERT INTO ProductTypes (TypeName, TypeDescription, ProductCategoryId, IsActive, CreatedDate) VALUES
('GPS Watches', 'GPS-enabled watches for tracking runs and performance', 5, 1, GETDATE()),
('Heart Rate Monitors', 'Devices for monitoring heart rate during exercise', 5, 1, GETDATE()),
('Running Lights', 'Safety lights for low-light running conditions', 5, 1, GETDATE()),
('Fitness Trackers', 'Wearable devices for tracking daily activity and runs', 5, 1, GETDATE());

-- Verify: SELECT pt.*, pc.CategoryName FROM ProductTypes pt JOIN ProductCategories pc ON pt.ProductCategoryId = pc.ProductCategoryId;

-- ====================================================================
-- STEP 4: INSERT PRODUCT SIZES (After Size Types exist)
-- ====================================================================
-- Shoe Sizes (Size Type 1)
INSERT INTO ProductSizes (SizeName, SizeDescription, SizeTypeId, IsActive, CreatedDate) VALUES
('UK 6 / US 7', 'UK Size 6, US Size 7', 1, 1, GETDATE()),
('UK 7 / US 8', 'UK Size 7, US Size 8', 1, 1, GETDATE()),
('UK 8 / US 9', 'UK Size 8, US Size 9', 1, 1, GETDATE()),
('UK 9 / US 10', 'UK Size 9, US Size 10', 1, 1, GETDATE()),
('UK 10 / US 11', 'UK Size 10, US Size 11', 1, 1, GETDATE()),
('UK 11 / US 12', 'UK Size 11, US Size 12', 1, 1, GETDATE()),
('UK 12 / US 13', 'UK Size 12, US Size 13', 1, 1, GETDATE());

-- Clothing Sizes (Size Type 2)
INSERT INTO ProductSizes (SizeName, SizeDescription, SizeTypeId, IsActive, CreatedDate) VALUES
('XS', 'Extra Small', 2, 1, GETDATE()),
('S', 'Small', 2, 1, GETDATE()),
('M', 'Medium', 2, 1, GETDATE()),
('L', 'Large', 2, 1, GETDATE()),
('XL', 'Extra Large', 2, 1, GETDATE()),
('XXL', 'Double Extra Large', 2, 1, GETDATE());

-- Accessory Sizes (Size Type 3)
INSERT INTO ProductSizes (SizeName, SizeDescription, SizeTypeId, IsActive, CreatedDate) VALUES
('Small', 'Small size for accessories', 3, 1, GETDATE()),
('Medium', 'Medium size for accessories', 3, 1, GETDATE()),
('Large', 'Large size for accessories', 3, 1, GETDATE()),
('Adjustable', 'Adjustable/One size fits most', 3, 1, GETDATE());

-- Universal Sizes (Size Type 4)
INSERT INTO ProductSizes (SizeName, SizeDescription, SizeTypeId, IsActive, CreatedDate) VALUES
('One Size', 'One size fits all', 4, 1, GETDATE()),
('Standard', 'Standard universal size', 4, 1, GETDATE());

-- Verify: SELECT ps.*, st.SizeTypeName FROM ProductSizes ps JOIN SizeTypes st ON ps.SizeTypeId = st.SizeTypeId;

-- ====================================================================
-- STEP 5: INSERT PRODUCT COLORS
-- ====================================================================
INSERT INTO ProductColors (ColorName, ColorCode, IsActive, CreatedDate) VALUES
('Black', '#000000', 1, GETDATE()),
('White', '#FFFFFF', 1, GETDATE()),
('Red', '#FF0000', 1, GETDATE()),
('Blue', '#0000FF', 1, GETDATE()),
('Green', '#008000', 1, GETDATE()),
('Yellow', '#FFFF00', 1, GETDATE()),
('Orange', '#FFA500', 1, GETDATE()),
('Purple', '#800080', 1, GETDATE()),
('Pink', '#FFC0CB', 1, GETDATE()),
('Gray', '#808080', 1, GETDATE()),
('Navy', '#000080', 1, GETDATE()),
('Lime', '#00FF00', 1, GETDATE());

-- Verify: SELECT * FROM ProductColors;

-- ====================================================================
-- STEP 6: INSERT PRODUCTS (After Types and Size Types exist)
-- ====================================================================
-- Road Running Shoes (with SizeTypeId for Shoe Sizes)
INSERT INTO Products (ProductName, ProductDescription, Price, ProductTypeId, SizeTypeId, ProductImage, IsActive, CreatedDate) VALUES
('Nike Air Zoom Pegasus 40', 'Responsive cushioning in the Pegasus provides an energized ride for everyday road running.', 1899.99, 1, 1, 'nike-pegasus-40.jpg', 1, GETDATE()),
('Adidas Ultraboost 23', 'Energy-returning cushioning and adaptive fit for long-distance comfort.', 2299.99, 1, 1, 'adidas-ultraboost-23.jpg', 1, GETDATE());

-- Trail Running Shoes (with SizeTypeId for Shoe Sizes)
INSERT INTO Products (ProductName, ProductDescription, Price, ProductTypeId, SizeTypeId, ProductImage, IsActive, CreatedDate) VALUES
('Salomon Speedcross 5', 'Aggressive grip and precise foothold for technical trail running.', 1999.99, 2, 1, 'salomon-speedcross-5.jpg', 1, GETDATE());

-- Running Shirts (with SizeTypeId for Clothing Sizes)
INSERT INTO Products (ProductName, ProductDescription, Price, ProductTypeId, SizeTypeId, ProductImage, IsActive, CreatedDate) VALUES
('Nike Dri-FIT Running Shirt', 'Moisture-wicking fabric keeps you cool and dry during your run.', 599.99, 5, 2, 'nike-dri-fit-shirt.jpg', 1, GETDATE()),
('Adidas Own The Run Tee', 'Lightweight and breathable running t-shirt with reflective details.', 449.99, 5, 2, 'adidas-own-the-run.jpg', 1, GETDATE());

-- Running Shorts (with SizeTypeId for Clothing Sizes)
INSERT INTO Products (ProductName, ProductDescription, Price, ProductTypeId, SizeTypeId, ProductImage, IsActive, CreatedDate) VALUES
('Nike Flex Stride Shorts 5"', 'Stretchy shorts with built-in brief and side pockets.', 749.99, 6, 2, 'nike-flex-stride.jpg', 1, GETDATE());

-- GPS Watches (with SizeTypeId for Universal Sizes)
INSERT INTO Products (ProductName, ProductDescription, Price, ProductTypeId, SizeTypeId, ProductImage, IsActive, CreatedDate) VALUES
('Garmin Forerunner 255', 'Advanced GPS running watch with training metrics and recovery insights.', 4999.99, 17, 4, 'garmin-forerunner-255.jpg', 1, GETDATE());

-- Energy Gels (with SizeTypeId for Universal Sizes)
INSERT INTO Products (ProductName, ProductDescription, Price, ProductTypeId, SizeTypeId, ProductImage, IsActive, CreatedDate) VALUES
('GU Energy Gel Variety Pack', 'Fast-acting carbohydrates for sustained energy during long runs.', 299.99, 13, 4, 'gu-energy-gel.jpg', 1, GETDATE());

-- Verify: SELECT p.*, pt.TypeName, st.SizeTypeName FROM Products p JOIN ProductTypes pt ON p.ProductTypeId = pt.ProductTypeId JOIN SizeTypes st ON p.SizeTypeId = st.SizeTypeId;
