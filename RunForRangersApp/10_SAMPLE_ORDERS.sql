-- ====================================================================
-- 10 SAMPLE ORDERS - SQL QUERY FOR TESTING
-- ====================================================================
-- This script creates 10 comprehensive sample orders with realistic data
-- Run this after ensuring all reference data (users, products, addresses, etc.) exists

-- ====================================================================
-- PART 1: INSERT REFERENCE DATA (if needed)
-- ====================================================================

-- Ensure we have Order Statuses
INSERT INTO OrderStatuses (OrderStatusName, Description) VALUES
('Pending', 'Order placed, awaiting processing'),
('Processing', 'Order being prepared'),
('Shipped', 'Order dispatched'),
('Delivered', 'Order completed'),
('Cancelled', 'Order cancelled')
ON DUPLICATE KEY UPDATE OrderStatusName = OrderStatusName;

-- Ensure we have Payment Statuses  
INSERT INTO PaymentStatuses (PaymentStatusName, Description) VALUES
('Pending', 'Payment processing'),
('Completed', 'Payment successful'),
('Failed', 'Payment failed'),
('Refunded', 'Payment refunded')
ON DUPLICATE KEY UPDATE PaymentStatusName = PaymentStatusName;

-- Ensure we have Delivery Amounts
INSERT INTO DeliveryAmounts (DeliveryFee, Description, ProvinceId) VALUES
(75.00, 'Gauteng delivery', 1),
(85.00, 'Western Cape delivery', 2),
(90.00, 'KwaZulu-Natal delivery', 3),
(95.00, 'Other provinces delivery', 4)
ON DUPLICATE KEY UPDATE DeliveryFee = DeliveryFee;

-- ====================================================================
-- PART 2: CREATE 10 SAMPLE ORDERS
-- ====================================================================

-- Clear existing test orders (optional)
-- DELETE FROM OrderItems WHERE OrderId IN (SELECT OrderId FROM Orders WHERE OrderTotal BETWEEN 500 AND 5000);
-- DELETE FROM Orders WHERE OrderTotal BETWEEN 500 AND 5000;

-- Create Order Addresses for our sample orders
INSERT INTO OrderAddresses (OrderId, StreetAddress, Suburb, PostalCode, CityId, ProvinceId, CountryId) VALUES
(0, '123 Runner Street', 'Sandton', '2146', 1, 1, 160),     -- Will be updated after order creation
(0, '456 Athletics Ave', 'Cape Town', '8001', 6, 2, 160),
(0, '789 Sports Road', 'Durban', '4001', 11, 3, 160),
(0, '321 Fitness Lane', 'Pretoria', '0002', 2, 1, 160),
(0, '654 Marathon Drive', 'Stellenbosch', '7600', 7, 2, 160),
(0, '987 Training Close', 'Pietermaritzburg', '3200', 12, 3, 160),
(0, '147 Endurance Way', 'Roodepoort', '1724', 4, 1, 160),
(0, '258 Performance Park', 'George', '6530', 9, 2, 160),
(0, '369 Champion Circle', 'Newcastle', '2940', 13, 3, 160),
(0, '741 Victory Vista', 'Germiston', '1401', 5, 1, 160);

-- Create the 10 sample orders
INSERT INTO Orders (
    OrderDate, 
    OrderTotal, 
    OrderStatusId, 
    PaymentStatusId, 
    UserId, 
    CartId, 
    OrderAddressId, 
    BillingAddressId, 
    DeliveryAmountId,
    OrderInvoiceId
) VALUES
-- Order 1: Recent high-value order
(DATEADD(day, -1, GETDATE()), 3499.95, 2, 2, 1, 1, 1, 1, 1, 1),

-- Order 2: Mid-range apparel order  
(DATEADD(day, -3, GETDATE()), 1899.90, 3, 2, 2, 2, 2, 2, 2, 2),

-- Order 3: Large delivered order
(DATEADD(day, -5, GETDATE()), 4299.75, 4, 2, 3, 3, 3, 3, 3, 3),

-- Order 4: Single item order
(DATEADD(day, -7, GETDATE()), 1599.99, 4, 2, 4, 4, 4, 4, 1, 4),

-- Order 5: Accessories focused
(DATEADD(day, -10, GETDATE()), 899.80, 3, 2, 5, 5, 5, 5, 2, 5),

