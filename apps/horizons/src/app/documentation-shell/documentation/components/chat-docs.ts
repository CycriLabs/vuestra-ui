import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Button } from '@vuestra/components/button';
import {
  ChatImports,
  ChatMessageDto,
  ChatParticipant,
} from '@vuestra/components/chat';
import { Input } from '@vuestra/components/input';
import { DemoComponents } from '../../../../components/demo-components';

const ASSISTANT_REPLY = `Sure, here is a **checklist** for the release:

1. Merge the open pull requests
2. Run the \`release\` workflow
3. Announce it in the news

> Let me know if I should create issues for it.`;

@Component({
  imports: [Button, ChatImports, DemoComponents, Input, ReactiveFormsModule],
  template: `
    <demo-container>
      <demo-title>Chat Component</demo-title>
      <demo-description>
        The <code>vx-chat</code> component displays a conversation of two or
        more participants as a scrollable list of messages, e.g. between users
        or between a user and an assistant. Messages of the local participant
        are shown on the right, those of all others on the left, each in a color
        of their own. Message content is rendered as markdown.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-chat
          class="h-80 rounded-lg border"
          self="me"
          [messages]="conversation"
          [participants]="people"
        />
      </demo-section>

      <demo-section id="group" title="More Participants">
        <p class="mb-2 text-sm">
          Every participant gets a color of the default palette unless it has a
          <code>color</code> of its own.
        </p>
        <vx-chat
          class="h-96 rounded-lg border"
          self="me"
          [messages]="group"
          [participants]="people"
        />
      </demo-section>

      <demo-section id="assistant" title="Assistant">
        <p class="mb-2 text-sm">
          A question and answer conversation with an assistant. While the answer
          is pending, the assistant is shown as typing. The chat keeps the
          newest message in view unless it was scrolled up.
        </p>
        <div class="flex h-96 flex-col rounded-lg border">
          <vx-chat
            class="flex-1"
            label="Assistant conversation"
            self="me"
            [messages]="assistantMessages()"
            [participants]="assistantParticipants"
            [typing]="answering() ? ['assistant'] : []"
          >
            <p class="text-muted-foreground m-auto text-sm">
              Ask the assistant anything.
            </p>
          </vx-chat>
          <form
            class="flex gap-2 border-t p-2"
            [formGroup]="form"
            (ngSubmit)="ask()"
          >
            <input
              aria-label="Message"
              class="flex-1"
              formControlName="question"
              placeholder="Ask a question"
              vxInput
            />
            <button type="submit" vxButton [disabled]="answering()">
              Send
            </button>
          </form>
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>messages</code>: ChatMessageDto[] - The messages with
            <code>id</code>, <code>author</code> (participant id), markdown
            <code>content</code> and optional <code>timestamp</code>
          </li>
          <li>
            <code>participants</code>: ChatParticipant[] - Name and optional
            <code>color</code>, <code>image</code> or <code>icon</code> of the
            authors
          </li>
          <li>
            <code>self</code>: string - Id of the local participant, whose
            messages are shown on the right
          </li>
          <li>
            <code>typing</code>: string[] - Ids of participants currently
            writing
          </li>
          <li>
            <code>timeFormat</code>: string - Angular date format of the
            timestamps, <code>shortTime</code> by default
          </li>
          <li>
            <code>label</code>, <code>selfLabel</code>,
            <code>typingLabel</code>: string - Accessible label of the
            conversation, name of an unknown local participant and text read for
            a typing participant
          </li>
          <li><code>scrollToBottom()</code> - Scrolls to the newest message</li>
          <li>Content is shown while there are no messages</li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>chat</code>):
          <code>--chat-outgoing-background</code>,
          <code>--chat-outgoing-foreground</code> and
          <code>--chat-incoming-background</code> for the bubbles without a
          participant color. In dark mode the own messages use a faint tint of
          the primary color.
        </p>
      </api-docs>
    </demo-container>
  `,
})
export class ChatDocs {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly people: ChatParticipant[] = [
    { id: 'me', name: 'Marc' },
    { id: 'ana', name: 'Ana' },
    { id: 'ben', name: 'Ben' },
    { id: 'cleo', name: 'Cleo', color: '#16a34a' },
  ];
  protected readonly conversation: ChatMessageDto[] = [
    {
      id: '1',
      author: 'ana',
      content: 'Did you have a look at the new **board** component?',
      timestamp: '2026-10-16T09:12:00',
    },
    {
      id: '2',
      author: 'me',
      content: 'Yes, the swimlanes work great.',
      timestamp: '2026-10-16T09:14:00',
    },
    {
      id: '3',
      author: 'me',
      content: 'Only the WIP limits need some more tests.',
      timestamp: '2026-10-16T09:14:30',
    },
    {
      id: '4',
      author: 'ana',
      content: 'Great, I will add them to [#446](#).',
      timestamp: '2026-10-16T09:16:00',
    },
  ];
  protected readonly group: ChatMessageDto[] = [
    { id: '1', author: 'ana', content: 'Who joins the review today?' },
    { id: '2', author: 'ben', content: 'I do, at 3 pm.' },
    { id: '3', author: 'cleo', content: 'Me too.' },
    { id: '4', author: 'me', content: 'Count me in.' },
    { id: '5', author: 'ana', content: 'Perfect, see you there!' },
    { id: '6', author: 'ben', content: 'Should we prepare anything?' },
    {
      id: '7',
      author: 'cleo',
      content: '- the demo data\n- the open questions',
    },
  ];

  protected readonly assistantParticipants: ChatParticipant[] = [
    { id: 'me', name: 'Marc' },
    { id: 'assistant', name: 'Assistant', icon: 'smart_toy' },
  ];
  protected readonly assistantMessages = signal<ChatMessageDto[]>([]);
  protected readonly answering = signal(false);
  protected readonly form = new FormGroup({
    question: new FormControl('', { nonNullable: true }),
  });

  protected ask() {
    const question = this.form.controls.question.value.trim();
    if (!question || this.answering()) {
      return;
    }
    this.add('me', question);
    this.form.reset();
    this.answering.set(true);

    // a real assistant would answer from a backend
    const timeout = setTimeout(() => {
      this.add('assistant', ASSISTANT_REPLY);
      this.answering.set(false);
    }, 1500);
    this.destroyRef.onDestroy(() => clearTimeout(timeout));
  }

  private add(author: string, content: string) {
    this.assistantMessages.update(messages => [
      ...messages,
      { id: crypto.randomUUID(), author, content, timestamp: new Date() },
    ]);
  }
}
