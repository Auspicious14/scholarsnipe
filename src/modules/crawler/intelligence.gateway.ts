import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class IntelligenceGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log('Tactical Uplink Established:', client.id);
  }

  @SubscribeMessage('identify')
  handleIdentify(
    @ConnectedSocket() client: Socket,
    @MessageBody() userId: string,
  ) {
    client.join(`user_${userId}`);
    console.log(`Client ${client.id} identified as User ${userId}`);
  }

  broadcastTargetAcquired(opportunity: any) {
    // Broadcast raw opportunity to everyone (or we could handle scoring here)
    this.server.emit('target_acquired', opportunity);
  }

  emitScoredTarget(userId: string, scoredOpportunity: any) {
    this.server.to(`user_${userId}`).emit('target_scored', scoredOpportunity);
  }

  broadcastScrapeProgress(current: number, total: number) {
    this.server.emit('scrape_progress', { current, total });
  }

  broadcastScrapeComplete() {
    this.server.emit('scrape_complete');
  }
}
