export const environment = {
  production: false,
  ldap: {
    baseDN: '',
    url: '',
    username: '',
    password: '',
  },
  db: {
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'db',
    synchronize: true,
  },
};
