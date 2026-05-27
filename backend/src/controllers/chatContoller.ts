cat > /home/claude/restaurant-app/backend/src/controllers/chatController.ts << 'TSEOF'
import { Request, Response } from 'express';
import {
  chat,
  getCustomerContext,
  getMenuContext,
  persistChatSession,
  loadChatHistory,
  ChatMessage,
} from '../services/openaiService';

// POST /api/chat/message
export async function sendMessage(req: Request, res: Response): Promise<void> {
  try {
    const customerId = (req as any).user?.id;
    if (!customerId) { res.status(401).json({ error: 'Unauthorized' }); return; }

    const { message, conversationHistory } = req.body as {
      message: string;
      conversationHistory?: ChatMessage[];
    };

    if (!message?.trim()) { res.status(400).json({ error: 'Message is required' }); return; }

    let history: ChatMessage[] = conversationHistory?.length
      ? conversationHistory
      : await loadChatHistory(customerId);

    const messages: ChatMessage[] = [
      ...history,
      { role: 'user', content: message.trim() },
    ];

    const [customerContext, menuItems] = await Promise.all([
      getCustomerContext(customerId),
      getMenuContext(),
    ]);

    const { reply, updatedMessages } = await chat({ messages, customerContext, menuItems });

    persistChatSession(customerId, updatedMessages).catch(console.error);

    res.json({ reply, conversationHistory: updatedMessages });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
}

// GET /api/chat/history
export async function getChatHistory(req: Request, res: Response): Promise<void> {
  try {
    const customerId = (req as any).user?.id;
    if (!customerId) { res.status(401).json({ error: 'Unauthorized' }); return; }
    const history = await loadChatHistory(customerId);
    res.json({ history });
  } catch (error: any) {
    console.error('Chat history error:', error);
    res.status(500).json({ error: 'Failed to load chat history' });
  }
}

// DELETE /api/chat/history
export async function clearChatHistory(req: Request, res: Response): Promise<void> {
  try {
    const customerId = (req as any).user?.id;
    if (!customerId) { res.status(401).json({ error: 'Unauthorized' }); return; }
    await persistChatSession(customerId, []);
    res.json({ success: true });
  } catch (error: any) {
    console.error('Clear chat error:', error);
    res.status(500).json({ error: 'Failed to clear chat history' });
  }
}
TSEOF

