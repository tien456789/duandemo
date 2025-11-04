import { str, num } from 'envalid';
import appConfig from './app.config';
import { Environments } from '@/enums/environment.enum';

const envValidationConfig = {
  NODE_ENV: str({
    default: Environments.DEV,
    choices: [...Object.values(Environments)],
  }),
  PORT: num({ default: appConfig.defaultPort }),
  APP_BASE_URL: str({ default: 'http://localhost' }),
  DATABASE_URL: str(),
  JWT_SECRET: str({ default: 'your-secret-key' }),
  JWT_REFRESH_SECRET: str({ default: 'your-refresh-secret-key' }),
  SMTP_HOST: str({ default: 'smtp.gmail.com' }),
  SMTP_PORT: num({ default: 587 }),
  SMTP_SECURE: str({ default: 'false' }),
  SMTP_USER: str({ default: '' }),
  SMTP_PASS: str({ default: '' }),
  SMTP_FROM: str({ default: 'noreply@example.com' }),
};

export default envValidationConfig;
