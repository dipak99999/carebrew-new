import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { TreatmentsController } from './treatments.controller';
import { TreatmentsService } from './treatments.service';
import { TreatmentPlan } from './entities/treatment-plan.entity';
import { User } from '../users/entities/user.entity';
import { Provider } from '../find-care/entities/provider.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TreatmentPlan, User, Provider]),
    ConfigModule,
  ],
  controllers: [TreatmentsController],
  providers: [TreatmentsService],
  exports: [TreatmentsService],
})
export class TreatmentsModule {}
