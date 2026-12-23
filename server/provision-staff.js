import { randomUUID } from 'node:crypto';

export async function provisionStaff(db, env = process.env) {
  const accounts = [
    {
      username: 'admin.guren',
      role: 'administrador',
      name: 'Administrador GUREN',
      passwordHash: env.GUREN_ADMIN_PASSWORD_HASH
    },
    {
      username: 'barbeiro.guren',
      role: 'barbeiro',
      name: 'Barbeiro GUREN',
      passwordHash: env.GUREN_BARBER_PASSWORD_HASH
    }
  ];
  const users = db.collection('usuarios');
  for (const { passwordHash: configuredHash, ...account } of accounts) {
    const passwordHash = configuredHash?.trim();
    if (!/^bcrypt-sha256:\$2[aby]\$12\$[./A-Za-z0-9]{53}$/.test(passwordHash ?? '')) continue;

    await users.updateOne(
      { username: account.username },
      {
        $setOnInsert: {
          ...account,
          _id: randomUUID(),
          passwordHash,
          blocked: false,
          deleted: false,
          createdAt: new Date()
        }
      },
      { upsert: true }
    );
    await users.updateOne(
      { username: account.username, role: account.role, demo: true, deleted: false, blocked: false },
      { $set: { passwordHash }, $unset: { demo: '' } }
    );
  }
}
