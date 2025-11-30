import { Response } from 'express';

// Store active SSE connections
const sseConnections = new Map<string, Response>();

/**
 * Register SSE connection for a user
 */
export function registerSSEConnection(userId: string, res: Response) {
  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
  
  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'SSE connection established' })}\n\n`);
  
  // Store connection
  sseConnections.set(userId, res);
  
  // Keep connection alive with heartbeat
  const heartbeat = setInterval(() => {
    if (sseConnections.has(userId)) {
      res.write(`: heartbeat\n\n`);
    } else {
      clearInterval(heartbeat);
    }
  }, 30000); // Every 30 seconds
  
  // Clean up on disconnect
  res.on('close', () => {
    sseConnections.delete(userId);
    clearInterval(heartbeat);
  });
}

/**
 * Send notification to specific user via SSE
 */
export function sendNotificationToUser(userId: string, data: any) {
  const connection = sseConnections.get(userId);
  if (connection) {
    try {
      connection.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch (error) {
      // Connection might be closed, remove it
      sseConnections.delete(userId);
    }
  }
}

/**
 * Remove SSE connection for a user
 */
export function removeSSEConnection(userId: string) {
  sseConnections.delete(userId);
}

