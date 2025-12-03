import { Response } from 'express';

// Store active SSE connections
// Key can be userId (for notifications) or userId-complaintId (for complaint updates)
const sseConnections = new Map<string, Response>();

/**
 * Register SSE connection with a connection key
 * @param connectionKey - Unique key for the connection (e.g., userId or userId-complaintId)
 */
export function registerSSEConnection(connectionKey: string, res: Response) {
  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
  
  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'SSE connection established' })}\n\n`);
  
  // Store connection
  sseConnections.set(connectionKey, res);
  
  // Keep connection alive with heartbeat
  const heartbeat = setInterval(() => {
    if (sseConnections.has(connectionKey)) {
      res.write(`: heartbeat\n\n`);
    } else {
      clearInterval(heartbeat);
    }
  }, 30000); // Every 30 seconds
  
  // Clean up on disconnect
  res.on('close', () => {
    sseConnections.delete(connectionKey);
    clearInterval(heartbeat);
  });
}

/**
 * Send notification to specific user via SSE
 * @param connectionKey - Connection key (userId or userId-complaintId)
 */
export function sendNotificationToUser(connectionKey: string, data: any) {
  const connection = sseConnections.get(connectionKey);
  if (connection) {
    try {
      connection.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch (error) {
      // Connection might be closed, remove it
      sseConnections.delete(connectionKey);
    }
  }
}

/**
 * Send notification to all users watching a specific complaint
 * @param complaintId - The complaint ID
 * @param data - Data to send
 */
export function sendToComplaintWatchers(complaintId: string, data: any) {
  // Find all connections that are watching this complaint
  // Connection keys for complaints are in format: userId-complaintId
  for (const [key, connection] of sseConnections.entries()) {
    if (key.endsWith(`-${complaintId}`)) {
      try {
        // ส่ง event type เพื่อให้ frontend สามารถ listen ได้ถูกต้อง
        const eventType = data.type || 'message';
        connection.write(`event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`);
      } catch (error) {
        // Connection might be closed, remove it
        sseConnections.delete(key);
      }
    }
  }
}

/**
 * Remove SSE connection
 */
export function removeSSEConnection(connectionKey: string) {
  sseConnections.delete(connectionKey);
}

