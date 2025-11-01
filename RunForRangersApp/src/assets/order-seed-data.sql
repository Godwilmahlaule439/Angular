-- ====================================================================
-- ORDER SEED DATA SCRIPT
-- Run this script to populate the database with sample order data
-- ====================================================================

-- IMPORTANT: Execute this script AFTER the product seed data has been loaded
-- This script assumes products, categories, sizes, colors, etc. already exist

-- ====================================================================
-- STEP 1: INSERT LOCATION DATA (Countries, Provinces, Cities)
-- ====================================================================

-- Countries
INSERT INTO Countries (CountryName) VALUES
('South Africa'),
('United Kingdom'),
('United States');

-- Provinces (for South Africa - Country ID 1)
INSERT INTO Provinces (ProvinceName, CountryId) VALUES
('Gauteng', 1),
('Western Cape', 1),
('KwaZulu-Natal', 1),
('Eastern Cape', 1),
('Free State', 1),
('Limpopo', 1),
('Mpumalanga', 1),
('North West', 1),
('Northern Cape', 1);

-- Cities (sample cities for major provinces)
-- Gauteng cities (Province ID 1)
INSERT INTO Cities (CityName, ProvinceID) VALUES
('Johannesburg', 1),
('Pretoria', 1),
('Sandton', 1),
('Roodepoort', 1),
('Germiston', 1);

-- Western Cape cities (Province ID 2)
INSERT INTO Cities (CityName, ProvinceID) VALUES
('Cape Town', 2),
('Stellenbosch', 2),
('Paarl', 2),
('George', 2),
('Mossel Bay', 2);

-- KwaZulu-Natal cities (Province ID 3)
INSERT INTO Cities (CityName, ProvinceID) VALUES
('Durban', 3),
('Pietermaritzburg', 3),
('Newcastle', 3),
('Richards Bay', 3),
('Ladysmith', 3);

-- ====================================================================
-- STEP 2: INSERT USER DATA
-- ====================================================================

INSERT INTO Users (FirstName, LastName, Email, PhoneNumber, IsActive, CreatedDate) VALUES
('John', 'Doe', 'john.doe@email.com', '+27123456789', 1, GETDATE()),
('Jane', 'Smith', 'jane.smith@email.com', '+27987654321', 1, GETDATE()),
('Mike', 'Johnson', 'mike.johnson@email.com', '+27555123456', 1, GETDATE()),
('Sarah', 'Williams', 'sarah.williams@email.com', '+27444987654', 1, GETDATE()),
('David', 'Brown', 'david.brown@email.com', '+27333456789', 1, GETDATE()),
('Lisa', 'Davis', 'lisa.davis@email.com', '+27222987654', 1, GETDATE()),
('Tom', 'Wilson', 'tom.wilson@email.com', '+27111123456', 1, GETDATE()),
('Emma', 'Taylor', 'emma.taylor@email.com', '+27666654321', 1, GETDATE());

-- ====================================================================
-- STEP 3: INSERT DELIVERY ADDRESSES
-- ====================================================================

INSERT INTO DeliveryAddresses (StreetAddress, Suburb, PostalCode, ProvinceId, CountryId, CityId) VALUES
-- Johannesburg addresses
('123 Main Street', 'Rosebank', '2196', 1, 1, 1),
('456 Oak Avenue', 'Sandton City', '2146', 1, 1, 1),
('789 Pine Road', 'Melville', '2109', 1, 1, 1),
('321 Elm Street', 'Parktown', '2193', 1, 1, 1),

-- Cape Town addresses
('987 Beach Road', 'Sea Point', '8005', 2, 1, 6),
('654 Mountain View', 'Camps Bay', '8040', 2, 1, 6),
('147 Garden Route', 'Gardens', '8001', 2, 1, 6),
('258 Waterfront Way', 'V&A Waterfront', '8001', 2, 1, 6),

-- Durban addresses
('369 Ocean Drive', 'Umhlanga', '4319', 3, 1, 11),
('741 Beachfront Road', 'North Beach', '4001', 3, 1, 11),
('852 Marine Parade', 'South Beach', '4001', 3, 1, 11),
('963 Golden Mile', 'Point Waterfront', '4001', 3, 1, 11);

-- ====================================================================
-- STEP 4: INSERT ORDER STATUS DATA
-- ====================================================================

