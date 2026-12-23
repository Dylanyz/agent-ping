import { spawn } from 'child_process';
import * as fs from 'fs';

export function play(soundPath: string, volume: number): void {
  if (volume === 0) return;
  if (!fs.existsSync(soundPath)) return;

  if (process.platform === 'darwin') {
    const v = String(volume / 100);
    spawn('afplay', ['-v', v, soundPath], { detached: true, stdio: 'ignore' }).unref();
    return;
  }

  if (process.platform === 'linux') {
    const v = String(Math.round(volume / 100 * 65536));
    const proc = spawn('paplay', [`--volume=${v}`, soundPath], { detached: true, stdio: 'ignore' });
    proc.on('error', () => {
      spawn('aplay', [soundPath], { detached: true, stdio: 'ignore' }).unref();
    });
    proc.unref();
    return;
  }

  if (process.platform === 'win32') {
    // Windows: a detached powershell gets no console and exits at once without playing,
    // and a non-detached one dies with this process. So a detached node waits on a hidden powershell.
    const args = ['-c', `(New-Object Media.SoundPlayer '${soundPath}').PlaySync()`];
    const script = `require('child_process').spawn('powershell', ${JSON.stringify(args)}, { stdio: 'ignore', windowsHide: true })`;
    spawn(process.execPath, ['-e', script], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
    return;
  }
}
