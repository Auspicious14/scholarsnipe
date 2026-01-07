import { OnGatewayConnection } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class IntelligenceGateway implements OnGatewayConnection {
    server: Server;
    handleConnection(client: Socket): void;
    handleIdentify(client: Socket, userId: string): void;
    broadcastTargetAcquired(opportunity: any): void;
    emitScoredTarget(userId: string, scoredOpportunity: any): void;
    broadcastScrapeProgress(current: number, total: number): void;
    broadcastScrapeComplete(): void;
}
