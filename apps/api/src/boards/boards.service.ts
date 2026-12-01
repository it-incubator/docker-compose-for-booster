import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MailService } from '../mail/mail.service.js';
import { Task } from '../tasks/task.entity.js';
import { Board } from './board.entity.js';
import { CreateBoardDto, CreateTaskDto, UpdateTaskDto } from './dto.js';

@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(Board) private readonly boards: Repository<Board>,
    @InjectRepository(Task) private readonly tasks: Repository<Task>,
    private readonly mail: MailService,
  ) {}

  findAll(): Promise<Board[]> {
    return this.boards.find({ relations: { tasks: true }, order: { id: 'ASC', tasks: { id: 'ASC' } } });
  }

  async findOne(id: number): Promise<Board> {
    const board = await this.boards.findOne({
      where: { id },
      relations: { tasks: true },
      order: { tasks: { id: 'ASC' } },
    });
    if (!board) throw new NotFoundException(`Board ${id} not found`);
    return board;
  }

  create(dto: CreateBoardDto): Promise<Board> {
    return this.boards.save(this.boards.create(dto));
  }

  async remove(id: number): Promise<void> {
    const board = await this.findOne(id);
    await this.boards.remove(board);
    await this.mail.sendBoardDeleted(board.title, board.tasks.length);
  }

  async addTask(boardId: number, dto: CreateTaskDto): Promise<Task> {
    await this.findOne(boardId);
    return this.tasks.save(this.tasks.create({ title: dto.title, boardId }));
  }

  async updateTask(id: number, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.tasks.findOneBy({ id });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return this.tasks.save(Object.assign(task, dto));
  }

  async removeTask(id: number): Promise<void> {
    const result = await this.tasks.delete(id);
    if (!result.affected) throw new NotFoundException(`Task ${id} not found`);
  }
}
