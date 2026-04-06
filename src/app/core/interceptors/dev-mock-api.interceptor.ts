import { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';

// Minimal development mock API to satisfy initial resolver calls
// and prevent HttpErrorResponse(200) due to index.html being returned.
// NOTE: Keep data shapes simple but compatible with consumers.

const navigationMock = {
  default: [
    {
      id: 'dashboard',
      title: 'Dashboard',
      type: 'basic',
      icon: 'heroicons_outline:home',
      link: '/dashboard',
    },
  ],
  compact: [],
  futuristic: [],
  horizontal: [],
};

let messagesMock: any[] = [];
let notificationsMock: any[] = [];
const shortcutsMock: any[] = [];

const chatsMock = [
  {
    id: 'nb-chat-1',
    name: 'NotBadLab Bot',
    muted: false,
    lastMessage: 'Welcome to NotBadLab! 👋',
    messages: [
      {
        id: 'm1',
        chatId: 'nb-chat-1',
        contactId: 'bot',
        value: 'Welcome to NotBadLab! 👋',
        createdAt: new Date().toISOString(),
      },
    ],
  },
];

export const devMockApiInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const { url, method } = req;

  // Only handle our API routes
  if (!url.startsWith('api/')) {
    return next(req);
  }

  // Navigation
  if (method === 'GET' && url === 'api/common/navigation') {
    return of(new HttpResponse({ status: 200, body: navigationMock }));
  }

  // Messages
  if (url.startsWith('api/common/messages')) {
    // GET all
    if (method === 'GET' && url === 'api/common/messages') {
      return of(new HttpResponse({ status: 200, body: messagesMock }));
    }
    // Mark all as read
    if (method === 'GET' && url === 'api/common/messages/mark-all-as-read') {
      messagesMock = messagesMock.map((m) => ({ ...m, read: true }));
      return of(new HttpResponse({ status: 200, body: true }));
    }
    // CREATE
    if (method === 'POST' && url === 'api/common/messages') {
      const newMessage = {
        id: `m_${Date.now()}`,
        read: false,
        ...req.body?.message,
      };
      messagesMock = [...messagesMock, newMessage];
      return of(new HttpResponse({ status: 200, body: newMessage }));
    }
    // UPDATE
    if (method === 'PATCH' && url === 'api/common/messages') {
      const { id, message } = req.body || {};
      messagesMock = messagesMock.map((m) => (m.id === id ? { ...m, ...message } : m));
      const updated = messagesMock.find((m) => m.id === id);
      return of(new HttpResponse({ status: 200, body: updated }));
    }
    // DELETE
    if (method === 'DELETE' && url === 'api/common/messages') {
      const id = req.params.get('id');
      const before = messagesMock.length;
      messagesMock = messagesMock.filter((m) => m.id !== id);
      const deleted = messagesMock.length < before;
      return of(new HttpResponse({ status: 200, body: deleted }));
    }
  }

  // Notifications
  if (url.startsWith('api/common/notifications')) {
    if (method === 'GET' && url === 'api/common/notifications') {
      return of(new HttpResponse({ status: 200, body: notificationsMock }));
    }
    if (method === 'GET' && url === 'api/common/notifications/mark-all-as-read') {
      notificationsMock = notificationsMock.map((n) => ({ ...n, read: true }));
      return of(new HttpResponse({ status: 200, body: true }));
    }
    if (method === 'POST' && url === 'api/common/notifications') {
      const newNotification = {
        id: `n_${Date.now()}`,
        read: false,
        ...req.body?.notification,
      };
      notificationsMock = [...notificationsMock, newNotification];
      return of(new HttpResponse({ status: 200, body: newNotification }));
    }
    if (method === 'PATCH' && url === 'api/common/notifications') {
      const { id, notification } = req.body || {};
      notificationsMock = notificationsMock.map((n) => (n.id === id ? { ...n, ...notification } : n));
      const updated = notificationsMock.find((n) => n.id === id);
      return of(new HttpResponse({ status: 200, body: updated }));
    }
    if (method === 'DELETE' && url === 'api/common/notifications') {
      const id = req.params.get('id');
      const before = notificationsMock.length;
      notificationsMock = notificationsMock.filter((n) => n.id !== id);
      const deleted = notificationsMock.length < before;
      return of(new HttpResponse({ status: 200, body: deleted }));
    }
  }

  // Shortcuts
  if (method === 'GET' && url === 'api/common/shortcuts') {
    return of(new HttpResponse({ status: 200, body: shortcutsMock }));
  }

  // Quick chat
  if (method === 'GET' && url === 'api/apps/chat/chats') {
    const minimalChats = chatsMock.map((c) => ({ id: c.id, name: c.name, muted: c.muted, lastMessage: c.lastMessage }));
    return of(new HttpResponse({ status: 200, body: minimalChats }));
  }
  if (method === 'GET' && url === 'api/apps/chat/chat') {
    const id = req.params.get('id');
    const chat = chatsMock.find((c) => c.id === id) || null;
    return of(new HttpResponse({ status: 200, body: chat }));
  }

  // Fallback: pass through
  return next(req);
};
