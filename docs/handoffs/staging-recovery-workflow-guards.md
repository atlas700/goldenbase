# Staging recovery workflow guards

After the GoldenBase rename, scheduled staging backups started skipping the
backup job. The manual pilot recovery step used the same outdated repository
name. Both guards now use the canonical GitHub repository ID. Scheduled and
manual backups still require main, and the pilot recovery step still requires
manual dispatch with recovery enabled.

## Review and evidence

- Compared both workflow changes against main and traced the protected steps
  through `scripts/staging_backup.py`, the disposable restore service, and the
  pilot database setup. The change preserves the repository, ref, and event
  boundaries on access to staging secrets. No must-fix review findings remained.
- The guard check failed on main and passed on the repair branch. It compares
  the canonical GitHub repository ID and confirms both event/ref conditions.
- All 17 backup and recovery tests passed. Lint, typecheck, and 903 unit tests
  passed. The unit run skipped 272 opt-in database tests. The build passed on
  retry with the installed Next.js security advisory still reported. The
  production dependency audit passed at the high-severity threshold and
  reported moderate Next.js findings. The Next.js upgrade is separate work.
- On 7 December 2026 UTC, staging health returned HTTP 200. The freshness
  monitor was down, and the signed marker returned HTTP 401. The last
  successful staging backup was
  [run 44435680435](https://github.com/atlas700/goldenbase/actions/runs/44435680435)
  on 19 November. The saved local backup login was rejected by PostgreSQL.
  The GitHub Actions secret is separate and requires a hosted run to verify.

## Next check

After review and merge, dispatch a staging backup on main. Verify the archive,
disposable restore, restricted grants, and the monitor's actual fresh marker.
Provider quota or spending alert receipt remains unverified.
[Task 35 readiness issue #65](https://github.com/atlas700/goldenbase/issues/65)
still gates the pilot rehearsal.
