# Deployment workflow

## Branch roles

| Branch | Purpose | Publish policy |
| --- | --- | --- |
| `master` | Production | Netlify production builds from this branch. Every release requires explicit owner approval. |
| `main` | Pre-production integration and ongoing work | Netlify branch deploy at `https://main--saifkhans.netlify.app/`. |
| `feature/*` | Optional isolated work from `main` | Merge into `main`; never release directly to `master`. |

Production URL: <https://saifkhans.netlify.app/>. Repository: <https://github.com/iamsaifkhan25/Portfolio>.

Pushing `main` is not permission to release. Nothing is committed, merged, pushed, or deployed to `master` without explicit owner approval of the release scope. Automatic merges from `main` into `master` stay off.

## Development

Start from a clean, up-to-date `main`:

```bash
git status --short --branch
git fetch origin
git switch main
git merge --ff-only origin/main
git switch -c feature/short-description   # optional
```

Preserve unrelated work in progress. Resolve divergence deliberately; never hard-reset, force-push, or use `git push --all` / `--mirror`.

Before committing, run the same checks as CI (`.github/workflows/ci.yml`):

```bash
npm run lint
npm run typecheck
npm test
npm run build
git diff --check
```

For visual or interaction changes, also check the affected pages in a browser on desktop and mobile, including keyboard use and reduced motion.

Stage explicit files and review `git diff --cached` before committing. Never stage `.env*`, credentials, `node_modules`, `.next`, or other generated files.

## Pre-production

Push only `main`, with an explicit refspec:

```bash
git push -u origin main:refs/heads/main
```

Netlify builds the push as a branch deploy. Review the exact commit on `https://main--saifkhans.netlify.app/` (layout, interactions, assets, and the contact form) before asking for release approval.

## Production release

Only after explicit owner release approval:

1. Record the approved `main` commit, the current `master` SHA, and the last known-good Netlify production deploy.
2. Fetch, confirm a clean tree, and review the full `origin/master...origin/main` diff. Stop if `master` has unexpected commits or the approved candidate changed.
3. Confirm CI passed and the staging deploy was reviewed.
4. Open a release PR with base `master` and head `main`. Keep auto-merge off; merge with a merge commit only after approval.
5. Verify the resulting Netlify production deploy (branch and commit), then check the live site.
6. Bring the production merge back into `main` before further work.

## Rollback

Rollback is a production action and needs owner authorization.

- **Immediate:** in Netlify, publish the last known-good production deploy. This does not change Git history, and a later production build can replace it.
- **Durable:** branch from `origin/master`, revert the faulty change, test, and release through an approved PR to `master`. Merge that back into `main`. Never reset `master` or force-push.

## Settings to keep in place

- Netlify production branch is `master`; `main` has a branch deploy. Changing GitHub's default branch does not change either.
- Branch protection on `master` (require a PR, block force pushes and deletion) is recommended; once enabled, require the CI check.
- External GitHub or Netlify setting changes require owner authorization.

## References

- [Netlify deploy overview and production branch](https://docs.netlify.com/deploy/deploy-overview/)
- [Netlify branch deploys](https://docs.netlify.com/deploy/deploy-types/branch-deploys/)
- [Netlify Forms with Next.js (OpenNext)](https://opennext.js.org/netlify/forms)
- [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule)
