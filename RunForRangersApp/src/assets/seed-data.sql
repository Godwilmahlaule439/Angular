-- Seed Data for RunForRangers Product System
-- Execute this SQL script in your database to populate initial test data
-- IMPORTANT: Execute each section separately and check for errors

-- ====================================================================
-- CLEAR EXISTING DATA (Optional - comment out if you want to keep existing data)
-- ====================================================================
/*
DELETE FROM ProductColorAssignments;
DELETE FROM ProductSizeAssignments;
DELETE FROM Products;
DELETE FROM ProductSizes;
DELETE FROM ProductColors;
DELETE FROM ProductTypes;
DELETE FROM SizeTypes;
DELETE FROM ProductCategories;
*/

-- ====================================================================
-- PRODUCT CATEGORIES
-- ====================================================================
INSERT INTO ProductCategories (CategoryName, IsActive, CreatedDate) VALUES
('Running Shoes', 1, GETDATE()),
('Running Apparel', 1, GETDATE()),
('Accessories', 1, GETDATE()),
('Nutrition', 1, GETDATE()),
('Electronics', 1, GETDATE());

-- ====================================================================
-- SIZE TYPES (Different sizing systems)
-- ====================================================================
INSERT INTO SizeTypes (SizeTypeName, SizeTypeDescription, IsActive, CreatedDate) VALUES
('Shoe Sizes', 'Standard UK/US shoe sizing system for footwear products', 1, GETDATE()),
('Clothing Sizes', 'Standard clothing sizes from XS to XXL for apparel products', 1, GETDATE()),
('Accessory Sizes', 'General sizing for accessories like belts, caps, and gear', 1, GETDATE()),
('Universal Sizes', 'One-size-fits-all or standard sizing for universal products', 1, GETDATE());

-- ====================================================================
-- PRODUCT TYPES (Assigned to Categories)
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

-- ====================================================================
-- PRODUCT SIZES (Assigned to Size Types)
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

-- ====================================================================
-- PRODUCT COLORS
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

-- ====================================================================
-- SAMPLE PRODUCTS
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

-- ====================================================================
-- SAMPLE PRODUCT SIZE ASSIGNMENTS
-- ====================================================================
-- Assign shoe sizes to running shoes
INSERT INTO ProductSizeAssignments (ProductId, ProductSizeId, IsActive, CreatedDate) VALUES
-- Nike Pegasus (Product 1) - Shoe sizes
(1, 1, 1, GETDATE()), (1, 2, 1, GETDATE()), (1, 3, 1, GETDATE()), (1, 4, 1, GETDATE()), (1, 5, 1, GETDATE()), (1, 6, 1, GETDATE()), (1, 7, 1, GETDATE()),
-- Adidas Ultraboost (Product 2) - Shoe sizes  
(2, 1, 1, GETDATE()), (2, 2, 1, GETDATE()), (2, 3, 1, GETDATE()), (2, 4, 1, GETDATE()), (2, 5, 1, GETDATE()), (2, 6, 1, GETDATE()), (2, 7, 1, GETDATE()),
-- Salomon Speedcross (Product 3) - Shoe sizes
(3, 1, 1, GETDATE()), (3, 2, 1, GETDATE()), (3, 3, 1, GETDATE()), (3, 4, 1, GETDATE()), (3, 5, 1, GETDATE()), (3, 6, 1, GETDATE()), (3, 7, 1, GETDATE());

