import * as path from 'path';
//import * as fs from 'fs';

import { runTests } from '@vscode/test-electron';

async function main() {
  try {
    // The folder containing the Extension Manifest package.json
    // Passed to `--extensionDevelopmentPath`
    const extensionDevelopmentPath = path.resolve(__dirname, '../../../');

    // The path to the extension test runner script
    // Passed to --extensionTestsPath
    const extensionTestsPath = path.resolve(__dirname, './suite/index');

    const workspacePath = path.resolve(__dirname, '../../../sample/test/')

    const launchArgs: string[] = [workspacePath];

    // For test runners that choke on long paths
    // if (process.platform === 'darwin') {
    //   const shortUserDataPath = '/tmp/vsc-ud';
    //   fs.mkdirSync(shortUserDataPath, { recursive: true });
    //   launchArgs.push('--user-data-dir');
    //   launchArgs.push(shortUserDataPath);
    // }

    // Download VS Code, unzip it and run the integration test
    await runTests({ extensionDevelopmentPath, extensionTestsPath, launchArgs, version: "insiders" });
  } catch (err) {
    console.error(err);
    console.error('Failed to run tests');
    process.exit(1);
  }
}

main();