-- Order 6: Multi-item shipped order
(DATEADD(day, -12, GETDATE()), 2299.95, 3, 2, 1, 1, 6, 6, 3, 6),

-- Order 7: Budget-friendly order
(DATEADD(day, -15, GETDATE()), 699.90, 4, 2, 2, 2, 7, 7, 1, 7),

-- Order 8: Premium running gear
(DATEADD(day, -18, GETDATE()), 3899.85, 4, 2, 3, 3, 8, 8, 2, 8),

-- Order 9: Processing order
(DATEADD(day, -20, GETDATE()), 1299.95, 2, 2, 4, 4, 9, 9, 3, 9),

-- Order 10: Recent pending order
(DATEADD(day, -22, GETDATE()), 2199.90, 1, 1, 5, 5, 10, 10, 1, 10);

-- ====================================================================
-- PART 3: ADD ORDER ITEMS FOR EACH ORDER
-- ====================================================================

-- Get the OrderIds of our newly created orders
DECLARE @Order1 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 3499.95 AND OrderDate = DATEADD(day, -1, GETDATE()));
DECLARE @Order2 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 1899.90 AND OrderDate = DATEADD(day, -3, GETDATE()));
DECLARE @Order3 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 4299.75 AND OrderDate = DATEADD(day, -5, GETDATE()));
DECLARE @Order4 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 1599.99 AND OrderDate = DATEADD(day, -7, GETDATE()));
DECLARE @Order5 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 899.80 AND OrderDate = DATEADD(day, -10, GETDATE()));
DECLARE @Order6 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 2299.95 AND OrderDate = DATEADD(day, -12, GETDATE()));
DECLARE @Order7 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 699.90 AND OrderDate = DATEADD(day, -15, GETDATE()));
DECLARE @Order8 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 3899.85 AND OrderDate = DATEADD(day, -18, GETDATE()));
DECLARE @Order9 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 1299.95 AND OrderDate = DATEADD(day, -20, GETDATE()));
DECLARE @Order10 INT = (SELECT OrderId FROM Orders WHERE OrderTotal = 2199.90 AND OrderDate = DATEADD(day, -22, GETDATE()));

-- Order 1 Items: Premium running shoes + gear (R3499.95)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order1, 1, 1, 3, 1, 1899.95),  -- Premium running shoes
(@Order1, 6, 2, 10, 2, 799.95),  -- Technical running shirt (2x)
(@Order1, 10, 1, 13, 1, 199.95); -- Running socks

-- Order 2 Items: Trail running setup (R1899.90)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order2, 2, 3, 4, 1, 1699.95),  -- Trail running shoes
(@Order2, 7, 1, 9, 1, 199.95);   -- Running shorts

-- Order 3 Items: Complete running outfit (R4299.75)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order3, 3, 2, 2, 1, 2199.95),  -- Racing flats
(@Order3, 8, 3, 11, 1, 899.95),  -- Running tights
(@Order3, 9, 1, 12, 1, 999.95),  -- Running jacket
(@Order3, 11, 2, 15, 1, 199.95); -- Running belt

-- Order 4 Items: Single premium item (R1599.99)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order4, 4, 4, 5, 1, 1599.99);  -- Cross training shoes

-- Order 5 Items: Accessories bundle (R899.80)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order5, 12, 1, 16, 1, 449.95), -- Hydration pack
(@Order5, 13, 2, 17, 1, 299.95), -- Running cap
(@Order5, 14, 3, 18, 1, 149.95); -- Running gloves

-- Order 6 Items: Mixed running gear (R2299.95)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order6, 1, 2, 4, 1, 1599.95),  -- Running shoes
(@Order6, 6, 1, 11, 1, 499.95),  -- Running shirt
(@Order6, 10, 3, 14, 2, 199.95); -- Running socks (2x)

-- Order 7 Items: Budget starter set (R699.90)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order7, 7, 2, 10, 1, 199.95),  -- Running shorts
(@Order7, 6, 3, 11, 1, 499.95);  -- Basic running shirt

-- Order 8 Items: Premium complete set (R3899.85)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order8, 3, 1, 3, 1, 2199.95),  -- Racing flats
(@Order8, 9, 2, 12, 1, 999.95),  -- Premium jacket
(@Order8, 8, 3, 10, 1, 699.95);  -- Performance tights

