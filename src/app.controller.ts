import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AnyAuthGuard, UserGuard, ServiceGuard } from './common/guard';

@Controller()
export class AppController {
  @UseGuards(UserGuard())
  @Get('user-only')
  userOnly(@Req() req) {
    return { msg: 'hello user', user: req.auth.user };
  }

  @UseGuards(ServiceGuard())
  @Get('service-only')
  serviceOnly(@Req() req) {
    return { msg: 'hello service', apiKeyId: req.auth.apiKey.id };
  }

  @UseGuards(AnyAuthGuard())
  @Get('either')
  either(@Req() req) {
    return { msg: 'hello credential', auth: req.auth };
  }
}
