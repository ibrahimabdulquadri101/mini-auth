import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Get,
  Param,
} from '@nestjs/common';
import { KeysService } from './keys.service';
import { UserGuard } from '../common/guard';
import { IsString, IsOptional, IsInt } from 'class-validator';

class CreateKeyDto {
  @IsString() name: string;
  @IsOptional() @IsInt() ttlSeconds?: number;
}

@Controller('keys')
export class KeysController {
  constructor(private keys: KeysService) {}
  @UseGuards(UserGuard())
  @Post('create')
  async create(@Body() body: CreateKeyDto, @Req() req: any) {
    if (!req.auth || req.auth.type !== 'user') {
      throw new Error('Only authenticated users can create keys');
    }
    return this.keys.createKey(req.auth.user, body.name, body.ttlSeconds);
  }

  @UseGuards(UserGuard())
  @Get('list')
  async list(@Req() req: any) {
    if (!req.auth || req.auth.type !== 'user') throw new Error('Only user');
    return this.keys.listForUser(req.auth.user);
  }

  @UseGuards(UserGuard())
  @Post('revoke/:id')
  async revoke(@Param('id') id: string, @Req() req: any) {
    if (!req.auth || req.auth.type !== 'user') throw new Error('Only user');
    return this.keys.revoke(id, req.auth.user);
  }
}
