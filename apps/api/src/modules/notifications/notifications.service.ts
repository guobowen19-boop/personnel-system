import { Injectable } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(private gateway: NotificationsGateway) {}

  broadcast(event: string, data: any) {
    this.gateway.server.emit(event, data);
  }
}
