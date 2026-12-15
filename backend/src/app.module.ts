import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { SampleRequest } from './sample-requests/entities/sample-request.entity';
import { SampleRequestsModule } from './sample-requests/sample-requests.module';
import { Supply } from './supplies/entities/supply.entity';
import { SuppliesModule } from './supplies/supplies.module';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST') || 'localhost',
        port: Number(config.get<string>('DB_PORT') || 5432),
        username: config.get<string>('DB_USERNAME') || 'postgres',
        password: config.get<string>('DB_PASSWORD') || undefined,
        database: config.get<string>('DB_NAME') || 'ryco_ops_db',
        entities: [User, Supply, SampleRequest],
        synchronize: true,
      }),
    }),
    UsersModule,
    AuthModule,
    SuppliesModule,
    SampleRequestsModule,
  ],
})
export class AppModule {}
