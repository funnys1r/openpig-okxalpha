const COLORS = {
  reset:  '\x1b[0m',
  dim:    '\x1b[2m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  cyan:   '\x1b[36m',
  blue:   '\x1b[34m',
};

function ts() {
  return new Date().toISOString().slice(11, 19);
}

export function createLogger(module) {
  const tag = `[${module}]`;

  return {
    info(msg, data) {
      console.log(`${COLORS.dim}${ts()}${COLORS.reset} ${COLORS.cyan}${tag}${COLORS.reset} ${msg}`,
        data !== undefined ? data : '');
    },
    warn(msg, data) {
      console.warn(`${COLORS.dim}${ts()}${COLORS.reset} ${COLORS.yellow}${tag}${COLORS.reset} ⚠ ${msg}`,
        data !== undefined ? data : '');
    },
    error(msg, data) {
      console.error(`${COLORS.dim}${ts()}${COLORS.reset} ${COLORS.red}${tag}${COLORS.reset} ✖ ${msg}`,
        data !== undefined ? data : '');
    },
    success(msg, data) {
      console.log(`${COLORS.dim}${ts()}${COLORS.reset} ${COLORS.green}${tag}${COLORS.reset} ✔ ${msg}`,
        data !== undefined ? data : '');
    },
    decision(msg) {
      console.log(`\n${COLORS.blue}━━━ 决策输出 ━━━${COLORS.reset}`);
      console.log(`${COLORS.cyan}${tag}${COLORS.reset} ${msg}`);
      console.log(`${COLORS.blue}━━━━━━━━━━━━━━━${COLORS.reset}\n`);
    },
  };
}
