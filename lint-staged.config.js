const quote = (filenames) =>
  filenames
    .map(
      (filename) => `"${filename.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
    )
    .join(' ');

module.exports = {
  // Type check TypeScript files
  '**/*.(ts|tsx)': () => 'tsc --noEmit',

  // Lint then format TypeScript and JavaScript files
  '**/*.(ts|tsx|js)': (filenames) => [
    `npm run lint`,
    `prettier --write ${quote(filenames)}`,
  ],

  // Format MarkDown and JSON
  '**/*.(md|json)': (filenames) => `prettier --write ${quote(filenames)}`,
};
