CREATE TABLE IF NOT EXISTS auth_users (
  id VARCHAR(191) PRIMARY KEY,
  name VARCHAR(191) NULL,
  email VARCHAR(191) UNIQUE,
  emailVerified DATETIME NULL,
  image VARCHAR(191) NULL
);

CREATE TABLE IF NOT EXISTS auth_accounts (
  id VARCHAR(191) PRIMARY KEY,
  userId VARCHAR(191) NOT NULL,
  type VARCHAR(191) NOT NULL,
  provider VARCHAR(191) NOT NULL,
  providerAccountId VARCHAR(191) NOT NULL,
  refresh_token TEXT NULL,
  access_token TEXT NULL,
  expires_at INT NULL,
  token_type VARCHAR(191) NULL,
  scope VARCHAR(191) NULL,
  id_token TEXT NULL,
  session_state VARCHAR(191) NULL,
  CONSTRAINT fk_auth_accounts_user FOREIGN KEY (userId) REFERENCES auth_users(id) ON DELETE CASCADE,
  UNIQUE KEY idx_auth_accounts_provider (provider, providerAccountId)
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id VARCHAR(191) PRIMARY KEY,
  session_token VARCHAR(191) UNIQUE NOT NULL,
  userId VARCHAR(191) NOT NULL,
  expires DATETIME NOT NULL,
  CONSTRAINT fk_auth_sessions_user FOREIGN KEY (userId) REFERENCES auth_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS auth_verification_tokens (
  identifier VARCHAR(191) NOT NULL,
  token VARCHAR(191) NOT NULL,
  expires DATETIME NOT NULL,
  UNIQUE KEY idx_auth_verification_unique (identifier, token)
);


