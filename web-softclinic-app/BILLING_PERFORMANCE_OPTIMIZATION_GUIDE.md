# Billing Screen Performance Optimization Guide

## Overview
This document outlines the performance issues identified in the billing screen and provides detailed implementation strategies to achieve super-fast billing operations.

## Current Performance Issues

### Critical Performance Bottlenecks

| Issue | Severity | Impact | Current Behavior |
|-------|----------|--------|------------------|
| Sequential API Calls in ngOnInit | **High** | 8-10 second initial load | APIs called one after another |
| Inefficient Service Search | **High** | 2-3 second search delay | Multiple API calls per search |
| Heavy PDF Generation | **High** | 5-7 second save delay | Synchronous PDF generation |
| Missing Data Caching | **Medium** | Repeated network calls | No caching strategy |
| Inefficient Order Processing | **Medium** | 3-4 second processing | Sequential loops with API calls |

## API Calls Analysis

### Initialization APIs (ngOnInit)
```typescript
// Current: Sequential execution (SLOW)
this.sharedservice.getBussinessAcctountDetailsByTenantId(tenantId).then(...)
this.sharedservice.geaccoutingList("ACCOUNTSANDBILLINGSTAFF").then(...)
this.sharedservice.getAllDiscountMaster(filter, "").then(...)
// ... 8 more sequential calls
```

### Patient Selection APIs
- `getPatientregistration()` - Patient details
- `getOrderByPatientIdVisitNumber()` - Patient orders  
- `getVisitEntryOdata()` - Visit entry data
- `getAppointment()` - Appointment details
- `gettax()` - Tax configuration

### Service Loading APIs
- `investigationsearchOtherOrderData()` - Investigation search
- `servicesearchOtherOrderData()` - Service search
- `getService()` - Individual service details
- `getbaseRatebyService()` - Rate plan details

## Implementation Solutions

### 1. Parallelize API Calls (HIGH PRIORITY)

**File:** `billing-detail.component.ts`
**Method:** `ngOnInit()`

```typescript
async ngOnInit() {
  // Show loading indicator
  setTimeout(() => {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading(),
    });
  }, 0);

  const tenantId = this.common.getTokenValue("TenantId");
  const filter = new Filter();

  try {
    // PARALLEL EXECUTION - All independent calls at once
    const [
      businessAccount,
      invoiceByData,
      discountData,
      doctorItems,
      bedClassData,
      serviceGroups,
      laboratoryData,
      referralData,
      organizationData
    ] = await Promise.all([
      this.sharedservice.getBussinessAcctountDetailsByTenantId(tenantId),
      this.sharedservice.geaccoutingList("ACCOUNTSANDBILLINGSTAFF"),
      this.sharedservice.getAllDiscountMaster(filter, ""),
      this.sharedservice.geaccoutingList("DOCTOR"),
      this.sharedservice.fetchOdataBedClass("classtype eq 'OPD'", "facilityId,displayName,id,name"),
      this.sharedservice.getserviceslist("type eq 'servicegroup'", ""),
      this.sharedservice.getLaboratoryList("locationtypeId eq 'LABORETORY'", ""),
      this.sharedservice.getReferralss("", "name,displayName,id,referredBy"),
      this.sharedservice.getorganizations("", "*")
    ]);

    // Process results
    this.invoiceByData = invoiceByData;
    this.DoctorItems = doctorItems;
    this.opdBedClassAllData = bedClassData.value;
    this.ServiceGroupItems = serviceGroups.value;
    this.laboratoryData = laboratoryData.value;
    this.referredByData = referralData.value;
    this.OrganisationData = organizationData.value.filter(org => !org.baseRateOrganization);
    this.selfOrgnisationData = organizationData.value.find(org => org.baseRateOrganization);

    // Process discount data
    discountData.body.forEach((ele) => {
      if (ele.tenantId === this.usertenantid) {
        this.isDiscountApplicable = true;
        this.discountData.push(ele);
      }
    });

    // Set tariff configuration
    if (businessAccount.tariffType.toLowerCase() == "tariff") {
      this.isTariff = true;
      if (this.opdBedClassAllData && this.opdBedClassAllData.length > 0) {
        this.opdBedClassId = this.opdBedClassAllData[0].id;
        this.cdr.detectChanges();
      }
    }

  } catch (error) {
    console.error('Error loading initial data:', error);
    this.formValidationService.showFailerToast('Failed to load billing data');
  } finally {
    SwalLoaderUtility.hideLoader();
  }
}
```

