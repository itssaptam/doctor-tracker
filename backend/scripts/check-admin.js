/**
 * Diagnose "Invalid email or password" without revealing any secret.
 *
 *   MONGODB_URI="..." node scripts/check-admin.js          check the password
 *   MONGODB_URI="..." node scripts/check-admin.js --set    set a new one (typed at a hidden prompt)
 *
 * Prints which database the URI points to, whether the admin exists there,
 * and (after asking for the password, hidden) whether it matches.
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const uri = process.env.MONGODB_URI;
const email = (process.env.ADMIN_EMAIL || 'admin@doctortracker.dev').toLowerCase();
if (!uri) {
  console.error('Set MONGODB_URI first.');
  process.exit(1);
}

function askHidden(question) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    stdin.on('data', function onData(ch) {
      if (ch === '\r' || ch === '\n') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        stdout.write('\n');
        resolve(value);
      } else if (ch === '\u0003') {
        process.exit(1);
      } else if (ch === '\u007f') {
        value = value.slice(0, -1);
      } else {
        value += ch;
      }
    });
  });
}

await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
const db = mongoose.connection.db;
console.log(`Database this URI uses: "${db.databaseName}"`);

const dbs = (await db.admin().listDatabases()).databases.map((d) => d.name).filter((n) => !['admin', 'local', 'config'].includes(n));
console.log(`Databases on the cluster: ${dbs.join(', ') || '(none)'}`);

const user = await db.collection('users').findOne({ email });
if (!user) {
  console.log(`No user "${email}" in "${db.databaseName}".`);
} else {
  console.log(`User "${email}" found (last updated ${user.updatedAt?.toISOString?.() ?? 'unknown'}).`);
  if (process.argv.includes('--set')) {
    const pw1 = await askHidden('New admin password (hidden, min 8 chars): ');
    const pw2 = await askHidden('Type it again (hidden): ');
    if (pw1 !== pw2) {
      console.log('The two passwords differ. Nothing changed.');
    } else if (pw1.length < 8) {
      console.log('Too short (min 8 characters). Nothing changed.');
    } else {
      const hash = await bcrypt.hash(pw1, 12);
      await db.collection('users').updateOne({ _id: user._id }, { $set: { password: hash, updatedAt: new Date() } });
      console.log('Admin password updated. Log in with exactly what you typed.');
    }
  } else {
    const pw = await askHidden('Type the password you use on the login page (hidden): ');
    console.log(bcrypt.compareSync(pw, user.password) ? 'Password MATCHES.' : 'Password does NOT match.');
  }
}
await mongoose.disconnect();
