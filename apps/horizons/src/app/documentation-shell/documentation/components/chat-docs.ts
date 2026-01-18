import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChatImports, ChatMessageDto } from '@eam-js/components/chat';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ChatImports, DemoComponents],
  template: `
    <demo-container>
      <demo-title>Chat Component</demo-title>
      <demo-description>
        The <code>eamx-chat</code> component is used to display a conversation
        interface within a web application. It allows to display messages
        between users in a chat-like format.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-chat [messages]="messages" />
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatDocs {
  protected readonly messages: ChatMessageDto[] = [
    {
      id: '1',
      type: 'USER',
      content:
        'I would like you the create the issues directly within the repository.',
    },
    {
      id: '2',
      type: 'ASSISTANT',
      content: `I'll create a sub-issue for the parent issue #282 in CycriLabs/eam-js.
        However, I need a bit more information to create the sub-issue properly.
        Could you please specify: Which form component should this sub-issue be
        for? (textarea, radiogroup, checkbox, select, or switch) Any additional
        details you'd like included in the sub-issue description? For example,
        you could say "Create a sub-issue for the textarea component" or "Create
        a sub-issue for the checkbox component with implementation details."`,
    },
    {
      id: '3',
      type: 'USER',
      content: 'Create a sub-issue for the select component.',
    },
    {
      id: '4',
      type: 'ASSISTANT',
      content: `I've created the sub-issue for the select component as requested. You can
        find it here: [Issue #283](}`,
    },
  ];
}