INSERT INTO OrderStatuses (OrderStatusName, Description) VALUES
('Pending', 'Order has been placed and is awaiting processing'),
('Processing', 'Order is being prepared for shipment'),
('Shipped', 'Order has been shipped and is on its way'),
('Delivered', 'Order has been successfully delivered'),
('Cancelled', 'Order has been cancelled'),
('Returned', 'Order has been returned by customer');

-- ====================================================================
-- STEP 5: INSERT PAYMENT STATUS DATA
-- ====================================================================

INSERT INTO PaymentStatuses (PaymentStatusName, Description) VALUES
('Pending', 'Payment is pending processing'),
('Completed', 'Payment has been successfully processed'),
('Failed', 'Payment processing failed'),
('Refunded', 'Payment has been refunded'),
('Cancelled', 'Payment was cancelled');

-- ====================================================================
-- STEP 6: INSERT DELIVERY AMOUNT DATA
-- ====================================================================

INSERT INTO DeliveryAmounts (DeliveryFee, Description, ProvinceId) VALUES
(75.00, 'Standard delivery within Gauteng', 1),
(85.00, 'Standard delivery within Western Cape', 2),
(90.00, 'Standard delivery within KwaZulu-Natal', 3),
(95.00, 'Standard delivery within Eastern Cape', 4),
(100.00, 'Standard delivery to other provinces', 5);

-- ====================================================================
-- STEP 7: INSERT CART DATA (Required for orders)
-- ====================================================================

INSERT INTO Carts (UserId, CreatedDate, LastModified) VALUES
(1, DATEADD(day, -30, GETDATE()), DATEADD(day, -30, GETDATE())),
(2, DATEADD(day, -25, GETDATE()), DATEADD(day, -25, GETDATE())),
(3, DATEADD(day, -20, GETDATE()), DATEADD(day, -20, GETDATE())),
(4, DATEADD(day, -15, GETDATE()), DATEADD(day, -15, GETDATE())),
(5, DATEADD(day, -10, GETDATE()), DATEADD(day, -10, GETDATE())),
(6, DATEADD(day, -8, GETDATE()), DATEADD(day, -8, GETDATE())),
(7, DATEADD(day, -5, GETDATE()), DATEADD(day, -5, GETDATE())),
(8, DATEADD(day, -3, GETDATE()), DATEADD(day, -3, GETDATE()));

-- ====================================================================
-- STEP 8: INSERT SAMPLE ORDERS
-- ====================================================================

INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
-- Recent orders (last 30 days)
(DATEADD(day, -1, GETDATE()), 2599.95, 2, 2, 1, 1, 1, 1, 1),   -- John Doe - Processing
(DATEADD(day, -3, GETDATE()), 1899.90, 3, 2, 2, 2, 5, 5, 2),   -- Jane Smith - Shipped
(DATEADD(day, -5, GETDATE()), 3450.75, 4, 2, 3, 3, 9, 9, 3),   -- Mike Johnson - Delivered
(DATEADD(day, -7, GETDATE()), 1299.99, 4, 2, 4, 4, 2, 2, 1),   -- Sarah Williams - Delivered
(DATEADD(day, -10, GETDATE()), 2199.80, 3, 2, 5, 5, 6, 6, 2),  -- David Brown - Shipped
(DATEADD(day, -12, GETDATE()), 899.95, 4, 2, 6, 6, 10, 10, 3), -- Lisa Davis - Delivered
(DATEADD(day, -15, GETDATE()), 1599.90, 4, 2, 7, 7, 3, 3, 1),  -- Tom Wilson - Delivered
(DATEADD(day, -18, GETDATE()), 2899.85, 4, 2, 8, 8, 7, 7, 2),  -- Emma Taylor - Delivered

-- Older orders (for historical data)
(DATEADD(day, -25, GETDATE()), 1799.95, 4, 2, 1, 1, 4, 4, 1),
(DATEADD(day, -28, GETDATE()), 2299.90, 4, 2, 2, 2, 8, 8, 2),
(DATEADD(day, -35, GETDATE()), 999.99, 4, 2, 3, 3, 11, 11, 3),
(DATEADD(day, -40, GETDATE()), 1499.95, 4, 2, 4, 4, 12, 12, 3);

-- ====================================================================
-- STEP 9: INSERT ORDER ITEMS (Products for each order)
-- ====================================================================

