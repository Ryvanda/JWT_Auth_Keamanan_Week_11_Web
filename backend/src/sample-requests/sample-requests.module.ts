import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SampleRequest } from './entities/sample-request.entity';
import { SampleRequestsController } from './sample-requests.controller';
import { SampleRequestsService } from './sample-requests.service';

@Module({
  imports: [TypeOrmModule.forFeature([SampleRequest]), AuthModule],
  controllers: [SampleRequestsController],
  providers: [SampleRequestsService],
})
export class SampleRequestsModule {}
