import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BoardsModule } from './boards/boards.module.js';
import { Board } from './boards/board.entity.js';
import { HealthController } from './health.controller.js';
import { Task } from './tasks/task.entity.js';
import { TestingModule } from './testing/testing.module.js';

// Reset endpoint exists only when the flag is set (docker-compose.e2e.yml).
const testingModules = process.env.E2E_RESET_ENABLED === 'true' ? [TestingModule] : [];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 5432)),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', 'postgres'),
        database: config.get('DB_NAME', 'taskmanager'),
        entities: [Board, Task],
        // Demo project: schema is created from entities, no migrations.
        synchronize: true,
      }),
    }),
    BoardsModule,
    ...testingModules,
  ],
  controllers: [HealthController],
})
export class AppModule {}
