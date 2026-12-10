import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function ReplyMarkdown({ text }: { text: string }) {
  return <div className="agri-markdown">
    <Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={['img']}
      components={{
        table: ({ node: _node, ...props }) => <div className="agri-table-scroll" tabIndex={0}><table {...props} /></div>,
      }}>{text}</Markdown>
  </div>;
}
