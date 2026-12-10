import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { USER_REPOSITORY } from './domain/user.repository.js';
import { InMemoryUsersRepository } from './infrastructure/in-memory-users.repository.js';

@Module({
  imports: [
    JwtModule.register({
      secret: 'dev-secret',
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: USER_REPOSITORY, useClass: InMemoryUsersRepository },
  ],
  exports: [JwtModule],
})
export class AuthModule {}
