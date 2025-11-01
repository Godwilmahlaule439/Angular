# Image Upload Debugging Guide

## What We Fixed:

### 1. Employee Dashboard Component ✅
- **Fixed**: `getImageUrl` was adding extra `/UploadedImages/` to paths
- **Before**: `https://localhost:7158/UploadedImages/UploadedImages/filename.png`
- **After**: `https://localhost:7158/UploadedImages/filename.png`

### 2. Create Employee Component ✅
- **Fixed**: Added proper path cleaning to remove leading slashes
- **Now handles**: Both server paths and base64 preview images

### 3. Update Employee Component ✅
- **Fixed**: Same path cleaning as create component

## To Test Your Fix:

1. **Start your Angular app**: `ng serve` (already running)
2. **Start your ASP.NET Core API** (make sure it's running on https://localhost:7158)
3. **Test the flow**:
   - Create a new employee with an image
   - Check if the image appears in the employee dashboard
   - Try editing an employee and updating their image

## Debugging Steps if Images Still Don't Show:

### 1. Check Browser Network Tab
- Look for 404 errors when loading images
- Check what URLs are being requested

### 2. Check API Response
- When creating/updating an employee, check what `employeeImage` field is returned
- It should be something like: `"UploadedImages/guid.png"`

### 3. Test Direct Image Access
- Try accessing: `https://localhost:7158/UploadedImages/your-actual-filename.png`
- This should work (you confirmed it does)

### 4. Check Console Logs
- Look for any JavaScript errors in browser console
- Check for image loading errors

## Expected Flow:

1. **Upload Image** → Saved to: `C:\Projects\RunForRangers\RunForRangers-API\wwwroot\UploadedImages\guid.png`
2. **Database Stores** → Path: `"UploadedImages/guid.png"`
3. **Frontend Constructs** → URL: `"https://localhost:7158/UploadedImages/guid.png"`
4. **Browser Loads** → Image from static file server

## Common Issues:

- **Double paths**: `/UploadedImages/UploadedImages/` (FIXED)
- **Missing slashes**: `UploadedImagesfilename.png` 
- **Incorrect base URL**: Wrong port or protocol
- **Static file serving**: Backend not configured properly (yours works)
- **CORS issues**: Cross-origin requests blocked
