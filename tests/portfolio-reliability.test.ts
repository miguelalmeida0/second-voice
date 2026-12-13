import test from"node:test";import assert from"node:assert/strict";import{readFileSync}from"node:fs";const read=(p:string)=>readFileSync(new URL(`../${p}`,import.meta.url),"utf8");
test("no calendar self-destructs",()=>{const s=read("supabase/migrations/202609150001_ghostwriter_portfolio_reliability.sql"),r=s.slice(s.indexOf("ghostwriter_release_active"),s.indexOf("ghostwriter_free_control_valid"));assert.match(r,/retired_at is null/);assert.doesNotMatch(r,/retire_at>clock_timestamp/);assert.doesNotMatch(s,/free_verified_until>clock_timestamp\(\)/);assert.match(s,/valid_until=case when release_profile='portfolio-free' then 'infinity'/);});
test("three consecutive rewrites remain the visible contract",()=>{const s=read("supabase/migrations/202609150001_ghostwriter_portfolio_reliability.sql");assert.match(s,/'\{accountMinute\}','3'::jsonb/);assert.match(s,/'\{globalMinute\}','6'::jsonb/);assert.match(s,/anonymous_day_limit/);assert.doesNotMatch(s,/'account_lifetime_limit'/);const page=read("src/components/ghostwriter/GhostwriterPage.tsx");assert.doesNotMatch(page,/if \(portfolioAccess\) startCooldown\(60\)/);});
test("authenticated enrollment has no finite recruiter pool",()=>{const s=read("supabase/migrations/202609150001_ghostwriter_portfolio_reliability.sql"),e=s.slice(s.indexOf("create or replace function public.ghostwriter_free_entitle("),s.indexOf("create or replace function public.ghostwriter_free_entitle_bounded("));assert.match(s,/create table public.ghostwriter_portfolio_entitlements/);assert.match(e,/trial_already_claimed/);assert.doesNotMatch(e,/trial_capacity|approved_slot/);});
test("retention preserves accounting and size guard",()=>{const s=read("supabase/migrations/202609150001_ghostwriter_portfolio_reliability.sql"),m=s.slice(s.indexOf("ghostwriter_retention_maintenance"),s.indexOf("ghostwriter_portfolio_health"));assert.match(m,/set result_json=null/);assert.doesNotMatch(m,/delete from public\.ghostwriter_ai_operations/);assert.match(s,/pg_database_size\(current_database\(\)\) < database_hard_bytes/);});
test("external heartbeat runs daily", () => {
  const { crons } = JSON.parse(read("vercel.json"));
  assert.deepEqual(crons, [{ path: "/api/internal/portfolio-maintenance", schedule: "17 4 * * *" }]);
  const route = read("src/app/api/internal/portfolio-maintenance/route.ts");
  assert.match(route, /CRON_SECRET/);
  assert.match(route, /ghostwriter_portfolio_heartbeat/);
});

test("backup verifies encryption and removes plaintext before upload", () => {
  const workflow = read(".github/workflows/portfolio-backup.yml");
  const steps = workflow.split(/^      - name: /m);
  const index = steps.findIndex(step => step.includes("uses: actions/upload-artifact@"));
  assert.ok(index > 0, "missing backup upload");
  const encrypt = steps[index - 1];
  assert.match(encrypt, /cd "\$BACKUP_DIR"/);
  assert.match(encrypt, /plain=ghostwriter-public\.dump/);
  assert.match(encrypt, /encrypted="[^"]+\.dump\.enc"/);
  assert.match(encrypt, /openssl enc -aes-256-cbc .* -in "\$plain" -out "\$encrypted"/);
  assert.match(encrypt, /openssl enc -d .* \| cmp -s "\$plain" -\s+rm -f -- "\$plain"/);
  assert.match(encrypt, /sha256sum -c "\$encrypted\.sha256"/);
  assert.match(encrypt, /BACKUP_FILE=\$BACKUP_DIR\/\$encrypted/);

  const upload = steps[index];
  assert.match(upload, /if-no-files-found: error/);
  const files = upload.match(/^( *)path: \|\n((?:\1 +[^\n]+\n)+)/m);
  assert.ok(files, "missing upload paths");
  assert.deepEqual(files[2].trim().split(/\n */), [
    "${{ env.BACKUP_FILE }}",
    "${{ env.BACKUP_FILE }}.sha256",
  ]);
  const cleanup = steps[steps.length - 1];
  assert.match(cleanup, /if: always\(\)/);
  assert.match(cleanup, /rm -rf -- "\$BACKUP_DIR"/);
});
test("GitHub OAuth keeps PKCE and authoritative callback",()=>{const a=read("src/app/api/ghostwriter/auth/route.ts"),c=read("src/app/api/ghostwriter/auth/callback/route.ts");assert.match(a,/signInWithOAuth\(\{provider:"github"/);assert.match(a,/sealOAuthVerifier/);assert.match(c,/exchangeCodeForSession\(code\)/);assert.match(c,/authenticateAiRequest/);assert.match(c,/freeTrial/);assert.match(c,/303/);});
test("portfolio allowance refresh cannot starve the studio behind a blocking loader",()=>{const e=read("src/components/ghostwriter/SecondVoiceExperience.tsx"),b=read("src/components/ghostwriter/BetaSignIn.tsx");assert.match(e,/<GhostwriterPage features=\{features\} identity=\{/);assert.doesNotMatch(e,/SessionCanvas|Activity mode=/);assert.match(b,/let inFlight = false/);assert.match(b,/let queued = false/);assert.match(b,/if \(inFlight\) \{[\s\S]*queued = true/);assert.doesNotMatch(b,/addEventListener\("focus"/);assert.match(b,/requestStatus/);assert.match(b,/response\.status === 403 \|\| response\.status === 503/);assert.match(b,/response\.status === 429/);assert.match(b,/12_000/);});
test("portfolio status rate limits do not collapse unknown development IPs or reject normal refreshes",()=>{const a=read("src/server/abuse-protection.ts");assert.match(a,/action === "status" \? 60/);assert.match(a,/guard\.ip !== "unknown"/);assert.match(a,/auth-ingress[^\n]*limit: 60/);});
test("successful rewrites update the visible three-request allowance without a second status dependency",()=>{const p=read("src/components/ghostwriter/GhostwriterPage.tsx"),b=read("src/components/ghostwriter/BetaSignIn.tsx");assert.match(p,/currentRemaining[\s\S]*nextRemaining = Math\.max\(0, currentRemaining - 1\)/);assert.match(p,/available: current\.allowance\.available && nextRemaining > 0/);assert.match(b,/sessionStatusRef\.current === "checking"/);assert.match(b,/currentStatus !== "anonymous" && currentStatus !== "authenticated"/);});
