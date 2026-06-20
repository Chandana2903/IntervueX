import { Channel, Chat, MessageComposer, MessageList, Thread, Window } from "stream-chat-react";
import "stream-chat-react/dist/css/index.css";

export default function ChatPanel({ chatClient, channel }) {
  if (!chatClient || !channel) {
    return (
      <div className="flex h-full min-h-0 flex-1 items-center rounded-3xl border border-slate-200 bg-white p-4 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400">
        Stream chat is unavailable until the backend token route and Stream keys are configured.
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
      <Chat client={chatClient} theme="str-chat__theme-light">
        <Channel channel={channel}>
          <div className="flex h-full min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-hidden">
              <Window>
                <MessageList />
                <MessageComposer />
              </Window>
            </div>
            <Thread />
          </div>
        </Channel>
      </Chat>
    </div>
  );
}
