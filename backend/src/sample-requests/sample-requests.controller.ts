import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  AuthenticatedRequest,
  JwtAuthGuard,
} from '../auth/guards/jwt-auth.guard';
import { SpiceCommodity } from '../supplies/entities/supply.entity';
import { CreateSampleRequestDto } from './dto/create-sample-request.dto';
import { UpdateSampleRequestDto } from './dto/update-sample-request.dto';
import { SampleStatus } from './entities/sample-request.entity';
import { SampleRequestsService } from './sample-requests.service';

@Controller('sample-requests')
@UseGuards(JwtAuthGuard)
export class SampleRequestsController {
  constructor(private readonly sampleRequestsService: SampleRequestsService) {}

  @Get()
  findAll(
    @Query('commodity') commodity?: SpiceCommodity,
    @Query('status') status?: SampleStatus,
    @Query('search') search?: string,
  ) {
    return this.sampleRequestsService.findAll({ commodity, status, search });
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.sampleRequestsService.findOne(id);
  }

  @Post()
  create(
    @Body() dto: CreateSampleRequestDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.sampleRequestsService.create(dto, req.user.sub);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSampleRequestDto,
  ) {
    return this.sampleRequestsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.sampleRequestsService.remove(id);
  }
}
