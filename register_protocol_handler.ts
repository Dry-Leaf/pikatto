import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path"

/**
 * Registers `ant://<action>/...` to execute:
 *   ant manifest download <uri>
 * @param {string} antBinaryPath Full path to `ant` (or `ant.exe` on Windows)
 * @param {string} scheme URI scheme without "://", e.g. "ant"
 */
function registerAntManifestHandler(antBinaryPath: string = path.join(homedir(), ".bun/bin/ant.exe"), scheme = "ant") {
  if (process.platform === "win32") {
    const baseKey = `HKCU\\Software\\Classes\\${scheme}`;
    const cmdKey = `${baseKey}\\shell\\open\\command`;
    const workDir = path.join(homedir(), "/Documents/archive/pikatto_demo");
    const innerCmd = `cd /d "${workDir}" && "${antBinaryPath}" manifest download "%1"`;
    const launchCmd = `cmd.exe /k "${innerCmd}"`;

    execFileSync("reg.exe", ["add", baseKey, "/ve", "/d", `URL:${scheme} Protocol`, "/f"]);
    execFileSync("reg.exe", ["add", baseKey, "/v", "URL Protocol", "/d", "", "/f"]);
    execFileSync("reg.exe", ["add", cmdKey, "/ve", "/d", launchCmd, "/f"]);
    return;
  }

  throw new Error(`Quick handler registration not implemented for ${process.platform}`);
}

registerAntManifestHandler();
