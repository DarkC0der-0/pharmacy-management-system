/**
 * Test Script for Comparison Mode Fixes
 * 
 * This script tests the fixes made to the reports page comparison mode functionality.
 * It focuses on verifying that array checking and safeNestedValue usage is working correctly.
 */

// Test Case 1: Verify safeNestedValue with string paths
console.log('Test Case 1: safeNestedValue with string paths');
const testObj1 = {
  customer: {
    name: 'John Doe',
    stats: {
      visits: 5,
      spend: 100
    }
  }
};
const result1 = safeNestedValue(testObj1, 'customer.stats.visits', 0);
console.log(`Expected: 5, Actual: ${result1}`);
console.assert(result1 === 5, 'safeNestedValue with string path failed');

// Test Case 2: Verify safeNestedValue with array paths (backward compatibility)
console.log('\nTest Case 2: safeNestedValue with array paths');
const testObj2 = {
  products: [
    { name: 'Product A', price: 10 },
    { name: 'Product B', price: 20 }
  ]
};
const result2 = safeNestedValue(testObj2, ['products', 0, 'price'], 0);
console.log(`Expected: 10, Actual: ${result2}`);
console.assert(result2 === 10, 'safeNestedValue with array path failed');

// Test Case 3: Verify safeArrayLength with null/undefined
console.log('\nTest Case 3: safeArrayLength with null/undefined');
const result3a = safeArrayLength(null);
const result3b = safeArrayLength(undefined);
const result3c = safeArrayLength([1, 2, 3]);
console.log(`Expected: 0, 0, 3, Actual: ${result3a}, ${result3b}, ${result3c}`);
console.assert(result3a === 0 && result3b === 0 && result3c === 3, 'safeArrayLength failed');

// Test Case 4: Verify customer data sorting and access
console.log('\nTest Case 4: Customer data sorting and access');
const testCustomerData = {
  customerData: [
    { name: 'Customer A', totalSpend: 50, totalVisits: 2 },
    { name: 'Customer B', totalSpend: 200, totalVisits: 5 },
    { name: 'Customer C', totalSpend: 100, totalVisits: 3 }
  ]
};

// Sort by totalSpend
const sortedBySpend = [...testCustomerData.customerData].sort(
  (a, b) => safeNumber(b.totalSpend || 0) - safeNumber(a.totalSpend || 0)
);
const topCustomerBySpend = safeNestedValue(sortedBySpend, '0.name', 'No customer');
console.log(`Expected top customer by spend: Customer B, Actual: ${topCustomerBySpend}`);
console.assert(topCustomerBySpend === 'Customer B', 'Customer sorting by spend failed');

// Test Case 5: Verify comparison metrics with array checking
console.log('\nTest Case 5: Comparison metrics with array checking');
const testReportData = {
  lowStockItems: [{ id: 1 }, { id: 2 }],
  expiringItems: [{ id: 3 }]
};
const testComparisonData = {
  lowStockItems: null,
  expiringItems: undefined
};

const lowStockCurrent = safeArrayLength(Array.isArray(testReportData.lowStockItems) ? testReportData.lowStockItems : []);
const lowStockPrevious = safeArrayLength(Array.isArray(testComparisonData.lowStockItems) ? testComparisonData.lowStockItems : []);
const expiringCurrent = safeArrayLength(Array.isArray(testReportData.expiringItems) ? testReportData.expiringItems : []);
const expiringPrevious = safeArrayLength(Array.isArray(testComparisonData.expiringItems) ? testComparisonData.expiringItems : []);

console.log(`Expected low stock: 2, 0, Actual: ${lowStockCurrent}, ${lowStockPrevious}`);
console.log(`Expected expiring: 1, 0, Actual: ${expiringCurrent}, ${expiringPrevious}`);
console.assert(lowStockCurrent === 2 && lowStockPrevious === 0, 'Low stock array checking failed');
console.assert(expiringCurrent === 1 && expiringPrevious === 0, 'Expiring array checking failed');

console.log('\nAll tests completed. Check for any assertion failures above.');
