import { NotFoundException } from '@nestjs/common';
import { BoardsService } from './boards.service.js';

function build(board: unknown) {
  const boards = {
    findOne: vi.fn().mockResolvedValue(board),
    remove: vi.fn().mockResolvedValue(undefined),
  };
  const mail = { sendBoardDeleted: vi.fn().mockResolvedValue(undefined) };
  const service = new BoardsService(boards as never, {} as never, mail as never);
  return { service, boards, mail };
}

describe('BoardsService.remove', () => {
  it('deletes the board and sends the mail', async () => {
    const { service, boards, mail } = build({ id: 1, title: 'Work', tasks: [{}, {}] });

    await service.remove(1);

    expect(boards.remove).toHaveBeenCalled();
    expect(mail.sendBoardDeleted).toHaveBeenCalledWith('Work', 2);
  });

  it('throws NotFound and sends no mail for a missing board', async () => {
    const { service, mail } = build(null);

    await expect(service.remove(1)).rejects.toBeInstanceOf(NotFoundException);
    expect(mail.sendBoardDeleted).not.toHaveBeenCalled();
  });
});
