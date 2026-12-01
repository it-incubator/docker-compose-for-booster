import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { BoardsService } from './boards.service.js';
import { CreateBoardDto, CreateTaskDto, UpdateTaskDto } from './dto.js';

@Controller()
export class BoardsController {
  constructor(private readonly service: BoardsService) {}

  @Get('boards')
  findAll() {
    return this.service.findAll();
  }

  @Get('boards/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post('boards')
  create(@Body() dto: CreateBoardDto) {
    return this.service.create(dto);
  }

  @Delete('boards/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }

  @Post('boards/:id/tasks')
  addTask(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateTaskDto) {
    return this.service.addTask(id, dto);
  }

  @Patch('tasks/:id')
  updateTask(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto) {
    return this.service.updateTask(id, dto);
  }

  @Delete('tasks/:id')
  @HttpCode(204)
  removeTask(@Param('id', ParseIntPipe) id: number) {
    return this.service.removeTask(id);
  }
}
