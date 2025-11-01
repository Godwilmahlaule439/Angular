-- ====================================================================
-- ADVANCED ORDER SCENARIOS SEED DATA
-- This script adds more complex order scenarios for comprehensive testing
-- ====================================================================

-- Run this AFTER the main order-seed-data.sql script

-- ====================================================================
-- ADDITIONAL TEST SCENARIOS
-- ====================================================================

-- Add more users for edge case testing
INSERT INTO Users (FirstName, LastName, Email, PhoneNumber, IsActive, CreatedDate) VALUES
('Admin', 'User', 'admin@runforrangers.com', '+27000000001', 1, GETDATE()),
('Test', 'Customer', 'test.customer@test.com', '+27000000002', 1, GETDATE()),
('Bulk', 'Buyer', 'bulk.buyer@company.com', '+27000000003', 1, GETDATE()),
('Return', 'Customer', 'returns@test.com', '+27000000004', 1, GETDATE());

-- Add more delivery addresses for testing different scenarios
INSERT INTO DeliveryAddresses (StreetAddress, Suburb, PostalCode, ProvinceId, CountryId, CityId) VALUES
-- Remote locations
('Farm Road 123', 'Rural Area', '9999', 5, 1, 5),
('Mining Complex 456', 'Industrial Zone', '8888', 8, 1, 5),
-- International addresses (if supporting international shipping)
('123 Oxford Street', 'Central London', 'W1D 2HX', 1, 2, 1),
('456 Broadway', 'New York', '10013', 1, 3, 1);

-- Add more carts for additional users
INSERT INTO Carts (UserId, CreatedDate, LastModified) VALUES
(9, DATEADD(day, -2, GETDATE()), DATEADD(day, -2, GETDATE())),
(10, DATEADD(day, -1, GETDATE()), DATEADD(day, -1, GETDATE())),
(11, DATEADD(day, -5, GETDATE()), DATEADD(day, -5, GETDATE())),
(12, DATEADD(day, -7, GETDATE()), DATEADD(day, -7, GETDATE()));

-- ====================================================================
-- EDGE CASE ORDERS
-- ====================================================================

-- Large bulk order
INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
(DATEADD(hour, -2, GETDATE()), 15999.50, 1, 1, 11, 11, 13, 13, 1); -- Bulk order - Pending

-- Cancelled order
INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
(DATEADD(day, -2, GETDATE()), 999.95, 5, 5, 12, 12, 14, 14, 2); -- Cancelled order

-- Failed payment order
INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
(DATEADD(hour, -6, GETDATE()), 1299.95, 1, 3, 10, 10, 15, 15, 3); -- Failed payment

-- Order with return
INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
(DATEADD(day, -14, GETDATE()), 2199.90, 6, 4, 12, 12, 16, 16, 1); -- Returned order

-- Very recent order (today)
INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
(DATEADD(hour, -1, GETDATE()), 599.95, 1, 2, 9, 9, 1, 1, 1); -- Admin user order

-- ====================================================================
-- ORDER ITEMS FOR EDGE CASES
-- ====================================================================

-- Bulk order items (Order ID 13)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(13, 1, 1, 3, 5, 1599.95),  -- 5 pairs of running shoes
(13, 1, 1, 4, 3, 1599.95),  -- 3 pairs different size
(13, 6, 1, 9, 10, 499.95),  -- 10 running shirts
(13, 7, 2, 10, 8, 199.95),  -- 8 pairs of shorts
(13, 10, 3, 13, 15, 99.95); -- 15 pairs of socks

-- Cancelled order items (Order ID 14)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(14, 2, 2, 5, 1, 999.95);

-- Failed payment order items (Order ID 15)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(15, 4, 1, 6, 1, 1299.95);

-- Returned order items (Order ID 16)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(16, 1, 2, 4, 1, 1799.95),
(16, 6, 1, 11, 1, 399.95);

-- Recent admin order items (Order ID 17)
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
(17, 13, 1, 17, 1, 299.95),  -- Running cap
(17, 14, 2, 18, 1, 299.95);  -- Running gloves

-- ====================================================================
-- ORDER STATUS HISTORY (Optional - for tracking order status changes)
-- ====================================================================

-- Create a simple order status history table if it doesn't exist
-- This helps track when orders moved between statuses
/*
CREATE TABLE OrderStatusHistory (
    OrderStatusHistoryId INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL,
    OrderStatusId INT NOT NULL,
    ChangedDate DATETIME NOT NULL DEFAULT GETDATE(),
    Notes NVARCHAR(500),
    FOREIGN KEY (OrderId) REFERENCES Orders(OrderId),
    FOREIGN KEY (OrderStatusId) REFERENCES OrderStatuses(OrderStatusId)
);
*/