-- Order 9 Items: Mid-range shoes (R1299.95)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order9, 2, 1, 5, 1, 1299.95);  -- Trail running shoes

-- Order 10 Items: Multiple items order (R2199.90)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(@Order10, 4, 2, 4, 1, 1399.95), -- Cross trainers
(@Order10, 7, 1, 9, 2, 199.95),  -- Running shorts (2x)
(@Order10, 11, 3, 15, 2, 199.95); -- Running belt (2x)

-- ====================================================================
-- PART 4: UPDATE ORDER ADDRESSES WITH CORRECT ORDER IDs
-- ====================================================================

UPDATE OrderAddresses SET OrderId = @Order1 WHERE StreetAddress = '123 Runner Street';
UPDATE OrderAddresses SET OrderId = @Order2 WHERE StreetAddress = '456 Athletics Ave';
UPDATE OrderAddresses SET OrderId = @Order3 WHERE StreetAddress = '789 Sports Road';
UPDATE OrderAddresses SET OrderId = @Order4 WHERE StreetAddress = '321 Fitness Lane';
UPDATE OrderAddresses SET OrderId = @Order5 WHERE StreetAddress = '654 Marathon Drive';
UPDATE OrderAddresses SET OrderId = @Order6 WHERE StreetAddress = '987 Training Close';
UPDATE OrderAddresses SET OrderId = @Order7 WHERE StreetAddress = '147 Endurance Way';
UPDATE OrderAddresses SET OrderId = @Order8 WHERE StreetAddress = '258 Performance Park';
UPDATE OrderAddresses SET OrderId = @Order9 WHERE StreetAddress = '369 Champion Circle';
UPDATE OrderAddresses SET OrderId = @Order10 WHERE StreetAddress = '741 Victory Vista';

-- ====================================================================
-- PART 5: VERIFICATION QUERY
-- ====================================================================

-- Query to verify all 10 orders were created successfully
SELECT 
    o.OrderId,
    o.OrderDate,
    o.OrderTotal,
    os.OrderStatusName,
    ps.PaymentStatusName,
    u.FirstName + ' ' + u.LastName AS CustomerName,
    oa.StreetAddress + ', ' + oa.Suburb AS DeliveryAddress,
    COUNT(oi.OrderItemId) AS TotalItems,
    da.DeliveryFee
FROM Orders o
JOIN OrderStatuses os ON o.OrderStatusId = os.OrderStatusId
JOIN PaymentStatuses ps ON o.PaymentStatusId = ps.PaymentStatusId
JOIN Users u ON o.UserId = u.UserId
JOIN OrderAddresses oa ON o.OrderAddressId = oa.OrderAddressId
JOIN OrderItems oi ON o.OrderId = oi.OrderId
JOIN DeliveryAmounts da ON o.DeliveryAmountId = da.DeliveryAmountId
WHERE o.OrderTotal BETWEEN 500 AND 5000  -- Our test orders range
GROUP BY o.OrderId, o.OrderDate, o.OrderTotal, os.OrderStatusName, 
         ps.PaymentStatusName, u.FirstName, u.LastName, 
         oa.StreetAddress, oa.Suburb, da.DeliveryFee
ORDER BY o.OrderDate DESC;

-- ====================================================================
-- PART 6: SUMMARY STATISTICS
-- ====================================================================

-- Order summary statistics
SELECT 
    'Total Orders Created' AS Metric,
    COUNT(*) AS Value
FROM Orders 
WHERE OrderTotal BETWEEN 500 AND 5000
UNION ALL
SELECT 
    'Total Order Value' AS Metric,
    SUM(OrderTotal) AS Value
FROM Orders 
WHERE OrderTotal BETWEEN 500 AND 5000
UNION ALL
SELECT 
    'Average Order Value' AS Metric,
    AVG(OrderTotal) AS Value
FROM Orders 
WHERE OrderTotal BETWEEN 500 AND 5000
UNION ALL
SELECT 
    'Total Order Items' AS Metric,
    COUNT(*) AS Value
FROM OrderItems oi
JOIN Orders o ON oi.OrderId = o.OrderId
WHERE o.OrderTotal BETWEEN 500 AND 5000;