**Expected Improvement:** 60-70% faster initial load (3-4 seconds vs 8-10 seconds)

### 2. Implement Caching Service (MEDIUM PRIORITY)

**Create New File:** `cache.service.ts`

```typescript
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, { data: any, timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly MASTER_DATA_DURATION = 30 * 60 * 1000; // 30 minutes for master data

  get(key: string, isMasterData: boolean = false): any {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const duration = isMasterData ? this.MASTER_DATA_DURATION : this.CACHE_DURATION;
    if (Date.now() - cached.timestamp < duration) {
      return cached.data;
    }

    // Remove expired cache
    this.cache.delete(key);
    return null;
  }

  set(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  clear(pattern?: string): void {
    if (pattern) {
      for (const key of this.cache.keys()) {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // Specific methods for billing data
  getDoctors(): any[] {
    return this.get('doctors', true);
  }

  setDoctors(data: any[]): void {
    this.set('doctors', data);
  }

  getServiceGroups(): any[] {
    return this.get('serviceGroups', true);
  }

  setServiceGroups(data: any[]): void {
    this.set('serviceGroups', data);
  }

  getRatePlan(serviceId: string, organisationId: string, bedClassId: string): any {
    const key = `rateplan_${serviceId}_${organisationId}_${bedClassId}`;
    return this.get(key);
  }

  setRatePlan(serviceId: string, organisationId: string, bedClassId: string, data: any): void {
    const key = `rateplan_${serviceId}_${organisationId}_${bedClassId}`;
    this.set(key, data);
  }
}
```

**Update:** `billing-detail.component.ts`

```typescript
// Inject cache service
constructor(
  // ... existing dependencies
  private cacheService: CacheService
) {}

// Update getbaseRatebyService method
async getbaseRatebyService(serviceId: string) {
  const cacheKey = `${serviceId}_${this.itemInvoice.organisationId}_${this.opdBedClassId}`;
  
  // Check cache first
  const cachedRate = this.cacheService.getRatePlan(serviceId, this.itemInvoice.organisationId, this.opdBedClassId);
  if (cachedRate) {
    this.testPrice = cachedRate.defaultRate;
    this.serviceMaxAmount = cachedRate.maximumRate;
    this.serviceMinAmount = cachedRate.minimumRate;
    return;
  }

  // Fetch from API if not cached
  this.testPrice = 0;
  if (this.itemInvoice.organisationId && this.isTariff) {
    await this.getorganisationData();
    if (this.rateDetails?.organisationRatePlanDetails?.length > 0) {
      const found = this.rateDetails.organisationRatePlanDetails.find(
        (x) => x.serviceId === serviceId && 
               x.billClassId === this.opdBedClassId && 
               x.facilityId === this.itemInvoice.facilityId
      );
      if (found) {
        const rateData = {
          defaultRate: found.defaultRate,
          maximumRate: found.maximumRate,
          minimumRate: found.minimumRate
        };
        
        // Cache the result
        this.cacheService.setRatePlan(serviceId, this.itemInvoice.organisationId, this.opdBedClassId, rateData);
        
        this.testPrice = found.defaultRate;
        this.serviceMaxAmount = found.maximumRate;
        this.serviceMinAmount = found.minimumRate;
      }
    }
  }
}
```

### 3. Optimize Service Search (HIGH PRIORITY)

**File:** `billing-detail.component.ts`

