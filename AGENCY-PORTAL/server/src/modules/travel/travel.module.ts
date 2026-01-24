import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TravelService } from './travel.service';
import { TravelController } from './travel.controller';
import { TravelArrangement } from './entities/travel-arrangement.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TravelArrangement])],
  controllers: [TravelController],
  providers: [TravelService],
  exports: [TravelService],
})
export class TravelModule {}
