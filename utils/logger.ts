/* eslint-disable no-console */
// This is the ONLY file allowed to use console.* (the lint rule is switched off above).

type Level = 'INFO' | 'STEP' | 'WARN' | 'ERROR';

function write(level: Level, message: string): void {
  const time = new Date().toISOString().slice(11, 19); // HH:MM:SS
  const line = `[${time}] [${level}] ${message}`;
  if (level === 'ERROR') {
    console.error(line);
  } else if (level === 'WARN') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (message: string): void => write('INFO', message),
  step: (message: string): void => write('STEP', message),
  warn: (message: string): void => write('WARN', message),
  error: (message: string): void => write('ERROR', message),
};
