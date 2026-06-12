import { test, expect } from '@playwright/test';

const services: Array<{ name: string; prefix: string }> = [
  { name: 'common-modules (generalmaster)', prefix: '/generalmaster/api' },
  { name: 'patient', prefix: '/patient/api' },
  { name: 'pharmacy', prefix: '/pharmacy/api' },
  { name: 'user-account', prefix: '/user/api' },
  { name: 'lab', prefix: '/laboratory/api' },
  { name: 'hr', prefix: '/hr/api' },
  { name: 'inventory', prefix: '/inventory/api' },
  { name: 'insurance', prefix: '/insurance/api' },
  { name: 'cpoe', prefix: '/cpoe/api' },
  { name: 'accounting-billing', prefix: '/accounts/api' },
  { name: 'notification', prefix: '/notification/api' },
  { name: 'utility', prefix: '/utility/api' },
  { name: 'business-account', prefix: '/businessaccountservice/api' },
  { name: 'lab-integration', prefix: '/labintegration/api' },
  { name: 'ipd', prefix: '/ipd_service/api' },
  { name: 'softcath-nic', prefix: '/softcath/api' },
  { name: 'search-engine', prefix: '/searchengine/api' },
  { name: 'report', prefix: '/report/api' },
  { name: 'maintenance-management', prefix: '/maintenancemanagement/api' },
  { name: 'queue-management', prefix: '/queuemanagement/api' },
  { name: 'patient-relationship', prefix: '/patientrelationship/api' },
  { name: 'import-utility', prefix: '/importutility/api' },
];

test.describe('backend service gateway health (any status < 500 = up)', () => {
  for (const svc of services) {
    test(`${svc.name} (${svc.prefix})`, async ({ request }) => {
      const resp = await request.get(svc.prefix + '/', { failOnStatusCode: false });
      expect(
        resp.status(),
        `${svc.name} returned ${resp.status()} from ${svc.prefix}/`
      ).toBeLessThan(500);
    });
  }
});

test('license-service (lic.softclinicgenx.com) is reachable', async ({ request }) => {
  const resp = await request.get('https://lic.softclinicgenx.com/license/api/', {
    failOnStatusCode: false,
  });
  expect(resp.status(), `license returned ${resp.status()}`).toBeLessThan(500);
});
