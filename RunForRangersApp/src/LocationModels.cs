using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RunForRangersAPI.Models.LocationModels
{
    public class Country
    {
        [Key]
        public int CountryId { get; set; }
        
        [Required]
        [StringLength(100)]
        public string CountryName { get; set; }
        
        [StringLength(10)]
        public string CountryCode { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        // Navigation properties
        public virtual ICollection<Province> Provinces { get; set; } = new List<Province>();
    }

    public class Province
    {
        [Key]
        public int ProvinceId { get; set; }
        
        [Required]
        [StringLength(100)]
        public string ProvinceName { get; set; }
        
        [StringLength(10)]
        public string ProvinceCode { get; set; }
        
        [Required]
        public int CountryId { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        // Navigation properties
        [ForeignKey("CountryId")]
        public virtual Country Country { get; set; }
        public virtual ICollection<City> Cities { get; set; } = new List<City>();
        public virtual ICollection<DeliveryAmount> DeliveryAmounts { get; set; } = new List<DeliveryAmount>();
    }

    public class City
    {
        [Key]
        public int CityId { get; set; }
        
        [Required]
        [StringLength(100)]
        public string CityName { get; set; }
        
        [StringLength(10)]
        public string CityCode { get; set; }
        
        [Required]
        public int ProvinceId { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        // Navigation properties
        [ForeignKey("ProvinceId")]
        public virtual Province Province { get; set; }
        public virtual ICollection<OrderAddress> OrderAddresses { get; set; } = new List<OrderAddress>();
        public virtual ICollection<UserAddress> UserAddresses { get; set; } = new List<UserAddress>();
    }
}
