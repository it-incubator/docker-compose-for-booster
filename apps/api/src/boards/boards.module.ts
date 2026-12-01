import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailModule } from '../mail/mail.module.js';
import { Task } from '../tasks/task.entity.js';
import { Board } from './board.entity.js';
import { BoardsController } from './boards.controller.js';
import { BoardsService } from './boards.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Board, Task]), MailModule],
  controllers: [BoardsController],
  providers: [BoardsService],
})
export class BoardsModule {}