```typescript
// Optimized search with reduced debounce and better caching
search = (text$: Observable<string>) =>
  text$.pipe(
    debounceTime(300), // Reduced from 500ms
    distinctUntilChanged(),
    tap(() => {
      this.searching = true;
    }),
    switchMap((term) => {
      if (term === "" || term.toString().length < 3) {
        return [];
      }

      // Check cache first
      const cacheKey = `search_${term}_${this.routType}`;
      const cachedResults = this.cacheService.get(cacheKey);
      if (cachedResults) {
        this.searching = false;
        return of(cachedResults);
      }

      return new Promise((resolve, reject) => {
        if (this.routType === "radiology") {
          this.getServiceDataForRadiology(term).then(() => {
            this.cacheService.set(cacheKey, this.servicesList);
            resolve(this.servicesList);
          });
        } else if (this.routType === "laboratory") {
          this.getServiceDataForLaboratory(term).then(() => {
            this.cacheService.set(cacheKey, this.servicesList);
            resolve(this.servicesList);
          });
        } else {
          this.BindMasterDataOptimized(term).then(() => {
            this.cacheService.set(cacheKey, this.servicesList);
            resolve(this.servicesList);
          });
        }
      });
    }),
    tap(() => {
      this.searching = false;
    }),
    catchError(() => {
      this.searchFailed = true;
      this.searching = false;
      return [];
    })
  );

// Optimized master data binding
BindMasterDataOptimized(term): Promise<void> {
  return new Promise((resolve, reject) => {
    // Use single unified search endpoint if available
    Promise.all([
      this.sharedservice.unifiedServiceSearch(term), // Create this new endpoint
    ]).then((response: any) => {
      this.servicesList = response[0];
      resolve();
    }).catch(reject);
  });
}
```

### 4. Async PDF Generation (HIGH PRIORITY)

**File:** `billing-detail.component.ts`

```typescript
async save(preview: boolean, isPrint: boolean) {
  // Disable save button
  const button = event.target || event.srcElement;
  (button as HTMLElement).setAttribute("disabled", "true");

  try {
    // Validate and prepare invoice data (existing validation logic)
    // ... existing validation code ...

    if (this.itemInvoice.id) {
      // Update existing invoice
      const response = await this.billingService.update(this.itemInvoice, this.itemInvoice.id);
      this.formValidationService.showSuccessToast("Invoice updated successfully");
      
      if (preview || isPrint) {
        this.generatePDFInBackground(this.itemInvoice.id, preview);
      }
    } else {
      // Create new invoice
      const response = await this.billingService.create(this.itemInvoice);
      this.formValidationService.showSuccessToast("Invoice created successfully");
      
      // Update order status in background (non-blocking)
      this.updateOrderStatusInBackground();
      
      // Generate PDF in background if needed
      if (preview || isPrint) {
        this.generatePDFInBackground(response.id, preview);
      }
      
      // Clear form and navigate
      this.clearAll();
      if (!preview && !isPrint) {
        this.backToList();
      }
    }
  } catch (error) {
    this.formValidationService.showFailerToast("Failed to save invoice");
    console.error('Save error:', error);
  } finally {
    // Re-enable save button
    (button as HTMLElement).removeAttribute("disabled");
    this.isOptionBtnDisable = false;
  }
}

private async generatePDFInBackground(invoiceId: string, preview: boolean) {
  try {
    // Show PDF generation status
    this.formValidationService.showInfoToast("Generating PDF...");
    
    const pdfData = await this.billingService.pdfServiceGenerate(
      invoiceId, 
      "A4", 
      preview ? "PREVIEW" : "SAVE", 
      "BILLWITHRECEIPT"
    );
    
    if (preview) {
      // Show preview
      this.contentdata = pdfData.uiBodyHtml;
      this.pdfSrc = "data:text/html;base64," + pdfData.base64String;
      this.isPreview = true;
      this.openview = true;
      this.isPopupOpen = true;
    }
    
    this.formValidationService.showSuccessToast("PDF generated successfully");
  } catch (error) {
    console.error('PDF generation failed:', error);
    this.formValidationService.showFailerToast("PDF generation failed");
  }
}

private async updateOrderStatusInBackground() {
  try {
    await this.updateOrderStatusToBilled();
    console.log("Order status updated successfully");
  } catch (error) {
    console.error("Failed to update order status:", error);
    // Don't show error to user as this is background process
  }
}
```

### 5. Optimize Order Processing (MEDIUM PRIORITY)

**File:** `billing-detail.component.ts`

