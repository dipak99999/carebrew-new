import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FindCareController } from './find-care.controller';
import { FindCareService } from './find-care.service';
import { Provider } from './entities/provider.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Provider])],
  controllers: [FindCareController],
  providers: [FindCareService],
  exports: [FindCareService],
})
export class FindCareModule {}