-- Assign clothing sizes to apparel
INSERT INTO ProductSizeAssignments (ProductId, ProductSizeId, IsActive, CreatedDate) VALUES
-- Nike Dri-FIT Shirt (Product 4) - Clothing sizes
(4, 8, 1, GETDATE()), (4, 9, 1, GETDATE()), (4, 10, 1, GETDATE()), (4, 11, 1, GETDATE()), (4, 12, 1, GETDATE()), (4, 13, 1, GETDATE()),
-- Adidas Own The Run (Product 5) - Clothing sizes
(5, 8, 1, GETDATE()), (5, 9, 1, GETDATE()), (5, 10, 1, GETDATE()), (5, 11, 1, GETDATE()), (5, 12, 1, GETDATE()), (5, 13, 1, GETDATE()),
-- Nike Flex Stride Shorts (Product 6) - Clothing sizes
(6, 8, 1, GETDATE()), (6, 9, 1, GETDATE()), (6, 10, 1, GETDATE()), (6, 11, 1, GETDATE()), (6, 12, 1, GETDATE()), (6, 13, 1, GETDATE());

-- Assign universal size to electronics and nutrition
INSERT INTO ProductSizeAssignments (ProductId, ProductSizeId, IsActive, CreatedDate) VALUES
-- Garmin Forerunner (Product 7) - Universal size
(7, 17, 1, GETDATE()),
-- GU Energy Gel (Product 8) - Universal size
(8, 17, 1, GETDATE());

-- ====================================================================
-- SAMPLE PRODUCT COLOR ASSIGNMENTS
-- ====================================================================
-- Assign colors to products
INSERT INTO ProductColorAssignments (ProductId, ProductColorId, IsActive, CreatedDate) VALUES
-- Nike Pegasus - Black, White, Blue
(1, 1, 1, GETDATE()), (1, 2, 1, GETDATE()), (1, 4, 1, GETDATE()),
-- Adidas Ultraboost - White, Black, Gray
(2, 2, 1, GETDATE()), (2, 1, 1, GETDATE()), (2, 10, 1, GETDATE()),
-- Salomon Speedcross - Black, Red, Blue
(3, 1, 1, GETDATE()), (3, 3, 1, GETDATE()), (3, 4, 1, GETDATE()),
-- Nike Dri-FIT Shirt - Black, White, Red, Blue
(4, 1, 1, GETDATE()), (4, 2, 1, GETDATE()), (4, 3, 1, GETDATE()), (4, 4, 1, GETDATE()),
-- Adidas Own The Run - Blue, Green, Yellow
(5, 4, 1, GETDATE()), (5, 5, 1, GETDATE()), (5, 6, 1, GETDATE()),
-- Nike Flex Stride - Black, Navy, Gray
(6, 1, 1, GETDATE()), (6, 11, 1, GETDATE()), (6, 10, 1, GETDATE()),
-- Garmin Forerunner - Black, White
(7, 1, 1, GETDATE()), (7, 2, 1, GETDATE()),
-- GU Energy Gel - Multiple flavors represented as colors
(8, 3, 1, GETDATE()), (8, 5, 1, GETDATE()), (8, 6, 1, GETDATE()), (8, 7, 1, GETDATE());

-- ====================================================================
-- VERIFICATION QUERIES (Run these to verify data)
-- ====================================================================
/*
-- Check categories and their types
SELECT c.CategoryName, t.TypeName 
FROM ProductCategories c
LEFT JOIN ProductTypes t ON c.ProductCategoryId = t.ProductCategoryId
WHERE c.IsActive = 1 AND t.IsActive = 1
ORDER BY c.CategoryName, t.TypeName;

-- Check size types and their sizes
SELECT st.SizeTypeName, s.SizeName
FROM SizeTypes st
LEFT JOIN ProductSizes s ON st.SizeTypeId = s.SizeTypeId
WHERE st.IsActive = 1 AND s.IsActive = 1
ORDER BY st.SizeTypeName, s.SizeName;

-- Check products with their categories and types
SELECT p.ProductName, c.CategoryName, t.TypeName, p.Price
FROM Products p
JOIN ProductTypes t ON p.ProductTypeId = t.ProductTypeId
JOIN ProductCategories c ON t.ProductCategoryId = c.ProductCategoryId
WHERE p.IsActive = 1
ORDER BY c.CategoryName, t.TypeName, p.ProductName;
*/
