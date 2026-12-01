import { Controller, HttpCode, Module, Post } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Controller('testing')
class TestingController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  @Post('reset')
  @HttpCode(204)
  async reset(): Promise<void> {
    await this.dataSource.query('TRUNCATE TABLE tasks, boards RESTART IDENTITY CASCADE');
  }
}

/** Registered only when E2E_RESET_ENABLED=true (see app.module.ts). */
@Module({ controllers: [TestingController] })
export class TestingModule {}
