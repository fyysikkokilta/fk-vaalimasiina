import path from 'node:path'

const buildOxfmtCommand = (filenames: Array<string>) =>
  `oxfmt --no-error-on-unmatched-pattern ${filenames.map((f) => path.relative(process.cwd(), f)).join(' ')}`

const lintStagedConfig = {
  // Lint, autofix and typecheck the whole repo
  '**/*.{js,jsx,ts,tsx}': () => 'oxlint --fix .',
  '**/*.{js,jsx,ts,tsx,json,css,md}': [buildOxfmtCommand]
}

export default lintStagedConfig
