import { Injectable } from '@nestjs/common';

@Injectable()
export class ProfileService {
  async getProfile(userId: string): Promise<any> {
    return { userId };
  }
}
