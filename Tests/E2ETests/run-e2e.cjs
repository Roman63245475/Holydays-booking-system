const { spawnSync } = require('node:child_process');

const composeArgs = ['compose', '-p', 'holidays-booking-e2e', '-f', '../../docker-compose.e2e.yml'];

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

const composeUp = run('docker', [...composeArgs, 'up', '--build', '-d']);
if (composeUp !== 0) process.exit(composeUp);

let testExitCode;
try {
  testExitCode = run('npx', ['playwright', 'test']);
} finally {
  // The E2E stack has a dedicated project and volume; remove both after each run.
  run('docker', [...composeArgs, 'down', '--volumes', '--remove-orphans']);
}

process.exit(testExitCode);
