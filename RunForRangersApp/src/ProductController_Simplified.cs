using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RunForRangersAPI.Models.ProductModels;
using System.ComponentModel.DataAnnotations;

namespace RunForRangersAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly RunForRangersDBContext _context;

        public ProductController(RunForRangersDBContext context)
        {
            _context = context;
        }

        // ====================================================================
        // PRODUCT ENDPOINTS - Main CRUD Operations
        // ====================================================================

        /// <summary>
        /// Get all products with optional filtering
        /// </summary>
        [HttpGet]
        [Route("GetAllProducts")]
        public async Task<ActionResult<List<ProductResponseDto>>> GetAllProducts(
            [FromQuery] int? categoryId = null,
            [FromQuery] int? typeId = null,
            [FromQuery] bool includeInactive = false)
        {
            try
            {
                var query = _context.Product
                    .Include(p => p.ProductCategory)
                    .Include(p => p.ProductType)
                    .Include(p => p.PrimaryProductSize)
                    .Include(p => p.PrimaryProductColour)
                    .Include(p => p.SizeAssignments).ThenInclude(sa => sa.ProductSize)
                    .Include(p => p.ColourAssignments).ThenInclude(ca => ca.ProductColour)
                    .AsQueryable();

                if (categoryId.HasValue)
                    query = query.Where(p => p.ProductCategoryId == categoryId.Value);

                if (typeId.HasValue)
                    query = query.Where(p => p.ProductTypeId == typeId.Value);

                var products = await query.ToListAsync();

                var result = products.Select(p => new ProductResponseDto
                {
                    ProductId = p.ProductId,
                    ProductName = p.ProductName,
                    ProductDescription = p.ProductDescription,
                    Price = p.Price,
                    ProductImage = p.ProductImage,
                    ProductTypeId = p.ProductTypeId,
                    ProductCategoryId = p.ProductCategoryId,
                    PrimaryProductSizeId = p.PrimaryProductSizeId,
                    PrimaryProductColourId = p.PrimaryProductColourId,
                    CreatedDate = p.CreatedDate,
                    UpdatedDate = p.UpdatedDate,
                    CategoryName = p.ProductCategory?.CategoryName,
                    TypeName = p.ProductType?.TypeName,
                    PrimarySizeName = p.PrimaryProductSize?.SizeName,
                    PrimaryColourName = p.PrimaryProductColour?.ColourName,
                    AvailableSizes = p.SizeAssignments.Select(sa => new ProductSizeDto
                    {
                        ProductSizeId = sa.ProductSize.ProductSizeId,
                        SizeName = sa.ProductSize.SizeName,
                        SizeDescription = sa.ProductSize.SizeDescription,
                        SortOrder = sa.ProductSize.SortOrder,
                        IsActive = sa.ProductSize.IsActive
                    }).ToList(),
                    AvailableColours = p.ColourAssignments.Select(ca => new ProductColourDto
                    {
                        ProductColourId = ca.ProductColour.ProductColourId,
                        ColourName = ca.ProductColour.ColourName,
                        ColourDescription = ca.ProductColour.ColourDescription,
                        ColourCode = ca.ProductColour.ColourCode,
                        IsActive = ca.ProductColour.IsActive
                    }).ToList()
                }).ToList();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Get a specific product by ID
        /// </summary>
        [HttpGet]
        [Route("GetProductById/{id}")]
        public async Task<ActionResult<ProductResponseDto>> GetProductById(int id)
        {
            try
            {
                var product = await _context.Product
                    .Include(p => p.ProductCategory)
                    .Include(p => p.ProductType)
                    .Include(p => p.PrimaryProductSize)
                    .Include(p => p.PrimaryProductColour)
                    .Include(p => p.SizeAssignments).ThenInclude(sa => sa.ProductSize)
                    .Include(p => p.ColourAssignments).ThenInclude(ca => ca.ProductColour)
                    .FirstOrDefaultAsync(p => p.ProductId == id);

                if (product == null)
                    return NotFound(new { message = $"Product with ID {id} not found" });

                var result = new ProductResponseDto
                {
                    ProductId = product.ProductId,
                    ProductName = product.ProductName,
                    ProductDescription = product.ProductDescription,
                    Price = product.Price,
                    ProductImage = product.ProductImage,
                    ProductTypeId = product.ProductTypeId,
                    ProductCategoryId = product.ProductCategoryId,
                    PrimaryProductSizeId = product.PrimaryProductSizeId,
                    PrimaryProductColourId = product.PrimaryProductColourId,
                    CreatedDate = product.CreatedDate,
                    UpdatedDate = product.UpdatedDate,
                    CategoryName = product.ProductCategory?.CategoryName,
                    TypeName = product.ProductType?.TypeName,
                    PrimarySizeName = product.PrimaryProductSize?.SizeName,
                    PrimaryColourName = product.PrimaryProductColour?.ColourName,
                    AvailableSizes = product.SizeAssignments.Select(sa => new ProductSizeDto
                    {
                        ProductSizeId = sa.ProductSize.ProductSizeId,
                        SizeName = sa.ProductSize.SizeName,
                        SizeDescription = sa.ProductSize.SizeDescription,
                        SortOrder = sa.ProductSize.SortOrder,
                        IsActive = sa.ProductSize.IsActive
                    }).ToList(),
                    AvailableColours = product.ColourAssignments.Select(ca => new ProductColourDto
                    {
                        ProductColourId = ca.ProductColour.ProductColourId,
                        ColourName = ca.ProductColour.ColourName,
                        ColourDescription = ca.ProductColour.ColourDescription,
                        ColourCode = ca.ProductColour.ColourCode,
                        IsActive = ca.ProductColour.IsActive
                    }).ToList()
                };

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Create a new product
        /// </summary>
        [HttpPost]
        [Route("AddProduct")]
        public async Task<ActionResult<ProductResponseDto>> AddProduct([FromBody] CreateProductDto productDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                // Validate references exist
                var categoryExists = await _context.ProductCategory.AnyAsync(c => c.ProductCategoryId == productDto.ProductCategoryId);
                if (!categoryExists)
                    return BadRequest(new { message = "Invalid product category ID" });

                var typeExists = await _context.ProductType.AnyAsync(t => t.ProductTypeId == productDto.ProductTypeId);
                if (!typeExists)
                    return BadRequest(new { message = "Invalid product type ID" });

                var product = new Product
                {
                    ProductName = productDto.ProductName.Trim(),
                    ProductDescription = productDto.ProductDescription?.Trim(),
                    Price = productDto.Price,
                    ProductImage = productDto.ProductImage ?? "default-product.png",
                    ProductTypeId = productDto.ProductTypeId,
                    ProductCategoryId = productDto.ProductCategoryId,
                    PrimaryProductSizeId = productDto.PrimaryProductSizeId,
                    PrimaryProductColourId = productDto.PrimaryProductColourId,
                    CreatedDate = DateTime.UtcNow
                };

                _context.Product.Add(product);
                await _context.SaveChangesAsync();

                // Assign multiple sizes if provided
                if (productDto.SizeIds.Any())
                {
                    foreach (var sizeId in productDto.SizeIds.Distinct())
                    {
                        _context.ProductSizeAssignment.Add(new ProductSizeAssignment
                        {
                            ProductId = product.ProductId,
                            ProductSizeId = sizeId
                        });
                    }
                }

                // Assign multiple colours if provided
                if (productDto.ColourIds.Any())
                {
                    foreach (var colourId in productDto.ColourIds.Distinct())
                    {
                        _context.ProductColourAssignment.Add(new ProductColourAssignment
                        {
                            ProductId = product.ProductId,
                            ProductColourId = colourId
                        });
                    }
                }

                await _context.SaveChangesAsync();

                // Return the created product
                return await GetProductById(product.ProductId);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Update an existing product
        /// </summary>
        [HttpPut]
        [Route("UpdateProduct")]
        public async Task<ActionResult<ProductResponseDto>> UpdateProduct([FromBody] UpdateProductDto productDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var existingProduct = await _context.Product.FindAsync(productDto.ProductId);
                if (existingProduct == null)
                    return NotFound(new { message = $"Product with ID {productDto.ProductId} not found" });

                // Validate references exist
                var categoryExists = await _context.ProductCategory.AnyAsync(c => c.ProductCategoryId == productDto.ProductCategoryId);
                if (!categoryExists)
                    return BadRequest(new { message = "Invalid product category ID" });

                var typeExists = await _context.ProductType.AnyAsync(t => t.ProductTypeId == productDto.ProductTypeId);
                if (!typeExists)
                    return BadRequest(new { message = "Invalid product type ID" });

                // Update product properties
                existingProduct.ProductName = productDto.ProductName.Trim();
                existingProduct.ProductDescription = productDto.ProductDescription?.Trim();
                existingProduct.Price = productDto.Price;
                existingProduct.ProductImage = productDto.ProductImage ?? existingProduct.ProductImage;
                existingProduct.ProductTypeId = productDto.ProductTypeId;
                existingProduct.ProductCategoryId = productDto.ProductCategoryId;
                existingProduct.PrimaryProductSizeId = productDto.PrimaryProductSizeId;
                existingProduct.PrimaryProductColourId = productDto.PrimaryProductColourId;
                existingProduct.UpdatedDate = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                // Update size assignments if provided
                if (productDto.SizeIds.Any())
                {
                    // Remove existing assignments
                    var existingSizeAssignments = await _context.ProductSizeAssignment
                        .Where(psa => psa.ProductId == productDto.ProductId)
                        .ToListAsync();
                    _context.ProductSizeAssignment.RemoveRange(existingSizeAssignments);

                    // Add new assignments
                    foreach (var sizeId in productDto.SizeIds.Distinct())
                    {
                        _context.ProductSizeAssignment.Add(new ProductSizeAssignment
                        {
                            ProductId = productDto.ProductId,
                            ProductSizeId = sizeId
                        });
                    }
                }

                // Update colour assignments if provided
                if (productDto.ColourIds.Any())
                {
                    // Remove existing assignments
                    var existingColourAssignments = await _context.ProductColourAssignment
                        .Where(pca => pca.ProductId == productDto.ProductId)
                        .ToListAsync();
                    _context.ProductColourAssignment.RemoveRange(existingColourAssignments);

                    // Add new assignments
                    foreach (var colourId in productDto.ColourIds.Distinct())
                    {
                        _context.ProductColourAssignment.Add(new ProductColourAssignment
                        {
                            ProductId = productDto.ProductId,
                            ProductColourId = colourId
                        });
                    }
                }

                await _context.SaveChangesAsync();

                // Return the updated product
                return await GetProductById(productDto.ProductId);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Delete a product
        /// </summary>
        [HttpDelete]
        [Route("DeleteProduct/{id}")]
        public async Task<ActionResult> DeleteProduct(int id)
        {
            try
            {
                var product = await _context.Product.FindAsync(id);
                if (product == null)
                    return NotFound(new { message = $"Product with ID {id} not found" });

                // Remove assignments first
                var sizeAssignments = await _context.ProductSizeAssignment
                    .Where(psa => psa.ProductId == id)
                    .ToListAsync();
                _context.ProductSizeAssignment.RemoveRange(sizeAssignments);

                var colourAssignments = await _context.ProductColourAssignment
                    .Where(pca => pca.ProductId == id)
                    .ToListAsync();
                _context.ProductColourAssignment.RemoveRange(colourAssignments);

                // Remove product
                _context.Product.Remove(product);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Product deleted successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // CATEGORY ENDPOINTS
        // ====================================================================

        /// <summary>
        /// Get all product categories
        /// </summary>
        [HttpGet]
        [Route("GetProductCategories")]
        public async Task<ActionResult<List<ProductCategoryDto>>> GetProductCategories()
        {
            try
            {
                var categories = await _context.ProductCategory
                    .Where(c => c.IsActive)
                    .Select(c => new ProductCategoryDto
                    {
                        ProductCategoryId = c.ProductCategoryId,
                        CategoryName = c.CategoryName,
                        CategoryDescription = c.CategoryDescription,
                        IsActive = c.IsActive
                    })
                    .ToListAsync();

                return Ok(categories);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Create a new product category
        /// </summary>
        [HttpPost]
        [Route("AddProductCategory")]
        public async Task<ActionResult<ProductCategoryDto>> AddProductCategory([FromBody] CreateCategoryDto categoryDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var category = new ProductCategory
                {
                    CategoryName = categoryDto.CategoryName.Trim(),
                    CategoryDescription = categoryDto.CategoryDescription?.Trim(),
                    IsActive = true
                };

                _context.ProductCategory.Add(category);
                await _context.SaveChangesAsync();

                var result = new ProductCategoryDto
                {
                    ProductCategoryId = category.ProductCategoryId,
                    CategoryName = category.CategoryName,
                    CategoryDescription = category.CategoryDescription,
                    IsActive = category.IsActive
                };

                return CreatedAtAction(nameof(GetProductCategories), new { id = category.ProductCategoryId }, result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // TYPE ENDPOINTS
        // ====================================================================

        /// <summary>
        /// Get all product types
        /// </summary>
        [HttpGet]
        [Route("GetProductTypes")]
        public async Task<ActionResult<List<ProductTypeDto>>> GetProductTypes()
        {
            try
            {
                var types = await _context.ProductType
                    .Include(t => t.ProductCategory)
                    .Where(t => t.IsActive)
                    .Select(t => new ProductTypeDto
                    {
                        ProductTypeId = t.ProductTypeId,
                        TypeName = t.TypeName,
                        TypeDescription = t.TypeDescription,
                        ProductCategoryId = t.ProductCategoryId,
                        CategoryName = t.ProductCategory!.CategoryName,
                        IsActive = t.IsActive
                    })
                    .ToListAsync();

                return Ok(types);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Create a new product type
        /// </summary>
        [HttpPost]
        [Route("AddProductType")]
        public async Task<ActionResult<ProductTypeDto>> AddProductType([FromBody] CreateTypeDto typeDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var categoryExists = await _context.ProductCategory.AnyAsync(c => c.ProductCategoryId == typeDto.ProductCategoryId);
                if (!categoryExists)
                    return BadRequest(new { message = "Invalid product category ID" });

                var type = new ProductType
                {
                    TypeName = typeDto.TypeName.Trim(),
                    TypeDescription = typeDto.TypeDescription?.Trim(),
                    ProductCategoryId = typeDto.ProductCategoryId,
                    IsActive = true
                };

                _context.ProductType.Add(type);
                await _context.SaveChangesAsync();

                var category = await _context.ProductCategory.FindAsync(typeDto.ProductCategoryId);
                var result = new ProductTypeDto
                {
                    ProductTypeId = type.ProductTypeId,
                    TypeName = type.TypeName,
                    TypeDescription = type.TypeDescription,
                    ProductCategoryId = type.ProductCategoryId,
                    CategoryName = category?.CategoryName,
                    IsActive = type.IsActive
                };

                return CreatedAtAction(nameof(GetProductTypes), new { id = type.ProductTypeId }, result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // SIZE ENDPOINTS
        // ====================================================================

        /// <summary>
        /// Get all product sizes
        /// </summary>
        [HttpGet]
        [Route("GetProductSizes")]
        public async Task<ActionResult<List<ProductSizeDto>>> GetProductSizes()
        {
            try
            {
                var sizes = await _context.ProductSize
                    .Where(s => s.IsActive)
                    .OrderBy(s => s.SortOrder ?? int.MaxValue)
                    .ThenBy(s => s.SizeName)
                    .Select(s => new ProductSizeDto
                    {
                        ProductSizeId = s.ProductSizeId,
                        SizeName = s.SizeName,
                        SizeDescription = s.SizeDescription,
                        SortOrder = s.SortOrder,
                        IsActive = s.IsActive
                    })
                    .ToListAsync();

                return Ok(sizes);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Create a new product size
        /// </summary>
        [HttpPost]
        [Route("AddProductSize")]
        public async Task<ActionResult<ProductSizeDto>> AddProductSize([FromBody] CreateSizeDto sizeDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var size = new ProductSize
                {
                    SizeName = sizeDto.SizeName.Trim(),
                    SizeDescription = sizeDto.SizeDescription?.Trim(),
                    SortOrder = sizeDto.SortOrder,
                    IsActive = true
                };

                _context.ProductSize.Add(size);
                await _context.SaveChangesAsync();

                var result = new ProductSizeDto
                {
                    ProductSizeId = size.ProductSizeId,
                    SizeName = size.SizeName,
                    SizeDescription = size.SizeDescription,
                    SortOrder = size.SortOrder,
                    IsActive = size.IsActive
                };

                return CreatedAtAction(nameof(GetProductSizes), new { id = size.ProductSizeId }, result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // COLOUR ENDPOINTS
        // ====================================================================

        /// <summary>
        /// Get all product colours
        /// </summary>
        [HttpGet]
        [Route("GetProductColours")]
        public async Task<ActionResult<List<ProductColourDto>>> GetProductColours()
        {
            try
            {
                var colours = await _context.ProductColour
                    .Where(c => c.IsActive)
                    .OrderBy(c => c.ColourName)
                    .Select(c => new ProductColourDto
                    {
                        ProductColourId = c.ProductColourId,
                        ColourName = c.ColourName,
                        ColourDescription = c.ColourDescription,
                        ColourCode = c.ColourCode,
                        IsActive = c.IsActive
                    })
                    .ToListAsync();

                return Ok(colours);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Create a new product colour
        /// </summary>
        [HttpPost]
        [Route("AddProductColour")]
        public async Task<ActionResult<ProductColourDto>> AddProductColour([FromBody] CreateColourDto colourDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var colour = new ProductColour
                {
                    ColourName = colourDto.ColourName.Trim(),
                    ColourDescription = colourDto.ColourDescription?.Trim(),
                    ColourCode = colourDto.ColourCode?.Trim().ToUpper(),
                    IsActive = true
                };

                _context.ProductColour.Add(colour);
                await _context.SaveChangesAsync();

                var result = new ProductColourDto
                {
                    ProductColourId = colour.ProductColourId,
                    ColourName = colour.ColourName,
                    ColourDescription = colour.ColourDescription,
                    ColourCode = colour.ColourCode,
                    IsActive = colour.IsActive
                };

                return CreatedAtAction(nameof(GetProductColours), new { id = colour.ProductColourId }, result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // ASSIGNMENT ENDPOINTS - Legacy Support
        // ====================================================================

        /// <summary>
        /// Assign multiple colours to a product (legacy support)
        /// </summary>
        [HttpPost]
        [Route("AssignColoursToProduct/{productId}")]
        public async Task<ActionResult> AssignColoursToProduct(int productId, [FromBody] List<int> colourIds)
        {
            try
            {
                var product = await _context.Product.FindAsync(productId);
                if (product == null)
                    return NotFound(new { message = "Product not found" });

                // Remove existing assignments
                var existingAssignments = await _context.ProductColourAssignment
                    .Where(pca => pca.ProductId == productId)
                    .ToListAsync();
                _context.ProductColourAssignment.RemoveRange(existingAssignments);

                // Add new assignments
                foreach (var colourId in colourIds.Distinct())
                {
                    _context.ProductColourAssignment.Add(new ProductColourAssignment
                    {
                        ProductId = productId,
                        ProductColourId = colourId
                    });
                }

                await _context.SaveChangesAsync();
                return Ok(new { message = "Colours assigned successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        /// <summary>
        /// Assign multiple sizes to a product (legacy support)
        /// </summary>
        [HttpPost]
        [Route("AssignSizesToProduct/{productId}")]
        public async Task<ActionResult> AssignSizesToProduct(int productId, [FromBody] List<int> sizeIds)
        {
            try
            {
                var product = await _context.Product.FindAsync(productId);
                if (product == null)
                    return NotFound(new { message = "Product not found" });

                // Remove existing assignments
                var existingAssignments = await _context.ProductSizeAssignment
                    .Where(psa => psa.ProductId == productId)
                    .ToListAsync();
                _context.ProductSizeAssignment.RemoveRange(existingAssignments);

                // Add new assignments
                foreach (var sizeId in sizeIds.Distinct())
                {
                    _context.ProductSizeAssignment.Add(new ProductSizeAssignment
                    {
                        ProductId = productId,
                        ProductSizeId = sizeId
                    });
                }

                await _context.SaveChangesAsync();
                return Ok(new { message = "Sizes assigned successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // SEARCH AND FILTER ENDPOINTS
        // ====================================================================

        /// <summary>
        /// Search products by name or description
        /// </summary>
        [HttpGet]
        [Route("SearchProducts")]
        public async Task<ActionResult<List<ProductResponseDto>>> SearchProducts([FromQuery] string query)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(query))
                    return BadRequest(new { message = "Search query cannot be empty" });

                var products = await _context.Product
                    .Include(p => p.ProductCategory)
                    .Include(p => p.ProductType)
                    .Include(p => p.PrimaryProductSize)
                    .Include(p => p.PrimaryProductColour)
                    .Where(p => p.ProductName.Contains(query) || 
                               (p.ProductDescription != null && p.ProductDescription.Contains(query)))
                    .ToListAsync();

                var result = products.Select(p => new ProductResponseDto
                {
                    ProductId = p.ProductId,
                    ProductName = p.ProductName,
                    ProductDescription = p.ProductDescription,
                    Price = p.Price,
                    ProductImage = p.ProductImage,
                    ProductTypeId = p.ProductTypeId,
                    ProductCategoryId = p.ProductCategoryId,
                    CategoryName = p.ProductCategory?.CategoryName,
                    TypeName = p.ProductType?.TypeName,
                    PrimarySizeName = p.PrimaryProductSize?.SizeName,
                    PrimaryColourName = p.PrimaryProductColour?.ColourName
                }).ToList();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", details = ex.Message });
            }
        }

        // ====================================================================
        // IMAGE UPLOAD ENDPOINTS
        // ====================================================================

        /// <summary>
        /// Upload a product image file
        /// </summary>
        [HttpPost]
        [Route("UploadProductImage")]
        public async Task<ActionResult<UploadImageResponse>> UploadProductImage(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest(new { message = "No file uploaded" });

                // Validate file type
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
                var fileExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
                
                if (!allowedExtensions.Contains(fileExtension))
                    return BadRequest(new { message = "Invalid file type. Only JPG, PNG, GIF, and WEBP files are allowed." });

                // Validate file size (5MB max)
                const int maxFileSize = 5 * 1024 * 1024; // 5MB
                if (file.Length > maxFileSize)
                    return BadRequest(new { message = "File size exceeds 5MB limit." });

                // Generate unique filename
                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                
                // Create upload directory if it doesn't exist
                var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "products");
                Directory.CreateDirectory(uploadsPath);

                // Save file
                var filePath = Path.Combine(uploadsPath, uniqueFileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                var response = new UploadImageResponse
                {
                    FileName = uniqueFileName,
                    ImageUrl = $"/uploads/products/{uniqueFileName}"
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to upload image", details = ex.Message });
            }
        }

        /// <summary>
        /// Delete a product image file
        /// </summary>
        [HttpDelete]
        [Route("DeleteProductImage/{fileName}")]
        public ActionResult DeleteProductImage(string fileName)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(fileName))
                    return BadRequest(new { message = "File name is required" });

                var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "products", fileName);
                
                if (System.IO.File.Exists(filePath))
                {
                    System.IO.File.Delete(filePath);
                    return Ok(new { message = "Image deleted successfully" });
                }
                
                return NotFound(new { message = "Image not found" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to delete image", details = ex.Message });
            }
        }
    }

    // ====================================================================
    // RESPONSE DTOs FOR IMAGE UPLOAD
    // ====================================================================
    
    public class UploadImageResponse
    {
        public string FileName { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
    }
}
