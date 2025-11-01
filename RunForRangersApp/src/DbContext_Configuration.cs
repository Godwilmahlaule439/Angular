using Microsoft.EntityFrameworkCore;
using RunForRangersAPI.Models.ProductModels;

namespace RunForRangersAPI.Data
{
    public partial class RunForRangersDBContext : DbContext
    {
        // Add these DbSets to your existing DbContext
        
        // Product-related DbSets
        public DbSet<Product> Product { get; set; }
        public DbSet<ProductCategory> ProductCategory { get; set; }
        public DbSet<ProductType> ProductType { get; set; }
        public DbSet<ProductSize> ProductSize { get; set; }
        public DbSet<ProductColour> ProductColour { get; set; }
        public DbSet<ProductSizeAssignment> ProductSizeAssignment { get; set; }
        public DbSet<ProductColourAssignment> ProductColourAssignment { get; set; }

        // Add this method to your existing OnModelCreating method
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Call any existing configuration first
            base.OnModelCreating(modelBuilder);

            // Configure Product entity
            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasKey(e => e.ProductId);
                
                entity.Property(e => e.ProductName)
                    .IsRequired()
                    .HasMaxLength(100);
                
                entity.Property(e => e.ProductDescription)
                    .HasMaxLength(500);
                
                entity.Property(e => e.Price)
                    .HasColumnType("decimal(18,2)")
                    .IsRequired();
                
                entity.Property(e => e.ProductImage)
                    .HasMaxLength(255)
                    .HasDefaultValue("default-product.png");

                entity.Property(e => e.CreatedDate)
                    .HasDefaultValueSql("GETUTCDATE()");

                // Configure relationships
                entity.HasOne(d => d.ProductCategory)
                    .WithMany(p => p.Products)
                    .HasForeignKey(d => d.ProductCategoryId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(d => d.ProductType)
                    .WithMany(p => p.Products)
                    .HasForeignKey(d => d.ProductTypeId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(d => d.PrimaryProductSize)
                    .WithMany(p => p.PrimaryProducts)
                    .HasForeignKey(d => d.PrimaryProductSizeId)
                    .OnDelete(DeleteBehavior.SetNull);

                entity.HasOne(d => d.PrimaryProductColour)
                    .WithMany(p => p.PrimaryProducts)
                    .HasForeignKey(d => d.PrimaryProductColourId)
                    .OnDelete(DeleteBehavior.SetNull);

                // Indexes for performance
                entity.HasIndex(e => e.ProductCategoryId);
                entity.HasIndex(e => e.ProductTypeId);
                entity.HasIndex(e => e.ProductName);
            });

            // Configure ProductCategory entity
            modelBuilder.Entity<ProductCategory>(entity =>
            {
                entity.HasKey(e => e.ProductCategoryId);
                
                entity.Property(e => e.CategoryName)
                    .IsRequired()
                    .HasMaxLength(50);
                
                entity.Property(e => e.CategoryDescription)
                    .HasMaxLength(200);

                entity.Property(e => e.IsActive)
                    .HasDefaultValue(true);

                // Unique constraint on category name
                entity.HasIndex(e => e.CategoryName).IsUnique();
            });

