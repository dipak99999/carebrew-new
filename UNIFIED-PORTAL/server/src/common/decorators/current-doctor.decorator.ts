import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentDoctor = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const doctor = request.user;

    return data ? doctor?.[data] : doctor;
  },
);