-- Order 1 (John Doe - R2599.95) - Running shoes and apparel
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(1, 1, 1, 3, 1, 1599.95),  -- Running shoes - UK 8/US 9
(1, 6, 3, 10, 2, 499.95);  -- Running shirt - Medium (2 items)

-- Order 2 (Jane Smith - R1899.90) - Trail running gear
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(2, 2, 2, 4, 1, 1799.95),  -- Trail running shoes
(2, 7, 1, 9, 1, 99.95);    -- Running shorts - Small

-- Order 3 (Mike Johnson - R3450.75) - Multiple items
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(3, 3, 4, 2, 1, 1999.95),  -- Racing flats
(3, 8, 2, 11, 1, 799.95),  -- Running tights - Large
(3, 11, 1, 15, 2, 324.95), -- Running belt (2 items)
(3, 6, 3, 10, 1, 499.95);  -- Running shirt

-- Order 4 (Sarah Williams - R1299.99) - Single high-value item
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(4, 4, 1, 5, 1, 1299.99);  -- Cross training shoes

-- Order 5 (David Brown - R2199.80) - Apparel focus
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(5, 9, 3, 12, 1, 899.95),  -- Running jacket
(5, 7, 2, 10, 2, 199.95),  -- Running shorts (2 pairs)
(5, 10, 1, 13, 3, 299.95); -- Running socks (3 pairs)

-- Order 6 (Lisa Davis - R899.95) - Accessories
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(6, 12, 2, 16, 1, 449.95), -- Hydration pack
(6, 13, 1, 17, 1, 299.95), -- Running cap
(6, 14, 3, 18, 1, 149.95); -- Running gloves

-- Order 7 (Tom Wilson - R1599.90) - Mixed items
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(7, 1, 2, 6, 1, 1599.95);  -- Running shoes

-- Order 8 (Emma Taylor - R2899.85) - Premium order
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(8, 2, 1, 3, 1, 1799.95),  -- Trail running shoes
(8, 5, 4, 8, 1, 599.95),   -- Premium running shirt
(8, 8, 2, 11, 1, 499.95);  -- Running tights

-- Historical orders items (simplified)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(9, 1, 1, 4, 1, 1799.95),
(10, 6, 2, 10, 3, 766.63),
(11, 13, 1, 17, 1, 999.99),
(12, 4, 3, 5, 1, 1499.95);

-- ====================================================================
-- VERIFICATION QUERIES (Run these to verify data was inserted correctly)
-- ====================================================================

/*
-- Check order counts
SELECT 'Total Orders' as Description, COUNT(*) as Count FROM Orders
UNION ALL
SELECT 'Total Order Items', COUNT(*) FROM OrderItems
UNION ALL
SELECT 'Total Users', COUNT(*) FROM Users
UNION ALL
SELECT 'Total Delivery Addresses', COUNT(*) FROM DeliveryAddresses;

-- Check recent orders with details
SELECT 
    o.OrderId,
    u.FirstName + ' ' + u.LastName as CustomerName,
    o.OrderDate,
    o.OrderTotal,
    os.OrderStatusName,
    ps.PaymentStatusName
FROM Orders o
JOIN Users u ON o.UserId = u.UserId
JOIN OrderStatuses os ON o.OrderStatusId = os.OrderStatusId
JOIN PaymentStatuses ps ON o.PaymentStatusId = ps.PaymentStatusId
ORDER BY o.OrderDate DESC;

-- Check order items with product details
SELECT 
    oi.OrderId,
    p.ProductName,
    pc.ColorName,
    ps.SizeName,
    oi.Quantity,
    oi.UnitPrice,
    (oi.Quantity * oi.UnitPrice) as LineTotal
FROM OrderItems oi
JOIN Products p ON oi.ProductId = p.ProductId
JOIN ProductColors pc ON oi.ProductColorId = pc.ProductColorId
JOIN ProductSizes ps ON oi.ProductSizeId = ps.ProductSizeId
ORDER BY oi.OrderId, oi.OrderItemId;
*/

PRINT 'Order seed data has been successfully inserted!';
PRINT 'Created:';
PRINT '- 8 Users';
PRINT '- 12 Delivery Addresses'; 
PRINT '- 12 Orders (recent and historical)';
PRINT '- 20+ Order Items';
PRINT '- Supporting data (Order Statuses, Payment Statuses, Delivery Amounts)';
PRINT '';
PRINT 'You can now test order management functionality!';
