import express, { Express, Request, Response } from 'express';
import { EventEmitter } from 'events';
import { PipelockEvent } from '../shared/types';

export class WebhookServer extends EventEmitter {
  private app: Express;
  private server: any = null;
  private port: number;

  constructor(port: number = 7890) {
    super();
    this.port = port;
    this.app = express();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.app.use(express.json());

    this.app.post('/pipelock-events', (req: Request, res: Response) => {
      try {
        const event = req.body as PipelockEvent;
        console.log('Received pipelock event:', event);
        this.emit('pipelock-event', event);
        res.json({ status: 'ok' });
      } catch (err) {
        console.error('Error processing pipelock event:', err);
        res.status(400).json({ error: 'Invalid event' });
      }
    });

    this.app.get('/health', (req: Request, res: Response) => {
      res.json({ status: 'ok', port: this.port });
    });
  }

  start(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.server = this.app.listen(this.port, () => {
        console.log(`WebhookServer: listening on port ${this.port}`);
        resolve();
      });
      this.server.on('error', (err: any) => {
        console.error('WebhookServer error:', err);
        reject(err);
      });
    });
  }

  stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          console.log('WebhookServer: stopped');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
