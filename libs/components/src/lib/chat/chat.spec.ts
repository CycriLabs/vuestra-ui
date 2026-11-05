import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Chat, CHAT_COLORS } from './chat';
import { ChatMessageDto, ChatParticipant } from './types';

const PARTICIPANTS: ChatParticipant[] = [
  { id: 'me', name: 'Marc' },
  { id: 'ana', name: 'Ana', color: 'rgb(255, 0, 0)' },
  { id: 'bob', name: 'Bob' },
];

const MESSAGES: ChatMessageDto[] = [
  { id: '1', author: 'me', content: 'Hello **all**' },
  { id: '2', author: 'ana', content: 'Hi' },
  { id: '3', author: 'ana', content: 'How are you?' },
  { id: '4', author: 'bob', content: 'Fine' },
];

@Component({
  imports: [Chat],
  template: `
    <vx-chat
      self="me"
      [messages]="messages()"
      [participants]="participants()"
      [typing]="typing()"
    >
      <p class="empty">No messages</p>
    </vx-chat>
  `,
})
class Host {
  readonly messages = signal<ChatMessageDto[]>(MESSAGES);
  readonly participants = signal<ChatParticipant[]>(PARTICIPANTS);
  readonly typing = signal<string[]>([]);
}

describe('Chat', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const chat = (): HTMLElement =>
      fixture.nativeElement.querySelector('vx-chat');
    const messages = (): HTMLElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll('vx-chat-message'));
    const bubble = (message: HTMLElement): HTMLElement =>
      message.querySelector('.vx-chat-content') as HTMLElement;
    return { fixture, host: fixture.componentInstance, chat, messages, bubble };
  }

  it('should be an accessible log of articles', async () => {
    const { chat, messages } = await create();

    expect(chat().getAttribute('role')).toBe('log');
    expect(chat().getAttribute('aria-label')).toBe('Conversation');
    expect(messages().every(m => m.getAttribute('role') === 'article')).toBe(
      true
    );
  });

  it('should render the content as markdown', async () => {
    const { messages, bubble } = await create();

    expect(bubble(messages()[0]).querySelector('strong')?.textContent).toBe(
      'all'
    );
  });

  it('should show own messages on the right and others on the left', async () => {
    const { messages } = await create();
    const [own, other] = messages();

    expect(own.classList).toContain('flex-row-reverse');
    expect(own.querySelector('vx-avatar')).toBeNull();
    expect(other.classList).not.toContain('flex-row-reverse');
    expect(other.querySelector('vx-avatar')).not.toBeNull();
  });

  it('should name the author of each message, visibly only for others', async () => {
    const { messages } = await create();
    const name = (message: HTMLElement) =>
      message.querySelector('span.text-xs') as HTMLElement;

    expect(name(messages()[0]).textContent?.trim()).toBe('Marc');
    expect(name(messages()[0]).classList).toContain('sr-only');
    expect(name(messages()[1]).classList).not.toContain('sr-only');
  });

  it('should group consecutive messages of the same author', async () => {
    const { messages } = await create();
    const [, first, second] = messages();

    expect(first.querySelector('vx-avatar')).not.toBeNull();
    expect(second.querySelector('vx-avatar')).toBeNull();
    expect(second.querySelector('span.text-xs')?.classList).toContain(
      'sr-only'
    );
  });

  it('should color participants by their own color or the default palette', async () => {
    const { messages, bubble } = await create();
    const [own, ana, , bob] = messages();

    expect(bubble(own).classList).toContain('bg-(--chat-outgoing-background)');
    expect(bubble(ana).getAttribute('style')).toContain('rgb(255, 0, 0)');
    // the first palette color, as normalized by the DOM
    expect(CHAT_COLORS[0]).toBe('#0284c7');
    expect(bubble(bob).getAttribute('style')).toContain('rgb(2, 132, 199)');
  });

  it('should fall back to the id of an unknown author', async () => {
    const { fixture, host, messages } = await create();
    host.participants.set([]);
    await fixture.whenStable();

    expect(messages()[0].textContent).toContain('You');
    expect(messages()[1].textContent).toContain('ana');
  });

  it('should show typing participants', async () => {
    const { fixture, host, chat } = await create();
    host.typing.set(['bob']);
    await fixture.whenStable();

    const status = chat().querySelector('[role="status"]');
    expect(status?.getAttribute('aria-label')).toBe('Bob is typing');
  });

  it('should show the content without messages', async () => {
    const { fixture, host, chat } = await create();
    expect(chat().querySelector('.empty')).toBeNull();

    host.messages.set([]);
    await fixture.whenStable();

    expect(chat().querySelector('.empty')?.textContent).toBe('No messages');
  });

  describe('scrolling', () => {
    function mockScroll(element: HTMLElement, scrollHeight: number) {
      Object.defineProperty(element, 'scrollHeight', {
        configurable: true,
        value: scrollHeight,
      });
      Object.defineProperty(element, 'clientHeight', {
        configurable: true,
        value: 100,
      });
    }

    it('should keep the newest message in view', async () => {
      const { fixture, host, chat } = await create();
      mockScroll(chat(), 500);

      host.messages.update(m => [
        ...m,
        { id: '5', author: 'ana', content: 'New' },
      ]);
      await fixture.whenStable();

      expect(chat().scrollTop).toBe(500);
    });

    it('should not scroll while reading older messages', async () => {
      const { fixture, host, chat } = await create();
      mockScroll(chat(), 500);
      chat().scrollTop = 0;
      chat().dispatchEvent(new Event('scroll'));

      host.messages.update(m => [
        ...m,
        { id: '5', author: 'ana', content: 'New' },
      ]);
      await fixture.whenStable();
      expect(chat().scrollTop).toBe(0);

      host.messages.update(m => [
        ...m,
        { id: '6', author: 'me', content: 'Mine' },
      ]);
      await fixture.whenStable();
      expect(chat().scrollTop).toBe(500);
    });
  });
});
