import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

export async function GET() {
  try {
    // Force Java 21 path to override system default Java 8
    const java21Path = 'C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.11.10-hotspot\\bin';
    if (!process.env.PATH.includes(java21Path)) {
      process.env.PATH = `${java21Path};${process.env.PATH}`;
    }

    let javaVersion = 'Not installed';
    let javaOk = false;
    
    try {
      // java -version prints to stderr, interestingly enough
      const { stderr } = await execPromise('java -version');
      const match = stderr.match(/version "?([0-9._]+)"?/);
      if (match && match[1]) {
        javaVersion = match[1];
        // Check if it's 11 or higher
        const major = parseInt(javaVersion.split('.')[0], 10);
        if (major >= 11 || (major === 1 && parseInt(javaVersion.split('.')[1], 10) >= 1)) {
          javaOk = true;
        }
      }
    } catch (e) {
      console.warn("Java not found:", e);
    }

    const nodeVersion = process.version;
    const nodeOk = parseInt(nodeVersion.replace('v', '').split('.')[0], 10) >= 20;

    return NextResponse.json({
      java: { version: javaVersion, ok: javaOk },
      node: { version: nodeVersion, ok: nodeOk },
      systemOk: javaOk && nodeOk
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to check health' }, { status: 500 });
  }
}
