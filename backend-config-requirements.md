# Backend Configuration Requirements for Image Upload

## 1. Program.cs/Startup.cs Configuration

Your ASP.NET Core backend needs to serve static files. Add this to your `Program.cs`:

```csharp
// Add this BEFORE app.Run()
app.UseStaticFiles(); // This enables serving files from wwwroot

// Optional: Add custom static file configuration
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(builder.Environment.WebRootPath, "UploadedImages")),
    RequestPath = "/UploadedImages"
});
```

## 2. CORS Configuration

Make sure CORS is properly configured to allow your Angular app:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "https://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// Use CORS
app.UseCors("AllowAngularApp");
```

## 3. Directory Permissions

Ensure the `C:\Projects\RunForRangers\RunForRangers-API\wwwroot\UploadedImages\` directory:
- Exists
- Has write permissions for the application
- Is accessible by IIS/Kestrel

## 4. File Upload Size Limits

Add to your `Program.cs`:

```csharp
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 60000000; // 60MB
});

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 60000000; // 60MB
});
```

## 5. Controller Issues Fixed

The main issues in your controller were:
- Missing proper error handling for file operations
- Inconsistent path construction for image URLs
- Missing logging for debugging

## 6. Testing Your Image Upload

1. Check if images are being saved to: `C:\Projects\RunForRangers\RunForRangers-API\wwwroot\UploadedImages\`
2. Check if images are accessible via: `https://localhost:7158/UploadedImages/[filename]`
3. Check the browser network tab for 404 errors when loading images
4. Check the backend logs for any file permission errors

## 7. Common Issues to Check

- **File Permissions**: Make sure the app can write to the UploadedImages folder
- **Static File Middleware**: Ensure `app.UseStaticFiles()` is called
- **CORS**: Make sure cross-origin requests are allowed
- **File Size**: Check if files exceed the configured limits
- **Path Construction**: Ensure paths don't have double slashes or invalid characters
