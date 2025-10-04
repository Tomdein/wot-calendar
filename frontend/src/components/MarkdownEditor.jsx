// frontend/src/components/MarkdownEditor.jsx
import React, { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkEmoji from 'remark-emoji';
import { remarkTemplates } from "../utils/remarkTemplates";
import { EmojiPicker } from '@ferrucc-io/emoji-picker';

export default function MarkdownEditor({ onSend, vars, markdown, setMarkdown }) {
    if (markdown === null || setMarkdown === null) {
        return (<div className="text-red-500">Missing markdown or setMarkdown prop!!!</div>);
    }

    const [showEmojiPopover, setShowEmojiPopover] = useState(false);
    const [showPopover, setShowPopover] = useState(false);
    const emojiCursorPos = useRef(0);

    const handleSend = async () => {
        // Process markdown with variables substituted using unified processor
        const { unified } = await import('unified');
        const remarkParse = (await import('remark-parse')).default;
        const remarkStringify = (await import('remark-stringify')).default;

        const processor = unified()
            .use(remarkParse)
            .use(remarkTemplates, vars)
            .use(remarkStringify);

        const processedMarkdown = await processor.process(markdown);
        const processedMarkdownString = processedMarkdown.toString();

        if (!!onSend) {
            onSend({ markdown, vars, processedMarkdown: processedMarkdownString });
        }
    };

    const handleEmojiSelect = (emoji) => {
        const textBefore = markdown.substring(0, emojiCursorPos.current);
        const textAfter = markdown.substring(emojiCursorPos.current);
        setMarkdown(textBefore + emoji + textAfter);
        emojiCursorPos.current += emoji.length;
    }

    return (
        <div>

            <div className="flex flex-col md:flex-col gap-4">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Editor Panel */}
                    <div className="flex-1 flex flex-col">

                        <div className="relative w-full">
                            <textarea
                                className="w-full h-48 field-sizing-content p-2 rounded border bg-gray-800 text-white pr-10"
                                value={markdown}
                                onChange={(e) => setMarkdown(e.target.value)}
                                onSelect={(event) => { emojiCursorPos.current = event.target.selectionStart; }}
                            />

                            {/* Icon Emoji Trigger in Top-Right */}
                            <div className="absolute top-2 right-5">

                                {/* Info Icon (can replace with your own PNG/SVG) */}
                                <svg
                                    onClick={() => setShowEmojiPopover(!showEmojiPopover)}
                                    className="h-7 w-7 text-gray-500 hover:text-gray-400 peer cursor-pointer"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
                                    <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g>
                                    <g id="SVGRepo_iconCarrier">
                                        <path d="M8.9126 15.9336C10.1709 16.249 11.5985 16.2492 13.0351 15.8642C14.4717 15.4793 15.7079 14.7653 16.64 13.863" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"></path>
                                        <ellipse cx="14.5094" cy="9.77405" rx="1" ry="1.5" transform="rotate(-15 14.5094 9.77405)" fill="currentColor"></ellipse>
                                        <ellipse cx="8.71402" cy="11.3278" rx="1" ry="1.5" transform="rotate(-15 8.71402 11.3278)" fill="currentColor"></ellipse>
                                        <path d="M20.7964 9.643C21.9075 13.7897 22.4631 15.863 21.5201 17.4964C20.577 19.1298 18.5037 19.6853 14.357 20.7964C10.2103 21.9075 8.13698 22.4631 6.50359 21.5201C4.87021 20.577 4.31466 18.5037 3.20356 14.357C2.09246 10.2103 1.53691 8.13698 2.47995 6.50359C3.42298 4.87021 5.49632 4.31466 9.643 3.20356C13.7897 2.09246 15.863 1.53691 17.4964 2.47995C18.5048 3.06212 19.1023 4.07505 19.6734 5.74061" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"></path>
                                        <path d="M13 16.0004L13.478 16.9742C13.8393 17.7104 14.7249 18.0198 15.4661 17.6689C16.2223 17.311 16.5394 16.4035 16.1708 15.6524L15.7115 14.7168" stroke="currentColor" strokeWidth="1.5"></path>
                                    </g>
                                </svg>



                                {/* Hover Tooltip */}
                                <div className="absolute right-0 mt-1 hidden peer-hover:block bg-black text-white text-xs rounded px-2 py-1 whitespace-pre z-20">
                                    Emoji
                                </div>
                            </div>


                            {/* Icon Trigger in Top-Right */}
                            <div className="absolute top-10 right-5">

                                {/* Info Icon (can replace with your own PNG/SVG) */}
                                <svg
                                    onClick={() => setShowPopover(!showPopover)}
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-7 w-7 text-gray-500 hover:text-gray-400 cursor-pointer peer"
                                    viewBox="0 0 16 16"
                                    fill="currentColor"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M5.387 11.523a.402.402 0 0 1 .593-.367c.058.031.11.065.157.102.047.036.088.07.125.101a.177.177 0 0 0 .117.047c.052 0 .12-.04.203-.117.083-.078.175-.182.273-.313.1-.13.201-.268.305-.414.104-.146.2-.294.29-.445l.226-.39c.062-.11.107-.199.133-.266a15.33 15.33 0 0 0-.133-.524 15.384 15.384 0 0 1-.133-.523 3.72 3.72 0 0 0-.133-.422 1.04 1.04 0 0 0-.187-.313.656.656 0 0 0-.266-.187 1.374 1.374 0 0 0-.375-.07 1.628 1.628 0 0 0-.328.031v-.195L7.69 7a2.345 2.345 0 0 1 .461.734c.052.13.097.263.133.399.037.135.076.283.117.445.078-.115.175-.26.29-.438a4.49 4.49 0 0 1 .398-.523c.15-.172.31-.315.476-.43A1.02 1.02 0 0 1 10.089 7c.13 0 .247.034.351.101.105.068.157.175.157.32 0 .282-.141.423-.422.423a.608.608 0 0 1-.29-.07.608.608 0 0 0-.288-.071c-.1 0-.203.05-.313.148a2.3 2.3 0 0 0-.312.352 9.5 9.5 0 0 0-.485.734l.446 1.852a1.56 1.56 0 0 0 .093.344.669.669 0 0 0 .094.171.184.184 0 0 0 .125.079.37.37 0 0 0 .211-.086 2.14 2.14 0 0 0 .43-.47c.052-.077.093-.15.125-.218l.187.094a2.025 2.025 0 0 1-.219.367 3.775 3.775 0 0 1-.351.422 3.38 3.38 0 0 1-.406.36c-.141.104-.269.153-.383.148a.397.397 0 0 1-.281-.102 1.491 1.491 0 0 1-.204-.234 1.599 1.599 0 0 1-.132-.36 8.263 8.263 0 0 1-.118-.507 34.16 34.16 0 0 1-.101-.532 2.212 2.212 0 0 0-.11-.414l-.203.375a4.489 4.489 0 0 1-.28.453c-.11.157-.222.316-.337.477a2.46 2.46 0 0 1-.375.422c-.135.12-.265.221-.39.305A.66.66 0 0 1 5.91 12a.539.539 0 0 1-.36-.133.454.454 0 0 1-.163-.344zm6.11.477c.28-.36.496-.748.648-1.164a3.87 3.87 0 0 0 .226-1.32c0-.47-.075-.912-.226-1.329A4.57 4.57 0 0 0 11.495 7h.734a3.77 3.77 0 0 1 .922 2.515c0 .474-.073.917-.218 1.329-.146.411-.38.796-.704 1.156h-.734zM3.77 12a3.373 3.373 0 0 1-.704-1.149 3.97 3.97 0 0 1-.218-1.336c0-.953.307-1.791.922-2.515h.726a4.132 4.132 0 0 0-.64 1.18 4.205 4.205 0 0 0-.227 1.335A3.929 3.929 0 0 0 4.496 12H3.77z"></path><path d="M15.5 1H.5l-.5.5v13l.5.5h15l.5-.5v-13l-.5-.5zM15 14H1V5h14v9zm0-10H1V2h14v2z"
                                            clipRule="evenodd"
                                    />
                                </svg>


                                {/* Hover Tooltip */}
                                <div className="absolute mt-1 hidden peer-hover:block bg-black text-white text-xs rounded px-2 py-1 whitespace-pre max-w-[12rem] overflow-x-hidden z-20">
                                    {Object.entries(vars)
                                        .map(([k, v]) => `${k}: ${v}`)
                                        .join("\n")}
                                </div>
                            </div>


                            {/* Click Popover */}
                            {/* {showPopover && (
                        <div className="absolute top-12 right-4 w-56 bg-gray-900 text-white rounded shadow-lg p-3 z-30">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold">Variables</span>
                                <button
                                    onClick={() => setShowPopover(false)}
                                    className="text-gray-400 hover:text-white"
                                >
                                    ✕
                                </button>
                            </div>
                            <ul className="space-y-1 text-sm">
                                {Object.entries(vars).map(([k, v]) => (
                                    <li key={k} className="flex justify-between">
                                        <span className="font-medium">{k}</span>
                                        <span className="text-gray-300">{v}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )} */}
                        </div>

                    </div>

                    {/* Preview Panel */}
                    <div className="flex-1 p-4 bg-gray-900 rounded border overflow-auto">
                        <div className="prose prose-invert max-w-none">
                            <ReactMarkdown
                                remarkPlugins={[
                                    [remarkTemplates, vars],
                                    remarkGfm,
                                    remarkEmoji,
                                ]}
                            >
                                {markdown}
                            </ReactMarkdown>
                        </div>
                    </div>
                </div>

                {!onSend && (<div className="flex flex-row justify-center">
                    <button
                        className="max-w-xs px-4 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => setMarkdown(localStorage.getItem("defaultMessage") || "")}
                    >
                        Load Default Message
                    </button>
                </div>)}

                {!!onSend && (
                    <div className="flex flex-row max-md:flex-col justify-center gap-4">
                        <button
                            className="max-w-xs px-4 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => setMarkdown(localStorage.getItem("defaultMessage") || "")}
                        >
                            Load Default Message
                        </button>
                        <button
                            className="max-w-xs px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleSend}
                        >
                            Send to Discord
                        </button>
                    </div>
                )}
            </div>



            {/* Click Emoji Popover */}
            {showEmojiPopover && (
                <div className="absolute top-70 shadow-lg z-30">
                    <EmojiPicker
                        className="border bg-gray-700 dark:border-zinc-500 rounded mt-2"
                        onEmojiSelect={handleEmojiSelect}>
                        <EmojiPicker.Header>
                            <EmojiPicker.Input placeholder="Search emoji" />
                            <button
                                onClick={() => setShowEmojiPopover(false)}
                                className="text-gray-400 hover:text-white"
                            >
                                ✕
                            </button>
                        </EmojiPicker.Header>
                        <EmojiPicker.Group>
                            <EmojiPicker.List />
                        </EmojiPicker.Group>
                    </EmojiPicker>
                </div>
            )}
        </div>
    );
}