-- Insert some status change history for delivered orders
/*
INSERT INTO OrderStatusHistory (OrderId, OrderStatusId, ChangedDate, Notes) VALUES
-- Order 3 (Mike Johnson - Delivered)
(3, 1, DATEADD(day, -5, GETDATE()), 'Order placed'),
(3, 2, DATEADD(day, -4, GETDATE()), 'Order confirmed and processing'),
(3, 3, DATEADD(day, -3, GETDATE()), 'Order shipped via courier'),
(3, 4, DATEADD(day, -2, GETDATE()), 'Order delivered successfully'),

-- Order 4 (Sarah Williams - Delivered)
(4, 1, DATEADD(day, -7, GETDATE()), 'Order placed'),
(4, 2, DATEADD(day, -6, GETDATE()), 'Processing payment'),
(4, 3, DATEADD(day, -5, GETDATE()), 'Shipped'),
(4, 4, DATEADD(day, -4, GETDATE()), 'Delivered');
*/

-- ====================================================================
-- REPORTS AND ANALYTICS DATA HELPERS
-- ====================================================================

-- Create some date-based test data for different months
INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) VALUES
-- Previous month orders
(DATEADD(month, -1, DATEADD(day, -15, GETDATE())), 1899.95, 4, 2, 1, 1, 1, 1, 1),
(DATEADD(month, -1, DATEADD(day, -10, GETDATE())), 2299.90, 4, 2, 2, 2, 2, 2, 2),
(DATEADD(month, -1, DATEADD(day, -5, GETDATE())), 999.95, 4, 2, 3, 3, 3, 3, 3),

-- Two months ago
(DATEADD(month, -2, DATEADD(day, -20, GETDATE())), 1599.95, 4, 2, 4, 4, 4, 4, 1),
(DATEADD(month, -2, DATEADD(day, -15, GETDATE())), 3199.90, 4, 2, 5, 5, 5, 5, 2),

-- Three months ago  
(DATEADD(month, -3, DATEADD(day, -10, GETDATE())), 899.95, 4, 2, 6, 6, 6, 6, 3);

-- Add corresponding order items for these historical orders
INSERT INTO OrderItems (OrderId, ProductId, ProductColorId, ProductSizeId, Quantity, UnitPrice) VALUES
-- Previous month orders
(18, 1, 1, 3, 1, 1899.95),
(19, 2, 2, 4, 1, 1799.95), (19, 6, 1, 10, 1, 499.95),
(20, 13, 1, 17, 1, 999.95),
-- Two months ago
(21, 4, 3, 5, 1, 1599.95),
(22, 1, 1, 2, 1, 1599.95), (22, 3, 2, 3, 1, 1599.95),
-- Three months ago
(23, 12, 2, 16, 1, 899.95);

-- ====================================================================
-- PERFORMANCE TESTING DATA (Optional - uncomment if needed)
-- ====================================================================

/*
-- Generate more orders for performance testing
DECLARE @i INT = 1;
DECLARE @MaxOrders INT = 100;

WHILE @i <= @MaxOrders
BEGIN
    INSERT INTO Orders (OrderDate, OrderTotal, OrderStatusId, PaymentStatusId, UserId, CartId, DeliveryAddressId, BillingAddressId, DeliveryAmountId) 
    VALUES (
        DATEADD(day, -RAND()*90, GETDATE()), -- Random date within last 90 days
        ROUND(RAND() * 5000 + 500, 2), -- Random total between R500-R5500
        CASE WHEN RAND() > 0.8 THEN 4 ELSE CASE WHEN RAND() > 0.6 THEN 3 ELSE 2 END END, -- Mostly delivered orders
        2, -- Completed payment
        ((@i % 8) + 1), -- Cycle through users 1-8
        ((@i % 8) + 1), -- Cycle through carts 1-8
        ((@i % 12) + 1), -- Cycle through delivery addresses
        ((@i % 12) + 1), -- Cycle through billing addresses
        ((@i % 5) + 1) -- Cycle through delivery amounts
    );
    
    SET @i = @i + 1;
END;
*/

PRINT 'Advanced order scenarios have been added!';
PRINT '';
PRINT 'Additional test data created:';
PRINT '- 4 Additional users (including admin/test accounts)';
PRINT '- 4 Additional delivery addresses';
PRINT '- 6 Edge case orders (bulk, cancelled, failed payment, returned)';
PRINT '- 6 Historical orders for reporting tests';
PRINT '- Various order items for different scenarios';
PRINT '';
PRINT 'Order statuses represented:';
PRINT '- Pending orders (recent)';
PRINT '- Processing orders';
PRINT '- Shipped orders';
PRINT '- Delivered orders (majority)';
PRINT '- Cancelled orders';
PRINT '- Returned orders';
PRINT '';
PRINT 'Payment statuses:';
PRINT '- Completed payments (majority)';
PRINT '- Pending payments';
PRINT '- Failed payments';
PRINT '- Refunded payments';
PRINT '';
PRINT 'This data set provides comprehensive scenarios for testing order management features!';
