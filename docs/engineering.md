# Markus engineering

## Markdown and HTML

For parser changes, verify the affected syntax through tokenization, parsing and rendered HTML. Use cases from the [playground cheatsheet](../playground/cheatsheet.md) and add a focused regression case for the changed behavior. Cover HTML escaping in text or attributes when those rendering paths change. Verify the expected output without treating escaping checks as a general sanitization guarantee.

## Package checks

Run `npm ci` and `npm run build` as described in [CONTRIBUTING.md](../CONTRIBUTING.md). For packaging or public API changes, pack locally and check `markdownToHtml` from the installed archive via ESM import and CommonJS require. Verify the generated declarations in a TypeScript consumer. Run the [commit subject check](../.github/workflows/commit-subjects.yml) on pull requests.

## Release authority

The [publish workflow](../.github/workflows/publish.yml) runs on pushes to `main`. After the build and signature checks it checks the exact package version in npm. It skips publication when that version already exists and can publish when it is absent. Treat a merge as a publication risk until the workflow, version and registry state have been verified with the owner’s authority. If publication remains possible without authorization, keep the pull request open.

Keep package versions and the publish workflow unchanged in Engineering configuration pull requests. Report vulnerabilities through [SECURITY.md](../SECURITY.md).