            // Configure ProductType entity
            modelBuilder.Entity<ProductType>(entity =>
            {
                entity.HasKey(e => e.ProductTypeId);
                
                entity.Property(e => e.TypeName)
                    .IsRequired()
                    .HasMaxLength(50);
                
                entity.Property(e => e.TypeDescription)
                    .HasMaxLength(200);

                entity.Property(e => e.IsActive)
                    .HasDefaultValue(true);

                // Configure relationship
                entity.HasOne(d => d.ProductCategory)
                    .WithMany(p => p.ProductTypes)
                    .HasForeignKey(d => d.ProductCategoryId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Composite unique constraint (type name + category)
                entity.HasIndex(e => new { e.TypeName, e.ProductCategoryId }).IsUnique();
            });

            // Configure ProductSize entity
            modelBuilder.Entity<ProductSize>(entity =>
            {
                entity.HasKey(e => e.ProductSizeId);
                
                entity.Property(e => e.SizeName)
                    .IsRequired()
                    .HasMaxLength(20);
                
                entity.Property(e => e.SizeDescription)
                    .HasMaxLength(100);

                entity.Property(e => e.IsActive)
                    .HasDefaultValue(true);

                // Unique constraint on size name
                entity.HasIndex(e => e.SizeName).IsUnique();
            });

            // Configure ProductColour entity
            modelBuilder.Entity<ProductColour>(entity =>
            {
                entity.HasKey(e => e.ProductColourId);
                
                entity.Property(e => e.ColourName)
                    .IsRequired()
                    .HasMaxLength(30);
                
                entity.Property(e => e.ColourDescription)
                    .HasMaxLength(100);

                entity.Property(e => e.ColourCode)
                    .HasMaxLength(7);

                entity.Property(e => e.IsActive)
                    .HasDefaultValue(true);

                // Unique constraint on colour name
                entity.HasIndex(e => e.ColourName).IsUnique();
            });

            // Configure ProductSizeAssignment entity
            modelBuilder.Entity<ProductSizeAssignment>(entity =>
            {
                entity.HasKey(e => e.AssignmentId);

                entity.Property(e => e.AssignedDate)
                    .HasDefaultValueSql("GETUTCDATE()");

                // Configure relationships
                entity.HasOne(d => d.Product)
                    .WithMany(p => p.SizeAssignments)
                    .HasForeignKey(d => d.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(d => d.ProductSize)
                    .WithMany(p => p.ProductAssignments)
                    .HasForeignKey(d => d.ProductSizeId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Unique constraint to prevent duplicate assignments
                entity.HasIndex(e => new { e.ProductId, e.ProductSizeId }).IsUnique();
            });

            // Configure ProductColourAssignment entity
            modelBuilder.Entity<ProductColourAssignment>(entity =>
            {
                entity.HasKey(e => e.AssignmentId);

                entity.Property(e => e.AssignedDate)
                    .HasDefaultValueSql("GETUTCDATE()");

                // Configure relationships
                entity.HasOne(d => d.Product)
                    .WithMany(p => p.ColourAssignments)
                    .HasForeignKey(d => d.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(d => d.ProductColour)
                    .WithMany(p => p.ProductAssignments)
                    .HasForeignKey(d => d.ProductColourId)
                    .OnDelete(DeleteBehavior.Cascade);

                // Unique constraint to prevent duplicate assignments
                entity.HasIndex(e => new { e.ProductId, e.ProductColourId }).IsUnique();
            });

            // Add any other existing model configurations here
        }

        // Optional: Add seed data
        protected void SeedProductData(ModelBuilder modelBuilder)
        {
            // Seed Categories
            modelBuilder.Entity<ProductCategory>().HasData(
                new ProductCategory { ProductCategoryId = 1, CategoryName = "Clothing", CategoryDescription = "Apparel and clothing items", IsActive = true },
                new ProductCategory { ProductCategoryId = 2, CategoryName = "Electronics", CategoryDescription = "Electronic devices and accessories", IsActive = true },
                new ProductCategory { ProductCategoryId = 3, CategoryName = "Sports", CategoryDescription = "Sports and fitness equipment", IsActive = true },
                new ProductCategory { ProductCategoryId = 4, CategoryName = "Accessories", CategoryDescription = "Various accessories and add-ons", IsActive = true }
            );

            // Seed Types
            modelBuilder.Entity<ProductType>().HasData(
                new ProductType { ProductTypeId = 1, TypeName = "T-Shirt", TypeDescription = "Casual t-shirts", ProductCategoryId = 1, IsActive = true },
                new ProductType { ProductTypeId = 2, TypeName = "Jacket", TypeDescription = "Jackets and outerwear", ProductCategoryId = 1, IsActive = true },
                new ProductType { ProductTypeId = 3, TypeName = "Headphones", TypeDescription = "Audio headphones", ProductCategoryId = 2, IsActive = true },
                new ProductType { ProductTypeId = 4, TypeName = "Running Shoes", TypeDescription = "Athletic running footwear", ProductCategoryId = 3, IsActive = true }
            );

            // Seed Sizes
            modelBuilder.Entity<ProductSize>().HasData(
                new ProductSize { ProductSizeId = 1, SizeName = "XS", SizeDescription = "Extra Small", SortOrder = 1, IsActive = true },
                new ProductSize { ProductSizeId = 2, SizeName = "S", SizeDescription = "Small", SortOrder = 2, IsActive = true },
                new ProductSize { ProductSizeId = 3, SizeName = "M", SizeDescription = "Medium", SortOrder = 3, IsActive = true },
                new ProductSize { ProductSizeId = 4, SizeName = "L", SizeDescription = "Large", SortOrder = 4, IsActive = true },
                new ProductSize { ProductSizeId = 5, SizeName = "XL", SizeDescription = "Extra Large", SortOrder = 5, IsActive = true },
                new ProductSize { ProductSizeId = 6, SizeName = "XXL", SizeDescription = "Double Extra Large", SortOrder = 6, IsActive = true }
            );

            // Seed Colours
            modelBuilder.Entity<ProductColour>().HasData(
                new ProductColour { ProductColourId = 1, ColourName = "Black", ColourDescription = "Classic black", ColourCode = "#000000", IsActive = true },
                new ProductColour { ProductColourId = 2, ColourName = "White", ColourDescription = "Pure white", ColourCode = "#FFFFFF", IsActive = true },
                new ProductColour { ProductColourId = 3, ColourName = "Red", ColourDescription = "Vibrant red", ColourCode = "#FF0000", IsActive = true },
                new ProductColour { ProductColourId = 4, ColourName = "Blue", ColourDescription = "Classic blue", ColourCode = "#0000FF", IsActive = true },
                new ProductColour { ProductColourId = 5, ColourName = "Green", ColourDescription = "Forest green", ColourCode = "#008000", IsActive = true },
                new ProductColour { ProductColourId = 6, ColourName = "Grey", ColourDescription = "Neutral grey", ColourCode = "#808080", IsActive = true }
            );
        }
    }
}
