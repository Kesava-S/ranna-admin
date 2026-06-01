import { chromium } from './node_modules/playwright/index.mjs';
import { writeFileSync, mkdirSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const BASE = 'http://localhost:3001';
const SHOTS_DIR = join(tmpdir(), 'ranna-verify');
try { mkdirSync(SHOTS_DIR, { recursive: true }); } catch(e){}

const log = [];
const findings = [];
let shotIdx = 0;

async function shot(page, name) {
  const p = join(SHOTS_DIR, `${String(++shotIdx).padStart(2,'0')}-${name}.png`);
  await page.screenshot({ path: p, fullPage: false });
  log.push(`  📸 ${p}`);
  return p;
}

async function login(page) {
  await page.goto(BASE + '/login');
  await page.waitForLoadState('networkidle');
  await page.fill('input[type="email"]', 'admin@ranna.co.uk');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard**', { timeout: 8000 });
  await page.waitForTimeout(1000); // let React hydrate
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();

  const consoleErrors = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => consoleErrors.push(e.message));

  // ── 1. Auth guard ───────────────────────────────────────────────────────
  log.push('\n1. Auth guard');
  await page.goto(BASE + '/dashboard');
  await page.waitForURL('**/login**', { timeout: 5000 });
  log.push(`✅ /dashboard → redirected to login (${page.url()})`);
  const lastShot1 = await shot(page, 'auth-guard');

  // ── 2. Login page ──────────────────────────────────────────────────────
  log.push('\n2. Login page');
  const h1Login = await page.locator('h1').textContent();
  const demoBox = await page.locator('text=Demo credentials').count();
  const demoCreds = await page.locator('text=admin@ranna.co.uk').count();
  log.push(`✅ Title: "${h1Login}"`);
  log.push(`✅ Demo credentials shown: ${demoBox > 0 && demoCreds > 0}`);
  await shot(page, 'login-page');

  // ── 3. Login with admin creds ──────────────────────────────────────────
  log.push('\n3. Login');
  await login(page);
  log.push(`✅ Login succeeded → ${page.url()}`);

  // ── 4. Dashboard ───────────────────────────────────────────────────────
  log.push('\n4. Dashboard');
  const dashH1 = await page.locator('h1').first().textContent();
  log.push(`✅ Dashboard h1: "${dashH1}"`);

  // Stat cards
  const statValues = await page.locator('[class*="text-2xl"][class*="font-bold"]').allTextContents();
  log.push(`✅ Stat card values: [${statValues.join(', ')}]`);
  if (statValues.length < 4) findings.push('⚠️ Expected 4 stat cards, got ' + statValues.length);

  // Branch overview table
  const tableRows = await page.locator('tbody tr').count();
  log.push(`✅ Branch overview rows: ${tableRows}`);
  if (tableRows < 1) findings.push('⚠️ Branch overview table has no rows');

  // Recent activity
  const activity = await page.locator('text=Recent Activity').count();
  log.push(`✅ Recent Activity section: ${activity > 0}`);

  await shot(page, 'dashboard');

  // ── 5. Sidebar hierarchy ───────────────────────────────────────────────
  log.push('\n5. Sidebar hierarchy');
  const sectionLabels = ['A —', 'B —', 'C —', 'D —', 'E —', 'F —', 'G —', 'H —'];
  for (const label of sectionLabels) {
    const count = await page.locator(`text=${label}`).count();
    log.push(`  ${count > 0 ? '✅' : '❌'} Section "${label}" in sidebar: ${count > 0}`);
    if (count === 0) findings.push(`❌ Missing sidebar section: "${label}"`);
  }
  await shot(page, 'sidebar-closed');

  // Expand A section
  await page.click('text=A —');
  await page.waitForTimeout(400);
  const companyInfoLink = await page.locator('text=Company Information').count();
  log.push(`✅ A section expanded, "Company Information" visible: ${companyInfoLink > 0}`);

  // Expand C section to see nested
  await page.click('text=C —');
  await page.waitForTimeout(300);
  await page.click('text=C.A Compliance');
  await page.waitForTimeout(300);
  const visitorLink = await page.locator('text=Visitor Logbook').count();
  log.push(`✅ C.A sub-section visible, "Visitor Logbook": ${visitorLink > 0}`);
  await shot(page, 'sidebar-expanded');

  // ── 6. Legal page ─────────────────────────────────────────────────────
  log.push('\n6. Legal & Compliance page');
  await page.goto(BASE + '/legal/company-information');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const legalH1 = await page.locator('h1').first().textContent();
  const uploadBtn = await page.locator('button:has-text("Upload Document")').count();
  const checklistBtn = await page.locator('button:has-text("New Branch Checklist")').count();
  const tableHead = await page.locator('th').count();
  log.push(`✅ Legal h1: "${legalH1}"`);
  log.push(`✅ Upload Document button: ${uploadBtn > 0}`);
  log.push(`✅ New Branch Checklist button: ${checklistBtn > 0}`);
  log.push(`✅ Table headers: ${tableHead}`);
  await shot(page, 'legal-page');

  // Open upload modal
  if (uploadBtn > 0) {
    await page.click('button:has-text("Upload Document")');
    await page.waitForTimeout(400);
    const dialog = await page.locator('[role="dialog"]').count();
    log.push(`✅ Upload modal opens: ${dialog > 0}`);
    await shot(page, 'upload-modal');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }

  // Open checklist modal
  if (checklistBtn > 0) {
    await page.click('button:has-text("New Branch Checklist")');
    await page.waitForTimeout(400);
    const dialog2 = await page.locator('[role="dialog"]').count();
    const checkboxes = await page.locator('[role="checkbox"]').count();
    log.push(`✅ Checklist modal opens: ${dialog2 > 0}, checkboxes: ${checkboxes}`);
    await shot(page, 'checklist-modal');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }

  // ── 7. Stock Orders ───────────────────────────────────────────────────
  log.push('\n7. Stock Orders');
  await page.goto(BASE + '/stock-orders');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const stockH1 = await page.locator('h1').first().textContent();
  const tabs = await page.locator('[role="tab"]').allTextContents();
  const tdCount = await page.locator('tbody td').count();
  const sendBtn = await page.locator('button:has-text("Send Order")').count();
  log.push(`✅ Stock Orders h1: "${stockH1}"`);
  log.push(`✅ Frequency tabs: [${tabs.join(', ')}]`);
  log.push(`✅ Table cells: ${tdCount}`);
  log.push(`✅ Send Order buttons: ${sendBtn}`);
  await shot(page, 'stock-orders');

  // Switch to Fortnightly tab
  await page.locator('[role="tab"]:has-text("Fortnightly")').click();
  await page.waitForTimeout(400);
  const fortnightRows = await page.locator('tbody tr').count();
  log.push(`✅ Fortnightly tab rows: ${fortnightRows}`);

  // ── 8. Log forms ─────────────────────────────────────────────────────
  log.push('\n8. Visitor Logbook form');
  await page.goto(BASE + '/logs/compliance/visitor-logbook');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const logH1 = await page.locator('h1').first().textContent();
  const submitBtn = await page.locator('button:has-text("Submit Log")').count();
  log.push(`✅ Log form h1: "${logH1}"`);
  log.push(`✅ Submit Log button: ${submitBtn > 0}`);

  // Test validation (submit empty)
  await page.click('button:has-text("Submit Log")');
  await page.waitForTimeout(500);
  const validationMsgs = await page.locator('[class*="text-destructive"]').count();
  log.push(`✅ Validation errors shown: ${validationMsgs > 0}`);

  // Fill form and submit
  const dateInputs = await page.locator('input[type="date"]').all();
  if (dateInputs.length > 0) await dateInputs[0].fill('2026-06-01');
  const textInputs = await page.locator('input[type="text"]').all();
  for (const inp of textInputs) { try { await inp.fill('Test Entry'); } catch(e){} }
  const timeInputs = await page.locator('input[type="time"]').all();
  for (const inp of timeInputs) { try { await inp.fill('09:00'); } catch(e){} }
  await page.click('button:has-text("Submit Log")');
  await page.waitForTimeout(1000);
  // Check for success toast
  const toast = await page.locator('[data-sonner-toast]').count();
  log.push(`✅ Success toast shown: ${toast > 0}`);
  await shot(page, 'log-submitted');

  // Check history table below
  const historyRows = await page.locator('tbody tr').count();
  log.push(`✅ Submission history rows: ${historyRows}`);

  // ── 9. Store Display ─────────────────────────────────────────────────
  log.push('\n9. Store Display');
  await page.goto(BASE + '/store-display');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const storeH1 = await page.locator('h1').first().textContent();
  const branchTabs = await page.locator('[role="tab"]').count();
  const progressBars = await page.locator('[role="progressbar"]').count();
  const storeRows = await page.locator('tbody tr').count();
  log.push(`✅ Store Display h1: "${storeH1}"`);
  log.push(`✅ Branch tabs: ${branchTabs}`);
  log.push(`✅ Progress bars: ${progressBars}`);
  log.push(`✅ Item rows: ${storeRows}`);
  if (storeRows < 40) findings.push(`⚠️ Expected 44 store items, got ${storeRows}`);
  await shot(page, 'store-display');

  // ── 10. HR Policies ──────────────────────────────────────────────────
  log.push('\n10. HR Policies');
  await page.goto(BASE + '/hr/policies');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const hrPolH1 = await page.locator('h1').first().textContent();
  const polTabs = await page.locator('[role="tab"]').count();
  log.push(`✅ HR Policies h1: "${hrPolH1}"`);
  log.push(`✅ Category tabs: ${polTabs}`);
  await shot(page, 'hr-policies');

  // ── 11. HR Staff Paperwork ───────────────────────────────────────────
  log.push('\n11. HR Staff Paperwork');
  await page.goto(BASE + '/hr/staff-paperwork');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const staffH1 = await page.locator('h1').first().textContent();
  const staffRows = await page.locator('tbody tr').count();
  log.push(`✅ Staff Paperwork h1: "${staffH1}"`);
  log.push(`✅ Staff rows: ${staffRows}`);
  if (staffRows === 0) findings.push('⚠️ No staff rows in staff paperwork table');
  await shot(page, 'hr-staff');

  // Click a staff member profile
  const staffLink = await page.locator('button[class*="text-primary"]').first();
  if (staffLink) {
    await staffLink.click();
    await page.waitForTimeout(600);
    const profileTabs = await page.locator('[role="tab"]').count();
    log.push(`✅ Staff profile tabs: ${profileTabs}`);
    await shot(page, 'hr-staff-profile');
  }

  // ── 12. HR Forms (49) ────────────────────────────────────────────────
  log.push('\n12. HR Forms');
  await page.goto(BASE + '/hr/staff-paperwork/hr-forms');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const hrFormH1 = await page.locator('h1').first().textContent();
  const formRows = await page.locator('tbody tr').count();
  log.push(`✅ HR Forms h1: "${hrFormH1}"`);
  log.push(`✅ Form rows: ${formRows}`);
  if (formRows < 49) findings.push(`⚠️ Expected 49 HR forms, got ${formRows}`);
  await shot(page, 'hr-forms');

  // ── 13. Training page ────────────────────────────────────────────────
  log.push('\n13. Training');
  await page.goto(BASE + '/training');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const trainH1 = await page.locator('h1').first().textContent();
  const roleTabs = await page.locator('[role="tab"]').count();
  const moduleCards = await page.locator('[class*="rounded-xl border"]').count();
  log.push(`✅ Training h1: "${trainH1}"`);
  log.push(`✅ Role tabs: ${roleTabs}`);
  log.push(`✅ Module cards: ${moduleCards}`);
  await shot(page, 'training');

  // ── 14. Finance/Marketing placeholders ───────────────────────────────
  log.push('\n14. Finance & Marketing placeholders');
  await page.goto(BASE + '/finance');
  await page.waitForLoadState('networkidle');
  const financeCS = await page.locator('text=Coming Soon').count();
  log.push(`✅ Finance "Coming Soon": ${financeCS > 0}`);

  await page.goto(BASE + '/marketing');
  await page.waitForLoadState('networkidle');
  const mktCS = await page.locator('text=Coming Soon').count();
  log.push(`✅ Marketing "Coming Soon": ${mktCS > 0}`);
  await shot(page, 'finance-coming-soon');

  // ── 15. Notification panel ───────────────────────────────────────────
  log.push('\n15. Notification panel');
  await page.goto(BASE + '/dashboard');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(800);

  const bellBtn = await page.locator('button').filter({ has: page.locator('[class*="Bell"]') }).first();
  const badgeCount = await page.locator('[class*="badge"][class*="destructive"]').textContent().catch(() => '0');
  log.push(`✅ Notification badge: "${badgeCount}"`);

  await bellBtn.click();
  await page.waitForTimeout(400);
  const notifPanel = await page.locator('text=Notifications').first().isVisible();
  const notifItems = await page.locator('[class*="divide-y"] > div').count();
  log.push(`✅ Notification panel visible: ${notifPanel}`);
  log.push(`✅ Notification items: ${notifItems}`);
  await shot(page, 'notif-panel');

  // Mark all read
  await page.locator('button:has-text("Mark all read")').click();
  await page.waitForTimeout(300);
  const badgeAfter = await page.locator('[class*="badge"][class*="destructive"]').count();
  log.push(`✅ After mark all read, badge gone: ${badgeAfter === 0}`);

  // Close with Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  const panelGone = await page.locator('text=Notifications').count();
  log.push(`✅ Escape closes panel: ${panelGone === 0}`);

  // ── 16. Branch selector (admin) ──────────────────────────────────────
  log.push('\n16. Branch selector');
  const branchDrop = await page.locator('button:has-text("Dalston"), button:has-text("Select Branch")').count();
  log.push(`✅ Branch selector visible for admin: ${branchDrop > 0}`);

  // ── 17. Probe: manager login ─────────────────────────────────────────
  log.push('\n17. Manager login probe');
  await page.goto(BASE + '/login');
  await page.fill('input[type="email"]', 'manager@ranna.co.uk');
  await page.fill('input[type="password"]', 'manager123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard**', { timeout: 8000 });
  const mgrName = await page.locator('text=Maya Manager').count();
  log.push(`✅ Manager name shown: ${mgrName > 0}`);
  // Manager should NOT see branch selector
  const mgrBranchDrop = await page.locator('button:has-text("Select Branch")').count();
  log.push(`✅ Manager has NO branch dropdown: ${mgrBranchDrop === 0}`);
  // Manager sees own branch label
  const branchLabel = await page.locator('text=Dalston').count();
  log.push(`✅ Manager sees own branch (Dalston): ${branchLabel > 0}`);
  await shot(page, 'manager-dashboard');

  // ── 18. Probe: wrong credentials ─────────────────────────────────────
  log.push('\n18. Wrong credentials probe');
  await page.goto(BASE + '/login');
  await page.fill('input[type="email"]', 'admin@ranna.co.uk');
  await page.fill('input[type="password"]', 'wrongpassword');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(800);
  const errToast = await page.locator('[data-sonner-toast]').count();
  const stillOnLogin = page.url().includes('/login');
  log.push(`✅ Wrong password → error toast: ${errToast > 0}, still on login: ${stillOnLogin}`);
  await shot(page, 'wrong-password');

  // ── 19. Staff login probe ─────────────────────────────────────────────
  log.push('\n19. Staff login probe');
  await page.fill('input[type="email"]', 'staff@ranna.co.uk');
  await page.fill('input[type="password"]', 'staff123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard**', { timeout: 8000 });
  const staffName = await page.locator('text=Sam Staff').count();
  log.push(`✅ Staff login works, name shown: ${staffName > 0}`);
  // Staff should not see Upload Document button on legal page
  await page.goto(BASE + '/legal/insurance');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  const uploadVisible = await page.locator('button:has-text("Upload Document")').count();
  log.push(`✅ Staff CANNOT see Upload button on legal page: ${uploadVisible === 0}`);

  // ── Console errors summary ───────────────────────────────────────────
  log.push('\n20. Console errors');
  const reactErrors = consoleErrors.filter(e => !e.includes('favicon') && !e.includes('hydrat'));
  if (reactErrors.length === 0) {
    log.push('✅ No console errors');
  } else {
    reactErrors.forEach(e => {
      log.push(`⚠️ Console error: ${e.slice(0, 150)}`);
      findings.push(`⚠️ Console error: ${e.slice(0, 150)}`);
    });
  }

  await browser.close();

  // ── Output ──────────────────────────────────────────────────────────
  console.log('\n' + '='.repeat(60));
  console.log('VERIFICATION RESULTS — Ranna Admin Panel');
  console.log('='.repeat(60));
  log.forEach(l => console.log(l));

  console.log('\n' + '='.repeat(60));
  if (findings.length === 0) {
    console.log('✅ PASS — no findings');
  } else {
    console.log('FINDINGS:');
    findings.forEach(f => console.log(f));
  }
  console.log('='.repeat(60));
  console.log('\nScreenshots in:', SHOTS_DIR);
}

run().catch(e => { console.error('\n❌ SCRIPT ERROR:', e.message); process.exit(1); });
