// Same bundle as the desktop delivery, with the QA-only entry points removed.
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
process.argv[2] ||= 'dist/归风战记.html'
process.env.RELEASE='1'
await import('./build.mjs')
