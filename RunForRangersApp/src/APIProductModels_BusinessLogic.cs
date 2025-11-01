using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace RunForRangersAPI.Models.ProductModels
{
    // ====================================================================
    // PRODUCT MODELS WITH PROPER BUSINESS LOGIC
    // ====================================================================

    // 1. Product Category (Root level - e.g., "Clothing", "Crockery", "Electronics")
    public class ProductCategory
    {
        [Key]
        public int ProductCategoryId { get; set; }
        
        [Required(ErrorMessage = "Category name is required")]
        [StringLength(100, MinimumLength = 2)]
        public string CategoryName { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? CategoryDescription { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }
        
        // Navigation: One Category has Many Types (BUSINESS RULE: Types belong to specific categories)
        [JsonIgnore]
        public virtual ICollection<ProductType> ProductTypes { get; set; } = new List<ProductType>();
    }

    // 2. Product Type (Belongs to ONE category - e.g., "Men's Clothing" ONLY under "Clothing")
    public class ProductType
    {
        [Key]
        public int ProductTypeId { get; set; }
        
        [Required(ErrorMessage = "Type name is required")]
        [StringLength(100, MinimumLength = 2)]
        public string TypeName { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? TypeDescription { get; set; }
        
        [Required(ErrorMessage = "Product category is required")]
        public int ProductCategoryId { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }
        
        // Navigation: Many Types belong to One Category
        [ForeignKey("ProductCategoryId")]
        [JsonIgnore]
        public virtual ProductCategory ProductCategory { get; set; } = null!;
        
        // Navigation: One Type has Many Products
        [JsonIgnore]
        public virtual ICollection<Product> Products { get; set; } = new List<Product>();
    }

    // 3. Size Type (Different sizing systems - e.g., "Clothing Sizes", "Shoe Sizes", "Pants Sizes")
    public class SizeType
    {
        [Key]
        public int SizeTypeId { get; set; }
        
        [Required(ErrorMessage = "Size type name is required")]
        [StringLength(100, MinimumLength = 2)]
        public string SizeTypeName { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? SizeTypeDescription { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }
        
        // Navigation: One SizeType has Many Sizes
        [JsonIgnore]
        public virtual ICollection<ProductSize> ProductSizes { get; set; } = new List<ProductSize>();
        
        // Navigation: One SizeType can be used by Many Products
        [JsonIgnore]
        public virtual ICollection<Product> Products { get; set; } = new List<Product>();
    }

    // 4. Product Size (Specific sizes within a size type - e.g., "Small", "Medium", "Large" for Clothing Sizes)
    public class ProductSize
    {
        [Key]
        public int ProductSizeId { get; set; }
        
        [Required(ErrorMessage = "Size name is required")]
        [StringLength(50, MinimumLength = 1)]
        public string SizeName { get; set; } = string.Empty;
        
        [StringLength(200)]
        public string? SizeDescription { get; set; }
        
        [Required(ErrorMessage = "Size type is required")]
        public int SizeTypeId { get; set; }
        
        // Optional: Size order for sorting (XS=1, S=2, M=3, L=4, XL=5, etc.)
        public int? SortOrder { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }
        
        // Navigation: Many Sizes belong to One SizeType
        [ForeignKey("SizeTypeId")]
        [JsonIgnore]
        public virtual SizeType SizeType { get; set; } = null!;
        
        // Navigation: Many-to-Many with Products through Bridge
        [JsonIgnore]
        public virtual ICollection<ProductSizeAssignment> ProductSizeAssignments { get; set; } = new List<ProductSizeAssignment>();
    }

    // 5. Product Color (Global colors that can be used by any product)
    public class ProductColor
    {
        [Key]
        public int ProductColorId { get; set; }
        
        [Required(ErrorMessage = "Color name is required")]
        [StringLength(50, MinimumLength = 2)]
        public string ColorName { get; set; } = string.Empty;
        
        [StringLength(200)]
        public string? ColorDescription { get; set; }
        
        [StringLength(7)]
        [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color code must be a valid hex color (e.g., #FF0000)")]
        public string? HexCode { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }
        
        // Navigation: Many-to-Many with Products through Bridge
        [JsonIgnore]
        public virtual ICollection<ProductColorAssignment> ProductColorAssignments { get; set; } = new List<ProductColorAssignment>();
    }

    // 6. Product (Main entity)
    public class Product
    {
        [Key]
        public int ProductId { get; set; }
        
        [Required(ErrorMessage = "Product name is required")]
        [StringLength(200, MinimumLength = 2)]
        public string ProductName { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Product description is required")]
        [StringLength(1000, MinimumLength = 5)]
        public string ProductDescription { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Price is required")]
        [Range(0.01, 999999.99, ErrorMessage = "Price must be between 0.01 and 999,999.99")]
        [Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }
        
        [StringLength(255)]
        public string? ProductImage { get; set; } = "default-product.png";
        
        [Required(ErrorMessage = "Product type is required")]
        public int ProductTypeId { get; set; }
        
        [Required(ErrorMessage = "Size type is required")]
        public int SizeTypeId { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedDate { get; set; }
        
        // Navigation: Many Products belong to One Type
        [ForeignKey("ProductTypeId")]
        [JsonIgnore]
        public virtual ProductType ProductType { get; set; } = null!;
        
        // Navigation: Many Products use One SizeType
        [ForeignKey("SizeTypeId")]
        [JsonIgnore]
        public virtual SizeType SizeType { get; set; } = null!;
        
        // Navigation: Many-to-Many with Sizes through Bridge
        [JsonIgnore]
        public virtual ICollection<ProductSizeAssignment> ProductSizeAssignments { get; set; } = new List<ProductSizeAssignment>();
        
        // Navigation: Many-to-Many with Colors through Bridge
        [JsonIgnore]
        public virtual ICollection<ProductColorAssignment> ProductColorAssignments { get; set; } = new List<ProductColorAssignment>();
    }

    // 7. Bridge Table: Product-Size Many-to-Many
    public class ProductSizeAssignment
    {
        [Key]
        public int ProductSizeAssignmentId { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        [Required]
        public int ProductSizeId { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        
        // Navigation
        [ForeignKey("ProductId")]
        [JsonIgnore]
        public virtual Product Product { get; set; } = null!;
        
        [ForeignKey("ProductSizeId")]
        [JsonIgnore]
        public virtual ProductSize ProductSize { get; set; } = null!;
    }

    // 8. Bridge Table: Product-Color Many-to-Many
    public class ProductColorAssignment
    {
        [Key]
        public int ProductColorAssignmentId { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        [Required]
        public int ProductColorId { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        
        // Navigation
        [ForeignKey("ProductId")]
        [JsonIgnore]
        public virtual Product Product { get; set; } = null!;
        
        [ForeignKey("ProductColorId")]
        [JsonIgnore]
        public virtual ProductColor ProductColor { get; set; } = null!;
    }

    // ====================================================================
    // DTOs for API Operations
    // ====================================================================

    // DTO for creating products
    public class CreateProductDto
    {
        [Required(ErrorMessage = "Product name is required")]
        [StringLength(200, MinimumLength = 2)]
        public string ProductName { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Product description is required")]
        [StringLength(1000, MinimumLength = 5)]
        public string ProductDescription { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "Price is required")]
        [Range(0.01, 999999.99)]
        public decimal Price { get; set; }
        
        public string? ProductImage { get; set; }
        
        [Required(ErrorMessage = "Product type is required")]
        public int ProductTypeId { get; set; }
        
        [Required(ErrorMessage = "Size type is required")]
        public int SizeTypeId { get; set; }
        
        // Arrays for multiple assignments (BUSINESS RULE: Product can have many sizes and colors)
        [Required(ErrorMessage = "At least one size must be selected")]
        [MinLength(1, ErrorMessage = "At least one size must be selected")]
        public List<int> SizeIds { get; set; } = new List<int>();
        
        [Required(ErrorMessage = "At least one color must be selected")]
        [MinLength(1, ErrorMessage = "At least one color must be selected")]
        public List<int> ColorIds { get; set; } = new List<int>();
    }

    // DTO for updating products
    public class UpdateProductDto : CreateProductDto
    {
        [Required]
        public int ProductId { get; set; }
    }

    // DTO for product responses with related data
    public class ProductWithDetailsDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string ProductDescription { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? ProductImage { get; set; }
        public int ProductTypeId { get; set; }
        public int SizeTypeId { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        
        // Related Data
        public ProductTypeWithCategoryDto ProductType { get; set; } = new ProductTypeWithCategoryDto();
        public SizeTypeDto SizeType { get; set; } = new SizeTypeDto();
        public List<ProductSizeDto> AvailableSizes { get; set; } = new List<ProductSizeDto>();
        public List<ProductColorDto> AvailableColors { get; set; } = new List<ProductColorDto>();
    }

    // Supporting DTOs
    public class ProductCategoryDto
    {
        public int ProductCategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string? CategoryDescription { get; set; }
        public bool IsActive { get; set; }
    }

    public class ProductTypeDto
    {
        public int ProductTypeId { get; set; }
        public string TypeName { get; set; } = string.Empty;
        public string? TypeDescription { get; set; }
        public int ProductCategoryId { get; set; }
        public bool IsActive { get; set; }
    }

    public class ProductTypeWithCategoryDto : ProductTypeDto
    {
        public ProductCategoryDto ProductCategory { get; set; } = new ProductCategoryDto();
    }

    public class SizeTypeDto
    {
        public int SizeTypeId { get; set; }
        public string SizeTypeName { get; set; } = string.Empty;
        public string? SizeTypeDescription { get; set; }
        public bool IsActive { get; set; }
    }

    public class ProductSizeDto
    {
        public int ProductSizeId { get; set; }
        public string SizeName { get; set; } = string.Empty;
        public string? SizeDescription { get; set; }
        public int SizeTypeId { get; set; }
        public int? SortOrder { get; set; }
        public bool IsActive { get; set; }
    }

    public class ProductColorDto
    {
        public int ProductColorId { get; set; }
        public string ColorName { get; set; } = string.Empty;
        public string? ColorDescription { get; set; }
        public string? HexCode { get; set; }
        public bool IsActive { get; set; }
    }

    // DTOs for creating lookup data
    public class CreateCategoryDto
    {
        [Required(ErrorMessage = "Category name is required")]
        [StringLength(100, MinimumLength = 2)]
        public string CategoryName { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? CategoryDescription { get; set; }
        
        // BUSINESS RULE: When creating a category, you must assign types to it
        [Required(ErrorMessage = "At least one type must be assigned to the category")]
        [MinLength(1, ErrorMessage = "At least one type must be assigned to the category")]
        public List<CreateTypeDto> InitialTypes { get; set; } = new List<CreateTypeDto>();
    }

    public class CreateTypeDto
    {
        [Required(ErrorMessage = "Type name is required")]
        [StringLength(100, MinimumLength = 2)]
        public string TypeName { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? TypeDescription { get; set; }
        
        // This will be set when creating with category
        public int? ProductCategoryId { get; set; }
    }

    public class CreateSizeTypeDto
    {
        [Required(ErrorMessage = "Size type name is required")]
        [StringLength(100, MinimumLength = 2)]
        public string SizeTypeName { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? SizeTypeDescription { get; set; }
        
        // BUSINESS RULE: When creating a size type, you must define the sizes for it
        [Required(ErrorMessage = "At least one size must be defined for the size type")]
        [MinLength(1, ErrorMessage = "At least one size must be defined for the size type")]
        public List<CreateSizeDto> InitialSizes { get; set; } = new List<CreateSizeDto>();
    }

    public class CreateSizeDto
    {
        [Required(ErrorMessage = "Size name is required")]
        [StringLength(50, MinimumLength = 1)]
        public string SizeName { get; set; } = string.Empty;
        
        [StringLength(200)]
        public string? SizeDescription { get; set; }
        
        public int? SortOrder { get; set; }
        
        // This will be set when creating with size type
        public int? SizeTypeId { get; set; }
    }

    public class CreateColorDto
    {
        [Required(ErrorMessage = "Color name is required")]
        [StringLength(50, MinimumLength = 2)]
        public string ColorName { get; set; } = string.Empty;
        
        [StringLength(200)]
        public string? ColorDescription { get; set; }
        
        [StringLength(7)]
        [RegularExpression(@"^#[0-9A-Fa-f]{6}$", ErrorMessage = "Color code must be a valid hex color")]
        public string? HexCode { get; set; }
    }

    // Request DTOs for assignments
    public class AssignSizesToProductDto
    {
        [Required]
        public int ProductId { get; set; }
        
        [Required]
        [MinLength(1, ErrorMessage = "At least one size must be selected")]
        public List<int> SizeIds { get; set; } = new List<int>();
    }

    public class AssignColorsToProductDto
    {
        [Required]
        public int ProductId { get; set; }
        
        [Required]
        [MinLength(1, ErrorMessage = "At least one color must be selected")]
        public List<int> ColorIds { get; set; } = new List<int>();
    }

    // Response DTO for getting sizes by size type
    public class SizesByTypeDto
    {
        public int SizeTypeId { get; set; }
        public string SizeTypeName { get; set; } = string.Empty;
        public List<ProductSizeDto> Sizes { get; set; } = new List<ProductSizeDto>();
    }

    // Response DTO for getting types by category
    public class TypesByCategoryDto
    {
        public int ProductCategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public List<ProductTypeDto> Types { get; set; } = new List<ProductTypeDto>();
    }
}