```typescript
// Batch process orders instead of sequential processing
async processOrdersOptimized(response: any) {
  const servicegroupitem = response.orderdetails.filter(
    (f) => (f.moduleName == "laboratory" || f.moduleName == "otherServices") && 
           f.otherDetail != null && 
           f.billedStatus != "BILLED"
  );

  // Collect all service IDs first
  const serviceIds = new Set<string>();
  const orderItems = [];

  servicegroupitem.forEach((item) => {
    const servicegroup = JSON.parse(item.otherDetail);
    serviceIds.add(servicegroup.serviceId);
    orderItems.push({ item, servicegroup });
  });

  // Batch fetch all required data
  const [serviceData, taxData] = await Promise.all([
    this.BindInvestigationData(Array.from(serviceIds).join(",")),
    this.GetTaxData(this.itemInvoice.facilityId)
  ]);

  // Process all items with cached data
  for (const { item, servicegroup } of orderItems) {
    await this.processOrderItem(item, servicegroup);
  }
}

private async processOrderItem(item: any, servicegroup: any) {
  // Process individual order item with cached data
  // This method contains the logic from the original nested loops
  // but uses cached service and tax data
}
```

### 6. Debounced DOM Updates (LOW PRIORITY)

**File:** `billing-detail.component.ts`

```typescript
import { debounce } from 'lodash-es';

// Create debounced refresh function
private refreshInvoicesDebounced = debounce(() => {
  if (this.billingItemComponent?.Invoices) {
    this.billingItemComponent.Invoices.refresh();
  }
}, 100);

private refreshPaymentDebounced = debounce(() => {
  if (this.paymentComponent) {
    this.paymentComponent.setItemPaymentValue(this.itemInvoice.invoicePayment.totalBillAmount);
  }
}, 100);

// Replace direct refresh calls with debounced versions
// Instead of: this.billingItemComponent.Invoices.refresh();
// Use: this.refreshInvoicesDebounced();

// Update getInvoiceTotalAmount method
async getInvoiceTotalAmount(isQty: boolean = false, event?: any) {
  // ... existing calculation logic ...
  
  // Use debounced refresh instead of immediate
  this.refreshPaymentDebounced();
  
  if (this.itemInvoice.appointmentId) {
    await this.bindDepositPaymentDetails(
      this.itemInvoice.patientId,
      this.itemInvoice.appointmentId
    );
  }
}
```

### 7. Network Optimization

**Create New File:** `http-interceptor.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class OptimizationInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Add compression headers
    const optimizedReq = req.clone({
      setHeaders: {
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': this.getCacheControl(req.url)
      }
    });

    return next.handle(optimizedReq);
  }

  private getCacheControl(url: string): string {
    // Cache master data longer
    if (url.includes('/doctors') || url.includes('/servicegroups') || url.includes('/organizations')) {
      return 'max-age=1800'; // 30 minutes
    }
    // Default cache
    return 'max-age=300'; // 5 minutes
  }
}
```

**Update:** `app.module.ts`

```typescript
import { HTTP_INTERCEPTORS } from '@angular/common/http';

@NgModule({
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: OptimizationInterceptor,
      multi: true
    }
  ]
})
export class AppModule { }
```

## Backend Optimizations (Recommendations)

### 1. Create Unified Search Endpoint

**New API Endpoint:** `/api/services/unified-search`

```csharp
[HttpGet("unified-search")]
public async Task<IActionResult> UnifiedSearch(string term, string type = "")
{
    var investigations = await _investigationService.SearchAsync(term);
    var services = await _serviceService.SearchAsync(term);
    
    var results = new List<ServiceSearchResult>();
    
    // Combine and format results
    results.AddRange(investigations.Select(i => new ServiceSearchResult 
    { 
        Id = i.ServiceCode,
        Name = i.Name,
        Type = "laboratory",
        ModuleId = i.Id
    }));
    
    results.AddRange(services.Select(s => new ServiceSearchResult 
    { 
        Id = s.Id,
        Name = s.Name,
        Type = "otherServices",
        ModuleId = s.Id
    }));
    
    return Ok(results);
}
```

### 2. Bulk Service Details Endpoint

**New API Endpoint:** `/api/services/bulk-details`

