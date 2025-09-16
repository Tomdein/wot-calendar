// frontend/src/components/MarkdownEditor.jsx
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { remarkTemplates } from "../utils/remarkTemplates";

export default function MarkdownEditor({ onSend }) {
    const [markdown, setMarkdown] = useState(
        "### Today's commander is {{commander}}.\n- Aaaaa whatever\n\nWelcome, {{nick}}!"
    );
    const [vars, setVars] = useState({ commander: "Alice", nick: "Bob42" });

    const handleVarChange = (name, value) => {
        setVars((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleAddVariable = () => {
        const newName = prompt("New variable name:");
        if (newName) {
            setVars((prev) => ({
                ...prev,
                [newName]: "",
            }));
        }
    };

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

        if (onSend) {
            onSend({ markdown, vars, processedMarkdown: processedMarkdownString });
        }
    };

    return (
        <div className="flex flex-col md:flex-row gap-4 p-4">
            {/* Editor Panel */}
            <div className="flex-1 flex flex-col">
                <label className="font-semibold mb-1">Variables:</label>
                <div className="space-y-2 mb-4">
                    {Object.keys(vars).map((name) => (
                        <div key={name} className="flex items-center space-x-2">
                            <span className="w-24">{name}:</span>
                            <input
                                type="text"
                                value={vars[name]}
                                onChange={(e) => handleVarChange(name, e.target.value)}
                                className="border rounded px-2 py-1 flex-1 bg-gray-800 text-white"
                            />
                        </div>
                    ))}
                    <button
                        className="mt-2 px-3 py-1 bg-green-600 rounded text-white"
                        onClick={handleAddVariable}
                    >
                        + Add Variable
                    </button>
                </div>

                <label className="font-semibold mb-1">Markdown Input:</label>
                <textarea
                    className="w-full h-48 p-2 rounded border bg-gray-800 text-white"
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                />

                <button
                    className="mt-4 px-4 py-2 bg-blue-600 rounded text-white"
                    onClick={handleSend}
                >
                    Send to Discord
                </button>
            </div>

            {/* Preview Panel */}
            <div className="flex-1 p-4 bg-gray-900 rounded border overflow-auto">
                <label className="font-semibold mb-2 block">Preview:</label>
                <div className="prose prose-invert max-w-none">
                    <ReactMarkdown
                        remarkPlugins={[
                            [remarkTemplates, vars],
                            remarkGfm,
                        ]}
                    >
                        {markdown}
                    </ReactMarkdown>
                </div>
            </div>
        </div>
    );
}
