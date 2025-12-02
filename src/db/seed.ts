import db from '@/config/db.js';

const seed = async () => {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');
    console.log('Iniciando seed');

    await client.query(`
      TRUNCATE TABLE 
        usuarios, roles
      RESTART IDENTITY CASCADE;
    `);

    // await client.query(`
    //   INSERT INTO roles (nome, descricao, permissions, ativo) VALUES
    //     ('admin',  'Administrador completo', $1::jsonb, true),
    //     ('seller', 'Vendedor com loja',      $2::jsonb, true),
    //     ('user',   'Cliente comum',         $3::jsonb, true);
    // `, [
    //   { all: true },
    //   { manage_store: true, manage_products: true },
    //   { buy: true, review: true }
    // ]);

    await client.query(`
      INSERT INTO usuarios (username, email, password, nome, sobrenome, telefone, tipo, status, verificado, role) VALUES
        ('admin',         'admin@kwanza.ao',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin',    'Sistema',   '+244944123456', 'individual', 'ativo', true, 'admin'),
        ('mariavendedora','maria@kwanza.ao',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Maria',    'Santos',    '+244922987654', 'individual', 'ativo', true, 'seller'),
        ('joaocomprador', 'joao@kwanza.ao',       '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'João',     'Silva',     '+244933112233', 'individual', 'ativo', true, 'user');
    `);

    await client.query('COMMIT');
    console.log('Seed concluído com sucesso! 10 vestidos lindos com imagens reais na loja da Maria');
  } catch (err: unknown) {
    await client.query('ROLLBACK');
    console.error('Erro no seed:', err);
    throw err;
  } finally {
    client.release();
  }
};

seed().catch(() => process.exit(1));