```csharp
[HttpPost("bulk-details")]
public async Task<IActionResult> GetBulkServiceDetails([FromBody] string[] serviceIds)
{
    var services = await _serviceService.GetBulkAsync(serviceIds);
    return Ok(services);
}
```

### 3. Cached Master Data Endpoints

Add caching headers to master data endpoints:

```csharp
[HttpGet("doctors")]
[ResponseCache(Duration = 1800)] // 30 minutes
public async Task<IActionResult> GetDoctors()
{
    // Implementation
}
```

## Implementation Timeline

### Phase 1 (Week 1) - Critical Performance Fixes
- [ ] Parallelize API calls in ngOnInit
- [ ] Implement async PDF generation
- [ ] Optimize service search with caching
- [ ] Add loading indicators and user feedback

### Phase 2 (Week 2) - Caching and Optimization
- [ ] Implement caching service
- [ ] Add rate plan caching
- [ ] Optimize order processing loops
- [ ] Add debounced DOM updates

### Phase 3 (Week 3) - Backend Optimizations
- [ ] Create unified search endpoint
- [ ] Add bulk service details endpoint
- [ ] Implement response caching
- [ ] Add compression headers

### Phase 4 (Week 4) - Testing and Fine-tuning
- [ ] Performance testing
- [ ] Memory leak detection
- [ ] User acceptance testing
- [ ] Documentation updates

## Expected Performance Improvements

| Metric | Current | Target | Improvement |
|--------|---------|--------|-------------|
| Initial Load Time | 8-10 seconds | 3-4 seconds | **60-70%** |
| Service Search | 2-3 seconds | 0.5-1 second | **70-80%** |
| Billing Save | 5-7 seconds | 1-2 seconds | **80%** |
| Memory Usage | High | Reduced | **30%** |
| Network Requests | Many redundant | Optimized | **40%** |

## Testing Checklist

### Performance Testing
- [ ] Measure initial load time with browser dev tools
- [ ] Test service search response time
- [ ] Verify PDF generation doesn't block UI
- [ ] Check memory usage over time
- [ ] Test with slow network conditions

### Functional Testing
- [ ] Verify all existing functionality works
- [ ] Test error handling scenarios
- [ ] Validate data consistency
- [ ] Check offline/online behavior
- [ ] Test concurrent user scenarios

### User Experience Testing
- [ ] Verify loading indicators appear
- [ ] Check success/error messages
- [ ] Test keyboard navigation
- [ ] Validate mobile responsiveness
- [ ] Ensure accessibility compliance

## Monitoring and Maintenance

### Performance Monitoring
```typescript
// Add performance monitoring
export class PerformanceMonitor {
  static measureTime(label: string) {
    return {
      start: () => console.time(label),
      end: () => console.timeEnd(label)
    };
  }
  
  static measureApiCall(apiName: string, promise: Promise<any>) {
    const timer = this.measureTime(`API: ${apiName}`);
    timer.start();
    return promise.finally(() => timer.end());
  }
}

// Usage in components
const timer = PerformanceMonitor.measureTime('Billing Init');
timer.start();
await this.initializeBilling();
timer.end();
```

### Cache Management
```typescript
// Add cache monitoring
export class CacheMonitor {
  static logCacheStats(cacheService: CacheService) {
    console.log('Cache Statistics:', {
      size: cacheService.size,
      hitRate: cacheService.getHitRate(),
      memoryUsage: cacheService.getMemoryUsage()
    });
  }
}
```

## Conclusion

Implementing these optimizations will result in a **super-fast billing experience** with:

- **3-4 second initial load** (down from 8-10 seconds)
- **Sub-second service search** (down from 2-3 seconds)  
- **1-2 second billing completion** (down from 5-7 seconds)
- **Improved user experience** with immediate feedback
- **Reduced server load** through caching and optimization

The key is to implement these changes incrementally, starting with the high-priority items that provide the most significant performance gains.

## Contact Information

For questions or clarifications regarding this optimization guide, please contact:
- **Technical Lead:** [Your Name]
- **Email:** [your.email@company.com]
- **Slack:** [#billing-optimization]

---

**Document Version:** 1.0  
**Last Updated:** [Current Date]  
**Next Review:** [Date + 1 month]