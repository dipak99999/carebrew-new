import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, LessThanOrEqual, Between } from 'typeorm';
import { TravelArrangement, TravelStatus } from './entities/travel-arrangement.entity';
import { CreateTravelArrangementDto } from './dto/create-travel-arrangement.dto';
import { UpdateTravelArrangementDto } from './dto/update-travel-arrangement.dto';
import { UpdateVisaDto } from './dto/update-visa.dto';
import { UpdateFlightDto } from './dto/update-flight.dto';
import { UpdateAccommodationDto } from './dto/update-accommodation.dto';
import { UpdateTransportDto } from './dto/update-transport.dto';

@Injectable()
export class TravelService {
  constructor(
    @InjectRepository(TravelArrangement)
    private travelRepository: Repository<TravelArrangement>,
  ) {}

  async create(
    createTravelDto: CreateTravelArrangementDto,
    agencyId: string,
  ): Promise<TravelArrangement> {
    const travel = this.travelRepository.create({
      ...createTravelDto,
      agencyId,
    });

    return await this.travelRepository.save(travel);
  }

  async findByPatient(patientId: string, agencyId: string): Promise<TravelArrangement[]> {
    return await this.travelRepository.find({
      where: { patientId, agencyId },
      relations: ['patient', 'scheduledTreatment', 'coordinator'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, agencyId: string): Promise<TravelArrangement> {
    const travel = await this.travelRepository.findOne({
      where: { id, agencyId },
      relations: ['patient', 'scheduledTreatment', 'coordinator'],
    });

    if (!travel) {
      throw new NotFoundException(`Travel arrangement with ID ${id} not found`);
    }

    return travel;
  }

  async update(
    id: string,
    updateTravelDto: UpdateTravelArrangementDto,
    agencyId: string,
  ): Promise<TravelArrangement> {
    const travel = await this.findOne(id, agencyId);

    Object.assign(travel, updateTravelDto);

    return await this.travelRepository.save(travel);
  }

  async updateVisa(
    id: string,
    updateVisaDto: UpdateVisaDto,
    agencyId: string,
  ): Promise<TravelArrangement> {
    const travel = await this.findOne(id, agencyId);

    Object.assign(travel, updateVisaDto);

    return await this.travelRepository.save(travel);
  }

  async updateFlights(
    id: string,
    updateFlightDto: UpdateFlightDto,
    agencyId: string,
  ): Promise<TravelArrangement> {
    const travel = await this.findOne(id, agencyId);

    Object.assign(travel, updateFlightDto);

    return await this.travelRepository.save(travel);
  }

  async updateAccommodation(
    id: string,
    updateAccommodationDto: UpdateAccommodationDto,
    agencyId: string,
  ): Promise<TravelArrangement> {
    const travel = await this.findOne(id, agencyId);

    Object.assign(travel, updateAccommodationDto);

    return await this.travelRepository.save(travel);
  }

  async updateTransport(
    id: string,
    updateTransportDto: UpdateTransportDto,
    agencyId: string,
  ): Promise<TravelArrangement> {
    const travel = await this.findOne(id, agencyId);

    Object.assign(travel, updateTransportDto);

    return await this.travelRepository.save(travel);
  }

  async getUpcomingArrivals(agencyId: string, daysAhead: number = 7): Promise<TravelArrangement[]> {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + daysAhead);

    return await this.travelRepository.find({
      where: {
        agencyId,
        outboundArrivalDate: Between(today, futureDate),
        status: TravelStatus.CONFIRMED,
      },
      relations: ['patient', 'coordinator'],
      order: { outboundArrivalDate: 'ASC' },
    });
  }

  async getStats(agencyId: string): Promise<any> {
    const [total, planning, confirmed, inProgress, completed] = await Promise.all([
      this.travelRepository.count({ where: { agencyId } }),
      this.travelRepository.count({
        where: { agencyId, status: TravelStatus.PLANNING },
      }),
      this.travelRepository.count({
        where: { agencyId, status: TravelStatus.CONFIRMED },
      }),
      this.travelRepository.count({
        where: { agencyId, status: TravelStatus.IN_PROGRESS },
      }),
      this.travelRepository.count({
        where: { agencyId, status: TravelStatus.COMPLETED },
      }),
    ]);

    // Get upcoming arrivals in next 7 days
    const upcomingArrivals = await this.getUpcomingArrivals(agencyId, 7);

    return {
      total,
      byStatus: {
        planning,
        confirmed,
        inProgress,
        completed,
      },
      upcomingArrivals: upcomingArrivals.length,
    };
  }
}
